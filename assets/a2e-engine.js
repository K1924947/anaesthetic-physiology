/* The Physio Lab: A to E (ABCDE) Acute Assessment Scenarios Engine v2.
   Loads cases from window.A2E_CASES (assets/a2e-cases.js).
   Features: live animated ECG/SpO2 bedside monitor (sticky compact on mobile),
   RCP NEWS2 (2017) Scale 1 & Scale 2 breakdown, Obs Trend SVG sparkline,
   interactive SBAR escalation builder, fuzzy action search, timed investigations,
   clinical deterioration & harm guardrails, case filters & localStorage progress. */
(function () {
  "use strict";

  var STORAGE_KEY = "physiolab:v2:a2e.completed";

  /* -------------------------------------------------------------------------
     Programmatic RCP NEWS2 (2017) calculator (Scale 1 & Scale 2)
     ------------------------------------------------------------------------- */
  function scoreRR(rr) {
    if (rr <= 8) return 3;
    if (rr <= 11) return 1;
    if (rr <= 20) return 0;
    if (rr <= 24) return 2;
    return 3;
  }

  function scoreSpO2(spo2, scale, onOxygen) {
    if (scale === 2) {
      if (spo2 <= 83) return 3;
      if (spo2 <= 85) return 2;
      if (spo2 <= 87) return 1;
      if (spo2 <= 92) return 0;
      if (!onOxygen) return 0;
      if (spo2 <= 94) return 1;
      if (spo2 <= 96) return 2;
      return 3;
    }
    if (spo2 <= 91) return 3;
    if (spo2 <= 93) return 2;
    if (spo2 <= 95) return 1;
    return 0;
  }

  function scoreO2(onOxygen) { return onOxygen ? 2 : 0; }

  function scoreSBP(sbp) {
    if (sbp <= 90) return 3;
    if (sbp <= 100) return 2;
    if (sbp <= 110) return 1;
    if (sbp <= 219) return 0;
    return 3;
  }

  function scoreHR(hr) {
    if (hr <= 40) return 3;
    if (hr <= 50) return 1;
    if (hr <= 90) return 0;
    if (hr <= 110) return 1;
    if (hr <= 130) return 2;
    return 3;
  }

  function scoreACVPU(acvpu) { return acvpu === "A" ? 0 : 3; }

  function scoreTemp(temp) {
    if (temp <= 35.0) return 3;
    if (temp <= 36.0) return 1;
    if (temp <= 38.0) return 0;
    if (temp <= 39.0) return 1;
    return 2;
  }

  function computeNEWS2(obs, measured) {
    var m = measured || { rr: true, spo2: true, sbp: true, hr: true, acvpu: true, temp: true };
    var scale = obs.spo2Scale || 1;
    var pts = {
      rr: m.rr ? scoreRR(obs.rr) : null,
      spo2: m.spo2 ? scoreSpO2(obs.spo2, scale, obs.onOxygen) : null,
      o2: m.spo2 ? scoreO2(obs.onOxygen) : null,
      sbp: m.sbp ? scoreSBP(obs.sbp) : null,
      hr: m.hr ? scoreHR(obs.hr) : null,
      acvpu: m.acvpu ? scoreACVPU(obs.acvpu) : null,
      temp: m.temp ? scoreTemp(obs.temp) : null
    };

    var keys = ["rr", "spo2", "o2", "sbp", "hr", "acvpu", "temp"];
    var counted = 0, total = 0, maxSingle = 0;
    for (var i = 0; i < keys.length; i++) {
      var v = pts[keys[i]];
      if (v !== null) {
        counted++;
        total += v;
        if (v > maxSingle) maxSingle = v;
      }
    }

    var complete = counted === keys.length;
    var band = "pending";
    var bandLabel = "Partial (" + counted + "/7)";
    var response = "Record all 7 observations to calculate full RCP NEWS2 clinical risk tier.";
    if (complete) {
      if (total >= 7) {
        band = "high";
        bandLabel = "High risk";
        response = "Emergency response: continuous monitoring; urgent assessment by a clinical team / critical care outreach with critical care competencies.";
      } else if (total >= 5) {
        band = "medium";
        bandLabel = "Medium risk";
        response = "Urgent response: minimum hourly observations; urgent review by a clinician with competencies in assessing acutely ill patients.";
      } else if (maxSingle === 3) {
        band = "low-medium";
        bandLabel = "Low-medium risk";
        response = "Urgent ward-based response: minimum hourly observations; urgent review by ward-based doctor to decide escalation.";
      } else {
        band = "low";
        bandLabel = "Low risk";
        response = "Ward-based response: observations every 4 to 6 hours (or 12 hours if score 0); registered nurse to assess.";
      }
    }

    return {
      total: total,
      counted: counted,
      complete: complete,
      maxSingle: maxSingle,
      breakdown: pts,
      band: band,
      bandLabel: bandLabel,
      response: response,
      scale: scale
    };
  }

  function calcMAP(sbp, dbp) { return Math.round((sbp + 2 * dbp) / 3); }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* -------------------------------------------------------------------------
     Storage helpers
     ------------------------------------------------------------------------- */
  function loadCompleted() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch (e) { return {}; }
  }

  function saveCompleted(caseId, summary) {
    var all = loadCompleted();
    var prev = all[caseId];
    var best = prev && prev.pct > summary.pct ? prev.pct : summary.pct;
    all[caseId] = { pct: best, lastPct: summary.pct, at: Date.now() };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(all)); } catch (e) {}
  }

  /* -------------------------------------------------------------------------
     Application state
     ------------------------------------------------------------------------- */
  var rootEl = null;
  var toastEl = null;
  var liveEl = null;
  var toastTimer = null;
  var rafId = null;
  var animPhase = 0;
  var lastFrameTs = 0;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var appState = {
    view: "chooser",
    filter: "All",
    caseObj: null,
    activeTab: "A",
    searchQuery: "",
    elapsedSec: 0,
    clockTimer: null,
    monitorExpanded: false,
    showNewsDrawer: false,
    showTrendPanel: false,
    showTestsPanel: false,
    sbarOpen: false,
    sbarChecks: {},
    sbarDelivered: false,
    sbarResponse: "",
    obs: null,
    measured: null,
    doneActions: {},
    flags: {},
    activeChips: {},
    pendingTests: [],
    readyTests: [],
    harms: [],
    deteriorated: false,
    snapshots: [],
    log: [],
    lastResult: null,
    bannerNotice: null
  };

  function getCases() {
    return Array.isArray(window.A2E_CASES) ? window.A2E_CASES : [];
  }

  function clearTimers() {
    if (appState.clockTimer) { clearInterval(appState.clockTimer); appState.clockTimer = null; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (liveEl) liveEl.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3800);
  }

  function addLog(text, kind) {
    appState.log.unshift({ t: fmtTime(appState.elapsedSec), text: text, kind: kind || "info" });
    if (appState.log.length > 40) appState.log.pop();
  }

  function recordSnapshot(label) {
    var n = computeNEWS2(appState.obs, { rr: true, spo2: true, sbp: true, hr: true, acvpu: true, temp: true });
    var snap = {
      t: fmtTime(appState.elapsedSec),
      sec: appState.elapsedSec,
      label: label,
      rr: appState.obs.rr,
      spo2: appState.obs.spo2,
      sbp: appState.obs.sbp,
      dbp: appState.obs.dbp,
      hr: appState.obs.hr,
      acvpu: appState.obs.acvpu,
      temp: appState.obs.temp,
      news2: n.total,
      band: n.band
    };
    var last = appState.snapshots[appState.snapshots.length - 1];
    if (last && last.rr === snap.rr && last.spo2 === snap.spo2 && last.sbp === snap.sbp &&
        last.hr === snap.hr && last.acvpu === snap.acvpu && last.news2 === snap.news2 && appState.snapshots.length > 1) {
      return;
    }
    appState.snapshots.push(snap);
  }

  /* -------------------------------------------------------------------------
     Context passed into case action callbacks
     ------------------------------------------------------------------------- */
  var actionCtx = {
    computeNEWS2: computeNEWS2,
    calcMAP: calcMAP,
    measureAll: function (st) {
      st.measured.rr = true; st.measured.spo2 = true; st.measured.sbp = true;
      st.measured.hr = true; st.measured.acvpu = true; st.measured.temp = true;
    },
    scheduleTest: function (st, cfg) {
      var exists = st.pendingTests.some(function (t) { return t.id === cfg.id; }) ||
                   st.readyTests.some(function (t) { return t.id === cfg.id; });
      if (exists) return;
      st.pendingTests.push({
        id: cfg.id,
        name: cfg.name,
        remainingSec: cfg.delaySec || 6,
        clinLabel: cfg.clinLabel || "3 min",
        summary: cfg.summary,
        rows: cfg.rows || [],
        onReady: cfg.onReady || null
      });
    },
    triggerHarm: function (st, detail) {
      st.harms.push({ t: fmtTime(st.elapsedSec), detail: detail });
    }
  };

  /* -------------------------------------------------------------------------
     Case lifecycle
     ------------------------------------------------------------------------- */
  function startCase(caseId) {
    var cases = getCases();
    var c = null;
    for (var i = 0; i < cases.length; i++) {
      if (cases[i].id === caseId) { c = cases[i]; break; }
    }
    if (!c) return;

    clearTimers();
    appState.view = "active";
    appState.caseObj = c;
    appState.activeTab = "A";
    appState.searchQuery = "";
    appState.elapsedSec = 0;
    appState.monitorExpanded = window.innerWidth > 640 && window.innerHeight > 500; /* S-247: compact on short landscape phones */
    appState.showNewsDrawer = false;
    appState.showTrendPanel = false;
    appState.showTestsPanel = false;
    appState.sbarOpen = false;
    appState.sbarChecks = {};
    appState.sbarDelivered = false;
    appState.sbarResponse = "";
    appState.obs = JSON.parse(JSON.stringify(c.initialObs));
    appState.measured = { rr: true, spo2: true, sbp: true, hr: true, acvpu: true, temp: true };
    appState.doneActions = {};
    appState.flags = {};
    appState.activeChips = {};
    appState.pendingTests = [];
    appState.readyTests = [];
    appState.harms = [];
    appState.deteriorated = false;
    appState.snapshots = [];
    appState.log = [];
    appState.lastResult = null;
    appState.bannerNotice = null;

    recordSnapshot("Baseline");
    addLog("Handover received: " + c.title, "info");

    appState.clockTimer = setInterval(tickClock, 1000);
    render();
    startWaveforms();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function tickClock() {
    if (appState.view !== "active" || !appState.caseObj) return;
    appState.elapsedSec++;

    var clockEl = document.getElementById("a2eClock");
    if (clockEl) clockEl.textContent = fmtTime(appState.elapsedSec);

    var changed = false;
    /* Tick pending investigations */
    for (var i = appState.pendingTests.length - 1; i >= 0; i--) {
      var t = appState.pendingTests[i];
      t.remainingSec--;
      if (t.remainingSec <= 0) {
        appState.pendingTests.splice(i, 1);
        completeTest(t);
        changed = true;
      }
    }

    /* Update pending countdown chips in place if nothing else changed */
    if (!changed && appState.pendingTests.length > 0) {
      appState.pendingTests.forEach(function (pt) {
        var chip = document.querySelector('[data-pending-id="' + pt.id + '"]');
        if (chip) chip.textContent = pt.name + " (" + pt.remainingSec + "s)";
      });
    }

    /* Deterioration guardrail */
    var det = appState.caseObj.deterioration;
    if (det && !appState.deteriorated && appState.elapsedSec >= det.afterSec && det.check(appState)) {
      appState.deteriorated = true;
      var msg = det.apply(appState);
      recordSnapshot("Deterioration");
      addLog("Clinical deterioration: " + msg, "harm");
      appState.bannerNotice = { tone: "harm", title: "Patient deteriorating!", text: msg };
      showToast("Alert: patient deteriorating!");
      changed = true;
    }

    if (changed) render();
  }

  function completeTest(t) {
    if (typeof t.onReady === "function") t.onReady(appState);
    t.arrivedAt = fmtTime(appState.elapsedSec);
    appState.readyTests.unshift(t);
    addLog("Result ready: " + t.name + " (" + t.summary + ")", "result");
    appState.bannerNotice = { tone: "result", title: "Investigation ready: " + t.name, text: t.summary };
    showToast("Result ready: " + t.name);
  }

  function fastForwardTests() {
    if (!appState.pendingTests.length) return;
    while (appState.pendingTests.length) {
      completeTest(appState.pendingTests.shift());
    }
    appState.showTestsPanel = true;
    render();
  }

  function runAction(actionId) {
    var c = appState.caseObj;
    if (!c) return;
    var act = null;
    for (var i = 0; i < c.actions.length; i++) {
      if (c.actions[i].id === actionId) { act = c.actions[i]; break; }
    }
    if (!act) return;

    if (act.isSbar) {
      appState.activeTab = "ESC";
      appState.sbarOpen = true;
      render();
      return;
    }

    var beforeNews = computeNEWS2(appState.obs, appState.measured).total;
    var res = act.run(appState, actionCtx);
    appState.doneActions[act.id] = { t: fmtTime(appState.elapsedSec), harmful: !!act.harmful };
    appState.lastResult = res;
    appState.bannerNotice = null;

    var afterNews = computeNEWS2(appState.obs, appState.measured).total;
    if (afterNews !== beforeNews || act.harmful || act.group === "treat") {
      recordSnapshot(act.label.slice(0, 34));
    }

    addLog(res.title + ": " + res.text, res.tone || "info");
    if (res.tone === "harm") showToast("Safety alert: " + res.title);
    render();
  }

  function deliverSbar() {
    var c = appState.caseObj;
    if (!c || !c.sbar) return;
    var sbarAct = null;
    for (var i = 0; i < c.actions.length; i++) {
      if (c.actions[i].isSbar) { sbarAct = c.actions[i]; break; }
    }
    if (sbarAct) {
      sbarAct.run(appState, actionCtx);
      appState.doneActions[sbarAct.id] = { t: fmtTime(appState.elapsedSec), harmful: false };
    }
    appState.sbarDelivered = true;
    appState.sbarResponse = c.sbar.response;
    appState.lastResult = { tone: "good", title: "SBAR handover delivered to " + c.sbar.target, text: c.sbar.response };
    addLog("SBAR delivered to " + c.sbar.target, "good");
    showToast("SBAR handover delivered");
    render();
  }

  function finishCase() {
    var c = appState.caseObj;
    if (!c) return;
    /* Auto-complete any pending tests so debrief is complete */
    while (appState.pendingTests.length) {
      completeTest(appState.pendingTests.shift());
    }
    clearTimers();
    recordSnapshot("End of case");

    var summary = scoreCase();
    saveCompleted(c.id, summary);
    appState.view = "debrief";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scoreCase() {
    var c = appState.caseObj;
    var essentials = c.actions.filter(function (a) { return a.essential; });
    var doneEss = essentials.filter(function (a) { return !!appState.doneActions[a.id]; });
    var rawPct = essentials.length ? Math.round((doneEss.length / essentials.length) * 100) : 100;
    var penalty = appState.harms.length * 15;
    var pct = Math.max(0, rawPct - penalty);

    var domains = {};
    c.tabs.forEach(function (t) { domains[t.id] = { id: t.id, letter: t.letter, name: t.name, total: 0, done: 0 }; });
    essentials.forEach(function (a) {
      if (domains[a.tab]) {
        domains[a.tab].total++;
        if (appState.doneActions[a.id]) domains[a.tab].done++;
      }
    });

    return {
      pct: pct,
      doneEss: doneEss.length,
      totalEss: essentials.length,
      missed: essentials.filter(function (a) { return !appState.doneActions[a.id]; }),
      harms: appState.harms.slice(),
      domains: Object.keys(domains).map(function (k) { return domains[k]; }),
      startNews: appState.snapshots.length ? appState.snapshots[0].news2 : 0,
      endNews: appState.snapshots.length ? appState.snapshots[appState.snapshots.length - 1].news2 : 0
    };
  }

  /* -------------------------------------------------------------------------
     Live SVG ECG + SpO2 Plethysmograph Waveform Renderer
     ------------------------------------------------------------------------- */
  function ecgSample(phase) {
    /* Realistic Lead II P-QRS-T morphology over phase [0, 1) */
    var p = phase % 1;
    var y = 0;
    /* P wave */
    y += 0.14 * Math.exp(-Math.pow((p - 0.16) / 0.032, 2));
    /* Q dip */
    y -= 0.12 * Math.exp(-Math.pow((p - 0.275) / 0.011, 2));
    /* R spike */
    y += 0.95 * Math.exp(-Math.pow((p - 0.30) / 0.013, 2));
    /* S dip */
    y -= 0.24 * Math.exp(-Math.pow((p - 0.328) / 0.013, 2));
    /* T wave */
    y += 0.28 * Math.exp(-Math.pow((p - 0.54) / 0.055, 2));
    return y;
  }

  function plethSample(phase) {
    /* Arterial SpO2 pleth with systolic peak + dicrotic notch */
    var p = (phase + 0.72) % 1;
    var sys = 0.85 * Math.exp(-Math.pow((p - 0.26) / 0.095, 2));
    var dic = 0.32 * Math.exp(-Math.pow((p - 0.48) / 0.10, 2));
    return sys + dic - 0.15;
  }

  function drawWaveforms() {
    var ecgPath = document.getElementById("a2eEcgPath");
    var plethPath = document.getElementById("a2ePlethPath");
    if (!ecgPath || !plethPath || !appState.obs) return;

    var hr = Math.max(40, Math.min(180, appState.obs.hr || 80));
    var spo2 = appState.obs.spo2 || 96;
    var sbp = appState.obs.sbp || 110;
    var w = 320;
    var beatsShown = (hr / 60) * 2.6;
    var plethScale = sbp < 90 || spo2 < 90 ? 0.65 : 1.0;

    var ecgPts = [];
    var plethPts = [];
    var steps = 110;
    for (var i = 0; i <= steps; i++) {
      var x = (i / steps) * w;
      var ph = (i / steps) * beatsShown + animPhase;
      var ey = 26 - ecgSample(ph) * 18;
      var py = 26 - plethSample(ph) * 16 * plethScale;
      ecgPts.push((i === 0 ? "M" : "L") + x.toFixed(1) + " " + ey.toFixed(1));
      plethPts.push((i === 0 ? "M" : "L") + x.toFixed(1) + " " + py.toFixed(1));
    }
    ecgPath.setAttribute("d", ecgPts.join(" "));
    plethPath.setAttribute("d", plethPts.join(" "));
  }

  function startWaveforms() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (appState.view !== "active") return;
    drawWaveforms();
    if (reducedMotion) return;

    lastFrameTs = performance.now();
    function step(ts) {
      if (appState.view !== "active") { rafId = null; return; }
      var dt = Math.min(0.08, (ts - lastFrameTs) / 1000);
      lastFrameTs = ts;
      var hr = appState.obs ? Math.max(40, Math.min(180, appState.obs.hr || 80)) : 80;
      animPhase = (animPhase + dt * (hr / 60) * 0.45) % 100;
      drawWaveforms();
      rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);
  }

  /* -------------------------------------------------------------------------
     NEWS2 Sparkline SVG (for Obs Trend & Debrief)
     ------------------------------------------------------------------------- */
  function renderSparklineSvg(snapshots) {
    if (!snapshots || snapshots.length < 1) return "";
    /* S-181: taller chart on phones so the enlarged 7 and 5 threshold labels sit apart */
    var phoneSpark = window.innerWidth <= 540;
    var w = 360, h = phoneSpark ? 170 : 110, padL = phoneSpark ? 34 : 28, padR = 16, padT = phoneSpark ? 22 : 14, padB = phoneSpark ? 32 : 22;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var maxScore = 16;
    snapshots.forEach(function (s) { if (s.news2 > maxScore) maxScore = s.news2 + 2; });

    function yPos(score) { return padT + plotH - (score / maxScore) * plotH; }
    function xPos(idx) {
      if (snapshots.length === 1) return padL + plotW / 2;
      return padL + (idx / (snapshots.length - 1)) * plotW;
    }

    var pts = snapshots.map(function (s, i) { return xPos(i).toFixed(1) + "," + yPos(s.news2).toFixed(1); });
    var y7 = yPos(7).toFixed(1);
    var y5 = yPos(5).toFixed(1);

    var dots = snapshots.map(function (s, i) {
      var cx = xPos(i).toFixed(1);
      var cy = yPos(s.news2).toFixed(1);
      return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" class="a2e-spark-dot a2e-spark-dot--' + s.band + '"/>' +
        '<text x="' + cx + '" y="' + (parseFloat(cy) - (phoneSpark ? 9 : 7)).toFixed(1) + '" text-anchor="middle" class="a2e-spark-val">' + s.news2 + '</text>' +
        '<text x="' + cx + '" y="' + (h - (phoneSpark ? 8 : 5)) + '" text-anchor="middle" class="a2e-spark-time">' + esc(s.t) + '</text>';
    }).join("");

    return '<svg class="a2e-spark-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="NEWS2 score trend over time">' +
      '<line x1="' + padL + '" y1="' + y7 + '" x2="' + (w - padR) + '" y2="' + y7 + '" class="a2e-spark-thresh a2e-spark-thresh--high" stroke-dasharray="4 3"/>' +
      '<text x="' + (padL - 4) + '" y="' + (parseFloat(y7) + (phoneSpark ? -3 : 3)).toFixed(1) + '" text-anchor="end" class="a2e-spark-axis">7</text>' +
      '<line x1="' + padL + '" y1="' + y5 + '" x2="' + (w - padR) + '" y2="' + y5 + '" class="a2e-spark-thresh a2e-spark-thresh--med" stroke-dasharray="2 3"/>' +
      '<text x="' + (padL - 4) + '" y="' + (parseFloat(y5) + (phoneSpark ? 14 : 3)).toFixed(1) + '" text-anchor="end" class="a2e-spark-axis">5</text>' +
      '<polyline fill="none" class="a2e-spark-line" points="' + pts.join(" ") + '"/>' +
      dots +
      '</svg>';
  }

  /* -------------------------------------------------------------------------
     Render: Case Picker
     ------------------------------------------------------------------------- */
  function renderChooser() {
    var cases = getCases();
    var completed = loadCompleted();
    var systems = ["All", "Sepsis", "Respiratory", "Allergy", "Metabolic", "Cardiac"];

    var filtersHtml = systems.map(function (sys) {
      var count = sys === "All" ? cases.length : cases.filter(function (c) { return c.system === sys; }).length;
      var active = appState.filter === sys;
      return '<button type="button" class="a2e-filter-pill' + (active ? " is-active" : "") + '" data-filter="' + esc(sys) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        esc(sys) + ' <span class="a2e-pill-count">' + count + '</span></button>';
    }).join("");

    var visible = appState.filter === "All" ? cases : cases.filter(function (c) { return c.system === appState.filter; });

    var cardsHtml = visible.map(function (c) {
      var done = completed[c.id];
      var news = computeNEWS2(c.initialObs);
      var scaleTag = c.initialObs.spo2Scale === 2 ? '<span class="a2e-badge a2e-badge--scale2">NEWS2 Scale 2</span>' : "";
      var statusBadge = done
        ? '<span class="a2e-badge a2e-badge--done">Completed · Best ' + done.pct + '%</span>'
        : '<span class="a2e-badge a2e-badge--new">Not started</span>';

      return '<article class="a2e-case-card">' +
        '<div class="a2e-case-top">' +
          '<span class="a2e-case-num">Case ' + c.number + ' · ' + esc(c.system) + '</span>' +
          '<div class="a2e-case-badges">' + scaleTag + statusBadge + '</div>' +
        '</div>' +
        '<h2 class="a2e-case-title">' + esc(c.title) + '</h2>' +
        '<p class="a2e-case-meta">' + esc(c.setting) + ' · ' + esc(c.estTime) + ' · Start NEWS2 ' + news.total + ' (' + esc(news.bandLabel) + ')</p>' +
        '<p class="a2e-case-summary">' + esc(c.summary) + '</p>' +
        '<div class="a2e-case-foot">' +
          '<span class="a2e-case-level">' + esc(c.level) + '</span>' +
          '<button type="button" class="a2e-btn a2e-btn--primary" data-start-case="' + esc(c.id) + '">' + (done ? "Practise again" : "Start case") + '</button>' +
        '</div>' +
      '</article>';
    }).join("");

    var doneCount = Object.keys(completed).length;

    return '<section class="a2e-chooser" aria-label="Choose an A to E scenario">' +
      '<div class="a2e-chooser-head">' +
        '<div>' +
          '<p class="a2e-chooser-kicker">6 acute ward & ED scenarios · ' + doneCount + ' of ' + cases.length + ' completed</p>' +
          '<p class="a2e-chooser-intro">Work systematically through Airway, Breathing, Circulation, Disability, Exposure and SBAR escalation. Monitor live ECG/SpO2 waveforms, RCP NEWS2 (Scale 1 & Scale 2), timed investigations and clinical safety guardrails.</p>' +
        '</div>' +
      '</div>' +
      '<div class="a2e-filter-bar" role="group" aria-label="Filter cases by clinical system">' + filtersHtml + '</div>' +
      '<div class="a2e-chooser-grid">' + cardsHtml + '</div>' +
    '</section>';
  }

  /* -------------------------------------------------------------------------
     Render: Sticky Bedside Monitor (Compact Mobile + Expandable Waveforms)
     ------------------------------------------------------------------------- */
  function renderMonitor() {
    var c = appState.caseObj;
    var o = appState.obs;
    var n = computeNEWS2(o, appState.measured);
    var map = calcMAP(o.sbp, o.dbp);
    var scaleText = o.spo2Scale === 2 ? "Scale 2 (88 to 92%)" : "Scale 1 (94 to 98%)";

    var chips = Object.keys(appState.activeChips).map(function (k) {
      return '<span class="a2e-active-chip">' + esc(appState.activeChips[k]) + '</span>';
    }).join("");

    var pendingChips = appState.pendingTests.map(function (pt) {
      return '<span class="a2e-pending-chip" data-pending-id="' + esc(pt.id) + '">' + esc(pt.name) + ' (' + pt.remainingSec + 's)</span>';
    }).join("");

    var newsDrawerHtml = "";
    if (appState.showNewsDrawer) {
      var rows = [
        { k: "Resp rate", v: o.rr + " /min", p: n.breakdown.rr },
        { k: "SpO2 (" + scaleText + ")", v: o.spo2 + "%", p: n.breakdown.spo2 },
        { k: "Air or Oxygen", v: o.onOxygen ? o.o2Label : "Room air", p: n.breakdown.o2 },
        { k: "Systolic BP", v: o.sbp + "/" + o.dbp + " mmHg", p: n.breakdown.sbp },
        { k: "Heart rate", v: o.hr + " /min", p: n.breakdown.hr },
        { k: "Consciousness (ACVPU)", v: o.acvpu, p: n.breakdown.acvpu },
        { k: "Temperature", v: o.temp.toFixed(1) + " °C", p: n.breakdown.temp }
      ];
      newsDrawerHtml = '<div class="a2e-news-drawer" role="region" aria-label="RCP NEWS2 parameter breakdown">' +
        '<div class="a2e-drawer-head">' +
          '<strong>RCP NEWS2 (2017) Breakdown · ' + esc(scaleText) + '</strong>' +
          '<button type="button" class="a2e-btn-mini" data-toggle-news="1">Close</button>' +
        '</div>' +
        '<table class="a2e-news-table"><thead><tr><th>Parameter</th><th>Current</th><th>Score</th></tr></thead><tbody>' +
        rows.map(function (r) {
          var cls = r.p >= 3 ? "is-high" : (r.p >= 1 ? "is-med" : "is-zero");
          return '<tr><td>' + esc(r.k) + '</td><td>' + esc(r.v) + '</td><td><span class="a2e-pt-pill ' + cls + '">' + r.p + '</span></td></tr>';
        }).join("") +
        '</tbody></table>' +
        '<p class="a2e-news-resp"><strong>' + esc(n.bandLabel) + ' (Total ' + n.total + '):</strong> ' + esc(n.response) + '</p>' +
      '</div>';
    }

    return '<section class="a2e-monitor' + (appState.monitorExpanded ? " is-expanded" : " is-compact") + (appState.showNewsDrawer ? " has-drawer" : "") + '" aria-label="Live bedside patient monitor">' +
      /* Compact top strip (always visible, sticky on phone) */
      '<div class="a2e-mon-top">' +
        '<div class="a2e-mon-ident">' +
          '<button type="button" class="a2e-btn-mini a2e-btn-back" data-go-chooser="1">All cases</button>' +
          '<span class="a2e-mon-case">Case ' + c.number + ': ' + esc(c.title) + '</span>' +
          '<span class="a2e-mon-clock" id="a2eClock">' + fmtTime(appState.elapsedSec) + '</span>' +
        '</div>' +
        '<div class="a2e-mon-controls">' +
          '<button type="button" class="a2e-news-pill a2e-news-pill--' + n.band + '" data-toggle-news="1" aria-expanded="' + (appState.showNewsDrawer ? "true" : "false") + '">' +
            'NEWS2 <strong>' + n.total + '</strong> · ' + esc(n.bandLabel) + (o.spo2Scale === 2 ? ' · Scale 2' : '') +
          '</button>' +
          '<button type="button" class="a2e-btn-mini a2e-mon-toggle" data-toggle-monitor="1" aria-expanded="' + (appState.monitorExpanded ? "true" : "false") + '">' +
            (appState.monitorExpanded ? "Compact view" : "Expand monitor & waveforms") +
          '</button>' +
        '</div>' +
      '</div>' +

      /* Compact 1-row quick vitals strip (shown on mobile when collapsed) */
      '<div class="a2e-mon-strip" aria-label="Compact vital signs">' +
        '<span class="a2e-strip-item' + (n.breakdown.rr >= 2 ? " is-alert" : "") + '"><b>RR</b> ' + o.rr + '</span>' +
        '<span class="a2e-strip-item' + (n.breakdown.spo2 >= 2 ? " is-alert" : "") + '"><b>SpO2</b> ' + o.spo2 + '%</span>' +
        '<span class="a2e-strip-item' + (n.breakdown.sbp >= 2 ? " is-alert" : "") + '"><b>BP</b> ' + o.sbp + '/' + o.dbp + '</span>' +
        '<span class="a2e-strip-item' + (n.breakdown.hr >= 2 ? " is-alert" : "") + '"><b>HR</b> ' + o.hr + '</span>' +
        '<span class="a2e-strip-item' + (n.breakdown.acvpu >= 3 ? " is-alert" : "") + '"><b>ACVPU</b> ' + esc(o.acvpu) + '</span>' +
      '</div>' +

      /* Expanded monitor body: live waveforms + full vital tiles + active chips */
      '<div class="a2e-mon-body">' +
        '<div class="a2e-waves">' +
          '<div class="a2e-wave-box">' +
            '<div class="a2e-wave-label"><span>Lead II ECG</span><strong>' + o.hr + ' /min</strong></div>' +
            '<svg class="a2e-wave-svg" viewBox="0 0 320 42" preserveAspectRatio="none" aria-hidden="true">' +
              '<line x1="0" y1="26" x2="320" y2="26" class="a2e-wave-grid" stroke-dasharray="3 4"/>' +
              '<path id="a2eEcgPath" class="a2e-wave-ecg" d=""/>' +
            '</svg>' +
          '</div>' +
          '<div class="a2e-wave-box">' +
            '<div class="a2e-wave-label"><span>SpO2 Pleth · ' + esc(scaleText) + '</span><strong>' + o.spo2 + '%</strong></div>' +
            '<svg class="a2e-wave-svg" viewBox="0 0 320 42" preserveAspectRatio="none" aria-hidden="true">' +
              '<line x1="0" y1="26" x2="320" y2="26" class="a2e-wave-grid" stroke-dasharray="3 4"/>' +
              '<path id="a2ePlethPath" class="a2e-wave-pleth" d=""/>' +
            '</svg>' +
          '</div>' +
        '</div>' +

        '<div class="a2e-vitals-grid">' +
          vitalTile("RR", o.rr + " <small>/min</small>", "Resp rate", n.breakdown.rr) +
          vitalTile("SpO2", o.spo2 + "<small>%</small>", o.o2Label, n.breakdown.spo2) +
          vitalTile("BP", o.sbp + "/" + o.dbp, "MAP " + map + " mmHg", n.breakdown.sbp) +
          vitalTile("HR", o.hr + " <small>/min</small>", "Sinus rhythm", n.breakdown.hr) +
          vitalTile("Temp", o.temp.toFixed(1) + "<small> °C</small>", "Core", n.breakdown.temp) +
          vitalTile("ACVPU", esc(o.acvpu), o.gcs || "Consciousness", n.breakdown.acvpu) +
        '</div>' +

        (chips || pendingChips ? '<div class="a2e-chips-row">' + chips + pendingChips +
          (appState.pendingTests.length ? '<button type="button" class="a2e-btn-mini" data-fast-forward="1">Get pending results now</button>' : '') +
        '</div>' : '') +
      '</div>' +

      newsDrawerHtml +
    '</section>';
  }

  function vitalTile(label, valHtml, sub, pts) {
    var cls = pts >= 3 ? "is-high" : (pts >= 1 ? "is-med" : "is-ok");
    return '<div class="a2e-vital ' + cls + '">' +
      '<div class="a2e-vital-top"><span class="a2e-vital-lbl">' + esc(label) + '</span><span class="a2e-vital-pt">+' + pts + '</span></div>' +
      '<div class="a2e-vital-val">' + valHtml + '</div>' +
      '<div class="a2e-vital-sub">' + esc(sub) + '</div>' +
    '</div>';
  }

  /* -------------------------------------------------------------------------
     Render: Interactive SBAR Builder
     ------------------------------------------------------------------------- */
  function renderSbarPanel() {
    var c = appState.caseObj;
    if (!c || !c.sbar) return "";
    var sbar = c.sbar;
    var o = appState.obs;
    var n = computeNEWS2(o, appState.measured);

    var gaps = sbar.gaps.filter(function (g) { return !appState.flags[g.flag]; });
    var gapsHtml = gaps.length
      ? '<div class="a2e-sbar-gaps"><strong>Unchecked / pending items registrar may ask for:</strong><ul>' +
          gaps.map(function (g) { return '<li>' + esc(g.label) + '</li>'; }).join("") +
        '</ul></div>'
      : '<p class="a2e-sbar-ready">All key clinical checks and initial treatments completed before handover.</p>';

    var checksHtml = sbar.checklist.map(function (item, idx) {
      var checked = !!appState.sbarChecks[idx];
      return '<label class="a2e-sbar-check">' +
        '<input type="checkbox" data-sbar-check="' + idx + '"' + (checked ? " checked" : "") + '>' +
        '<span>' + esc(item) + '</span>' +
      '</label>';
    }).join("");

    return '<div class="a2e-sbar-card" role="region" aria-label="Interactive SBAR escalation builder">' +
      '<div class="a2e-sbar-head">' +
        '<h3>SBAR Handover: ' + esc(sbar.target) + '</h3>' +
        '<button type="button" class="a2e-btn-mini" data-close-sbar="1">Hide SBAR</button>' +
      '</div>' +
      '<div class="a2e-sbar-grid">' +
        '<div class="a2e-sbar-row"><span class="a2e-sbar-letter">S</span><div><strong>Situation:</strong> ' + esc(sbar.situation) + '</div></div>' +
        '<div class="a2e-sbar-row"><span class="a2e-sbar-letter">B</span><div><strong>Background:</strong> ' + esc(sbar.background) + '</div></div>' +
        '<div class="a2e-sbar-row"><span class="a2e-sbar-letter">A</span><div><strong>Assessment (live):</strong> NEWS2 ' + n.total + ' (' + esc(n.bandLabel) + (o.spo2Scale === 2 ? ', Scale 2' : '') + '). RR ' + o.rr + ', SpO2 ' + o.spo2 + '% (' + esc(o.o2Label) + '), BP ' + o.sbp + '/' + o.dbp + ' (MAP ' + calcMAP(o.sbp, o.dbp) + '), HR ' + o.hr + ', ACVPU ' + esc(o.acvpu) + ', Temp ' + o.temp.toFixed(1) + ' °C.</div></div>' +
        '<div class="a2e-sbar-row"><span class="a2e-sbar-letter">R</span><div><strong>Recommendation:</strong> Tick your key handover points below and deliver handover.</div></div>' +
      '</div>' +
      gapsHtml +
      '<div class="a2e-sbar-checks">' + checksHtml + '</div>' +
      (appState.sbarDelivered
        ? '<div class="a2e-sbar-reply"><strong>Senior advice received:</strong> ' + esc(appState.sbarResponse) + '</div>'
        : '<button type="button" class="a2e-btn a2e-btn--primary" data-deliver-sbar="1">Deliver SBAR handover</button>') +
    '</div>';
  }

  /* -------------------------------------------------------------------------
     Render: Active Simulation Workspace
     ------------------------------------------------------------------------- */
  function matchActions(query) {
    var q = (query || "").trim().toLowerCase();
    var c = appState.caseObj;
    if (!q) return c.actions.filter(function (a) { return a.tab === appState.activeTab; });
    var tokens = q.split(/\s+/);
    return c.actions.filter(function (a) {
      var hay = (a.label + " " + a.sub + " " + (a.keywords || []).join(" ") + " " + a.tab).toLowerCase();
      return tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
    });
  }

  function renderActive() {
    var c = appState.caseObj;
    var actions = matchActions(appState.searchQuery);
    var isSearching = appState.searchQuery.trim().length > 0;

    var tabsHtml = c.tabs.map(function (t) {
      var essInTab = c.actions.filter(function (a) { return a.tab === t.id && a.essential; });
      var doneInTab = essInTab.filter(function (a) { return !!appState.doneActions[a.id]; });
      var active = !isSearching && appState.activeTab === t.id;
      return '<button type="button" class="a2e-tab' + (active ? " is-active" : "") + '" data-tab="' + esc(t.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="a2e-tab-letter">' + esc(t.letter) + '</span>' +
        '<span class="a2e-tab-name">' + esc(t.name) + '</span>' +
        '<span class="a2e-tab-prog">' + doneInTab.length + '/' + essInTab.length + '</span>' +
      '</button>';
    }).join("");

    var actionsHtml = actions.length
      ? actions.map(function (a) {
          var done = appState.doneActions[a.id];
          var grpLabel = a.group === "assess" ? "Assess" : (a.group === "investigate" ? "Test" : (a.group === "escalate" ? "Escalate" : "Treat"));
          return '<button type="button" class="a2e-act-btn' + (done ? (done.harmful ? " is-harm" : " is-done") : "") + '" data-action="' + esc(a.id) + '">' +
            '<span class="a2e-act-main">' +
              '<span class="a2e-act-title">' + esc(a.label) + '</span>' +
              '<span class="a2e-act-sub">' + esc(a.sub) + '</span>' +
            '</span>' +
            '<span class="a2e-act-meta">' +
              (isSearching ? '<span class="a2e-act-tag">' + esc(a.tab) + '</span>' : '') +
              '<span class="a2e-act-grp">' + (done ? (done.harmful ? "Harm · " + done.t : "Done · " + done.t) : grpLabel) + '</span>' +
            '</span>' +
          '</button>';
        }).join("")
      : '<p class="a2e-empty-note">No actions match "' + esc(appState.searchQuery) + '". Try searching for oxygen, fluid, ABG, adrenaline, furosemide or SBAR.</p>';

    var resultHtml = "";
    if (appState.bannerNotice) {
      resultHtml += '<div class="a2e-feedback a2e-feedback--' + esc(appState.bannerNotice.tone) + '" role="alert">' +
        '<strong>' + esc(appState.bannerNotice.title) + '</strong>' +
        '<p>' + esc(appState.bannerNotice.text) + '</p>' +
      '</div>';
    }
    if (appState.lastResult) {
      resultHtml += '<div class="a2e-feedback a2e-feedback--' + esc(appState.lastResult.tone || "info") + '">' +
        '<strong>' + esc(appState.lastResult.title) + '</strong>' +
        '<p>' + esc(appState.lastResult.text) + '</p>' +
      '</div>';
    }

    /* Collapsible Obs Trend Panel */
    var trendHtml = "";
    if (appState.showTrendPanel) {
      trendHtml = '<div class="a2e-panel-box">' +
        renderSparklineSvg(appState.snapshots) +
        '<div class="a2e-table-scroll"><table class="a2e-trend-table">' +
          '<thead><tr><th>Time</th><th>Event</th><th>RR</th><th>SpO2</th><th>BP</th><th>HR</th><th>NEWS2</th></tr></thead>' +
          '<tbody>' + appState.snapshots.map(function (s) {
            return '<tr><td>' + esc(s.t) + '</td><td>' + esc(s.label) + '</td><td>' + s.rr + '</td><td>' + s.spo2 + '%</td><td>' + s.sbp + '/' + s.dbp + '</td><td>' + s.hr + '</td><td><strong>' + s.news2 + '</strong></td></tr>';
          }).join("") + '</tbody>' +
        '</table></div>' +
      '</div>';
    }

    /* Collapsible Investigations Drawer */
    var testsHtml = "";
    if (appState.showTestsPanel) {
      if (!appState.readyTests.length && !appState.pendingTests.length) {
        testsHtml = '<div class="a2e-panel-box"><p class="a2e-empty-note">No investigations ordered yet. Use the B or C tabs or search bar to request ABG, VBG, bloods, ECG or CXR.</p></div>';
      } else {
        testsHtml = '<div class="a2e-panel-box">' +
          (appState.pendingTests.length
            ? '<div class="a2e-pending-bar">Pending: ' + appState.pendingTests.map(function (p) { return esc(p.name) + " (" + p.remainingSec + "s)"; }).join(", ") +
              ' <button type="button" class="a2e-btn-mini" data-fast-forward="1">Get now</button></div>'
            : '') +
          appState.readyTests.map(function (t) {
            return '<div class="a2e-test-card">' +
              '<div class="a2e-test-head"><strong>' + esc(t.name) + '</strong><span>Ready at ' + esc(t.arrivedAt) + '</span></div>' +
              '<table class="a2e-test-table"><tbody>' + t.rows.map(function (r) {
                var flg = r.flag && r.flag !== "NORMAL" ? '<span class="a2e-flag-tag a2e-flag-tag--' + esc(r.flag.toLowerCase()) + '">' + esc(r.flag) + '</span>' : "";
                return '<tr><td>' + esc(r.k) + '</td><td><strong>' + esc(r.v) + '</strong> ' + flg + '</td></tr>';
              }).join("") + '</tbody></table>' +
            '</div>';
          }).join("") +
        '</div>';
      }
    }

    return renderMonitor() +
      '<div class="a2e-workspace">' +
        '<details class="a2e-handover" open>' +
          '<summary><span><strong>Handover:</strong> ' + esc(c.title) + '</span><span class="a2e-about-kicker">' + esc(c.setting) + '</span></summary>' +
          '<p>' + esc(c.handover) + '</p>' +
        '</details>' +

        '<div class="a2e-util-bar">' +
          '<button type="button" class="a2e-util-btn' + (appState.showTrendPanel ? " is-active" : "") + '" data-toggle-trend="1" aria-expanded="' + (appState.showTrendPanel ? "true" : "false") + '">' +
            'Obs trend (' + appState.snapshots.length + ')' +
          '</button>' +
          '<button type="button" class="a2e-util-btn' + (appState.showTestsPanel ? " is-active" : "") + '" data-toggle-tests="1" aria-expanded="' + (appState.showTestsPanel ? "true" : "false") + '">' +
            'Investigations (' + appState.readyTests.length + (appState.pendingTests.length ? ' + ' + appState.pendingTests.length + ' pending' : '') + ')' +
          '</button>' +
          '<button type="button" class="a2e-btn a2e-btn--finish" data-finish-case="1">Finish &amp; Debrief</button>' +
        '</div>' +

        trendHtml +
        testsHtml +
        resultHtml +

        '<div class="a2e-search-wrap">' +
          '<label class="visually-hidden" for="a2eSearch">Search clinical actions</label>' +
          '<input id="a2eSearch" type="search" class="a2e-search-input" placeholder="What would you do? (e.g. oxygen, ABG, fluid, adrenaline, SBAR)" value="' + esc(appState.searchQuery) + '" autocomplete="off">' +
          (appState.searchQuery ? '<button type="button" class="a2e-btn-mini" data-clear-search="1">Clear</button>' : '') +
        '</div>' +

        '<div class="a2e-tabs" role="tablist" aria-label="ABCDE assessment sections">' + tabsHtml + '</div>' +

        (appState.activeTab === "ESC" && appState.sbarOpen ? renderSbarPanel() : "") +

        '<div class="a2e-actions-list">' + actionsHtml + '</div>' +
      '</div>';
  }

  /* -------------------------------------------------------------------------
     Render: Debrief View
     ------------------------------------------------------------------------- */
  function renderDebrief() {
    var c = appState.caseObj;
    var s = scoreCase();
    var cases = getCases();
    var nextCase = null;
    for (var i = 0; i < cases.length; i++) {
      if (cases[i].id === c.id && i + 1 < cases.length) { nextCase = cases[i + 1]; break; }
    }

    var grade = s.pct >= 85 && !s.harms.length ? "Strong acute management"
      : (s.pct >= 65 ? "Safe core structure, review missed steps" : "Needs targeted review of critical steps");

    var domainsHtml = s.domains.map(function (d) {
      var ratio = d.total ? Math.round((d.done / d.total) * 100) : 100;
      return '<div class="a2e-dom-row">' +
        '<span class="a2e-dom-lbl"><strong>' + esc(d.letter) + '</strong> ' + esc(d.name) + '</span>' +
        '<div class="a2e-dom-bar"><div class="a2e-dom-fill" style="width:' + ratio + '%"></div></div>' +
        '<span class="a2e-dom-num">' + d.done + '/' + d.total + '</span>' +
      '</div>';
    }).join("");

    var safetyHtml = "";
    if (s.harms.length) {
      safetyHtml += '<div class="a2e-safety-box is-harm"><h3>Critical safety flags triggered (' + s.harms.length + ')</h3><ul>' +
        s.harms.map(function (h) { return '<li><strong>' + esc(h.t) + ':</strong> ' + esc(h.detail) + '</li>'; }).join("") +
      '</ul></div>';
    } else {
      safetyHtml += '<div class="a2e-safety-box is-safe"><h3>No harmful interventions triggered</h3><p>You avoided every high-risk distractor in this scenario.</p></div>';
    }

    if (s.missed.length) {
      safetyHtml += '<div class="a2e-safety-box is-missed"><h3>Key essential steps missed (' + s.missed.length + ')</h3><ul>' +
        s.missed.map(function (m) { return '<li><strong>[' + esc(m.tab) + ']</strong> ' + esc(m.label) + '</li>'; }).join("") +
      '</ul></div>';
    }

    return '<section class="a2e-debrief" aria-label="Case debrief">' +
      '<div class="a2e-debrief-hero">' +
        '<div class="a2e-debrief-score">' +
          '<span class="a2e-score-big">' + s.pct + '%</span>' +
          '<span class="a2e-score-lbl">' + esc(grade) + '</span>' +
        '</div>' +
        '<div class="a2e-debrief-stats">' +
          '<div><span>Case</span><strong>Case ' + c.number + ': ' + esc(c.title) + '</strong></div>' +
          '<div><span>Time</span><strong>' + fmtTime(appState.elapsedSec) + '</strong></div>' +
          '<div><span>Essential actions</span><strong>' + s.doneEss + ' of ' + s.totalEss + '</strong></div>' +
          '<div><span>NEWS2 trajectory</span><strong>' + s.startNews + ' -> ' + s.endNews + '</strong></div>' +
        '</div>' +
      '</div>' +

      '<div class="a2e-debrief-section">' +
        '<h3>A to E Domain Breakdown</h3>' +
        '<div class="a2e-dom-grid">' + domainsHtml + '</div>' +
      '</div>' +

      safetyHtml +

      '<div class="a2e-debrief-section">' +
        '<h3>NEWS2 Trajectory &amp; Key Timeline</h3>' +
        renderSparklineSvg(appState.snapshots) +
        '<ul class="a2e-timeline">' + appState.log.slice().reverse().slice(0, 14).map(function (item) {
          return '<li class="a2e-tl-item is-' + esc(item.kind) + '"><span class="a2e-tl-t">' + esc(item.t) + '</span><span>' + esc(item.text) + '</span></li>';
        }).join("") + '</ul>' +
      '</div>' +

      '<div class="a2e-debrief-section">' +
        '<h3>UK Guideline Takeaways</h3>' +
        '<ul class="a2e-takeaways">' + c.debrief.takeaways.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' +
        '<p class="a2e-refs"><strong>References:</strong> ' + esc(c.debrief.references.join(" · ")) + '</p>' +
      '</div>' +

      '<div class="a2e-debrief-actions">' +
        '<button type="button" class="a2e-btn" data-start-case="' + esc(c.id) + '">Try this case again</button>' +
        '<button type="button" class="a2e-btn" data-go-chooser="1">All 6 cases</button>' +
        (nextCase ? '<button type="button" class="a2e-btn a2e-btn--primary" data-start-case="' + esc(nextCase.id) + '">Next case: ' + esc(nextCase.title) + '</button>' : '') +
      '</div>' +
    '</section>';
  }

  /* -------------------------------------------------------------------------
     Main Render & Event Binding
     ------------------------------------------------------------------------- */
  function render() {
    if (!rootEl) return;
    var activeSearch = document.activeElement && document.activeElement.id === "a2eSearch";
    var selStart = activeSearch ? document.activeElement.selectionStart : null;

    if (appState.view === "chooser") rootEl.innerHTML = renderChooser();
    else if (appState.view === "active") rootEl.innerHTML = renderActive();
    else rootEl.innerHTML = renderDebrief();

    if (activeSearch) {
      var input = document.getElementById("a2eSearch");
      if (input) {
        input.focus();
        if (selStart !== null) input.setSelectionRange(selStart, selStart);
      }
    }

    if (appState.view === "active") drawWaveforms();
  }

  function bindEvents() {
    rootEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;

      if (btn.dataset.filter) {
        appState.filter = btn.dataset.filter;
        render();
      } else if (btn.dataset.startCase) {
        startCase(btn.dataset.startCase);
      } else if (btn.dataset.goChooser) {
        clearTimers();
        appState.view = "chooser";
        render();
      } else if (btn.dataset.tab) {
        appState.activeTab = btn.dataset.tab;
        appState.searchQuery = "";
        render();
      } else if (btn.dataset.action) {
        runAction(btn.dataset.action);
      } else if (btn.dataset.toggleMonitor) {
        appState.monitorExpanded = !appState.monitorExpanded;
        render();
      } else if (btn.dataset.toggleNews) {
        appState.showNewsDrawer = !appState.showNewsDrawer;
        render();
      } else if (btn.dataset.toggleTrend) {
        appState.showTrendPanel = !appState.showTrendPanel;
        render();
      } else if (btn.dataset.toggleTests) {
        appState.showTestsPanel = !appState.showTestsPanel;
        render();
      } else if (btn.dataset.fastForward) {
        fastForwardTests();
      } else if (btn.dataset.clearSearch) {
        appState.searchQuery = "";
        render();
      } else if (btn.dataset.closeSbar) {
        appState.sbarOpen = false;
        render();
      } else if (btn.dataset.deliverSbar) {
        deliverSbar();
      } else if (btn.dataset.finishCase) {
        finishCase();
      }
    });

    rootEl.addEventListener("input", function (e) {
      if (e.target && e.target.id === "a2eSearch") {
        appState.searchQuery = e.target.value;
        render();
      }
    });

    rootEl.addEventListener("change", function (e) {
      if (e.target && e.target.dataset && e.target.dataset.sbarCheck !== undefined) {
        appState.sbarChecks[e.target.dataset.sbarCheck] = e.target.checked;
      }
    });
  }

  function init() {
    rootEl = document.getElementById("a2eApp");
    toastEl = document.getElementById("a2eToast");
    liveEl = document.getElementById("a2eLive");
    if (!rootEl) return;
    bindEvents();
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
