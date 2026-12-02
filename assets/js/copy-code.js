/* Adds a "copy" button to each code block in a post. */
(function () {
  "use strict";
  if (!navigator.clipboard) return;

  function flash(button, state) {
    button.dataset.state = state;
    button.textContent = state;
    setTimeout(function () {
      delete button.dataset.state;
      button.textContent = "copy";
    }, 1500);
  }

  function addButton(block) {
    var pre = block.querySelector("pre");
    if (!pre) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "copy-btn";
    button.textContent = "copy";
    button.setAttribute("aria-label", "Copy code to clipboard");
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(pre.innerText.replace(/\n$/, "")).then(
        function () { flash(button, "copied"); },
        function () { flash(button, "failed"); }
      );
    });
    block.appendChild(button);
  }

  document.querySelectorAll(".prose .highlight").forEach(addButton);
})();
