"""A timeline of dated entries with thumbnails, for "how this changed over the years" posts.

    ::: timeline
    ### 1999 | First Linux box
    ![Beige tower under the desk](/images/my-post/beige-tower.webp)
    Red Hat 6 on a Pentium II. Body is normal markdown.

    ### 2025-03 | Moved everything to Proxmox
    ### 2025-03-14 | A day, if you know it
    :::

Each ### line starts an entry: a date (YYYY, YYYY-MM or YYYY-MM-DD), a separator
(| or a dash), then the title. Entries keep the order you write them in. Entries
in the same year share one year marker; a jump of more than a year gets a quiet
"N years" mark on the line between. Images in an entry (each on its own line)
become its thumbnails: the first one large, the rest in a strip under it. Click
opens the lightbox, and the arrow keys step through that entry's images.

Year markers are h2 with id "y-YYYY" (2025 twice in one post: "y-2025-2"), and entry
titles are h3, so the contents list shows each year with its entries under it.
Styled in assets/css/timeline.css.
"""
from __future__ import annotations

import calendar
import re
import xml.etree.ElementTree as etree

from markdown.blockprocessors import BlockProcessor
from markdown.extensions import Extension
from markdown.treeprocessors import Treeprocessor

OPEN = re.compile(r"^:::[ \t]*timeline[ \t]*$")
CLOSE = ":::"
ENTRY = re.compile(r"^###[ \t]+(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?[ \t]*(?:[|:\-–—][ \t]*)?(.*?)[ \t]*#*$")
TAGS = re.compile(r"^[ \t]*tags:[ \t]*(.*?)[ \t]*$", re.I)
# Tags shown as an icon before the title instead of in the tag row.
KINDS = {"container": "Container", "custom": "Written by me", "hardware": "Hardware"}
THUMB_SIZES = "(min-width: 40rem) 13rem, 100vw"


def _when(year: str, month: str | None, day: str | None) -> tuple[str, str]:
    """('2025-03', 'Mar 2025') from the date parts; the label for <time> and the reader."""
    if not month:
        return year, year
    m = int(month)
    if not 1 <= m <= 12:
        raise ValueError(f"timeline: month {month} in {year}")
    iso, label = f"{year}-{m:02d}", f"{calendar.month_abbr[m]} {year}"
    if day:
        iso, label = f"{iso}-{int(day):02d}", f"{int(day)} {label}"
    return iso, label


class TimelineBlockProcessor(BlockProcessor):
    def test(self, parent: etree.Element, block: str) -> bool:
        return bool(OPEN.match(block.split("\n", 1)[0]))

    def run(self, parent: etree.Element, blocks: list[str]) -> bool:
        # Gather everything up to the closing ::: line (blocks are split on blank lines).
        lines: list[str] = []
        first = blocks[0].split("\n")[1:]
        pending = [first, *(b.split("\n") for b in blocks[1:])]
        for i, block_lines in enumerate(pending):
            stripped = [line.strip() for line in block_lines]
            if CLOSE in stripped:
                end = stripped.index(CLOSE)
                lines += block_lines[:end]
                after = "\n".join(block_lines[end + 1:])
                del blocks[:i + 1]
                break
            lines += block_lines + [""]
        else:
            return False   # no closing ::: -- leave it as text so the mistake shows

        if after.strip():
            blocks.insert(0, after)

        # Split into (heading match, body lines); text before the first ### is ignored.
        entries: list[tuple[re.Match, list[str]]] = []
        for line in lines:
            match = ENTRY.match(line)
            if match:
                entries.append((match, []))
            elif entries:
                entries[-1][1].append(line)

        root = etree.SubElement(parent, "div", {"class": "timeline"})
        year_el, last_year, seen = None, None, {}
        for match, body in entries:
            year, month, day, title = match.groups()
            iso, label = _when(year, month, day)

            if year != last_year:
                if last_year is not None and abs(int(year) - int(last_year)) > 1:
                    gap = etree.SubElement(root, "p", {"class": "tl-gap", "aria-hidden": "true"})
                    gap.text = f"{abs(int(year) - int(last_year))} years"
                seen[year] = seen.get(year, 0) + 1
                anchor = f"y-{year}" if seen[year] == 1 else f"y-{year}-{seen[year]}"
                section = etree.SubElement(root, "section", {"class": "tl-year"})
                head = etree.SubElement(section, "h2", {"id": anchor, "class": "tl-year__label"})
                head.text = year
                year_el = etree.SubElement(section, "ol", {"class": "tl-year__entries"})
                last_year = year

            item = etree.SubElement(year_el, "li", {"class": "tl-entry"})
            text = etree.SubElement(item, "div", {"class": "tl-entry__text"})
            when = etree.SubElement(text, "time", {"class": "tl-entry__date", "datetime": iso})
            when.text = label
            # data-toc="skip": the contents list shows years, with kind counts, not every entry
            h = etree.SubElement(text, "h3", {"class": "tl-entry__title", "data-toc": "skip"})
            h.text = title

            tags = []
            for line in [line for line in body if TAGS.match(line)]:
                body.remove(line)
                tags += [t.lstrip("#").lower() for t in re.split(r"[\s,]+", TAGS.match(line).group(1)) if t.strip("#")]
            kinds = [t for t in KINDS if t in tags]
            if kinds:
                item.set("data-kinds", " ".join(kinds))   # icons go in after inline parsing, below

            self.parser.parseBlocks(text, re.split(r"\n[ \t]*\n", "\n".join(body).strip()))
            shown = [t for t in dict.fromkeys(tags) if t not in KINDS]
            if shown:
                row = etree.SubElement(text, "ul", {"class": "tl-tags", "aria-label": "Tags"})
                for t in shown:
                    etree.SubElement(row, "li", {"class": "tl-tag"}).text = f"#{t}"

        for section in root.iter("section"):
            entries, head = section.find("ol"), section.find("h2")
            if len(entries) > 1:
                head.set("data-count", f"{len(entries)} entries")
            kinds = [k for li in entries for k in li.get("data-kinds", "").split()]
            badges = [f"{k}:{kinds.count(k)}" for k in KINDS if k in kinds]
            if badges:
                head.set("data-toc-badges", " ".join(badges))   # counts beside the year (engine/pages.py)
        return True


class TimelineMediaProcessor(Treeprocessor):
    """After inline parsing: put the kind icons before each title, and pull each entry's
    images out of the text into a media column."""

    def run(self, root: etree.Element) -> None:
        for entry in root.iter("li"):
            if entry.get("class") != "tl-entry":
                continue
            text = entry.find("div")
            self._icons(entry, text.find("h3"))
            images = []
            for p in list(text.findall("p")):
                imgs = [c for c in p if c.tag == "img"]
                only_images = imgs and len(p) == len(imgs) and not (p.text or "").strip() \
                    and all(not (c.tail or "").strip() for c in p)
                if only_images:
                    images += imgs
                    text.remove(p)
            if not images:
                entry.set("class", entry.get("class") + " tl-entry--text")
                continue
            media = etree.Element("div", {"class": "tl-media"})
            entry.insert(0, media)
            for i, img in enumerate(images):
                img.tail = None
                img.set("sizes", THUMB_SIZES if i == 0 else "8rem")
                media.append(img)
            if len(images) > 1:
                media.set("class", "tl-media tl-media--multi")


    @staticmethod
    def _icons(entry: etree.Element, title: etree.Element) -> None:
        kinds = entry.attrib.pop("data-kinds", "").split()
        for kind in reversed(kinds):
            icon = etree.Element("span", {"class": f"tl-kind tl-kind--{kind}", "role": "img",
                                          "aria-label": KINDS[kind], "title": KINDS[kind]})
            icon.tail = title.text
            title.text = None
            title.insert(0, icon)
        if kinds:
            entry.set("class", " ".join(["tl-entry", *(f"tl-entry--{k}" for k in kinds)]))


class TimelineExtension(Extension):
    def extendMarkdown(self, md) -> None:
        # ahead of the ### heading processor (70) and the scratch blocks
        md.parser.blockprocessors.register(TimelineBlockProcessor(md.parser), "timeline", 105)
        # after inline parsing (20) and attr_list (8), so <img> exists with its {: .class}; before responsive images (0)
        md.treeprocessors.register(TimelineMediaProcessor(md), "timeline_media", 5)
