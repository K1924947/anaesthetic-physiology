/* The Physio Lab: applies the light or dark theme before the first paint.
   Loaded without defer at the top of <head>. The choice ("light", "dark" or
   "system") is kept by the store under prefs.theme; "system" follows
   prefers-color-scheme and updates live when the phone switches. */
(function () {
  "use strict";
  var KEY = "physiolab:v1:prefs.theme";
  var root = document.documentElement;
  /* Apply the final app frame before first paint, so the old header does not flash. */
  root.classList.add("app-frame");
  function pref() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); return v === "light" || v === "dark" ? v : "system"; } catch (e) { return "system"; }
  }
  var mq = null;
  try { mq = window.matchMedia("(prefers-color-scheme: dark)"); } catch (e) {}
  function apply() {
    var p = pref();
    var scheme = p === "system" ? (mq && mq.matches ? "dark" : "light") : p;
    root.setAttribute("data-scheme", scheme);
    root.setAttribute("data-scheme-pref", p);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", scheme === "dark" ? "#0E1116" : "#184A63");
    return scheme;
  }
  apply();
  if (mq) {
    var onChange = function () { if (pref() === "system") { apply(); try { window.dispatchEvent(new CustomEvent("schemechange")); } catch (e) {} } };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  window.PhysioScheme = {
    pref: pref,
    current: function () { return root.getAttribute("data-scheme") || "light"; },
    set: function (p) {
      try { localStorage.setItem(KEY, JSON.stringify(p === "light" || p === "dark" ? p : "system")); } catch (e) {}
      var s = apply();
      try { window.dispatchEvent(new CustomEvent("schemechange", { detail: { scheme: s, pref: pref() } })); } catch (e) {}
      return s;
    },
    apply: apply
  };

  /* Resus monitor style: "classic" (the default) is the light ECG-paper look;
     "bedside" is a black clinical-monitor screen with a grey bezel.
     Kept under prefs.monitorStyle; applied before first paint. */
  var MON_KEY = "physiolab:v1:prefs.monitorStyle";
  function monPref() {
    try { var v = JSON.parse(localStorage.getItem(MON_KEY) || "null"); return v === "bedside" ? "bedside" : "classic"; } catch (e) { return "classic"; }
  }
  function applyMon() {
    root.setAttribute("data-monitor", monPref());
    return monPref();
  }
  applyMon();
  window.PhysioMonitor = {
    pref: monPref,
    current: function () { return root.getAttribute("data-monitor") || "classic"; },
    set: function (v) {
      var p = v === "classic" ? "classic" : "bedside";
      try { localStorage.setItem(MON_KEY, JSON.stringify(p)); } catch (e) {}
      applyMon();
      try { window.dispatchEvent(new CustomEvent("monitorchange", { detail: { style: p } })); } catch (e) {}
      return p;
    },
    apply: applyMon
  };
})();
