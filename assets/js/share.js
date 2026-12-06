/* Share button at the end of a post: the system share sheet where there is one
   (phones, some desktops), otherwise copy the link. */
(function () {
  "use strict";
  var button = document.querySelector(".share-btn");
  if (!button || !(navigator.share || navigator.clipboard)) return;

  var url = button.dataset.url;
  var title = button.dataset.title;

  function flash(state) {
    button.dataset.state = state;
    button.textContent = state;
    setTimeout(function () {
      delete button.dataset.state;
      button.textContent = "share";
    }, 1500);
  }

  function copy() {
    navigator.clipboard.writeText(url).then(
      function () { flash("link copied"); },
      function () { flash("failed"); }
    );
  }

  button.hidden = false;
  button.addEventListener("click", function () {
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function (err) {
        if (err.name !== "AbortError" && navigator.clipboard) copy();
      });
    } else {
      copy();
    }
  });
})();
