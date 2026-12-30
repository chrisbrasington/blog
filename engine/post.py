"""Load posts and pages from markdown files with YAML front matter."""
from __future__ import annotations

import datetime as dt
import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml

POST_FILENAME = re.compile(r"^(\d{4}-\d{2}-\d{2})-([a-z0-9][a-z0-9-]*)\.md$")
FRONT_MATTER = re.compile(r"\A---[ \t]*\n(.*?)\n---[ \t]*\n?(.*)\Z", re.S)


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", str(text).lower()).strip("-")
    return slug or "untitled"


@dataclass
class Post:
    slug: str
    title: str
    date: dt.date
    body: str
    path: Path
    tags: list[str] = field(default_factory=list)
    summary: str = ""
    draft: bool = False
    preview: int | None = None  # images on the link card: 0, 1 or 2; None picks from the post
    preview_image: list[str] = field(default_factory=list)  # which images, before the post's own
    preview_side: str = ""  # one image beside the title on the link card, not behind it
    thumbnail: str | None = None  # post list image; None = first preview_image, "" = none
    thumbnail_fit: str = "top"  # how the thumbnail is cropped: top, center or contain
    thumbnail_keep_aspect: bool = False  # show the thumbnail at its own aspect ratio, uncropped
    thumbnail_zoom: bool = True  # larger copy on mouse hover; thumbnail_zoom: false turns it off
    thumbnail_castle: str = ""  # post list shows the live castle instead of an image: a mood, e.g. "panic" or "panic night"
    scratch_note: str = ""  # margin note on ~~struck~~ text; empty uses the default
    links: bool = True  # "Links in this post" list at the end; links: false hides it

    @property
    def url(self) -> str:
        return f"/posts/{self.slug}/"


@dataclass
class Page:
    """A standalone page such as About. No date, no tags."""

    slug: str
    title: str
    body: str
    path: Path
    summary: str = ""

    @property
    def url(self) -> str:
        return f"/{self.slug}/"


def split_front_matter(text: str) -> tuple[dict, str]:
    match = FRONT_MATTER.match(text)
    if not match:
        return {}, text
    meta = yaml.safe_load(match.group(1)) or {}
    if not isinstance(meta, dict):
        raise ValueError("front matter must be 'key: value' lines")
    return meta, match.group(2)


def _as_date(value) -> dt.date:
    if isinstance(value, dt.datetime):
        return value.date()
    if isinstance(value, dt.date):
        return value
    return dt.date.fromisoformat(str(value))


def _as_tags(value) -> list[str]:
    if not value:
        return []
    if isinstance(value, str):
        value = value.split(",")
    return [slugify(t) for t in value if str(t).strip()]


def _as_preview(value) -> int | None:
    if value is None:
        return None
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise ValueError(f"preview must be 0, 1 or 2, not {value!r}")
    return min(value, 2)


def _as_list(value) -> list[str]:
    if not value:
        return []
    return [str(v) for v in ([value] if isinstance(value, str) else value)]


THUMBNAIL_FITS = ("top", "center", "contain")


def _as_thumbnail(value) -> str | None:
    if value is None:
        return None
    if value is False:
        return ""
    return str(value)


def _as_fit(value) -> str:
    fit = str(value or "top")
    if fit not in THUMBNAIL_FITS:
        raise ValueError(f"thumbnail_fit must be one of {', '.join(THUMBNAIL_FITS)}, not {fit!r}")
    return fit


def load_post(path: Path) -> Post:
    match = POST_FILENAME.match(path.name)
    if not match:
        raise ValueError(f"{path.name}: post files must be named YYYY-MM-DD-slug.md")
    try:
        meta, body = split_front_matter(path.read_text(encoding="utf-8"))
        slug = match.group(2)
        return Post(
            slug=slug,
            title=str(meta.get("title") or slug.replace("-", " ")),
            date=_as_date(meta.get("date") or match.group(1)),
            body=body,
            path=path,
            tags=_as_tags(meta.get("tags")),
            summary=str(meta.get("summary") or ""),
            draft=bool(meta.get("draft", False)),
            preview=_as_preview(meta.get("preview")),
            preview_image=_as_list(meta.get("preview_image")),
            preview_side=str(meta.get("preview_side") or ""),
            thumbnail=_as_thumbnail(meta.get("thumbnail")),
            thumbnail_fit=_as_fit(meta.get("thumbnail_fit")),
            thumbnail_keep_aspect=bool(meta.get("thumbnail_keep_aspect", False)),
            thumbnail_zoom=bool(meta.get("thumbnail_zoom", True)),
            thumbnail_castle=str(meta.get("thumbnail_castle") or ""),
            scratch_note=str(meta.get("scratch_note") or ""),
            links=bool(meta.get("links", True)),
        )
    except (ValueError, yaml.YAMLError) as err:
        raise ValueError(f"{path.name}: {err}") from None


def load_posts(folder: Path, include_drafts: bool = False) -> list[Post]:
    posts = [load_post(p) for p in sorted(folder.glob("*.md"))]
    if not include_drafts:
        posts = [p for p in posts if not p.draft]
    seen: dict[str, Path] = {}
    for post in posts:
        if post.slug in seen:
            raise ValueError(f"duplicate slug '{post.slug}': {seen[post.slug].name} and {post.path.name}")
        seen[post.slug] = post.path
    return sorted(posts, key=lambda p: (p.date, p.slug), reverse=True)


def load_pages(folder: Path) -> list[Page]:
    pages = []
    for path in sorted(folder.glob("*.md")):
        meta, body = split_front_matter(path.read_text(encoding="utf-8"))
        slug = slugify(path.stem)
        pages.append(Page(slug=slug, title=str(meta.get("title") or path.stem), body=body,
                          path=path, summary=str(meta.get("summary") or "")))
    return pages
