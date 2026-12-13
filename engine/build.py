"""Build the site: clean _site/, copy assets, write every page."""
from __future__ import annotations

import functools
import shutil
from pathlib import Path
from typing import Callable

from .assets import publish
from .cards import Cards
from .config import Config
from .images import Library, responsive_images
from .links import load_groups
from .markdown import render_markdown
from .pages import BUILDERS, Site
from .post import load_pages, load_posts
from .templates import Templates

ROOT_FILES = ("CNAME", "robots.txt")


def copy_tree(src: Path, dest: Path, skip: set[str]) -> None:
    """Copy files only, without metadata. shutil.copytree/copy2 also copy extended
    attributes, including the SELinux label, which a container may not set (Fedora
    logs an AVC denial, though the copy still works)."""
    for path in sorted(src.rglob("*")):
        if path.is_file() and path.name not in skip:
            target = dest / path.relative_to(src)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(path, target)


def build(config: Config, include_drafts: bool = False, log: Callable[[str], None] = print) -> Path:
    out = config.out_dir
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)

    assets = publish(config.assets_dir, out / "assets", config.base)
    if config.images_dir.exists():
        copy_tree(config.images_dir, out / "images", skip={".gitkeep", "manifest.json"})
    for name in ROOT_FILES:
        if (config.root / name).exists():
            shutil.copy(config.root / name, out / name)
    (out / ".nojekyll").write_text("")

    images = Library(config.root, log=log)
    site = Site(
        config=config,
        posts=load_posts(config.posts_dir, include_drafts),
        pages=load_pages(config.pages_dir),
        templates=Templates(config.templates_dir),
        render=functools.partial(render_markdown, extra=[responsive_images(images.manifest, config.base)]),
        assets=assets,
        link_groups=load_groups(config.links_file),
        image_attrs=functools.partial(images.manifest.img_attrs, base=config.base),
    )
    site.cards = Cards(config.assets_dir / "fonts", out / "cards", site.absolute(""), config.root).build(config.description, site.posts)

    written = 0
    for builder in BUILDERS:
        for rel, text in builder(site):
            target = out / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(text, encoding="utf-8")
            written += 1

    for problem in images.missing([p.body for p in site.posts] + [p.body for p in site.pages]):
        log(f"warning: image {problem}")

    drafts = sum(p.draft for p in site.posts)
    note = f" ({drafts} drafts)" if drafts else ""
    log(f"built {written} pages from {len(site.posts)} posts{note} -> {out.relative_to(config.root)}/")
    return out
