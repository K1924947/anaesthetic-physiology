/* The Physio Lab: app frame and app pages.
   - Top bar on every page: Back (or the brand), the page title on phones,
     the main nav on wide screens, Save on tools, the colour-blind toggle
     (wide screens), the light/dark toggle and the account (Profile) button.
   - Bottom tab bar on phones: Home, Learn, Practise, Resus, Progress.
     Profile is reached from the account button in the top bar.
   - Home is a tool-first front page (Cardiac and Resus first, then the other tools).
     Continue, today's case and the progress summary live on Progress.
     A small continue link appears on Home only when there is saved progress.
   - Progress history opens a review of each attempt (log, missed, late, done well).
   - Resus: the Case menu sheet, the docked actions, the monitor style switch, deep links
     (#case=ID, #random, #challenge) and saving each attempt to Progress.
   Data goes through window.PhysioStore (assets/store.js). */
(function () {
  "use strict";

  var S = window.PhysioStore;
  var PHONE = "(max-width: 720px)";
  var phoneMq = null;
  try { phoneMq = window.matchMedia(PHONE); } catch (e) {}
  function isPhone() { return !!(phoneMq && phoneMq.matches); }

  /* section: which tab is current. parent: where Back goes without history. */
  var PAGES = {
    "": { title: "Home", section: "home", top: 1 },
    "learn": { title: "Learn", section: "learn", top: 1 },
    "practise": { title: "Practise", section: "practise", top: 1 },
    "progress": { title: "Progress", section: "progress", top: 1 },
    "profile": { title: "Profile", section: "profile", top: 1 },
    "saved": { title: "Saved tools", section: "learn", parent: "learn" },
    "cardiac": { title: "Cardiac", section: "learn", parent: "learn" },
    "respiratory": { title: "Respiratory", section: "learn", parent: "learn" },
    "anaesthetics": { title: "Anaesthetics", section: "learn", parent: "learn" },
    "renal": { title: "Renal", section: "learn", parent: "learn" },
    "privacy": { title: "Privacy", section: "profile", parent: "profile" },
    "install": { title: "Use it like an app", section: "profile", parent: "" },
    "ECG_Basics": { title: "ECG Basics", desc: "Waves, intervals and rate", icon: "ecg", section: "learn", parent: "learn", tool: 1 },
    "ECG_Conduction": { title: "ECG Conduction", desc: "How the heart's wiring draws each wave", icon: "ecg", section: "learn", parent: "learn", tool: 1 },
    "ECG_3D": { title: "ECG in 3D", desc: "A heart in 3D drawing all 12 leads", icon: "cube", section: "learn", parent: "learn", tool: 1 },
    "ECG_Rhythm_Quiz": { title: "ECG Rhythms", desc: "Name the rhythm on the strip", icon: "quiz", section: "practise", parent: "practise", tool: 1 },
    "Cardiac_Action_Potential": { title: "Cardiac Action Potential", short: "Action Potential", desc: "Ionic foundations", icon: "wave", section: "learn", parent: "learn", tool: 1 },
    "PV_Loop": { title: "Pressure-Volume Loop", short: "PV Loop", desc: "The cardiac cycle", icon: "loop", section: "learn", parent: "learn", tool: 1 },
    "Cardiac_Murmurs": { title: "Cardiac Murmurs", desc: "Sounds and haemodynamics", icon: "heart", section: "learn", parent: "learn", tool: 1 },
    "Resus_Scenarios": { title: "Resus Scenarios", short: "Resus", desc: "Arrest and peri-arrest cases", icon: "resus", section: "resus", top: 1, tool: 1 },
    "A_to_E_Scenarios": { title: "A to E Scenarios", short: "A to E", desc: "Structured ABCDE acute ward-cover cases", icon: "target", section: "practise", parent: "practise", tool: 1 },
    "OSCE_Stations": { title: "OSCE Stations", short: "OSCE", desc: "Speak to simulated patients with UK mark-scheme debriefs", icon: "target", section: "practise", parent: "practise", tool: 1 },
    "Arterial_Waveform": { title: "Arterial Pressure Waveform", short: "Arterial Waveform", desc: "Landmarks, SVR, PPV and damping", icon: "wave", section: "learn", parent: "cardiac", tool: 1 },
    "HF_Notes": { title: "Heart Failure", desc: "Frank-Starling, phenotypes and drugs", icon: "heart", section: "learn", parent: "cardiac", tool: 1 },
    "MI_Timeline": { title: "MI Timeline", desc: "Histology, biomarkers and complications", icon: "chart", section: "learn", parent: "cardiac", tool: 1 },
    "ABG_Acid_Base": { title: "ABG and Acid-Base", desc: "pH, PaCO2, HCO3-, anion gap and A-a gradient", icon: "lungs", section: "learn", parent: "respiratory", tool: 1 },
    "Spirometry": { title: "Spirometry and Flow-Volume Loops", short: "Spirometry", desc: "Obstructive, restrictive and upper airway patterns", icon: "lungs", section: "learn", parent: "respiratory", tool: 1 },
    "VQ_Oxygen_Delivery": { title: "V/Q and Oxygen Delivery", short: "V/Q and O2", desc: "Dissociation curve, CaO2, DO2 and shunt", icon: "lungs", section: "learn", parent: "respiratory", tool: 1 },
    "Inhalational_MAC": { title: "Inhalational Uptake and MAC", short: "Inhalational MAC", desc: "FA/FI wash-in, solubility, cardiac output and MAC", icon: "syringe", section: "learn", parent: "anaesthetics", tool: 1 },
    "IV_Kinetics_CSHT": { title: "IV Kinetics and CSHT", short: "IV Kinetics", desc: "Context-sensitive half-time, 3-compartment and ke0", icon: "syringe", section: "learn", parent: "anaesthetics", tool: 1 },
    "Neuromuscular_Blockade": { title: "Neuromuscular Blockade and TOF", short: "NMB and TOF", desc: "TOF ratio, PTC, receptor occupancy and reversal", icon: "syringe", section: "learn", parent: "anaesthetics", tool: 1 },
    "Lung_Mechanics": { title: "Lung Mechanics and West's Zones", short: "Lung Mechanics", desc: "Compliance hysteresis, work of breathing and West's zones", icon: "lungs", section: "learn", parent: "respiratory", tool: 1 },
    "Control_Of_Breathing": { title: "Control of Breathing and Drive", short: "Control of Breathing", desc: "CO2 and O2 drive curves, opioids, volatiles and COPD", icon: "lungs", section: "learn", parent: "respiratory", tool: 1 },
    "Airway_Ventilation": { title: "Airway, Pre-Oxygenation and Ventilation", short: "Airway & Vent", desc: "Safe apnoea time, VCV vs PCV waveforms and DAS plans", icon: "syringe", section: "learn", parent: "anaesthetics", tool: 1 },
    "Local_Anaesthetics": { title: "Local Anaesthetics, pKa and LAST", short: "Local Anaesthetics", desc: "Unionised fraction, max dose calculator and Intralipid rescue", icon: "syringe", section: "learn", parent: "anaesthetics", tool: 1 },
    "Capnography_Monitoring": { title: "Capnography and Monitoring", short: "Capnography", desc: "Live kPa capnograph traces, PaCO2-EtCO2 gradient and presets", icon: "syringe", section: "learn", parent: "anaesthetics", tool: 1 },
    "Nephron_Transport": { title: "Nephron Transport and Diuretics", short: "Nephron & Diuretics", desc: "Segment transporters, cell diagrams and diuretic sites", icon: "kidney", section: "learn", parent: "renal", tool: 1 },
    "Glomerular_Filtration": { title: "Glomerular Filtration and Autoregulation", short: "GFR & Autoregulation", desc: "Starling forces, afferent/efferent tone, TGF and AKI", icon: "kidney", section: "learn", parent: "renal", tool: 1 }
  };
  var TABS = [
    { id: "home", label: "Home", href: "./", icon: "home" },
    { id: "learn", label: "Learn", href: "learn", icon: "learn" },
    { id: "practise", label: "Practise", href: "practise", icon: "target" },
    { id: "resus", label: "Resus", href: "Resus_Scenarios", icon: "resus" },
    { id: "progress", label: "Progress", href: "progress", icon: "chart" }
  ];
  var QUICK = ["Resus_Scenarios", "ECG_Rhythm_Quiz", "ECG_Basics", "ECG_3D", "ECG_Conduction", "Cardiac_Action_Potential", "PV_Loop", "Cardiac_Murmurs"];

  var ICON = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h5v-5h3v5h5V10"/>',
    learn: '<path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5v13c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5z"/><path d="M12 6v13"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    resus: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M5.5 11h3l1.5-3 2 6 1.5-4 1 1h4"/><path d="M9 20.5h6M12 16.5v4"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-4 4.4-6 8-6s6.8 2 8 6"/>',
    ecg: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M5 12h3l1.5-3.5 2.5 7 2-3.5H19"/>',
    heart: '<path d="M12 20S4 14.8 2.6 10.4C1.5 7.2 3.5 4 7 4c2 0 3.4 1.1 5 3.1C13.6 5.1 15 4 17 4c3.5 0 5.5 3.2 4.4 6.4C20 14.8 12 20 12 20z"/>',
    cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 20 7.5M12 12 4 7.5M12 12v9"/>',
    quiz: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h2.5l1.2-3 2 6 1.3-3H18"/>',
    wave: '<path d="M3 16h3l2-10 2 3h4l3 7h4"/>',
    loop: '<path d="M6 18V8c0-2 1-3 3-3h7c1.5 0 2 1 2 2.5V18z"/>',
    lungs: '<path d="M12 4v8"/><path d="M12 10c-1 0-2 1-3 1-3 0-5 3-5 7 0 1.5 1 2 2.5 2 3 0 5.5-2 5.5-5"/><path d="M12 10c1 0 2 1 3 1 3 0 5 3 5 7 0 1.5-1 2-2.5 2-3 0-5.5-2-5.5-5"/>',
    syringe: '<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>',
    kidney: '<path d="M9.5 4.5C6 4.5 4 7.5 4 11.5c0 4.5 2.5 8 6 8 2.2 0 3.5-1.4 3.5-3.3 0-1.4-.9-2.3-1.8-3-.7-.5-.7-1.9 0-2.4.9-.7 1.8-1.6 1.8-3 0-1.9-1.3-3.3-4-3.3z"/><path d="M13.5 12h4.5a2 2 0 0 1 2 2v5.5"/>',
    saved: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    star: '<path class="app-fill" d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    arrow: '<path d="M4 12h14M13 6.5l5.5 5.5-5.5 5.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    flame: '<path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.5 2.6-5.6 4-8.5.4 2 1.6 3 2.5 3.5.3-2.5 1.5-4.5 3-6 .4 3 3.5 5 3.5 10 0 4-2.5 7-6.5 7z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5c0 3 1.5 4.5 3.7 4.8M16 6h3.5c0 3-1.5 4.5-3.7 4.8M12 13v4M8 20.5h8M9.5 17h5v3.5h-5z"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 7"/>',
    cross: '<path d="M6 6l12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.5v.5"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    menu: '<circle cx="5.5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M8 21h8"/>'
  };
  function svg(name, size, cls) {
    var s = size || 24;
    return '<svg class="app-ico' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICON[name] || "") + "</svg>";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slugOf(pathname) {
    var p = (pathname || "/").replace(/\/+$/, "");
    var last = p.split("/").pop() || "";
    last = decodeURIComponent(last).replace(/\.html$/i, "");
    if (last === "index") last = "";
    return Object.prototype.hasOwnProperty.call(PAGES, last) ? last : (/\/$/.test(pathname) ? "" : last);
  }
  var SLUG = slugOf(location.pathname);
  var INFO = PAGES[SLUG] || { title: document.title.split("|")[0].trim(), section: "learn", parent: "learn" };
  function href(slug) { return slug === "" ? "./" : slug; }
  function $(id) { return document.getElementById(id); }

  /* ---------- Store-backed lists ---------- */
  function get(k, d) { return S ? S.get(k, d) : d; }
  function set(k, v) { if (S) S.set(k, v); }
  function recent() { var r = get("tools.recent", []); return (Array.isArray(r) ? r : []).filter(function (x) { return x && PAGES[x.slug] && PAGES[x.slug].tool; }); }
  function saved() { var r = get("tools.saved", []); return (Array.isArray(r) ? r : []).filter(function (s) { return PAGES[s] && PAGES[s].tool; }); }
  function isSaved(slug) { return saved().indexOf(slug) !== -1; }
  function toggleSaved(slug) {
    var list = saved(), i = list.indexOf(slug);
    if (i === -1) list.unshift(slug); else list.splice(i, 1);
    set("tools.saved", list);
  }
  function remember() {
    if (!INFO.tool) return;
    var list = recent().filter(function (r) { return r.slug !== SLUG; });
    list.unshift({ slug: SLUG, at: Date.now() });
    set("tools.recent", list.slice(0, 8));
  }

  /* ---------- Small helpers for dates, scores and cases ---------- */
  function cases() { return Array.isArray(window.PHYSIO_RESUS_CASES) ? window.PHYSIO_RESUS_CASES : []; }
  function caseById(id) { return cases().filter(function (c) { return c.id === id; })[0] || null; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dayKey(t) { return window.PhysioProgress ? window.PhysioProgress.dayKey(t) : new Date(t).toISOString().slice(0, 10); }
  /* Today's case: the same pick for everyone on a given local date. */
  function todaysCase(now) {
    var list = cases();
    if (!list.length) return null;
    return list[hash("physiolab-daily-" + dayKey(now || Date.now())) % list.length];
  }
  function fmtClock(sec) { sec = Math.max(0, Math.round(sec || 0)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
  function fmtDate(t) {
    var d = new Date(t), today = dayKey(Date.now()), y = new Date(); y.setDate(y.getDate() - 1);
    var time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    if (dayKey(t) === today) return "Today " + time;
    if (dayKey(t) === dayKey(y.getTime())) return "Yesterday " + time;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }) + " " + time;
  }
  function fmtPts(n) { return (Math.round(n * 10) / 10).toString(); }
  var OUTCOME = {
    complete: { label: "Completed", icon: "check", tag: "blue" },
    harm: { label: "Patient harmed", icon: "cross", tag: "orange" },
    missed: { label: "Key step missed", icon: "cross", tag: "orange" },
    missedShock: { label: "First shock missed", icon: "cross", tag: "orange" },
    handsOff: { label: "Compressions interrupted", icon: "cross", tag: "orange" },
    cap: { label: "Time limit", icon: "clock", tag: "magenta" },
    ended: { label: "Ended early", icon: "clock", tag: "grey" }
  };
  var VERDICT = {
    ok: { label: "Correct", icon: "check", tag: "blue" },
    late: { label: "Correct but late", icon: "clock", tag: "magenta" },
    bad: { label: "Not quite", icon: "cross", tag: "orange" },
    part: { label: "Partly right", icon: "info", tag: "grey" },
    info: { label: "Noted", icon: "info", tag: "grey" }
  };
  function verdictOf(v, label) {
    var look = VERDICT[v] || VERDICT.info;
    return { label: label || look.label, icon: look.icon, tag: look.tag };
  }
  function outcomeOf(r) { return r.completed ? OUTCOME.complete : (OUTCOME[r.outcome] || OUTCOME.ended); }
  function tag(o) { return '<span class="ds-tag ds-tag--' + o.tag + '">' + svg(o.icon, 14) + esc(o.label) + "</span>"; }
  function stats() { return window.PhysioProgress ? window.PhysioProgress.stats() : { attempts: 0, completed: 0, tried: 0, days: 0, streak: 0, last: null }; }

  function toolCategory(slug) {
    var p = PAGES[slug];
    if (!p) return "Learn";
    if (p.parent === "cardiac") return "Cardiac";
    if (p.parent === "respiratory") return "Respiratory";
    if (p.parent === "anaesthetics") return "Anaesthetics";
    if (p.parent === "renal") return "Renal";
    if (p.section === "resus") return "Resus";
    if (p.parent === "practise" || p.section === "practise") return "Practise";
    if (/^(ECG_|Cardiac_|PV_Loop)/.test(slug)) return "Cardiac";
    return "Learn";
  }
  function toolCard(slug, extra, opts) {
    var p = PAGES[slug];
    if (!p) return "";
    var cat = opts && opts.showCat ? '<span class="app-saved-cat">' + esc(toolCategory(slug)) + "</span>" : "";
    return '<a class="ds-card ds-card--row' + (extra ? " " + extra : "") + '" href="' + href(slug) + '">' +
      '<span class="ds-card__icon">' + svg(p.icon || "learn", 24) + "</span>" +
      '<span class="ds-card__body">' + cat + '<span class="ds-card__title">' + esc(p.title) + "</span>" +
      (p.desc ? '<span class="ds-card__desc">' + esc(p.desc) + "</span>" : "") + "</span>" +
      '<span class="ds-card__go">' + svg("arrow", 20) + "</span></a>";
  }

  /* ---------- Frame: top bar ---------- */
  function sameOriginReferrer() {
    try { return !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { return false; }
  }
  function themeBtnPaint(btn) {
    var dark = (window.PhysioScheme ? window.PhysioScheme.current() : "light") === "dark";
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.setAttribute("aria-label", "Dark theme");
    btn.title = dark ? "Dark theme on: switch to light" : "Switch to dark theme";
    btn.innerHTML = svg(dark ? "moon" : "sun", 22);
  }
  function buildTopBar() {
    var bar = document.createElement("header");
    bar.className = "app-topbar";
    var left;
    if (INFO.top || !INFO.parent) {
      left = '<a class="app-brand' + (SLUG === "" ? "" : " app-brand--icon") + '" href="./" aria-label="The Physio Lab, home"><img src="assets/logo.svg?v=20261118f" width="22" height="22" alt=""><span class="app-brand-name">The Physio Lab</span></a>';
    } else {
      var to = PAGES[INFO.parent] ? PAGES[INFO.parent].title : "Home";
      left = '<a class="app-back" href="' + href(INFO.parent) + '" aria-label="Back" title="Back (or ' + esc(to) + ')">' + svg("back", 22) + '<span class="app-back-label">Back</span></a>' +
        '<a class="app-brand app-brand--wide" href="./" aria-label="The Physio Lab, home"><img src="assets/logo.svg?v=20261118f" width="22" height="22" alt=""><span class="app-brand-name">The Physio Lab</span></a>';
    }
    var title = SLUG === "" ? "" : '<p class="app-title">' + esc(INFO.short || INFO.title) + "</p>";
    var nav = '<nav class="app-nav" aria-label="Main">' + TABS.map(function (t) {
      var on = t.id === INFO.section;
      return '<a href="' + t.href + '" data-tab="' + t.id + '"' + (on ? ' aria-current="page"' : "") + ">" + svg(t.icon, 20) + "<span>" + t.label + "</span></a>";
    }).join("") + "</nav>";
    var acts = '<div class="app-actions">' +
      '<button type="button" class="app-icon-btn app-search-btn" id="appSearchBtn" aria-label="Search tools and cases" title="Search tools and cases (Ctrl+K / Cmd+K)">' + svg("search", 20) + "</button>" +
      (INFO.tool ? '<button type="button" class="app-icon-btn app-save" id="appSave"></button>' : "") +
      '<button type="button" class="app-icon-btn app-theme" id="appTheme"></button>' +
      '<a class="app-icon-btn app-account" href="profile" aria-label="Profile and settings" title="Profile and settings"' + (SLUG === "profile" ? ' aria-current="page"' : "") + ">" + svg("person", 22) + "</a></div>";
    bar.innerHTML = '<div class="app-topbar__inner">' + left + title + nav + acts + "</div>";
    var skip = document.querySelector(".skip-link");
    if (skip && skip.parentNode === document.body) document.body.insertBefore(bar, skip.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);

    var back = bar.querySelector(".app-back");
    if (back) back.addEventListener("click", function (e) {
      if (sameOriginReferrer() && history.length > 1) { e.preventDefault(); history.back(); }
    });
    /* Colour-blind toggle: move the existing button into the bar so it keeps working */
    var cb = $("colour-blind-toggle");
    var actions = bar.querySelector(".app-actions");
    if (cb) actions.insertBefore(cb, actions.firstChild);

    var tb = $("appTheme");
    themeBtnPaint(tb);
    tb.addEventListener("click", function () {
      var next = (window.PhysioScheme && window.PhysioScheme.current() === "dark") ? "light" : "dark";
      setScheme(next);
    });
    window.addEventListener("schemechange", function () { themeBtnPaint(tb); });

    var sb = $("appSave");
    if (sb) {
      var paint = function () {
        var on = isSaved(SLUG);
        sb.setAttribute("aria-pressed", on ? "true" : "false");
        sb.setAttribute("aria-label", "Save this tool");
        sb.title = on ? "Saved: tap to remove from your list" : "Save this tool to your list";
        sb.innerHTML = svg("star", 22);
      };
      paint();
      sb.addEventListener("click", function () { toggleSaved(SLUG); paint(); });
      if (S) S.subscribe("tools.saved", paint);
    }
  }
  function setScheme(p) {
    if (S) S.set("prefs.theme", p);
    if (window.PhysioScheme) window.PhysioScheme.set(p);
  }

  /* ---------- Frame: phone tab bar ---------- */
  function buildTabBar() {
    var nav = document.createElement("nav");
    nav.className = "app-tabbar";
    nav.setAttribute("aria-label", "Main sections");
    nav.innerHTML = TABS.map(function (t) {
      var on = t.id === INFO.section;
      return '<a class="app-tab" href="' + t.href + '" data-tab="' + t.id + '"' + (on ? ' aria-current="page"' : "") + ">" +
        svg(t.icon, 24) + '<span class="app-tab-label">' + t.label + "</span></a>";
    }).join("");
    document.body.appendChild(nav);
  }

  /* ---------- Today's case card (Progress and Practise) ---------- */
  function todayCard(extra) {
    var c = todaysCase();
    if (!c) return "";
    var best = window.PhysioProgress && window.PhysioProgress.best(c.id);
    var doneToday = window.PhysioProgress && window.PhysioProgress.attempts().some(function (r) { return r.id === c.id && dayKey(r.at) === dayKey(Date.now()); });
    return '<a class="ds-card ds-card--hero' + (extra ? " " + extra : "") + '" href="Resus_Scenarios#case=' + encodeURIComponent(c.id) + '" id="appTodayCase" data-case="' + esc(c.id) + '">' +
      '<span class="ds-kicker">' + svg("calendar", 16) + " Today's case</span>" +
      '<span class="ds-card--row" style="display:flex;gap:12px;align-items:center">' +
      '<span class="ds-card__icon">' + svg("resus", 24) + "</span>" +
      '<span class="ds-card__body"><span class="ds-card__title">' + esc(c.title) + "</span>" +
      '<span class="ds-card__desc">' + esc(c.group) + " &middot; case " + c.n + " of " + cases().length + "</span></span>" +
      '<span class="ds-card__go">' + svg("arrow", 20) + "</span></span>" +
      '<span class="ds-card__meta">' + (doneToday ? svg("check", 14) + " Done today. " : "") + (best ? "Your best: " + best.pct + "%" : "Not tried yet") + "</span></a>";
  }
  function statsStrip() {
    var st = stats();
    return '<div class="ds-stats" role="list">' +
      '<div class="ds-stat" role="listitem"><span class="ds-stat__val">' + st.completed + '<span class="ds-small"> / ' + cases().length + '</span></span><span class="ds-stat__lab">' + svg("check", 14) + " Cases completed</span></div>" +
      '<div class="ds-stat" role="listitem"><span class="ds-stat__val">' + st.attempts + '</span><span class="ds-stat__lab">' + svg("resus", 14) + " Attempts</span></div>" +
      '<div class="ds-stat" role="listitem"><span class="ds-stat__val">' + st.streak + '</span><span class="ds-stat__lab">' + svg("flame", 14) + " Day streak</span></div></div>";
  }
  function hasSavedProgress() {
    var last = recent()[0];
    var st = stats();
    return !!(last || (st && st.attempts));
  }
  function buildHome() {
    var host = $("appContinueMini");
    if (!host) return;
    var last = recent()[0];
    if (!hasSavedProgress()) {
      host.hidden = true;
      host.innerHTML = "";
      return;
    }
    var dest, label;
    if (last) {
      dest = href(last.slug);
      label = (PAGES[last.slug] && PAGES[last.slug].title) || last.slug;
    } else {
      dest = "progress";
      label = "your progress";
    }
    host.hidden = false;
    host.innerHTML = '<a class="app-continue" href="' + dest + '">Continue where you left off: ' + esc(label) + "</a>";
  }

  /* ---------- Learn and Saved lists ---------- */
  function buildSavedLists() {
    var favHost = $("appSavedList"), recHost = $("appRecentList");
    var countEl = $("appSavedCount"), filterEl = $("appSavedFilters");
    if (!favHost && !recHost) return;
    var activeSavedCat = "All";
    function paint() {
      var fav = saved();
      if (countEl) {
        countEl.hidden = !fav.length;
        countEl.textContent = fav.length + (fav.length === 1 ? " saved" : " saved");
      }
      if (filterEl) {
        var cats = [];
        fav.forEach(function (s) {
          var c = toolCategory(s);
          if (cats.indexOf(c) === -1) cats.push(c);
        });
        if (cats.length > 1) {
          if (activeSavedCat !== "All" && cats.indexOf(activeSavedCat) === -1) activeSavedCat = "All";
          var allCats = ["All"].concat(cats);
          filterEl.hidden = false;
          filterEl.innerHTML = allCats.map(function (c) {
            return '<button type="button" class="app-saved-chip" data-saved-cat="' + esc(c) + '" aria-pressed="' + (activeSavedCat === c ? "true" : "false") + '">' + esc(c) + "</button>";
          }).join("");
        } else {
          activeSavedCat = "All";
          filterEl.hidden = true;
          filterEl.innerHTML = "";
        }
      }
      var visibleFav = activeSavedCat === "All" ? fav : fav.filter(function (s) { return toolCategory(s) === activeSavedCat; });
      if (favHost) {
        favHost.innerHTML = visibleFav.length
          ? '<ul class="ds-grid ds-grid--2" role="list" style="list-style:none;margin:0;padding:0">' + visibleFav.map(function (s) {
              return '<li class="app-saved-row">' + toolCard(s, "", { showCat: true }) +
                '<button type="button" class="ds-btn app-remove" data-remove="' + esc(s) + '" aria-label="Remove ' + esc(PAGES[s].title) + ' from saved">' + svg("cross", 18) + "<span>Remove</span></button></li>";
            }).join("") + "</ul>"
          : '<div class="app-empty-box"><p class="app-empty">Nothing saved yet. On any tool, tap the star in the top bar to bookmark it here.</p>' +
            '<div class="app-saved-empty-actions">' +
            '<a class="ds-btn" href="learn">Browse Learn hubs</a>' +
            '<a class="ds-btn" href="practise">Browse Practise</a>' +
            '<button type="button" class="ds-btn" data-open-search="1">Quick Search</button>' +
            "</div></div>";
      }
      var rec = recent();
      if (recHost) {
        recHost.innerHTML = rec.length
          ? '<ul class="ds-grid ds-grid--2" role="list" style="list-style:none;margin:0;padding:0">' + rec.slice(0, recHost.hasAttribute("data-max") ? Number(recHost.getAttribute("data-max")) : 8).map(function (r) { return "<li>" + toolCard(r.slug, "", { showCat: true }) + "</li>"; }).join("") + "</ul>"
          : '<p class="app-empty">' + (SLUG === "saved" ? "Open any tool and it will be listed here, newest first, so you can return to it." : "Tools you open will appear here.") + '</p>';
      }
      var clr = $("appClearRecent");
      if (clr) clr.hidden = !rec.length;
    }
    paint();
    if (S) { S.subscribe("tools.saved", paint); S.subscribe("tools.recent", paint); }
    document.addEventListener("click", function (e) {
      var chip = e.target.closest && e.target.closest("[data-saved-cat]");
      if (chip) {
        activeSavedCat = chip.getAttribute("data-saved-cat") || "All";
        paint();
        return;
      }
      var openS = e.target.closest && e.target.closest("[data-open-search]");
      if (openS) { openQuickSearchFn(); return; }
      var rm = e.target.closest && e.target.closest("[data-remove]");
      if (rm) { toggleSaved(rm.getAttribute("data-remove")); var h = $("appSavedTitle"); if (h) h.focus(); }
      if (e.target.closest && e.target.closest("#appClearRecent")) set("tools.recent", []);
    });
  }

  /* ---------- Practise ---------- */
  function buildPractise() {
    var host = $("appPractiseToday");
    if (host) host.innerHTML = todayCard();
  }

  /* ---------- Progress ---------- */
  function reviewHash() {
    var m = /^review=(.+)$/.exec((location.hash || "").replace(/^#/, ""));
    return m ? decodeURIComponent(m[1]) : "";
  }
  function markList(items, empty, look) {
    if (!items || !items.length) return '<p class="app-empty">' + esc(empty) + "</p>";
    return '<ul class="ds-list app-review-list" role="list">' + items.map(function (item) {
      var text = typeof item === "string" ? item : (item.text || item.label || "");
      var lab = typeof item === "string" ? look.label : (item.label || look.label);
      var o = { label: lab, icon: look.icon, tag: look.tag };
      return '<li class="ds-row app-review-item"><span class="app-review-item__tag">' + tag(o) + '</span><span class="ds-row__body"><span class="ds-row__title">' + esc(text) + "</span></span></li>";
    }).join("") + "</ul>";
  }
  function renderReview(r) {
    var o = outcomeOf(r);
    var ended = r.ended || o.label;
    var hasLog = Array.isArray(r.log) && r.log.length;
    var logHtml;
    if (hasLog) {
      logHtml = '<ol class="ds-list app-review-log" role="list">' + r.log.map(function (l) {
        var look = verdictOf(l.v, l.label);
        return '<li class="ds-row app-review-item" data-v="' + esc(l.v || "info") + '"><span class="app-review-item__tag">' + tag(look) + "</span>" +
          '<span class="ds-row__body"><span class="ds-row__title">' + esc(l.text || "Event") + "</span>" +
          '<span class="ds-row__sub">' + fmtClock(l.t) + (look.label ? " · " + esc(look.label) : "") + "</span></span></li>";
      }).join("") + "</ol>";
    } else {
      logHtml = '<p class="app-empty">This attempt was saved before full reviews were kept. The score and outcome are shown here; the event log is not available.</p>';
    }
    return '<p><a class="ds-link" id="appReviewBack" href="#history">Back to history</a></p>' +
      "<h2 class=\"ds-h2\" id=\"appReviewTitle\" tabindex=\"-1\">" + esc(r.title || r.id) + "</h2>" +
      '<p class="ds-small">' + esc(fmtDate(r.at)) + " · sim time " + fmtClock(r.simSec) + (r.random ? " · random" : "") + (r.challenge ? " · challenge" : "") + (r.solution ? " · solution on" : "") + "</p>" +
      '<p class="app-review-score">' + tag(o) + ' <span class="app-score">' + fmtPts(r.pts) + " / " + fmtPts(r.of) + " · " + r.pct + "%</span></p>" +
      (ended ? "<p>" + esc(ended) + "</p>" : "") +
      '<section class="ds-section" aria-labelledby="appReviewMissedH"><h3 class="ds-h3" id="appReviewMissedH">Key steps missed</h3>' +
        markList(r.missed, "No key steps were missed.", { label: "Missed", icon: "cross", tag: "orange" }) + "</section>" +
      '<section class="ds-section" aria-labelledby="appReviewIncorrectH"><h3 class="ds-h3" id="appReviewIncorrectH">Incorrect actions</h3>' +
        markList(r.incorrect, "No incorrect actions were recorded.", { label: "Incorrect", icon: "cross", tag: "orange" }) + "</section>" +
      '<section class="ds-section" aria-labelledby="appReviewLateH"><h3 class="ds-h3" id="appReviewLateH">Key steps done late</h3>' +
        markList(r.late, "Nothing was marked as late.", VERDICT.late) + "</section>" +
      '<section class="ds-section" aria-labelledby="appReviewWellH"><h3 class="ds-h3" id="appReviewWellH">What was done well</h3>' +
        markList(r.well, "No correctly timed key actions were recorded.", VERDICT.ok) + "</section>" +
      '<section class="ds-section" aria-labelledby="appReviewLogH"><h3 class="ds-h3" id="appReviewLogH">Full scenario log</h3>' + logHtml + "</section>" +
      '<p><a class="ds-link" href="Resus_Scenarios#case=' + encodeURIComponent(r.id) + '">Try this scenario again</a></p>';
  }
  function buildProgress() {
    var sHost = $("appProgStats"), bHost = $("appProgBest"), hHost = $("appProgHistory");
    var cHost = $("appProgContinue"), tHost = $("appProgToday"), rHost = $("appProgReview");
    var oHost = $("appProgOverview"), nHost = $("appProgNext"), nSec = $("appProgNextSec");
    if (!sHost && !bHost && !hHost && !cHost && !tHost && !rHost && !oHost && !nHost) return;
    function showReview() {
      var uid = reviewHash();
      var browse = $("appProgBrowse");
      if (!rHost) return;
      if (!uid) {
        rHost.hidden = true;
        rHost.innerHTML = "";
        if (browse) browse.hidden = false;
        return;
      }
      var found = null;
      (window.PhysioProgress ? window.PhysioProgress.attempts() : []).forEach(function (a) {
        if (String(a.at) === String(uid)) found = a;
      });
      if (browse) browse.hidden = true;
      rHost.hidden = false;
      if (!found) {
        rHost.innerHTML = '<p><a class="ds-link" id="appReviewBack" href="#history">Back to history</a></p><p class="app-empty">That attempt was not found. It may have been cleared.</p>';
        return;
      }
      rHost.innerHTML = renderReview(found);
      var title = $("appReviewTitle");
      if (title && title.focus) try { title.focus({ preventScroll: false }); } catch (e) { title.focus(); }
    }
    function paint() {
      var P = window.PhysioProgress;
      var list = P ? P.attempts().slice().reverse() : [];
      var bests = P ? P.bests() : {};
      var st = stats();
      renderSiteOverview(oHost, nHost, nSec, st, bests, list);
      var cSec = $("appProgContinueSec");
      if (cHost) {
        var last = recent()[0];
        if (last) {
          cHost.innerHTML = toolCard(last.slug, "ds-card--strong app-continue");
          if (cSec) cSec.hidden = false;
        } else {
          cHost.innerHTML = "";
          if (cSec) cSec.hidden = true;
        }
      }
      if (tHost) tHost.innerHTML = todayCard();
      if (sHost) {
        var total = cases().length || 28;
        var pct = Math.round(st.completed / total * 100);
        sHost.innerHTML = statsStrip() +
          '<div style="margin-top:12px"><div class="ds-section-head" style="margin:0 0 6px"><span class="ds-small" id="appProgMeterLab"><strong>' + st.completed + " of " + total + "</strong> cases completed at least once</span><span class=\"ds-small\">" + pct + "%</span></div>" +
          '<div class="ds-meter" role="progressbar" aria-labelledby="appProgMeterLab" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + st.completed + '"><span style="width:' + pct + '%"></span></div></div>' +
          '<p class="ds-small" style="margin:10px 0 0">' + svg("calendar", 14) + " Active on " + st.days + " day" + (st.days === 1 ? "" : "s") + ". Tried " + st.tried + " different case" + (st.tried === 1 ? "" : "s") + ".</p>";
      }
      if (bHost) {
        var groups = {};
        cases().forEach(function (c) { (groups[c.group] = groups[c.group] || []).push(c); });
        bHost.innerHTML = Object.keys(groups).map(function (g) {
          return '<h3 class="ds-kicker" style="margin:16px 0 6px">' + esc(g) + '</h3><ul class="ds-list" role="list">' + groups[g].map(function (c) {
            var b = bests[c.id];
            var done = list.some(function (r) { return r.id === c.id && r.completed; });
            return '<li><a class="ds-row" href="Resus_Scenarios#case=' + encodeURIComponent(c.id) + '" data-case="' + esc(c.id) + '">' +
              '<span class="ds-row__icon" aria-hidden="true">' + svg(done ? "check" : b ? "clock" : "resus", 20) + "</span>" +
              '<span class="ds-row__body"><span class="ds-row__title">' + c.n + ". " + esc(c.title) + "</span>" +
              '<span class="ds-row__sub">' + (b ? (done ? "Completed" : "Tried, not completed yet") + ". Best " + fmtPts(b.pts) + " of " + fmtPts(b.of) : "Not tried yet") + "</span></span>" +
              '<span class="ds-row__end">' + (b ? '<span class="app-best">' + b.pct + '%<span class="visually-hidden"> best score</span></span>' : '<span class="ds-small">Start</span>') + svg("arrow", 18) + "</span></a></li>";
          }).join("") + "</ul>";
        }).join("");
      }
      if (hHost) {
        hHost.innerHTML = list.length
          ? '<ul class="ds-list" role="list" id="appHistoryList">' + list.slice(0, 50).map(function (r) {
              var o = outcomeOf(r);
              return '<li><a class="ds-row app-attempt" href="#review=' + encodeURIComponent(String(r.at)) + '" data-case="' + esc(r.id) + '" data-at="' + esc(String(r.at)) + '"><span class="ds-row__body"><span class="ds-row__title">' + esc(r.title || r.id) + "</span>" +
                '<span class="ds-row__sub">' + fmtDate(r.at) + " &middot; sim time " + fmtClock(r.simSec) + (r.random ? " &middot; random" : "") + (r.challenge ? " &middot; challenge" : "") + (r.solution ? " &middot; solution on" : "") + "</span>" +
                '<span style="margin-top:4px">' + tag(o) + "</span></span>" +
                '<span class="ds-row__end"><span class="app-score">' + fmtPts(r.pts) + " / " + fmtPts(r.of) + '<span class="ds-small" style="display:block;text-align:right">' + r.pct + "%</span></span>" + svg("arrow", 18) + "</span></a></li>";
            }).join("") + "</ul>"
          : '<p class="app-empty">No attempts yet. Finish or end a Resus case and it shows up here with the score and time.</p>';
        var clr = $("appClearHistory");
        if (clr) clr.hidden = !list.length;
      }
    }
    paint();
    showReview();
    bindProgressReset(paint);
    if (S) {
      S.subscribe("resus.attempts", function () { paint(); showReview(); });
      S.subscribe("tools.recent", paint);
    }
    window.addEventListener("hashchange", showReview);
    var clr = $("appClearHistory");
    if (clr) clr.addEventListener("click", function () {
      if (window.confirm("Clear your Resus history on this device? This cannot be undone.")) { if (window.PhysioProgress) window.PhysioProgress.clear(); }
    });
  }

  /* ---------- Resus monitor style (Classic / Bedside black) ---------- */
  function monitorStyle() {
    return window.PhysioMonitor ? window.PhysioMonitor.current() : "classic";
  }
  function setMonitorStyle(v) {
    var p = v === "classic" ? "classic" : "bedside";
    if (window.PhysioMonitor) window.PhysioMonitor.set(p);
    if (S) S.set("prefs.monitorStyle", p);
    paintMonitorStyle();
    return p;
  }
  function paintMonitorStyle() {
    var cur = monitorStyle();
    Array.prototype.forEach.call(document.querySelectorAll(".app-mon-style input[type=radio], #appMonSeg input[type=radio]"), function (r) {
      r.checked = r.value === cur;
    });
  }
  function buildMonitorStyleSeg(prefix, compact) {
    var wrap = document.createElement("div");
    wrap.className = "app-mon-style";
    var labId = prefix + "Lab";
    wrap.innerHTML = '<p class="app-mon-style-lab" id="' + labId + '">Monitor</p>' +
      '<div class="ds-seg" role="radiogroup" aria-labelledby="' + labId + '">' +
      '<input type="radio" name="' + prefix + '" id="' + prefix + 'Classic" value="classic">' +
      '<label for="' + prefix + 'Classic">Classic</label>' +
      '<input type="radio" name="' + prefix + '" id="' + prefix + 'Bedside" value="bedside">' +
      '<label for="' + prefix + 'Bedside">' + (compact ? "Bedside" : "Bedside black") + "</label></div>";
    if (compact) {
      var bed = wrap.querySelector("#" + prefix + "Bedside");
      var lab = wrap.querySelector("label[for='" + prefix + "Bedside']");
      if (bed) bed.setAttribute("aria-label", "Bedside black");
      if (lab) lab.setAttribute("title", "Bedside black");
    }
    Array.prototype.forEach.call(wrap.querySelectorAll("input[type=radio]"), function (r) {
      r.checked = r.value === monitorStyle();
      r.addEventListener("change", function () { if (r.checked) setMonitorStyle(r.value); });
    });
    return wrap;
  }
  function bindMonitorStyle() {
    paintMonitorStyle();
    if (S) S.subscribe("prefs.monitorStyle", function () {
      if (window.PhysioMonitor) window.PhysioMonitor.apply();
      paintMonitorStyle();
    });
    window.addEventListener("monitorchange", paintMonitorStyle);
  }

  /* ---------- Profile ---------- */
  function buildProfile() {
    var seg = $("appThemeSeg");
    if (seg) {
      var pref = window.PhysioScheme ? window.PhysioScheme.pref() : "system";
      Array.prototype.forEach.call(seg.querySelectorAll("input[name=appTheme]"), function (r) {
        r.checked = r.value === pref;
        r.addEventListener("change", function () { if (r.checked) setScheme(r.value); });
      });
      window.addEventListener("schemechange", function () {
        var p = window.PhysioScheme.pref();
        Array.prototype.forEach.call(seg.querySelectorAll("input[name=appTheme]"), function (r) { r.checked = r.value === p; });
      });
    }
    var mon = $("appMonSeg");
    if (mon) {
      Array.prototype.forEach.call(mon.querySelectorAll("input[name=appMonStyleProfile]"), function (r) {
        r.checked = r.value === monitorStyle();
        r.addEventListener("change", function () { if (r.checked) setMonitorStyle(r.value); });
      });
    }
    var cbs = $("appCbSwitch");
    if (cbs) {
      var paint = function () {
        var on = !!(window.PhysioTheme && window.PhysioTheme.isColourBlind());
        cbs.setAttribute("aria-checked", on ? "true" : "false");
        var st = cbs.querySelector(".ds-switch__state");
        if (st) st.textContent = on ? "On" : "Off";
      };
      paint();
      cbs.addEventListener("click", function () {
        if (window.PhysioTheme && window.PhysioTheme.setColourBlind) window.PhysioTheme.setColourBlind(!window.PhysioTheme.isColourBlind());
      });
      window.addEventListener("themechange", paint);
    }
    var clr = $("appClearData");
    if (clr) clr.addEventListener("click", function () {
      if (!window.confirm("Clear everything this site has saved on this device: progress, saved tools, recent tools and settings?")) return;
      if (S) S.clearAll();
      if (window.PhysioTheme && window.PhysioTheme.setColourBlind) window.PhysioTheme.setColourBlind(false);
      try { localStorage.removeItem("anaesthetic-physiology-colour-blind"); } catch (e) {}
      if (window.PhysioScheme) window.PhysioScheme.apply();
      if (window.PhysioMonitor) window.PhysioMonitor.apply();
      paintMonitorStyle();
      var msg = $("appClearMsg");
      if (msg) { msg.hidden = false; msg.textContent = "Cleared. This device now has no saved progress or settings."; }
      window.dispatchEvent(new CustomEvent("schemechange"));
    });

    /* ---------- Profile: back up and restore progress ---------- */
    (function () {
      var backupBtn = $("appBackup"), restoreBtn = $("appRestore"), fileInput = $("appRestoreFile");
      var panel = $("appRestorePanel"), status = $("appBackupMsg");
      if (!backupBtn || !restoreBtn || !fileInput || !panel || !status) return;
      var legacy = ["physiolab-recent", "physiolab-saved", "physiolab-install-tip-hidden", "physiolab-murmurs-volume",
        "anaesthetic-physiology-colour-blind", "anaesthetic-physiology-scn-guide", "anaesthetic-physiology-scn-hints", "physioResusChallengeBest"];
      var MAX_BYTES = 10 * 1024 * 1024;
      var pending = null, stage = 0, readId = 0, armedAt = 0;
      function owned(k) { return typeof k === "string" && k !== "physiolab:probe" && (k.indexOf("physiolab:") === 0 || k.indexOf("physiolab_") === 0 || legacy.indexOf(k) !== -1); }
      function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
      function snapshot() {
        var out = Object.create(null);
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (owned(k)) out[k] = localStorage.getItem(k);
        }
        return out;
      }
      function say(text, error) {
        status.hidden = !text;
        status.textContent = text || "";
        status.classList.toggle("bk-error", !!error);
      }
      function focusEl(el) { if (el) { try { el.focus({ preventScroll: false }); } catch (e) { el.focus(); } } }
      function fmtDate(d) {
        try { return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
        catch (e) { return d.toLocaleString(); }
      }
      function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }
      function parsed(m, k) { try { return Object.prototype.hasOwnProperty.call(m, k) && m[k] != null ? JSON.parse(m[k]) : null; } catch (e) { return null; } }
      function count(v) { return Array.isArray(v) ? v.length : isObj(v) ? Object.keys(v).length : 0; }

      backupBtn.addEventListener("click", function () {
        try {
          var data = snapshot(), d = new Date();
          var meaningful = Object.keys(data).filter(function (k) { return k !== "physiolab:schema"; });
          if (!meaningful.length) { say("There is no saved progress or settings on this device to back up yet."); return; }
          var payload = { format: "physiolab-backup", version: 1, date: d.toISOString(), data: data };
          var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          var url = URL.createObjectURL(blob), a = document.createElement("a");
          var day = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
          a.href = url; a.download = "physiolab-backup-" + day + ".json";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
          say("Backup downloaded. Keep the file somewhere safe, and open it with Restore progress on your other device.");
        } catch (e) {
          say("Could not create a backup. This browser may be blocking storage or downloads.", true);
        }
      });

      function validate(text) {
        var b;
        try { b = JSON.parse(String(text).replace(/^\uFEFF/, "")); }
        catch (e) { throw new Error("This file could not be read as a backup. Choose a JSON file downloaded with Back up progress."); }
        if (!isObj(b) || b.format !== "physiolab-backup") throw new Error("This is not a Physio Lab backup file.");
        if (typeof b.version !== "number" || b.version !== 1) {
          if (typeof b.version === "number" && b.version > 1) throw new Error("This backup was made by a newer version of The Physio Lab. Reload the site and try again.");
          throw new Error("This backup has an unsupported version.");
        }
        if (typeof b.date !== "string" || !isFinite(Date.parse(b.date))) throw new Error("This backup does not have a valid date.");
        if (!isObj(b.data)) throw new Error("This backup does not contain any readable data.");
        var keys = Object.keys(b.data);
        if (keys.length > 1000) throw new Error("This backup contains too many items.");
        var objects = ["physiolab:v1:study.quizzes", "physiolab_quiz_progress_v1", "physiolab:v1:quiz.results", "physiolab:v1:study.review",
          "physiolab:v1:activity.days", "physiolab:v2:a2e.completed", "physiolab_osce_progress_v1", "physiolab:v1:osce.completed"];
        var arrays = ["physiolab:v1:tools.recent", "physiolab:v1:tools.saved", "physiolab:v1:resus.attempts"];
        var out = Object.create(null);
        keys.forEach(function (k) {
          if (!owned(k) || k.length > 200) throw new Error("This backup contains data that does not belong to The Physio Lab.");
          var raw = b.data[k];
          if (typeof raw !== "string") throw new Error("This backup is damaged: one of its items is not readable.");
          var v;
          if (objects.indexOf(k) !== -1 || arrays.indexOf(k) !== -1) {
            try { v = JSON.parse(raw); } catch (e) { throw new Error("This backup is damaged: some of its progress data could not be read."); }
            if (objects.indexOf(k) !== -1 && !isObj(v)) throw new Error("This backup is damaged: some of its progress data has the wrong format.");
            if (arrays.indexOf(k) !== -1 && !Array.isArray(v)) throw new Error("This backup is damaged: some of its lists have the wrong format.");
            if (k === "physiolab:v1:activity.days") {
              Object.keys(v).forEach(function (day) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || typeof v[day] !== "number" || !isFinite(v[day]) || v[day] < 0) throw new Error("This backup is damaged: its study activity could not be read.");
              });
            }
            if (k === "physiolab:v1:resus.attempts" && v.some(function (x) { return !isObj(x); })) throw new Error("This backup is damaged: its Resus history could not be read.");
            if (k === "physiolab:v1:study.review") {
              Object.keys(v).forEach(function (id) {
                var e = v[id];
                if (!isObj(e)) throw new Error("This backup is damaged: its review queue could not be read.");
                if (e.options != null && (!Array.isArray(e.options) || e.options.some(function (o) { return typeof o !== "string" && typeof o !== "number"; }))) throw new Error("This backup is damaged: its review queue could not be read.");
              });
            }
          }
          if (k === "physiolab:v1:study.weeklyGoal") {
            var g;
            try { g = JSON.parse(raw); } catch (e) { g = null; }
            if (typeof g !== "number" || g < 1 || g > 7 || Math.round(g) !== g) throw new Error("This backup is damaged: its weekly goal is not valid.");
          }
          if (k === "physiolab:schema" && raw !== "1") throw new Error("This backup uses an unsupported storage version.");
          out[k] = raw;
        });
        if (!Object.prototype.hasOwnProperty.call(out, "physiolab:schema")) out["physiolab:schema"] = "1";
        return { date: new Date(b.date), data: out };
      }

      function categories() {
        return [
          ["Quiz progress", function (m) {
            var seen = {};
            ["physiolab:v1:study.quizzes", "physiolab_quiz_progress_v1", "physiolab:v1:quiz.results"].forEach(function (k) { var v = parsed(m, k); if (isObj(v)) Object.keys(v).forEach(function (id) { seen[id] = 1; }); });
            return plural(Object.keys(seen).length, "quiz", "quizzes");
          }],
          ["Study activity", function (m) { var v = parsed(m, "physiolab:v1:activity.days"), n = 0; if (isObj(v)) Object.keys(v).forEach(function (k) { if (Number(v[k]) > 0) n++; }); return plural(n, "recorded day"); }],
          ["Weekly goal", function (m) { var g = parsed(m, "physiolab:v1:study.weeklyGoal"); return typeof g === "number" ? plural(g, "day") : "5 days (default)"; }],
          ["Review queue", function (m) {
            var v = parsed(m, "physiolab:v1:study.review"), n = 0;
            if (isObj(v)) Object.keys(v).forEach(function (k) { var e = v[k]; if (isObj(e) && (Number(e.box) >= 1 || (e.box == null && (e.open || Number(e.wrong) > 0)))) n++; });
            return plural(n, "question");
          }],
          ["A to E Scenarios", function (m) { return plural(count(parsed(m, "physiolab:v2:a2e.completed")), "case"); }],
          ["OSCE Stations", function (m) { return plural(count(parsed(m, "physiolab_osce_progress_v1")) + count(parsed(m, "physiolab:v1:osce.completed")), "station"); }],
          ["Resus history", function (m) { return plural(count(parsed(m, "physiolab:v1:resus.attempts")), "attempt"); }],
          ["Saved tools", function (m) { return plural(count(parsed(m, "physiolab:v1:tools.saved")), "tool"); }],
          ["Recent tools", function (m) { return plural(count(parsed(m, "physiolab:v1:tools.recent")), "tool"); }],
          ["Display settings", function (m) {
            var t = parsed(m, "physiolab:v1:prefs.theme");
            var theme = t === "dark" ? "Dark" : t === "light" ? "Light" : "System";
            return theme + " theme" + (m["anaesthetic-physiology-colour-blind"] === "1" ? ", colour-blind palette" : "");
          }],
          ["All stored items", function (m) { return String(Object.keys(m).filter(function (k) { return k !== "physiolab:schema"; }).length); }]
        ];
      }

      function closePanel(returnFocus) {
        readId++;
        pending = null; stage = 0;
        panel.hidden = true; panel.innerHTML = "";
        fileInput.value = "";
        if (returnFocus) focusEl(restoreBtn);
      }
      function render() {
        if (!pending) return;
        var current;
        try { current = snapshot(); }
        catch (e) { closePanel(false); say("This browser is blocking access to storage, so the backup cannot be restored.", true); return; }
        var rows = categories().map(function (c) {
          return '<tr><th scope="row">' + esc(c[0]) + '</th><td>' + esc(c[1](current)) + '</td><td>' + esc(c[1](pending.data)) + '</td></tr>';
        }).join("");
        var html = '<h3 class="bk-title" id="appRestoreTitle" tabindex="-1">' + (stage === 0 ? "Check this backup" : "Are you sure you want to replace your data?") + '</h3>' +
          '<p>Backup from <strong>' + esc(fmtDate(pending.date)) + '</strong>.</p>' +
          '<p>Restoring replaces all the progress and settings currently on this device. It does not merge them. Any progress on this device that is not in the backup will be removed.</p>' +
          '<table class="bk-table"><caption class="visually-hidden">Current data on this device compared with the backup</caption><thead><tr><th scope="col">Data</th><th scope="col">Now</th><th scope="col">After restore</th></tr></thead><tbody>' + rows + '</tbody></table>';
        var incoming = Object.keys(pending.data).filter(function (k) { return k !== "physiolab:schema"; }).length;
        var removed = Object.keys(current).filter(function (k) { return k !== "physiolab:schema" && !Object.prototype.hasOwnProperty.call(pending.data, k); }).length;
        html += '<p>' + plural(incoming, "stored item") + ' will be loaded from the backup.' + (removed ? ' ' + plural(removed, "stored item") + ' on this device ' + (removed === 1 ? "is" : "are") + ' not in the backup and will be removed.' : '') + '</p>';
        if (stage === 0) {
          html += '<div class="bk-actions"><button type="button" class="ds-btn ds-btn--primary" id="appRestoreNext">Continue to replace</button><button type="button" class="ds-btn" id="appRestoreCancel">Cancel</button></div>';
        } else {
          html += '<p class="bk-warning">This cannot be undone. If you may want the current data later, cancel and back up this device first.</p>' +
            '<div class="bk-actions"><button type="button" class="ds-btn ds-btn--danger" id="appRestoreConfirm">Confirm and replace my data</button><button type="button" class="ds-btn" id="appRestoreCancel">Cancel</button></div>';
        }
        panel.innerHTML = html;
        panel.hidden = false;
        focusEl($("appRestoreTitle"));
      }

      function writeAll(data) {
        var existing = Object.keys(snapshot());
        existing.forEach(function (k) { localStorage.removeItem(k); });
        Object.keys(data).forEach(function (k) { localStorage.setItem(k, data[k]); });
      }
      function applyRestore() {
        var before;
        try { before = snapshot(); }
        catch (e) { closePanel(true); say("This browser is blocking access to storage. Nothing was changed.", true); return; }
        var incoming = pending.data, when = pending.date;
        try { writeAll(incoming); }
        catch (e) {
          var recovered = true;
          try { writeAll(before); } catch (x) { recovered = false; }
          closePanel(true);
          say(recovered ? "Could not restore the backup. This device may be out of storage or blocking storage. Your previous data has been kept." :
            "Could not restore the backup, and the previous data could not be fully put back. Keep your backup file and try again.", true);
          return;
        }
        closePanel(false);
        var message = "Restore complete. Your progress and settings from the backup of " + fmtDate(when) + " are now on this device.";
        try {
          sessionStorage.setItem("physiolab-restore-message", message);
          location.reload();
        } catch (e) {
          say(message + " Reload the page to see all changes.");
        }
      }

      restoreBtn.addEventListener("click", function () { fileInput.value = ""; fileInput.click(); });
      fileInput.addEventListener("change", function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        closePanel(false);
        say("");
        if (!f.size) { say("This file is empty. Nothing was changed.", true); return; }
        if (f.size > MAX_BYTES) { say("This file is too large to be a Physio Lab backup. Nothing was changed.", true); return; }
        var id = ++readId;
        function load(text) {
          if (id !== readId) return;
          try { pending = validate(text); stage = 0; render(); }
          catch (e) { closePanel(true); say((e && e.message ? e.message : "This file could not be read.") + " Nothing was changed.", true); }
        }
        try {
          var reader = new FileReader();
          reader.onload = function () { load(reader.result); };
          reader.onerror = reader.onabort = function () { if (id === readId) { closePanel(true); say("Could not read this file. Nothing was changed.", true); } };
          reader.readAsText(f);
        } catch (e) { closePanel(true); say("Could not read this file. Nothing was changed.", true); }
      });
      panel.addEventListener("click", function (ev) {
        var t = ev.target.closest("button");
        if (!t || !pending) return;
        if (t.id === "appRestoreCancel") { closePanel(true); say("Restore cancelled. Nothing was changed."); }
        else if (t.id === "appRestoreNext" && stage === 0) { stage = 1; armedAt = Date.now(); render(); }
        else if (t.id === "appRestoreConfirm" && stage === 1) {
          if (Date.now() - armedAt < 500) return;
          applyRestore();
        }
      });
      panel.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && pending) { ev.preventDefault(); closePanel(true); say("Restore cancelled. Nothing was changed."); }
      });
      var clrBtn = $("appClearData");
      if (clrBtn) clrBtn.addEventListener("click", function () {
        try { if (!Object.keys(snapshot()).filter(function (k) { return k !== "physiolab:schema"; }).length) closePanel(false); } catch (e) {}
      });
      try {
        var restored = sessionStorage.getItem("physiolab-restore-message");
        if (restored) {
          sessionStorage.removeItem("physiolab-restore-message");
          say(restored);
          var sec = backupBtn.closest("section");
          if (sec) setTimeout(function () { sec.scrollIntoView({ block: "start" }); }, 0);
        }
      } catch (e) {}
    })();
    var store = $("appStoreInfo");
    if (store && S) {
      var paintInfo = function () {
        var n = window.PhysioProgress ? window.PhysioProgress.attempts().length : 0;
        var days = S.activityDays ? S.activityDays() : {};
        var active = Object.keys(days).filter(function (k) { return Number(days[k]) > 0; }).length;
        var sv = saved().length, parts = [];
        if (active) parts.push(active + " active study day" + (active === 1 ? "" : "s"));
        if (n) parts.push(n + " Resus attempt" + (n === 1 ? "" : "s"));
        if (sv) parts.push(sv + " saved tool" + (sv === 1 ? "" : "s"));
        store.textContent = parts.length ? parts.join(", ") + " on this device." : "No study activity recorded on this device yet.";
      };
      paintInfo();
      S.subscribe("*", paintInfo);
    }
  }

  /* ---------- Resus Scenarios ---------- */
  var TINY = { "Circulation and defib": "Circ" };
  var SHORT = { "Monitoring": "Monitor", "Airway and breathing": "Airway", "Circulation and defib": "Circulation", "Drugs": "Drugs", "Checks": "Checks" };
  function buildResusDock() {
    var host = $("scnActions");
    var card = host && host.closest(".scn-actions-card");
    if (!card) return;
    card.classList.add("pl-dock");
    card.id = card.id || "plActionsDock";

    var tabs = document.createElement("div");
    tabs.className = "pl-act-tabs";
    tabs.id = "plActTabs";
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "More actions");
    card.appendChild(tabs);

    var close = document.createElement("button");
    close.type = "button";
    close.className = "pl-sheet-close";
    close.innerHTML = '<span aria-hidden="true">&times;</span><span class="pl-sheet-close-label">Close</span>';
    close.setAttribute("aria-label", "Close actions");
    var head = card.querySelector(".scn-actions-head");
    if (head) head.appendChild(close);

    var backdrop = document.createElement("div");
    backdrop.className = "pl-sheet-backdrop";
    backdrop.hidden = true;
    card.parentNode.insertBefore(backdrop, card);

    var active = "", lastChip = null;
    function groups() { return Array.prototype.slice.call(host.querySelectorAll(".act-group")); }
    function nameOf(g) { var h = g.querySelector(".scen-group-label"); return h ? h.textContent.trim() : ""; }
    function mark() { groups().forEach(function (g) { g.classList.toggle("pl-on", !!active && nameOf(g) === active); }); }
    function paintTabs() {
      var names = groups().map(nameOf).filter(Boolean);
      var sig = names.join("|");
      if (tabs.getAttribute("data-sig") !== sig) {
        tabs.setAttribute("data-sig", sig);
        tabs.innerHTML = names.map(function (n) {
          var one = (groups().filter(function (x) { return nameOf(x) === n; })[0] || host).querySelectorAll(".act-btn").length === 1;
          return '<button type="button" class="pl-act-tab" data-group="' + esc(n) + '"' + (one ? ' aria-haspopup="dialog"' : ' aria-expanded="false"') + ' aria-label="' + esc(n) + (one ? "" : " actions") + '">' + (TINY[n] ? '<span class="pl-chip-long">' + esc(SHORT[n] || n) + '</span><span class="pl-chip-short" aria-hidden="true">' + esc(TINY[n]) + "</span>" : esc(SHORT[n] || n)) + "</button>";
        }).join("");
      }
      Array.prototype.forEach.call(tabs.querySelectorAll(".pl-act-tab"), function (b) {
        var on = b.getAttribute("data-group") === active;
        if (b.hasAttribute("aria-expanded")) b.setAttribute("aria-expanded", on ? "true" : "false");
        b.classList.toggle("is-on", on);
      });
    }
    function open(name, chip) {
      active = name; lastChip = chip || lastChip;
      card.classList.add("pl-sheet-open");
      document.body.classList.add("pl-sheet-is-open");
      backdrop.hidden = false;
      mark(); paintTabs();
      var label = card.querySelector(".explain-title");
      if (label) label.textContent = name;
      var first = host.querySelector(".act-group.pl-on .act-btn:not(:disabled)") || host.querySelector(".act-group.pl-on .act-btn");
      if (first) first.focus({ preventScroll: true });
    }
    function shut(returnFocus) {
      if (!active) return;
      active = "";
      card.classList.remove("pl-sheet-open");
      document.body.classList.remove("pl-sheet-is-open");
      backdrop.hidden = true;
      var label = card.querySelector(".explain-title");
      if (label) label.textContent = "What do you do next?";
      mark(); paintTabs();
      if (returnFocus && lastChip && document.body.contains(lastChip)) lastChip.focus({ preventScroll: true });
    }
    function setDockExpanded(expanded) {
      card.classList.toggle("pl-dock-expanded", !!expanded);
      var b = card.querySelector(".pl-dock-more");
      if (b) b.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
    host.addEventListener("click", function (e) {
      var b = e.target.closest(".pl-dock-more");
      if (!b) return;
      var expanded = !card.classList.contains("pl-dock-expanded");
      if (!expanded) shut(false);
      setDockExpanded(expanded);
      measure();
    });
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest(".pl-act-tab");
      if (!b) return;
      var name = b.getAttribute("data-group");
      if (active === name) { shut(true); return; }
      var g = groups().filter(function (x) { return nameOf(x) === name; })[0];
      var btns = g ? g.querySelectorAll(".act-btn") : [];
      if (btns.length === 1) { shut(false); btns[0].click(); return; }
      open(name, b);
    });
    close.addEventListener("click", function () { shut(true); });
    backdrop.addEventListener("click", function () { shut(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && active && !document.body.classList.contains("scn-popup-open")) shut(true);
    });
    host.addEventListener("click", function (e) {
      var b = e.target.closest(".act-group .act-btn");
      if (b && active && isPhone()) setTimeout(function () { shut(false); }, 0);
    });
    new MutationObserver(function () { mark(); paintTabs(); }).observe(host, { childList: true });
    paintTabs();

    function measure() {
      var h = isPhone() && document.body.classList.contains("scn-case-running") && !card.classList.contains("pl-sheet-open") ? card.getBoundingClientRect().height : null;
      if (h) document.documentElement.style.setProperty("--pl-dock-h", Math.ceil(h) + "px");
    }
    if (window.ResizeObserver) new ResizeObserver(measure).observe(card);
    var wasRunning = document.body.classList.contains("scn-case-running");
    new MutationObserver(function () {
      var running = document.body.classList.contains("scn-case-running");
      if (!running) { shut(false); setDockExpanded(false); }
      if (running && !wasRunning && isPhone()) {
        var t = document.querySelector(".scn-card-main");
        if (t) requestAnimationFrame(function () { t.scrollIntoView({ block: "start", behavior: "auto" }); });
      }
      wasRunning = running;
      measure();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    if (phoneMq && phoneMq.addEventListener) phoneMq.addEventListener("change", function () { if (!isPhone()) shut(false); measure(); });
    measure();
  }

  /* Case menu: on phones Show solution, Restart, End scenario and All
     scenarios move into a bottom sheet opened by one "Case" button, so the
     monitor gets the room. The buttons themselves are moved, not copied, so
     every existing handler keeps working; on wide screens they stay inline. */
  function buildCaseMenu() {
    var tools = document.querySelector("#scnStage .strip-tools");
    var headEl = tools && tools.parentNode;
    if (!tools) return;
    var home = document.createComment("strip-tools home");
    headEl.insertBefore(home, tools);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ds-btn app-case-btn";
    btn.id = "appCaseBtn";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "appCaseSheet");
    btn.innerHTML = svg("menu", 20) + '<span>Case</span><span class="ds-tag ds-tag--blue app-case-sol" hidden>' + svg("eye", 14) + "Solution on</span>";
    headEl.appendChild(btn);

    var backdrop = document.createElement("div");
    backdrop.className = "ds-sheet-backdrop app-case-backdrop";
    backdrop.hidden = true;
    var sheet = document.createElement("div");
    sheet.className = "ds-sheet app-case-sheet";
    sheet.id = "appCaseSheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "appCaseSheetTitle");
    sheet.hidden = true;
    sheet.innerHTML = '<div class="ds-sheet-grip" aria-hidden="true"></div><div class="ds-sheet-head"><h2 class="ds-sheet-title" id="appCaseSheetTitle">Case</h2>' +
      '<button type="button" class="ds-btn ds-btn--quiet app-case-close" aria-label="Close case menu">' + svg("cross", 20) + "<span>Close</span></button></div>" +
      '<div class="app-case-slot"></div><div class="app-case-mon"></div><a class="ds-btn app-case-history" href="progress#history">' + svg("chart", 20) + "<span>Your results and history</span></a>";
    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);
    var slot = sheet.querySelector(".app-case-slot");
    sheet.querySelector(".app-case-mon").appendChild(buildMonitorStyleSeg("appMonStyleCase", false));
    var bar = document.querySelector("#scnDefib .defib-mon-bar");
    if (bar && !bar.querySelector(".app-mon-style")) bar.appendChild(buildMonitorStyleSeg("appMonStyleBar", true));

    function paintSol() {
      var h = $("scnHints");
      var on = h && h.getAttribute("aria-checked") === "true";
      btn.querySelector(".app-case-sol").hidden = !on;
    }
    var hb = $("scnHints");
    if (hb) new MutationObserver(paintSol).observe(hb, { attributes: true, attributeFilter: ["aria-checked"] });
    paintSol();

    function openSheet() {
      slot.appendChild(tools);
      sheet.hidden = false; backdrop.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      document.body.classList.add("app-case-open");
      var f = tools.querySelector("button");
      if (f) f.focus({ preventScroll: true });
    }
    function closeSheet(focusBack) {
      if (sheet.hidden) return;
      headEl.insertBefore(tools, home.nextSibling);
      sheet.hidden = true; backdrop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("app-case-open");
      if (focusBack && document.body.classList.contains("scn-case-running")) btn.focus({ preventScroll: true });
    }
    btn.addEventListener("click", openSheet);
    backdrop.addEventListener("click", function () { closeSheet(true); });
    sheet.querySelector(".app-case-close").addEventListener("click", function () { closeSheet(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sheet.hidden) { e.preventDefault(); closeSheet(true); }
      if (e.key === "Tab" && !sheet.hidden) {
        var f = Array.prototype.slice.call(sheet.querySelectorAll("button, a[href], input:not([type=hidden])")).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    /* Restart, End and All scenarios close the menu; Show solution keeps it open so the new state shows */
    tools.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b && b.id !== "scnHints" && !sheet.hidden) setTimeout(function () { closeSheet(false); }, 0);
    });
    if (phoneMq && phoneMq.addEventListener) phoneMq.addEventListener("change", function () { if (!isPhone()) closeSheet(false); });
    new MutationObserver(function () { if (!document.body.classList.contains("scn-case-running")) closeSheet(false); })
      .observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  function resusDeepLink() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h) return;
    var m = /^case=([\w-]+)$/.exec(h);
    var tries = 0;
    (function go() {
      var target = m ? document.querySelector('#scnGrid .scn-card[data-id="' + m[1] + '"]') : h === "random" ? $("scnRandom") : h === "challenge" ? $("scnChallenge") : null;
      if (!target) { if (++tries < 40 && (m || h === "random" || h === "challenge")) setTimeout(go, 50); return; }
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      target.click();
    })();
  }

  function resusResults() {
    /* A link to your results above the case list */
    var title = $("scnChooserTitle");
    if (title && !$("appResultsLink")) {
      var a = document.createElement("a");
      a.className = "ds-link app-results-link";
      a.id = "appResultsLink";
      a.href = "progress#history";
      a.innerHTML = svg("chart", 18) + "<span>&nbsp;Your results and history</span>";
      title.parentNode.insertBefore(a, title.nextSibling);
    }
    var deb = $("scnDebrief"), saved = false;
    function addNote() {
      if (!saved || !deb || deb.querySelector(".app-saved-note") || !deb.childNodes.length) return;
      var note = document.createElement("p");
      note.className = "app-saved-note";
      note.innerHTML = svg("check", 16) + ' Saved to your progress on this device. <a href="progress#history">See your history</a>';
      deb.appendChild(note);
    }
    window.addEventListener("physio:resus-result", function (e) {
      var rec = window.PhysioProgress ? window.PhysioProgress.record(e.detail || {}) : null;
      saved = !!rec;
      /* the debrief HTML is written just after the event */
      setTimeout(addNote, 0);
    });
    /* keep the note when the debrief is drawn again; forget it when a new case starts */
    if (deb) new MutationObserver(addNote).observe(deb, { childList: true });
    var wasRunning = document.body.classList.contains("scn-case-running");
    new MutationObserver(function () {
      var running = document.body.classList.contains("scn-case-running");
      if (running && !wasRunning) saved = false;
      wasRunning = running;
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- Boot ---------- */

  /* On phones, start with About these cases closed so the list comes first.
     Desktop keeps it open (the summary is hidden) so the 1024x553 first-screen test still fits. */
  function buildResusAbout() {
    var about = $("scnAbout");
    if (!about) return;
    function sync() {
      if (isPhone()) about.open = false;
      else about.open = true;
    }
    sync();
    if (phoneMq && phoneMq.addEventListener) phoneMq.addEventListener("change", sync);
    /* Desktop: do not collapse the about block, it is the page intro. */
    about.addEventListener("toggle", function () {
      if (!isPhone() && !about.open) about.open = true;
    });
  }

  /* CAP, PV and Murmurs on phones: keep the graph full width and move the
     scenario / try-this panels into a Controls bottom sheet. The nodes are
     moved, not copied, so every existing handler keeps working. */
  function buildToolControlsSheet() {
    var controls = document.querySelector(".tool-controls");
    if (!controls || $("scnStage")) return;
    var home = document.createComment("tool-controls home");
    if (controls.parentNode) controls.parentNode.insertBefore(home, controls);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ds-btn ds-btn--primary app-ctrl-btn";
    btn.id = "appCtrlBtn";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "appCtrlSheet");
    btn.innerHTML = svg("menu", 20) + "<span>Controls</span>";
    if (home.parentNode) home.parentNode.insertBefore(btn, home);

    var backdrop = document.createElement("div");
    backdrop.className = "ds-sheet-backdrop app-ctrl-backdrop";
    backdrop.hidden = true;
    var sheet = document.createElement("div");
    sheet.className = "ds-sheet app-ctrl-sheet";
    sheet.id = "appCtrlSheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "appCtrlSheetTitle");
    sheet.hidden = true;
    sheet.innerHTML = '<div class="ds-sheet-grip" aria-hidden="true"></div><div class="ds-sheet-head"><h2 class="ds-sheet-title" id="appCtrlSheetTitle">Controls</h2>' +
      '<button type="button" class="ds-btn ds-btn--quiet app-ctrl-close" aria-label="Close controls">' + svg("cross", 20) + "<span>Close</span></button></div>" +
      '<div class="app-ctrl-slot"></div>';
    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);
    var slot = sheet.querySelector(".app-ctrl-slot");

    function openSheet() {
      slot.appendChild(controls);
      sheet.hidden = false; backdrop.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      document.body.classList.add("app-ctrl-open");
      var f = controls.querySelector("button, select, input, [tabindex]");
      if (f) f.focus({ preventScroll: true });
    }
    function closeSheet(focusBack) {
      if (sheet.hidden) return;
      if (home.parentNode) home.parentNode.insertBefore(controls, home.nextSibling);
      sheet.hidden = true; backdrop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("app-ctrl-open");
      if (focusBack) btn.focus({ preventScroll: true });
    }
    btn.addEventListener("click", function () { if (sheet.hidden) openSheet(); else closeSheet(false); });
    backdrop.addEventListener("click", function () { closeSheet(true); });
    sheet.querySelector(".app-ctrl-close").addEventListener("click", function () { closeSheet(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sheet.hidden) { e.preventDefault(); closeSheet(true); }
    });
    if (phoneMq && phoneMq.addEventListener) phoneMq.addEventListener("change", function () { if (!isPhone()) closeSheet(false); });
  }

  /* ---------- Site-wide Progress overview & weak areas ---------- */
  var A2E_CATALOG = [
    { id: "urosepsis", title: "Red-Flag Sepsis (Urosepsis)" },
    { id: "acute-asthma", title: "Acute Life-Threatening Asthma" },
    { id: "copd-scale2", title: "Hypercapnic COPD Exacerbation (Scale 2)" },
    { id: "anaphylaxis", title: "Anaphylaxis (Post-IV Antibiotic)" },
    { id: "dka", title: "Diabetic Ketoacidosis (DKA)" },
    { id: "pulmonary-oedema", title: "Acute Cardiogenic Pulmonary Oedema" },
    { id: "ugib-shock", title: "Acute Upper GI Bleed (Hypovolaemic Shock)" },
    { id: "opioid-toxicity", title: "Acute Opioid Toxicity (Reduced GCS)" },
    { id: "hyperkalaemia-ecg", title: "Severe Hyperkalaemia with ECG Changes" },
    { id: "tension-pneumothorax", title: "Tension Pneumothorax (Obstructive Shock)" },
    { id: "status-epilepticus", title: "Convulsive Status Epilepticus" },
    { id: "postop-laryngospasm", title: "Post-Operative Laryngospasm in Recovery" },
    { id: "aki-hyperkalaemia", title: "Acute Kidney Injury with Hyperkalaemia" }
  ];
  var OSCE_CATALOG = [
    { id: "chest-pain-acs", title: "Acute Chest Pain (ACS / NSTEMI)" },
    { id: "asthma-review", title: "Shortness of Breath and Wheeze (Asthma)" },
    { id: "thunderclap-headache", title: "Acute Severe Headache (SAH Red Flags)" },
    { id: "preop-assessment", title: "Pre-Operative Anaesthetic Assessment" },
    { id: "palpitations-thyroid", title: "Palpitations and Weight Loss (Thyrotoxicosis)" },
    { id: "spinal-consent-cs", title: "Spinal Anaesthesia Consent (Elective C-Section)" },
    { id: "delirium-collateral", title: "Delirium Collateral History" },
    { id: "heart-failure-spikes", title: "Breaking Bad News (Heart Failure, SPIKES)" },
    { id: "postop-dvt-pe", title: "Post-Op DVT and Pulmonary Embolism" },
    { id: "ectopic-pregnancy", title: "Acute Abdominal Pain (Ectopic Red Flag)" },
    { id: "difficult-airway-preop", title: "Difficult Airway and GA Pre-Op Plan" },
    { id: "cauda-equina", title: "Acute Back Pain and Cauda Equina Red Flags" },
    { id: "paeds-fever-rash", title: "Paediatric Fever and Non-Blanching Rash" },
    { id: "respect-dnacpr", title: "ReSPECT and DNACPR Discussion" },
    { id: "duty-of-candour", title: "Medication Error and Duty of Candour" }
  ];
  var STUDY_QUIZ_SLUGS = [
    "ECG_Basics", "ECG_Conduction", "Cardiac_Action_Potential", "PV_Loop",
    "Cardiac_Murmurs", "Arterial_Waveform", "HF_Notes", "MI_Timeline",
    "ABG_Acid_Base", "Spirometry", "VQ_Oxygen_Delivery",
    "Lung_Mechanics", "Control_Of_Breathing",
    "Inhalational_MAC", "IV_Kinetics_CSHT", "Neuromuscular_Blockade",
    "Airway_Ventilation", "Local_Anaesthetics", "Capnography_Monitoring",
    "Nephron_Transport",
    "Glomerular_Filtration"
  ];

  function readJsonLS(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function readStudyQuizSummary() {
    var records = {};
    var i, k, parsed, slug, bestPct;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (!k) continue;
        if (k === "physiolab:v1:study.quizzes" || k === "physiolab_quiz_progress_v1" || k === "physiolab:v1:quiz.results") {
          parsed = readJsonLS(k, null);
          if (parsed && typeof parsed === "object") {
            Object.keys(parsed).forEach(function (id) {
              var entry = parsed[id];
              if (!entry || typeof entry !== "object") return;
              var p = typeof entry.bestPct === "number" ? entry.bestPct : (typeof entry.pct === "number" ? entry.pct : (entry.total ? Math.round((entry.best || entry.score || 0) / entry.total * 100) : null));
              if (p != null) records[id] = { pct: p, title: entry.title || (PAGES[id] ? PAGES[id].title : id), href: PAGES[id] ? id : "learn" };
            });
          }
        } else if (k.indexOf("physiolab:v1:quiz.") === 0 || k.indexOf("physiolab_quiz_") === 0) {
          slug = k.replace("physiolab:v1:quiz.", "").replace("physiolab_quiz_", "");
          parsed = readJsonLS(k, null);
          if (parsed && typeof parsed === "object") {
            bestPct = typeof parsed.bestPct === "number" ? parsed.bestPct : (typeof parsed.pct === "number" ? parsed.pct : (parsed.total ? Math.round((parsed.best || parsed.score || 0) / parsed.total * 100) : null));
            if (bestPct != null) records[slug] = { pct: bestPct, title: parsed.title || (PAGES[slug] ? PAGES[slug].title : slug), href: PAGES[slug] ? slug : "learn" };
          }
        }
      }
    } catch (e) {}
    var keys = Object.keys(records);
    var sum = 0, weakest = null;
    keys.forEach(function (id) {
      var r = records[id];
      sum += r.pct;
      if (!weakest || r.pct < weakest.pct) weakest = { id: id, pct: r.pct, title: r.title, href: r.href };
    });
    return {
      completed: keys.length,
      total: STUDY_QUIZ_SLUGS.length,
      avgPct: keys.length ? Math.round(sum / keys.length) : null,
      weakest: weakest,
      records: records
    };
  }

  function renderSiteOverview(oHost, nHost, nSec, resusStats, resusBests, resusList) {
    if (!oHost && !nHost) return;

    var resusTotal = cases().length || 28;
    var resusDone = resusStats.completed || 0;
    var resusPct = Math.round(resusDone / resusTotal * 100);
    var nextResus = null, weakResus = null;
    cases().forEach(function (c) {
      var b = resusBests[c.id];
      var done = resusList.some(function (r) { return r.id === c.id && r.completed; });
      if (!done && !nextResus) nextResus = c;
      if (b && b.pct < 75 && (!weakResus || b.pct < weakResus.pct)) weakResus = { c: c, pct: b.pct };
    });

    var a2eMap = readJsonLS("physiolab:v2:a2e.completed", {});
    var a2eDone = 0, a2eSum = 0, nextA2e = null, weakA2e = null;
    A2E_CATALOG.forEach(function (item) {
      var rec = a2eMap && a2eMap[item.id];
      if (rec) {
        a2eDone++;
        var p = typeof rec.pct === "number" ? rec.pct : 0;
        a2eSum += p;
        if (p < 75 && (!weakA2e || p < weakA2e.pct)) weakA2e = { item: item, pct: p };
      } else if (!nextA2e) {
        nextA2e = item;
      }
    });
    var a2eTotal = A2E_CATALOG.length;
    var a2ePct = Math.round(a2eDone / a2eTotal * 100);
    var a2eAvg = a2eDone ? Math.round(a2eSum / a2eDone) : null;

    var osceMap = readJsonLS("physiolab_osce_progress_v1", {});
    var osceDone = 0, osceSum = 0, nextOsce = null, weakOsce = null;
    OSCE_CATALOG.forEach(function (item) {
      var rec = osceMap && osceMap[item.id];
      if (rec) {
        osceDone++;
        var p = typeof rec.bestPct === "number" ? rec.bestPct : 0;
        osceSum += p;
        if (p < 75 && (!weakOsce || p < weakOsce.pct)) weakOsce = { item: item, pct: p };
      } else if (!nextOsce) {
        nextOsce = item;
      }
    });
    var osceTotal = OSCE_CATALOG.length;
    var oscePct = Math.round(osceDone / osceTotal * 100);
    var osceAvg = osceDone ? Math.round(osceSum / osceDone) : null;

    var quiz = readStudyQuizSummary();
    var quizPct = Math.round(quiz.completed / quiz.total * 100);
    var nextStudySlug = STUDY_QUIZ_SLUGS.find(function (s) { return !quiz.records[s]; }) || "ECG_Basics";

    if (oHost) {
      oHost.innerHTML =
        '<div class="prog-overview">' +
          '<article class="prog-card prog-card--quiz">' +
            '<div class="prog-card__head"><span class="prog-card__title-wrap">' + svg("learn", 20) + 'Study quizzes</span><span class="prog-card__count">' + quiz.completed + ' / ' + quiz.total + '</span></div>' +
            '<div class="prog-card__meter" role="progressbar" aria-label="Study quizzes completed" aria-valuemin="0" aria-valuemax="' + quiz.total + '" aria-valuenow="' + quiz.completed + '"><span style="width:' + quizPct + '%"></span></div>' +
            '<p class="prog-card__sub">' + (quiz.completed ? ('Average best score ' + quiz.avgPct + '% across completed topic quizzes.') : 'Test yourself inside any Learn physiology tool to track best scores here.') + '</p>' +
            '<div class="prog-card__foot"><a class="prog-cta" href="' + esc(nextStudySlug) + '">' + (quiz.completed ? 'Continue study' : 'Try a study quiz') + ' ' + svg("arrow", 16) + '</a></div>' +
          '</article>' +
          '<article class="prog-card prog-card--a2e">' +
            '<div class="prog-card__head"><span class="prog-card__title-wrap">' + svg("target", 20) + 'A to E Scenarios</span><span class="prog-card__count">' + a2eDone + ' / ' + a2eTotal + '</span></div>' +
            '<div class="prog-card__meter" role="progressbar" aria-label="A to E Scenarios completed" aria-valuemin="0" aria-valuemax="' + a2eTotal + '" aria-valuenow="' + a2eDone + '"><span style="width:' + a2ePct + '%"></span></div>' +
            '<p class="prog-card__sub">' + (a2eDone ? ('Average best score ' + a2eAvg + '%. ' + (nextA2e ? ('Next: ' + esc(nextA2e.title) + '.') : 'All ' + a2eTotal + ' acute cases completed.')) : a2eTotal + ' structured ABCDE ward-cover cases with NEWS2 and SBAR debriefs.') + '</p>' +
            '<div class="prog-card__foot"><a class="prog-cta" href="' + (nextA2e ? ('A_to_E_Scenarios#case=' + encodeURIComponent(nextA2e.id)) : 'A_to_E_Scenarios') + '">' + (a2eDone ? 'Practise next' : 'Start A to E') + ' ' + svg("arrow", 16) + '</a></div>' +
          '</article>' +
          '<article class="prog-card prog-card--osce">' +
            '<div class="prog-card__head"><span class="prog-card__title-wrap">' + svg("mic", 20) + 'OSCE Stations</span><span class="prog-card__count">' + osceDone + ' / ' + osceTotal + '</span></div>' +
            '<div class="prog-card__meter" role="progressbar" aria-label="OSCE Stations completed" aria-valuemin="0" aria-valuemax="' + osceTotal + '" aria-valuenow="' + osceDone + '"><span style="width:' + oscePct + '%"></span></div>' +
            '<p class="prog-card__sub">' + (osceDone ? ('Average best score ' + osceAvg + '%. ' + (nextOsce ? ('Next: ' + esc(nextOsce.title) + '.') : 'All ' + osceTotal + ' stations completed.')) : osceTotal + ' voice-enabled patient stations with UK OSCE mark-scheme debriefs.') + '</p>' +
            '<div class="prog-card__foot"><a class="prog-cta" href="' + (nextOsce ? ('OSCE_Stations#station=' + encodeURIComponent(nextOsce.id)) : 'OSCE_Stations') + '">' + (osceDone ? 'Practise next' : 'Start an OSCE') + ' ' + svg("arrow", 16) + '</a></div>' +
          '</article>' +
          '<article class="prog-card prog-card--resus">' +
            '<div class="prog-card__head"><span class="prog-card__title-wrap">' + svg("resus", 20) + 'Resus Scenarios</span><span class="prog-card__count">' + resusDone + ' / ' + resusTotal + '</span></div>' +
            '<div class="prog-card__meter" role="progressbar" aria-label="Resus Scenarios completed" aria-valuemin="0" aria-valuemax="' + resusTotal + '" aria-valuenow="' + resusDone + '"><span style="width:' + resusPct + '%"></span></div>' +
            '<p class="prog-card__sub">' + (resusDone ? ('Tried ' + resusStats.tried + ' different case' + (resusStats.tried === 1 ? '' : 's') + '. ' + (nextResus ? ('Next uncompleted: ' + esc(nextResus.title) + '.') : 'All 28 cases completed.')) : '28 RCUK cardiac arrest and peri-arrest cases with live monitor and log.') + '</p>' +
            '<div class="prog-card__foot"><a class="prog-cta" href="' + (nextResus ? ('Resus_Scenarios#case=' + encodeURIComponent(nextResus.id)) : 'Resus_Scenarios') + '">' + (resusDone ? 'Practise next' : 'Start Resus') + ' ' + svg("arrow", 16) + '</a></div>' +
          '</article>' +
        '</div>';
    }

    renderRecommended({
      nextA2e: nextA2e, a2eDone: a2eDone, a2eTotal: a2eTotal,
      nextOsce: nextOsce, osceDone: osceDone, osceTotal: osceTotal,
      quiz: quiz, nextStudySlug: STUDY_QUIZ_SLUGS.find(function (s) { return !quiz.records[s]; }) || null
    });

    if (nHost) {
      var suggestions = [];
      if (weakResus) suggestions.push({ kind: "weak", label: "Review weak area", title: "Resus: " + weakResus.c.title, sub: "Best score " + weakResus.pct + "% (retry to improve)", href: "Resus_Scenarios#case=" + encodeURIComponent(weakResus.c.id), icon: "resus" });
      if (weakA2e) suggestions.push({ kind: "weak", label: "Review weak area", title: "A to E: " + weakA2e.item.title, sub: "Last score " + weakA2e.pct + "% (revisit ABCDE steps)", href: "A_to_E_Scenarios#case=" + encodeURIComponent(weakA2e.item.id), icon: "target" });
      if (weakOsce) suggestions.push({ kind: "weak", label: "Review weak area", title: "OSCE: " + weakOsce.item.title, sub: "Best mark " + weakOsce.pct + "% (revisit mark scheme)", href: "OSCE_Stations#station=" + encodeURIComponent(weakOsce.item.id), icon: "mic" });
      if (quiz.weakest && quiz.weakest.pct < 75) suggestions.push({ kind: "weak", label: "Review weak area", title: "Quiz: " + quiz.weakest.title, sub: "Best score " + quiz.weakest.pct + "%", href: quiz.weakest.href, icon: "learn" });
      if (nextA2e && suggestions.length < 4) suggestions.push({ kind: "next", label: "Up next", title: "A to E: " + nextA2e.title, sub: "Not completed yet (" + a2eTotal + " cases total)", href: "A_to_E_Scenarios#case=" + encodeURIComponent(nextA2e.id), icon: "target" });
      if (nextOsce && suggestions.length < 4) suggestions.push({ kind: "next", label: "Up next", title: "OSCE: " + nextOsce.title, sub: "Not completed yet (" + osceTotal + " stations total)", href: "OSCE_Stations#station=" + encodeURIComponent(nextOsce.id), icon: "mic" });
      if (nextResus && suggestions.length < 4) suggestions.push({ kind: "next", label: "Up next", title: "Resus: " + nextResus.title, sub: "Not completed yet (28 cases total)", href: "Resus_Scenarios#case=" + encodeURIComponent(nextResus.id), icon: "resus" });
      if (suggestions.length < 4 && PAGES[nextStudySlug]) suggestions.push({ kind: "next", label: "Up next", title: "Study: " + PAGES[nextStudySlug].title, sub: PAGES[nextStudySlug].desc, href: nextStudySlug, icon: PAGES[nextStudySlug].icon || "learn" });

      if (nSec) nSec.hidden = !suggestions.length;
      nHost.innerHTML = '<ul class="ds-list prog-next-list" role="list">' + suggestions.slice(0, 4).map(function (s) {
        return '<li><a class="ds-row" href="' + esc(s.href) + '">' +
          '<span class="ds-row__icon" aria-hidden="true">' + svg(s.icon, 20) + '</span>' +
          '<span class="ds-row__body"><span class="ds-row__title">' + esc(s.title) + '</span>' +
          '<span class="ds-row__sub">' + esc(s.sub) + '</span></span>' +
          '<span class="ds-row__end"><span class="prog-tag prog-tag--' + s.kind + '">' + esc(s.label) + '</span>' + svg("arrow", 18) + '</span>' +
        '</a></li>';
      }).join("") + '</ul>';
    }
  }

  /* ---------- Next recommended practice (Progress) ---------- */
  function renderRecommended(d) {
    var host = $("appProgRecommend");
    if (!host) return;
    var rec = null;
    if (d.nextA2e) {
      rec = { kind: "A to E case", title: d.nextA2e.title, href: "A_to_E_Scenarios#case=" + encodeURIComponent(d.nextA2e.id),
        why: d.a2eDone ? ("You have completed " + d.a2eDone + " of " + d.a2eTotal + " A to E cases. This is the next one you have not finished.") : ("Start with the first of the " + d.a2eTotal + " A to E cases."), cta: d.a2eDone ? "Open this case" : "Start this case", icon: "target" };
    } else if (d.nextOsce) {
      rec = { kind: "OSCE station", title: d.nextOsce.title, href: "OSCE_Stations#station=" + encodeURIComponent(d.nextOsce.id),
        why: "All " + d.a2eTotal + " A to E cases are done. " + (d.osceDone ? ("You have completed " + d.osceDone + " of " + d.osceTotal + " OSCE stations, so try the next one.") : ("Next, try the first of the " + d.osceTotal + " OSCE stations.")), cta: "Open this station", icon: "mic" };
    } else if (d.nextStudySlug && PAGES[d.nextStudySlug]) {
      rec = { kind: "Study tool", title: PAGES[d.nextStudySlug].title, href: d.nextStudySlug,
        why: "All A to E cases and OSCE stations are done. This study tool has no saved quiz score yet.", cta: "Open this tool", icon: PAGES[d.nextStudySlug].icon || "learn" };
    }
    if (!rec) {
      host.innerHTML = '<div class="prog-rec prog-rec--done"><p class="prog-rec__kind">All caught up</p>' +
        '<p class="prog-rec__title">Every A to E case, OSCE station and tracked study quiz is done.</p>' +
        '<p class="prog-card__sub">Revisit a weaker topic from Suggested next steps, or pick a Resus case below.</p>' +
        '<div class="prog-card__foot"><a class="prog-cta" id="appProgRecLink" href="practise">Go to Practise ' + svg("arrow", 16) + '</a></div></div>';
      return;
    }
    host.innerHTML = '<div class="prog-rec">' +
      '<p class="prog-rec__kind">' + svg(rec.icon, 16) + '<span>' + esc(rec.kind) + '</span></p>' +
      '<p class="prog-rec__title">' + esc(rec.title) + '</p>' +
      '<p class="prog-card__sub">' + esc(rec.why) + '</p>' +
      '<div class="prog-card__foot"><a class="prog-cta prog-cta--primary" id="appProgRecLink" href="' + esc(rec.href) + '">' + esc(rec.cta) + ' ' + svg("arrow", 16) + '</a></div>' +
      '</div>';
  }

  /* ---------- Two-step Reset progress (Progress) ---------- */
  var PROGRESS_KEYS = ["physiolab:v2:a2e.completed", "physiolab_osce_progress_v1", "physiolab:v1:resus.attempts", "physioResusChallengeBest",
    "physiolab:v1:study.quizzes", "physiolab_quiz_progress_v1", "physiolab:v1:quiz.results", "physiolab:v1:activity.days", "physiolab:v1:study.review"];
  function clearAllProgress() {
    if (window.PhysioProgress && window.PhysioProgress.clear) window.PhysioProgress.clear();
    var keys = [], i, k;
    try { for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k) keys.push(k); } } catch (e) {}
    keys.forEach(function (key) {
      if (PROGRESS_KEYS.indexOf(key) !== -1 || key.indexOf("physiolab:v1:quiz.") === 0 || key.indexOf("physiolab_quiz_") === 0) {
        try { localStorage.removeItem(key); } catch (e) {}
      }
    });
  }
  function bindProgressReset(repaint) {
    var btn = $("appResetProgress"), cancel = $("appResetCancel"), msg = $("appResetMsg");
    if (!btn || !cancel) return;
    var armed = false;
    function setMsg(t) { if (msg) { msg.hidden = !t; msg.textContent = t || ""; } }
    function idle() {
      armed = false;
      btn.textContent = "Reset progress";
      btn.removeAttribute("data-armed");
      cancel.hidden = true;
    }
    btn.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        btn.textContent = "Confirm reset all progress";
        btn.setAttribute("data-armed", "true");
        cancel.hidden = false;
        setMsg("This clears Study quiz, A to E, OSCE and Resus progress on this device. Saved tools and settings are kept.");
        try { cancel.focus({ preventScroll: true }); } catch (e) { cancel.focus(); }
        return;
      }
      clearAllProgress();
      idle();
      if (repaint) repaint();
      window.dispatchEvent(new Event("pageshow"));
      setMsg("Progress reset. Saved tools and settings were kept.");
      try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); }
    });
    cancel.addEventListener("click", function () {
      idle();
      setMsg("Reset cancelled. Your progress is unchanged.");
      try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); }
    });
    document.addEventListener("keydown", function (e) {
      if (armed && e.key === "Escape") { idle(); setMsg("Reset cancelled. Your progress is unchanged."); btn.focus(); }
    });
  }

  /* ---------- Site-Wide Quick Clinical Search & Jump ---------- */
  var SEARCH_INDEX = [
    /* Learn hubs */
    { title: "Cardiac Hub", sub: "10 interactive ECG, loop and cardiac physiology tools", href: "cardiac", cat: "Learn", badge: "Learn", kw: "cardiac heart ecg hub physiology" },
    { title: "Respiratory Hub", sub: "5 interactive tools: ABG, spirometry, V/Q, lung mechanics and breathing drive", href: "respiratory", cat: "Learn", badge: "Learn", kw: "respiratory lungs ventilation gas exchange compliance west zones chemoreceptor hub" },
    { title: "Anaesthetics Hub", sub: "6 interactive tools: MAC, IV kinetics, NMB, airway, local anaesthetics and capnography", href: "anaesthetics", cat: "Learn", badge: "Learn", kw: "anaesthetics anaesthesia pharmacology volatile tiva tof airway local anaesthetics last capnography hub" },
    { title: "Renal Hub", sub: "Interactive renal physiology: nephron transporters, cell diagrams and diuretics", href: "renal", cat: "Learn", badge: "Learn", kw: "renal kidney nephron diuretics transporters hub physiology" },

    /* Learn interactive tools */
    { title: "ECG Basics", sub: "Waves, intervals, QTc and rate on standard 25 mm/s paper", href: "ECG_Basics", cat: "Learn", badge: "Learn", kw: "ecg waves intervals pr qrs qt qtc bazett rate paper axis st segment" },
    { title: "ECG Conduction", sub: "How the heart's wiring draws each wave in Lead II", href: "ECG_Conduction", cat: "Learn", badge: "Learn", kw: "conduction sa node av node his purkinje lbbb rbbb bundle branch block wiring" },
    { title: "ECG in 3D", sub: "A heart in 3D drawing all 12 leads and cardiac vectors", href: "ECG_3D", cat: "Learn", badge: "Learn", kw: "ecg 3d 12-lead vector dipole einthoven precordial v1 chest leads" },
    { title: "Cardiac Action Potential", sub: "Ionic foundations, phases, pacemaker and hyperkalaemia bands", href: "Cardiac_Action_Potential", cat: "Learn", badge: "Learn", kw: "action potential ionic sodium potassium calcium hyperkalaemia hypokalaemia ukka apd refractory" },
    { title: "Pressure-Volume Loop", sub: "Cardiac cycle, preload, afterload, contractility and Frank-Starling", href: "PV_Loop", cat: "Learn", badge: "Learn", kw: "pv loop pressure volume cardiac cycle preload afterload contractility frank-starling espvr edpvr stroke volume ejection fraction" },
    { title: "Cardiac Murmurs", sub: "Heart sounds, murmurs and haemodynamics with audio", href: "Cardiac_Murmurs", cat: "Learn", badge: "Learn", kw: "murmurs heart sounds s1 s2 s3 s4 aortic stenosis mitral regurgitation stenosis auscultation" },
    { title: "Arterial Pressure Waveform", sub: "Landmarks, dicrotic notch, SVR, PPV and damping", href: "Arterial_Waveform", cat: "Learn", badge: "Learn", kw: "arterial line waveform dicrotic notch svr ppv pulse pressure variation damping map compliance" },
    { title: "Heart Failure", sub: "Frank-Starling, HFrEF/HFpEF phenotypes and NICE NG106 pillars", href: "HF_Notes", cat: "Learn", badge: "Learn", kw: "heart failure hfref hfpef frank-starling nice ng106 sglt2 arni mra beta-blocker diuretic pcwp filling pressure" },
    { title: "MI Timeline", sub: "Histology, troponin biomarkers, Fifth UDMI and complications", href: "MI_Timeline", cat: "Learn", badge: "Learn", kw: "mi myocardial infarction stemi nstemi troponin histology coagulative necrosis dressler rupture complications" },
    { title: "ABG and Acid-Base", sub: "Davenport diagram, pH, PaCO2, HCO3-, anion gap and A-a gradient", href: "ABG_Acid_Base", cat: "Learn", badge: "Learn", kw: "abg acid-base davenport henderson-hasselbalch ph paco2 hco3 bicarbonate anion gap winter a-a gradient metabolic acidosis alkalosis" },
    { title: "Spirometry and Flow-Volume Loops", sub: "Obstructive, restrictive and upper airway flow-volume patterns", href: "Spirometry", cat: "Learn", badge: "Learn", kw: "spirometry flow-volume loop fev1 fvc ratio obstructive restrictive asthma copd upper airway pft" },
    { title: "V/Q and Oxygen Delivery", sub: "Oxyhaemoglobin dissociation curve, Bohr effect, CaO2, DO2 and shunt", href: "VQ_Oxygen_Delivery", cat: "Learn", badge: "Learn", kw: "vq oxygen delivery dissociation curve bohr haldane p50 cao2 do2 shunt dead space west zones hpv" },
    { title: "Lung Mechanics and West's Zones", sub: "Pressure-volume hysteresis, work of breathing, compliance and upright West's zones", href: "Lung_Mechanics", cat: "Learn", badge: "Learn", kw: "lung mechanics west's zones west zones compliance hysteresis pressure volume loop work of breathing emphysema fibrosis ards surfactant peep pap" },
    { title: "Control of Breathing and Drive", sub: "Hypercapnic CO2 and hypoxic O2 ventilatory drive curves, opioids, volatiles and COPD", href: "Control_Of_Breathing", cat: "Learn", badge: "Learn", kw: "control of breathing chemoreceptor hypercapnic hypoxic ventilatory drive co2 o2 opioids volatile propofol 0.1 mac copd metabolic acidosis" },
    { title: "Inhalational Uptake and MAC", sub: "FA/FI wash-in, blood-gas solubility, cardiac output and MAC", href: "Inhalational_MAC", cat: "Learn", badge: "Learn", kw: "inhalational mac fa fi wash-in solubility sevoflurane desflurane isoflurane nitrous oxide cardiac output volatile" },
    { title: "IV Kinetics and CSHT", sub: "Context-sensitive half-time, 3-compartment model and ke0", href: "IV_Kinetics_CSHT", cat: "Learn", badge: "Learn", kw: "iv kinetics csht context-sensitive half-time 3-compartment propofol remifentanil fentanyl tiva ke0 effect-site" },
    { title: "Neuromuscular Blockade and TOF", sub: "TOF ratio, PTC, receptor occupancy and sugammadex/neostigmine", href: "Neuromuscular_Blockade", cat: "Learn", badge: "Learn", kw: "neuromuscular blockade nmb tof train of four ptc rocuronium suxamethonium sugammadex neostigmine fade reversal" },
    { title: "Airway, Pre-Oxygenation and Ventilation", sub: "Safe apnoea time, THRIVE, VCV vs PCV waveforms and DAS Plan A to D", href: "Airway_Ventilation", cat: "Learn", badge: "Learn", kw: "airway pre-oxygenation preoxygenation ventilation safe apnoea thrive vcv pcv waveforms compliance resistance peep das 2015 2025 plan a b c d" },
    { title: "Local Anaesthetics, pKa and LAST", sub: "Henderson-Hasselbalch unionised curve, BNF max dose calculator and AoA Intralipid rescue", href: "Local_Anaesthetics", cat: "Learn", badge: "Learn", kw: "local anaesthetics pka last toxicity intralipid lipid rescue aoa 2023 henderson-hasselbalch unionised lidocaine bupivacaine levobupivacaine ropivacaine prilocaine max dose methaemoglobinaemia" },
    { title: "Nephron Transport and Diuretics", sub: "Segment transporters, cell diagrams, diuretic sites and compare mode", href: "Nephron_Transport", cat: "Learn", badge: "Learn", kw: "nephron renal kidney pct tal dct collecting duct nkcc2 ncc enac romk sglt2 nhe3 aqp2 pendrin furosemide bumetanide bendroflumethiazide indapamide amiloride spironolactone eplerenone acetazolamide mannitol dapagliflozin empagliflozin tolvaptan desmopressin diuretics" },
    { title: "Glomerular Filtration and Autoregulation", sub: "Starling forces, afferent and efferent tone, myogenic and TGF autoregulation, AKI scenarios", href: "Glomerular_Filtration", cat: "Learn", badge: "Learn", kw: "gfr glomerular filtration autoregulation starling forces oncotic hydrostatic bowman afferent efferent rpf rbf filtration fraction myogenic tgf tubuloglomerular feedback macula densa adenosine nsaid ace inhibitor arb triple whammy hypotension anaesthesia perioperative aki sglt2 obstruction" },
    { title: "Capnography and Monitoring", sub: "Live kPa capnograph across 9 presets, PaCO2-EtCO2 gradient and spot-the-trace quiz", href: "Capnography_Monitoring", cat: "Learn", badge: "Learn", kw: "capnography monitoring etco2 paco2 gradient kpa shark fin bronchospasm oesophageal intubation disconnection rebreathing curare cleft rosc malignant hyperthermia pe" },

    /* Practise modules */
    { title: "Resus Scenarios", sub: "28 RCUK cardiac arrest and peri-arrest cases with live monitor", href: "Resus_Scenarios", cat: "Resus", badge: "Resus", kw: "resus als cardiac arrest vf vt pea asystole rcuk defibrillation adrenaline amiodarone bradycardia tachycardia" },
    { title: "A to E Scenarios", sub: "12 structured ABCDE acute ward-cover cases with NEWS2 and SBAR", href: "A_to_E_Scenarios", cat: "A to E", badge: "A to E", kw: "a to e abcde news2 sbar acute ward cover deterioration escalation body map" },
    { title: "OSCE Stations", sub: "15 voice-enabled simulated patient stations with UK mark schemes", href: "OSCE_Stations", cat: "OSCE", badge: "OSCE", kw: "osce voice microphone speak patients history taking communication mark scheme" },
    { title: "ECG Rhythm Quiz", sub: "Name the rhythm on the strip with timed challenge mode", href: "ECG_Rhythm_Quiz", cat: "Resus", badge: "Practise", kw: "ecg rhythm quiz strip arrhythmia af flutter svt wpw heart block torsades vt vf" },

    /* All 12 A to E Scenarios */
    { title: "A to E: Red-Flag Sepsis (Urosepsis)", sub: "NEWS2 Scale 1, Sepsis Six, NICE NG51 / NG253", href: "A_to_E_Scenarios#case=urosepsis", cat: "A to E", badge: "A to E", kw: "urosepsis sepsis red flag news2 sepsis six nice ng51 ng253 lactate antibiotics fluids" },
    { title: "A to E: Acute Life-Threatening Asthma", sub: "Silent chest, salbutamol, ipratropium, IV magnesium, BTS/SIGN", href: "A_to_E_Scenarios#case=acute-asthma", cat: "A to E", badge: "A to E", kw: "asthma silent chest wheeze salbutamol ipratropium magnesium hydrocortisone bts sign" },
    { title: "A to E: Hypercapnic COPD Exacerbation (Scale 2)", sub: "NEWS2 Scale 2, 88-92% Venturi target, NIV, NICE NG115", href: "A_to_E_Scenarios#case=copd-scale2", cat: "A to E", badge: "A to E", kw: "copd scale 2 88 92 venturi type 2 respiratory failure niv bipap hypercapnia nice ng115" },
    { title: "A to E: Anaphylaxis (Post-IV Antibiotic)", sub: "IM adrenaline 500 micrograms, airway, RCUK anaphylaxis", href: "A_to_E_Scenarios#case=anaphylaxis", cat: "A to E", badge: "A to E", kw: "anaphylaxis im adrenaline 500 micrograms stridor urticaria wheeze rcuk allergy" },
    { title: "A to E: Diabetic Ketoacidosis (DKA)", sub: "Ketones, FRIII insulin, potassium replacement, JBDS-IP", href: "A_to_E_Scenarios#case=dka", cat: "A to E", badge: "A to E", kw: "dka diabetic ketoacidosis ketones friii insulin potassium jbds fluids acidosis" },
    { title: "A to E: Acute Cardiogenic Pulmonary Oedema", sub: "Sit upright, oxygen, furosemide, nitrates/CPAP, NICE CG187", href: "A_to_E_Scenarios#case=pulmonary-oedema", cat: "A to E", badge: "A to E", kw: "apo acute pulmonary oedema heart failure cpap furosemide gtn nitrates nice cg187" },
    { title: "A to E: Acute Upper GI Bleed (Hypovolaemic Shock)", sub: "Major haemorrhage, IV access, transfusion, NICE CG141 / BSG", href: "A_to_E_Scenarios#case=ugib-shock", cat: "A to E", badge: "A to E", kw: "ugib upper gi bleed haematemesis melaena hypovolaemic shock transfusion nice cg141 bsg" },
    { title: "A to E: Acute Opioid Toxicity (Reduced GCS)", sub: "Pinpoint pupils, respiratory depression, naloxone 400 micrograms", href: "A_to_E_Scenarios#case=opioid-toxicity", cat: "A to E", badge: "A to E", kw: "opioid toxicity overdose morphine pinpoint pupils respiratory depression naloxone 400 micrograms bnf toxbase gcs" },
    { title: "A to E: Severe Hyperkalaemia with ECG Changes", sub: "30 mL 10% calcium gluconate, insulin-glucose, salbutamol, UKKA 2023", href: "A_to_E_Scenarios#case=hyperkalaemia-ecg", cat: "A to E", badge: "A to E", kw: "hyperkalaemia potassium ecg peaked t waves calcium gluconate 30 ml insulin glucose salbutamol ukka 2023 mhra" },
    { title: "A to E: Tension Pneumothorax (Obstructive Shock)", sub: "Immediate needle decompression without delaying for CXR, chest drain, ATLS / BTS", href: "A_to_E_Scenarios#case=tension-pneumothorax", cat: "A to E", badge: "A to E", kw: "tension pneumothorax obstructive shock tracheal deviation needle decompression thoracostomy chest drain atls bts 2023" },
    { title: "A to E: Convulsive Status Epilepticus", sub: "Recovery position, BM check, IV lorazepam, IV levetiracetam, NICE NG217", href: "A_to_E_Scenarios#case=status-epilepticus", cat: "A to E", badge: "A to E", kw: "status epilepticus seizure fit lorazepam levetiracetam recovery position bm glucose nice ng217 mhra valproate" },
    { title: "A to E: Post-Operative Laryngospasm in Recovery", sub: "Senior anaesthetist call, 100% O2 CPAP, Larson's manoeuvre, propofol/suxamethonium, AoA QRH", href: "A_to_E_Scenarios#case=postop-laryngospasm", cat: "A to E", badge: "A to E", kw: "laryngospasm post-operative recovery airway obstruction cpap larson manoeuvre propofol suxamethonium aoa qrh nap4" },
    { title: "A to E: Acute Kidney Injury with Hyperkalaemia", sub: "IV calcium for ECG changes, insulin-glucose, salbutamol, stop nephrotoxins, fluids, UKKA 2023 / NICE NG148", href: "A_to_E_Scenarios#case=aki-hyperkalaemia", cat: "A to E", badge: "A to E", kw: "aki acute kidney injury hyperkalaemia potassium renal calcium insulin glucose salbutamol ramipril nsaid ibuprofen diuretic catheter ukka nice ng148" },

    /* All 15 OSCE Stations */
    { title: "OSCE: Acute Chest Pain (ACS / NSTEMI)", sub: "SOCRATES, cardiac red flags, troponin, NICE NG185", href: "OSCE_Stations#station=chest-pain-acs", cat: "OSCE", badge: "OSCE", kw: "chest pain acs nstemi socrates troponin nice ng185 angina" },
    { title: "OSCE: Shortness of Breath and Wheeze (Asthma)", sub: "Control review, inhaler technique, peak flow, BTS/SIGN / NG245", href: "OSCE_Stations#station=asthma-review", cat: "OSCE", badge: "OSCE", kw: "shortness of breath wheeze asthma inhaler technique peak flow feno nice ng245" },
    { title: "OSCE: Acute Severe Headache (Thunderclap / SAH)", sub: "Subarachnoid haemorrhage red flags, meningism, NICE NG228", href: "OSCE_Stations#station=thunderclap-headache", cat: "OSCE", badge: "OSCE", kw: "headache thunderclap sah subarachnoid haemorrhage meningism red flags nice ng228" },
    { title: "OSCE: Pre-Operative Anaesthetic Assessment", sub: "Laparoscopic cholecystectomy, airway, fasting, CPOC / AoA", href: "OSCE_Stations#station=preop-assessment", cat: "OSCE", badge: "OSCE", kw: "pre-op preoperative anaesthetic assessment airway mallampati fasting asa cpoc aoa" },
    { title: "OSCE: Palpitations and Weight Loss (Thyrotoxicosis / AF)", sub: "Hyperthyroidism, atrial fibrillation, NICE NG145 / NG196", href: "OSCE_Stations#station=palpitations-thyroid", cat: "OSCE", badge: "OSCE", kw: "palpitations weight loss thyrotoxicosis hyperthyroidism af atrial fibrillation nice ng145 ng196" },
    { title: "OSCE: Spinal Anaesthesia Consent (Elective C-Section)", sub: "Risks, benefits, PDPH, hypotension, Montgomery consent, OAA", href: "OSCE_Stations#station=spinal-consent-cs", cat: "OSCE", badge: "OSCE", kw: "spinal anaesthesia consent elective caesarean c-section obstetric regional pdph hypotension montgomery oaa" },
    { title: "OSCE: Delirium Collateral History", sub: "Acute confusion, 4AT, PINCHME causes, NICE CG103", href: "OSCE_Stations#station=delirium-collateral", cat: "OSCE", badge: "OSCE", kw: "delirium collateral history confusion 4at dementia elderly pinchme nice cg103" },
    { title: "OSCE: Breaking Bad News (Heart Failure, SPIKES)", sub: "Delivering a new heart failure diagnosis with empathy", href: "OSCE_Stations#station=heart-failure-spikes", cat: "OSCE", badge: "OSCE", kw: "breaking bad news spikes heart failure diagnosis communication empathy prognosis" },
    { title: "OSCE: Post-Op DVT and Pulmonary Embolism (PE)", sub: "Wells score, calf swelling, pleuritic pain, VTE, NICE NG158", href: "OSCE_Stations#station=postop-dvt-pe", cat: "OSCE", badge: "OSCE", kw: "post-op dvt pe pulmonary embolism wells score calf swelling pleuritic vte nice ng158" },
    { title: "OSCE: Acute Abdominal Pain (Ectopic Pregnancy Red Flag)", sub: "Early pregnancy red flags, beta-hCG, NICE NG126", href: "OSCE_Stations#station=ectopic-pregnancy", cat: "OSCE", badge: "OSCE", kw: "abdominal pain ectopic pregnancy red flag beta hcg pregnancy test gynaecology nice ng126" },
    { title: "OSCE: Difficult Airway and GA Pre-Op Plan", sub: "DAS 2020 Awake Tracheal Intubation, STOP-BANG, AoA fasting", href: "OSCE_Stations#station=difficult-airway-preop", cat: "OSCE", badge: "OSCE", kw: "difficult airway pre-op preoperative awake tracheal intubation ati das 2020 mallampati stop-bang osa fasting aoa" },
    { title: "OSCE: Acute Back Pain and Cauda Equina Red Flags", sub: "Saddle sensation, urinary retention, DRE, bladder scan, GIRFT 2023 / NICE NG59", href: "OSCE_Stations#station=cauda-equina", cat: "OSCE", badge: "OSCE", kw: "cauda equina back pain saddle anaesthesia urinary retention dre bladder scan mri girft 2023 nice ng59" },
    { title: "OSCE: Paediatric Fever and Non-Blanching Rash", sub: "Worried parent, NICE NG143 traffic-light red flags, meningococcal sepsis, NICE NG240", href: "OSCE_Stations#station=paeds-fever-rash", cat: "OSCE", badge: "OSCE", kw: "paediatric fever non-blanching rash meningococcal sepsis meningitis tumbler test worried parent nice ng143 ng240" },
    { title: "OSCE: ReSPECT and DNACPR Discussion", sub: "Ceilings of care, CPR outcomes, mental capacity, RCUK ReSPECT / GMC", href: "OSCE_Stations#station=respect-dnacpr", cat: "OSCE", badge: "OSCE", kw: "respect dnacpr resuscitation ceilings of care cpr mental capacity escalation rcuk gmc" },
    { title: "OSCE: Medication Error and Duty of Candour", sub: "Open apology, clinical safety, incident reporting, GMC / CQC Reg 20", href: "OSCE_Stations#station=duty-of-candour", cat: "OSCE", badge: "OSCE", kw: "duty of candour medication error apology honest open datix incident cqc reg 20 gmc" }
  ];

  var openQuickSearchFn = function () {};

  function buildQuickSearch() {
    var backdrop = document.createElement("div");
    backdrop.className = "app-search-backdrop";
    backdrop.hidden = true;

    var modal = document.createElement("div");
    modal.className = "app-search-modal";
    modal.id = "appSearchModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Quick clinical search");
    modal.hidden = true;

    var cats = ["All", "Learn", "A to E", "OSCE", "Resus"];
    modal.innerHTML =
      '<div class="app-search-head">' +
        '<span class="app-search-head__ico" aria-hidden="true">' + svg("search", 20) + '</span>' +
        '<input type="search" id="appSearchInput" class="app-search-input" placeholder="Search tools, A to E cases, OSCE stations, ECG..." autocomplete="off" spellcheck="false" aria-label="Search tools and cases">' +
        '<button type="button" class="app-search-close" id="appSearchClose" aria-label="Close search">' + svg("cross", 18) + '</button>' +
      '</div>' +
      '<div class="app-search-chips" role="group" aria-label="Filter by category">' +
        cats.map(function (c) {
          return '<button type="button" class="app-search-chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === "All" ? "true" : "false") + '">' + esc(c) + '</button>';
        }).join("") +
      '</div>' +
      '<ul class="app-search-list" id="appSearchResults" role="listbox" aria-label="Search results"></ul>' +
      '<div class="app-search-foot">' +
        '<span id="appSearchCount"></span>' +
        '<span class="app-search-foot__keys"><span class="app-search-kbd">Up/Down</span> move &middot; <span class="app-search-kbd">Enter</span> open &middot; <span class="app-search-kbd">Esc</span> close</span>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(modal);

    var input = $("appSearchInput");
    var closeBtn = $("appSearchClose");
    var listEl = $("appSearchResults");
    var countEl = $("appSearchCount");
    var activeCat = "All";
    var activeIdx = 0;
    var currentMatches = [];
    var lastFocus = null;

    function badgeClass(cat) {
      if (cat === "A to E") return "app-search-badge--a2e";
      if (cat === "OSCE") return "app-search-badge--osce";
      if (cat === "Resus") return "app-search-badge--resus";
      return "app-search-badge--learn";
    }

    function filterItems() {
      var q = (input.value || "").trim().toLowerCase();
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      var scored = [];
      SEARCH_INDEX.forEach(function (item) {
        if (activeCat !== "All" && item.cat !== activeCat) return;
        if (!tokens.length) {
          scored.push({ item: item, score: 1 });
          return;
        }
        var titleL = item.title.toLowerCase();
        var subL = item.sub.toLowerCase();
        var kwL = item.kw.toLowerCase();
        var hay = titleL + " " + subL + " " + kwL + " " + item.cat.toLowerCase();
        var ok = true, score = 0;
        for (var i = 0; i < tokens.length; i++) {
          var t = tokens[i];
          if (hay.indexOf(t) === -1) { ok = false; break; }
          if (titleL.indexOf(t) === 0) score += 12;
          else if (titleL.indexOf(t) !== -1) score += 8;
          else if (kwL.indexOf(t) !== -1) score += 5;
          else score += 2;
        }
        if (ok) scored.push({ item: item, score: score });
      });
      if (tokens.length) scored.sort(function (a, b) { return b.score - a.score; });
      currentMatches = scored.slice(0, 20).map(function (x) { return x.item; });
      activeIdx = 0;
      paintResults();
    }

    function paintResults() {
      if (!currentMatches.length) {
        listEl.innerHTML = '<li class="app-search-empty">No matching tools or cases. Try a shorter keyword or switch to All.</li>';
        countEl.textContent = "0 results";
        return;
      }
      countEl.textContent = currentMatches.length + (currentMatches.length === 1 ? " result" : " results");
      listEl.innerHTML = currentMatches.map(function (item, idx) {
        return '<li role="option" aria-selected="' + (idx === activeIdx ? "true" : "false") + '">' +
          '<a class="app-search-item' + (idx === activeIdx ? " is-active" : "") + '" href="' + esc(item.href) + '" data-idx="' + idx + '">' +
            '<span class="app-search-item__body">' +
              '<span class="app-search-item__title">' + esc(item.title) + '</span>' +
              '<span class="app-search-item__sub">' + esc(item.sub) + '</span>' +
            '</span>' +
            '<span class="app-search-badge ' + badgeClass(item.cat) + '">' + esc(item.badge) + '</span>' +
          '</a></li>';
      }).join("");
    }

    function setActive(next) {
      if (!currentMatches.length) return;
      activeIdx = (next + currentMatches.length) % currentMatches.length;
      var rows = listEl.querySelectorAll(".app-search-item");
      Array.prototype.forEach.call(rows, function (el, i) {
        var on = i === activeIdx;
        el.classList.toggle("is-active", on);
        if (el.parentNode) el.parentNode.setAttribute("aria-selected", on ? "true" : "false");
        if (on && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
      });
    }

    function openSearch(prefill) {
      lastFocus = document.activeElement;
      backdrop.hidden = false;
      modal.hidden = false;
      if (typeof prefill === "string") input.value = prefill;
      filterItems();
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      input.select();
    }

    function closeSearch(restoreFocus) {
      if (modal.hidden) return;
      modal.hidden = true;
      backdrop.hidden = true;
      if (restoreFocus && lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    openQuickSearchFn = openSearch;

    var btn = $("appSearchBtn");
    if (btn) btn.addEventListener("click", function () { openSearch(); });
    closeBtn.addEventListener("click", function () { closeSearch(true); });
    backdrop.addEventListener("click", function () { closeSearch(true); });

    input.addEventListener("input", filterItems);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(activeIdx + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(activeIdx - 1); }
      else if (e.key === "Enter" && currentMatches[activeIdx]) {
        e.preventDefault();
        navigateSearchHref(currentMatches[activeIdx].href);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeSearch(true);
      }
    });

    function navigateSearchHref(targetHref) {
      closeSearch(false);
      try {
        var resolved = new URL(targetHref, location.href);
        var norm = function (p) { return p.replace(/\.html$/i, "").replace(/\/$/, ""); };
        if (resolved.origin === location.origin && norm(resolved.pathname) === norm(location.pathname)) {
          if (resolved.hash !== location.hash) {
            location.hash = resolved.hash;
          } else if (resolved.hash) {
            window.dispatchEvent(new Event("hashchange"));
          }
          return;
        }
      } catch (e) {}
      location.href = targetHref;
    }

    modal.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest(".app-search-item");
      if (link) {
        e.preventDefault();
        navigateSearchHref(link.getAttribute("href"));
        return;
      }
      var chip = e.target.closest && e.target.closest(".app-search-chip");
      if (chip) {
        activeCat = chip.getAttribute("data-cat") || "All";
        Array.prototype.forEach.call(modal.querySelectorAll(".app-search-chip"), function (c) {
          c.setAttribute("aria-pressed", c === chip ? "true" : "false");
        });
        filterItems();
        input.focus();
      }
    });

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (modal.hidden) openSearch(); else closeSearch(true);
        return;
      }
      if (e.key === "Escape" && !modal.hidden) {
        e.preventDefault();
        closeSearch(true);
        return;
      }
      if (e.key === "/" && modal.hidden && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
        if (tag !== "input" && tag !== "textarea" && tag !== "select" && !(e.target && e.target.isContentEditable)) {
          e.preventDefault();
          openSearch();
        }
      }
    });
  }


  /* ---------- Home: Learn by system tabs ---------- */
  function buildSystemTabs() {
    var list = document.querySelector(".home-systems .sys-tabs");
    if (!list) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = tabs.length - 1;
        if (n == null) return;
        e.preventDefault();
        select(tabs[n], true);
      });
    });
  }

  /* ---------- Home: study activity and streak heatmap ---------- */
  var HA_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var HA_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  function haKey(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function haDate(k) { var p = k.split("-"); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function haAdd(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function haLabel(k) { var d = haDate(k); return d.getDate() + " " + HA_MONTHS[d.getMonth()] + " " + d.getFullYear(); }
  function haLevel(n) { return n <= 0 ? 0 : n >= 4 ? 4 : n; }
  function haPlural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* Demo data: deterministic pattern with a 14-day streak ending today. Never written to storage. */
  function haDemoDays(today) {
    var m = {}, i, seed = 20261225;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (i = 139; i >= 0; i--) {
      var r = rnd(), dow = (haAdd(today, -i).getDay() + 6) % 7;
      var n = 0;
      if (i < 14) n = 1 + Math.floor(rnd() * 4);
      else if (r > (dow >= 5 ? 0.62 : 0.42)) n = 1 + Math.floor(rnd() * (r > 0.85 ? 4 : 3));
      if (n) m[haKey(haAdd(today, -i))] = n;
    }
    return m;
  }

  function haStats(days, today) {
    var tk = haKey(today), activeToday = (days[tk] || 0) > 0;
    var cur = 0, d = activeToday ? today : haAdd(today, -1);
    while ((days[haKey(d)] || 0) > 0) { cur++; d = haAdd(d, -1); }
    var keys = Object.keys(days).filter(function (k) { return (days[k] || 0) > 0 && k <= tk; }).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      run = prev && haKey(haAdd(haDate(prev), 1)) === k ? run + 1 : 1;
      if (run > best) best = run;
      prev = k;
    });
    var total = 0, start = haKey(haAdd(today, -83));
    keys.forEach(function (k) { if (k >= start) total += days[k]; });
    return { current: cur, best: best, total: total, activeToday: activeToday };
  }

  function buildHomeActivity() {
    var root = $("homeActivity");
    if (!root || !S) return;
    var heat = $("haHeat"), wrap = $("haHeatWrap"), readout = $("haReadout"), demoBtn = $("haDemoToggle");
    var demo = false, selected = null;
    var card = root.querySelector(".ha-card"), viewBtn = $("haViewToggle"), largeCells = false;
    function phoneHeat() { return window.matchMedia("(max-width: 680px)").matches; }
    function paintView() {
      var fit = phoneHeat() && !largeCells;
      if (card) card.setAttribute("data-heat-view", fit ? "fit" : "large");
      if (viewBtn) {
        viewBtn.setAttribute("aria-pressed", largeCells ? "true" : "false");
        viewBtn.textContent = largeCells ? "Fit 12 weeks" : "Large cells";
      }
    }
    if (viewBtn) viewBtn.addEventListener("click", function () {
      largeCells = !largeCells; selected = null; paintView(); paint();
    });
    paintView();

    function weeks() { return window.matchMedia("(min-width: 900px)").matches ? 20 : 12; }

    function paint() {
      var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      var days = demo ? haDemoDays(today) : (S.activityDays ? S.activityDays() : {});
      var st = haStats(days, today);
      $("haCurrent").textContent = String(st.current);
      $("haCurrentUnit").textContent = st.current === 1 ? "day" : "days";
      $("haBest").textContent = String(st.best);
      $("haBestUnit").textContent = st.best === 1 ? "day" : "days";
      $("haTotal").textContent = String(st.total);
      if ($("haWeek")) {
        var wk = weekDaysActive(days, today);
        $("haWeek").textContent = String(wk);
        if ($("haWeekUnit")) $("haWeekUnit").textContent = wk === 1 ? "day active" : "days active";
        paintGoal("ha", days, today);
      }
      $("haTotalUnit").textContent = st.total === 1 ? "activity" : "activities";
      $("haCurrentNote").textContent = st.activeToday ? "Active today" : (st.current > 0 ? "Complete 1 activity today to keep your streak" : "Complete 1 activity today to start a streak");
      root.setAttribute("data-demo", demo ? "true" : "false");
      demoBtn.setAttribute("aria-pressed", demo ? "true" : "false");
      demoBtn.textContent = demo ? "Hide demo streak" : "Preview demo streak";
      $("haDemoNote").hidden = !demo;
      paintQuick(st.activeToday);

      var n = weeks(), dow = (today.getDay() + 6) % 7;
      var first = haAdd(today, -dow - 7 * (n - 1));
      var html = '<div class="ha-months" aria-hidden="true"><span class="ha-dow-spacer"></span>';
      var w, r, prevMonth = -1;
      for (w = 0; w < n; w++) {
        var ws = haAdd(first, w * 7), lab = "";
        if (ws.getMonth() !== prevMonth) { lab = HA_MONTHS[ws.getMonth()]; prevMonth = ws.getMonth(); }
        html += '<span class="ha-month">' + lab + "</span>";
      }
      html += '</div><div class="ha-body"><div class="ha-dows" aria-hidden="true">';
      for (r = 0; r < 7; r++) html += '<span class="ha-dow">' + (r % 2 === 0 ? HA_DAYS[r] : "") + "</span>";
      html += '</div><div class="ha-grid" style="--ha-weeks:' + n + '">';
      for (w = 0; w < n; w++) {
        for (r = 0; r < 7; r++) {
          var day = haAdd(first, w * 7 + r), k = haKey(day);
          if (day > today) { html += '<span class="ha-cell ha-cell--future" aria-hidden="true"></span>'; continue; }
          var c = days[k] || 0;
          var label = haLabel(k) + ": " + (c ? haPlural(c, "study activity", "study activities") : "no study activity");
          html += '<button type="button" class="ha-cell" data-level="' + haLevel(c) + '" data-day="' + k + '" data-count="' + c + '"' +
            (k === haKey(today) ? ' data-today="true"' : "") + (selected === k ? ' aria-pressed="true"' : ' aria-pressed="false"') +
            ' title="' + esc(label) + '" aria-label="' + esc(label) + '"></button>';
        }
      }
      html += "</div></div>";
      heat.innerHTML = html;
      heat.setAttribute("data-weeks", String(n));
      heat.style.setProperty("--ha-weeks", String(n));
      if (selected) showDay(selected, days);
      else readout.textContent = "Tap any day to see activity";
      wrap.scrollLeft = wrap.scrollWidth;
    }

    /* Today's quick action: next unfinished A to E case, then next unfinished OSCE station. */
    function paintQuick(activeToday) {
      var lab = $("haQuickLabel"), link = $("haQuickPrimary");
      if (!lab || !link) return;
      lab.textContent = activeToday ? "Keep going today:" : "Start today's streak:";
      var a2eMap = readJsonLS("physiolab:v2:a2e.completed", {}), osceMap = readJsonLS("physiolab_osce_progress_v1", {});
      var nextA = null, nextO = null;
      A2E_CATALOG.forEach(function (it) { if (!nextA && !(a2eMap && a2eMap[it.id])) nextA = it; });
      OSCE_CATALOG.forEach(function (it) { if (!nextO && !(osceMap && osceMap[it.id])) nextO = it; });
      var kind = link.querySelector(".ha-quick-kind"), title = $("haQuickPrimaryTitle");
      if (nextA) {
        link.href = "A_to_E_Scenarios#case=" + encodeURIComponent(nextA.id);
        kind.textContent = "Next A to E:"; title.textContent = nextA.title;
      } else if (nextO) {
        link.href = "OSCE_Stations#station=" + encodeURIComponent(nextO.id);
        kind.textContent = "Next OSCE:"; title.textContent = nextO.title;
      } else {
        link.href = "A_to_E_Scenarios";
        kind.textContent = "Practise again:"; title.textContent = "A to E cases";
      }
    }

    function showDay(k, days) {
      var c = days ? (days[k] || 0) : null;
      if (c == null) {
        var btn = heat.querySelector('[data-day="' + k + '"]');
        c = btn ? Number(btn.getAttribute("data-count")) || 0 : 0;
      }
      readout.textContent = haLabel(k) + ": " + (c ? haPlural(c, "study activity", "study activities") : "no study activity");
    }

    heat.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button.ha-cell");
      if (!b) return;
      selected = b.getAttribute("data-day");
      Array.prototype.forEach.call(heat.querySelectorAll("button.ha-cell"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      showDay(selected);
    });
    demoBtn.addEventListener("click", function () { demo = !demo; selected = null; paint(); });
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { paintView(); if (String(weeks()) !== heat.getAttribute("data-weeks")) paint(); }, 120); });
    window.addEventListener("storage", function () { if (!demo) paint(); else paintQuick(true); });
    if (S.subscribe) S.subscribe("*", function (v, key) { if (!demo && key === "activity.days") paint(); });
    paint();
  }

  /* ---------- Progress: Study Streak summary strip (same data as the Home heatmap) ---------- */
  function buildProgressStreak() {
    var root = $("progStreak");
    if (!root || !S) return;
    function paintStreak() {
      var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      var st = haStats(S.activityDays ? S.activityDays() : {}, today);
      $("psCurrent").textContent = String(st.current);
      $("psCurrentUnit").textContent = st.current === 1 ? "day" : "days";
      $("psBest").textContent = String(st.best);
      $("psBestUnit").textContent = st.best === 1 ? "day" : "days";
      $("psTotal").textContent = String(st.total);
      if ($("psWeek")) {
        var psWk = weekDaysActive(S.activityDays ? S.activityDays() : {}, today);
        $("psWeek").textContent = String(psWk);
        if ($("psWeekUnit")) $("psWeekUnit").textContent = psWk === 1 ? "day active" : "days active";
        paintGoal("ps", S.activityDays ? S.activityDays() : {}, today);
      }
      $("psTotalUnit").textContent = st.total === 1 ? "activity" : "activities";
      var t = $("psToday");
      t.textContent = st.activeToday ? "Yes" : "Not yet";
      t.setAttribute("data-active", st.activeToday ? "true" : "false");
      var det = $("psDetail");
      if (det) {
        if (st.current > 0) {
          var end = st.activeToday ? today : haAdd(today, -1);
          var start = haAdd(end, -(st.current - 1));
          var range = st.current === 1 ? haLabel(haKey(end)) : haLabel(haKey(start)) + " to " + haLabel(haKey(end));
          det.textContent = "Current streak: " + range + ". " + (st.activeToday ? "You have studied today, so it continues tomorrow." : "Study today to keep it going.");
        } else {
          det.textContent = "No streak right now. Complete 1 activity today to start one.";
        }
      }
    }
    window.addEventListener("storage", paintStreak);
    if (S.subscribe) S.subscribe("*", function (v, key) { if (key === "activity.days") paintStreak(); });
    paintStreak();
    return paintStreak;
  }

  /* ---------- Topic hubs: per-system quiz progress and tool-card best scores ---------- */
  var HUB_SYSTEMS = { cardiac: "Cardiac", respiratory: "Respiratory", anaesthetics: "Anaesthetics", renal: "Renal" };
  function hubToolSlug(href) {
    var h = String(href || "").split("#")[0].split("?")[0];
    h = h.split("/").pop() || "";
    return h.replace(/\.html$/i, "");
  }
  /* Topic hubs: missed questions from this system waiting in the review queue. */
  function hubReviewHtml(name) {
    var open = reviewItems("due").filter(function (e) { return HUB_SYSTEMS[systemOfSlug(e.slug)] === name; });
    var tracked = REVIEW_QUIZ_SLUGS.some(function (s) { return HUB_SYSTEMS[systemOfSlug(s)] === name; });
    if (!tracked) return "";
    if (!open.length && !reviewItems(true).some(function (e) { return HUB_SYSTEMS[systemOfSlug(e.slug)] === name; })) return "";
    return '<p class="hub-sys-progress__review"><a class="ds-link" href="progress#progReviewSec">' +
      (open.length ? "Review missed questions: " + open.length + (open.length === 1 ? " question" : " questions") + " from " + esc(name) : "Review missed questions: nothing due today") +
      "</a></p>";
  }

  function buildHubProgress() {
    var name = HUB_SYSTEMS[SLUG];
    var main = $("main");
    if (!name || !main) return;
    var cards = Array.prototype.slice.call(main.querySelectorAll("a.jcard[href]"));
    var quizCards = cards.filter(function (c) { return STUDY_QUIZ_SLUGS.indexOf(hubToolSlug(c.getAttribute("href"))) !== -1; });
    if (!quizCards.length) return;
    var host = $("hubSysProgress");
    if (!host) {
      host = document.createElement("section");
      host.id = "hubSysProgress";
      host.className = "hub-sys-progress";
      host.setAttribute("aria-labelledby", "hubSysProgressTitle");
      var intro = main.querySelector(".hub-intro");
      if (intro && intro.parentNode === main) main.insertBefore(host, intro.nextSibling);
      else main.insertBefore(host, main.firstChild);
    }
    function paint() {
      var records = readStudyQuizSummary().records || {};
      var total = quizCards.length, done = 0, sum = 0;
      quizCards.forEach(function (card) {
        var slug = hubToolSlug(card.getAttribute("href"));
        var rec = records[slug];
        var old = card.querySelector(".hub-best-badge");
        if (rec && typeof rec.pct === "number") {
          var pct = Math.max(0, Math.min(100, Math.round(rec.pct)));
          done++; sum += pct;
          if (!old) {
            old = document.createElement("span");
            old.className = "hub-best-badge";
            var open = card.querySelector(".jcard-open");
            if (open) card.insertBefore(old, open); else card.appendChild(old);
          }
          old.innerHTML = '<span class="hub-best-badge__icon" aria-hidden="true">\u2713</span> Best: ' + pct + '%';
        } else if (old) {
          old.parentNode.removeChild(old);
        }
      });
      var avg = done ? Math.round(sum / done) : null;
      host.innerHTML =
        '<p class="hub-sys-progress__label" id="hubSysProgressTitle">' + esc(name) + ' quizzes: <strong>' + (done ? done + ' / ' + total + ' completed' : 'none tried yet') + '</strong></p>' +
        (done ? '' : '<p class="hub-sys-progress__start">Choose a tool below and try its quiz to start tracking your progress.</p>') +
        '<div class="hub-sys-progress__track" role="progressbar" aria-labelledby="hubSysProgressTitle" aria-valuenow="' + done + '" aria-valuemin="0" aria-valuemax="' + total + '">' +
        '<span class="hub-sys-progress__fill" style="width:' + (total ? Math.round(done / total * 100) : 0) + '%"></span></div>' +
        (avg != null ? '<p class="hub-sys-progress__avg">Average best score: <strong>' + avg + '%</strong></p>' : '') +
        hubReviewHtml(name);
    }
    window.addEventListener("storage", paint);
    if (window.PhysioStore && window.PhysioStore.subscribe) window.PhysioStore.subscribe("*", function (v, key) { if (key === "study.quizzes") paint(); });
    window.addEventListener("pageshow", paint);
    paint();
  }

  /* ---------- Learn and Practise hubs: live completion pills (tick + text, colour-blind safe) ---------- */
  var LEARN_SYSTEM_QUIZZES = {
    cardiac: ["ECG_Basics", "ECG_Conduction", "Cardiac_Action_Potential", "PV_Loop", "Cardiac_Murmurs", "Arterial_Waveform", "HF_Notes", "MI_Timeline"],
    respiratory: ["ABG_Acid_Base", "Spirometry", "VQ_Oxygen_Delivery", "Lung_Mechanics", "Control_Of_Breathing"],
    anaesthetics: ["Inhalational_MAC", "IV_Kinetics_CSHT", "Neuromuscular_Blockade", "Airway_Ventilation", "Local_Anaesthetics", "Capnography_Monitoring"],
    renal: ["Nephron_Transport", "Glomerular_Filtration"]
  };
  function pillCount(map, catalog) {
    var n = 0;
    if (!map || typeof map !== "object") return 0;
    catalog.forEach(function (it) { if (map[it.id]) n++; });
    return n;
  }
  function resusCompletedCount() {
    if (window.PhysioProgress && window.PhysioProgress.stats) return window.PhysioProgress.stats().completed || 0;
    var list = readJsonLS("physiolab:v1:resus.attempts", []), done = {};
    if (Array.isArray(list)) list.forEach(function (r) { if (r && r.completed) done[r.id] = 1; });
    return Object.keys(done).length;
  }
  function setDonePill(card, host, before, done, total, noun) {
    if (!card) return;
    var pill = card.querySelector(".hub-done-pill");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "hub-done-pill";
      if (before && before.parentNode) before.parentNode.insertBefore(pill, before);
      else host.appendChild(pill);
    }
    pill.classList.toggle("is-done", done > 0);
    pill.innerHTML = (done > 0 && done >= total ? '<span class="hub-done-pill__icon" aria-hidden="true">\u2713</span> ' : '') + done + ' / ' + total + ' ' + noun;
  }
  function buildCompletionPills() {
    var sysCards = Array.prototype.slice.call(document.querySelectorAll(".learn-system-grid a.jcard--system[href]"));
    var caseCards = [];
    if (SLUG === "practise") {
      ["Resus_Scenarios", "A_to_E_Scenarios", "OSCE_Stations"].forEach(function (h) {
        var c = document.querySelector('main a.ds-card[href="' + h + '"]');
        if (c) caseCards.push(c);
      });
    } else if (SLUG === "index" || SLUG === "") {
      caseCards = Array.prototype.slice.call(document.querySelectorAll('.home-features-sec a.home-feature[href="Resus_Scenarios"], .home-features-sec a.home-feature[href="A_to_E_Scenarios"], .home-features-sec a.home-feature[href="OSCE_Stations"]'));
    }
    if (!sysCards.length && !caseCards.length) return;
    function paint() {
      var records = readStudyQuizSummary().records || {};
      sysCards.forEach(function (card) {
        var key = hubToolSlug(card.getAttribute("href"));
        var group = (LEARN_SYSTEM_QUIZZES[key] || []).filter(function (s) { return STUDY_QUIZ_SLUGS.indexOf(s) !== -1; });
        if (!group.length) return;
        var done = group.filter(function (s) { return records[s] && typeof records[s].pct === "number"; }).length;
        setDonePill(card, card, card.querySelector(".jcard-open"), done, group.length, "quizzes done");
      });
      if (!caseCards.length) return;
      var counts = {
        Resus_Scenarios: { done: resusCompletedCount(), total: cases().length || 28 },
        A_to_E_Scenarios: { done: pillCount(readJsonLS("physiolab:v2:a2e.completed", {}), A2E_CATALOG), total: A2E_CATALOG.length },
        OSCE_Stations: { done: pillCount(readJsonLS("physiolab_osce_progress_v1", {}), OSCE_CATALOG), total: OSCE_CATALOG.length }
      };
      caseCards.forEach(function (card) {
        var c = counts[hubToolSlug(card.getAttribute("href"))];
        if (!c) return;
        var body = card.querySelector(".ds-card__body, .home-feature-body") || card;
        var before = body.querySelector(".home-feature-start") || null;
        setDonePill(card, body, before, Math.min(c.done, c.total), c.total, "completed");
      });
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (window.PhysioStore && window.PhysioStore.subscribe) window.PhysioStore.subscribe("*", paint);
    paint();
  }

  /* ---------- Study dashboard: weekly goal, continue, review queue, insights (Home and Progress) ---------- */
  var GOAL_KEY = "study.weeklyGoal", REVIEW_LS = "physiolab:v1:study.review", GOAL_DEFAULT = 5;
  var REVIEW_QUIZ_SLUGS = ["Arterial_Waveform", "HF_Notes", "MI_Timeline", "ABG_Acid_Base", "Spirometry", "VQ_Oxygen_Delivery",
    "Lung_Mechanics", "Control_Of_Breathing", "Inhalational_MAC", "IV_Kinetics_CSHT", "Neuromuscular_Blockade",
    "Airway_Ventilation", "Local_Anaesthetics", "Capnography_Monitoring",
    "ECG_Basics", "Cardiac_Action_Potential", "PV_Loop", "Cardiac_Murmurs", "Nephron_Transport", "Glomerular_Filtration"];
  function readGoal() {
    var g = Number(get(GOAL_KEY, GOAL_DEFAULT));
    return g >= 1 && g <= 7 ? Math.round(g) : GOAL_DEFAULT;
  }
  function weekDaysActive(days, today) {
    var dow = (today.getDay() + 6) % 7, n = 0;
    for (var i = 0; i <= dow; i++) if (days[haKey(haAdd(today, -dow + i))]) n++;
    return n;
  }
  function readReviewMap() {
    var m = readJsonLS(REVIEW_LS, null);
    return m && typeof m === "object" && !Array.isArray(m) ? m : {};
  }
  /* Spaced review (Leitner boxes). Each missed question has a box 1 to 5.
     A correct review answer moves it up one box and it returns after the
     interval of the new box: 1, 3, 7, 14 or 30 days. A wrong answer sends it
     back to box 1, due again tomorrow. Answers given later in the tool quiz
     itself count too: wrong sends it to box 1 (due today), correct moves it up.
     Fields added to each study.review entry: box, due ("YYYY-MM-DD"), seenAt
     (the entry.at value when the schedule was last set). */
  var LEITNER_DAYS = [1, 3, 7, 14, 30];
  function todayKey() { var d = new Date(); return haKey(new Date(d.getFullYear(), d.getMonth(), d.getDate())); }
  function addDaysKey(k, n) { return haKey(haAdd(haDate(k), n)); }
  function keyOfTs(ts) { var d = new Date(Number(ts) || Date.now()); return haKey(d); }
  function scheduleReview(e, box, due) { e.box = box; e.due = due; e.seenAt = Number(e.at) || 0; e.open = true; }
  function promoteReview(e, fromKey) {
    var box = Math.min(5, (Number(e.box) || 1) + 1);
    scheduleReview(e, box, addDaysKey(fromKey, LEITNER_DAYS[box - 1]));
  }
  /* Brings stored entries up to date: migrates older entries and applies answers given in the tool quizzes since. */
  function syncReviewSchedule() {
    var m = readReviewMap(), changed = false, today = todayKey();
    Object.keys(m).forEach(function (k) {
      var e = m[k];
      if (!e || typeof e !== "object") return;
      var at = Number(e.at) || 0;
      if (!(Number(e.box) >= 1 && Number(e.box) <= 5) || typeof e.due !== "string") {
        if (e.open) scheduleReview(e, 1, today);
        else if (Number(e.wrong) > 0) scheduleReview(e, 2, addDaysKey(keyOfTs(at), 3));
        else { e.box = 0; e.due = ""; e.seenAt = at; }
        changed = true;
        return;
      }
      if (at > (Number(e.seenAt) || 0)) {
        if (!e.correct) scheduleReview(e, 1, keyOfTs(at));
        else if (Number(e.box) >= 1) promoteReview(e, keyOfTs(at));
        else e.seenAt = at;
        changed = true;
      }
    });
    if (changed) { try { localStorage.setItem(REVIEW_LS, JSON.stringify(m)); } catch (x) {} }
    return m;
  }
  function reviewItems(which) {
    var m = syncReviewSchedule(), today = todayKey();
    return Object.keys(m).map(function (k) { var e = m[k]; if (e && typeof e === "object") { e = Object.assign({ key: k }, e); if (!e.title && PAGES[e.slug]) e.title = PAGES[e.slug].title; } return e; })
      .filter(function (e) {
        if (!e || !Array.isArray(e.options) || !e.options.length || typeof e.prompt !== "string") return false;
        var scheduled = Number(e.box) >= 1;
        if (which === "due") return scheduled && e.due <= today;
        if (which === "later") return scheduled && e.due > today;
        if (which === true) return scheduled;
        return Number(e.wrong) > 0;
      })
      .sort(function (a, b) { return String(a.due).localeCompare(String(b.due)) || (Number(b.wrong) || 0) - (Number(a.wrong) || 0) || (Number(a.at) || 0) - (Number(b.at) || 0); });
  }
  function dueLabel(k) {
    var today = todayKey();
    if (k <= today) return "due today";
    if (k === addDaysKey(today, 1)) return "due tomorrow";
    var d = haDate(k);
    return "due " + HA_DAYS[(d.getDay() + 6) % 7] + " " + d.getDate() + " " + HA_MONTHS[d.getMonth()];
  }
  function systemOfSlug(slug) {
    var keys = Object.keys(LEARN_SYSTEM_QUIZZES);
    for (var i = 0; i < keys.length; i++) if (LEARN_SYSTEM_QUIZZES[keys[i]].indexOf(slug) !== -1) return keys[i];
    return null;
  }
  function paintGoal(prefix, days, today) {
    var ring = $(prefix + "GoalRing");
    if (!ring) return;
    var goal = readGoal(), n = weekDaysActive(days, today), shown = Math.min(n, goal);
    var arc = $(prefix + "GoalArc"), C = 2 * Math.PI * 30;
    if (arc) {
      arc.style.strokeDasharray = C.toFixed(2);
      arc.style.strokeDashoffset = (C * (1 - shown / goal)).toFixed(2);
    }
    ring.classList.toggle("is-met", n >= goal);
    var msg = n + " of " + goal + (goal === 1 ? " day" : " days") + " active this week" + (n >= goal ? ". Goal met" : (function () {
      var left = 7 - ((today.getDay() + 6) % 7) - ((days[haKey(today)] || 0) > 0 ? 1 : 0), need = goal - n;
      if (need > left) return ". " + need + " more " + (need === 1 ? "day" : "days") + " needed, " + left + " " + (left === 1 ? "day" : "days") + " left this week";
      return ". " + need + " more " + (need === 1 ? "day" : "days") + " to reach your goal";
    })());
    ring.setAttribute("aria-label", "Weekly goal: " + msg);
    $(prefix + "GoalRingText").textContent = n + "/" + goal + (n >= goal ? " \u2713" : "");
    $(prefix + "GoalText").textContent = msg;
    $(prefix + "GoalTarget").textContent = goal + (goal === 1 ? " day" : " days");
    $(prefix + "GoalMinus").disabled = goal <= 1;
    $(prefix + "GoalPlus").disabled = goal >= 7;
  }
  function bindGoal(prefix, repaint) {
    var minus = $(prefix + "GoalMinus"), plus = $(prefix + "GoalPlus");
    if (!minus || !plus) return;
    function change(d) { set(GOAL_KEY, Math.max(1, Math.min(7, readGoal() + d))); repaint(); }
    minus.addEventListener("click", function () { change(-1); });
    plus.addEventListener("click", function () { change(1); });
  }
  function relDay(ts) {
    if (!ts) return "";
    var d = new Date(ts), today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var that = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var diff = Math.round((today - that) / 86400000);
    if (diff <= 0) return "today";
    if (diff === 1) return "yesterday";
    if (diff < 7) return diff + " days ago";
    return "on " + d.getDate() + " " + HA_MONTHS[d.getMonth()];
  }
  function reviewCardText() {
    var due = reviewItems("due").length, later = reviewItems("later"), all = reviewItems(true).length;
    if (due) return { title: due + (due === 1 ? " question" : " questions") + " due today", sub: "Spaced review: questions you got wrong come back at increasing intervals." + (later.length ? " " + later.length + " more coming up." : ""), go: "Start review \u2192" };
    if (all) return { title: "Nothing due today", sub: "All caught up for today. " + later.length + (later.length === 1 ? " question is" : " questions are") + " coming up" + (later.length ? ", next " + dueLabel(later[0].due) : "") + ".", go: "See review \u2192" };
    return { title: "Nothing to review yet", sub: "Questions you get wrong in the study quizzes are collected here for spaced review.", go: "See review \u2192" };
  }
  function buildHomeNext() {
    var host = $("haNext");
    if (!host) return;
    function paint() {
      var last = recent()[0], rc = reviewCardText(), html = "";
      if (last) {
        var title = (PAGES[last.slug] && PAGES[last.slug].title) || last.slug;
        html += '<a class="hn-card hn-card--continue" href="' + esc(href(last.slug)) + '"><span class="hn-kind">Continue where you left off</span>' +
          '<span class="hn-title">' + esc(title) + '</span>' +
          (last.at ? '<span class="hn-sub">Opened ' + esc(relDay(last.at)) + '</span>' : '') +
          '<span class="hn-go" aria-hidden="true">Continue \u2192</span></a>';
      } else {
        html += '<a class="hn-card hn-card--continue" href="learn"><span class="hn-kind">Start learning</span>' +
          '<span class="hn-title">Browse the tool library</span><span class="hn-sub">Tools you open will show here so you can pick up where you left off.</span>' +
          '<span class="hn-go" aria-hidden="true">Open Learn \u2192</span></a>';
      }
      html += '<a class="hn-card hn-card--review" href="progress#progReviewSec"><span class="hn-kind">Review missed questions</span>' +
        '<span class="hn-title">' + esc(rc.title) + '</span>' +
        '<span class="hn-sub">' + esc(rc.sub) + '</span>' +
        '<span class="hn-go" aria-hidden="true">' + rc.go + '</span></a>';
      host.innerHTML = html;
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S && S.subscribe) S.subscribe("*", paint);
    paint();
  }
  /* Practise and Saved: review queue and continue cards (same data as Home). */
  function studyCardsHtml(withContinue) {
    var rc = reviewCardText(), last = recent()[0], html = "";
    if (withContinue && !last && (SLUG === "saved" || SLUG === "learn")) {
      html += '<a class="hn-card hn-card--continue" href="ECG_Basics"><span class="hn-kind">New here?</span>' +
        '<span class="hn-title">Start with ECG Basics</span><span class="hn-sub">Waves, intervals and rate. Tools you open then appear here so you can pick up where you left off.</span>' +
        '<span class="hn-go" aria-hidden="true">Open ECG Basics \u2192</span></a>';
    }
    if (withContinue && last) {
      var title = (PAGES[last.slug] && PAGES[last.slug].title) || last.slug;
      html += '<a class="hn-card hn-card--continue" href="' + esc(href(last.slug)) + '">' + ((SLUG === "saved" || SLUG === "learn") ? "" : '<span class="hn-kind">Continue where you left off</span>') +
        '<span class="hn-title">' + esc(title) + '</span>' + (last.at ? '<span class="hn-sub">Opened ' + esc(relDay(last.at)) + '</span>' : '') +
        '<span class="hn-go" aria-hidden="true">Continue \u2192</span></a>';
    }
    html += '<a class="hn-card hn-card--review" href="progress#progReviewSec">' + (SLUG === "practise" ? "" : '<span class="hn-kind">Review missed questions</span>') + '' +
      '<span class="hn-title">' + esc(rc.title) + '</span>' +
      '<span class="hn-sub">' + esc(rc.sub) + '</span>' +
      '<span class="hn-go" aria-hidden="true">' + rc.go + '</span></a>';
    return html;
  }
  function buildStudyCards(id, withContinue) {
    var host = $(id);
    if (!host) return;
    function paint() {
      host.innerHTML = studyCardsHtml(withContinue);
      var h = $(id === "savedStudy" ? "savedStudyH" : id === "learnStudy" ? "learnStudyH" : "");
      if (h) h.textContent = recent().length ? "Pick up where you left off" : "Get started";
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S && S.subscribe) S.subscribe("*", paint);
    paint();
  }
  /* First visit: friendly start panel instead of a wall of zeros (Home, Progress, Saved). */
  function hasAnyStudyData() {
    var days = S && S.activityDays ? S.activityDays() : {};
    if (Object.keys(days).length) return true;
    if (recent().length || saved().length) return true;
    if (Object.keys(readStudyQuizSummary().records || {}).length) return true;
    return false;
  }
  function firstVisitHtml(withHeading) {
    return (withHeading ? '<h2 class="ds-h2" id="progFirstVisitH">Start your first study session</h2>' : '<p class="first-visit-title">Start your first study session</p>') +
      '<p class="first-visit-text">Pick one of these. Finishing any of them starts your streak, fills in today on the heatmap and counts towards your weekly goal. Everything is saved on this device only.</p>' +
      '<div class="first-visit-actions">' +
      '<a class="ds-btn ds-btn--primary first-visit-btn" href="ECG_Basics">Start with ECG Basics</a>' +
      '<a class="ds-btn first-visit-btn" href="A_to_E_Scenarios#case=urosepsis">Try an A to E case</a>' +
      '<a class="ds-btn first-visit-btn" href="learn">Browse all tools</a>' +
      '</div>' +
      '<p class="first-visit-demo">Curious what a few weeks of study looks like? Use <strong>Preview demo streak</strong>' + (withHeading ? ' on Home' : ' above') + '.</p>' +
      '<p class="first-visit-demo">Used The Physio Lab on another device? <a class="ds-link first-visit-restore" href="profile#profData">Restore a backup</a></p>';
  }
  /* Progress: Your week. Days active Monday to Sunday, with what was recorded on each day
     (latest study quiz scores, A to E and OSCE completions, Resus attempts). Days whose
     activity count has no dated record are shown as general study activity. */
  function weekDetails() {
    var out = {};
    function add(ts, text) {
      if (ts == null || ts === "") return;
      var t = typeof ts === "number" ? ts : (/^\d+$/.test(String(ts)) ? Number(ts) : Date.parse(ts));
      if (!isFinite(t) || t <= 0) return;
      var k = haKey(new Date(t));
      (out[k] = out[k] || []).push(text);
    }
    function titleOf(slug, fallback) { return (PAGES[slug] && PAGES[slug].title) || fallback || slug; }
    var q = readJsonLS("physiolab:v1:study.quizzes", {});
    if (q && typeof q === "object") Object.keys(q).forEach(function (slug) {
      var e = q[slug];
      if (e && typeof e === "object") add(e.at, "Study quiz: " + titleOf(slug, e.title) + (typeof e.lastPct === "number" ? " (last score " + Math.round(e.lastPct) + "%)" : ""));
    });
    var a2e = readJsonLS("physiolab:v2:a2e.completed", {});
    if (a2e && typeof a2e === "object") Object.keys(a2e).forEach(function (id) {
      var e = a2e[id], c = null;
      A2E_CATALOG.forEach(function (it) { if (it.id === id) c = it; });
      if (e && typeof e === "object") add(e.at || e.completedAt, "A to E case: " + (c ? c.title : id));
    });
    ["physiolab_osce_progress_v1", "physiolab:v1:osce.completed"].forEach(function (key) {
      var m = readJsonLS(key, {});
      if (m && typeof m === "object") Object.keys(m).forEach(function (id) {
        var e = m[id], c = null;
        OSCE_CATALOG.forEach(function (it) { if (it.id === id) c = it; });
        if (e && typeof e === "object") add(e.updatedAt || e.at || e.completedAt, "OSCE station: " + (c ? c.title : id));
      });
    });
    var att = readJsonLS("physiolab:v1:resus.attempts", []);
    if (Array.isArray(att)) att.forEach(function (r) { if (r && typeof r === "object") add(r.at, "Resus scenario: " + (r.title || "case")); });
    return out;
  }
  function buildYourWeek() {
    var host = $("progWeek");
    if (!host || !S) return;
    function paint() {
      var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      var dow = (today.getDay() + 6) % 7, mon = haAdd(today, -dow);
      var days = S.activityDays ? S.activityDays() : {}, det = weekDetails();
      var active = 0, total = 0, rows = "";
      for (var i = 0; i < 7; i++) {
        var d = haAdd(mon, i), k = haKey(d), future = d > today;
        var n = future ? 0 : (Number(days[k]) || 0);
        if (n) { active++; total += n; }
        var items = (det[k] || []).filter(function (x, j, arr) { return arr.indexOf(x) === j; });
        var label = HA_DAYS[i] + " " + d.getDate() + " " + HA_MONTHS[d.getMonth()];
        var state = future ? "Later this week" : n ? haPlural(n, "activity", "activities") : "No activity";
        rows += '<li class="yw-day' + (k === haKey(today) ? " is-today" : "") + (n ? " is-active" : "") + '">' +
          '<span class="yw-mark" aria-hidden="true">' + (future ? "\u00b7" : n ? "\u2713" : "\u25cb") + '</span>' +
          '<span class="yw-body"><span class="yw-date">' + esc(label) + (k === haKey(today) ? " (today)" : "") + '</span>' +
          '<span class="yw-state">' + esc(state) + '</span>' +
          (items.length ? '<span class="yw-items">' + items.map(esc).join(" \u00b7 ") + '</span>' : (n ? "" : "")) +
          '</span></li>';
      }
      var goal = readGoal();
      host.innerHTML = '<p class="yw-summary"><strong>' + haPlural(active, "active day", "active days") + '</strong> this week (weekly goal: ' + goal + (goal === 1 ? " day" : " days") + ")" + ' \u00b7 ' + haPlural(total, "activity", "activities") + (active >= goal ? " \u00b7 \u2713 weekly goal met" : "") + '</p>' +
        '<ul class="yw-list" role="list">' + rows + "</ul>" +
        '<p class="ds-small yw-note">\u2713 active day, \u25cb no activity. Quiz entries show the latest attempt for each quiz, so earlier attempts in the same week are counted but not listed.</p>';
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S.subscribe) S.subscribe("*", paint);
    paint();
  }

  function buildFirstVisit() {
    var home = $("haFirstVisit"), prog = $("progFirstVisit");
    if (!home && !prog) return;
    function paint() {
      var empty = !hasAnyStudyData();
      if (home) {
        home.hidden = !empty;
        if (empty && !home.innerHTML) home.innerHTML = firstVisitHtml(false);
        var card = document.querySelector("#homeActivity .ha-card");
        if (card) card.classList.toggle("is-first-visit", empty);
      }
      if (prog) {
        prog.hidden = !empty;
        var jump = $("progJump");
        if (jump) jump.hidden = empty;
        if (empty && !prog.innerHTML) prog.innerHTML = firstVisitHtml(true);
        ["progStreak", "progInsightsSec", "progWeekSec", "appProgOverviewSec", "appProgNextSec", "progSumSec", "progBestSec", "history"].forEach(function (id) {
          var sec = $(id);
          if (!sec) return;
          if (empty) {
            if (!sec.hidden) sec.setAttribute("data-fv-hid", "true");
            sec.hidden = true;
          } else if (sec.getAttribute("data-fv-hid") === "true") {
            sec.hidden = false;
            sec.removeAttribute("data-fv-hid");
          }
        });
      }
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S && S.subscribe) S.subscribe("*", paint);
    paint();
  }

  function buildWelcomeBack() {
    var el = $("homeWelcomeBack");
    if (!el || !S) return;
    function paint() {
      var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      var days = S.activityDays ? S.activityDays() : {};
      var st = haStats(days, today), wk = weekDaysActive(days, today), goal = readGoal();
      var any = Object.keys(days).length > 0 || recent().length > 0;
      if (!any) { el.hidden = true; return; }
      var bits = [];
      bits.push(st.current > 0 ? "You are on a " + st.current + " day streak" + (st.activeToday ? "" : ", and today is still open") + "." : "No streak yet. One activity today starts one.");
      bits.push("This week: " + wk + " of your weekly goal of " + goal + (goal === 1 ? " day" : " days") + (wk >= goal ? " (goal met)" : "") + ".");
      el.textContent = "Welcome back. " + bits.join(" ");
      el.hidden = false;
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S.subscribe) S.subscribe("*", paint);
    paint();
  }

  function buildSystemProgress() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".sys-tab[data-system]"));
    if (!tabs.length) return;
    function paint() {
      var records = readStudyQuizSummary().records || {};
      tabs.forEach(function (tab) {
        var group = LEARN_SYSTEM_QUIZZES[tab.getAttribute("data-system")] || [];
        if (!group.length) return;
        var done = group.filter(function (s) { return records[s] && typeof records[s].pct === "number"; }).length;
        var el = tab.querySelector(".sys-tab-prog");
        if (!el) { el = document.createElement("span"); el.className = "sys-tab-prog"; tab.appendChild(el); }
        el.textContent = done + " / " + group.length + " quizzes";
        el.classList.toggle("is-done", done > 0);
      });
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S && S.subscribe) S.subscribe("*", paint);
    paint();
  }

  /* Review session state lives only while the Progress page is open. */
  var reviewState = { queue: null, pos: 0, picked: null, revealed: false, right: 0, answered: 0, filter: "all", showAll: false, early: false };
  function buildReviewQueue() {
    var host = $("progReview");
    if (!host) return;
    function quizLink(e) { return esc(e.slug); }
    function earlyBtn(later) { return later.length ? '<div class="rq-actions"><button type="button" class="ds-btn rq-btn" data-rq="early">Practise coming up early (' + later.length + ')</button></div>' : ""; }
    function paint() {
      var openAll = reviewItems("due"), laterAll = reviewItems("later"), all = reviewItems(false), st = reviewState, html = "";
      var counts = all.length ? '<dl class="rq-counts"><div class="rq-count"><dt>Due today</dt><dd>' + openAll.length + '</dd></div><div class="rq-count"><dt>Coming up</dt><dd>' + laterAll.length + '</dd></div></dl>' : "";
      var laterHtml = laterAll.length ? '<details class="rq-later"><summary>Coming up (' + laterAll.length + ')</summary><ul class="rq-list" role="list">' + laterAll.map(function (e) {
        return '<li class="rq-item"><span class="rq-item-topic">' + esc(e.title || e.slug) + ' \u00b7 box ' + Number(e.box) + ' of 5 \u00b7 ' + esc(dueLabel(e.due)) + '</span><span class="rq-item-q">' + esc(e.prompt) + '</span></li>';
      }).join("") + "</ul></details>" : "";
      if (st.filter !== "all" && !openAll.some(function (e) { return systemOfSlug(e.slug) === st.filter; })) st.filter = "all";
      var open = st.filter === "all" ? openAll : openAll.filter(function (e) { return systemOfSlug(e.slug) === st.filter; });
      if (st.queue) {
        if (st.pos >= st.queue.length) {
          html = '<div class="rq-card rq-done"><p class="rq-title">Review finished</p>' +
            '<p class="rq-sub">' + (st.answered ? st.right + " of " + st.answered + " answered correctly this round. " : "No questions were answered this round. ") + (st.queue.length > st.answered ? st.queue.length - st.answered + (st.queue.length - st.answered === 1 ? " answer was" : " answers were") + " only shown, so " + (st.queue.length - st.answered === 1 ? "it stays" : "they stay") + " in the queue. " : "") + (st.early ? "Early practice: questions you get right keep their box and due date; wrong answers go back to box 1 and return tomorrow." : "Questions you get right move up a box and come back later; wrong answers go back to box 1 and return tomorrow.") + "</p>" +
            '<button type="button" class="ds-btn ds-btn--primary rq-btn" data-rq="back">Back to review list</button></div>';
          host.innerHTML = html;
          return;
        }
        var e = st.queue[st.pos], done = st.picked != null || st.revealed;
        html = '<div class="rq-card"><p class="rq-meta">Question ' + (st.pos + 1) + " of " + st.queue.length + ' \u00b7 ' + esc(e.title || e.slug) +
          (Number(e.wrong) > 1 ? ' \u00b7 missed ' + Number(e.wrong) + " times" : "") + ' \u00b7 box ' + (Number(e.box) || 1) + ' of 5' + (st.early ? ' \u00b7 early practice' : '') + '</p>' +
          '<p class="rq-prompt">' + esc(e.prompt) + '</p>' + (e.stem ? '<p class="rq-stem">' + esc(e.stem) + '</p>' : "") +
          '<div class="rq-opts" role="group" aria-label="Answer choices">' + e.options.map(function (o, i) {
            var cls = "rq-opt", tag = "";
            if (done) {
              if (i === e.answer) { cls += " is-answer"; tag = '<span class="rq-tag">\u2713 Correct answer</span>'; }
              if (st.picked === i && i !== e.answer) { cls += " is-wrong"; tag = '<span class="rq-tag">\u2715 Your answer</span>'; }
              else if (st.picked === i) tag = '<span class="rq-tag">\u2713 Your answer</span>';
            }
            return '<button type="button" class="' + cls + '" data-rq="pick" data-i="' + i + '"' + (done ? " disabled" : "") + '><span>' + esc(o) + "</span>" + tag + "</button>";
          }).join("") + "</div>";
        if (done) {
          var ok = st.picked != null && st.picked === e.answer;
          var fresh = readReviewMap()[e.key] || e;
        var earlyOk = st.early && ok;
        var sched = st.picked == null ? "" : earlyOk ? '<p class="rq-sched">Early practice: it stays in box ' + (Number(fresh.box) || 1) + ' of 5 and still comes back ' + esc(dueLabel(fresh.due).replace(/^due /, "")) + '.</p>' : '<p class="rq-sched">' + (ok ? (Number(fresh.box) >= 5 ? "Stays in box 5 of 5. " : "Moved up to box " + Number(fresh.box) + " of 5. ") + "It comes back " + esc(dueLabel(fresh.due).replace(/^due /, "")) + "." : "Back to box 1. It comes back " + esc(dueLabel(fresh.due).replace(/^due /, "")) + ".") + "</p>";
        html += '<div class="rq-fb" role="status"><p class="rq-verdict">' + (st.picked == null ? "Answer shown." : ok ? "\u2713 Correct." : "\u2715 Not quite.") +
            (st.picked == null && typeof e.choice === "number" && e.options[e.choice] != null ? " Last time you chose: " + esc(e.options[e.choice]) + "." : "") + "</p>" +
            (e.explain ? '<p class="rq-explain">' + esc(e.explain) + "</p>" : "") +
            (e.takeaway ? '<p class="rq-explain"><strong>Key takeaway:</strong> ' + esc(e.takeaway) + "</p>" : "") + sched + "</div>" +
            '<div class="rq-actions"><button type="button" class="ds-btn ds-btn--primary rq-btn" data-rq="next">' + (st.pos + 1 < st.queue.length ? "Next question" : "Finish review") + '</button>' +
            '<a class="ds-btn rq-btn" href="' + quizLink(e) + '">Open ' + esc(e.title || e.slug) + "</a></div>";
        } else {
          html += '<div class="rq-actions"><button type="button" class="ds-btn rq-btn" data-rq="reveal">Show answer</button>' +
            '<button type="button" class="ds-btn rq-btn" data-rq="back">Stop review</button></div>';
        }
        html += "</div>";
        host.innerHTML = html;
        return;
      }
      if (!open.length) {
        html = counts + '<p class="rq-empty">' + (laterAll.length ? "\u2713 Nothing due today. " + laterAll.length + (laterAll.length === 1 ? " question is" : " questions are") + " coming up, next " + esc(dueLabel(laterAll[0].due)) + "." : all.length ? "\u2713 All caught up. No missed questions are waiting for review." : "No missed questions yet. When you get a question wrong in a study quiz, it is saved here and comes back for spaced review.") + "</p>" + laterHtml + earlyBtn(laterAll);
      } else {
        var sysKeys = ["cardiac", "respiratory", "anaesthetics", "renal"].filter(function (k) { return openAll.some(function (e) { return systemOfSlug(e.slug) === k; }); });
        var chips = sysKeys.length > 1 ? '<div class="rq-filters" role="group" aria-label="Filter review questions by system">' +
          [["all", "All"]].concat(sysKeys.map(function (k) { return [k, HUB_SYSTEMS[k]]; })).map(function (f) {
            var n = f[0] === "all" ? openAll.length : openAll.filter(function (e) { return systemOfSlug(e.slug) === f[0]; }).length;
            return '<button type="button" class="rq-chip" data-rq="filter" data-sys="' + f[0] + '" aria-pressed="' + (st.filter === f[0] ? "true" : "false") + '">' + (st.filter === f[0] ? "\u2713 " : "") + esc(f[1]) + " (" + n + ")</button>";
          }).join("") + "</div>" : "";
        var limit = st.showAll ? open.length : 5;
        html = counts + chips + '<p class="rq-sub">' + open.length + (open.length === 1 ? " question" : " questions") + ' due today. Answer each one again; a correct answer moves it up a box, a wrong answer sends it back to box 1.</p>' +
          '<div class="rq-actions"><button type="button" class="ds-btn ds-btn--primary rq-btn" data-rq="start">Start review (' + open.length + ")</button></div>" +
          '<ul class="rq-list" role="list">' + open.slice(0, limit).map(function (e) {
            return '<li class="rq-item"><span class="rq-item-topic">' + esc(e.title || e.slug) + (Number(e.wrong) > 1 ? ' \u00b7 missed ' + Number(e.wrong) + " times" : "") + ' \u00b7 box ' + (Number(e.box) || 1) + ' of 5</span><span class="rq-item-q">' + esc(e.prompt) + "</span></li>";
          }).join("") + "</ul>" + (open.length > 5 ? (st.showAll ? '<div class="rq-actions"><button type="button" class="ds-btn rq-btn" data-rq="fewer">Show fewer</button></div>' : '<div class="rq-actions"><button type="button" class="ds-btn rq-btn" data-rq="more">Show all ' + open.length + " questions</button></div>") : "");
      }
      if (open.length) html += laterHtml + earlyBtn(laterAll);
      html += '<details class="rq-help"><summary>How spaced review works</summary><p class="ds-small rq-note">Spaced review uses five boxes. A correct answer moves a question up a box, and it comes back after 1, 3, 7, 14 or 30 days. A wrong answer sends it back to box 1. Saved on this device from these study quizzes: Arterial Waveform, HF Notes, MI Timeline, ABG and Acid-Base, Spirometry, V/Q and Oxygen Delivery, Lung Mechanics, Control of Breathing, Inhalational Agents and MAC, IV Kinetics and CSHT, Neuromuscular Blockade, Airway and Ventilation, Local Anaesthetics, Capnography and Monitoring, ECG Basics, Cardiac Action Potential, PV Loop, Cardiac Murmurs, and Nephron Transport and Diuretics. Questions that depend on a chart or trace are shown as text only, so open the tool to see it.</p></details>';
      host.innerHTML = html;
    }
    function saveResult(e, correct, early) {
      var m = readReviewMap(), rec = m[e.key];
      if (!rec) return;
      rec.at = Date.now();
      rec.correct = !!correct;
      if (!(Number(rec.box) >= 1)) rec.box = 1;
      if (correct && early) { rec.right = (Number(rec.right) || 0) + 1; rec.seenAt = rec.at; }
      else if (correct) { rec.right = (Number(rec.right) || 0) + 1; promoteReview(rec, todayKey()); }
      else { rec.wrong = (Number(rec.wrong) || 0) + 1; scheduleReview(rec, 1, addDaysKey(todayKey(), 1)); }
      try { localStorage.setItem(REVIEW_LS, JSON.stringify(m)); } catch (x) {}
    }
    host.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-rq]");
      if (!b) return;
      var act = b.getAttribute("data-rq"), st = reviewState;
      if (act === "start") { st.early = false; st.queue = reviewItems("due").filter(function (x) { return st.filter === "all" || systemOfSlug(x.slug) === st.filter; }); st.pos = 0; st.picked = null; st.revealed = false; st.right = 0; st.answered = 0; }
      else if (act === "pick" && st.queue && st.picked == null && !st.revealed) {
        var e = st.queue[st.pos], i = Number(b.getAttribute("data-i"));
        st.picked = i; st.answered++;
        var ok = i === e.answer;
        if (ok) st.right++;
        saveResult(e, ok, st.early);
      } else if (act === "reveal") { st.revealed = true; }
      else if (act === "next") { st.pos++; st.picked = null; st.revealed = false; }
      else if (act === "early") { st.early = true; st.queue = reviewItems("later").slice(); st.pos = 0; st.picked = null; st.revealed = false; st.right = 0; st.answered = 0; }
      else if (act === "back") { st.queue = null; st.early = false; }
      else if (act === "filter") { st.filter = b.getAttribute("data-sys") || "all"; }
      else if (act === "more") { st.showAll = true; }
      else if (act === "fewer") { st.showAll = false; }
      paint();
      var focus = host.querySelector(".rq-prompt, .rq-title, [data-rq='start']");
      if (act === "filter") focus = host.querySelector('.rq-chip[data-sys="' + st.filter + '"]');
      if (act === "pick" || act === "reveal") focus = host.querySelector(".rq-fb");
      if (focus) { focus.setAttribute("tabindex", "-1"); try { focus.focus({ preventScroll: act === "pick" || act === "reveal" }); } catch (x) {} }
    });
    window.addEventListener("storage", function () { if (!reviewState.queue) paint(); });
    paint();
  }
  function buildInsights() {
    var host = $("progInsights");
    if (!host) return;
    function paint() {
      var summary = readStudyQuizSummary(), records = summary.records || {};
      var html = '<div class="ins-systems">';
      ["cardiac", "respiratory", "anaesthetics", "renal"].forEach(function (sys) {
        var group = LEARN_SYSTEM_QUIZZES[sys], done = 0, sum = 0;
        group.forEach(function (s) { var r = records[s]; if (r && typeof r.pct === "number") { done++; sum += r.pct; } });
        var pct = Math.round(done / group.length * 100);
        html += '<div class="ins-sys"><p class="ins-sys-name">' + esc(HUB_SYSTEMS[sys]) + '</p>' +
          '<p class="ins-sys-val">' + (done > 0 && done >= group.length ? "\u2713 " : "") + done + " / " + group.length + ' quizzes done</p>' +
          '<div class="ins-bar" role="progressbar" aria-label="' + esc(HUB_SYSTEMS[sys]) + ' quizzes done" aria-valuemin="0" aria-valuemax="' + group.length + '" aria-valuenow="' + done + '"><span style="width:' + pct + '%"></span></div>' +
          '<p class="ins-sys-avg">' + (done ? "Average best score " + Math.round(sum / done) + "%" : "No quizzes completed yet") + '</p>' +
          '<a class="ds-link ins-sys-link" href="' + sys + '">Open ' + esc(HUB_SYSTEMS[sys]) + "</a></div>";
      });
      html += "</div>";
      var weakest = null;
      Object.keys(records).forEach(function (id) {
        var r = records[id];
        if (STUDY_QUIZ_SLUGS.indexOf(id) === -1) return;
        if (!weakest || r.pct < weakest.pct) weakest = { id: id, pct: r.pct, title: r.title };
      });
      html += '<dl class="ins-list">';
      html += '<div class="ins-row"><dt>Weakest quiz</dt><dd>' + (weakest ? '<a class="ds-link" href="' + esc(weakest.id) + '">' + esc((PAGES[weakest.id] && PAGES[weakest.id].title) || weakest.title) + "</a> \u00b7 best score " + Math.round(weakest.pct) + "%" : "Complete a study quiz to see this.") + "</dd></div>";
      var missed = reviewItems(false).filter(function (e) { return Number(e.wrong) > 0; });
      missed.sort(function (a, b) { return (Number(b.wrong) || 0) - (Number(a.wrong) || 0); });
      html += '<div class="ins-row"><dt>Most missed question</dt><dd>' + (missed.length ? esc(missed[0].prompt) + '<span class="ins-sub">' + esc(missed[0].title || missed[0].slug) + " \u00b7 missed " + Number(missed[0].wrong) + (Number(missed[0].wrong) === 1 ? " time" : " times") + ((typeof missed[0].correct === "boolean" ? missed[0].correct : !missed[0].open) ? " \u00b7 last answered correctly" : " \u00b7 last answered incorrectly") + "</span>" : "No missed questions recorded yet.") + "</dd></div>";
      var byTopic = {};
      reviewItems(true).forEach(function (e) { byTopic[e.slug] = (byTopic[e.slug] || 0) + 1; });
      var topTopic = Object.keys(byTopic).sort(function (a, b) { return byTopic[b] - byTopic[a]; })[0];
      html += '<div class="ins-row"><dt>Topic with most to review</dt><dd>' + (topTopic ? '<a class="ds-link" href="' + esc(topTopic) + '">' + esc((PAGES[topTopic] && PAGES[topTopic].title) || topTopic) + "</a> \u00b7 " + byTopic[topTopic] + (byTopic[topTopic] === 1 ? " question" : " questions") : "Nothing waiting for review.") + "</dd></div>";
      html += "</dl>";
      host.innerHTML = html;
    }
    window.addEventListener("storage", paint);
    window.addEventListener("pageshow", paint);
    if (S && S.subscribe) S.subscribe("*", paint);
    paint();
  }

  function init() {
    document.documentElement.classList.add("app-frame");
    remember();
    buildTopBar();
    buildQuickSearch();
    buildTabBar();
    buildHome();
    buildSystemTabs();
    buildHomeActivity();
    buildSavedLists();
    buildPractise();
    buildProgress();
    var paintStreak = buildProgressStreak();
    if (paintStreak) {
      var resetBtn = $("appResetProgress");
      if (resetBtn) resetBtn.addEventListener("click", function () { setTimeout(paintStreak, 0); });
    }
    buildHubProgress();
    buildCompletionPills();
    bindGoal("ha", function () { window.dispatchEvent(new Event("storage")); });
    bindGoal("ps", function () { window.dispatchEvent(new Event("storage")); });
    buildHomeNext();
    buildSystemProgress();
    buildReviewQueue();
    buildInsights();
    buildStudyCards("pracReview", false);
    buildStudyCards("savedStudy", true);
    buildStudyCards("learnStudy", true);
    buildWelcomeBack();
    buildFirstVisit();
    buildYourWeek();
    buildProfile();
    bindMonitorStyle();
    buildResusAbout();
    buildToolControlsSheet();
    if (SLUG === "Resus_Scenarios" || $("scnStage")) {
      buildResusDock();
      buildCaseMenu();
      resusResults();
      resusDeepLink();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.PhysioApp = { pages: PAGES, tabs: TABS, recent: recent, saved: saved, isPhone: isPhone, todaysCase: todaysCase, slug: SLUG, openSearch: function (q) { openQuickSearchFn(q); }, version: 2 };
})();
