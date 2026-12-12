/* Places the hover preview on links to other posts (see .post-peek in prose.css)
   next to the line of the link under the mouse, kept inside the window: above
   the link, or below it when there's no room above. Without this script the CSS
   still shows the card above the link's start. */
(function () {
  "use strict";
  var GAP = 8;

  function place(link, event) {
    var card = link.querySelector(".post-peek__card");
    if (!card) return;
    var rects = Array.prototype.slice.call(link.getClientRects());
    var line = rects.filter(function (r) {
      return event.clientY >= r.top && event.clientY <= r.bottom;
    })[0] || rects[0];
    if (!line) return;

    var width = card.offsetWidth || 320;
    var height = card.offsetHeight || width * 630 / 1200;
    var left = Math.min(Math.max(event.clientX - width / 2, GAP), window.innerWidth - width - GAP);
    var top = line.top - height - GAP;
    if (top < GAP) top = line.bottom + GAP;

    card.style.position = "fixed";
    card.style.left = left + "px";
    card.style.top = top + "px";
    card.style.bottom = "auto";
  }

  document.querySelectorAll(".post-peek").forEach(function (link) {
    link.addEventListener("mouseenter", function (event) {
      // the card is display: none until :hover applies, so measure on the next frame
      requestAnimationFrame(function () { place(link, event); });
    });
  });
})();
