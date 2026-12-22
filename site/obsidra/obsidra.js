/* Obsidra: shared bits for every page.
   1. Theme: a light/dark switch that remembers the choice (system setting until someone picks).
   2. Demo account: remembers a name and email after sign-in or sign-up. Never a password.
   Each page also has a tiny script in <head> that applies both before first paint, so nothing flashes. */
(function () {
  "use strict";
  var root = document.documentElement;
  var THEME = "obsidra:theme", USER = "obsidra:user";
  var dark = window.matchMedia("(prefers-color-scheme: dark)");

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Theme ---------- */
  function current() {
    var t = root.getAttribute("data-theme");
    return t === "light" || t === "dark" ? t : (dark.matches ? "dark" : "light");
  }
  function label() {
    var next = current() === "dark" ? "light" : "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-label", "Switch to " + next + " theme");
      b.setAttribute("title", "Switch to " + next + " theme");
    });
  }
  function setTheme(t) {
    root.classList.add("theme-fade");
    root.setAttribute("data-theme", t); set(THEME, t); label();
    setTimeout(function () { root.classList.remove("theme-fade"); }, 350);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme-toggle]");
    if (b) setTheme(current() === "dark" ? "light" : "dark");
  });
  if (dark.addEventListener) dark.addEventListener("change", label);

  /* ---------- Demo account ---------- */
  function user() { try { return JSON.parse(get(USER) || "null"); } catch (e) { return null; } }
  function initials(name) {
    return (name || "").trim().split(/\s+/).map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toUpperCase() || "?";
  }
  function paint() {
    var u = user();
    root.classList.toggle("ob-in", !!u); root.classList.toggle("ob-out", !u);
    document.querySelectorAll("[data-user-name]").forEach(function (el) { el.textContent = u ? u.name : el.getAttribute("data-user-name") || ""; });
    document.querySelectorAll("[data-user-first]").forEach(function (el) { el.textContent = u ? u.name.split(" ")[0] : el.getAttribute("data-user-first") || ""; });
    document.querySelectorAll("[data-user-email]").forEach(function (el) { el.textContent = u ? u.email : el.getAttribute("data-user-email") || ""; });
    document.querySelectorAll("[data-user-initials]").forEach(function (el) { el.textContent = u ? initials(u.name) : el.getAttribute("data-user-initials") || ""; });
  }
  function signIn(name, email) { set(USER, JSON.stringify({ name: name, email: email })); paint(); }
  function signOut() { set(USER, null); paint(); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-signout]");
    if (!b) return;
    e.preventDefault(); signOut();
    var to = b.getAttribute("data-signout");
    if (to) location.href = to;
  });
  /* Only ever go back to a page on this site after signing in. */
  function safeNext(fallback) {
    var n = new URLSearchParams(location.search).get("next");
    if (!n) return fallback;
    try {
      var u = new URL(n, location.href);
      if (u.origin === location.origin && u.protocol === location.protocol) return u.href;
    } catch (e) {}
    return fallback;
  }

  window.Obsidra = { user: user, signIn: signIn, signOut: signOut, initials: initials, safeNext: safeNext, theme: current };
  window.addEventListener("storage", function (e) { if (e.key === USER) paint(); });
  label(); paint();
})();
