"""The links in a post, for the "Links in this post" list at the end of it.

Reads the post's rendered HTML and returns each link once, in the order it
first appears, with the text it was first written with. Same-page anchors
(#section) and tag pages (/tags/...) are skipped. Other site links
(/posts/...) get the full URL.

group_links() sorts them into the groups in links.yaml (see that file), then
by site for the rest: subdomains count as the main domain, so
blog.chrisincode.com and nextfest.chrisincode.com are both chrisincode.com.
A site with one link goes in "Other".
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path
from typing import Callable
from urllib.parse import urlsplit

import yaml

OTHER = "Other"


@dataclass(frozen=True)
class LinkGroup:
    name: str
    domains: tuple[str, ...] = ()
    contains: tuple[str, ...] = ()

    def matches(self, url: str) -> bool:
        host = (urlsplit(url).hostname or "").lower()
        if any(host == d or host.endswith("." + d) for d in self.domains):
            return True
        url = url.lower()
        return any(
            re.search(rf"(?<![a-z0-9]){re.escape(w)}(?![a-z0-9])", url) for w in self.contains
        )


def load_groups(path: Path) -> list[LinkGroup]:
    """The groups in links.yaml, in order. No file means no groups."""
    if not path.exists():
        return []
    data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    groups = []
    for i, g in enumerate(data.get("groups") or [], 1):
        if not isinstance(g, dict) or not g.get("name"):
            raise ValueError(f"{path.name}: group {i} needs a name")
        lower = lambda key: tuple(str(v).lower().strip() for v in (g.get(key) or []))
        if not lower("domains") and not lower("contains"):
            raise ValueError(f"{path.name}: group {g['name']!r} needs domains or contains")
        groups.append(LinkGroup(str(g["name"]), lower("domains"), lower("contains")))
    return groups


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
        key = url.rstrip("/").replace("://www.", "://", 1)
        if key in seen:
            continue
        seen.add(key)
        out.append((url, text or url))
    return out


def site_of(url: str) -> str:
    """Main domain of a URL: store.steampowered.com -> steampowered.com.
    Takes the last two labels, so it would group example.co.uk under co.uk."""
    host = (urlsplit(url).hostname or "").removeprefix("www.")
    if not host or host.replace(".", "").isdigit():
        return host
    return ".".join(host.split(".")[-2:])


def group_links(links: list[tuple[str, str]], config: list[LinkGroup] = ()
                ) -> list[tuple[str, list[tuple[str, str]]]]:
    """[(heading, links)]: the links.yaml groups that have links, in file order; then
    other sites with 2+ links, most first; then "Other" for the rest."""
    named: dict[str, list[tuple[str, str]]] = {g.name: [] for g in config}
    by_site: dict[str, list[tuple[str, str]]] = {}
    for link in links:
        group = next((g for g in config if g.matches(link[0])), None)
        if group:
            named[group.name].append(link)
        else:
            by_site.setdefault(site_of(link[0]) or OTHER, []).append(link)
    groups = [(name, items) for name, items in named.items() if items]
    sites = [(site, items) for site, items in by_site.items() if len(items) > 1 and site != OTHER]
    sites.sort(key=lambda g: -len(g[1]))
    rest = [link for site, items in by_site.items() if len(items) == 1 or site == OTHER for link in items]
    return groups + sites + ([(OTHER, rest)] if rest else [])
