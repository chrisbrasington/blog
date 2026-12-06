"""Terminal output with colour, for showing what a program printed.

    ```term
    [[bold:Updating 2 stacks]]   [[dim:(press q to stop)]]
      -> Checking containers
          adguard                  [[green:running]]
    ```

A marker is [[style:text]], or [[style,style:text]] to combine. Styles: green,
yellow, red, blue, dim, bold, and reverse (a highlighted row, like a menu
cursor). Text may end in "]" ("[[bold:[ Run ]]]" works). Everything else is
shown as written. An unknown style is left alone, so "[[gren:x]]" shows up as
text you can spot.

Renders in the same box as other code blocks (with the copy button), styled in
assets/css/code.css. Copied text has no markers in it.
"""
from __future__ import annotations

import html
import re

from markdown.extensions import Extension
from markdown.preprocessors import Preprocessor

FENCE = re.compile(r"^```term[ \t]*\n(.*?)\n```[ \t]*$", re.MULTILINE | re.DOTALL)
# (?!\]) makes "]]]" close on its last two brackets, so text can end in "]".
MARKER = re.compile(r"\[\[([a-z,]+):(.*?)\]\](?!\])")
STYLES = {"green", "yellow", "red", "blue", "dim", "bold", "reverse"}


def _style(match: re.Match) -> str:
    styles, text = match.group(1).split(","), match.group(2)
    if not set(styles) <= STYLES:
        return match.group(0)
    classes = " ".join(f"t-{style}" for style in styles)
    return f'<span class="{classes}">{text}</span>'


class TerminalPreprocessor(Preprocessor):
    def run(self, lines: list[str]) -> list[str]:
        return FENCE.sub(self._render, "\n".join(lines)).split("\n")

    def _render(self, match: re.Match) -> str:
        body = MARKER.sub(_style, html.escape(match.group(1), quote=False))
        block = f'<div class="highlight term"><pre><code>{body}</code></pre></div>'
        # Stash the HTML so later Markdown steps (smart quotes etc.) leave it alone.
        return f"\n\n{self.md.htmlStash.store(block)}\n\n"


class TerminalExtension(Extension):
    def extendMarkdown(self, md) -> None:
        # before fenced_code (priority 25), so it never sees ```term blocks
        md.preprocessors.register(TerminalPreprocessor(md), "terminal", 30)
