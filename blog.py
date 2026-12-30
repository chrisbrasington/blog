#!/usr/bin/env python3
"""Write and build the blog.

    python blog.py new "Title" [--tags a,b] [--no-edit]
    python blog.py edit [part-of-slug]
    python blog.py list
    python blog.py build [--drafts]
    python blog.py serve [--port 8000] [--host 0.0.0.0] [--watch]      (includes drafts)

    python blog.py image add <post> [FILE ...] [--alt TEXT] [--name NAME]   (no FILE = clipboard)
    python blog.py image sync [post]        process ![alt](clipboard) / ![alt](path) placeholders
    python blog.py image status | prune [--dry-run] | rebuild [NAME ...]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import sys
import threading
import time
from pathlib import Path

from engine.build import build
from engine.config import Config
from engine.editor import all_posts, find_posts, new_post, open_in_editor
from engine.images import ImageError, Library, read_clipboard
from engine.post import load_pages


def cmd_new(cfg: Config, args) -> int:
    tags = args.tags.split(",") if args.tags else []
    path = new_post(cfg.posts_dir, args.title, tags)
    print(f"created {path.relative_to(cfg.root)}")
    if args.no_edit:
        return 0
    code = open_in_editor(path)
    sync_after_edit(cfg, path)
    return code


def sync_after_edit(cfg: Config, path) -> None:
    """Process any image placeholders written while the editor was open."""
    post = next(p for p in all_posts(cfg.posts_dir) if p.path == path)
    try:
        n = Library(cfg.root).sync(path, post.slug)
    except ImageError as err:
        print(f"image: {err}\n  fix the post, then run: python blog.py image sync {post.slug}", file=sys.stderr)
        return
    if n:
        print(f"processed {n} image(s) in {path.name}")


def choose(posts):
    for i, post in enumerate(posts, 1):
        print(f"{i:>3}  {post.date}  {post.slug}")
    answer = input("open #: ").strip()
    if not answer.isdigit() or not 1 <= int(answer) <= len(posts):
        print("no post picked")
        return None
    return posts[int(answer) - 1]


def cmd_edit(cfg: Config, args) -> int:
    posts = find_posts(cfg.posts_dir, args.query) if args.query else all_posts(cfg.posts_dir)
    if not posts:
        print(f"no post matches '{args.query}'. Try: python blog.py list")
        return 1
    post = posts[0] if len(posts) == 1 else choose(posts)
    if not post:
        return 1
    code = open_in_editor(post.path)
    sync_after_edit(cfg, post.path)
    return code


def pick_post(cfg: Config, query: str):
    posts = find_posts(cfg.posts_dir, query) if query else all_posts(cfg.posts_dir)
    if not posts:
        raise ValueError(f"no post matches '{query}'. Try: python blog.py list")
    post = posts[0] if len(posts) == 1 else choose(posts)
    if not post:
        raise ValueError("no post picked")
    return post


def all_texts(cfg: Config) -> list[str]:
    # whole files, so images named in front matter (preview_image, preview_side) count as used
    return [p.path.read_text(encoding="utf-8") for p in [*all_posts(cfg.posts_dir), *load_pages(cfg.pages_dir)]]


def cmd_image(cfg: Config, args) -> int:
    lib = Library(cfg.root, log=lambda m: print(m, file=sys.stderr))  # stdout stays clean for --print
    if args.action == "add":
        if args.post and Path(args.post).expanduser().is_file():  # `image add shot.png`: no post given
            args.files, args.post = [args.post, *args.files], ""
        post = pick_post(cfg, args.post)
        sources = [Path(f).expanduser() for f in args.files] or [read_clipboard()]
        lines = []
        for src in sources:
            name = args.name if len(sources) == 1 else ""
            url = lib.add(post.slug, src, name=name or args.alt[:60])
            lines.append(f"![{args.alt}]({url})")
        snippet = "\n\n".join(lines)
        if args.print:
            print(snippet)
        else:
            text = post.path.read_text(encoding="utf-8").rstrip("\n")
            post.path.write_text(f"{text}\n\n{snippet}\n", encoding="utf-8")
            print(f"appended to {post.path.name}:\n{snippet}")
    elif args.action == "sync":
        targets = [pick_post(cfg, args.post)] if args.post else all_posts(cfg.posts_dir)
        pages = [] if args.post else load_pages(cfg.pages_dir)
        total = sum(lib.sync(p.path, p.slug) for p in [*targets, *pages])
        print(f"processed {total} image placeholder(s)")
    elif args.action == "status":
        texts = all_texts(cfg)
        print(f"processed images: {len(lib.manifest.entries)}")
        unused, missing = lib.unused(texts), lib.missing(texts)
        print(f"\nnot used by any post: {len(unused)}" + ("  (python blog.py image prune)" if unused else ""))
        for k in unused:
            print(f"  {k}")
        print(f"\nlinks that need attention: {len(missing)}")
        for m in missing:
            print(f"  {m}")
    elif args.action == "prune":
        lib.prune(all_texts(cfg), dry_run=args.dry_run, originals=args.originals)
    elif args.action == "rebuild":
        lib.rebuild(args.names)
    return 0


def cmd_list(cfg: Config, args) -> int:
    for post in all_posts(cfg.posts_dir):
        flag = "draft" if post.draft else "     "
        print(f"{post.date}  {flag}  {post.slug:<40}  {', '.join(post.tags)}")
    return 0


def cmd_build(cfg: Config, args) -> int:
    build(cfg, include_drafts=args.drafts)
    return 0


# What --watch looks at. Engine code isn't here: Python doesn't reload it, so
# restart serve after changing engine/.
WATCHED_DIRS = ("posts", "pages", "templates", "assets", "images")
WATCHED_FILES = ("links.yaml",)


def source_snapshot(cfg: Config) -> set:
    """Every watched file with its modification time; changes when anything is edited, added or removed."""
    snapshot = set()
    for name in WATCHED_DIRS:
        for path in (cfg.root / name).rglob("*"):
            try:
                if path.is_file():
                    snapshot.add((path, path.stat().st_mtime))
            except FileNotFoundError:  # deleted while we looked
                pass
    for name in WATCHED_FILES:
        path = cfg.root / name
        if path.is_file():
            snapshot.add((path, path.stat().st_mtime))
    return snapshot


def rebuild_on_change(cfg: Config, interval: float = 1.0) -> None:
    """Runs in the background: rebuild the site (with drafts) whenever a watched file changes."""
    last = source_snapshot(cfg)
    while True:
        time.sleep(interval)
        current = source_snapshot(cfg)
        if current == last:
            continue
        last = current
        try:
            build(cfg, include_drafts=True)
        except Exception as err:  # a half-written post shouldn't stop the server
            print(f"rebuild failed: {err}", file=sys.stderr)


class PreviewHandler(http.server.SimpleHTTPRequestHandler):
    """Static files, but the browser must recheck every response before reusing it.

    Without this, browsers guess a cache lifetime from Last-Modified and can keep an
    old HTML page after a rebuild; ?v= fingerprints only help once the new HTML loads.
    Unchanged files still come back as a cheap 304.
    """

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def cmd_serve(cfg: Config, args) -> int:
    out = build(cfg, include_drafts=True)
    if args.watch:
        threading.Thread(target=rebuild_on_change, args=(cfg,), daemon=True).start()
    handler = functools.partial(PreviewHandler, directory=str(out))
    with http.server.ThreadingHTTPServer((args.host, args.port), handler) as server:
        rebuild = "rebuilds on change" if args.watch else "re-run to rebuild"
        print(f"serving http://{args.host}:{args.port}/  (ctrl+c to stop, {rebuild})")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="blog.py", description="Write and build the blog.")
    sub = p.add_subparsers(dest="command", required=True)

    s = sub.add_parser("new", help="start a new post (as a draft)")
    s.add_argument("title")
    s.add_argument("--tags", default="", help="comma separated, e.g. docker,homelab")
    s.add_argument("--no-edit", action="store_true", help="create the file, skip the editor")
    s.set_defaults(run=cmd_new)

    s = sub.add_parser("edit", help="open a post in $EDITOR")
    s.add_argument("query", nargs="?", default="", help="part of the slug or title")
    s.set_defaults(run=cmd_edit)

    s = sub.add_parser("image", help="add images to a post as responsive WebP",
                       description="Images become responsive WebP in images/<post-slug>/. "
                                   "Originals are kept in originals/.")
    act = s.add_subparsers(dest="action", required=True)
    a = act.add_parser("add", help="process files (or the clipboard) and append them to a post")
    a.add_argument("post", nargs="?", default="", help="part of the slug or title; blank = pick")
    a.add_argument("files", nargs="*", help="image files; none = the clipboard")
    a.add_argument("--alt", default="", help="alt text (describe the image)")
    a.add_argument("--name", default="", help="file name, default from alt text or the source name")
    a.add_argument("--print", action="store_true", help="print the markdown instead of appending it")
    a = act.add_parser("sync", help="process ![alt](clipboard) and ![alt](path) placeholders")
    a.add_argument("post", nargs="?", default="", help="default: every post and page")
    act.add_parser("status", help="unused images and broken links")
    a = act.add_parser("prune", help="delete processed images no post uses (originals kept)")
    a.add_argument("--dry-run", action="store_true")
    a.add_argument("--originals", action="store_true", help="delete their originals too")
    a = act.add_parser("rebuild", help="re-encode from originals/ after changing settings")
    a.add_argument("names", nargs="*", help="slug/name, default all")
    s.set_defaults(run=cmd_image)

    s = sub.add_parser("list", help="list all posts, newest first")
    s.set_defaults(run=cmd_list)

    s = sub.add_parser("build", help="write the site to _site/")
    s.add_argument("--drafts", action="store_true", help="include draft posts")
    s.set_defaults(run=cmd_build)

    s = sub.add_parser("serve", help="build with drafts and preview locally")
    s.add_argument("--port", type=int, default=8000)
    s.add_argument("--host", default="127.0.0.1", help="0.0.0.0 = reachable from the LAN")
    s.add_argument("--watch", action="store_true", help="rebuild when posts, pages, templates or assets change")
    s.set_defaults(run=cmd_serve)
    return p


def main(argv=None) -> int:
    args = parser().parse_args(argv)
    try:
        return args.run(Config(), args)
    except (ValueError, FileExistsError, FileNotFoundError, KeyError, ImageError) as err:
        print(f"error: {err}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
