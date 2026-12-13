/* Embedded in the portfolio (chrisincode.com shows this site in an iframe): keyboard handoffs.
   - out: Escape hands the keyboard back to the portfolio's tab list, unless a lightbox image is open
     (Escape closes that first, as usual).
   - in: when a browser won't move focus into the frame (Firefox, sometimes), the portfolio relays the keys
     as 'portfolio:key' messages. These go through keys.js like real presses (up/down/j/k select posts,
     h/l page), Enter opens the selected post, and Escape gets the same treatment as a real one.
   Only the portfolio's origins are talked to. Not embedded: nothing happens. */
(function () {
  "use strict";
  if (window.parent === window) return;
  var PORTFOLIO = ["https://chrisincode.com", "http://127.0.0.1:4000", "http://localhost:4000"];

  function escape() {
    var open = document.querySelector("dialog[open]");
    if (open) { open.close(); return; }
    PORTFOLIO.forEach(function (origin) { window.parent.postMessage({ type: "portfolio:escape" }, origin); });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector("dialog[open]")) return;   // the dialog closes itself
    escape();
  }, true);

  window.addEventListener("message", function (e) {
    if (PORTFOLIO.indexOf(e.origin) < 0 || !e.data || e.data.type !== "portfolio:key") return;
    var key = e.data.key;
    if (key === "Escape") { escape(); return; }
    if (document.querySelector("dialog[open]")) return;
    if (key === "Enter") {   // open the post selected with j/k or the arrows
      var a = document.activeElement;
      if (a && a.href) window.location.href = a.href;
      return;
    }
    if (window.blogKeys && window.blogKeys.press(key)) return;   // keys.js: select posts, h/l paging
    var step = Math.round(window.innerHeight * 0.15);
    if (key === "ArrowDown") window.scrollBy({ top: step, behavior: "smooth" });
    else if (key === "ArrowUp") window.scrollBy({ top: -step, behavior: "smooth" });
  });
})();
