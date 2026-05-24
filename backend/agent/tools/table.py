import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parents[3] / "rag_data" / "schools.db"


LLM_PREVIEW_ROWS = 5  # rows included in the tool result the LLM reads


def create_table(sql: str) -> str:
    """
    Execute a SQL query and return structured table data.

    The JSON contains:
      - columns, count          — always present
      - rows                    — full result up to FRONTEND_MAX_ROWS (for the UI)
      - llm_preview             — first LLM_PREVIEW_ROWS rows (loop.py swaps this
                                  into the tool-result message so the LLM doesn't
                                  read the entire table)
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cur = conn.execute(sql)
        rows = cur.fetchall()
        conn.close()

        if not rows:
            return json.dumps({"columns": [], "rows": [], "count": 0})

        columns = list(rows[0].keys())
        total = len(rows)
        all_data = [list(r) for r in rows]
        preview = [list(r) for r in rows[:LLM_PREVIEW_ROWS]]

        return json.dumps(
            {
                "columns": columns,
                "rows": all_data,
                "count": total,
                "llm_preview": preview,
            },
            ensure_ascii=False,
        )
    except Exception as e:
        return json.dumps({"error": str(e)})
