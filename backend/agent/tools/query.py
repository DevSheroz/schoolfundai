import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parents[3] / "rag_data" / "schools.db"


MAX_ROWS = 100  # cap rows returned to the LLM to stay within context limits


def query_data(sql: str) -> str:
    """Execute a SQL query and return results as a JSON string."""
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cur = conn.execute(sql)
        rows = [dict(r) for r in cur.fetchall()]
        conn.close()
        if not rows:
            return json.dumps({"rows": [], "count": 0, "message": "No results found."})
        total = len(rows)
        truncated = rows[:MAX_ROWS]
        result: dict = {"rows": truncated, "count": total}
        if total > MAX_ROWS:
            result["note"] = f"Showing first {MAX_ROWS} of {total} rows."
        return json.dumps(result, ensure_ascii=False)
    except Exception as e:
        return json.dumps({"error": str(e)})
