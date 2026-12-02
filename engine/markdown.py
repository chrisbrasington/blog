"""Markdown to HTML. Code blocks get Pygments classes (styled in assets/css/code.css)."""
from __future__ import annotations

import markdown as md

EXTENSIONS = ["fenced_code", "codehilite", "tables", "toc", "sane_lists", "attr_list", "smarty"]
EXTENSION_CONFIG = {
    "codehilite": {"guess_lang": False, "css_class": "highlight"},
}


def render_markdown(text: str) -> str:
    return md.Markdown(extensions=EXTENSIONS, extension_configs=EXTENSION_CONFIG).convert(text)
