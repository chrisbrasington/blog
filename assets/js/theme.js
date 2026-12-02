/* Dark/light theme. Runs in <head> so the right colours paint first.
   Saved choice wins; otherwise follow the system setting. Without JS: dark. */
(function () {
  "use strict";
  var KEY = "theme";
  var root = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function initial() {
    var s = saved();
    if (s === "light" || s === "dark") return s;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
  }

  function label(button) {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    button.textContent = next;
    button.setAttribute("aria-label", "Switch to " + next + " theme");
  }

  apply(initial());

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme-toggle");
    if (!button) return;
    label(button);
    button.hidden = false;
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode */ }
      label(button);
    });
  });
})();
