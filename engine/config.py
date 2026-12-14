"""Site settings. Change values here, not in the code that uses them."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class Config:
    title: str = "chrisincode // blog"
    description: str = "Homelab, self-hosting and programming notes."
    author: str = "Christopher Brasington"
    url: str = "https://blog.chrisincode.com"  # no trailing slash
    base: str = ""  # path prefix if the site is not at the domain root, e.g. "/blog"
    per_page: int = 10
    feed_size: int = 20
    # The home page draws a line above the first post older than this date: the day this
    # blog started. Posts before it came back from the old Blogger site.
    blog_start: dt.date = dt.date(2026, 12, 2)
    blog_start_title: str = "blog.chrisincode.com was created"
    blog_start_note: str = "Older posts below are resurrected from the archives."

    # Asset load order. Add a file to assets/ and list it here.
    css: tuple[str, ...] = (
        "css/fonts.css",
        "css/tokens.css",
        "css/base.css",
        "css/layout.css",
        "css/nav.css",
        "css/post-list.css",
        "css/prose.css",
        "css/callouts.css",
        "css/timeline.css",
        "css/code.css",
        "css/toc.css",
        "css/side-nav.css",
        "css/lightbox.css",
        "css/share.css",
        "css/tag-graph.css",
        "css/search.css",
    )
    head_js: tuple[str, ...] = ("js/theme.js",)  # runs before paint
    body_js: tuple[str, ...] = ("js/copy-code.js", "js/toc.js", "js/lightbox.js", "js/share.js",
                              "js/post-peek.js", "js/embed.js", "js/keys.js", "js/tag-graph.js", "js/search.js")
    favicon: str = "img/favicon.svg"

    root: Path = ROOT

    @property
    def posts_dir(self) -> Path:
        return self.root / "posts"

    @property
    def pages_dir(self) -> Path:
        return self.root / "pages"

    @property
    def templates_dir(self) -> Path:
        return self.root / "templates"

    @property
    def assets_dir(self) -> Path:
        return self.root / "assets"

    @property
    def images_dir(self) -> Path:
        return self.root / "images"

    @property
    def links_file(self) -> Path:
        return self.root / "links.yaml"  # groups for the links list at the end of posts

    @property
    def out_dir(self) -> Path:
        return self.root / "_site"
