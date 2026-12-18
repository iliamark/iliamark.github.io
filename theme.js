// Light/dark toggle. Starts from the visitor's device setting; remembers their choice.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function current() {
    return root.getAttribute("data-theme") || (media.matches ? "dark" : "light");
  }

  function updateButton() {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    var dark = current() === "dark";
    btn.innerHTML = '<i class="fa-solid ' + (dark ? "fa-sun" : "fa-moon") + '" aria-hidden="true"></i>';
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    btn.setAttribute("aria-keyshortcuts", "D");
    btn.title = btn.getAttribute("aria-label") + " (D)";
  }

  function toggle() {
    var next = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    updateButton();
  }

  // Keyboard shortcut: D toggles light/dark (ignored while typing or with modifier keys)
  document.addEventListener("keydown", function (e) {
    if (e.key !== "d" && e.key !== "D") return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    toggle();
  });

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    updateButton();
    btn.addEventListener("click", toggle);
    media.addEventListener("change", updateButton);
  });
})();

// Birth certificate: always save the PDF, never open it in a tab
// (some browsers open PDFs even when the link says "download").
document.addEventListener("click", function (e) {
  var link = e.target.closest && e.target.closest("a[data-force-download]");
  if (!link || !window.fetch || !window.URL) return;
  e.preventDefault();
  fetch(link.href)
    .then(function (r) { return r.arrayBuffer(); })
    .then(function (buf) {
      var url = URL.createObjectURL(new Blob([buf], { type: "application/octet-stream" }));
      var a = document.createElement("a");
      a.href = url;
      a.download = link.getAttribute("download") || "download.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    })
    .catch(function () { window.location.href = link.href; });
});
