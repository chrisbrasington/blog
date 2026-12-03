"""Callout boxes, GitHub alert style.

    > [!NOTE]
    > Text on the next line.

    > [!DISCLAIMER] Text on the same line works too.

    [!WARNING] So does a plain paragraph.

Kinds: note, info, tip, important, warning, caution, disclaimer.
Renders <aside class="callout callout--KIND">, styled in assets/css/callouts.css.
An unknown kind is left alone, so "[!TYPO]" shows up as text you can spot.
"""
from __future__ import annotations

import re
import xml.etree.ElementTree as etree

from markdown.extensions import Extension
from markdown.treeprocessors import Treeprocessor

MARKER = re.compile(r"^\s*\[!([A-Za-z]+)\][ \t]*\n?")
KINDS = {
    "note": "Note",
    "info": "Info",
    "tip": "Tip",
    "important": "Important",
    "warning": "Warning",
    "caution": "Caution",
    "disclaimer": "Disclaimer",
}


class CalloutProcessor(Treeprocessor):
    def run(self, root: etree.Element) -> None:
        candidates = [(parent, el) for parent in root.iter() for el in parent
                      if el.tag in ("blockquote", "p")]
        for parent, el in candidates:
            first = el if el.tag == "p" else (el[0] if len(el) else None)
            if first is None or first.tag != "p" or not first.text:
                continue
            match = MARKER.match(first.text)
            if not match or match.group(1).lower() not in KINDS:
                continue
            kind = match.group(1).lower()
            first.text = first.text[match.end():]

            if el.tag == "p":  # bare paragraph: wrap it
                box = etree.Element("aside")
                parent.insert(list(parent).index(el), box)
                parent.remove(el)
                box.append(el)
            else:
                box = el
                box.tag = "aside"
                if not first.text.strip() and len(first) == 0:  # marker was alone on its line
                    box.remove(first)

            box.set("class", f"callout callout--{kind}")
            box.set("role", "note")
            label = etree.Element("p", {"class": "callout__label"})
            label.text = KINDS[kind]
            box.insert(0, label)


class CalloutExtension(Extension):
    def extendMarkdown(self, md) -> None:
        # after inline parsing (priority 20), so links and code inside callouts are already rendered
        md.treeprocessors.register(CalloutProcessor(md), "callouts", 8)
