"""Page builders.

Every builder takes a Site and yields (output path, text). To add a page type,
write a builder and add it to BUILDERS; build.py does not change.
"""
from __future__ import annotations

import datetime as dt
import html
import json
import re
from itertools import combinations
from collections import defaultdict
from dataclasses import dataclass, field
from typing import Callable, Iterator

from .assets import pick
from .config import Config
from .links import LinkGroup, group_links, post_links
from .post import Page, Post
from .templates import Templates

Output = tuple[str, str]
Builder = Callable[["Site"], Iterator[Output]]

RESERVED = {"posts", "tags", "page", "assets", "images", "cards", "search", "books"}

# Tags that stay separate but render as one "#a/#b" item when a post has both.
TAG_PAIRS = [("docker", "podman")]


@dataclass
class Site:
    config: Config
    posts: list[Post]
    pages: list[Page]
    templates: Templates
    render: Callable[..., str]  # markdown -> html; takes scratch_note= too
    assets: dict[str, str]  # asset path -> fingerprinted url
    link_groups: list[LinkGroup] = field(default_factory=list)  # from links.yaml
    cards: dict[str, str] = field(default_factory=dict)  # page url -> preview image url ("/" = default)
    image_attrs: Callable[[str], dict | None] = lambda url: None  # /images/... -> srcset etc., from the manifest
    _html: dict = field(default_factory=dict, init=False, repr=False)

    def html(self, item: Post | Page) -> str:
        if item.path not in self._html:
            self._html[item.path] = self.render(item.body, scratch_note=getattr(item, "scratch_note", ""))
        return self._html[item.path]

    def href(self, path: str) -> str:
        return self.config.base + path

    def absolute(self, path: str) -> str:
        return self.config.url + self.config.base + path


# ---------- helpers ----------

def esc(value) -> str:
    return html.escape(str(value), quote=True)


def out_file(url: str) -> str:
    path = url.strip("/")
    return f"{path}/index.html" if path else "index.html"


def index_url(n: int) -> str:
    return "/" if n == 1 else f"/page/{n}/"


def tag_url(tag: str) -> str:
    return f"/tags/{tag}/"


def excerpt(body_html: str, limit: int = 160) -> str:
    """Plain text of the first paragraph, for previews when a post has no summary."""
    match = re.search(r"<p>(.*?)</p>", body_html, re.S)
    text = html.unescape(re.sub(r"<[^>]+>", "", match.group(1) if match else ""))
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    return text[:limit].rsplit(" ", 1)[0].rstrip(".,;:") + "..."


HEADING = re.compile(r'<h([234])([^>]*)>(.*?)</h\1>', re.S)
HEADING_ID = re.compile(r'\bid="([^"]+)"')
# Left out of contents entries: margin notes on struck text, and the struck text itself.
TOC_DROP = re.compile(r'<span class="scratch-note">.*?</span>|<del>.*?</del>', re.S)
HEADING_BADGES = re.compile(r'\bdata-toc-badges="([^"]+)"')


def toc_badges(attrs: str) -> str:
    """data-toc-badges="container:12 custom:2" -> small counts after the entry, each with
    an icon drawn by CSS (.toc__badge--container)."""
    found = HEADING_BADGES.search(attrs)
    out = []
    for item in found.group(1).split() if found else []:
        name, _, count = item.partition(":")
        out.append(f'<span class="toc__badge toc__badge--{esc(name)}" title="{esc(count)} {esc(name)}">'
                   f'<span class="toc__badge-name">{esc(name)} </span>{esc(count)}</span>')
    return "".join(out)


def toc(site: Site, body_html: str, minimum: int = 2, extra: list[dict] | None = None) -> str:
    """Contents list from the h2/h3/h4 headings in a post, then extra rows (such as
    the links list). Headings with data-toc="skip" are left out; data-toc-badges adds counts. Empty if there are too few."""
    rows = [{"level": level, "id": esc(anchor.group(1)),
             "text": esc(" ".join(html.unescape(re.sub(r"<[^>]+>", "", TOC_DROP.sub("", inner))).split())),
             "badges": toc_badges(attrs)}
            for level, attrs, inner in HEADING.findall(body_html)
            if (anchor := HEADING_ID.search(attrs)) and 'data-toc="skip"' not in attrs]
    rows += [{"badges": "", **row} for row in extra or []]
    if len(rows) < minimum:
        return ""
    return site.templates.render("partials/toc.html",
                                 items=site.templates.render_each("partials/toc-item.html", rows))


def nice_date(d: dt.date) -> str:
    return d.isoformat()


def layout(site: Site, *, title: str, content: str, url: str, section: str = "",
           description: str = "", article: Post | None = None) -> str:
    c, t = site.config, site.templates
    description = esc(description or c.description)
    image = site.cards.get(url) or site.cards.get("/", "")

    def current(name: str) -> str:
        return ' aria-current="page"' if name == section else ""

    return t.render(
        "base.html",
        page_title=esc(f"{title} | {c.title}" if title else c.title),
        description=description,
        og_title=esc(title or c.title),
        og_type="article" if article else "website",
        og_image=t.render("partials/og-image.html", image=esc(image), alt=esc(title or c.title),
                          type="image/jpeg" if ".jpg?" in image else "image/png") if image else "",
        og_article=t.render("partials/og-article.html", published=article.date.isoformat(),
                            tags="".join(t.render("partials/og-tag.html", tag=esc(x)) for x in article.tags))
        if article else "",
        canonical=esc(site.absolute(url)),
        site_title=esc(c.title),
        base=c.base,
        search_index=site.href("/search.json"),
        favicon=site.assets[c.favicon],
        styles=t.render_each("partials/stylesheet.html", [{"href": u} for u in pick(site.assets, c.css)]),
        head_scripts=t.render_each("partials/script.html", [{"href": u} for u in pick(site.assets, c.head_js)]),
        scripts=t.render_each("partials/script.html", [{"href": u} for u in pick(site.assets, c.body_js)]),
        cur_posts=current("posts"),
        cur_tags=current("tags"),
        cur_about=current("about"),
        content=content,
        year=dt.date.today().year,
        author=esc(c.author),
    )


def tag_links(site: Site, tags: list[str]) -> str:
    partners = {}
    for a, b in TAG_PAIRS:
        if a in tags and b in tags:
            partners[a], partners[b] = b, None  # b is drawn alongside a
    items = []
    for t in tags:
        if t not in partners:
            items.append(site.templates.render(
                "partials/tag-link.html", href=site.href(tag_url(t)), name=esc(t)))
        elif (b := partners[t]) is not None:
            items.append(site.templates.render(
                "partials/tag-pair.html",
                href_a=site.href(tag_url(t)), name_a=esc(t),
                href_b=site.href(tag_url(b)), name_b=esc(b)))
    return "\n".join(items)


def post_items(site: Site, posts: list[Post], divider: bool = False) -> str:
    if not posts:
        return site.templates.render("partials/empty.html")
    items = site.templates.render_each("partials/post-item.html", [{
        "href": site.href(p.url),
        "title": esc(p.title),
        "iso": p.date.isoformat(),
        "date": nice_date(p.date),
        "summary": esc(p.summary),
        "tags": tag_links(site, p.tags),
        "draft": (" post-item--draft" if p.draft else "")
                 + (" post-item--same-date" if i and p.date == posts[i - 1].date else ""),
        "image": post_item_image(site, p),
    } for i, p in enumerate(posts)])
    if divider:
        items = blog_start_divider(site, posts, items)
    return items


def blog_start_divider(site: Site, posts: list[Post], items: str) -> str:
    """A line before the first post older than config.blog_start, if it is on this page."""
    start = site.config.blog_start
    old = next((p for p in site.posts if p.date < start), None)
    if old is None or old not in posts or old is site.posts[0]:
        return items
    marker = f'<li class="post-item'
    parts = items.split(marker)
    # parts[0] is whatever precedes the first item; item k is parts[k + 1].
    k = posts.index(old) + 1
    years = start.year - old.date.year - ((start.month, start.day) < (old.date.month, old.date.day))
    gap = f"{years} year{'s' if years != 1 else ''}" if years else "a while"
    line = site.templates.render("partials/blog-start.html", iso=start.isoformat(),
                                 date=nice_date(start), gap=gap,
                                 title=esc(site.config.blog_start_title),
                                 note=esc(site.config.blog_start_note))
    return marker.join(parts[:k]) + line + marker + marker.join(parts[k:])


def post_item_image(site: Site, post: Post) -> str:
    """The post's list thumbnail, linked to the post; empty if it has none.

    `thumbnail_castle` wins (the live castle from assets/castle/), then `thumbnail`
    (false hides it), else the first preview_image."""
    if post.thumbnail_castle:
        words = post.thumbnail_castle.split()
        return site.templates.render("partials/post-item-castle.html", href=site.href(post.url),
                                     mood=esc(words[0]), night="true" if "night" in words[1:] else "false",
                                     script=esc(site.assets["castle/castle.js"]))
    src = post.thumbnail if post.thumbnail is not None else next(iter(post.preview_image), "")
    if not src:
        return ""
    attrs = site.image_attrs(src) or {"src": site.href(src)}

    def img_attrs(sizes: str) -> str:
        return "".join(f' {k}="{esc(v)}"' for k, v in {**attrs, "sizes": sizes}.items() if k != "src")

    return site.templates.render("partials/post-item-image.html", href=site.href(post.url),
                                 fit=post.thumbnail_fit + (" post-item__image--keep-aspect" if post.thumbnail_keep_aspect else ""),
                                 src=esc(attrs["src"]), attrs=img_attrs("(max-width: 36rem) 100vw, 10rem"),
                                 zoom=site.templates.render("partials/post-item-zoom.html", src=esc(attrs["src"]),
                                                            attrs=img_attrs("36rem"))
                                 if post.thumbnail_zoom else "",
                                 alt=esc(post.title))


LINK_TAG = re.compile(r'<a ([^>]*?)href="([^"]+)"([^>]*)>(.*?)</a>', re.S)


def link_previews(site: Site, body_html: str, current: Post) -> str:
    """Give links to other posts a hover preview of that post's share card."""
    prefixes = (site.absolute("/posts/"), site.href("/posts/"))
    local = site.absolute("")  # card urls are absolute; serve them from this site instead

    def swap(m: re.Match) -> str:
        before, href, after, text = m.groups()
        path = next((href[len(p) - len("/posts/"):] for p in prefixes if href.startswith(p)), None)
        if path is None:
            return m.group(0)
        url = path.split("#", 1)[0].split("?", 1)[0]
        url = url if url.endswith("/") else url + "/"
        card = site.cards.get(url)
        if not card or url == current.url:
            return m.group(0)
        card = site.href(card[len(local):]) if card.startswith(local) else card
        attrs = f"{before}href=\"{href}\"{after}"
        if 'class="' in attrs:
            attrs = attrs.replace('class="', 'class="post-peek ', 1)
        else:
            attrs = f'class="post-peek" {attrs}'
        return (f'<a {attrs}>{text}' + site.templates.render("partials/post-peek.html", src=esc(card))
                + "</a>")

    return LINK_TAG.sub(swap, body_html)


def link(site: Site, *, href: str, label: str, cls: str, rel: str = "") -> str:
    return site.templates.render("partials/link.html", href=esc(href), label=label, cls=cls,
                                 rel=f' rel="{rel}"' if rel else "")


# ---------- builders ----------

def index_pages(site: Site) -> Iterator[Output]:
    per = site.config.per_page
    posts = site.posts
    # While there are fewer than a page of posts since config.blog_start, keep the
    # archived ones (and the blog-start entry) off page 1: it starts page 2 instead.
    first_old = next((i for i, p in enumerate(posts) if p.date < site.config.blog_start), None)
    head = posts[:first_old] if first_old and first_old < per else []
    rest = posts[len(head):]
    chunks = ([head] if head else []) + [rest[i:i + per] for i in range(0, len(rest), per)] or [[]]
    total = len(chunks)
    for n, chunk in enumerate(chunks, 1):
        pager = ""
        if total > 1:
            newer = link(site, href=site.href(index_url(n - 1)), label="&larr; newer",
                         cls="pager__link", rel="prev") if n > 1 else ""
            older = link(site, href=site.href(index_url(n + 1)), label="older &rarr;",
                         cls="pager__link pager__link--older", rel="next") if n < total else ""
            pager = site.templates.render("partials/pager.html", newer=newer, older=older, n=n, total=total)
        body = site.templates.render(
            "index.html",
            intro=site.templates.render("partials/intro.html", description=esc(site.config.description), base=site.config.base)
            if n == 1 else "",
            items=post_items(site, chunk, divider=True),
            pager=pager,
        )
        url = index_url(n)
        yield out_file(url), layout(site, title="" if n == 1 else f"Page {n}", content=body,
                                    url=url, section="posts")


def links_section(site: Site, post: Post) -> str:
    """The "Links in this post" list, grouped by site, or nothing if the post has no links."""
    links = post_links(site.html(post), site.absolute)
    if not links:
        return ""
    t = site.templates

    def items(group):
        return t.render_each("partials/post-link.html", [
            {"href": esc(url), "text": esc(text),
             "url": "" if text == url else f'<span class="post-links__url">{esc(url)}</span>'}
            for url, text in group])

    groups = group_links(links, site.link_groups)
    if len(groups) == 1:  # one heading over everything says nothing
        return t.render("partials/post-links.html", groups=t.render(
            "partials/post-link-group.html", heading="", items=items(groups[0][1])))
    return t.render("partials/post-links.html", groups="\n".join(
        t.render("partials/post-link-group.html",
                 heading=f'<h3 class="post-links__site">{esc(name)}</h3>', items=items(group))
        for name, group in groups))


def post_pages(site: Site) -> Iterator[Output]:
    posts = site.posts
    for i, post in enumerate(posts):
        newer = posts[i - 1] if i > 0 else None
        older = posts[i + 1] if i + 1 < len(posts) else None

        def nav(p: Post | None, direction: str, label: str, rel: str) -> str:
            if not p:
                return ""
            return site.templates.render("partials/post-nav-link.html", href=site.href(p.url),
                                         dir=direction, label=label, title=esc(p.title), rel=rel)

        links = links_section(site, post) if post.links else ""
        contents = toc(site, site.html(post),
                       extra=[{"level": "2", "id": "post-links-title", "text": "Links"}] if links else None)
        side_links = "".join(
            site.templates.render("partials/side-nav-link.html", href=site.href(p.url), dir=d,
                                  label=label, title=esc(p.title), rel=rel)
            for p, d, label, rel in ((older, "older", "older", "prev"),
                                     (newer, "newer", "newer", "next")) if p)
        side_keys = site.templates.render("partials/side-nav-keys.html")
        side_nav = (site.templates.render("partials/side-nav.html", keys=side_keys, links=side_links)
                    if side_links else "")
        side = (site.templates.render("partials/post-side.html", toc=contents, nav=side_nav)
                if contents or side_nav else "")
        body = site.templates.render(
            "post.html",
            side=side,
            layout_mod=" post-layout--side" if side else "",
            title=esc(post.title),
            iso=post.date.isoformat(),
            date=nice_date(post.date),
            tags=tag_links(site, post.tags),
            draft=site.templates.render("partials/draft-note.html") if post.draft else "",
            body=link_previews(site, site.html(post), post),
            links=links,
            share_url=esc(site.absolute(post.url)),
            older=nav(older, "older", "&larr; older", "prev"),
            newer=nav(newer, "newer", "newer &rarr;", "next"),
            home=site.href("/"),
        )
        yield out_file(post.url), layout(site, title=post.title, content=body, url=post.url,
                                         section="posts", description=post.summary or excerpt(site.html(post)),
                                         article=post)


def _by_tag(posts: list[Post]) -> dict[str, list[Post]]:
    tags: dict[str, list[Post]] = defaultdict(list)
    for post in posts:
        for tag in post.tags:
            tags[tag].append(post)
    return dict(sorted(tags.items()))


def tag_graph_json(site: Site, tags: dict[str, list[Post]]) -> str:
    """Nodes (tags) and links (posts two tags share) for the graph on /tags/, see js/tag-graph.js."""
    weights: dict[tuple[str, str], int] = defaultdict(int)
    for post in site.posts:
        for a, b in combinations(sorted(set(post.tags)), 2):
            weights[a, b] += 1
    data = {
        "nodes": [{"id": t, "count": len(ps), "href": site.href(tag_url(t)),
                   "last": max(p.date for p in ps).isoformat()} for t, ps in tags.items()],
        "links": [{"source": a, "target": b, "weight": w} for (a, b), w in sorted(weights.items())],
    }
    # "<" escaped so a tag can never close the <script> it sits in
    return json.dumps(data, separators=(",", ":")).replace("<", "\\u003c")


def tag_pages(site: Site) -> Iterator[Output]:
    tags = _by_tag(site.posts)
    cloud = site.templates.render_each("partials/tag-count.html", [
        {"href": site.href(tag_url(t)), "name": esc(t), "count": len(ps)} for t, ps in tags.items()])
    body = site.templates.render("tags.html", tags=cloud, graph=tag_graph_json(site, tags))
    yield out_file("/tags/"), layout(site, title="Tags", content=body, url="/tags/", section="tags")

    for tag, posts in tags.items():
        body = site.templates.render("tag.html", tag=esc(tag), count=len(posts),
                                     noun="post" if len(posts) == 1 else "posts",
                                     items=post_items(site, posts), all_tags=site.href("/tags/"))
        url = tag_url(tag)
        yield out_file(url), layout(site, title=f"#{tag}", content=body, url=url, section="tags")


def books_page(site: Site) -> Iterator[Output]:
    posts = _by_tag(site.posts).get("ereader", [])
    body = site.templates.render(
        "books.html",
        ereader_tag=site.href(tag_url("ereader")),
        count=len(posts),
        items=post_items(site, posts),
    )
    yield out_file("/books/"), layout(
        site,
        title="Books",
        content=body,
        url="/books/",
        section="books",
        description="What I'm reading and #ereader notes.",
    )


def standalone_pages(site: Site) -> Iterator[Output]:
    for page in site.pages:
        if page.slug in RESERVED:
            raise ValueError(f"pages/{page.path.name}: '{page.slug}' is a reserved path")
        body = site.templates.render("page.html", title=esc(page.title), body=site.html(page))
        yield out_file(page.url), layout(site, title=page.title, content=body, url=page.url,
                                         section=page.slug, description=page.summary)


def search(site: Site) -> Iterator[Output]:
    """search.json (what js/search.js matches against) and /search/, every post listed;
    the script hides the ones that don't match ?q=."""
    index = [{"u": site.href(p.url), "t": p.title, "d": p.date.isoformat(), "g": p.tags, "s": p.summary,
              "x": " ".join(html.unescape(re.sub(r"<[^>]+>", " ", site.html(p))).split())}
             for p in site.posts]
    yield "search.json", json.dumps(index, separators=(",", ":"))
    items = post_items(site, site.posts).replace(" post-item--same-date", "")
    body = site.templates.render("search.html", items=items)
    yield out_file("/search/"), layout(site, title="Search", content=body, url="/search/", section="search")


def not_found(site: Site) -> Iterator[Output]:
    body = site.templates.render("404.html", home=site.href("/"))
    yield "404.html", layout(site, title="Not found", content=body, url="/404.html")


def feed(site: Site) -> Iterator[Output]:
    posts = site.posts[: site.config.feed_size]

    def stamp(d: dt.date) -> str:
        return f"{d.isoformat()}T00:00:00Z"

    entries = site.templates.render_each("partials/feed-entry.xml", [{
        "title": esc(p.title),
        "url": esc(site.absolute(p.url)),
        "updated": stamp(p.date),
        "summary": esc(p.summary),
        "content": esc(site.html(p)),
        "categories": "".join(f'<category term="{esc(t)}"/>' for t in p.tags),
    } for p in posts])
    updated = stamp(posts[0].date) if posts else stamp(dt.date.today())
    yield "feed.xml", site.templates.render(
        "feed.xml", title=esc(site.config.title), subtitle=esc(site.config.description),
        site_url=esc(site.absolute("")), author=esc(site.config.author), updated=updated, entries=entries)


def sitemap(site: Site) -> Iterator[Output]:
    urls = ["/", "/tags/", "/search/"] + [p.url for p in site.posts] + [p.url for p in site.pages]
    urls += [tag_url(t) for t in _by_tag(site.posts)]
    rows = [{"loc": esc(site.absolute(u))} for u in urls]
    yield "sitemap.xml", site.templates.render(
        "sitemap.xml", urls=site.templates.render_each("partials/sitemap-url.xml", rows))


BUILDERS: list[Builder] = [
    index_pages, post_pages, tag_pages, books_page, standalone_pages, search, not_found, feed, sitemap,
]
