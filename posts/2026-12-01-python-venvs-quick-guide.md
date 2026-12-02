---
title: "Python virtual environments: the short version"
date: 2026-12-01
tags: [python, linux]
summary: "Create, use and throw away a venv, and why pip install outside one now fails."
draft: false
---

Most Linux distros now block `pip install` into the system Python. You get `error: externally-managed-environment` and a long message. The fix is a virtual environment: a folder with its own Python and its own packages, one per project.

## Create and activate

```console
$ cd my-project
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ which python
/home/you/my-project/.venv/bin/python
```

The `(.venv)` prefix means it is active. `pip install` now goes into `.venv/`, not the system.

## Install, then record what you installed

```console
(.venv) $ pip install requests pyyaml
(.venv) $ pip freeze > requirements.txt
```

On another machine, or after deleting `.venv`:

```console
$ python3 -m venv .venv
$ .venv/bin/pip install -r requirements.txt
```

## Things worth knowing

- **Don't commit `.venv/`.** Add it to `.gitignore`. Commit `requirements.txt`.
- **You don't have to activate.** `.venv/bin/python script.py` uses the venv directly. Handy in cron jobs and systemd units.
- **Leave with `deactivate`.**
- **Broken venv?** Delete the folder and make a new one. It holds nothing you can't rebuild.
- **Moved the project folder?** Recreate the venv. Paths inside it are absolute.

## A systemd service using the venv

```ini
[Service]
WorkingDirectory=/opt/my-bot
ExecStart=/opt/my-bot/.venv/bin/python bot.py
Restart=on-failure
```

## Faster option: uv

[uv](https://docs.astral.sh/uv/) does the same job much faster and is worth a look once the basics make sense:

```console
$ uv venv
$ uv pip install -r requirements.txt
```
