#!/usr/bin/env python3
"""Write and build the blog.

    python blog.py new "Title" [--tags a,b] [--no-edit]
    python blog.py edit [part-of-slug]
    python blog.py list
    python blog.py build [--drafts]
    python blog.py serve [--port 8000]      (includes drafts)
"""
from __future__ import annotations

import argparse
import functools
import http.server
import sys

from engine.build import build
from engine.config import Config
from engine.editor import all_posts, find_posts, new_post, open_in_editor


def cmd_new(cfg: Config, args) -> int:
    tags = args.tags.split(",") if args.tags else []
    path = new_post(cfg.posts_dir, args.title, tags)
    print(f"created {path.relative_to(cfg.root)}")
    return 0 if args.no_edit else open_in_editor(path)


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
    return open_in_editor(post.path) if post else 1


def cmd_list(cfg: Config, args) -> int:
    for post in all_posts(cfg.posts_dir):
        flag = "draft" if post.draft else "     "
        print(f"{post.date}  {flag}  {post.slug:<40}  {', '.join(post.tags)}")
    return 0


def cmd_build(cfg: Config, args) -> int:
    build(cfg, include_drafts=args.drafts)
    return 0


def cmd_serve(cfg: Config, args) -> int:
    out = build(cfg, include_drafts=True)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out))
    with http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"serving http://127.0.0.1:{args.port}/  (ctrl+c to stop, re-run to rebuild)")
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

    s = sub.add_parser("list", help="list all posts, newest first")
    s.set_defaults(run=cmd_list)

    s = sub.add_parser("build", help="write the site to _site/")
    s.add_argument("--drafts", action="store_true", help="include draft posts")
    s.set_defaults(run=cmd_build)

    s = sub.add_parser("serve", help="build with drafts and preview locally")
    s.add_argument("--port", type=int, default=8000)
    s.set_defaults(run=cmd_serve)
    return p


def main(argv=None) -> int:
    args = parser().parse_args(argv)
    try:
        return args.run(Config(), args)
    except (ValueError, FileExistsError, FileNotFoundError, KeyError) as err:
        print(f"error: {err}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
