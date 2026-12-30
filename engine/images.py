"""Pre-process post images into responsive WebP.

    images/<post-slug>/NAME.webp         full size (what the markdown links to)
    images/<post-slug>/NAME-<w>.webp     smaller widths for srcset
    images/manifest.json                 sizes of everything above (read by the build)
    originals/<post-slug>/...            untouched sources, kept so `image rebuild` works

A post links images the normal markdown way, `![alt](/images/slug/name.webp)`.
At build time any image in the manifest gets srcset, sizes, width/height and lazy
loading, so each browser downloads only the width it needs.

In a post, write a placeholder and it is processed when you leave the editor
(or run `python blog.py image sync`):

    ![Caddy dashboard](clipboard)
    ![Caddy dashboard](~/Pictures/caddy.png)
"""
from __future__ import annotations

import datetime as dt
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import urllib.parse
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from .post import slugify

WIDTHS = (480, 800, 1200, 1600)  # srcset steps; the largest also caps full size
CAP_SLACK = 1.15                 # keep native width if within 15% of the cap (no soft near-1:1 resample)
QUALITY_PHOTO = 82               # lossy quality for photos (JPEG sources)
QUALITY_GRAPHIC = 90             # lossy quality for screenshots when lossless is too big
LOSSLESS_MAX_RATIO = 1.6         # screenshots stay lossless (crisp text) unless >1.6x the lossy size
SHARPEN = (0.6, 70, 2)           # UnsharpMask after shrinking; None to disable
SIZES = "(min-width: 48rem) 44rem, 100vw"  # how wide .prose draws an image

FRONT_MATTER_BLOCK = re.compile(r"\A---[ \t]*\n(.*?)\n---", re.S)
FRONT_MATTER_IMAGE = re.compile(r"/images/[^\s\"'\],]+")
IMAGE_REF = re.compile(r"!\[(?P<alt>[^\]]*)\]\((?P<src><[^>]+>|[^)\s]+)(?P<title>\s+\"[^\"]*\")?\)")
PASSTHROUGH = (".svg",)          # copied as-is, no srcset


class ImageError(Exception):
    pass


# ---------------------------------------------------------------- manifest
@dataclass
class Manifest:
    """{"slug/name": {"width", "height", "widths", "source", "sha", "encoding"}}"""

    path: Path
    entries: dict

    @classmethod
    def load(cls, images_dir: Path) -> "Manifest":
        path = images_dir / "manifest.json"
        entries = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        return cls(path, entries)

    def save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(dict(sorted(self.entries.items())), indent=2) + "\n", encoding="utf-8")

    @staticmethod
    def key_for_url(url: str) -> str | None:
        """/images/slug/name.webp -> slug/name"""
        m = re.fullmatch(r"/images/(.+)\.webp", url)
        return m.group(1) if m else None

    def img_attrs(self, url: str, base: str = "") -> dict | None:
        key = self.key_for_url(url)
        e = self.entries.get(key) if key else None
        if not e:
            return None
        full = f"{base}/images/{key}.webp"
        variant = lambda w: full if w == e["width"] else f"{base}/images/{key}-{w}.webp"
        return {
            "src": full,
            "srcset": ", ".join(f"{variant(w)} {w}w" for w in e["widths"]),
            "sizes": SIZES,
            "width": str(e["width"]),
            "height": str(e["height"]),
        }


# ---------------------------------------------------------------- clipboard
def _run(args: list[str]) -> bytes | None:
    if not shutil.which(args[0]):
        return None
    try:
        out = subprocess.run(args, capture_output=True, timeout=5)
    except subprocess.TimeoutExpired:
        return None
    return out.stdout if out.returncode == 0 and out.stdout else None


def read_clipboard() -> tuple[bytes, str] | Path:
    """Image bytes and a type, or a file path if a file (or a path as text) was copied.

    Tries wl-paste (Wayland), then xclip (X11 / XWayland)."""
    tools = [
        (lambda: (_run(["wl-paste", "--list-types"]) or b"").decode().split(),
         lambda t: _run(["wl-paste", "--no-newline", "--type", t])),
        (lambda: (_run(["xclip", "-selection", "clipboard", "-t", "TARGETS", "-o"]) or b"").decode().split(),
         lambda t: _run(["xclip", "-selection", "clipboard", "-t", t, "-o"])),
    ]
    if not any(shutil.which(t) for t in ("wl-paste", "xclip")):
        raise ImageError("reading the clipboard needs wl-clipboard (Wayland) or xclip (X11): "
                         "sudo apt install wl-clipboard xclip")
    for list_types, get in tools:
        types = list_types()
        if not types:
            continue
        for t in ("image/png", "image/webp", "image/jpeg", "image/gif", "image/bmp"):
            if t in types and (data := get(t)):
                return data, t.split("/")[1]
        for t in ("text/uri-list", "x-special/gnome-copied-files", "UTF8_STRING", "text/plain"):
            if t in types and (data := get(t)):
                for line in data.decode(errors="ignore").splitlines():
                    line = line.strip()
                    if line.startswith("file://"):
                        line = urllib.parse.unquote(line[7:])
                    p = Path(line).expanduser()
                    if line and p.is_file():
                        return p
    raise ImageError("no image on the clipboard (copy an image, or an image file in your file manager)")


# ---------------------------------------------------------------- encoding
def _pil():
    try:
        from PIL import Image, ImageFilter, ImageOps, ImageSequence
    except ImportError:
        raise ImageError("Pillow is not installed: pip install -r requirements.txt") from None
    return Image, ImageFilter, ImageOps, ImageSequence


def widths_for(original: int) -> list[int]:
    top = original if original <= WIDTHS[-1] * CAP_SLACK else WIDTHS[-1]
    return sorted({w for w in WIDTHS if w <= top * 0.9} | {top})  # skip near-duplicate steps


def _save_still(img, graphic: bool) -> tuple[bytes, str]:
    lossy = io.BytesIO()
    img.save(lossy, "WEBP", quality=QUALITY_GRAPHIC if graphic else QUALITY_PHOTO, method=6)
    if not graphic:
        return lossy.getvalue(), "lossy"
    lossless = io.BytesIO()
    img.save(lossless, "WEBP", lossless=True, quality=80, method=4)
    if lossless.tell() <= lossy.tell() * LOSSLESS_MAX_RATIO:
        return lossless.getvalue(), "lossless"
    return lossy.getvalue(), "lossy"


def encode(src: Path, out_dir: Path, name: str) -> dict:
    """Write NAME.webp + NAME-<w>.webp into out_dir. Strips all metadata (EXIF, GPS)."""
    Image, ImageFilter, ImageOps, ImageSequence = _pil()
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob(f"{name}*.webp"):
        if re.fullmatch(rf"{re.escape(name)}(-\d+)?\.webp", old.name):
            old.unlink()

    with Image.open(src) as im:
        animated = getattr(im, "is_animated", False)
        if animated:
            frames = [f.convert("RGBA") for f in ImageSequence.Iterator(im)]
            durations = [f.info.get("duration", im.info.get("duration", 100)) for f in ImageSequence.Iterator(im)]
            base_w, base_h = frames[0].size
        else:
            graphic = im.format != "JPEG"
            im = ImageOps.exif_transpose(im)
            alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
            im = im.convert("RGBA" if alpha else "RGB")
            if alpha and im.getchannel("A").getextrema()[0] == 255:
                im = im.convert("RGB")  # fully opaque: drop the alpha channel
            base_w, base_h = im.size

        widths = widths_for(base_w)
        modes = set()
        for w in widths:
            h = round(base_h * w / base_w)
            out = out_dir / (f"{name}.webp" if w == widths[-1] else f"{name}-{w}.webp")
            if animated:
                scaled = [f.resize((w, h), Image.LANCZOS) for f in frames]
                scaled[0].save(out, "WEBP", save_all=True, append_images=scaled[1:],
                               duration=durations, loop=0, quality=QUALITY_GRAPHIC, method=4)
                modes.add("animated")
            else:
                img = im
                if w != base_w:
                    img = im.resize((w, h), Image.LANCZOS, reducing_gap=3.0)
                    if SHARPEN:
                        img = img.filter(ImageFilter.UnsharpMask(*SHARPEN))
                data, mode = _save_still(img, graphic)
                out.write_bytes(data)
                modes.add(mode)

    top = widths[-1]
    return {"width": top, "height": round(base_h * top / base_w), "widths": widths,
            "encoding": "/".join(sorted(modes))}


# ---------------------------------------------------------------- adding
def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:16]


def kb(n: int) -> str:
    return f"{n / 1024:,.0f} KB" if n < 1024 ** 2 else f"{n / 1024 ** 2:,.1f} MB"


class Library:
    """Everything that touches images/, originals/ and the manifest."""

    def __init__(self, root: Path, log: Callable[[str], None] = print):
        self.root = root
        self.images = root / "images"
        self.originals = root / "originals"
        self.manifest = Manifest.load(self.images)
        self.log = log

    def _free_name(self, slug: str, name: str) -> str:
        taken = lambda n: f"{slug}/{n}" in self.manifest.entries or (self.images / slug / f"{n}.svg").exists()
        candidate, i = name, 2
        while taken(candidate):
            candidate, i = f"{name}-{i}", i + 1
        return candidate

    def add(self, slug: str, source: Path | tuple[bytes, str], name: str = "") -> str:
        """Process a file or clipboard bytes for a post. Returns the URL to put in the markdown."""
        if isinstance(source, Path):
            if not source.is_file():
                raise ImageError(f"no such file: {source}")
            data, ext, stem = source.read_bytes(), source.suffix.lower(), source.stem
        else:
            data, kind = source
            ext, stem = f".{kind}", dt.datetime.now().strftime("paste-%Y%m%d-%H%M%S")
        digest = sha(data)

        # same picture already added to this post? reuse it
        for key, e in self.manifest.entries.items():
            if key.startswith(f"{slug}/") and e.get("sha") == digest:
                self.log(f"  reuse  {key} (same image already processed)")
                return f"/images/{key}.webp"

        name = self._free_name(slug, slugify(name or stem))
        orig = self.originals / slug / f"{name}{ext}"
        orig.parent.mkdir(parents=True, exist_ok=True)
        orig.write_bytes(data)

        if ext in PASSTHROUGH:
            target = self.images / slug / f"{name}{ext}"
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(orig, target)
            self.log(f"  copy   {slug}/{name}{ext} (vector, served as-is)")
            return f"/images/{slug}/{name}{ext}"

        try:
            entry = encode(orig, self.images / slug, name)
        except Exception as err:
            orig.unlink(missing_ok=True)
            raise ImageError(f"{source if isinstance(source, Path) else 'clipboard'} is not a readable image ({err})")
        entry.update(source=orig.relative_to(self.root).as_posix(), sha=digest)
        key = f"{slug}/{name}"
        self.manifest.entries[key] = entry
        self.manifest.save()
        full = (self.images / f"{key}.webp").stat().st_size
        self.log(f"  done   {key}  widths {entry['widths']}  {kb(len(data))} -> {kb(full)} full size "
                 f"({entry['encoding']})")
        return f"/images/{key}.webp"

    # ------------------------------------------------------------ placeholders in posts
    def resolve(self, src: str, post_path: Path) -> Path | tuple[bytes, str] | None:
        """What a placeholder points at, or None if it is already a served/external URL."""
        src = src.strip("<>")
        if src.startswith(("/images/", "http://", "https://", "data:", "#")):
            return None
        if src.lower() in ("clipboard", "paste"):
            return read_clipboard()
        raw = Path(urllib.parse.unquote(src.removeprefix("file://"))).expanduser()
        for p in (raw, post_path.parent / raw, self.root / raw, Path.cwd() / raw):
            if p.is_file():
                return p.resolve()
        raise ImageError(f"{post_path.name}: image not found: {src}")

    def sync(self, post_path: Path, slug: str) -> int:
        """Replace placeholders in one post with processed images. Returns how many."""
        text = post_path.read_text(encoding="utf-8")
        count = 0

        def replace(m: re.Match) -> str:
            nonlocal count
            source = self.resolve(m.group("src"), post_path)
            if source is None:
                return m.group(0)
            alt = m.group("alt")
            url = self.add(slug, source, name=alt[:60] if alt else "")
            count += 1
            return f"![{alt}]({url}{m.group('title') or ''})"

        new = IMAGE_REF.sub(replace, text)
        if count:
            post_path.write_text(new, encoding="utf-8")
        return count

    # ------------------------------------------------------------ housekeeping
    def references(self, texts: list[str]) -> set[str]:
        """Image links in the body, plus /images/ paths named in front matter
        (preview_image, preview_side, thumbnail), so prune keeps those too."""
        refs = {m.group("src").strip("<>") for t in texts for m in IMAGE_REF.finditer(t)}
        for t in texts:
            head = FRONT_MATTER_BLOCK.match(t)
            if head:
                refs.update(FRONT_MATTER_IMAGE.findall(head.group(1)))
        return refs

    def unused(self, texts: list[str]) -> list[str]:
        refs = self.references(texts)
        return sorted(k for k in self.manifest.entries if f"/images/{k}.webp" not in refs)

    def missing(self, texts: list[str]) -> list[str]:
        """Image links that would 404 or are still placeholders."""
        bad = []
        for src in sorted(self.references(texts)):
            if src.startswith(("http://", "https://", "data:")):
                continue
            if not src.startswith("/images/"):
                bad.append(f"{src}  (placeholder; run: python blog.py image sync)")
            elif not (self.root / src.lstrip("/")).is_file():
                bad.append(f"{src}  (file not found)")
        return bad

    def prune(self, texts: list[str], dry_run: bool = False, originals: bool = False) -> None:
        for key in self.unused(texts):
            e = self.manifest.entries[key]
            slug, name = key.split("/", 1)
            files = [self.images / slug / (f"{name}.webp" if w == e["width"] else f"{name}-{w}.webp")
                     for w in e["widths"]]
            if originals:
                files.append(self.root / e["source"])
            freed = sum(f.stat().st_size for f in files if f.exists())
            self.log(f"  {'would delete' if dry_run else 'deleted'}  {key}  ({kb(freed)})")
            if not dry_run:
                for f in files:
                    f.unlink(missing_ok=True)
                del self.manifest.entries[key]
        if not dry_run:
            self.manifest.save()
            for d in (self.images, self.originals):
                for sub in d.glob("*/") if d.exists() else []:
                    if sub.is_dir() and not any(sub.iterdir()):
                        sub.rmdir()

    def rebuild(self, keys: list[str]) -> None:
        for key in keys or list(self.manifest.entries):
            e = self.manifest.entries.get(key)
            if not e:
                raise ImageError(f"no image named '{key}' (see: python blog.py image status)")
            src = self.root / e["source"]
            if not src.exists():
                self.log(f"  skip   {key}: original {e['source']} is missing")
                continue
            slug, name = key.split("/", 1)
            e.update(encode(src, self.images / slug, name))
            self.log(f"  done   {key}  widths {e['widths']}")
        self.manifest.save()


# ---------------------------------------------------------------- markdown hook
def responsive_images(manifest: Manifest, base: str = ""):
    """Markdown extension: give processed images srcset/sizes/width/height and lazy loading."""
    from markdown.extensions import Extension
    from markdown.treeprocessors import Treeprocessor

    class Responsive(Treeprocessor):
        def run(self, root):
            for i, img in enumerate(root.iter("img")):
                src = img.get("src", "")
                attrs = manifest.img_attrs(src, base)
                if attrs:
                    for k, v in attrs.items():
                        if k == "sizes" and img.get("sizes"):
                            continue  # set by another extension (timeline thumbnails)
                        img.set(k, v)
                elif base and src.startswith("/images/"):
                    img.set("src", base + src)
                img.set("decoding", "async")
                if i > 0:  # first image is probably near the top; let it load right away
                    img.set("loading", "lazy")

    class Ext(Extension):
        def extendMarkdown(self, md):
            md.treeprocessors.register(Responsive(md), "responsive_images", 0)

    return Ext()
