"""Link preview cards (Open Graph images) for Discord, Slack, iMessage and friends.

Each build draws a 1200x630 card for the home page and for every post, in the
site's colours. A post's front matter picks how many images the card shows:

    preview: 0      title card, no image
    preview: 1      one image behind the title card's text
    preview: 2      two images side by side (more counts as 2)
    preview_image:  which image(s) to use, a path or a list; the rest come from
                    the post's own images in order
    preview_side:   one image beside the title instead of behind it, full height on the
                    right, no dark layer over it (the castle still, for example). Wins over preview.

Without `preview`, the card uses up to the post's first two images, or the
title card if it has none. Only local raster images count (no SVG, no URLs).
URLs carry ?v=<hash> so chat apps refetch a card that changed.
"""
from __future__ import annotations

import hashlib
import io
from pathlib import Path

from .images import IMAGE_REF
from .post import Post

W, H = 1200, 630
PAD = 72
GAP = 6  # between two images
SIDE_MARGIN = 40  # around a preview_side image
MAX_IMAGES = 2
RASTER = (".webp", ".png", ".jpg", ".jpeg", ".gif")

# Dark theme colours, copied from assets/css/tokens.css. Change them together.
BG = "#161821"
LINE = "#2d3141"
TEXT = "#dfe2ea"
MUTED = "#8f95a8"
ACCENT = "#ffb000"
SCRIM = 170  # opacity (of 255) of the dark layer between an image and the title text

WORDMARK_FONT = "DotGothic16-Regular.ttf"
TEXT_FONT = "AtkinsonHyperlegible-Regular.ttf"


class Cards:
    def __init__(self, fonts_dir: Path, out_dir: Path, site_url: str, root: Path):
        from PIL import ImageFont

        self._font = lambda name, size: ImageFont.truetype(str(fonts_dir / name), size)
        self.out_dir = out_dir
        self.root = root  # site source root; /images/... resolves under it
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

    def draw(self, title: str, footer: str, background: Path | None = None, side: Path | None = None) -> bytes:
        from PIL import Image, ImageDraw, ImageOps

        img = Image.new("RGB", (W, H), BG)
        text_w = W - 2 * PAD
        if side:
            with Image.open(side) as src:
                src = src.convert("RGB")
                sh = H - 2 * SIDE_MARGIN
                sw = round(src.width * sh / src.height)
                # whole-number upscales stay crisp for pixel art
                resample = Image.NEAREST if sh >= src.height * 2 else Image.LANCZOS
                img.paste(src.resize((sw, sh), resample), (W - SIDE_MARGIN - sw, SIDE_MARGIN))
            text_w = W - PAD - sw - SIDE_MARGIN - 40
        elif background:
            with Image.open(background) as src:
                img = ImageOps.fit(src.convert("RGB"), (W, H), Image.LANCZOS)
            img = Image.blend(img, Image.new("RGB", (W, H), BG), SCRIM / 255)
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
        font, lines = self._wrap(title, TEXT_FONT, 76 if text_w > 900 else 60, text_w, 4 if side else 3)
        step = int(font.size * 1.2)
        top = (H - step * len(lines)) // 2 + 10
        for i, line in enumerate(lines):
            d.text((PAD, top + i * step), line, font=font, fill=TEXT)

        # footer: date and tags, or the site's description
        d.line([PAD, H - PAD - 44, PAD + text_w, H - PAD - 44], fill=LINE, width=2)
        small, foot = self._wrap(footer, TEXT_FONT, 32, text_w, 1)
        d.text((PAD, H - PAD - 24), foot[0], font=small, fill=MUTED)

        buf = io.BytesIO()
        if background or side:
            img.save(buf, "JPEG", quality=85, optimize=True, progressive=True)
        else:
            img.save(buf, "PNG", optimize=True)
        return buf.getvalue()

    def _local(self, src: str) -> Path | None:
        src = src.strip("<>")
        if not src.startswith("/images/") or not src.lower().endswith(RASTER):
            return None
        path = self.root / src.lstrip("/")
        return path if path.is_file() else None

    def post_images(self, post: Post) -> list[Path]:
        """The images for a post's card: preview_image first, then the post's own, in order."""
        want = MAX_IMAGES if post.preview is None else min(post.preview, MAX_IMAGES)
        found: list[Path] = []
        for src in post.preview_image:
            path = self._local(src)
            if not path:
                raise ValueError(f"{post.path.name}: preview_image {src} is not a local "
                                 "raster image under /images/")
            if path not in found:
                found.append(path)
        for m in IMAGE_REF.finditer(post.body):
            path = self._local(m.group("src"))
            if path and path not in found:
                found.append(path)
        return found[:want]

    def draw_images(self, paths: list[Path]) -> bytes:
        from PIL import Image, ImageOps

        img = Image.new("RGB", (W, H), BG)
        slot = (W - GAP * (len(paths) - 1)) // len(paths)
        for i, path in enumerate(paths):
            with Image.open(path) as src:
                tile = ImageOps.fit(src.convert("RGB"), (slot, H), Image.LANCZOS)
            img.paste(tile, (i * (slot + GAP), 0))

        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=85, optimize=True, progressive=True)
        return buf.getvalue()

    # ---------- files ----------

    def write(self, name: str, data: bytes, ext: str = "png") -> str:
        self.out_dir.mkdir(parents=True, exist_ok=True)
        (self.out_dir / f"{name}.{ext}").write_bytes(data)
        version = hashlib.sha256(data).hexdigest()[:8]
        return f"{self.site_url}/cards/{name}.{ext}?v={version}"

    def build(self, site_description: str, posts: list[Post]) -> dict[str, str]:
        """Return {page url: absolute card url}. "/" is the default for every other page."""
        domain = self.site_url.split("://", 1)[-1]
        urls = {"/": self.write("site", self.draw(site_description, domain))}
        for post in posts:
            footer = "   ".join([post.date.isoformat(), *(f"#{t}" for t in post.tags)])
            images = self.post_images(post)
            side = self._local(post.preview_side) if post.preview_side else None
            if post.preview_side and not side:
                raise ValueError(f"{post.path.name}: preview_side {post.preview_side} is not a local "
                                 "raster image under /images/")
            if side:
                urls[post.url] = self.write(post.slug, self.draw(post.title, footer, side=side), "jpg")
            elif len(images) == 2:
                urls[post.url] = self.write(post.slug, self.draw_images(images), "jpg")
            elif images:
                urls[post.url] = self.write(post.slug, self.draw(post.title, footer, images[0]), "jpg")
            else:
                urls[post.url] = self.write(post.slug, self.draw(post.title, footer))
        return urls
