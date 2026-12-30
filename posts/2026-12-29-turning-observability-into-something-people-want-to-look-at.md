---
title: "Turning observability into something people actually want to look at"
date: 2026-12-29
tags: [professional, devops, observability, uptime-kuma, javascript, pixel-art, podman]
summary: "Monitoring is usually a wall of green circles. That's a bit boring so I made mine a castle with a guard who reacts when something breaks, built from Uptime Kuma, Azure DevOps and Azure."
thumbnail_castle: panic
preview_side: /images/turning-observability-into-something-people-want-to-look-at/castle-guard-in-panic.webp
---

<script src="/assets/castle/castle.js" defer></script>
<script src="/assets/board/board.js" defer></script>
<script src="/assets/pipeline/pipeline.js" defer></script>

> [!NOTE]
> This post is a glimpse into my professional work - it has been abstracted to generic services, but you should know I work for a museum involved in selling admission tickets and memberships across web apps and physical hardware like self-serve kiosks.

Monitoring critical systems usually looks pretty boring (*if you're even lucky it exists at all*). It's a list of services with a row of green circles for every check. That's useful, but it's not much to look at, and once it was up on a TV running 24/7, I wanted it to at least be interesting.

<div class="checks" data-names="Production API, Redis, Kiosks, Internal API!"></div>

I started by turning it into more of a server diagram. It helps to see the apps separately from the things they depend on, because a lot of the time one dependency is the whole problem. From there it turned into something closer to a game: a castle, with a guard who patrols the wall and reacts when something breaks.

<div class="castle-row">
<figure><div class="castle" data-mood="patrol"></div><figcaption><strong>patrol</strong><br>all quiet</figcaption></figure>
<figure><div class="castle" data-mood="left"></div><figcaption><strong>left</strong><br>one service down</figcaption></figure>
<figure><div class="castle" data-mood="panic"></div><figcaption><strong>panic</strong><br>several down</figcaption></figure>
<figure><div class="castle" data-mood="sleep"></div><figcaption><strong>sleep</strong><br>9 PM to 7 AM</figcaption></figure>
</div>

I feel like when the guard is panicking, I can relax and focus on fixing the problem, because the guard is already panicking for me.

This post is an overview of how it works: what I read out of DevOps and the infrastructure, and how I show health and problems in a way that's actually fun to watch.

## What the board reads

There are really only two things feeding it:

- **Health:** is each service answering right now, and how has it done over the last day? That comes from Uptime Kuma.
- **Change:** what's being deployed, where, and what's live in each environment. That comes from Azure DevOps and Azure.

Everything else is presentation: a map of which service calls which, and colors that mean the same thing everywhere. Green is up, yellow needs a look, red is down.

## A lot of services, a lot of apps

This is really about keeping track of a bunch of microservices and a lot of apps. The production API in the middle serves multiple web apps (the sites), physical hardware like ticketing kiosks, and a mobile app, and it leans on other APIs and services behind it. So when something's wrong, the hard part, and the important part, is pinning down where it's actually happening. Is it communication between things? The backend? The app itself? Something else entirely?

It isn't always the obvious piece. A kiosk can have a hardware failure that has nothing to do with the backend. Or one dependency can have a problem on its own, like reserved seating for the theater, while everything else is fine. That's a big part of why the board is a diagram and not a list: it should point at the piece that's actually broken.

## Uptime Kuma

[Uptime Kuma](https://github.com/louislam/uptime-kuma) does the actual checking. Every service gets a monitor, Kuma calls it on a timer, and it keeps the history. That's where the rows of green circles come from. The yellow and red in the Internal API row up top is an upgrade with some downtime: one retry, a few failed checks, then back up.

### What a check looks like

Kuma has a lot of monitor types, but I mostly use two of them:

- **HTTP(s):** call a URL and expect a good status code, like a 200. Simple, and plenty for a website.
- **HTTP(s) - Json Query:** call a URL, read the JSON that comes back, and check a value in it. This is the one I use for the APIs.

That second one usually points at a health endpoint on one of my APIs, something like `/api/health`. It answers with a bit of JSON about itself and the things it depends on:

```json
{
  "status": "Healthy",
  "checks": {
    "database": "Healthy",
    "redis": "Healthy",
    "payments": "Healthy"
  }
}
```

A monitor can check the overall `status`, or a single piece like `checks.redis`, and expect `Healthy`. So one endpoint can back several monitors, one per dependency. A 200 alone only tells you the API answered; the JSON tells you whether it's actually okay. The [Uptime Kuma wiki](https://github.com/louislam/uptime-kuma/wiki) has the details on monitor types and settings.

### Using Kuma's data for my own dashboard

Kuma comes with its own status pages, and those pages are backed by a small JSON API that anything can read. That's what the board uses. It doesn't need a login, it doesn't touch the monitors, it just reads two URLs for a status page:

- `/api/status-page/<slug>` lists the groups and monitors on the page.
- `/api/status-page/heartbeat/<slug>` has the recent checks for each monitor, plus its uptime.

The heartbeat one looks roughly like this (trimmed way down):

```json
{
  "heartbeatList": {
    "12": [
      { "status": 1, "time": "2026-12-29 17:01:12", "ping": 48 },
      { "status": 2, "time": "2026-12-29 17:02:12", "ping": null },
      { "status": 0, "time": "2026-12-29 17:03:12", "ping": null }
    ]
  },
  "uptimeList": { "12_24": 0.9987 }
}
```

`12` is the monitor's id. A `status` of 1 is up, 0 is down, 2 is pending (Kuma is retrying), and 3 is maintenance. `12_24` is that monitor's uptime over the last 24 hours. That's really all the board needs: the newest check for the color, how long it's been down for the "Down since" text, and the uptime for the percentage.

From there, a small mapping file says which monitor belongs to which box on the diagram. If a service doesn't have a monitor, it says "Not monitored" instead of quietly looking healthy.

When a check fails, Kuma tries again before it calls the service down. I show that in-between state as **Retrying** in yellow, so one slow response doesn't turn the whole room red.

<div class="board">
<div class="board-frame" data-side="left" data-name="Web app" data-host="P1v3, 2 instances">
<div class="board-node" data-icon="ticket" data-name="etickets" data-kind="Website" data-state="retrying"></div>
<div class="board-node" data-icon="school" data-name="learning" data-kind="Website" data-uptime="99.9%"></div>
</div>
<div class="board-hub" data-name="Production API"></div>
</div>

## Health checks in the APIs

Every API gets a health endpoint like the one above, with a check for each thing it depends on (cache, database, payments, sign-in). That way the board can say *which* part failed, not just that the API is unhappy.

This is the part that made the diagram worth it. When a dependency goes down, its line to the API turns red and dashed, and the blame lands on the dependency instead of the API in the middle.

<div class="board">
<div class="board-hub" data-name="Production API"></div>
<div class="board-node" data-side="right" data-icon="lock" data-name="SSO" data-kind="Sign-in" data-uptime="100%"></div>
<div class="board-node" data-side="right" data-icon="redis" data-name="Redis" data-kind="Cache" data-state="down" data-detail="Down since 10:14 AM (6 min)"></div>
<div class="board-node" data-side="right" data-icon="card" data-name="Stripe" data-kind="Payments" data-uptime="99.9%"></div>
</div>

## Hardware (ticketing kiosks)

Kiosks sell tickets and memberships to guests at the museum. There's a whole fleet of them, so instead of one status, each kiosk gets its own dot: round for one kind (those with physical printers in this case) and square for the digital ones. A dot goes yellow when that kiosk's build agent is offline. Where that comes from is the next section. This has room to grow into unique failure states of each machine.

<div class="board">
<div class="board-node" data-side="left" data-icon="kiosk" data-name="Kiosks" data-fleet="Lobby: o o o s s; Inside: o o! s"></div>
<div class="board-hub" data-name="Production API"></div>
</div>

## Azure DevOps and Azure

Everything else comes from Azure. A small service reads it on a timer and hands the board one summary. It only needs read-only access:

- **An Azure DevOps token** that can read builds, releases and agent pools ([personal access tokens and scopes](https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/use-personal-access-tokens-to-authenticate)). That covers the pipeline runs, which build is live in each environment, and which kiosk agents are online. The REST API calls are plain GETs: [builds](https://learn.microsoft.com/en-us/rest/api/azure/devops/build/builds/list), [releases](https://learn.microsoft.com/en-us/rest/api/azure/devops/release/releases/list), [pipeline runs](https://learn.microsoft.com/en-us/rest/api/azure/devops/pipelines/runs/list) and [agents](https://learn.microsoft.com/en-us/rest/api/azure/devops/distributedtask/agents/list).
- **An Azure service principal** with the [Reader role](https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles/general). That covers the hosting side: each App Service plan's performance tier and how many instances it's running. That's the "P1v3, 2 instances" under the web apps above.

If you want to poke at the Azure side yourself, the [az CLI](https://learn.microsoft.com/en-us/cli/azure/appservice/plan) gets you the same thing in one line:

```bash
az appservice plan show --name <plan> --resource-group <group> \
  --query "{tier: sku.name, instances: sku.capacity}"
```

Both of those expire, so the board also warns when a token or secret is getting close, before the data just quietly stops updating.

### The release pipeline

<!-- More detail here: why pre-prod was added, how the slot swap works, when a rollback has been needed. -->

Every release goes through the same steps:

- **Build** and **Test**. Originally test was the only automatic one. It deploys every main branch commit on its own, so it always has the latest code.
- **Staging** is where people do their testing and where preview content is made before go-live. The automation and integration tests run here too.
- **Pre-prod** is the newer piece. It deploys into a slot next to production and then swaps it in, so a release goes out with zero downtime.
- **Production** is that swap.
- **Clean up** is the way back. Until it runs, the previous version is still sitting in the other slot, and swapping again is a rollback. Skipping it keeps that option open.

Approvals are what move a release along. Approving a stage starts it, and whoever approves it can let it run now or defer it to a set time. So approvals double as the schedule for releasing code: something can get approved during the day and go out at a quiet hour, and the board shows when it's going to start.

<div class="pipeline" data-heading="Web app deploy">
<div class="pipeline-run" data-at="staging" data-state="running" data-build="20261229.4" data-since="9:42 AM"></div>
<div class="pipeline-run" data-at="pre-prod" data-state="waiting" data-build="20261229.2" data-since="8:15 AM"></div>
<div class="pipeline-run" data-at="production" data-state="scheduled" data-build="20261228.6" data-since="Dec 29, 10:00 PM"></div>
</div>

The web apps aren't the only thing shipped this way. The other APIs have their own pipelines with the same steps and approvals, and the board shows which build of each one is live in production, staging and test.

## The guard

These are the animations I hope I don't see very often. The guard kicks back in a lounge chair when only staging or test is down, runs to whichever side has the problem, and gets woken up (and isn't happy about it) if production goes down at night (fingers crossed - it never should, but this may represent scheduled maintenance).

<div class="castle-row">
<figure><div class="castle" data-mood="lounge"></div><figcaption><strong>lounge</strong><br>only staging or test down</figcaption></figure>
<figure><div class="castle" data-mood="right"></div><figcaption><strong>right</strong><br>a dependency is down</figcaption></figure>
<figure><div class="castle" data-mood="panic" data-night="true"></div><figcaption><strong>woken up</strong><br>production down at night</figcaption></figure>
<figure><div class="castle" data-mood="surrender"></div><figcaption><strong>surrender</strong><br>the API itself is down</figcaption></figure>
</div>

To build any of this, I needed a way to break things without actually breaking things. So the board takes simulation options in the URL. They change the real data from Kuma and DevOps right before it's drawn, so a fake outage goes down the exact same path a real one would:

- `?down=redis` takes a service down. A list works too, so `?down=redis,stripe` takes down two and sends the guard into a panic.
- `?retrying=etickets` puts a service into the Retrying state.
- `?cert=sso` gives it a certificate that expires in 9 days.
- `?missing=stripe` hides its monitor, to check the "Not monitored" warning.
- `?hour=22` pretends it's 10 PM. That's how I tested the guard's bedtime without staying up for it.
- `?deploy=pre-prod:waiting` fakes a release at any step and state, like waiting for approval or scheduled.
- `?token=devops:expired` fakes the warning for an expiring login.

They combine, so `?down=redis&hour=22` is a production outage in the middle of the night. Whenever any of them are on, the board stamps SIMULATION across the whole screen, so nobody walks by and thinks production is actually down.

## Imperfection, but we stay vigilant

Things can go wrong without anything showing up in health monitoring. Sometimes it's a bug that only shows up in the logs or as 500 errors, and the board has no idea. But if you get enough of those and pay attention, you can usually track down a bug from them.

This system isn't perfect, and it was never designed all at once. It grew over time. Most of the time, we had an issue that got missed, and afterward it either became a new thing to watch on the board or a new automated test in the pipeline.

That's how it's meant to keep going. Between Uptime Kuma and new health endpoints in the APIs, the dashboard can grow to cover new service checks and dependencies, and it can drop apps that go away, too.

### Room to grow
I have ideas of growth here. They invovle things I know how to dig deeper and read myself, but the could change the visual presentation in a helpful way. They range from:

- generally monitoring and showing activity
    - monitoring CPU/memory for auto-scaling that changes the castle size or knight's behavior
    - reading logs for errors 
    - reading order logs
    - monitoring account creation or error logs
    - bug/jira tickets
    - threat monitoring

In the meanwhile, patrol on our little guard night! Thank you for your watchful eye!
<div class="castle" data-mood="patrol" data-wide="96" data-gate="3" aria-label="The guard patrolling a wide castle wall"></div>
