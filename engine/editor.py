"""Create, find and open posts."""
from __future__ import annotations

import datetime as dt
import json
import os
import shlex
import subprocess
from pathlib import Path

from .post import Post, load_post, slugify

NEW_POST = """---
title: {title}
date: {date}
tags: [{tags}]
summary: ""
draft: true
---

Write the post here. Set `draft: false` when it is ready.
"""


def new_post(posts_dir: Path, title: str, tags: list[str], today: dt.date | None = None) -> Path:
    today = today or dt.date.today()
    slug = slugify(title)
    clash = list(posts_dir.glob(f"*-{slug}.md"))
    if clash:
        raise FileExistsError(f"a post with slug '{slug}' exists: {clash[0].name}")
    path = posts_dir / f"{today.isoformat()}-{slug}.md"
    path.write_text(NEW_POST.format(
        title=json.dumps(title),  # quoted, so colons and # in titles are safe YAML
        date=today.isoformat(),
        tags=", ".join(slugify(t) for t in tags if t.strip()),
    ), encoding="utf-8")
    return path


def all_posts(posts_dir: Path) -> list[Post]:
    posts = [load_post(p) for p in posts_dir.glob("*.md")]
    return sorted(posts, key=lambda p: (p.date, p.slug), reverse=True)


def find_posts(posts_dir: Path, query: str) -> list[Post]:
    q = slugify(query)
    posts = all_posts(posts_dir)
    exact = [p for p in posts if p.slug == q]
    return exact or [p for p in posts if q in p.slug or query.lower() in p.title.lower()]


def open_in_editor(path: Path) -> int:
    editor = os.environ.get("VISUAL") or os.environ.get("EDITOR") or "nano"
    return subprocess.call([*shlex.split(editor), str(path)])
