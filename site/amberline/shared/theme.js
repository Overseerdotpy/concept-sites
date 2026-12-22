/* Light / dark theme for every Amberline page.
 * Loaded in <head> so a saved choice applies before the first paint (no flash).
 * No saved choice = follow the device. Any button with data-theme-toggle flips it. */
(function () {
  var KEY = "amberline:theme", root = document.documentElement, mq = window.matchMedia("(prefers-color-scheme: dark)");
  var COLORS = { light: "#EEF0EC", dark: "#14201A" };
  function saved() { try { var v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch (e) { return null; } }
  function current() { return saved() || (mq.matches ? "dark" : "light"); }
  function apply(theme) {
    if (theme) root.setAttribute("data-theme", theme); else root.removeAttribute("data-theme");
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      if (!metas[i].hasAttribute("data-media")) metas[i].setAttribute("data-media", metas[i].getAttribute("media") || "");
      if (theme) { metas[i].setAttribute("content", COLORS[theme]); metas[i].removeAttribute("media"); }
      else { var m = metas[i].getAttribute("data-media"); if (m) metas[i].setAttribute("media", m); metas[i].setAttribute("content", /dark/.test(m) ? COLORS.dark : COLORS.light); }
    }
  }
  apply(saved());

  function sync() {
    var dark = current() === "dark", btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", dark ? "true" : "false");
      btns[i].setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      btns[i].title = dark ? "Light mode" : "Dark mode";
      var lbl = btns[i].querySelector(".theme-lbl"); if (lbl) lbl.textContent = dark ? "Light mode" : "Dark mode";
    }
  }
  function set(theme) {
    function go() {
      try { localStorage.setItem(KEY, theme); } catch (e) {}
      apply(theme); sync();
      window.dispatchEvent(new CustomEvent("amberline:theme", { detail: { theme: theme } }));
    }
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !still) document.startViewTransition(go); else go();
  }
  window.ALTheme = { get: current, set: set, toggle: function () { set(current() === "dark" ? "light" : "dark"); } };

  // follow the device again while nothing is saved
  mq.addEventListener && mq.addEventListener("change", function () { if (!saved()) { apply(null); sync(); window.dispatchEvent(new CustomEvent("amberline:theme", { detail: { theme: current() } })); } });
  // another tab changed it
  window.addEventListener("storage", function (e) { if (e.key === KEY) { apply(saved()); sync(); window.dispatchEvent(new CustomEvent("amberline:theme", { detail: { theme: current() } })); } });

  var css = ".theme-btn{position:relative;flex:none;width:40px;height:40px;display:inline-grid;place-items:center;border:0;border-radius:12px;background:transparent;color:var(--fg);cursor:pointer;transition:background-color .2s}" +
    "@media (hover:hover){.theme-btn:hover{background:color-mix(in srgb,var(--fg) 7%,transparent)}}" +
    ".theme-btn:focus-visible{outline:2px solid var(--ring,var(--fg));outline-offset:2px}" +
    ".theme-btn svg{grid-area:1/1;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .25s}" +
    ".theme-btn .t-moon{opacity:0;transform:rotate(-70deg) scale(.6)}" +
    "[data-theme=dark] .theme-btn .t-sun{opacity:0;transform:rotate(70deg) scale(.6)}[data-theme=dark] .theme-btn .t-moon{opacity:1;transform:none}" +
    "@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .theme-btn .t-sun{opacity:0;transform:rotate(70deg) scale(.6)}:root:not([data-theme=light]) .theme-btn .t-moon{opacity:1;transform:none}}" +
    ".theme-btn.has-lbl{width:auto;gap:10px;padding:0 14px 0 10px;grid-auto-flow:column;font:inherit;font-size:15px}.theme-btn.has-lbl svg{grid-area:auto}" +
    ".theme-btn.has-lbl .t-ico{display:inline-grid;place-items:center}.theme-btn.has-lbl .t-ico svg{grid-area:1/1}" +
    ".top-act{display:flex;align-items:center;gap:8px}" +
    "::view-transition-old(root),::view-transition-new(root){animation-duration:.35s}" +
    "@media (prefers-reduced-motion:reduce){.theme-btn svg{transition:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-theme-toggle]");
    if (b) { e.preventDefault(); window.ALTheme.toggle(); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync); else sync();
})();
