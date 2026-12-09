"""Markdown to HTML. Code blocks get Pygments classes (styled in assets/css/code.css)."""
from __future__ import annotations

import markdown as md

from .callouts import CalloutExtension
from .strikethrough import StrikethroughExtension
from .terminal import TerminalExtension
from .timeline import TimelineExtension

EXTENSIONS = ["fenced_code", "codehilite", "tables", "toc", "sane_lists", "attr_list", "smarty"]
EXTENSION_CONFIG = {
    "codehilite": {"guess_lang": False, "css_class": "highlight"},
}


def render_markdown(text: str, extra: list | None = None, scratch_note: str = "") -> str:
    """extra: more Markdown extensions, e.g. engine.images.responsive_images(...).
    scratch_note: the post's margin note for struck text (front matter), if it sets one."""
    strike = StrikethroughExtension(default_note=scratch_note)
    return md.Markdown(extensions=[*EXTENSIONS, CalloutExtension(), strike, TerminalExtension(), TimelineExtension(), *(extra or [])], extension_configs=EXTENSION_CONFIG).convert(text)
