"""Interactive CLI for testing the SchoolFund AI agent."""

import asyncio
import json
import sys
from dotenv import load_dotenv
load_dotenv()

from agent.loop import stream_agent


async def main():
    history = []
    print("SchoolFund AI - type your question, Ctrl+C to quit\n")

    while True:
        try:
            question = input("You: ").strip()
        except (KeyboardInterrupt, EOFError):
            print("\nBye.")
            break

        if not question:
            continue

        print("Assistant: ", end="", flush=True)

        answer_parts = []
        table_data = None
        chart_title = None
        sql_used = []

        async for raw in stream_agent(question, history):
            # Strip "data: " prefix and parse JSON
            line = raw.strip()
            if not line.startswith("data: "):
                continue
            event = json.loads(line[6:])
            etype = event.get("type")

            if etype == "status":
                # Show status on its own line only if no answer has started yet
                if not answer_parts:
                    print(f"\r[{event['text']}]", end="", flush=True)

            elif etype == "delta":
                if not answer_parts:
                    print("\r" + " " * 40 + "\r", end="")  # clear status line
                text = event["text"]
                print(text, end="", flush=True)
                answer_parts.append(text)

            elif etype == "table":
                table_data = event

            elif etype == "chart":
                fig = event.get("figure", {})
                chart_title = fig.get("layout", {}).get("title", {}).get("text", "chart")

            elif etype == "done":
                sql_used = event.get("sql_used", [])

            elif etype == "error":
                print(f"\n[Error] {event['text']}", file=sys.stderr)

        print()  # newline after streamed answer

        # Show SQL used
        if sql_used:
            print("\n  SQL:")
            for sql in sql_used:
                print(f"    {sql}")

        # Render table
        if table_data and table_data.get("columns"):
            cols = table_data["columns"]
            rows = table_data["rows"]
            col_w = [
                max(len(str(c)), max((len(str(r[i])) for r in rows), default=0))
                for i, c in enumerate(cols)
            ]
            header = " | ".join(str(c).ljust(col_w[i]) for i, c in enumerate(cols))
            print(f"\n  Table ({table_data['count']} rows):")
            print("  " + header)
            print("  " + "-" * len(header))
            for row in rows[:20]:
                print("  " + " | ".join(str(v).ljust(col_w[i]) for i, v in enumerate(row)))
            if table_data["count"] > 20:
                print(f"  ... {table_data['count'] - 20} more rows")

        if chart_title:
            print(f"\n  [Chart: \"{chart_title}\" - render in browser via /api/ask]")

        # Add to history for multi-turn conversation
        full_answer = "".join(answer_parts)
        history.append({"role": "user", "content": question})
        history.append({"role": "assistant", "content": full_answer})
        print()


if __name__ == "__main__":
    asyncio.run(main())
