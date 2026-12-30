---
title: "Turning observability into something people actually want to look at"
date: 2026-12-30
tags: [professional, devops, observability, uptime-kuma, javascript, pixel-art]
summary: "Monitoring is usually a wall of green circles. Mine is a castle with a guard who reacts when something breaks, built from Uptime Kuma, Azure DevOps and Azure."
draft: true
thumbnail_castle: panic
preview_side: /images/turning-observability-into-something-people-want-to-look-at/castle-guard-in-panic.webp
---

<script src="/assets/castle/castle.js" defer></script>
<script src="/assets/board/board.js" defer></script>
<script src="/assets/pipeline/pipeline.js" defer></script>

Monitoring critical systems usually looks pretty boring. It's a list of services with a row of green circles for every check. That's useful, but it's not much to look at, and once it was up on a TV running 24/7, I wanted it to at least be interesting.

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

This is really about keeping track of a bunch of microservices and a lot of apps. The production API in the middle serves multiple web apps (the sites), the kiosks, and a mobile app, and it leans on other APIs and services behind it. So when something's wrong, the hard part, and the important part, is pinning down where it's actually happening. Is it communication between things? The backend? The app itself? Something else entirely?

It isn't always the obvious piece. A kiosk can have a hardware failure that has nothing to do with the backend. Or one dependency can have a problem on its own, like reserved seating for the theater, while everything else is fine. That's a big part of why the board is a diagram and not a list: it should point at the piece that's actually broken.

## Uptime Kuma

[Uptime Kuma](https://github.com/louislam/uptime-kuma) does the actual checking. Every service gets a monitor, Kuma calls it on a timer, and it keeps the history. That's where the rows of green circles come from. The yellow and red in the Internal API row up top is an upgrade with some downtime: one retry, a few failed checks, then back up.

The board reads Kuma's public status page, which already has every monitor with its recent checks and uptime, so the board doesn't need a login of its own. A small mapping file says which monitor belongs to which box on the diagram. If a service doesn't have a monitor, it says "Not monitored" instead of quietly looking healthy.

When a check fails, Kuma tries again before it calls the service down. I show that in-between state as **Retrying** in yellow, so one slow response doesn't turn the whole room red.

<div class="board">
<div class="board-frame" data-side="left" data-name="Web app" data-host="P1v3, 2 instances">
<div class="board-node" data-icon="ticket" data-name="etickets" data-kind="Website" data-state="retrying"></div>
<div class="board-node" data-icon="school" data-name="learning" data-kind="Website" data-uptime="99.9%"></div>
</div>
<div class="board-hub" data-name="Production API"></div>
</div>

## Health checks in the APIs

Each API has a health endpoint: a URL that answers quickly with whether the service, and the things it depends on, are working. Kuma calls those. Having a check per dependency (cache, database, payments, sign-in) means the board can say *which* part failed, not just that the API is unhappy.

This is the part that made the diagram worth it. When a dependency goes down, its line to the API turns red and dashed, and the blame lands on the dependency instead of the API in the middle.

<div class="board">
<div class="board-hub" data-name="Production API"></div>
<div class="board-node" data-side="right" data-icon="lock" data-name="SSO" data-kind="Sign-in" data-uptime="100%"></div>
<div class="board-node" data-side="right" data-icon="redis" data-name="Redis" data-kind="Cache" data-state="down" data-detail="Down since 10:14 AM (6 min)"></div>
<div class="board-node" data-side="right" data-icon="card" data-name="Stripe" data-kind="Payments" data-uptime="99.9%"></div>
</div>

## Hardware (ticketing kiosks)

Kiosks sell tickets and memberships to guests at the museum. There's a whole fleet of them, so instead of one status, each kiosk gets its own dot: round for one kind, square for the digital ones. A dot goes yellow when that kiosk's build agent is offline. Where that comes from is the next section.

<div class="board">
<div class="board-node" data-side="left" data-icon="kiosk" data-name="Kiosks" data-fleet="Lobby: o o o s s; Inside: o o! s"></div>
<div class="board-hub" data-name="Production API"></div>
</div>

## Azure DevOps and Azure

Everything else comes from Azure. A small service reads it on a timer and hands the board one summary. It never changes anything, so it only gets read-only access:

- **An Azure DevOps token** that can read builds, releases and agent pools. That covers the pipeline runs, which build is live in each environment, and which kiosk agents are online.
- **An Azure service principal** with the Reader role. That covers the hosting side: each App Service plan's performance tier and how many instances it's running. That's the "P1v3, 2 instances" under the web apps above.

Both of those expire, so the board also warns when a token or secret is getting close, before the data just quietly stops updating.

### The release pipeline

<!-- More detail here: why pre-prod was added, how the slot swap works, when a rollback has been needed. -->

Every release goes through the same steps:

- **Build** and **Test**. Originally test was the only automatic one. It deploys every hour on its own, so it always has the latest code.
- **Staging** is where people do their testing. The automation and integration tests run here too.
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

These are the animations I hope I don't see very often. The guard kicks back in a lounge chair when only staging or test is down, runs to whichever side has the problem, and gets woken up (and isn't happy about it) if production goes down at night.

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

## Imperfection, but we do our best

Things can go wrong without anything showing up in health monitoring. Sometimes it's a bug that only shows up in the logs or as 500 errors, and the board has no idea. But if you get enough of those and pay attention, you can usually track down a bug from them.

This system isn't perfect, and it was never designed all at once. It grew over time. Most of the time, we had an issue that got missed, and afterward it either became a new thing to watch on the board or a new automated test in the pipeline.

That's how it's meant to keep going. Between Uptime Kuma and new health endpoints in the APIs, the dashboard can grow to cover new service checks and dependencies, and it can drop apps that go away, too.

<div class="castle" data-mood="patrol" data-wide="96" data-gate="3" aria-label="The guard patrolling a wide castle wall"></div>
