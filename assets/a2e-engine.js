/* The Physio Lab: A to E (ABCDE) Acute Assessment Scenarios Engine v3 (CPX Tycoon Edition).
   Loads cases from window.A2E_CASES (assets/a2e-cases.js).
   Features: collapsible top briefing + 10:00 station countdown timer (pause/reset/1-min warning),
   interactive 2D vector SVG patient viewport with posture controls and timed body-map exam rings,
   live animated ECG/SpO2 bedside monitor (sticky compact on mobile, unpinned on short screens),
   RCP NEWS2 (2017) Scale 1 & Scale 2 breakdown, Obs Trend SVG sparkline, interactive SBAR builder,
   timed investigations, and granular OSCE-style ABCDE checklist debrief. */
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
      band: band,
      bandLabel: bandLabel,
      response: response,
      breakdown: {
        rr: pts.rr || 0,
        spo2: pts.spo2 || 0,
        o2: pts.o2 || 0,
        sbp: pts.sbp || 0,
        hr: pts.hr || 0,
        acvpu: pts.acvpu || 0,
        temp: pts.temp || 0
      }
    };
  }

  function calcMAP(sbp, dbp) { return Math.round((sbp + 2 * dbp) / 3); }

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadCompleted() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveCompleted(caseId, summary) {
    try {
      var cur = loadCompleted();
      var prev = cur[caseId];
      if (prev && typeof prev.pct === "number" && typeof summary.pct === "number" && prev.pct > summary.pct) {
        summary = Object.assign({}, summary, { pct: prev.pct, band: prev.band || summary.band });
      }
      cur[caseId] = summary;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cur));
    } catch (e) {}
  }

  function getCases() {
    return Array.isArray(window.A2E_CASES) ? window.A2E_CASES : [];
  }

  /* -------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------- */
  var appState = {
    view: "chooser",
    filter: "All",
    caseObj: null,
    obs: null,
    measured: null,
    flags: null,
    doneActions: null,
    activeChips: null,
    pendingTests: [],
    readyTests: [],
    harms: [],
    log: [],
    snapshots: [],
    activeTab: "A",
    searchQuery: "",
    feedback: null,
    monitorExpanded: false,
    showNewsDrawer: false,
    showTrendPanel: false,
    showTestsPanel: false,
    sbarOpen: false,
    sbarChecks: {},
    sbarDelivered: false,
    sbarResponse: "",
    debriefCopied: false,
    copyTimer: null,
    // CPX Tycoon state
    briefingOpen: true,
    stationSec: 600,
    elapsedSec: 0,
    timerPaused: false,
    oneMinWarned: false,
    timeUp: false,
    instantMode: false,
    posture: "supine",
    posturePending: null, // { target, startedAt, durationMs }
    postureApplied: {},
    examinedZones: {}, // zoneId -> zoneObj
    examFindings: [],  // newest first
    activeExam: null,  // { zoneId, startedAt, durationMs }
    deteriorationStage: 0,
    showActionLog: false,
    restartConfirm: false,
    leaveConfirm: false
  };

  /* Reload resume: the active case is kept in sessionStorage (this tab only) so an accidental reload does not lose the attempt. */
  var SESSION_KEY = "physiolab:v2:a2e.session";
  var SESSION_FIELDS = ["obs", "measured", "flags", "doneActions", "activeChips", "pendingTests", "readyTests", "harms", "log", "snapshots", "activeTab", "searchQuery", "feedback", "monitorExpanded", "showNewsDrawer", "showTrendPanel", "showTestsPanel", "sbarOpen", "sbarChecks", "sbarDelivered", "sbarResponse", "briefingOpen", "stationSec", "elapsedSec", "oneMinWarned", "timeUp", "instantMode", "posture", "postureApplied", "examinedZones", "examFindings", "deteriorationStage", "showActionLog"];

  function stripTestFns(list) {
    return (list || []).map(function (t) {
      var o = {};
      Object.keys(t).forEach(function (k) { if (typeof t[k] !== "function") o[k] = t[k]; });
      return o;
    });
  }

  function saveSession() {
    try {
      if (appState.view !== "active" || !appState.caseObj) { sessionStorage.removeItem(SESSION_KEY); return; }
      var data = { v: 1, caseId: appState.caseObj.id, savedAt: Date.now(), timerPaused: !!appState.timerPaused };
      SESSION_FIELDS.forEach(function (k) { data[k] = appState[k]; });
      data.pendingTests = stripTestFns(appState.pendingTests);
      data.readyTests = stripTestFns(appState.readyTests);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function clearSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  /* Pending or ready investigations carry an onReady callback that cannot be saved. Find it again by asking the case actions which test they schedule (on a scratch copy, so nothing changes). */
  function findTestCallback(testId) {
    var c = appState.caseObj;
    if (!c || !c.actions) return null;
    var found = null;
    var ctx = {};
    Object.keys(actionCtx).forEach(function (k) { ctx[k] = actionCtx[k]; });
    ctx.scheduleTest = function (st, cfg) { if (cfg && cfg.id === testId && typeof cfg.onReady === "function") found = cfg.onReady; };
    ctx.triggerHarm = function () {};
    ctx.openSbar = function () {};
    for (var i = 0; i < c.actions.length && !found; i++) {
      try {
        var scratch = JSON.parse(JSON.stringify(appState));
        scratch.pendingTests = [];
        scratch.readyTests = [];
        c.actions[i].run(scratch, ctx);
      } catch (e) {}
    }
    return found;
  }

  function restoreSession(caseId) {
    var data = null;
    try { data = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) { data = null; }
    if (!data || data.v !== 1 || data.caseId !== caseId) return false;
    startCase(caseId);
    SESSION_FIELDS.forEach(function (k) { if (data[k] !== undefined) appState[k] = data[k]; });
    appState.pendingTests = (appState.pendingTests || []).map(function (t) { t.onReady = findTestCallback(t.id); return t; });
    appState.readyTests = (appState.readyTests || []).map(function (t) { t.onReady = null; return t; });
    appState.activeExam = null;
    appState.posturePending = null;
    appState.timerPaused = true;
    render();
    showToast("Case resumed where you left off. The case is paused; press Resume case to continue.");
    focusPauseResume();
    return true;
  }

  var rootEl, toastEl, liveEl;
  var clockTimer = null;
  var ringTimer = null;
  var waveRaf = null;
  var wavePhase = 0;
  var lastWaveTs = 0;
  var toastTimer = null;

  function clearTimers() {
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
    if (ringTimer) { clearInterval(ringTimer); ringTimer = null; }
    if (waveRaf) { cancelAnimationFrame(waveRaf); waveRaf = null; }
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    placeToast();
    if (liveEl) liveEl.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3800);
  }

  /* On phones, show the toast just under the sticky monitor so it does not cover the action list. */
  function placeToast() {
    if (!toastEl) return;
    toastEl.style.top = "";
    toastEl.style.bottom = "";
    if (window.innerWidth > 700 || appState.view !== "active") return;
    var sticky = rootEl && rootEl.querySelector(".a2e-monitor");
    if (!sticky || getComputedStyle(sticky).position !== "sticky") return;
    var bottom = sticky.getBoundingClientRect().bottom;
    if (bottom > 0 && bottom < window.innerHeight - 160) {
      toastEl.style.top = Math.round(bottom + 8) + "px";
      toastEl.style.bottom = "auto";
    }
  }

  function hideToast() {
    if (toastTimer) clearTimeout(toastTimer);
    if (toastEl) toastEl.hidden = true;
  }

  function addLog(text, kind) {
    appState.log.unshift({
      t: fmtTime(appState.elapsedSec),
      text: text,
      kind: kind || "info"
    });
  }

  function recordSnapshot(label) {
    var o = appState.obs;
    var n = computeNEWS2(o, { rr: true, spo2: true, sbp: true, hr: true, acvpu: true, temp: true });
    var snap = {
      t: fmtTime(appState.elapsedSec),
      label: label,
      rr: o.rr,
      spo2: o.spo2,
      sbp: o.sbp,
      dbp: o.dbp,
      hr: o.hr,
      acvpu: o.acvpu,
      news2: n.total
    };
    var last = appState.snapshots[appState.snapshots.length - 1];
    if (last && last.rr === snap.rr && last.spo2 === snap.spo2 && last.sbp === snap.sbp &&
        last.hr === snap.hr && last.acvpu === snap.acvpu && last.news2 === snap.news2 && appState.snapshots.length > 1) {
      return;
    }
    appState.snapshots.push(snap);
  }

  var actionCtx = {
    computeNEWS2: computeNEWS2,
    calcMAP: function (sbp, dbp) {
      return Math.round((Number(sbp) + 2 * Number(dbp)) / 3);
    },
    openSbar: function () {
      appState.sbarOpen = true;
      appState.activeTab = "ESC";
    },
    measureAll: function (st) {
      st.measured.rr = true;
      st.measured.spo2 = true;
      st.measured.sbp = true;
      st.measured.hr = true;
      st.measured.acvpu = true;
      st.measured.temp = true;
    },
    scheduleTest: function (st, cfg) {
      var exists = st.pendingTests.some(function (t) { return t.id === cfg.id; }) ||
                   st.readyTests.some(function (t) { return t.id === cfg.id; });
      if (exists) return;
      st.pendingTests.push({
        id: cfg.id,
        name: cfg.name,
        remainingSec: cfg.delaySec || 12,
        summary: cfg.summary,
        rows: cfg.rows || [],
        onReady: cfg.onReady || null
      });
    },
    triggerHarm: function (st, detail) {
      st.harms.push({ t: fmtTime(st.elapsedSec), detail: detail });
      addLog("SAFETY ALERT: " + detail, "harm");
    }
  };

  /* -------------------------------------------------------------------------
     Simulation Lifecycle
     ------------------------------------------------------------------------- */
  function startCase(caseId) {
    var cases = getCases();
    var c = null;
    for (var i = 0; i < cases.length; i++) {
      if (cases[i].id === caseId) { c = cases[i]; break; }
    }
    if (!c) return;

    clearTimers();
    var isShort = window.innerHeight <= 500;
    var isNarrow = window.innerWidth <= 640;

    appState.view = "active";
    appState.caseObj = c;
    try {
      var targetHash = "#case=" + encodeURIComponent(c.id);
      if (window.location.hash !== targetHash && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + targetHash);
      }
    } catch (e) {}
    appState.obs = JSON.parse(JSON.stringify(c.initialObs));
    appState.measured = { rr: true, spo2: true, sbp: true, hr: true, acvpu: true, temp: true };
    appState.flags = {};
    appState.doneActions = {};
    appState.activeChips = {};
    appState.pendingTests = [];
    appState.readyTests = [];
    appState.harms = [];
    appState.log = [];
    appState.snapshots = [];
    appState.activeTab = "A";
    appState.searchQuery = "";
    appState.feedback = null;
    appState.monitorExpanded = !(isShort || isNarrow);
    appState.showNewsDrawer = false;
    appState.showTrendPanel = false;
    appState.showTestsPanel = false;
    appState.sbarOpen = false;
    appState.sbarChecks = {};
    appState.sbarDelivered = false;
    appState.sbarResponse = "";
    appState.debriefCopied = false;

    // CPX Tycoon init
    appState.briefingOpen = !isNarrow;
    appState.stationSec = c.stationSec || 600;
    appState.elapsedSec = 0;
    appState.timerPaused = false;
    appState.oneMinWarned = false;
    appState.timeUp = false;
    appState.posture = c.initialPosture || "supine";
    appState.posturePending = null;
    appState.postureApplied = {};
    appState.examinedZones = {};
    appState.examFindings = [];
    appState.activeExam = null;
    appState.deteriorationStage = 0;
    appState.showActionLog = false;
    appState.restartConfirm = false;

    recordSnapshot("Initial arrival");
    addLog("Station started: " + c.title + " (" + (c.patientMeta ? c.patientMeta.name : "") + ")", "info");

    clockTimer = setInterval(tickClock, 1000);
    render();
    startWaveforms();
    window.scrollTo({ top: 0, behavior: "smooth" });
    var caseTitle = rootEl && rootEl.querySelector(".a2e-cpx-title");
    if (caseTitle) {
      caseTitle.setAttribute("tabindex", "-1");
      try { caseTitle.focus({ preventScroll: true }); } catch (e) { caseTitle.focus(); }
    }
  }

  function tickClock() {
    if (appState.view !== "active" || appState.timerPaused) return;
    appState.elapsedSec += 1;
    var rem = Math.max(0, appState.stationSec - appState.elapsedSec);

    var changed = false;

    // 1-minute warning
    if (rem <= 60 && rem > 0 && !appState.oneMinWarned) {
      appState.oneMinWarned = true;
      showToast("1 minute remaining on station timer.");
      addLog("Station timer: 1 minute remaining", "warn");
      changed = true;
    }
    if (rem === 0 && !appState.timeUp) {
      appState.timeUp = true;
      showToast("Station time (10:00) reached. You may continue or end for debrief.");
      addLog("Station time (10:00) reached", "warn");
      changed = true;
    }

    // Pending timed investigations
    if (appState.pendingTests.length) {
      var newlyReady = [];
      appState.pendingTests.forEach(function (pt) {
        pt.remainingSec -= 1;
        if (pt.remainingSec <= 0) newlyReady.push(pt);
      });
      if (newlyReady.length) {
        appState.pendingTests = appState.pendingTests.filter(function (pt) { return pt.remainingSec > 0; });
        newlyReady.forEach(completeTest);
        changed = true;
      }
    }

    // Gentle physiological deterioration if no key treatment started by 120 s
    if (appState.elapsedSec === 120 && appState.deteriorationStage === 0) {
      var treatedCount = Object.keys(appState.activeChips).length;
      if (treatedCount === 0) {
        appState.deteriorationStage = 1;
        appState.obs.hr = Math.min(155, appState.obs.hr + 6);
        if (appState.obs.sbp <= 95) appState.obs.sbp = Math.max(70, appState.obs.sbp - 4);
        if (appState.obs.spo2 <= 92) appState.obs.spo2 = Math.max(82, appState.obs.spo2 - 2);
        recordSnapshot("Untreated deterioration (2 min)");
        addLog("Patient deteriorating without initial treatment: obs worsening.", "warn");
        showToast("Clinical alert: patient obs are worsening without treatment.");
        changed = true;
      }
    }

    // Update live timer badge without full DOM rebuild if nothing else changed
    var timerEl = rootEl && rootEl.querySelector("[data-timer-display]");
    if (timerEl && !changed) {
      timerEl.textContent = fmtTime(rem);
      var timerWrap = rootEl.querySelector(".a2e-timer-pill");
      if (timerWrap) {
        timerWrap.classList.toggle("is-warn", rem <= 60 && rem > 0);
        timerWrap.classList.toggle("is-over", rem === 0);
      }
      // Also update pending test countdowns in place if any
      if (appState.pendingTests.length) render();
    } else if (changed) {
      render();
    }
  }

  function completeTest(t) {
    appState.readyTests.unshift(t);
    if (typeof t.onReady === "function") t.onReady(appState);
    addLog("Result ready: " + t.name + " (" + t.summary + ")", "good");
    showToast("Result ready: " + t.name);
    /* S-300: on phones, do not open the results panel by itself (it pushes the action list down under the thumb); the toast and the Results (n) count show the result is ready. */
    if (!(window.matchMedia && window.matchMedia("(max-width: 639px)").matches)) appState.showTestsPanel = true;
  }

  function fastForwardTests() {
    if (!appState.pendingTests.length) return;
    var list = appState.pendingTests.slice();
    appState.pendingTests = [];
    list.forEach(completeTest);
    render();
  }

  /* -------------------------------------------------------------------------
     CPX Tycoon: Timed Exam Rings & Posture Controls
     ------------------------------------------------------------------------- */
  function startRingTicker() {
    if (ringTimer) clearInterval(ringTimer);
    ringTimer = setInterval(function () {
      var now = Date.now();
      var finished = false;

      if (appState.timerPaused) {
        /* Hold timed exams and posture changes while the case is paused. */
        var held = Math.max(0, now - (appState.ringLastTs || now));
        if (appState.activeExam) appState.activeExam.startedAt += held;
        if (appState.posturePending) appState.posturePending.startedAt += held;
        appState.ringLastTs = now;
        return;
      }
      appState.ringLastTs = now;

      if (appState.activeExam) {
        var ex = appState.activeExam;
        var pct = Math.min(1, (now - ex.startedAt) / ex.durationMs);
        updateRingDom("exam-" + ex.zoneId, pct, Math.max(0, (ex.durationMs - (now - ex.startedAt)) / 1000));
        if (pct >= 1) {
          finishExamZone(ex.zoneId);
          finished = true;
        }
      }

      if (appState.posturePending) {
        var pp = appState.posturePending;
        var ppct = Math.min(1, (now - pp.startedAt) / pp.durationMs);
        updateRingDom("posture-" + pp.target, ppct, Math.max(0, (pp.durationMs - (now - pp.startedAt)) / 1000));
        if (ppct >= 1) {
          finishPostureChange(pp.target);
          finished = true;
        }
      }

      if (!appState.activeExam && !appState.posturePending) {
        clearInterval(ringTimer);
        ringTimer = null;
      }
      if (finished) render();
    }, 60);
  }

  function updateRingDom(key, pct, remSec) {
    if (!rootEl) return;
    var circle = rootEl.querySelector('[data-ring-prog="' + key + '"]');
    if (circle) {
      var circ = 2 * Math.PI * 10;
      circle.setAttribute("stroke-dashoffset", (circ * (1 - pct)).toFixed(2));
    }
    var lbl = rootEl.querySelector('[data-ring-sec="' + key + '"]');
    if (lbl) lbl.textContent = remSec.toFixed(1) + "s";
  }

  function triggerExamZone(zoneId) {
    var c = appState.caseObj;
    if (!c || !c.examZones) return;
    var zone = null;
    for (var i = 0; i < c.examZones.length; i++) {
      if (c.examZones[i].id === zoneId) { zone = c.examZones[i]; break; }
    }
    if (!zone) return;

    // If already examined, bring finding to top and show feedback
    if (appState.examinedZones[zoneId]) {
      appState.feedback = {
        tone: zone.abnormal ? "warn" : "info",
        title: zone.label + " (re-checked)",
        text: zone.finding
      };
      render();
      return;
    }

    if (appState.instantMode) {
      finishExamZone(zoneId);
      render();
      return;
    }

    appState.activeExam = {
      zoneId: zoneId,
      startedAt: Date.now(),
      durationMs: zone.durationMs || 1800
    };
    render();
    startRingTicker();
  }

  function finishExamZone(zoneId) {
    var c = appState.caseObj;
    appState.activeExam = null;
    if (!c || !c.examZones) return;
    var zone = null;
    for (var i = 0; i < c.examZones.length; i++) {
      if (c.examZones[i].id === zoneId) { zone = c.examZones[i]; break; }
    }
    if (!zone) return;

    appState.examinedZones[zoneId] = zone;
    appState.examFindings.unshift({
      id: zone.id,
      label: zone.label,
      short: zone.short,
      summary: zone.summary,
      finding: zone.finding,
      abnormal: !!zone.abnormal,
      t: fmtTime(appState.elapsedSec)
    });
    if (zone.setsFlag) appState.flags[zone.setsFlag] = true;
    appState.feedback = {
      tone: zone.abnormal ? "warn" : "info",
      title: "Exam finding: " + zone.label,
      text: zone.finding
    };
    addLog("Examined " + zone.label + ": " + zone.summary, zone.abnormal ? "warn" : "info");
    showToast("Examined " + zone.short + ": " + zone.summary);
  }

  function triggerPostureChange(target) {
    if (appState.posture === target && !appState.posturePending) return;
    if (appState.instantMode) {
      finishPostureChange(target);
      render();
      return;
    }
    appState.posturePending = {
      target: target,
      startedAt: Date.now(),
      durationMs: 1200
    };
    render();
    startRingTicker();
  }

  function finishPostureChange(target) {
    var c = appState.caseObj;
    appState.posturePending = null;
    appState.posture = target;
    if (!c) return;

    var eff = c.postureEffects && c.postureEffects[target];
    var postureName = target === "upright" ? "Sitting upright (45 to 90 deg)" :
                      target === "recovery" ? "Recovery (left lateral)" : "Lying flat";

    if (eff) {
      if (eff.obsDelta && !appState.postureApplied[target]) {
        appState.postureApplied[target] = true;
        if (eff.obsDelta.spo2) appState.obs.spo2 = Math.max(78, Math.min(100, appState.obs.spo2 + eff.obsDelta.spo2));
        if (eff.obsDelta.rr) appState.obs.rr = Math.max(6, Math.min(44, appState.obs.rr + eff.obsDelta.rr));
        if (eff.obsDelta.sbp) appState.obs.sbp = Math.max(62, Math.min(220, appState.obs.sbp + eff.obsDelta.sbp));
        if (eff.obsDelta.dbp) appState.obs.dbp = Math.max(36, Math.min(130, appState.obs.dbp + eff.obsDelta.dbp));
        if (eff.obsDelta.hr) appState.obs.hr = Math.max(40, Math.min(165, appState.obs.hr + eff.obsDelta.hr));
        recordSnapshot("Posture: " + postureName);
      }
      if (eff.marksAction && !appState.doneActions[eff.marksAction]) {
        appState.doneActions[eff.marksAction] = true;
        appState.flags[eff.marksAction] = true;
        if (eff.marksAction === "sit_upright") appState.activeChips.position = "Sat upright";
        if (eff.marksAction === "position_flat") appState.activeChips.position = "Flat + legs raised";
      }
      appState.feedback = {
        tone: eff.tone || "info",
        title: "Posture changed: " + postureName,
        text: eff.msg
      };
      addLog("Posture -> " + postureName + ": " + eff.msg, eff.tone || "info");
      showToast("Posture: " + postureName);
    } else {
      addLog("Posture changed to " + postureName, "info");
    }
  }

  /* -------------------------------------------------------------------------
     ABCDE Actions & SBAR
     ------------------------------------------------------------------------- */
  function runAction(actionId) {
    var c = appState.caseObj;
    if (!c) return;
    var act = null;
    for (var i = 0; i < c.actions.length; i++) {
      if (c.actions[i].id === actionId) { act = c.actions[i]; break; }
    }
    if (!act) return;

    if (act.isSbar) {
      appState.sbarOpen = true;
      appState.activeTab = "ESC";
      render();
      return;
    }

    var beforeNews = computeNEWS2(appState.obs, appState.measured).total;
    var res = act.run(appState, actionCtx) || { tone: "info", title: act.label, text: "" };
    appState.doneActions[act.id] = true;

    // Sync posture actions with 2D SVG patient viewport
    if (act.id === "sit_upright") appState.posture = "upright";
    if (act.id === "position_flat") appState.posture = "supine";

    var afterNews = computeNEWS2(appState.obs, appState.measured).total;
    if (afterNews !== beforeNews || act.group === "treat") {
      recordSnapshot(act.label.slice(0, 32));
    }

    appState.feedback = res;
    addLog(res.title + (res.text ? " · " + res.text : ""), res.tone || "info");
    if (res.tone === "harm") showToast("Clinical safety alert: " + res.title);
    render();
    if (res.tone !== "harm") revealActionFeedback(res);
  }

  /* On phones the feedback panel sits above the action list, often off screen or behind the sticky monitor. If it cannot be seen, repeat the same feedback in the toast. */
  function revealActionFeedback(fb) {
    if (!rootEl || !fb) return;
    var el = rootEl.querySelector(".a2e-feedback");
    if (!el) return;
    var r = el.getBoundingClientRect();
    var topLimit = 56;
    var sticky = rootEl.querySelector(".a2e-monitor");
    if (sticky && getComputedStyle(sticky).position === "sticky") {
      topLimit = Math.max(topLimit, sticky.getBoundingClientRect().bottom);
    }
    var bottomLimit = window.innerHeight - 72;
    var visible = r.top >= topLimit - 2 && r.bottom <= bottomLimit + 2;
    if (visible) return;
    var word = fb.tone === "good" ? "Done: " : fb.tone === "warn" ? "Warning: " : "";
    showToast(word + fb.title + (fb.text ? ". " + fb.text : ""));
  }

  function deliverSbar() {
    var c = appState.caseObj;
    if (!c || !c.sbar) return;
    appState.sbarDelivered = true;
    appState.sbarResponse = c.sbar.response;
    var sbarAct = null;
    for (var i = 0; i < c.actions.length; i++) {
      if (c.actions[i].isSbar) { sbarAct = c.actions[i]; break; }
    }
    if (sbarAct) {
      sbarAct.run(appState, actionCtx);
      appState.doneActions[sbarAct.id] = true;
    }
    addLog("SBAR handover delivered to " + c.sbar.target, "good");
    showToast("SBAR handover delivered.");
    render();
  }

  function finishConfirmActive() {
    return !!appState.finishConfirmUntil && Date.now() < appState.finishConfirmUntil;
  }

  function finishCase() {
    if (appState.view === "debrief") return; // already finished: never log the same run twice
    clearTimers();
    recordSnapshot("End of station");
    appState.view = "debrief";
    hideToast();
    clearSession();
    var sc = scoreCase();
    saveCompleted(appState.caseObj.id, {
      pct: sc.pct,
      band: sc.band,
      endNews: sc.endNews,
      at: Date.now()
    });
    /* Home streak and heatmap: one study activity per completed case. */
    if (window.PhysioStore && typeof window.PhysioStore.logActivity === "function") window.PhysioStore.logActivity("a2e");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* -------------------------------------------------------------------------
     Granular OSCE-Style Scoring & Checklist Grouping
     ------------------------------------------------------------------------- */
  function scoreCase() {
    var c = appState.caseObj;
    var essentials = c.actions.filter(function (a) { return a.essential; });
    var doneEss = essentials.filter(function (a) { return !!appState.doneActions[a.id]; });

    var postureOptimal = !c.optimalPosture || appState.posture === c.optimalPosture;
    var totalPts = essentials.length + 1; // +1 for optimal posture safety
    var earnedPts = doneEss.length + (postureOptimal ? 1 : 0);
    var harmPenalty = appState.harms.length * 15;
    var rawPct = totalPts ? Math.round((earnedPts / totalPts) * 100) : 100;
    var pct = Math.max(0, rawPct - harmPenalty);

    var band = "Needs structured ABCDE review";
    if (pct >= 85 && appState.harms.length === 0) band = "Safe & systematic assessment";
    else if (pct >= 65 && appState.harms.length === 0) band = "Solid approach (review missed items)";
    else if (appState.harms.length > 0) band = "Clinical safety concerns flagged";

    // Build granular 8-category OSCE checklist
    var groups = [
      { id: "A", title: "A · Airway", items: [] },
      { id: "B", title: "B · Breathing", items: [] },
      { id: "C", title: "C · Circulation", items: [] },
      { id: "D", title: "D · Disability", items: [] },
      { id: "E", title: "E · Exposure", items: [] },
      { id: "INV", title: "Investigations", items: [] },
      { id: "ESC", title: "Escalation (SBAR)", items: [] },
      { id: "SAFE", title: "Safety & Posture", items: [] }
    ];
    var groupMap = {};
    groups.forEach(function (g) { groupMap[g.id] = g; });

    c.actions.forEach(function (a) {
      if (a.harmful) {
        if (appState.doneActions[a.id]) {
          groupMap.SAFE.items.push({
            status: "harm",
            label: a.label,
            rationale: a.rationale || a.sub || "Unsafe intervention triggered.",
            guideline: a.guideline || "Clinical safety"
          });
        }
        return;
      }
      if (!a.essential && !appState.doneActions[a.id]) return; // show completed optionals + all essentials
      var targetId = a.tab;
      if (a.group === "investigate") targetId = "INV";
      else if (a.tab === "ESC") targetId = "ESC";
      if (!groupMap[targetId]) targetId = "C";
      groupMap[targetId].items.push({
        status: appState.doneActions[a.id] ? "done" : "missed",
        label: a.label + (a.essential ? "" : " (optional)"),
        rationale: a.rationale || a.sub || "",
        guideline: a.guideline || ""
      });
    });

    // Posture check in Safety & Posture
    if (c.optimalPosture) {
      var optName = c.optimalPosture === "upright" ? "Sitting upright (45 to 90 deg)" :
                    c.optimalPosture === "recovery" ? "Recovery (left lateral)" : "Lying flat";
      groupMap.SAFE.items.unshift({
        status: postureOptimal ? "done" : "missed",
        label: "Patient positioning: " + optName,
        rationale: c.postureRationale || "Appropriate positioning supports airway, breathing or haemodynamics.",
        guideline: c.postureGuideline || "RCUK ABCDE"
      });
    }
    if (appState.harms.length === 0) {
      groupMap.SAFE.items.push({
        status: "done",
        label: "No harmful or unsafe interventions triggered",
        rationale: "Avoided clinical safety traps for this acute presentation.",
        guideline: "Patient safety"
      });
    }

    var examTotal = c.examZones ? c.examZones.length : 0;
    var examDone = Object.keys(appState.examinedZones).length;

    return {
      pct: pct,
      band: band,
      doneEss: doneEss.length,
      totalEss: essentials.length,
      postureOptimal: postureOptimal,
      examDone: examDone,
      examTotal: examTotal,
      groups: groups.filter(function (g) { return g.items.length > 0; }),
      startNews: appState.snapshots.length ? appState.snapshots[0].news2 : 0,
      endNews: appState.snapshots.length ? appState.snapshots[appState.snapshots.length - 1].news2 : 0
    };
  }

  /* -------------------------------------------------------------------------
     Live SVG ECG + SpO2 Plethysmograph Waveform Renderer
     ------------------------------------------------------------------------- */
  function ecgSample(phase) {
    var p = phase % 1;
    if (p > 0.10 && p < 0.18) return 0.14 * Math.sin(((p - 0.10) / 0.08) * Math.PI);
    if (p > 0.22 && p < 0.245) return -0.15;
    if (p >= 0.245 && p < 0.275) return 1.0 - Math.abs((p - 0.26) / 0.015);
    if (p >= 0.275 && p < 0.305) return -0.25 * (1 - (p - 0.275) / 0.03);
    if (p > 0.42 && p < 0.58) return 0.28 * Math.sin(((p - 0.42) / 0.16) * Math.PI);
    return 0;
  }

  function plethSample(phase) {
    var p = (phase + 0.72) % 1;
    if (p < 0.22) return Math.sin((p / 0.22) * (Math.PI / 2));
    if (p < 0.45) return 1 - 0.55 * ((p - 0.22) / 0.23);
    if (p < 0.56) return 0.45 + 0.16 * Math.sin(((p - 0.45) / 0.11) * Math.PI);
    return Math.max(0, 0.45 * (1 - (p - 0.56) / 0.44));
  }

  function drawWaveforms() {
    if (!rootEl || appState.view !== "active" || !appState.monitorExpanded) return;
    var ecgPath = rootEl.querySelector("#a2eEcgPath");
    var plethPath = rootEl.querySelector("#a2ePlethPath");
    if (!ecgPath || !plethPath) return;

    var o = appState.obs;
    var beatsPerSec = Math.max(0.6, (o.hr || 80) / 60);
    var ecgPts = [];
    var plethPts = [];
    var w = 260;
    for (var x = 0; x <= w; x += 2) {
      var ph = (wavePhase + (x / w) * 2.2 * beatsPerSec) % 1;
      var ey = 26 - ecgSample(ph) * 18;
      var py = 30 - plethSample(ph) * 20;
      ecgPts.push((x === 0 ? "M" : "L") + x + "," + ey.toFixed(1));
      plethPts.push((x === 0 ? "M" : "L") + x + "," + py.toFixed(1));
    }
    ecgPath.setAttribute("d", ecgPts.join(" "));
    plethPath.setAttribute("d", plethPts.join(" "));
  }

  function startWaveforms() {
    if (waveRaf) cancelAnimationFrame(waveRaf);
    lastWaveTs = 0;
    function step(ts) {
      if (appState.view !== "active") { waveRaf = null; return; }
      if (lastWaveTs) {
        var dt = Math.min(0.1, (ts - lastWaveTs) / 1000);
        if (!appState.timerPaused) wavePhase = (wavePhase + dt * 0.45) % 1000;
      }
      lastWaveTs = ts;
      drawWaveforms();
      waveRaf = requestAnimationFrame(step);
    }
    waveRaf = requestAnimationFrame(step);
  }

  /* -------------------------------------------------------------------------
     NEWS2 Sparkline SVG
     ------------------------------------------------------------------------- */
  function renderSparklineSvg(snapshots) {
    if (!snapshots || !snapshots.length) return "";
    var phoneSpark = window.innerWidth <= 540;
    var w = phoneSpark ? 360 : 520;
    var h = phoneSpark ? 116 : 108;
    var padL = 32, padR = 32, padT = 18, padB = 26;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var maxScore = 14;
    snapshots.forEach(function (s) { if (s.news2 > maxScore) maxScore = s.news2 + 2; });

    function yPos(score) { return padT + plotH - (score / maxScore) * plotH; }
    function xPos(idx) {
      if (snapshots.length === 1) return padL + plotW / 2;
      return padL + (idx / (snapshots.length - 1)) * plotW;
    }

    var pts = snapshots.map(function (s, i) { return xPos(i).toFixed(1) + "," + yPos(s.news2).toFixed(1); });
    var dots = snapshots.map(function (s, i) {
      var cx = xPos(i).toFixed(1);
      var cy = yPos(s.news2).toFixed(1);
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (phoneSpark ? 4.5 : 4) + '" class="a2e-spark-dot"/>' +
        '<text x="' + cx + '" y="' + (parseFloat(cy) - (phoneSpark ? 9 : 7)).toFixed(1) + '" text-anchor="middle" class="a2e-spark-val">' + s.news2 + '</text>' +
        '<text x="' + cx + '" y="' + (h - 6) + '" text-anchor="middle" class="a2e-spark-t">' + esc(s.t) + '</text>';
    }).join("");

    var y7 = yPos(7).toFixed(1);
    return '<svg class="a2e-spark-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="NEWS2 score trend over time">' +
      '<line x1="' + padL + '" y1="' + y7 + '" x2="' + (w - padR) + '" y2="' + y7 + '" class="a2e-spark-thresh"/>' +
      '<text x="' + (padL - 4) + '" y="' + (parseFloat(y7) + 3).toFixed(1) + '" text-anchor="end" class="a2e-spark-axis">7</text>' +
      '<text x="' + (padL - 4) + '" y="' + (padT + plotH + 3).toFixed(1) + '" text-anchor="end" class="a2e-spark-axis">0</text>' +
      '<polyline fill="none" class="a2e-spark-line" points="' + pts.join(" ") + '"/>' +
      dots +
    '</svg>';
  }

  /* -------------------------------------------------------------------------
     Render: Case Picker
     ------------------------------------------------------------------------- */
  /* Chooser categories: every case maps to exactly one of the three groups. */
  var A2E_CATEGORIES = [
    { id: "airway", label: "Airway & Breathing", cases: ["acute-asthma", "copd-scale2", "anaphylaxis", "tension-pneumothorax", "postop-laryngospasm"] },
    { id: "circulation", label: "Circulation & Shock", cases: ["urosepsis", "pulmonary-oedema", "ugib-shock"] },
    { id: "neuro", label: "Neuro & Metabolic", cases: ["dka", "opioid-toxicity", "hyperkalaemia-ecg", "aki-hyperkalaemia", "status-epilepticus"] }
  ];
  function caseCategory(c) {
    for (var i = 0; i < A2E_CATEGORIES.length; i++) {
      if (A2E_CATEGORIES[i].cases.indexOf(c.id) !== -1) return A2E_CATEGORIES[i].id;
    }
    return "";
  }

  function renderChooser() {
    var cases = getCases();
    var completed = loadCompleted();
    var doneCount = cases.filter(function (c) { return !!completed[c.id]; }).length;
    var chips = [{ id: "All", label: "All" }].concat(A2E_CATEGORIES);

    var filtersHtml = chips.map(function (ch) {
      var count = ch.id === "All" ? cases.length : cases.filter(function (c) { return caseCategory(c) === ch.id; }).length;
      var active = appState.filter === ch.id;
      return '<button type="button" class="a2e-filter-pill' + (active ? " is-active" : "") + '" data-filter="' + esc(ch.id) + '" aria-pressed="' + active + '">' +
        esc(ch.label) + ' <span class="a2e-pill-count">(' + count + ')</span></button>';
    }).join("");

    var visible = appState.filter === "All" ? cases : cases.filter(function (c) { return caseCategory(c) === appState.filter; });
    var cardsHtml = visible.map(function (c, idx) {
      var news = computeNEWS2(c.initialObs);
      var prev = completed[c.id];
      var num = c.number || (idx + 1);
      var scaleTag = c.initialObs.spo2Scale === 2 ? '<span class="a2e-badge a2e-badge--scale2">NEWS2 Scale 2</span>' : "";
      var doneTag = prev ? '<span class="a2e-badge a2e-badge--done"><span aria-hidden="true">✓</span> Done · ' + (typeof prev.pct === "number" ? prev.pct : 0) + '%</span>' : "";

      return '<article class="a2e-case-card">' +
        '<div class="a2e-case-badges">' +
          '<span class="a2e-badge a2e-badge--sys">Case ' + num + ' · ' + esc(c.system) + '</span>' +
          scaleTag + doneTag +
        '</div>' +
        '<h2 class="a2e-case-title">' + esc(c.title) + '</h2>' +
        '<p class="a2e-case-meta">' + esc(c.setting) + ' · 10:00 station · Start NEWS2 ' + news.total + ' (' + esc(news.bandLabel) + ')</p>' +
        '<p class="a2e-case-summary">' + esc(c.summary) + '</p>' +
        '<div class="a2e-case-foot">' +
          '<button type="button" class="a2e-btn a2e-btn--primary" data-start-case="' + esc(c.id) + '">' + (prev ? "Replay station" : "Start station") + '</button>' +
        '</div>' +
      '</article>';
    }).join("");

    return '<div class="a2e-chooser">' +
      '<div class="a2e-chooser-head">' +
        '<p class="a2e-chooser-kicker">Interactive Acute Care Stations · ' + cases.length + ' UK Clinical Cases</p>' +
        '<p class="a2e-chooser-intro">Examine the patient on the interactive 2D body map, adjust posture, track live ECG/SpO2 and RCP NEWS2 (Scale 1 & Scale 2), deliver ABCDE treatments, escalate via SBAR, and review your granular OSCE checklist debrief.</p>' +
      '</div>' +
      '<div class="a2e-filter-bar" role="group" aria-label="Filter scenarios by category">' + filtersHtml + '</div>' +
      '<p class="a2e-done-summary" role="status">' + doneCount + ' / ' + cases.length + ' completed</p>' +
      '<div class="a2e-case-grid">' + cardsHtml + '</div>' +
    '</div>';
  }

  /* -------------------------------------------------------------------------
     Render: CPX Collapsible Top Briefing & 10:00 Station Timer
     ------------------------------------------------------------------------- */
  function renderBriefingAndTimer() {
    var c = appState.caseObj;
    var o = appState.obs;
    var rem = Math.max(0, appState.stationSec - appState.elapsedSec);
    var startNews = appState.snapshots.length ? appState.snapshots[0].news2 : computeNEWS2(c.initialObs).total;
    var pm = c.patientMeta || { name: c.title, age: "", allergies: "Check chart", presentation: c.summary };
    var warnCls = rem === 0 ? " is-over" : (rem <= 60 ? " is-warn" : "");
    var restartHtml = appState.restartConfirm
      ? '<span class="a2e-restart-confirm" role="group" aria-label="Restart this case from 00:00?">' +
          '<button type="button" class="a2e-btn-mini a2e-restart-yes" data-restart-confirm="1">Confirm restart</button>' +
          '<button type="button" class="a2e-btn-mini" data-restart-cancel="1">Cancel</button>' +
        '</span>'
      : '<button type="button" class="a2e-btn-mini" data-restart-ask="1" aria-label="Restart case">↺ Restart</button>';

    return '<section class="a2e-cpx-briefing" aria-label="Scenario briefing and station timer">' +
      '<div class="a2e-cpx-topbar">' +
        '<div class="a2e-cpx-id">' +
          '<button type="button" class="a2e-btn-mini" data-back-chooser="1">' + (appState.leaveConfirm ? 'Tap again to leave' : '← Cases') + '</button>' +
          '<div class="a2e-cpx-title-wrap">' +
            '<h2 class="a2e-cpx-title">' + esc(pm.name) + (pm.age ? ' <span class="a2e-cpx-age">(' + esc(pm.age) + ')</span>' : '') + '</h2>' +
            '<span class="a2e-cpx-sub">' + esc(c.setting) + ' · Start NEWS2 ' + startNews + (o.spo2Scale === 2 ? ' (Scale 2)' : '') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="a2e-cpx-controls">' +
          '<div class="a2e-timer-pill' + warnCls + '" role="timer" aria-label="Station countdown timer">' +
            '<span class="a2e-timer-icon" aria-hidden="true">' + (rem <= 60 ? "⚠" : "⏱") + '</span>' +
            '<strong data-timer-display="1">' + fmtTime(rem) + '</strong>' +
            (rem === 0 ? '<span class="a2e-timer-tag">Time up</span>' : (rem <= 60 ? '<span class="a2e-timer-tag">&lt;1 min</span>' : '')) +
          '</div>' +
          '<button type="button" class="a2e-btn-mini" data-toggle-pause="1" aria-pressed="' + appState.timerPaused + '">' + (appState.timerPaused ? "▶ Resume" : "❚❚ Pause") + '</button>' +
          restartHtml +
          '<button type="button" class="a2e-btn-mini a2e-brief-toggle" data-toggle-briefing="1" aria-expanded="' + appState.briefingOpen + '">' +
            (appState.briefingOpen ? "Hide briefing ▴" : "Briefing ▾") +
          '</button>' +
        '</div>' +
      '</div>' +
      (appState.briefingOpen ? (
        '<div class="a2e-briefing-drawer">' +
          '<div class="a2e-briefing-meta">' +
            '<span class="a2e-meta-chip"><strong>Setting:</strong> ' + esc(c.setting) + '</span>' +
            '<span class="a2e-meta-chip"><strong>Allergies:</strong> ' + esc(pm.allergies) + '</span>' +
            '<span class="a2e-meta-chip"><strong>Initial obs:</strong> RR ' + c.initialObs.rr + ', SpO2 ' + c.initialObs.spo2 + '%, BP ' + c.initialObs.sbp + '/' + c.initialObs.dbp + ', HR ' + c.initialObs.hr + ', ' + esc(c.initialObs.acvpu) + ', ' + c.initialObs.temp.toFixed(1) + ' °C</span>' +
          '</div>' +
          '<p class="a2e-briefing-handover"><strong>SBAR Handover:</strong> ' + esc(c.handover) + '</p>' +
        '</div>'
      ) : '') +
    '</section>';
  }

  /* -------------------------------------------------------------------------
     Render: Central 2D Vector Patient SVG & Interactive Body-Map Viewport
     ------------------------------------------------------------------------- */
  function getZoneCoords(posture, zoneId) {
    if (posture === "upright") {
      var u = {
        airway: [132, 62], neck: [138, 78], chest: [158, 104],
        heart: [172, 108], abdomen: [182, 134], limbs: [256, 152], neuro: [132, 46]
      };
      return u[zoneId] || [180, 110];
    }
    if (posture === "recovery") {
      var r = {
        airway: [94, 116], neck: [112, 116], chest: [154, 108],
        heart: [162, 118], abdomen: [194, 122], limbs: [262, 134], neuro: [88, 102]
      };
      return r[zoneId] || [180, 115];
    }
    // supine
    var s = {
      airway: [92, 104], neck: [112, 112], chest: [154, 112],
      heart: [166, 116], abdomen: [204, 118], limbs: [274, 126], neuro: [86, 94]
    };
    return s[zoneId] || [180, 115];
  }

  function renderPatientSvg() {
    var c = appState.caseObj;
    var o = appState.obs;
    var posture = appState.posture;
    var hasO2 = !!o.onOxygen;
    var hasIv = !!(appState.flags.ivAccess || appState.activeChips.iv || appState.activeChips.fluids || appState.activeChips.mhp);
    var hasMon = !!(appState.measured.hr && appState.measured.spo2);
    var showRash = !!(c.visualCues && c.visualCues.rash && !appState.flags.imAdrenalineGiven);
    var isShock = (c.id === "anaphylaxis" || c.id === "ugib-shock" || c.id === "urosepsis");
    var isDrowsy = o.acvpu !== "A";

    var bedSvg = "";
    var bodySvg = "";
    var overlaySvg = "";

    if (posture === "upright") {
      // Hospital bed with raised backrest
      bedSvg =
        '<rect x="34" y="166" width="292" height="14" rx="5" class="a2e-svg-bedframe"/>' +
        '<rect x="52" y="180" width="12" height="12" rx="3" class="a2e-svg-bedleg"/>' +
        '<rect x="296" y="180" width="12" height="12" rx="3" class="a2e-svg-bedleg"/>' +
        '<path d="M58 164 L106 58 L120 64 L78 164 Z" class="a2e-svg-mattress"/>' +
        '<rect x="74" y="148" width="242" height="18" rx="6" class="a2e-svg-mattress"/>';

      // Seated upright patient figure
      bodySvg =
        // Legs extended on bed
        '<path d="M174 146 L278 146 C288 146 292 154 292 162 L292 166 L172 166 Z" class="a2e-svg-sheet"/>' +
        // Torso upright
        '<path d="M126 78 C146 74 176 82 184 114 L188 150 L132 150 L118 96 C117 86 120 80 126 78 Z" class="a2e-svg-gown"/>' +
        // Arm resting forward
        '<path d="M142 96 L176 124 L208 128" fill="none" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" class="a2e-svg-skin-stroke"/>' +
        // Head & neck
        '<rect x="128" y="64" width="14" height="16" rx="5" class="a2e-svg-skin"/>' +
        '<circle cx="136" cy="52" r="19" class="a2e-svg-skin"/>' +
        // Eyes
        (isDrowsy
          ? '<path d="M140 50 L147 50" class="a2e-svg-face" stroke-width="2.2" stroke-linecap="round"/>'
          : '<circle cx="143" cy="49" r="2.2" class="a2e-svg-face-fill"/>');

      if (hasO2) {
        overlaySvg += '<path d="M147 52 L160 56 L156 67 L145 63 Z" class="a2e-svg-o2"/>' +
          '<path d="M158 62 C172 72 178 96 174 120" fill="none" class="a2e-svg-o2-tube"/>' +
          '<text x="164" y="54" class="a2e-svg-tag">O2</text>';
      }
      if (hasIv) {
        overlaySvg += '<line x1="236" y1="22" x2="236" y2="112" class="a2e-svg-iv-pole"/>' +
          '<rect x="227" y="28" width="18" height="28" rx="4" class="a2e-svg-iv-bag"/>' +
          '<path d="M236 56 C236 92 218 118 202 127" fill="none" class="a2e-svg-iv-line"/>' +
          '<circle cx="202" cy="127" r="4" class="a2e-svg-iv-dot"/>' +
          '<text x="249" y="46" class="a2e-svg-tag">IV</text>';
      }
      if (hasMon) {
        overlaySvg += '<circle cx="148" cy="100" r="3.5" class="a2e-svg-lead"/>' +
          '<circle cx="168" cy="102" r="3.5" class="a2e-svg-lead"/>' +
          '<circle cx="158" cy="122" r="3.5" class="a2e-svg-lead"/>';
      }
      if (showRash) {
        overlaySvg += '<circle cx="156" cy="94" r="3" class="a2e-svg-rash"/><circle cx="164" cy="112" r="2.8" class="a2e-svg-rash"/><circle cx="146" cy="116" r="2.6" class="a2e-svg-rash"/><circle cx="190" cy="126" r="2.6" class="a2e-svg-rash"/>';
      }
    } else if (posture === "recovery") {
      // Flat bed with patient rolled onto left lateral recovery position
      bedSvg =
        '<rect x="34" y="156" width="292" height="14" rx="5" class="a2e-svg-bedframe"/>' +
        '<rect x="52" y="170" width="12" height="22" rx="3" class="a2e-svg-bedleg"/>' +
        '<rect x="296" y="170" width="12" height="22" rx="3" class="a2e-svg-bedleg"/>' +
        '<rect x="44" y="138" width="272" height="18" rx="6" class="a2e-svg-mattress"/>' +
        '<rect x="54" y="124" width="46" height="14" rx="6" class="a2e-svg-pillow"/>';

      bodySvg =
        // Lower legs & bent upper knee (recovery stability)
        '<path d="M206 116 L252 104 L288 136 L210 138 Z" class="a2e-svg-sheet"/>' +
        // Side-lying torso
        '<path d="M114 102 C142 94 186 96 212 112 L212 138 L112 138 Z" class="a2e-svg-gown"/>' +
        // Supporting arm bent under cheek
        '<path d="M132 118 L106 126 L88 118" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" class="a2e-svg-skin-stroke"/>' +
        // Head tilted slightly downward (airway draining & open)
        '<circle cx="88" cy="108" r="18" class="a2e-svg-skin"/>' +
        '<path d="M80 110 L87 110" class="a2e-svg-face" stroke-width="2.2" stroke-linecap="round"/>';

      if (hasO2) {
        overlaySvg += '<path d="M74 112 L84 116 L80 125 L70 120 Z" class="a2e-svg-o2"/>' +
          '<path d="M72 118 C54 124 54 146 72 152" fill="none" class="a2e-svg-o2-tube"/>' +
          '<text x="52" y="108" class="a2e-svg-tag">O2</text>';
      }
      if (hasIv) {
        overlaySvg += '<line x1="252" y1="24" x2="252" y2="112" class="a2e-svg-iv-pole"/>' +
          '<rect x="243" y="30" width="18" height="28" rx="4" class="a2e-svg-iv-bag"/>' +
          '<path d="M252 58 C252 92 214 108 186 116" fill="none" class="a2e-svg-iv-line"/>' +
          '<circle cx="186" cy="116" r="4" class="a2e-svg-iv-dot"/>' +
          '<text x="265" y="48" class="a2e-svg-tag">IV</text>';
      }
      if (hasMon) {
        overlaySvg += '<circle cx="148" cy="112" r="3.5" class="a2e-svg-lead"/><circle cx="168" cy="114" r="3.5" class="a2e-svg-lead"/>';
      }
    } else {
      // Supine (lying flat; legs slightly raised wedge for shock/anaphylaxis)
      bedSvg =
        '<rect x="34" y="156" width="292" height="14" rx="5" class="a2e-svg-bedframe"/>' +
        '<rect x="52" y="170" width="12" height="22" rx="3" class="a2e-svg-bedleg"/>' +
        '<rect x="296" y="170" width="12" height="22" rx="3" class="a2e-svg-bedleg"/>' +
        '<rect x="44" y="138" width="272" height="18" rx="6" class="a2e-svg-mattress"/>' +
        '<rect x="54" y="124" width="46" height="14" rx="6" class="a2e-svg-pillow"/>' +
        (isShock ? '<path d="M236 138 L308 118 L308 138 Z" class="a2e-svg-pillow"/>' : '');

      bodySvg =
        // Legs (raised if shock)
        (isShock
          ? '<path d="M210 116 L302 98 C310 96 314 106 312 118 L210 138 Z" class="a2e-svg-sheet"/>'
          : '<path d="M210 114 L302 118 C310 118 312 126 312 136 L210 138 Z" class="a2e-svg-sheet"/>') +
        // Supine torso
        '<path d="M114 104 C146 98 186 100 214 112 L214 138 L112 138 Z" class="a2e-svg-gown"/>' +
        // Arm resting beside body
        '<path d="M134 118 L184 128 L218 128" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" class="a2e-svg-skin-stroke"/>' +
        // Head & neck
        '<rect x="98" y="106" width="16" height="14" rx="5" class="a2e-svg-skin"/>' +
        '<circle cx="86" cy="106" r="18" class="a2e-svg-skin"/>' +
        (isDrowsy
          ? '<path d="M84 98 L91 98" class="a2e-svg-face" stroke-width="2.2" stroke-linecap="round"/>'
          : '<circle cx="88" cy="97" r="2.2" class="a2e-svg-face-fill"/>');

      if (hasO2) {
        overlaySvg += '<path d="M84 86 L97 86 L99 98 L86 98 Z" class="a2e-svg-o2"/>' +
          '<path d="M90 86 C90 66 112 58 134 62" fill="none" class="a2e-svg-o2-tube"/>' +
          '<text x="72" y="78" class="a2e-svg-tag">O2</text>';
      }
      if (hasIv) {
        overlaySvg += '<line x1="252" y1="22" x2="252" y2="110" class="a2e-svg-iv-pole"/>' +
          '<rect x="243" y="28" width="18" height="28" rx="4" class="a2e-svg-iv-bag"/>' +
          '<path d="M252 56 C252 94 232 120 212 128" fill="none" class="a2e-svg-iv-line"/>' +
          '<circle cx="212" cy="128" r="4" class="a2e-svg-iv-dot"/>' +
          '<text x="265" y="46" class="a2e-svg-tag">IV</text>';
      }
      if (hasMon) {
        overlaySvg += '<circle cx="144" cy="112" r="3.5" class="a2e-svg-lead"/><circle cx="164" cy="112" r="3.5" class="a2e-svg-lead"/><circle cx="154" cy="124" r="3.5" class="a2e-svg-lead"/>';
      }
      if (showRash) {
        overlaySvg += '<circle cx="140" cy="108" r="2.8" class="a2e-svg-rash"/><circle cx="160" cy="108" r="2.8" class="a2e-svg-rash"/><circle cx="180" cy="114" r="2.8" class="a2e-svg-rash"/><circle cx="196" cy="128" r="2.6" class="a2e-svg-rash"/>';
      }
    }

    // Active exam target reticle on SVG
    var targetSvg = "";
    if (appState.activeExam) {
      var pt = getZoneCoords(posture, appState.activeExam.zoneId);
      targetSvg = '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="18" class="a2e-svg-target-outer"/>' +
        '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="7" class="a2e-svg-target-inner"/>';
    }

    var postureLabel = posture === "upright" ? "Posture: Sitting upright (45 to 90 deg)" :
                       posture === "recovery" ? "Posture: Recovery (left lateral)" :
                       (isShock ? "Posture: Lying flat (legs raised)" : "Posture: Lying flat");

    return '<svg class="a2e-patient-svg" viewBox="0 0 360 212" role="img" aria-label="2D interactive patient illustration. ' + esc(postureLabel) + '">' +
      bedSvg + bodySvg + overlaySvg + targetSvg +
      '<text x="12" y="204" class="a2e-svg-caption">' + esc(postureLabel) + '</text>' +
    '</svg>';
  }

  function renderVisualStateBadges() {
    var c = appState.caseObj;
    var o = appState.obs;
    var badges = [];
    var hypoxic = o.spo2Scale === 2 ? o.spo2 < 88 : o.spo2 < 92;
    if (hypoxic) badges.push({ cls: "is-warn", icon: "▲", text: "Hypoxic (SpO2 " + o.spo2 + "%)" });
    if (o.sbp < 90 || o.crt >= 3) badges.push({ cls: "is-warn", icon: "◆", text: o.sbp < 90 ? "Hypotensive / Clammy" : "Prolonged CRT (" + o.crt + " s)" });
    if (c.visualCues && c.visualCues.rash && !appState.flags.imAdrenalineGiven) badges.push({ cls: "is-harm", icon: "●", text: "Urticarial rash" });
    if (o.acvpu !== "A") badges.push({ cls: "is-harm", icon: "▼", text: "Reduced GCS (" + o.acvpu + ")" });
    if (o.rr >= 26) badges.push({ cls: "is-info", icon: "≡", text: "Laboured breathing (RR " + o.rr + ")" });
    else if (o.rr <= 8) badges.push({ cls: "is-harm", icon: "▼", text: "Bradypnoea (RR " + o.rr + ")" });

    if (o.onOxygen) badges.push({ cls: "is-ok", icon: "✓", text: "O2 mask on" });
    if (appState.flags.ivAccess || appState.activeChips.iv || appState.activeChips.fluids) badges.push({ cls: "is-ok", icon: "✓", text: "IV cannula sited" });

    var startN = appState.snapshots.length ? appState.snapshots[0].news2 : 0;
    var curN = computeNEWS2(o, appState.measured).total;
    if (startN - curN >= 2) badges.push({ cls: "is-ok", icon: "✓", text: "Stabilising (NEWS2 -" + (startN - curN) + ")" });

    return '<div class="a2e-state-badges" aria-label="Patient clinical state indicators">' +
      badges.map(function (b) {
        return '<span class="a2e-state-pill ' + b.cls + '"><span aria-hidden="true">' + b.icon + '</span> ' + esc(b.text) + '</span>';
      }).join("") +
    '</div>';
  }

  function renderRingSvg(key, active) {
    var circ = (2 * Math.PI * 10).toFixed(2);
    return '<svg class="a2e-ring-svg' + (active ? " is-active" : "") + '" viewBox="0 0 26 26" width="24" height="24" aria-hidden="true">' +
      '<circle cx="13" cy="13" r="10" fill="none" class="a2e-ring-track" stroke-width="3"/>' +
      '<circle cx="13" cy="13" r="10" fill="none" class="a2e-ring-fill" stroke-width="3" stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '" data-ring-prog="' + esc(key) + '" transform="rotate(-90 13 13)"/>' +
    '</svg>';
  }

  function renderExamPill(z) {
    var examined = !!appState.examinedZones[z.id];
    var isRunning = !!(appState.activeExam && appState.activeExam.zoneId === z.id);
    var cls = "a2e-exam-pill" +
      (isRunning ? " is-running" : "") +
      (examined ? (z.abnormal ? " is-done-abn" : " is-done") : "");

    var statusHtml = isRunning
      ? '<span class="a2e-exam-status">' + renderRingSvg("exam-" + z.id, true) + ' <span data-ring-sec="exam-' + esc(z.id) + '">' + ((z.durationMs || 1800) / 1000).toFixed(1) + 's</span></span>'
      : examined
        ? '<span class="a2e-exam-status">' + (z.abnormal ? "⚠ Abnormal" : "✓ Checked") + '</span>'
        : '<span class="a2e-exam-status">Tap to examine</span>';

    return '<button type="button" class="' + cls + '" data-exam-zone="' + esc(z.id) + '" aria-pressed="' + examined + '">' +
      '<span class="a2e-exam-top">' +
        '<span class="a2e-exam-name">' + esc(z.short || z.label) + '</span>' +
        statusHtml +
      '</span>' +
      (examined ? '<span class="a2e-exam-snippet">' + esc(z.summary) + '</span>' : '') +
    '</button>';
  }

  function renderPatientViewport() {
    var c = appState.caseObj;
    var zones = c.examZones || [];
    var leftZones = zones.filter(function (z) { return z.side === "left"; });
    var rightZones = zones.filter(function (z) { return z.side === "right"; });
    var isShock = (c.id === "anaphylaxis" || c.id === "ugib-shock" || c.id === "urosepsis");

    var postures = [
      { id: "upright", label: "Sit upright (45-90°)" },
      { id: "supine", label: isShock ? "Lie flat + legs up" : "Lie flat" },
      { id: "recovery", label: "Recovery (left lateral)" }
    ];

    var postureBtns = postures.map(function (p) {
      var active = appState.posture === p.id;
      var pending = !!(appState.posturePending && appState.posturePending.target === p.id);
      return '<button type="button" class="a2e-posture-btn' + (active ? " is-active" : "") + (pending ? " is-running" : "") + '" data-posture="' + p.id + '" aria-pressed="' + active + '">' +
        (pending ? renderRingSvg("posture-" + p.id, true) : (active ? '<span aria-hidden="true">✓</span>' : '')) +
        '<span>' + esc(p.label) + '</span>' +
      '</button>';
    }).join("");

    var findingsHtml = appState.examFindings.length
      ? '<div class="a2e-findings-strip" role="region" aria-label="Bedside body-map examination findings">' +
          '<div class="a2e-findings-head"><strong>Examination Findings (' + appState.examFindings.length + '/' + zones.length + ' zones)</strong></div>' +
          '<div class="a2e-findings-list">' +
            appState.examFindings.map(function (f) {
              return '<div class="a2e-finding-item' + (f.abnormal ? " is-abn" : "") + '">' +
                '<span class="a2e-finding-tag">' + (f.abnormal ? "⚠ " : "✓ ") + esc(f.short) + '</span>' +
                '<span class="a2e-finding-text">' + esc(f.finding) + '</span>' +
              '</div>';
            }).join("") +
          '</div>' +
        '</div>'
      : '<div class="a2e-findings-strip is-empty">Tap any anatomical zone around the patient to perform a focused bedside exam (1.6 to 2.2 s ring, or switch on Instant mode).</div>';

    return '<section class="a2e-viewport-card" aria-label="Interactive 2D patient examination viewport">' +
      '<div class="a2e-viewport-bar">' +
        '<div class="a2e-posture-group" role="group" aria-label="Patient posture controls">' +
          '<span class="a2e-posture-lbl">Posture:</span>' +
          postureBtns +
        '</div>' +
        '<label class="a2e-instant-toggle">' +
          '<input type="checkbox" data-toggle-instant="1"' + (appState.instantMode ? " checked" : "") + '>' +
          '<span>Instant mode</span>' +
        '</label>' +
      '</div>' +

      '<div class="a2e-stage-grid">' +
        '<div class="a2e-exam-col a2e-exam-col--left">' + leftZones.map(renderExamPill).join("") + '</div>' +
        '<div class="a2e-patient-stage">' +
          renderPatientSvg() +
          renderVisualStateBadges() +
        '</div>' +
        '<div class="a2e-exam-col a2e-exam-col--right">' + rightZones.map(renderExamPill).join("") + '</div>' +
      '</div>' +

      findingsHtml +
    '</section>';
  }

  /* -------------------------------------------------------------------------
     Render: Sticky Bedside Monitor (Compact Mobile + Expandable Waveforms)
     ------------------------------------------------------------------------- */
  function vitalTile(label, valHtml, sub, pts) {
    var cls = pts >= 3 ? "is-high" : (pts >= 1 ? "is-med" : "is-ok");
    return '<div class="a2e-vital ' + cls + '">' +
      '<div class="a2e-vital-top"><span class="a2e-vital-lbl">' + esc(label) + '</span><span class="a2e-vital-pt">+' + pts + '</span></div>' +
      '<div class="a2e-vital-val">' + valHtml + '</div>' +
      '<div class="a2e-vital-sub">' + esc(sub) + '</div>' +
    '</div>';
  }

  function renderMonitor() {
    var o = appState.obs;
    var n = computeNEWS2(o, appState.measured);
    var mapVal = calcMAP(o.sbp, o.dbp);

    var chips = Object.keys(appState.activeChips).map(function (k) {
      return '<span class="a2e-chip a2e-chip--tx">' + esc(appState.activeChips[k]) + '</span>';
    }).join("");

    var pendingChips = appState.pendingTests.map(function (pt) {
      return '<span class="a2e-chip a2e-chip--pending">⏳ ' + esc(pt.name) + ' (' + pt.remainingSec + 's)</span>';
    }).join("");

    var newsDrawerHtml = "";
    {
      var scaleText = o.spo2Scale === 2 ? "Scale 2 (Hypercapnic respiratory failure, target 88 to 92%)" : "Scale 1 (Standard, target 94 to 98%)";
      var rows = [
        { k: "Respiration rate", v: o.rr + " /min", p: n.breakdown.rr },
        { k: "SpO2 (" + (o.spo2Scale === 2 ? "Scale 2" : "Scale 1") + ")", v: o.spo2 + "%", p: n.breakdown.spo2 },
        { k: "Air or Oxygen", v: o.onOxygen ? "Supplemental O2" : "Room air", p: n.breakdown.o2 },
        { k: "Systolic BP", v: o.sbp + " mmHg", p: n.breakdown.sbp },
        { k: "Pulse", v: o.hr + " /min", p: n.breakdown.hr },
        { k: "Consciousness (ACVPU)", v: o.acvpu, p: n.breakdown.acvpu },
        { k: "Temperature", v: o.temp.toFixed(1) + " °C", p: n.breakdown.temp }
      ];
      var riskBandText = !n.complete ? n.bandLabel
        : n.band === "high" ? "High risk (aggregate 7 or more)"
        : n.band === "medium" ? "Medium risk (aggregate 5 to 6)"
        : n.band === "low-medium" ? "Low-medium risk (any single parameter scoring 3)"
        : "Low risk (aggregate 0 to 4)";
      newsDrawerHtml = '<div class="a2e-news-drawer" id="a2eNewsBreakdown" role="region" aria-label="NEWS2 Breakdown"' + (appState.showNewsDrawer ? '' : ' hidden') + '>' +
        '<div class="a2e-news-drawer-head">' +
          '<strong>NEWS2 Breakdown · ' + esc(scaleText) + '</strong>' +
          '<button type="button" class="a2e-btn-mini" data-toggle-news="1">Close</button>' +
        '</div>' +
        '<div class="a2e-news-grid">' +
          rows.map(function (r) {
            var ptCls = r.p >= 3 ? " is-high" : (r.p >= 1 ? " is-med" : "");
            return '<div class="a2e-news-row"><span class="a2e-news-k">' + esc(r.k) + '</span><span class="a2e-news-v">' + esc(r.v) + '</span><strong class="a2e-pt-tag' + ptCls + '" data-pts="' + r.p + '"><span class="a2e-sr">Score </span>' + r.p + '</strong></div>';
          }).join("") +
        '</div>' +
        '<div class="a2e-news-row a2e-news-total"><span class="a2e-news-k">Total NEWS2</span><span class="a2e-news-v"></span><strong class="a2e-pt-tag" data-news-total="' + n.total + '">' + n.total + '</strong></div>' +
        '<p class="a2e-news-band"><strong>RCP clinical risk:</strong> ' + esc(riskBandText) + '</p>' +
        '<p class="a2e-news-resp"><strong>Escalation response:</strong> ' + esc(n.response) + '</p>' +
      '</div>';
    }

    var bandCls = "is-" + n.band;
    var compactRow = '<div class="a2e-compact-strip">' +
      '<span>HR <strong>' + o.hr + '</strong></span>' +
      '<span>BP <strong>' + o.sbp + '/' + o.dbp + '</strong></span>' +
      '<span>SpO2 <strong>' + o.spo2 + '%</strong></span>' +
      '<span>RR <strong>' + o.rr + '</strong></span>' +
      '<span>ACVPU <strong>' + esc(o.acvpu) + '</strong></span>' +
    '</div>';

    return '<section class="a2e-monitor' + (appState.monitorExpanded ? " is-expanded" : " is-compact") + '" aria-label="Live bedside physiological monitor">' +
      '<div class="a2e-mon-head">' +
        '<button type="button" class="a2e-news-pill ' + bandCls + '" data-toggle-news="1" aria-expanded="' + appState.showNewsDrawer + '" aria-controls="a2eNewsBreakdown" aria-label="NEWS2 ' + n.total + ', ' + esc(n.bandLabel) + '. Show NEWS2 breakdown">' +
          'NEWS2 <strong>' + n.total + '</strong> · ' + esc(n.bandLabel) + (o.spo2Scale === 2 ? ' · Scale 2' : '') + ' ▾' +
        '</button>' +
        '<div class="a2e-mon-actions">' +
          '<button type="button" class="a2e-btn-mini" data-toggle-trend="1" aria-pressed="' + appState.showTrendPanel + '">Trend</button>' +
          '<button type="button" class="a2e-btn-mini" data-toggle-tests="1" aria-pressed="' + appState.showTestsPanel + '">Results (' + appState.readyTests.length + ')</button>' +
          '<button type="button" class="a2e-btn-mini" data-toggle-monitor="1" aria-expanded="' + appState.monitorExpanded + '">' + (appState.monitorExpanded ? "Compact ▴" : "Monitor ▾") + '</button>' +
        '</div>' +
      '</div>' +

      (!appState.monitorExpanded ? compactRow : '') +

      '<div class="a2e-mon-body"' + (!appState.monitorExpanded ? ' hidden' : '') + '>' +
        '<div class="a2e-waves">' +
          '<div class="a2e-wave-box">' +
            '<span class="a2e-wave-lbl">ECG Lead II · ' + o.hr + ' bpm</span>' +
            '<svg class="a2e-wave-svg" viewBox="0 0 260 40" preserveAspectRatio="none" aria-hidden="true"><path id="a2eEcgPath" class="a2e-wave-ecg" d="M0,26 L260,26"/></svg>' +
          '</div>' +
          '<div class="a2e-wave-box">' +
            '<span class="a2e-wave-lbl">Pleth · SpO2 ' + o.spo2 + '%</span>' +
            '<svg class="a2e-wave-svg" viewBox="0 0 260 40" preserveAspectRatio="none" aria-hidden="true"><path id="a2ePlethPath" class="a2e-wave-pleth" d="M0,30 L260,30"/></svg>' +
          '</div>' +
        '</div>' +

        '<div class="a2e-vitals-grid">' +
          vitalTile("HR", o.hr + ' <small>/min</small>', esc(o.rhythm || "Sinus"), n.breakdown.hr) +
          vitalTile("BP", o.sbp + '/' + o.dbp, "MAP " + mapVal + " mmHg", n.breakdown.sbp) +
          vitalTile("SpO2", o.spo2 + '<small>%</small>', esc(o.o2Label), n.breakdown.spo2 + n.breakdown.o2) +
          vitalTile("RR", o.rr + ' <small>/min</small>', "CRT " + o.crt + " s", n.breakdown.rr) +
          vitalTile("Temp", o.temp.toFixed(1) + ' <small>°C</small>', o.urineMlHr != null ? ("Urine " + o.urineMlHr + " mL/h") : "Core", n.breakdown.temp) +
          vitalTile("ACVPU", esc(o.acvpu), o.gcs || "Consciousness", n.breakdown.acvpu) +
        '</div>' +

        (chips || pendingChips ? '<div class="a2e-chips-row">' + chips + pendingChips +
          (appState.pendingTests.length ? '<button type="button" class="a2e-btn-mini" data-fast-forward="1">Get pending results now</button>' : '') +
        '</div>' : '') +
      '</div>' +

      newsDrawerHtml +
    '</section>';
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
      : '<p class="a2e-sbar-ready">✓ All key clinical checks and initial treatments completed before handover.</p>';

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
    var c = appState.caseObj;
    var q = (query || "").trim().toLowerCase();
    if (!q) return c.actions.filter(function (a) { return a.tab === appState.activeTab; });
    var tokens = q.split(/\s+/);
    return c.actions.filter(function (a) {
      var hay = (a.label + " " + (a.sub || "") + " " + (a.keywords || []).join(" ")).toLowerCase();
      return tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
    });
  }

  function logTone(kind) {
    if (kind === "good") return { cls: "is-done", icon: "✓", label: "Done" };
    if (kind === "warn" || kind === "harm" || kind === "crit") return { cls: "is-warn", icon: "⚠", label: "Warning" };
    return { cls: "is-info", icon: "ℹ", label: "Info" };
  }

  function renderActionLog() {
    var open = !!appState.showActionLog;
    var n = appState.log.length;
    var body = "";
    if (open) {
      var items = appState.log.map(function (e) {
        var t = logTone(e.kind);
        return '<li class="a2e-log-item">' +
          '<span class="a2e-log-time">' + esc(e.t) + '</span>' +
          '<span class="a2e-log-badge ' + t.cls + '"><span aria-hidden="true">' + t.icon + '</span> ' + t.label + '</span>' +
          '<span class="a2e-log-text">' + esc(e.text) + '</span>' +
        '</li>';
      }).join("");
      body = '<div id="a2eActionLog" class="a2e-log-body">' +
        '<p class="a2e-log-order">Newest first. Times are elapsed case time (mm:ss).</p>' +
        (n ? '<ol class="a2e-log-list" aria-label="Clinical action log, newest first">' + items + '</ol>'
           : '<p class="a2e-empty-note">No actions logged yet.</p>') +
      '</div>';
    } else {
      body = '<div id="a2eActionLog" class="a2e-log-body" hidden></div>';
    }
    return '<section class="a2e-log-panel" aria-label="Clinical action log">' +
      '<button type="button" class="a2e-log-toggle" data-toggle-log="1" aria-expanded="' + open + '" aria-controls="a2eActionLog">' +
        '<span class="a2e-log-toggle-label"><span aria-hidden="true">☰</span> Action log (' + n + ')</span>' +
        '<span class="a2e-log-toggle-hint" aria-hidden="true">' + (open ? "Hide ▴" : "Show ▾") + '</span>' +
      '</button>' +
      body +
    '</section>';
  }

  function renderActive() {
    var c = appState.caseObj;
    var anyTabActive = !appState.searchQuery.trim() && c.tabs.some(function (t) { return t.id === appState.activeTab; });
    var tabsHtml = c.tabs.map(function (t, tabIdx) {
      var essInTab = c.actions.filter(function (a) { return a.tab === t.id && a.essential; });
      var doneInTab = essInTab.filter(function (a) { return !!appState.doneActions[a.id]; });
      var active = appState.activeTab === t.id && !appState.searchQuery.trim();
      var allDone = essInTab.length > 0 && doneInTab.length === essInTab.length;
      return '<button type="button" class="a2e-tab' + (active ? " is-active" : "") + (allDone ? " is-complete" : "") + '" role="tab" id="a2eTab-' + esc(t.id) + '" data-tab="' + esc(t.id) + '" aria-selected="' + active + '" aria-controls="a2eActionList" tabindex="' + ((active || (!anyTabActive && tabIdx === 0)) ? "0" : "-1") + '">' +
        '<span class="a2e-tab-letter">' + esc(t.letter) + '</span>' +
        '<span class="a2e-tab-name">' + esc(t.name) + '</span>' +
        '<span class="a2e-tab-prog">' + doneInTab.length + '/' + essInTab.length + '</span>' +
      '</button>';
    }).join("");

    var actions = matchActions(appState.searchQuery);
    var actionsHtml = actions.length
      ? actions.map(function (a) {
          var done = !!appState.doneActions[a.id];
          var cls = "a2e-action-btn" + (done ? (a.harmful ? " is-harm-done" : " is-done") : "");
          var badge = done ? (a.harmful ? '<span class="a2e-act-tag is-harm">⚠ Triggered</span>' : '<span class="a2e-act-tag is-done">✓ Done</span>')
                           : '<span class="a2e-act-tag">' + (a.group === "investigate" ? "Test" : a.group === "treat" ? "Treat" : a.group === "escalate" ? "SBAR" : "Assess") + '</span>';
          return '<button type="button" class="' + cls + '" data-action="' + esc(a.id) + '">' +
            '<span class="a2e-act-main">' +
              '<span class="a2e-act-lbl">' + esc(a.label) + '</span>' +
              (a.sub ? '<span class="a2e-act-sub">' + esc(a.sub) + '</span>' : '') +
            '</span>' +
            badge +
          '</button>';
        }).join("")
      : '<p class="a2e-empty-note">No actions match "' + esc(appState.searchQuery) + '".</p>';

    var fbHtml = "";
    if (appState.feedback) {
      var fb = appState.feedback;
      var fbIcon = fb.tone === "harm" ? "⚠" : fb.tone === "good" ? "✓" : fb.tone === "warn" ? "▲" : "ℹ";
      fbHtml = '<div class="a2e-feedback is-' + esc(fb.tone || "info") + '" role="status">' +
        '<div class="a2e-fb-title"><span aria-hidden="true">' + fbIcon + '</span> ' + esc(fb.title) + '</div>' +
        '<p class="a2e-fb-text">' + esc(fb.text) + '</p>' +
      '</div>';
    }

    var trendHtml = "";
    if (appState.showTrendPanel) {
      trendHtml = '<div class="a2e-drawer-panel">' +
        '<div class="a2e-drawer-head"><h3>Observations & NEWS2 Trend</h3><button type="button" class="a2e-btn-mini" data-toggle-trend="1">Close</button></div>' +
        renderSparklineSvg(appState.snapshots) +
        '<div class="a2e-table-scroll"><table class="a2e-trend-table">' +
          '<thead><tr><th>Time</th><th>Event</th><th>RR</th><th>SpO2</th><th>BP</th><th>HR</th><th>NEWS2</th></tr></thead>' +
          '<tbody>' + appState.snapshots.map(function (s) {
            return '<tr><td>' + esc(s.t) + '</td><td>' + esc(s.label) + '</td><td>' + s.rr + '</td><td>' + s.spo2 + '%</td><td>' + s.sbp + '/' + s.dbp + '</td><td>' + s.hr + '</td><td><strong>' + s.news2 + '</strong></td></tr>';
          }).join("") + '</tbody>' +
        '</table></div>' +
      '</div>';
    }

    var testsHtml = "";
    if (appState.showTestsPanel) {
      testsHtml = '<div class="a2e-drawer-panel">' +
        '<div class="a2e-drawer-head"><h3>Investigation Results</h3><button type="button" class="a2e-btn-mini" data-toggle-tests="1">Close</button></div>' +
        (appState.pendingTests.length
          ? '<div class="a2e-pending-bar">Pending: ' + appState.pendingTests.map(function (p) { return esc(p.name) + " (" + p.remainingSec + "s)"; }).join(", ") +
            ' <button type="button" class="a2e-btn-mini" data-fast-forward="1">Get now</button></div>'
          : '') +
        (appState.readyTests.length
          ? appState.readyTests.map(function (t) {
              return '<div class="a2e-test-card">' +
                '<h4>' + esc(t.name) + '</h4>' +
                '<table class="a2e-test-table"><tbody>' + t.rows.map(function (r) {
                  return '<tr class="' + (r.abnormal ? "is-abn" : "") + '"><th>' + esc(r.k) + '</th><td>' + esc(r.v) + (r.abnormal ? ' <span class="a2e-abn-flag">ABNORMAL</span>' : '') + '</td></tr>';
                }).join("") + '</tbody></table>' +
              '</div>';
            }).join("")
          : '<p class="a2e-empty-note">No investigation results ready yet. Request VBG/ABG, bloods, ECG or CXR from the ABCDE tabs.</p>') +
      '</div>';
    }

    return renderBriefingAndTimer() +
      renderMonitor() +
      trendHtml +
      testsHtml +
      renderPatientViewport() +
      fbHtml +
      renderActionLog() +
      '<section class="a2e-console" aria-label="ABCDE assessment and intervention console">' +
        '<div class="a2e-console-head">' +
          '<div class="a2e-search-wrap">' +
            '<input type="search" id="a2eSearch" class="a2e-search" placeholder="Search actions, drugs or tests (e.g. naloxone, terlipressin, ABG)..." value="' + esc(appState.searchQuery) + '" aria-label="Search clinical actions">' +
            (appState.searchQuery ? '<button type="button" class="a2e-btn-mini" data-clear-search="1">Clear</button>' : '') +
          '</div>' +
          '<button type="button" class="a2e-btn a2e-btn--finish" data-finish-case="1"' + (finishConfirmActive() ? ' data-confirm-finish="1"' : '') + '>' + (finishConfirmActive() ? 'Tap again to end' : 'End &amp; Debrief') + '</button>' +
        '</div>' +
        '<div class="a2e-tabs" role="tablist" aria-label="ABCDE assessment phases">' + tabsHtml + '</div>' +
        (appState.activeTab === "ESC" && appState.sbarOpen ? renderSbarPanel() : "") +
        '<div class="a2e-action-list" id="a2eActionList" role="tabpanel"' + (appState.searchQuery.trim() ? '' : ' aria-labelledby="a2eTab-' + esc(appState.activeTab) + '"') + '>' + actionsHtml + '</div>' +
      '</section>' +
      (appState.timerPaused
        ? '<div class="a2e-pause-overlay" id="a2ePauseOverlay">' +
            '<div class="a2e-pause-card" role="dialog" aria-modal="true" aria-labelledby="a2ePauseTitle" aria-describedby="a2ePauseText">' +
              '<p class="a2e-pause-title" id="a2ePauseTitle"><span aria-hidden="true">\u275A\u275A</span> Case paused</p>' +
              '<p class="a2e-pause-text" id="a2ePauseText">The station timer, investigations and the patient are on hold. Nothing you do counts until you resume.</p>' +
              '<button type="button" class="a2e-btn a2e-btn--primary a2e-pause-resume" data-toggle-pause="1" id="a2ePauseResume">\u25B6 Resume case</button>' +
            '</div>' +
          '</div>'
        : '');
  }

  function casePaused() {
    return appState.view === "active" && !!appState.timerPaused;
  }

  function blockWhilePaused(e) {
    if (!casePaused()) return;
    var t = e.target;
    if (t && t.closest && t.closest("#a2ePauseResume")) return;
    e.preventDefault();
    e.stopPropagation();
    var rb = document.getElementById("a2ePauseResume");
    if (rb && e.type !== "input") { try { rb.focus({ preventScroll: true }); } catch (err) {} }
  }

  function trapPauseFocus(e) {
    if (!casePaused() || e.key !== "Tab") return;
    e.preventDefault();
    var rb = document.getElementById("a2ePauseResume");
    if (rb) rb.focus({ preventScroll: true });
  }

  function focusPauseResume() {
    var rb = document.getElementById("a2ePauseResume");
    if (rb) { try { rb.focus({ preventScroll: true }); } catch (e) { rb.focus(); } }
  }

  /* -------------------------------------------------------------------------
     Render: Granular End-of-Case OSCE-Style Checklist Debrief
     ------------------------------------------------------------------------- */
  function buildA2eDebriefText(c, sc) {
    var lines = [];
    var withinTime = appState.elapsedSec <= appState.stationSec;
    lines.push("The Physio Lab: A to E Clinical Debrief & SBAR");
    lines.push("Case: " + c.title);
    lines.push("Band: " + sc.band + " (" + sc.pct + "%, " + sc.doneEss + "/" + sc.totalEss + " essential actions)");
    lines.push("Time used: " + fmtTime(appState.elapsedSec) + " / " + fmtTime(appState.stationSec) + (withinTime ? " (within limit)" : " (over limit)"));
    lines.push("NEWS2 trajectory: " + sc.startNews + " -> " + sc.endNews);
    lines.push("Bedside exam: " + sc.examDone + "/" + sc.examTotal + " zones | Posture: " + (sc.postureOptimal ? "Optimal" : "Not optimal"));
    if (c.sbar) {
      lines.push("");
      lines.push("SBAR Handover (" + (c.sbar.target || "Senior escalation") + "):");
      lines.push("  Status: " + (appState.sbarDelivered ? "Delivered" : "Not delivered"));
      if (c.sbar.items && c.sbar.items.length) {
        c.sbar.items.forEach(function (it, idx) {
          var checked = !!appState.sbarChecks[idx];
          lines.push("  " + (checked ? "[x]" : "[ ]") + " " + (it.letter ? it.letter + ": " : "") + (it.text || it.label || ""));
        });
      }
      if (c.sbar.response) lines.push("  Senior response: " + c.sbar.response);
    }
    lines.push("");
    lines.push("OSCE Checklist:");
    sc.groups.forEach(function (g) {
      var doneCount = g.items.filter(function (it) { return it.status === "done"; }).length;
      lines.push("  " + g.title + " (" + doneCount + "/" + g.items.length + "):");
      g.items.forEach(function (it) {
        var tag = it.status === "done" ? "[Completed]" : (it.status === "harm" ? "[Harmful]  " : "[Missed]   ");
        lines.push("    " + tag + " " + it.label);
      });
    });
    if (c.debrief && c.debrief.takeaways && c.debrief.takeaways.length) {
      lines.push("");
      lines.push("Key Clinical Takeaways:");
      c.debrief.takeaways.forEach(function (t) { lines.push("  - " + t); });
    }
    if (c.debrief && c.debrief.references && c.debrief.references.length) {
      lines.push("");
      lines.push("UK Guideline References:");
      c.debrief.references.forEach(function (r) { lines.push("  - " + r); });
    }
    return lines.join("\n");
  }

  function copyA2eDebrief() {
    var c = appState.caseObj;
    if (!c) return;
    var sc = scoreCase();
    var text = buildA2eDebriefText(c, sc);
    function onCopied() {
      appState.debriefCopied = true;
      if (appState.copyTimer) clearTimeout(appState.copyTimer);
      showToast("SBAR & debrief copied to clipboard.");
      render();
      appState.copyTimer = setTimeout(function () {
        appState.debriefCopied = false;
        render();
      }, 2500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onCopied, function () {
        fallbackCopyA2e(text, onCopied);
      });
    } else {
      fallbackCopyA2e(text, onCopied);
    }
  }

  function fallbackCopyA2e(text, cb) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {}
    cb();
  }

  function nextCaseId(caseId) {
    var cases = getCases();
    for (var i = 0; i < cases.length - 1; i++) {
      if (cases[i].id === caseId) return cases[i + 1].id;
    }
    return null;
  }

  function backToChooser() {
    clearTimers();
    appState.view = "chooser";
    try {
      if (/^#case=/i.test(window.location.hash) && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } catch (e) {}
    render();
  }

  /* Debrief: the student's own actions in order, taken from the in-case action log (newest first in appState.log). */
  function renderDebriefLog() {
    var entries = appState.log.slice().reverse();
    if (!entries.length) return "";
    var items = entries.map(function (e) {
      var t = logTone(e.kind);
      return '<li class="a2e-log-item">' +
        '<span class="a2e-log-time">' + esc(e.t) + '</span>' +
        '<span class="a2e-log-badge ' + t.cls + '"><span aria-hidden="true">' + t.icon + '</span> ' + t.label + '</span>' +
        '<span class="a2e-log-text">' + esc(e.text) + '</span>' +
      '</li>';
    }).join("");
    return '<div class="a2e-debrief-block a2e-debrief-log">' +
      '<details class="a2e-debrief-log-details">' +
        '<summary>What you did (' + entries.length + ' logged)</summary>' +
        '<p class="a2e-log-order">In the order it happened. Times are elapsed case time (mm:ss). Compare with the checklist below, which shows what was expected.</p>' +
        '<ol class="a2e-log-list" aria-label="Your actions in order">' + items + '</ol>' +
      '</details>' +
    '</div>';
  }

  function renderDebrief() {
    var c = appState.caseObj;
    var sc = scoreCase();
    var withinTime = appState.elapsedSec <= appState.stationSec;

    var groupsHtml = sc.groups.map(function (g) {
      var doneCount = g.items.filter(function (it) { return it.status === "done"; }).length;
      return '<div class="a2e-osce-group">' +
        '<div class="a2e-osce-group-head">' +
          '<h3>' + esc(g.title) + '</h3>' +
          '<span class="a2e-osce-count">' + doneCount + '/' + g.items.length + ' completed</span>' +
        '</div>' +
        '<div class="a2e-osce-list">' +
          g.items.map(function (it) {
            var tag = it.status === "done"
              ? '<span class="a2e-osce-tag is-done">✓ Completed</span>'
              : it.status === "harm"
                ? '<span class="a2e-osce-tag is-harm">⚠ Harmful / Unsafe</span>'
                : '<span class="a2e-osce-tag is-missed">✕ Missed</span>';
            return '<div class="a2e-osce-row is-' + it.status + '">' +
              '<div class="a2e-osce-row-top">' +
                tag +
                '<strong class="a2e-osce-lbl">' + esc(it.label) + '</strong>' +
              '</div>' +
              (it.rationale ? '<p class="a2e-osce-rat">' + esc(it.rationale) + '</p>' : '') +
              (it.guideline ? '<span class="a2e-osce-ref">Guideline: ' + esc(it.guideline) + '</span>' : '') +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';
    }).join("");

    var takeaways = (c.debrief && c.debrief.takeaways) ? c.debrief.takeaways : [];
    var refs = (c.debrief && c.debrief.references) ? c.debrief.references : [];

    return '<section class="a2e-debrief" aria-label="OSCE-style clinical debrief">' +
      '<div class="a2e-debrief-hero">' +
        '<div>' +
          '<p class="a2e-chooser-kicker">OSCE Station Debrief · ' + esc(c.title) + '</p>' +
          '<h2 class="a2e-debrief-band">' + esc(sc.band) + '</h2>' +
        '</div>' +
        '<div class="a2e-debrief-actions">' +
          '<button type="button" class="a2e-btn' + (appState.debriefCopied ? ' is-copied' : '') + '" data-copy-debrief="1">' + (appState.debriefCopied ? '✓ Copied' : 'Copy SBAR &amp; debrief') + '</button>' +
          '<button type="button" class="a2e-btn" data-start-case="' + esc(c.id) + '">Retry case</button>' +
          '<button type="button" class="a2e-btn" data-next-case="1">' + (nextCaseId(c.id) ? "Next case" : "Back to cases") + '</button>' +
          '<button type="button" class="a2e-btn a2e-btn--primary" data-back-chooser="1">All ' + (window.A2E_CASES ? window.A2E_CASES.length : 12) + ' cases</button>' +
        '</div>' +
      '</div>' +

      '<div class="a2e-debrief-stats">' +
        '<div class="a2e-stat-card">' +
          '<span class="a2e-stat-lbl">Overall Score</span>' +
          '<strong class="a2e-stat-val">' + sc.pct + '%</strong>' +
          '<span class="a2e-stat-sub">' + sc.doneEss + '/' + sc.totalEss + ' essential actions' + (appState.harms.length ? ' · ' + appState.harms.length + ' safety alert' : '') + '</span>' +
        '</div>' +
        '<div class="a2e-stat-card">' +
          '<span class="a2e-stat-lbl">Time Used</span>' +
          '<strong class="a2e-stat-val">' + fmtTime(appState.elapsedSec) + ' / ' + fmtTime(appState.stationSec) + '</strong>' +
          '<span class="a2e-stat-sub">' + (withinTime ? "✓ Within 10:00 limit" : "⚠ Over station limit") + '</span>' +
        '</div>' +
        '<div class="a2e-stat-card">' +
          '<span class="a2e-stat-lbl">NEWS2 Trajectory</span>' +
          '<strong class="a2e-stat-val">' + sc.startNews + ' → ' + sc.endNews + '</strong>' +
          '<span class="a2e-stat-sub">' + (sc.endNews < sc.startNews ? "✓ Patient improved" : (sc.endNews === sc.startNews ? "Unchanged" : "⚠ Worsened")) + '</span>' +
        '</div>' +
        '<div class="a2e-stat-card">' +
          '<span class="a2e-stat-lbl">Bedside Exam &amp; Posture</span>' +
          '<strong class="a2e-stat-val">' + sc.examDone + '/' + sc.examTotal + ' zones</strong>' +
          '<span class="a2e-stat-sub">' + (sc.postureOptimal ? "✓ Posture optimal" : "✕ Posture not optimal") + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="a2e-debrief-block">' +
        '<h3>NEWS2 Score Trajectory</h3>' +
        renderSparklineSvg(appState.snapshots) +
      '</div>' +

      renderDebriefLog() +

      '<div class="a2e-debrief-block">' +
        '<h3>Granular OSCE Checklist (ABCDE, Investigations, Escalation &amp; Safety)</h3>' +
        '<div class="a2e-osce-grid">' + groupsHtml + '</div>' +
      '</div>' +

      (takeaways.length ? (
        '<div class="a2e-debrief-block">' +
          '<h3>Key Clinical Takeaways</h3>' +
          '<ul class="a2e-takeaways">' + takeaways.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' +
        '</div>'
      ) : '') +

      (refs.length ? (
        '<div class="a2e-debrief-block">' +
          '<h3>UK Clinical Guideline References</h3>' +
          '<ul class="a2e-refs">' + refs.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ul>' +
        '</div>'
      ) : '') +
    '</section>';
  }

  /* -------------------------------------------------------------------------
     Render & Event Delegation
     ------------------------------------------------------------------------- */
  function cancelRestart() {
    appState.restartConfirm = false;
    render();
    var rb = rootEl.querySelector("[data-restart-ask]");
    if (rb) rb.focus({ preventScroll: true });
  }

  /* Keep keyboard focus (and the caret in the action search) when a rerender rebuilds the case, for example the once-a-second redraw while an investigation is pending. */
  function captureFocus() {
    var a = document.activeElement;
    if (!a || !rootEl || !rootEl.contains(a)) return null;
    var key = null;
    if (a.id) key = "#" + a.id;
    else if (a.dataset) {
      var names = Object.keys(a.dataset);
      if (names.length) key = a.tagName.toLowerCase() + "[data-" + names[0].replace(/[A-Z]/g, function (m) { return "-" + m.toLowerCase(); }) + "=\"" + CSS.escape(a.dataset[names[0]]) + "\"";
    }
    if (!key) return null;
    var sel = null;
    try { if (typeof a.selectionStart === "number") sel = [a.selectionStart, a.selectionEnd]; } catch (e) {}
    return { key: key, sel: sel };
  }

  function restoreFocus(saved) {
    if (!saved || !rootEl) return;
    var el = null;
    try { el = rootEl.querySelector(saved.key); } catch (e) { return; }
    if (!el || el.disabled) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    if (saved.sel && el.setSelectionRange) { try { el.setSelectionRange(saved.sel[0], saved.sel[1]); } catch (e) {} }
  }

  function render() {
    if (!rootEl) return;
    var savedFocus = captureFocus();
    if (appState.view === "chooser") {
      rootEl.innerHTML = renderChooser();
    } else if (appState.view === "active") {
      rootEl.innerHTML = renderActive();
      drawWaveforms();
    } else if (appState.view === "debrief") {
      rootEl.innerHTML = renderDebrief();
    }
    restoreFocus(savedFocus);
  }

  var keepTabFocus = false;

  function bindEvents() {
    rootEl.addEventListener("click", blockWhilePaused, true);
    rootEl.addEventListener("change", blockWhilePaused, true);
    rootEl.addEventListener("keydown", trapPauseFocus, true);
    rootEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;

      if (btn.dataset.filter) {
        appState.filter = btn.dataset.filter;
        render();
      } else if (btn.dataset.startCase) {
        startCase(btn.dataset.startCase);
      } else if (btn.dataset.backChooser) {
        /* Leaving an active case loses the attempt, so ask for a second tap once anything has been done. */
        if (appState.view === "active" && appState.log.length > 1 && !appState.leaveConfirm) {
          appState.leaveConfirm = true;
          render();
          var lb = rootEl.querySelector('[data-back-chooser="1"]');
          if (lb) lb.focus({ preventScroll: true });
          showToast("Tap again to leave this case. Your progress in this attempt will be lost.");
          clearTimeout(appState.leaveConfirmTimer);
          appState.leaveConfirmTimer = setTimeout(function () {
            appState.leaveConfirm = false;
            if (appState.view === "active") render();
          }, 4000);
          return;
        }
        appState.leaveConfirm = false;
        clearSession();
        backToChooser();
      } else if (btn.dataset.nextCase) {
        var nid = appState.caseObj ? nextCaseId(appState.caseObj.id) : null;
        if (nid) startCase(nid);
        else backToChooser();
      } else if (btn.dataset.toggleBriefing) {
        appState.briefingOpen = !appState.briefingOpen;
        render();
      } else if (btn.dataset.togglePause) {
        appState.timerPaused = !appState.timerPaused;
        showToast(appState.timerPaused ? "Case paused. Actions are blocked until you resume." : "Case resumed.");
        render();
        if (appState.timerPaused) {
          focusPauseResume();
        } else {
          var pb = rootEl.querySelector('.a2e-btn-mini[data-toggle-pause="1"]');
          if (pb) pb.focus({ preventScroll: true });
        }
      } else if (btn.dataset.resetStation || btn.dataset.restartAsk) {
        appState.restartConfirm = true;
        render();
        var yes = rootEl.querySelector("[data-restart-confirm]");
        if (yes) yes.focus({ preventScroll: true });
      } else if (btn.dataset.restartCancel) {
        cancelRestart();
      } else if (btn.dataset.restartConfirm) {
        if (appState.caseObj) {
          startCase(appState.caseObj.id);
          showToast("Case restarted from 00:00.");
          var rb = rootEl.querySelector("[data-restart-ask]");
          if (rb) rb.focus({ preventScroll: true });
        }
      } else if (btn.dataset.toggleLog) {
        appState.showActionLog = !appState.showActionLog;
        render();
        var lt = rootEl.querySelector("[data-toggle-log]");
        if (lt) lt.focus({ preventScroll: true });
      } else if (btn.dataset.posture) {
        triggerPostureChange(btn.dataset.posture);
      } else if (btn.dataset.examZone) {
        triggerExamZone(btn.dataset.examZone);
      } else if (btn.dataset.tab) {
        appState.activeTab = btn.dataset.tab;
        appState.searchQuery = "";
        render();
        if (keepTabFocus) {
          keepTabFocus = false;
          var nt = rootEl.querySelector('[data-tab="' + appState.activeTab + '"]');
          if (nt) nt.focus({ preventScroll: true });
        }
      } else if (btn.dataset.action) {
        runAction(btn.dataset.action);
      } else if (btn.dataset.toggleMonitor) {
        appState.monitorExpanded = !appState.monitorExpanded;
        render();
      } else if (btn.dataset.toggleNews) {
        appState.showNewsDrawer = !appState.showNewsDrawer;
        render();
        var pill = rootEl.querySelector(".a2e-news-pill");
        if (pill) pill.focus({ preventScroll: true });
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
      } else if (btn.dataset.copyDebrief) {
        copyA2eDebrief();
      } else if (btn.dataset.finishCase) {
        /* S-287: keep the confirm state in appState so a redraw (e.g. a pending test finishing) cannot reset it. */
        if (!finishConfirmActive()) {
          appState.finishConfirmUntil = Date.now() + 4000;
          btn.dataset.confirmFinish = "1";
          btn.textContent = "Tap again to end";
          clearTimeout(appState.finishConfirmTimer);
          appState.finishConfirmTimer = setTimeout(function () {
            appState.finishConfirmUntil = 0;
            var b = rootEl.querySelector('[data-finish-case="1"]');
            if (b && b.dataset.confirmFinish === "1") {
              delete b.dataset.confirmFinish;
              b.textContent = "End & Debrief";
            }
          }, 4000);
          return;
        }
        appState.finishConfirmUntil = 0;
        clearTimeout(appState.finishConfirmTimer);
        finishCase();
      }
    });

    /* Arrow keys move between the ABCDE phase tabs, as expected for a tab list. */
    rootEl.addEventListener("keydown", function (e) {
      var tab = e.target && e.target.closest ? e.target.closest('[role="tab"][data-tab]') : null;
      if (!tab || appState.view !== "active") return;
      var tabs = Array.prototype.slice.call(rootEl.querySelectorAll('[role="tab"][data-tab]'));
      var i = tabs.indexOf(tab);
      var j = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      keepTabFocus = true;
      tabs[j].click();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && appState.restartConfirm && appState.view === "active") {
        cancelRestart();
        return;
      }
      if (e.key !== "Escape" || !appState.showNewsDrawer || appState.view !== "active") return;
      appState.showNewsDrawer = false;
      render();
      var pill = rootEl.querySelector(".a2e-news-pill");
      if (pill) pill.focus({ preventScroll: true });
    });

    rootEl.addEventListener("input", function (e) {
      if (e.target && e.target.id === "a2eSearch") {
        appState.searchQuery = e.target.value;
        var pos = e.target.selectionStart;
        render();
        var inp = document.getElementById("a2eSearch");
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    rootEl.addEventListener("change", function (e) {
      if (e.target && e.target.dataset) {
        if (e.target.dataset.sbarCheck !== undefined) {
          appState.sbarChecks[e.target.dataset.sbarCheck] = e.target.checked;
        } else if (e.target.dataset.toggleInstant) {
          appState.instantMode = e.target.checked;
          showToast(appState.instantMode ? "Instant mode on: zero exam wait." : "Simulated exam rings restored.");
          render();
        }
      }
    });
  }

  function getDeepLinkCaseId() {
    try {
      var h = (window.location.hash || "").replace(/^#/, "");
      var m = /(?:^|&)case=([^&]+)/i.exec(h);
      if (m && m[1]) return decodeURIComponent(m[1]);
      if (window.URLSearchParams) {
        var q = new URLSearchParams(window.location.search).get("case");
        if (q) return q;
      }
    } catch (e) {}
    return "";
  }

  function findCaseById(caseId) {
    if (!caseId) return null;
    var cases = getCases();
    for (var i = 0; i < cases.length; i++) {
      if (cases[i].id === caseId) return cases[i];
    }
    return null;
  }

  function applyDeepLink() {
    var id = getDeepLinkCaseId();
    if (!id) {
      if (appState.view !== "chooser") {
        clearTimers();
        appState.view = "chooser";
        render();
      }
      return false;
    }
    var match = findCaseById(id);
    if (!match) {
      if (appState.view !== "chooser") {
        clearTimers();
        appState.view = "chooser";
      }
      render();
      return false;
    }
    if (appState.view === "active" && appState.caseObj && appState.caseObj.id === match.id) {
      return true;
    }
    if (appState.view === "chooser" && restoreSession(match.id)) return true;
    startCase(match.id);
    return true;
  }

  function init() {
    rootEl = document.getElementById("a2eApp");
    toastEl = document.getElementById("a2eToast");
    liveEl = document.getElementById("a2eLive");
    if (!rootEl) return;
    bindEvents();
    window.addEventListener("hashchange", applyDeepLink);
    window.addEventListener("pagehide", saveSession);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") saveSession(); });
    if (!applyDeepLink()) render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
