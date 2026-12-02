"""Copy static assets and fingerprint them for cache busting.

Each file's URL gets ?v=<first 8 hex of its sha256>. Change a file, its URL
changes on every page, and browsers fetch the new copy.
"""
from __future__ import annotations

import hashlib
import shutil
from pathlib import Path


def fingerprint(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]


def publish(src: Path, dest: Path, base: str) -> dict[str, str]:
    """Copy src/** to dest/** and return {"css/base.css": "/assets/css/base.css?v=1a2b3c4d"}."""
    urls: dict[str, str] = {}
    for path in sorted(src.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(src).as_posix()
        target = dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, target)
        urls[rel] = f"{base}/assets/{rel}?v={fingerprint(path)}"
    return urls


def pick(urls: dict[str, str], names: tuple[str, ...]) -> list[str]:
    missing = [n for n in names if n not in urls]
    if missing:
        raise FileNotFoundError(f"listed in config but not in assets/: {', '.join(missing)}")
    return [urls[n] for n in names]
