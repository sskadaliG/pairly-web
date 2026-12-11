// Set the theme before the page draws, so dark mode doesn't flash white.
// It's a separate file, not inline in index.html, because the backend's
// Content Security Policy only allows scripts loaded from our own server.
(function () {
  var theme;
  try {
    theme = localStorage.getItem("theme");
  } catch (e) {}
  if (theme !== "pairly" && theme !== "pairly-dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "pairly-dark"
      : "pairly";
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
