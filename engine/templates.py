"""Load HTML/XML templates and fill their $placeholders.

Templates use Python's string.Template: $name or ${name}. Write $$ for a literal $.
A missing value is an error, so typos in templates fail the build.
"""
from __future__ import annotations

from pathlib import Path
from string import Template


class Templates:
    def __init__(self, folder: Path):
        self.folder = folder
        self._cache: dict[str, Template] = {}

    def render(self, name: str, /, **values) -> str:
        if name not in self._cache:
            self._cache[name] = Template((self.folder / name).read_text(encoding="utf-8"))
        try:
            return self._cache[name].substitute(values)
        except KeyError as err:
            raise KeyError(f"template {name}: no value for ${err.args[0]}") from None

    def render_each(self, name: str, rows: list[dict], /) -> str:
        return "\n".join(self.render(name, **row) for row in rows)
