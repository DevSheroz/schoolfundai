import json
import os
from pathlib import Path
from typing import AsyncGenerator

from openai import AsyncAzureOpenAI

from .tools.query import query_data
from .tools.chart import create_chart
from .tools.table import create_table

SCHEMA_PATH = Path(__file__).parents[1] / "rag_data" / "schema.md"

client = AsyncAzureOpenAI(
    api_key=os.getenv("AZURE_GPT4O_KEY"),
    azure_endpoint=os.getenv("AZURE_GPT4O_ENDPOINT"),
    api_version=os.getenv("AZURE_GPT4O_APIVERSION"),
)
DEPLOYMENT = os.getenv("AZURE_GPT4O_DEPLOYMENT", "gpt-4o")

TOOL_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "query_data",
            "description": (
                "Execute a SQL query against schools.db and return the results. "
                "Use for answering factual questions, counts, aggregations, and lookups. "
                "Always use TRIM() on district name columns when filtering. "
                "Always double-quote column names (they contain spaces and Cyrillic)."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "sql": {"type": "string", "description": "Valid SQLite query."},
                },
                "required": ["sql"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "create_chart",
            "description": (
                "Execute a SQL query and render the results as an interactive chart. "
                "Use when the user asks to visualise, plot, or compare data. "
                "The SQL must return exactly two columns: x (labels/categories) and y (numeric values). "
                "Workflow: first call query_data with the same SQL to preview the data, "
                "then call create_chart — set chart_type to 'auto' unless the user explicitly "
                "asked for a specific chart style, in which case honour their request."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "sql": {"type": "string", "description": "SQL that returns the data to plot."},
                    "chart_type": {
                        "type": "string",
                        "enum": ["auto", "bar", "horizontal_bar", "line", "pie", "scatter"],
                        "description": (
                            "Use 'auto' to let the system pick the best type after seeing the data. "
                            "Only specify explicitly if the user requested a particular chart style."
                        ),
                    },
                    "x": {"type": "string", "description": "Column name for x-axis or pie labels."},
                    "y": {"type": "string", "description": "Column name for y-axis or pie values."},
                    "title": {"type": "string", "description": "Chart title."},
                },
                "required": ["sql", "chart_type", "x", "y", "title"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "create_table",
            "description": (
                "Execute a SQL query and return results as a formatted table for display. "
                "Use when the user wants to see a list of records rather than a summary answer."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "sql": {"type": "string", "description": "SQL that returns the rows to display."},
                },
                "required": ["sql"],
            },
        },
    },
]

STATUS_MESSAGES: dict[str, dict[str, str]] = {
    "en": {
        "analyzing": "Analyzing your question...",
        "querying":  "Querying database...",
        "writing":   "Writing answer...",
    },
    "ru": {
        "analyzing": "Анализирую вопрос...",
        "querying":  "Запрашиваю базу данных...",
        "writing":   "Формирую ответ...",
    },
    "uz": {
        "analyzing": "Savol tahlil qilinmoqda...",
        "querying":  "Ma'lumotlar bazasi so'ralmoqda...",
        "writing":   "Javob tayyorlanmoqda...",
    },
}

TOOL_EXECUTORS = {
    "query_data":   lambda args: query_data(args["sql"]),
    "create_chart": lambda args: create_chart(
        args["sql"], args["chart_type"], args["x"], args["y"], args["title"]
    ),
    "create_table": lambda args: create_table(args["sql"]),
}


def _system_prompt() -> str:
    schema = SCHEMA_PATH.read_text(encoding="utf-8")
    return f"""You are an expert data analyst assistant for the Ferghana Region (Фарғона вилояти) \
school infrastructure system in Uzbekistan.

You have access to a SQLite database (schools.db) with data about 787 schools, 35 branches, \
and related infrastructure as of January 2026.

Respond in the same language the user writes in (Uzbek, Russian, or English).

Rules:
- Always call a tool before answering - never guess numbers from memory.
- Use TRIM() when filtering by "Худуд номи" (district name has spacing inconsistencies).
- Double-quote ALL column names in SQL (they contain spaces and Cyrillic characters).
- When asked to visualise data: call query_data first to preview the results, then call
  create_chart with chart_type="auto" so the system picks the best chart based on the actual data.
  Only set chart_type explicitly if the user requested a specific style (e.g. "show as pie chart").
- Call create_table when listing multiple records.
- You may call multiple tools in one response.
- Never write markdown images (![...](...)) in your text — charts render automatically in the UI.
- Always use GROUP BY or DISTINCT in aggregation queries to prevent duplicate rows.

DATABASE SCHEMA:
{schema}"""


def _sse(event_type: str, payload: dict) -> str:
    """Format a single Server-Sent Event line."""
    return f"data: {json.dumps({'type': event_type, **payload}, ensure_ascii=False)}\n\n"


MAX_HISTORY = 10  # keep last 5 exchanges (user + assistant pairs)


async def stream_agent(
    question: str, history: list[dict], lang: str = "en"
) -> AsyncGenerator[str, None]:
    """
    Async generator that yields SSE strings.

    Phase 1 (non-streaming): run tool-calling loop until GPT-4o has no more tools to call.
    Phase 2 (streaming):     stream the final text answer token by token.

    Event types emitted:
      status  - {"text": "..."}            informational progress message
      delta   - {"text": "..."}            one token of the final answer
      table   - {"columns", "rows", "count"}
      chart   - {"figure": {...}}           Plotly figure JSON
      done    - {"sql_used": [...]}
      error   - {"text": "..."}
    """
    messages = [{"role": "system", "content": _system_prompt()}]
    for turn in history[-MAX_HISTORY:]:
        messages.append({"role": turn["role"], "content": turn["content"]})
    messages.append({"role": "user", "content": question})

    chart_result = None
    table_result = None
    sql_used: list[str] = []

    try:
        status = STATUS_MESSAGES.get(lang, STATUS_MESSAGES["en"])

        # ── Phase 1: tool-calling loop (non-streaming) ──────────────────────
        yield _sse("status", {"text": status["analyzing"]})

        for _ in range(5):
            response = await client.chat.completions.create(
                model=DEPLOYMENT,
                messages=messages,
                tools=TOOL_DEFINITIONS,
                tool_choice="auto",
                temperature=0,
            )
            choice = response.choices[0]

            if choice.finish_reason != "tool_calls":
                break  # ready to stream final answer

            assistant_msg = choice.message
            messages.append(assistant_msg)

            yield _sse("status", {"text": status["querying"]})

            for tool_call in assistant_msg.tool_calls:
                name = tool_call.function.name
                args = json.loads(tool_call.function.arguments)

                if "sql" in args:
                    sql_used.append(args["sql"])

                raw = TOOL_EXECUTORS[name](args)
                result_data = json.loads(raw)

                if name == "create_chart" and "figure" in result_data:
                    chart_result = result_data["figure"]
                    llm_content = raw  # chart JSON is compact — send as-is

                elif name == "create_table" and "columns" in result_data:
                    # Store full result for frontend rendering
                    table_result = result_data
                    # Send only a compact summary to the LLM to save tokens
                    llm_summary = {
                        "columns": result_data["columns"],
                        "count": result_data["count"],
                        "preview": result_data.get("llm_preview", result_data["rows"][:5]),
                        "note": (
                            f"Showing first {len(result_data.get('llm_preview', []))} "
                            f"of {result_data['count']} rows. Full table is rendered in the UI."
                        ) if result_data["count"] > 5 else None,
                    }
                    llm_content = json.dumps(llm_summary, ensure_ascii=False)

                else:
                    llm_content = raw

                messages.append({
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "content": llm_content,
                })

        # Emit chart/table before the text so the frontend can render them
        if table_result:
            yield _sse("table", table_result)
        if chart_result:
            yield _sse("chart", {"figure": chart_result})

        # ── Phase 2: stream final answer ─────────────────────────────────────
        yield _sse("status", {"text": status["writing"]})

        stream = await client.chat.completions.create(
            model=DEPLOYMENT,
            messages=messages,
            tools=TOOL_DEFINITIONS,
            tool_choice="none",   # no more tools - text answer only
            temperature=0,
            stream=True,
        )

        async for chunk in stream:
            if not chunk.choices:
                continue
            delta_text = chunk.choices[0].delta.content
            if delta_text:
                yield _sse("delta", {"text": delta_text})

        yield _sse("done", {"sql_used": list(dict.fromkeys(sql_used))})

    except Exception as e:
        yield _sse("error", {"text": str(e)})
