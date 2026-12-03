"""Link preview cards (Open Graph images) for Discord, Slack, iMessage and friends.

Each build draws a 1200x630 PNG for the home page and for every post, in the
site's colours. URLs carry ?v=<hash> so chat apps refetch a card that changed.
"""
from __future__ import annotations

import hashlib
import io
from pathlib import Path

from .post import Post

W, H = 1200, 630
PAD = 72

BG = "#161821"
LINE = "#2d3141"
TEXT = "#dfe2ea"
MUTED = "#8f95a8"
ACCENT = "#ffb000"

WORDMARK_FONT = "DotGothic16-Regular.ttf"
TEXT_FONT = "AtkinsonHyperlegible-Regular.ttf"


class Cards:
    def __init__(self, fonts_dir: Path, out_dir: Path, site_url: str):
        from PIL import ImageFont

        self._font = lambda name, size: ImageFont.truetype(str(fonts_dir / name), size)
        self.out_dir = out_dir
        self.site_url = site_url  # absolute, with base path

    # ---------- drawing ----------

    def _wrap(self, text: str, font_name: str, size: int, width: int, max_lines: int):
        """Shrink the font until text fits in max_lines; return (font, lines)."""
        for s in range(size, 30, -4):
            font = self._font(font_name, s)
            lines, line = [], ""
            for word in text.split():
                trial = f"{line} {word}".strip()
                if font.getlength(trial) <= width:
                    line = trial
                else:
                    lines.append(line)
                    line = word
            lines.append(line)
            if len(lines) <= max_lines:
                return font, lines
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip(".,;: ") + "..."
        return font, lines

    def draw(self, title: str, footer: str) -> bytes:
        from PIL import Image, ImageDraw

        img = Image.new("RGB", (W, H), BG)
        d = ImageDraw.Draw(img)

        # frame and accent bar
        d.rectangle([0, 0, W - 1, H - 1], outline=LINE, width=2)
        d.rectangle([0, 0, 12, H], fill=ACCENT)

        # wordmark with block cursor
        mark = self._font(WORDMARK_FONT, 44)
        x, y = PAD, PAD - 8
        for part, colour in (("chrisincode", TEXT), ("//", ACCENT), ("blog", TEXT)):
            d.text((x, y), part, font=mark, fill=colour)
            x += mark.getlength(part)
        d.rectangle([x + 8, y + 8, x + 30, y + 48], fill=ACCENT)

        # title
        font, lines = self._wrap(title, TEXT_FONT, 76, W - 2 * PAD, 3)
        step = int(font.size * 1.2)
        top = (H - step * len(lines)) // 2 + 10
        for i, line in enumerate(lines):
            d.text((PAD, top + i * step), line, font=font, fill=TEXT)

        # footer: date and tags, or the site's description
        d.line([PAD, H - PAD - 44, W - PAD, H - PAD - 44], fill=LINE, width=2)
        small, foot = self._wrap(footer, TEXT_FONT, 32, W - 2 * PAD, 1)
        d.text((PAD, H - PAD - 24), foot[0], font=small, fill=MUTED)

        buf = io.BytesIO()
        img.save(buf, "PNG", optimize=True)
        return buf.getvalue()

    # ---------- files ----------

    def write(self, name: str, png: bytes) -> str:
        self.out_dir.mkdir(parents=True, exist_ok=True)
        (self.out_dir / f"{name}.png").write_bytes(png)
        version = hashlib.sha256(png).hexdigest()[:8]
        return f"{self.site_url}/cards/{name}.png?v={version}"

    def build(self, site_description: str, posts: list[Post]) -> dict[str, str]:
        """Return {page url: absolute card url}. "/" is the default for every other page."""
        domain = self.site_url.split("://", 1)[-1]
        urls = {"/": self.write("site", self.draw(site_description, domain))}
        for post in posts:
            footer = "   ".join([post.date.isoformat(), *(f"#{t}" for t in post.tags)])
            urls[post.url] = self.write(post.slug, self.draw(post.title, footer))
        return urls
