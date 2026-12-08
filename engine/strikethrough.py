"""Struck-out text, as if I changed my mind mid-draft.

Inline:  ~~text~~  becomes <del>text</del>.

Block: a line holding only ~~ starts a struck section and the next such line ends it.
Everything between (paragraphs, quotes, lists, code) is parsed as usual and wrapped
in one <del class="scratch-block">:

    ~~
    > First thought.
    >
    > Second thought.
    ~~

Each top-level block holding struck text gets one handwritten margin note, however many
~~...~~ runs it has. It says "nope, scratch that" unless you give your own text, first match wins:
on the opening line of a section (~~ wait, no), on an inline run (~~old~~{: note="wait, no" }),
or for the whole post in front matter (scratch_note: "wait, no").
Styled at the end of assets/css/prose.css; hover un-strikes the text.
"""
from __future__ import annotations

import re
import xml.etree.ElementTree as etree

from markdown.blockprocessors import BlockProcessor
from markdown.extensions import Extension
from markdown.inlinepatterns import SimpleTagInlineProcessor
from markdown.treeprocessors import Treeprocessor

STRIKE_RE = r"(~{2})(?!~)(.+?)(?<!~)\1"
OPEN_RE = re.compile(r"^~~(?:[ \t]+(?P<note>[^~\n]*?))?[ \t]*$")
CLOSE = "~~"
DEFAULT_NOTE = "nope, scratch that"
CONTAINERS = {"ul", "ol", "dl", "table", "thead", "tbody", "tr"}


class ScratchBlockProcessor(BlockProcessor):
    def test(self, parent: etree.Element, block: str) -> bool:
        return bool(OPEN_RE.match(block.split("\n", 1)[0]))

    def run(self, parent: etree.Element, blocks: list[str]) -> bool:
        first, _, rest = blocks[0].partition("\n")
        inner: list[str] = []
        pending = [rest, *blocks[1:]] if rest else blocks[1:]
        for i, block in enumerate(pending):
            lines = block.split("\n")
            if CLOSE in (line.strip() for line in lines):
                end = [line.strip() for line in lines].index(CLOSE)
                before, after = "\n".join(lines[:end]), "\n".join(lines[end + 1:])
                if before:
                    inner.append(before)
                # drop everything read so far: the opener's block, then pending[0..i]
                del blocks[:i + 1 if rest else i + 2]
                break
            inner.append(block)
        else:
            return False   # no closing ~~: leave the line as plain text

        if after:
            blocks.insert(0, after)
        section = etree.SubElement(parent, "del", {"class": "scratch-block"})
        note = OPEN_RE.match(first).group("note")
        if note:
            section.set("note", note)
        self.parser.parseBlocks(section, inner)
        return True


class ScratchNoteTreeprocessor(Treeprocessor):
    def __init__(self, md, default_note: str) -> None:
        super().__init__(md)
        self.default_note = default_note

    def run(self, root: etree.Element) -> None:
        for block in list(root):
            first = next(block.iter("del"), None)   # iter() includes block itself
            if first is None:
                continue
            for d in block.iter("del"):
                note = d.attrib.pop("note", None)
                if d is first:
                    text = note or self.default_note
            block.set("class", (block.get("class", "") + " scratched").strip())
            # lists and tables only allow certain children: put the note in the item holding the strike
            host = block
            while host.tag in CONTAINERS:
                host = next(c for c in host if any(True for _ in c.iter("del")))
            span = etree.Element("span", {"class": "scratch-note"})
            span.text = text
            if host.text:  # keep the leading text after the note
                span.tail, host.text = host.text, None
            host.insert(0, span)


class StrikethroughExtension(Extension):
    def __init__(self, default_note: str = "", **kwargs) -> None:
        super().__init__(**kwargs)
        self.default_note = default_note or DEFAULT_NOTE

    def extendMarkdown(self, md) -> None:
        # Before paragraphs and quotes (blockquote is 20), so the ~~ lines are seen first.
        md.parser.blockprocessors.register(ScratchBlockProcessor(md.parser), "scratch_block", 25)
        # Above emphasis (60) so ~~**bold**~~ nests cleanly.
        md.inlinePatterns.register(SimpleTagInlineProcessor(STRIKE_RE, "del"), "strikethrough", 65)
        # After attr_list (8), so a note="..." on the <del> is already an attribute.
        md.treeprocessors.register(ScratchNoteTreeprocessor(md, self.default_note), "scratch_note", 5)
