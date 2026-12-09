---
title: "My self-hosting journey"
date: 2026-12-08
tags: [linux, selfhosting, docker, podman]
summary: "Twenty-seven years of linux computers in closets, one year at a time."
links: false   # no "Links in this post" list; the timeline links each entry already
---

<div class="chart" style="margin:0 0 var(--space-4)">
<svg viewBox="0 0 790 320" width="100%" role="img" aria-labelledby="shj-title" style="display:block"><title id="shj-title">Line graph of containers and things I wrote, per year, 2015 to 2026. Containers: 1 in 2015, 1 in 2021, 15 in 2026. Written by me: 1 in 2016, 3 in 2022, 2 in 2023, 2 in 2024, 1 in 2025, 3 in 2026.</title><defs><filter id="shj-p1" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter><filter id="shj-p2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.8"/></filter></defs><path d="M44 184.7H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 184.7H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="190.7" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">5</text><path d="M44 107.3H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 107.3H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="113.3" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">10</text><path d="M44 30.0H640" filter="url(#shj-p1)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:1;opacity:0.3825"/><path d="M44 30.0H640" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.6;opacity:0.2025"/><text x="34" y="36.0" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">15</text><text x="34" y="268" text-anchor="end" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">0</text><path d="M40 262H646" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M40 262H646" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><text x="44.0" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">2015</text><text x="98.2" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;16</text><text x="152.4" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;17</text><text x="206.5" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;18</text><text x="260.7" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;19</text><text x="314.9" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;20</text><text x="369.1" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;21</text><text x="423.3" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;22</text><text x="477.5" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;23</text><text x="531.6" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;24</text><text x="585.8" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;25</text><text x="640.0" y="288" text-anchor="middle" style="font-family:var(--font-hand);fill:var(--muted);font-size:18px">&#8217;26</text><path d="M44.0 246.5 L98.2 262.0 L152.4 262.0 L206.5 262.0 L260.7 262.0 L314.9 262.0 L369.1 246.5 L423.3 262.0 L477.5 262.0 L531.6 262.0 L585.8 262.0 L640.0 30.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:2;opacity:0.85"/><path d="M44.0 246.5 L98.2 262.0 L152.4 262.0 L206.5 262.0 L260.7 262.0 L314.9 262.0 L369.1 246.5 L423.3 262.0 L477.5 262.0 L531.6 262.0 L585.8 262.0 L640.0 30.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.2;opacity:0.45"/><path d="M40.0 246.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M40.0 246.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="44.0" cy="246.5" r="10" style="fill:transparent"><title>2015: 1 containers</title></circle><path d="M94.2 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M94.2 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="98.2" cy="262.0" r="10" style="fill:transparent"><title>2016: 0 containers</title></circle><path d="M148.4 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M148.4 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="152.4" cy="262.0" r="10" style="fill:transparent"><title>2017: 0 containers</title></circle><path d="M202.5 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M202.5 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="206.5" cy="262.0" r="10" style="fill:transparent"><title>2018: 0 containers</title></circle><path d="M256.7 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M256.7 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="260.7" cy="262.0" r="10" style="fill:transparent"><title>2019: 0 containers</title></circle><path d="M310.9 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M310.9 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="314.9" cy="262.0" r="10" style="fill:transparent"><title>2020: 0 containers</title></circle><path d="M365.1 246.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M365.1 246.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="369.1" cy="246.5" r="10" style="fill:transparent"><title>2021: 1 containers</title></circle><path d="M419.3 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M419.3 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="423.3" cy="262.0" r="10" style="fill:transparent"><title>2022: 0 containers</title></circle><path d="M473.5 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M473.5 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="477.5" cy="262.0" r="10" style="fill:transparent"><title>2023: 0 containers</title></circle><path d="M527.6 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M527.6 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="531.6" cy="262.0" r="10" style="fill:transparent"><title>2024: 0 containers</title></circle><path d="M581.8 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M581.8 262.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="585.8" cy="262.0" r="10" style="fill:transparent"><title>2025: 0 containers</title></circle><path d="M636.0 30.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M636.0 30.0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="640.0" cy="30.0" r="10" style="fill:transparent"><title>2026: 15 containers</title></circle><path d="M44.0 262.0 L98.2 246.5 L152.4 262.0 L206.5 262.0 L260.7 262.0 L314.9 262.0 L369.1 262.0 L423.3 215.6 L477.5 231.1 L531.6 231.1 L585.8 246.5 L640.0 215.6" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:2;opacity:0.85"/><path d="M44.0 262.0 L98.2 246.5 L152.4 262.0 L206.5 262.0 L260.7 262.0 L314.9 262.0 L369.1 262.0 L423.3 215.6 L477.5 231.1 L531.6 231.1 L585.8 246.5 L640.0 215.6" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:1.2;opacity:0.45"/><path d="M40.0 258.0L48.0 266.0M48.0 258.0L40.0 266.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M40.0 258.0L48.0 266.0M48.0 258.0L40.0 266.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="44.0" cy="262.0" r="10" style="fill:transparent"><title>2015: 0 written by me</title></circle><path d="M94.2 242.5L102.2 250.5M102.2 242.5L94.2 250.5" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M94.2 242.5L102.2 250.5M102.2 242.5L94.2 250.5" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="98.2" cy="246.5" r="10" style="fill:transparent"><title>2016: 1 written by me</title></circle><path d="M148.4 258.0L156.4 266.0M156.4 258.0L148.4 266.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M148.4 258.0L156.4 266.0M156.4 258.0L148.4 266.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="152.4" cy="262.0" r="10" style="fill:transparent"><title>2017: 0 written by me</title></circle><path d="M202.5 258.0L210.5 266.0M210.5 258.0L202.5 266.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M202.5 258.0L210.5 266.0M210.5 258.0L202.5 266.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="206.5" cy="262.0" r="10" style="fill:transparent"><title>2018: 0 written by me</title></circle><path d="M256.7 258.0L264.7 266.0M264.7 258.0L256.7 266.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M256.7 258.0L264.7 266.0M264.7 258.0L256.7 266.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="260.7" cy="262.0" r="10" style="fill:transparent"><title>2019: 0 written by me</title></circle><path d="M310.9 258.0L318.9 266.0M318.9 258.0L310.9 266.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M310.9 258.0L318.9 266.0M318.9 258.0L310.9 266.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="314.9" cy="262.0" r="10" style="fill:transparent"><title>2020: 0 written by me</title></circle><path d="M365.1 258.0L373.1 266.0M373.1 258.0L365.1 266.0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M365.1 258.0L373.1 266.0M373.1 258.0L365.1 266.0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="369.1" cy="262.0" r="10" style="fill:transparent"><title>2021: 0 written by me</title></circle><path d="M419.3 211.6L427.3 219.6M427.3 211.6L419.3 219.6" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M419.3 211.6L427.3 219.6M427.3 211.6L419.3 219.6" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="423.3" cy="215.6" r="10" style="fill:transparent"><title>2022: 3 written by me</title></circle><path d="M473.5 227.1L481.5 235.1M481.5 227.1L473.5 235.1" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M473.5 227.1L481.5 235.1M481.5 227.1L473.5 235.1" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="477.5" cy="231.1" r="10" style="fill:transparent"><title>2023: 2 written by me</title></circle><path d="M527.6 227.1L535.6 235.1M535.6 227.1L527.6 235.1" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M527.6 227.1L535.6 235.1M535.6 227.1L527.6 235.1" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="531.6" cy="231.1" r="10" style="fill:transparent"><title>2024: 2 written by me</title></circle><path d="M581.8 242.5L589.8 250.5M589.8 242.5L581.8 250.5" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M581.8 242.5L589.8 250.5M589.8 242.5L581.8 250.5" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="585.8" cy="246.5" r="10" style="fill:transparent"><title>2025: 1 written by me</title></circle><path d="M636.0 211.6L644.0 219.6M644.0 211.6L636.0 219.6" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M636.0 211.6L644.0 219.6M644.0 211.6L636.0 219.6" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><circle cx="640.0" cy="215.6" r="10" style="fill:transparent"><title>2026: 3 written by me</title></circle><text x="654" y="36.0" style="font-family:var(--font-hand);fill:var(--text);font-size:21px">15 containers</text><text x="654" y="221.6" style="font-family:var(--font-hand);fill:var(--text);font-size:21px">3 written by me</text><path d="M54 20H84" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:2;opacity:0.85"/><path d="M54 20H84" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.2;opacity:0.45"/><path d="M65 20a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M65 20a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><text x="92" y="26" style="font-family:var(--font-hand);fill:var(--text);font-size:20px">containers</text><path d="M204 20H234" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:2;opacity:0.85"/><path d="M204 20H234" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;stroke-width:1.2;opacity:0.45"/><path d="M215 16L223 24M223 16L215 24" filter="url(#shj-p1)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;opacity:0.85"/><path d="M215 16L223 24M223 16L215 24" filter="url(#shj-p2)" transform="translate(0.7 -0.5)" style="fill:none;stroke:var(--text);stroke-linecap:round;stroke-linejoin:round;stroke-width:0.96;opacity:0.45"/><text x="242" y="26" style="font-family:var(--font-hand);fill:var(--text);font-size:20px">written by me</text></svg>
</div>

What I self-host today is a journey of my hobbies and my career through the lens of technology.

::: timeline

### 2000 | 800 MHz Pentium II
![Cowboy Bebop title card](/images/my-selfhosting-journey/cowboy-bebop-title-card.webp)

After the `Apple II`, my first computer with `Windows Millennium Edition (ME)` was so atrocious that even my young self started experimenting with Linux because a friend's father had `Red Hat` CDs. 

I remember taking a mechanical drive out of this machine into a friend's machine for a copy of the anime `Cowboy Bebop`. 

tags: #hardware

### 2004 | [Ubuntu](https://ubuntu.com/download) LAMP server
![Ubuntu logo](/images/my-selfhosting-journey/ubuntu-logo.svg){: .logo}

Ubuntu was a large jump for accessibility. Here I remember experimenting with a LAMP (linux, apache, mysql, php) server and making a simple HTML private website.

tags: #hardware

### 2008 | mt-daapd music
![Music note](/images/my-selfhosting-journey/music-note.svg){: .logo}

In college, I hosted a linux music server compatible with iTunes. I found out many people on campus liked it because it was an "outdated" version where music could be downloaded from it - I had no idea. It just let me play music over the network. This was when ipods were a thing but before iphones. I had neither, but I did have a macbook for a year or two. 

### 2009 | Minecraft
![Minecraft in 2009, when it was still called Cave Game](/images/my-selfhosting-journey/minecraft-in-2009-when-it-was-still-called-cave-game.webp)

Hosted a beta minecraft server for others in computer science.

That game really went places.

### 2009 | [Stone Crawl Soup](https://crawl.develz.org/)
![Dungeon Crawl Stone Soup in ASCII](/images/my-selfhosting-journey/dungeon-crawl-stone-soup-in-ascii.webp)

Hosted a leaderboard for friends for the game [Stone Crawl Soup](https://crawl.develz.org/).

### 2010 | Seti@home
![SETI@home Multi-Beam screensaver](/images/my-selfhosting-journey/seti-home-multi-beam-screensaver.webp)

I got into [Seti@home](https://setiathome.berkeley.edu/) part of distributed computing [Folding@home](https://en.wikipedia.org/wiki/Folding%40home) cause my first job out of college didn't care what I did on a server all that much. 

### 2011 | Raspberry Pi
![Raspberry Pi logo](/images/my-selfhosting-journey/raspberry-pi-logo.svg){: .logo}

[Raspberry Pi](https://www.raspberrypi.com/) is still one of the coolest way to host a lightweight server.

tags: #hardware

### 2013 | RAID System

4x RAID haddrive system, the server let it become a NAS (network assisted storage). Nothing fancy, I would just use `sftp` and still do over [nextcloud](https://nextcloud.com/).

tags: #hardware

### 2015 | Plex
![Plex logo](/images/my-selfhosting-journey/plex-logo.svg){: .logo}

[Plex](https://plex.tv/) was the first third-party program I really got into for a home server. It let me me stream my video to my TV. 

I still use this today. I never switched to [jellyfin](https://jellyfin.org/) tbh.
tags: #container

### 2016 | Washer/Dryer Monitor

Using an ESP8266, I wrote a [script with a shake sensor](https://github.com/chrisbrasington/washer-dryer-pushover-status-monitor-ESP8266) to text me when the washer and dryer was done. It was smart enough to not bug me if I couldn't yet move clothes into the dryer.
tags: #custom

### 2021-04 | valhalla (2.0)

Obtained a 12-year old decomissioned server from work. In 2026 it's still running.

tags: #hardware

### 2021-05 | [Home Assistant](https://www.home-assistant.io/)
![Home Assistant logo](/images/my-selfhosting-journey/home-assistant-logo.svg){: .logo}

Home automation of lights, thermometers, cameras, and various iOT devices.
tags: #container

### 2022-12-03 | AI Telephone Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

When chatGPT AI was new, I experimented learning python and how to construct a discord bot. Honestly, it was mostl reading disord.py documentation. But I was able to make a [game-turn-bot](https://github.com/chrisbrasington/discord-game-turn-bot) listened to players for an image and maintained game-state and active turns. The game is still being played to this day.
tags: #python #custom

### 2022-12-14 | Deep Rock Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

Discord Bot #2 - kept automated events before discord added reoccuring events.
tags: #python #custom

### 2022-12-31 | Manga Downloader
![Manga downloader web interface](/images/my-selfhosting-journey/manga-downloader-web-interface.webp)
![Manga PDF on a Kobo](/images/my-selfhosting-journey/manga-pdf-on-a-kobo.webp)

Using [mangadex](https://mangadex.org) [API](https://api.mangadex.org/docs/?ref=public_apis), [manga-downloader-sync](https://github.com/chrisbrasington/manga-downloader-sync) but downloaded manga images and created PDFs for my kobo ereader. It later got a web interface.
tags: #python #html #lua #custom

### 2023-04-15 | Screenshot Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

Discord Bot #3 - [screenshot-bot](https://github.com/chrisbrasington/screenshot-bot) uses [steam API](https://steamcommunity.com/dev) to download uploaded screenshots and post into reddit. 
tags: #python #custom

### 2023-04-15 | Sonic Bot
![Discord logo](/images/my-selfhosting-journey/discord-logo.svg){: .logo}

Discord Bot #4 - [sonic-bot](https://github.com/chrisbrasington/sonic-bot) uses [VADER](https://vadersentiment.readthedocs.io/en/latest/) sentiment analysis to detect if a person is positive, negative or neutral. I mostly use it to annoy my friends. 
tags: #python #custom

### 2024-03-28 | Portfolio - [chrisincode.com](https://chrisincode.com/)
![chrisincode.com portfolio](/images/my-selfhosting-journey/chrisincode-com-portfolio.webp)
![chrisincode.com reading list](/images/my-selfhosting-journey/chrisincode-com-reading-list.webp)

A static github pages. Started pretty basic and got refreshed for a single-screen app interface.
tags: #python #html #js #custom

### 2024-07-27 | One Piece Downloader
![One Piece chapter list](/images/my-selfhosting-journey/one-piece-chapter-list.webp)
![One Piece chapter on an e-reader](/images/my-selfhosting-journey/one-piece-chapter-on-an-e-reader.webp)

A breakout of manga-downloader, [onepiece_dl](https://github.com/chrisbrasington/onepiece_dl) required special scheduling. Latest One Piece manga chapters generally release a chapter a week sometimes with a 2 week break. 

This grew to a discord notifier (bot #5) to upload PDFs.
tags: #python #html #custom

### 2025-05-16 | [Denver Sky Image](https://github.com/chrisbrasington/denver-skyimage)
![Denver Sky Image timeline view](/images/my-selfhosting-journey/denver-sky-image-timeline-view.webp)
![Denver Sky Image multi-view](/images/my-selfhosting-journey/denver-sky-image-multi-view.webp)

A way to record the Denver Museum of Nature & Science's City Park camera (and others) without overlap and play in a dashboard. 
tags: #python #custom 

### 2026-04-13 | [YouTube Zero](https://github.com/chrisbrasington/youtube-zero)
![YouTube Zero subscription list](/images/my-selfhosting-journey/youtube-zero-subscription-list.webp)
![YouTube Zero video menu](/images/my-selfhosting-journey/youtube-zero-video-menu.webp)

A way for me to add my youtube descriptions to folders (like gaming) and when I watch or dismiss a video it disappears. This removes the addictive algorithmic discover feed and becomes a reductive subscription list where I can glance at many videos without scrolling.  
tags: #python #custom 

### 2026-05-04 | [Calibre-web](https://github.com/janeczku/calibre-web) 
![Calibre-web logo](/images/my-selfhosting-journey/calibre-web-logo.svg){: .logo}

Calibre for epub ebooks was on this server's NAS but this is when I shifted it to a server. [Calibre-web](https://github.com/janeczku/calibre-web) with [OPDS](https://opds.io/learn.html) (Open Public Distribution System) let me pull books from my server to my ereader over wifi. 
tags: #container

### 2026-05-16 | Homepage Dashboard
![Homepage logo](/images/my-selfhosting-journey/homepage-logo.webp){: .logo}

[dash](https://gethomepage.dev/) is just a fancy homepage for containers.
tags: #container

### 2026-05-16 | [Flatnotes](https://github.com/Dullage/flatnotes)
![Flatnotes logo](/images/my-selfhosting-journey/flatnotes-logo.svg){: .logo}

A private replacement to google keep.
tags: #container

### 2026-05-19 | Docker Registry 
![Docker logo](/images/my-selfhosting-journey/docker-logo.svg){: .logo}

A private container registry because I was building images on a machine different than the server.
tags: #container

### 2026-06-04 | [Caddy](https://caddyserver.com/)
![Caddy logo](/images/my-selfhosting-journey/caddy-logo.svg){: .logo}

A way to reverse proxy and get off using http and ports and start using subdomains
tags: #container

### 2026-06-06 | [Audiobookshelf](https://audiobookshelf.org/) 
![Audiobookshelf logo](/images/my-selfhosting-journey/audiobookshelf-logo.svg){: .logo}

Immediately became my favorite container, this became a host for all my audiobooks and an alternative to audible.
tags: #container

### 2026-06-08 | [RomM](https://romm.app/)
![RomM logo](/images/my-selfhosting-journey/romm-logo.svg){: .logo}

A way to host all my retro game files because I only kept what I was playing on my device.
tags: #container

### 2026-06-11 | [Portainer](https://www.portainer.io/)
![Portainer logo](/images/my-selfhosting-journey/portainer-logo.svg){: .logo}

A way to track containers. 
tags: #container

### 2026-06-13 | [Mealie](https://mealie.io/) 
![Mealie logo](/images/my-selfhosting-journey/mealie-logo.svg){: .logo}

A way for the family to record and extract receipes websites.
tags: #container

### 2026-06-13 | [Plex](https://plex.tv) 
![Plex logo](/images/my-selfhosting-journey/plex-logo.svg){: .logo}

I had finally gained enough confidence to port my plex library from the host to a container because I found containers easier to update.
tags: #container

### 2026-07-01 | [AdGuard](https://adguard.com/en/welcome.html) 
![AdGuard Home logo](/images/my-selfhosting-journey/adguard-home-logo.svg){: .logo}

Adblocking for the network. This became two physical servers.
tags: #container #hardware

### 2026-07-03 | [Chris and Codie .com](https://chrisandcodie.com/) 
![Chris and Codie home page](/images/my-selfhosting-journey/chris-and-codie-home-page.webp)
![Chris and Codie photo gallery](/images/my-selfhosting-journey/chris-and-codie-photo-gallery.webp)
![Chris and Codie blog post](/images/my-selfhosting-journey/chris-and-codie-blog-post.webp)

Originally made in wordpress in 2018, I both ported it into a custom webapp and moved to self hosting.
tags: #custom #container #python #html #js

### 2026-07-05 | [Beszel](https://www.beszel.dev/)
![Beszel logo](/images/my-selfhosting-journey/beszel-logo.svg){: .logo}

[Beszel](https://www.beszel.dev/), the cooler [Portainer](https://www.portainer.io/)
tags: #container

### 2026-07-29 | [Diun](https://github.com/crazy-max/diun) 
![Diun logo](/images/my-selfhosting-journey/diun-logo.webp){: .logo}

I started using duin to text me (via signal) when containers had updates. Until I replaced this with a custom updater script called [stackup](https://github.com/chrisbrasington/stackup).
tags: #container

### 2026-11-21 | [BookOrbit](https://bookorbit.app/)
![BookOrbit logo](/images/my-selfhosting-journey/bookorbit-logo.webp){: .logo}

[BookOrbit](https://bookorbit.app/) did not replace [Calibre-web](https://github.com/janeczku/calibre-web) or [Audiobookshelf](https://audiobookshelf.org/), but it did offer a cool combination of both and a way to make a [read-aloud worker](https://blog.chrisincode.com/posts/the-painful-heroic-journey-of-adding-an-old-gpu-to-a-server/#book-orbit-custom-read-aloud-worker) to create a file that both play audio and display epub a the same time or sync an audiobook player app like [absorb](https://github.com/pounat/absorb) to a epub reader like [koreader](https://koreader.rocks/)
tags: #container

### 2026-12-02 | This blog

Github pages - you're here now!
tags: #custom #python

:::

Cheers!