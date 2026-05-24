import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parents[2] / "rag_data" / "schools.db"

# Switch line
LINE_THRESHOLD = 20

# Accent-forward color palette (matches the app's violet theme)
BAR_COLORS = [
    "#7c6af7", "#a78bfa", "#6d28d9", "#c4b5fd",
    "#4f46e5", "#818cf8", "#8b5cf6", "#ddd6fe",
]


def _auto_select(n: int, x_vals: list, y_vals: list) -> str:
    """Pick the best chart type given the actual data."""
    avg_label_len = sum(len(str(v)) for v in x_vals) / max(n, 1)
    all_numeric_y = all(isinstance(v, (int, float)) for v in y_vals)

    if n > LINE_THRESHOLD and all_numeric_y:
        return "line"
    if avg_label_len > 12:
        return "horizontal_bar"
    if n <= 6 and all_numeric_y:
        # Small number of categories — pie works well if values are proportional
        total = sum(v for v in y_vals if isinstance(v, (int, float)))
        # Use pie only if values look like percentages or we have ≤5 slices
        if n <= 5 and total > 0:
            return "pie"
    return "bar"


def _resolve_chart_type(requested: str, n: int, x_vals: list, y_vals: list) -> str:
    """Enforce charting best-practices; 'auto' delegates to _auto_select."""
    if requested == "auto":
        return _auto_select(n, x_vals, y_vals)

    avg_label_len = sum(len(str(v)) for v in x_vals) / max(n, 1)

    # Line with too few points 
    if requested == "line" and n <= LINE_THRESHOLD:
        return "horizontal_bar" if avg_label_len > 12 else "bar"

    # Vertical bar with long Cyrillic labels
    if requested == "bar" and avg_label_len > 12:
        return "horizontal_bar"

    return requested


def create_chart(sql: str, chart_type: str, x: str, y: str, title: str) -> str:
    """
    Execute a SQL query and return a Plotly figure JSON.
    chart_type: bar | horizontal_bar | line | pie | scatter
    x: column name for x-axis (or labels for pie)
    y: column name for y-axis (or values for pie)
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cur = conn.execute(sql)
        rows = [dict(r) for r in cur.fetchall()]
        conn.close()

        if not rows:
            return json.dumps({"error": "Query returned no rows."})
        if x not in rows[0]:
            return json.dumps({"error": f"Column '{x}' not found. Available: {list(rows[0].keys())}"})
        if y not in rows[0]:
            return json.dumps({"error": f"Column '{y}' not found. Available: {list(rows[0].keys())}"})

        x_vals = [r[x] for r in rows]
        y_vals = [r[y] for r in rows]
        n = len(rows)

        chart_type = _resolve_chart_type(chart_type, n, x_vals, y_vals)

        # ── Build trace ──────────────────────────────────────────────────────
        if chart_type == "pie":
            trace = {
                "type": "pie",
                "labels": x_vals,
                "values": y_vals,
                "hole": 0.35,
                "marker": {"colors": BAR_COLORS},
                "textinfo": "label+percent",
                "hovertemplate": "%{label}: %{value}<extra></extra>",
            }

        elif chart_type == "horizontal_bar":
            # Sort descending so the largest bar is at the top
            pairs = sorted(zip(y_vals, x_vals), reverse=True)
            y_sorted = [p[1] for p in pairs]
            x_sorted = [p[0] for p in pairs]
            trace = {
                "type": "bar",
                "orientation": "h",
                "x": x_sorted,
                "y": y_sorted,
                "marker": {"color": BAR_COLORS[0], "opacity": 0.85},
                "text": [str(v) for v in x_sorted],
                "textposition": "outside",
                "hovertemplate": "%{y}: %{x}<extra></extra>",
            }
            x_vals, y_vals = x_sorted, y_sorted  # update for axis labels

        elif chart_type == "line":
            trace = {
                "type": "scatter",
                "mode": "lines+markers",
                "x": x_vals,
                "y": y_vals,
                "line": {"color": BAR_COLORS[0], "width": 2.5},
                "marker": {"size": 7, "color": BAR_COLORS[0]},
                "hovertemplate": "%{x}: %{y}<extra></extra>",
            }

        elif chart_type == "scatter":
            trace = {
                "type": "scatter",
                "mode": "markers",
                "x": x_vals,
                "y": y_vals,
                "marker": {"size": 9, "color": BAR_COLORS[0], "opacity": 0.75},
                "hovertemplate": "%{x}: %{y}<extra></extra>",
            }

        else:  # bar (vertical)
            # Color each bar distinctly when ≤ 8 categories, else solid accent
            marker_color = BAR_COLORS[:n] if n <= len(BAR_COLORS) else BAR_COLORS[0]
            trace = {
                "type": "bar",
                "x": x_vals,
                "y": y_vals,
                "marker": {"color": marker_color, "opacity": 0.85},
                "text": [str(v) for v in y_vals],
                "textposition": "outside",
                "hovertemplate": "%{x}: %{y}<extra></extra>",
            }

        # ── Build layout ─────────────────────────────────────────────────────
        is_horizontal = chart_type == "horizontal_bar"
        layout = {
            "title": {"text": title, "x": 0.5, "xanchor": "center"},
            "xaxis": {
                "title": y if is_horizontal else x,
                "automargin": True,
                "tickangle": -35 if (not is_horizontal and n > 6) else 0,
            },
            "yaxis": {
                "title": x if is_horizontal else y,
                "automargin": True,
            },
            "showlegend": False,
            "bargap": 0.25,
            "margin": {"t": 60, "b": 80, "l": 80, "r": 30},
        }

        return json.dumps({"figure": {"data": [trace], "layout": layout}}, ensure_ascii=False)

    except Exception as e:
        return json.dumps({"error": str(e)})
