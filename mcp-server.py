#!/usr/bin/env python3
"""
MCP server for the Astra Vita WordPress theme (astravita.pro).

Exposes theme data (projects, pillars, steps, principles, marquee words)
via the Model Context Protocol over stdio.

Run:  python3 mcp-server.py
"""

import json
import re
import sys
from pathlib import Path

THEME_DIR = Path(__file__).resolve().parent
DATA_PHP = THEME_DIR / "inc" / "data.php"
FUNCTIONS_PHP = THEME_DIR / "functions.php"


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _extract_function_body(php_source: str, func_name: str) -> str:
    """Extract the body of a specific PHP function by brace matching."""
    # Find function declaration
    pattern = rf"function\s+{re.escape(func_name)}\s*\(\s*\)\s*\{{"
    match = re.search(pattern, php_source)
    if not match:
        return ""
    start = match.end() - 1  # position of opening brace
    depth = 0
    i = start
    while i < len(php_source):
        if php_source[i] == "{":
            depth += 1
        elif php_source[i] == "}":
            depth -= 1
            if depth == 0:
                return php_source[start + 1 : i]
        i += 1
    return ""


def _extract_translated_strings(body: str) -> list:
    """Extract all __( 'string', 'astravita' ) values from a function body."""
    return re.findall(r"__\s*\(\s*['\"](.*?)['\"]\s*,\s*['\"]astravita['\"]\s*\)", body)


def _parse_projects(body: str) -> list:
    """Parse astravita_projects() body into structured project dicts."""
    projects = []
    # Split into individual project array(...) blocks
    # Each block starts with array( and contains 'title' => ...
    # Find all 'title' => __( ... ) matches within the body
    title_matches = list(re.finditer(r"'title'\s*=>\s*__\s*\(\s*['\"](.*?)['\"]\s*,\s*['\"]astravita['\"]\s*\)", body))
    text_matches = list(re.finditer(r"'text'\s*=>\s*__\s*\(\s*['\"](.*?)['\"]\s*,\s*['\"]astravita['\"]\s*\)", body))
    status_matches = list(re.finditer(r"'status'\s*=>\s*['\"](.*?)['\"]", body))
    url_matches = list(re.finditer(r"'url'\s*=>\s*(?:astravita_page_link\s*\(\s*['\"](.*?)['\"]\s*,\s*home_url\s*\(\s*['\"](.*?)['\"]\s*\)\s*\)|['\"](.*?)['\"])", body))
    icon_matches = list(re.finditer(r"'icon'\s*=>\s*['\"](.*?)['\"]", body))

    count = min(len(title_matches), len(text_matches), len(status_matches), len(icon_matches))
    for i in range(count):
        url_match = url_matches[i] if i < len(url_matches) else None
        url = ""
        if url_match:
            # url_match groups: (1)=page_link_slug, (2)=home_url_fallback, (3)=direct_url
            url = url_match.group(1) or url_match.group(2) or url_match.group(3) or ""
        projects.append({
            "title": title_matches[i].group(1),
            "text": text_matches[i].group(1),
            "status": status_matches[i].group(1),
            "url": url,
            "icon": icon_matches[i].group(1),
        })
    return projects


def _parse_pairs(body: str) -> list:
    """Parse functions returning array of [label, description] pairs."""
    strings = _extract_translated_strings(body)
    pairs = []
    for i in range(0, len(strings) - 1, 2):
        pairs.append({"label": strings[i], "description": strings[i + 1]})
    return pairs


def _parse_strings(body: str) -> list:
    """Parse functions returning a flat array of translated strings."""
    return _extract_translated_strings(body)


def _get_theme_version() -> str:
    php = _read(FUNCTIONS_PHP)
    m = re.search(r"define\s*\(\s*['\"]ASTRAVITA_VERSION['\"]\s*,\s*['\"](.*?)['\"]\s*\)", php)
    return m.group(1) if m else "unknown"


# MCP protocol helpers

def _send(obj: dict) -> None:
    sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _handle_list_tools() -> dict:
    return {
        "tools": [
            {
                "name": "theme_info",
                "description": "Get Astra Vita theme metadata (version, name, description).",
                "inputSchema": {"type": "object", "properties": {}},
            },
            {
                "name": "list_projects",
                "description": "List all ecosystem projects with title, text, status, url, and icon.",
                "inputSchema": {"type": "object", "properties": {}},
            },
            {
                "name": "list_pillars",
                "description": "List the three 'What is Astra Vita' pillars.",
                "inputSchema": {"type": "object", "properties": {}},
            },
            {
                "name": "list_steps",
                "description": "List the four Idea → Project → Team → Real result steps.",
                "inputSchema": {"type": "object", "properties": {}},
            },
            {
                "name": "list_principles",
                "description": "List the operating principles.",
                "inputSchema": {"type": "object", "properties": {}},
            },
            {
                "name": "list_marquee_words",
                "description": "List the scrolling marquee words.",
                "inputSchema": {"type": "object", "properties": {}},
            },
        ]
    }


def _handle_call_tool(name: str, arguments: dict) -> dict:
    php = _read(DATA_PHP)

    if name == "theme_info":
        return {
            "content": [
                {
                    "type": "text",
                    "text": json.dumps({
                        "name": "Astra Vita",
                        "slug": "astravita",
                        "version": _get_theme_version(),
                        "description": "A night-sky constellation WordPress theme for the ASTRA VITA open ecosystem.",
                        "home": "astravita.pro",
                    }, indent=2, ensure_ascii=False),
                }
            ]
        }

    if name == "list_projects":
        body = _extract_function_body(php, "astravita_projects")
        projects = _parse_projects(body)
        return {
            "content": [
                {
                    "type": "text",
                    "text": json.dumps({"projects": projects, "count": len(projects)}, indent=2, ensure_ascii=False),
                }
            ]
        }

    if name == "list_pillars":
        body = _extract_function_body(php, "astravita_pillars")
        pillars = _parse_pairs(body)
        return {
            "content": [
                {
                    "type": "text",
                    "text": json.dumps({"pillars": pillars, "count": len(pillars)}, indent=2, ensure_ascii=False),
                }
            ]
        }

    if name == "list_steps":
        body = _extract_function_body(php, "astravita_steps")
        steps = _parse_pairs(body)
        return {
            "content": [
                {
                    "type": "text",
                    "text": json.dumps({"steps": steps, "count": len(steps)}, indent=2, ensure_ascii=False),
                }
            ]
        }

    if name == "list_principles":
        body = _extract_function_body(php, "astravita_principles")
        principles = _parse_pairs(body)
        return {
            "content": [
                {
                    "type": "text",
                    "text": json.dumps({"principles": principles, "count": len(principles)}, indent=2, ensure_ascii=False),
                }
            ]
        }

    if name == "list_marquee_words":
        body = _extract_function_body(php, "astravita_marquee_words")
        words = _parse_strings(body)
        return {
            "content": [
                {
                    "type": "text",
                    "text": json.dumps({"marquee_words": words, "count": len(words)}, indent=2, ensure_ascii=False),
                }
            ]
        }

    return {
        "content": [{"type": "text", "text": f"Unknown tool: {name}"}],
        "isError": True,
    }


def _main() -> None:
    while True:
        line = sys.stdin.readline()
        if not line:
            break
        line = line.strip()
        if not line:
            continue

        try:
            msg = json.loads(line)
        except json.JSONDecodeError:
            continue

        method = msg.get("method", "")
        params = msg.get("params", {})
        msg_id = msg.get("id")

        if method == "initialize":
            _send({
                "jsonrpc": "2.0",
                "id": msg_id,
                "result": {
                    "protocolVersion": "2024-11-05",
                    "capabilities": {
                        "tools": {"listChanged": False},
                    },
                    "serverInfo": {
                        "name": "astravita-pro-mcp",
                        "version": "1.0.0",
                    },
                },
            })
        elif method == "initialized":
            continue
        elif method == "tools/list":
            _send({
                "jsonrpc": "2.0",
                "id": msg_id,
                "result": _handle_list_tools(),
            })
        elif method == "tools/call":
            tool_name = params.get("name", "")
            tool_args = params.get("arguments", {})
            result = _handle_call_tool(tool_name, tool_args)
            _send({
                "jsonrpc": "2.0",
                "id": msg_id,
                "result": result,
            })
        else:
            if msg_id is not None:
                _send({
                    "jsonrpc": "2.0",
                    "id": msg_id,
                    "error": {"code": -32601, "message": f"Method not found: {method}"},
                })


if __name__ == "__main__":
    _main()
