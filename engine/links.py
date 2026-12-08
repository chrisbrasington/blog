"""The links in a post, for the "Links in this post" list at the end of it.

Reads the post's rendered HTML and returns each link once, in the order it
first appears, with the text it was first written with. Same-page anchors
(#section) and tag pages (/tags/...) are skipped. Other site links
(/posts/...) get the full URL.
"""
from __future__ import annotations

from html.parser import HTMLParser
from typing import Callable


class _Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links: list[tuple[str, str]] = []
        self._href: str | None = None
        self._text: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self._href = dict(attrs).get("href") or None
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self._href is not None:
            self.links.append((self._href, " ".join("".join(self._text).split())))
            self._href = None


def post_links(body_html: str, absolute: Callable[[str], str]) -> list[tuple[str, str]]:
    """[(full url, link text)], one per distinct URL. absolute() turns /path into a full URL."""
    parser = _Collector()
    parser.feed(body_html)
    seen: set[str] = set()
    out: list[tuple[str, str]] = []
    for href, text in parser.links:
        if href.startswith("#"):
            continue
        url = absolute(href) if href.startswith("/") else href
        if url.startswith(absolute("/tags/")):
            continue
        key = url.rstrip("/")
        if key in seen:
            continue
        seen.add(key)
        out.append((url, text or url))
    return out
