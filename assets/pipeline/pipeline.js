/* Release pipeline runs, as the status TV's deployments panel draws them. Ported from
   homepage-custom/proxy/tv/pipeline.js (steps, job checkboxes, test mode) and devops.js (the run card).
   Simulated: nothing here talks to Azure DevOps.

   In a post:
     <div class="pipeline" data-heading="Web app deploy">
     <div class="pipeline-run" data-at="staging" data-state="running" data-build="20261229.4"></div>
     <div class="pipeline-run" data-at="pre-prod" data-state="waiting" data-build="20261229.2"></div>
     </div>
     <script src="/assets/pipeline/pipeline.js" defer></script>   (it loads pipeline.css next to it)

   data-at      the step it has reached: build, test, staging, pre-prod, production, clean-up
   data-state   running (default), warning (running, an earlier check had problems), waiting
                (needs approval), scheduled, failed, rejected, canceled
   data-build   build number shown at the right
   data-title   optional pull request line under the status
   data-since   optional time text, e.g. "8:11 AM"
   data-skip    steps skipped on the way, comma separated, e.g. "staging"
   data-status  optional status line, instead of the one made from data-at and data-state */
(function () {
  "use strict";

  const me = document.currentScript;
  if (me && me.src) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = me.src.replace(/\.js(\?.*)?$/, ".css");
    document.head.appendChild(css);
  }

  const STEP_MARKS = {
    done:      '<path d="M7 12.500l3.500 3.500L17 9"/>',
    issues:    '<path d="M12 6.500v7M12 17.200v.1"/>',
    waiting:   '<path d="M9.500 8v8M14.500 8v8"/>',
    failed:    '<path d="M8 8l8 8M16 8l-8 8"/>',
    rejected:  '<path d="M7.500 12h9"/>',
    canceled:  '<path d="M7.500 12h9"/>',
    skipped:   '<path d="M7.500 8l4 4-4 4M12.500 8l4 4-4 4"/>',
    scheduled: '<path d="M12 7v5.300l3.500 2"/>',
    running:   '<path class="spin" d="M12 6.500a5.500 5.500 0 0 1 5.500 5.500"/>'
  };
  const LABELS = ["Build", "Test", "Staging", "Pre-prod", "Production", "Clean up"];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // From fakeRun() in pipeline.js: a run stopped at one step, in one state
  function makeRun(spec) {
    const key = s => s.toLowerCase().replace(/[\s_]+/g, "-");
    const at = LABELS.map(key).indexOf(key(spec.at || "build"));
    let state = spec.state || "running";
    const warning = state === "warning";
    if (warning) state = "running";
    const skip = (spec.skip || "").split(",").map(s => key(s.trim()));
    const status = spec.status || {
      waiting: "Needs approval for " + LABELS[at].toLowerCase(),
      scheduled: LABELS[at] + " scheduled",
      failed: LABELS[at] + " failed",
      rejected: LABELS[at] + " not approved",
      canceled: "Canceled at " + LABELS[at].toLowerCase()
    }[state] || (at ? "Deploying to " + LABELS[at].toLowerCase() : "Building");
    return {
      build: spec.build || "", title: spec.title || "", since: spec.since || "", status,
      state: warning ? "running" : state,
      scheduled: state === "scheduled",
      steps: LABELS.map((label, i) => {
        const tested = label === "Test" || label === "Staging";
        let jobs = [];
        if (tested && i === at && state === "running") {
          jobs = [{ label: "Deploy", state: "done" }, { label: "Integration tests", state: warning ? "issues" : "done" },
                  { label: "Automation tests", state: "running" }];
        }
        if (tested && i === at && state === "failed") {
          jobs = [{ label: "Deploy", state: "done" }, { label: "Integration tests", state: "done" }, { label: "Automation tests", state: "failed" }];
        }
        if (warning && label === "Test" && i < at) jobs = [{ label: "Automation tests", state: "issues" }];
        if (i !== at && skip.indexOf(key(label)) !== -1) return { label, state: "skipped", jobs: [] };
        return { label, state: i < at ? (jobs.length ? "issues" : "done") : i === at ? state : "todo", jobs };
      })
    };
  }

  function drawSteps(run) {
    const steps = el("div", "steps");
    let stopped = false;
    run.steps.forEach((step, i) => {
      let state = step.state;
      // Azure also calls everything after a cancel or failure skipped. Those just never started.
      if (state === "skipped" && stopped) state = "todo";
      if (state === "canceled" || state === "rejected" || state === "failed") stopped = true;
      // Skipped on the way to a later step: keep the green line unbroken
      const passed = state === "skipped" && run.steps.slice(i + 1).some(n => n.state !== "skipped" && n.state !== "todo");
      const s = el("div", "step " + state + (passed ? " passed" : ""));
      s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500"/>' + (STEP_MARKS[state] || "") + "</svg>";
      s.appendChild(document.createTextNode(step.label));
      s.title = step.label + ": " + state;
      steps.appendChild(s);
    });
    return steps;
  }

  // Checkboxes for the jobs in the running step, then a line for each job that had
  // problems in a finished step. Null when there's nothing to say.
  function drawJobs(run) {
    const box = el("div"), boxes = el("div", "jobs");
    function add(parent, state, text) {
      const row = el("div", "job " + state);
      row.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4"/>' + (STEP_MARKS[state] || "") + "</svg>";
      row.appendChild(document.createTextNode(text));
      parent.appendChild(row);
    }
    run.steps.forEach(step => {
      (step.jobs || []).forEach(job => {
        if (step.state === "running" || step.state === "failed") add(boxes, job.state, job.label);
        else if (job.state !== "done") {
          add(box, job.state, step.label + ": " + job.label.toLowerCase() + (job.state === "failed" ? " failed" : " had warnings"));
        }
      });
    });
    if (boxes.firstChild) box.insertBefore(boxes, box.firstChild);
    return box.firstChild ? box : null;
  }

  function drawRun(spec) {
    const run = makeRun(spec);
    const box = el("div", "run " + run.state);
    const what = el("div", "what");
    what.appendChild(el("div", "status", run.status));
    if (run.build) what.appendChild(el("div", "build", run.build));
    box.appendChild(what);
    if (run.title) box.appendChild(el("div", "quiet pr", run.title));
    box.appendChild(drawSteps(run));
    const jobs = drawJobs(run);
    if (jobs) box.appendChild(jobs);
    if (run.since) box.appendChild(el("div", "quiet" + (run.scheduled ? " starts" : ""), (run.scheduled ? "Starts " : "Since ") + run.since));
    return box;
  }

  function start() {
    document.querySelectorAll(".pipeline").forEach(panel => {
      if (panel.dataset.heading) panel.insertBefore(el("div", "heading", panel.dataset.heading), panel.firstChild);
    });
    document.querySelectorAll(".pipeline-run").forEach(spot => spot.replaceWith(drawRun(spot.dataset)));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
