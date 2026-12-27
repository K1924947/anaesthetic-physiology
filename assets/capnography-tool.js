/* Interactive Time-Based Capnography Monitor (kPa) & Spot the Trace Quiz */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var PRESETS = [
    {
      id: "normal",
      label: "Normal (4.8 kPa)",
      etco2: 4.8,
      paco2: 5.3,
      baseline: 0.0,
      alert: false,
      summary: "Normal square-wave capnogram with Phase I baseline at 0.0 kPa, crisp Phase II upstroke, near-flat Phase III alveolar plateau ending at 4.8 kPa, and steep Phase IV inspiratory downstroke. Normal PaCO2 minus EtCO2 gradient is 0.3 to 0.7 kPa.",
      action: "Confirms tracheal placement, adequate ventilation and stable pulmonary perfusion."
    },
    {
      id: "broncho",
      label: "Bronchospasm / COPD",
      etco2: 5.8,
      paco2: 6.8,
      baseline: 0.0,
      alert: true,
      summary: "Classic 'shark fin' waveform: slurred Phase II upstroke and steeply ascending Phase III plateau (widened alpha angle) caused by asynchronous emptying of lung units with prolonged expiratory time constants.",
      action: "Check circuit/ETT for kink or secretions, deepen anaesthesia, give inhaled bronchodilator (salbutamol) and allow longer expiratory time (lower RR or adjust I:E ratio)."
    },
    {
      id: "oesoph",
      label: "Oesophageal intubation",
      etco2: 0.1,
      paco2: 6.5,
      baseline: 0.0,
      alert: true,
      summary: "Flatline after a tiny initial gastric CO2 blip. Per NAP4 and AoA 2021: 'No trace = wrong place'. Auscultation is unreliable; absent sustained capnography means oesophageal intubation until proven otherwise.",
      action: "Remove the endotracheal tube immediately, resume facemask oxygenation with 100% O2, and call for senior airway help (DAS algorithm)."
    },
    {
      id: "disconn",
      label: "Circuit disconnection",
      etco2: 0.0,
      paco2: 6.0,
      baseline: 0.0,
      alert: true,
      summary: "Previously normal capnogram suddenly drops to a zero flatline. Indicates complete circuit disconnection, total airway obstruction, accidental extubation or apnoea.",
      action: "Switch to 100% O2, check patient chest rise and circuit connections from patient back to machine, and verify airway patency."
    },
    {
      id: "rebreath",
      label: "Rebreathing / soda lime",
      etco2: 6.2,
      paco2: 6.7,
      baseline: 1.6,
      alert: true,
      summary: "Elevated Phase I inspiratory baseline (1.6 kPa instead of 0.0 kPa) with steadily rising EtCO2. Caused by exhausted soda lime absorber, incompetent expiratory/inspiratory unidirectional valve, or inadequate fresh gas flow in a Mapleson circuit.",
      action: "Increase fresh gas flow immediately, inspect soda lime colour/canister and unidirectional valves, and switch to an auxiliary self-inflating bag if needed."
    },
    {
      id: "curare",
      label: "Curare cleft",
      etco2: 4.9,
      paco2: 5.4,
      baseline: 0.0,
      alert: false,
      summary: "Characteristic sharp downward notch ('curare cleft') in the latter third of Phase III. Represents a spontaneous diaphragmatic inspiratory effort drawing fresh gas past the sensor as neuromuscular blockade wears off.",
      action: "Check quantitative TOF monitor, assess depth of anaesthesia and analgesia, and decide whether further neuromuscular blocker or emergence is appropriate."
    },
    {
      id: "rosc",
      label: "Cardiac arrest & ROSC",
      etco2: 5.4,
      paco2: 6.2,
      baseline: 0.0,
      alert: true,
      summary: "Initial two breaths show low attenuated EtCO2 (~1.8 kPa) typical of chest compressions during cardiac arrest, followed by an abrupt jump to 5.4 kPa as Return of Spontaneous Circulation (ROSC) restores pulmonary blood flow.",
      action: "Pause at the next rhythm check to confirm pulse and blood pressure; avoid hyperventilation post-ROSC and target normocapnia (PaCO2 4.7 to 6.0 kPa per RCUK 2025)."
    },
    {
      id: "mh",
      label: "Malignant hyperthermia",
      etco2: 7.4,
      paco2: 8.0,
      baseline: 0.0,
      alert: true,
      summary: "Steep, relentless breath-by-breath rise in EtCO2 despite normal or increased minute ventilation, driven by massive skeletal muscle hypermetabolism and CO2 production. Earliest reliable intraoperative sign of MH.",
      action: "Trigger MH emergency protocol: stop volatile agent and suxamethonium, hyperventilate with 100% O2 at high fresh gas flow, switch to TIVA, and give IV dantrolene (2.5 mg/kg initial bolus)."
    },
    {
      id: "pe",
      label: "Massive PE / air embolism",
      etco2: 2.1,
      paco2: 6.2,
      baseline: 0.0,
      alert: true,
      summary: "Abrupt drop in EtCO2 from normal (4.8 kPa) down to 2.1 kPa while arterial PaCO2 climbs to 6.2 kPa, producing a massive 4.1 kPa PaCO2 minus EtCO2 alveolar dead-space gradient.",
      action: "Give 100% O2, support haemodynamics, flood surgical field / aspirate central line if air embolism suspected, or escalate for urgent massive PE management."
    }
  ];

  var QUIZ = [
    {
      presetId: "broncho",
      prompt: "Spot the Trace 1: Look at the capnograph below. Which condition best explains this slanted upstroke and rising alveolar plateau?",
      options: [
        "Exhausted soda lime absorber causing CO2 rebreathing",
        "Acute bronchospasm or severe COPD ('shark fin' pattern)",
        "Waning neuromuscular blockade ('curare cleft')",
        "Sudden venous air embolism"
      ],
      answer: 1,
      explain: "Airway obstruction slows expiratory emptying of poorly ventilated alveoli, slurring Phase II into a steeply ascending Phase III ('shark fin' with a widened alpha angle)."
    },
    {
      presetId: "rebreath",
      prompt: "Spot the Trace 2: The baseline never returns to 0.0 kPa during inspiration. What is the most likely cause?",
      options: [
        "Circuit disconnection",
        "Massive pulmonary embolism",
        "Rebreathing of CO2 due to exhausted soda lime or incompetent circle valve",
        "Oesophageal intubation"
      ],
      answer: 2,
      explain: "An elevated Phase I baseline (> 0.0 kPa) means CO2 is present in inspired gas, classically due to exhausted soda lime, a stuck unidirectional valve, or inadequate fresh gas flow."
    },
    {
      presetId: "curare",
      prompt: "Spot the Trace 3: A sharp downward cleft appears in the late Phase III plateau of a ventilated patient. What does this signify?",
      options: [
        "Spontaneous inspiratory effort as neuromuscular blockade wears off ('curare cleft')",
        "Malignant hyperthermia crisis",
        "Oesophageal intubation",
        "Severe bronchospasm"
      ],
      answer: 0,
      explain: "A curare cleft is caused by the patient taking a brief spontaneous breath against the ventilator as neuromuscular block wears off."
    },
    {
      presetId: "rosc",
      prompt: "Spot the Trace 4: During ongoing CPR with a tracheal tube in situ, the capnogram suddenly jumps from ~1.8 kPa to 5.4 kPa. What has happened?",
      options: [
        "The endotracheal tube has slipped into the oesophagus",
        "Return of Spontaneous Circulation (ROSC) has restored pulmonary blood flow",
        "The ventilator has been disconnected",
        "A massive pulmonary embolism has just occurred"
      ],
      answer: 1,
      explain: "A sudden sustained rise in EtCO2 during CPR is an early physiological indicator of ROSC as restored cardiac output flushes CO2 to the lungs."
    },
    {
      presetId: "pe",
      prompt: "Spot the Trace 5: EtCO2 abruptly drops from 4.8 kPa to 2.1 kPa while a simultaneous ABG shows PaCO2 6.2 kPa (gradient 4.1 kPa). What is the mechanism?",
      options: [
        "Sudden increase in alveolar dead space (e.g. massive PE or venous air embolism)",
        "Exhausted soda lime absorber",
        "Malignant hyperthermia",
        "Hyperventilation reducing arterial PaCO2"
      ],
      answer: 0,
      explain: "Massive PE or air embolism blocks pulmonary perfusion to ventilated alveoli, creating large alveolar dead space that lowers EtCO2 while arterial PaCO2 rises, widening the PaCO2 minus EtCO2 gradient."
    },
    {
      presetId: "oesoph",
      prompt: "Spot the Trace 6: Immediately after intubation, you see one tiny blip followed by a flatline at 0.0 kPa. What is your immediate action?",
      options: [
        "Continue ventilating for 2 minutes to see if CO2 rises",
        "Assume oesophageal intubation ('no trace = wrong place'), remove the tube and re-oxygenate via facemask",
        "Give IV salbutamol for presumed silent bronchospasm",
        "Replace the soda lime canister"
      ],
      answer: 1,
      explain: "NAP4 and AoA 2021 emphasise 'No trace = wrong place': a flat capnogram (or 1 to 2 tiny diminishing gastric blips) after intubation must be treated immediately as oesophageal intubation."
    }
  ];

  var state = {
    presetId: "normal",
    paco2: 5.3,
    showPhases: true,
    liveSweep: true,
    sweepX: 0
  };

  var rafId = null;
  var lastTs = 0;

  function isDark() {
    var s = document.documentElement.getAttribute("data-scheme");
    if (s === "dark") return true;
    if (s === "light") return false;
    var t = document.documentElement.getAttribute("data-theme");
    if (t === "dark") return true;
    if (t === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function themeColors() {
    var dark = isDark();
    return {
      dark: dark,
      bg: dark ? "#0f172a" : "#ffffff",
      grid: dark ? "#243044" : "#e2e8f0",
      axis: dark ? "#64748b" : "#94a3b8",
      text: dark ? "#e2e8f0" : "#1e293b",
      muted: dark ? "#94a3b8" : "#475569",
      trace: dark ? "#60a5fa" : "#1d4ed8",
      alert: dark ? "#fb923c" : "#c2410c",
      accent: dark ? "#e879f9" : "#a21caf"
    };
  }

  function getPreset(id) {
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id === id) return PRESETS[i];
    }
    return PRESETS[0];
  }

  /* Generate CO2 value in kPa at time t in [0, 16] seconds (4 breaths, 4 s each) */
  function co2At(presetId, t) {
    var breathIdx = Math.floor(t / 4);
    var u = (t % 4) / 4; // 0..1 within one 4-second breath
    /* Normal breath shape helper:
       0.00..0.32 Phase I baseline
       0.32..0.40 Phase II upstroke
       0.40..0.84 Phase III plateau
       0.84..0.90 Phase IV downstroke
       0.90..1.00 baseline */
    function normalWave(peak, base) {
      if (u < 0.30) return base;
      if (u < 0.39) {
        var s = (u - 0.30) / 0.09;
        return base + (peak - base) * (0.5 - 0.5 * Math.cos(Math.PI * s));
      }
      if (u < 0.84) {
        var p = (u - 0.39) / 0.45;
        return base + (peak - base) * (0.94 + 0.06 * p);
      }
      if (u < 0.90) {
        var d = (u - 0.84) / 0.06;
        return base + (peak - base) * (1 - d);
      }
      return base;
    }

    if (presetId === "normal") return normalWave(4.8, 0.0);

    if (presetId === "broncho") {
      if (u < 0.28) return 0.0;
      if (u < 0.85) {
        var s2 = (u - 0.28) / 0.57;
        return 5.8 * Math.pow(s2, 0.62);
      }
      if (u < 0.92) return 5.8 * (1 - (u - 0.85) / 0.07);
      return 0.0;
    }

    if (presetId === "oesoph") {
      /* Tiny diminishing gastric blip in breath 0 only, then flat zero */
      if (breathIdx === 0 && u > 0.35 && u < 0.65) {
        return 0.55 * Math.sin(Math.PI * ((u - 0.35) / 0.30));
      }
      return 0.0;
    }

    if (presetId === "disconn") {
      if (breathIdx < 2) return normalWave(4.8, 0.0);
      return 0.0;
    }

    if (presetId === "rebreath") {
      var baseLift = 1.2 + breathIdx * 0.2;
      var pkLift = 5.4 + breathIdx * 0.28;
      return normalWave(pkLift, baseLift);
    }

    if (presetId === "curare") {
      var val = normalWave(4.9, 0.0);
      /* Sharp notch around u = 0.68..0.76 */
      if (u > 0.66 && u < 0.77) {
        var n = Math.sin(Math.PI * ((u - 0.66) / 0.11));
        val = Math.max(1.4, val - 2.6 * n);
      }
      return val;
    }

    if (presetId === "rosc") {
      if (breathIdx < 2) return normalWave(1.8, 0.0);
      return normalWave(5.4, 0.0);
    }

    if (presetId === "mh") {
      var mhPeak = 5.2 + breathIdx * 0.78;
      return normalWave(Math.min(7.8, mhPeak), 0.0);
    }

    if (presetId === "pe") {
      if (breathIdx < 2) return normalWave(4.8, 0.0);
      return normalWave(2.1, 0.0);
    }

    return normalWave(4.8, 0.0);
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var geom = { l: 54, r: 22, W: 680 }; /* current plot geometry, shared with the live sweep */

  function renderSvg() {
    var svg = document.getElementById("capnoSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var c = themeColors();
    var p = getPreset(state.presetId);

    /* Phone layout: narrow viewBox so labels render at ~10 to 12 px on a 360 px screen */
    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 680, H = compact ? 290 : 320;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var pad = compact ? { l: 62, r: 22, t: 26, b: 54 } : { l: 54, r: 22, t: 24, b: 44 };
    var fsTick = compact ? "15" : "12";
    geom.l = pad.l; geom.r = pad.r; geom.W = W;
    var pw = W - pad.l - pad.r;
    var ph = H - pad.t - pad.b;

    function xOf(t) { return pad.l + (t / 16) * pw; }
    function yOf(kpa) { return pad.t + ((8 - Math.min(8, Math.max(0, kpa))) / 8) * ph; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: c.bg, rx: 8 }));

    /* Normal EtCO2 target band (4.5 to 5.5 kPa) */
    svg.appendChild(el("rect", {
      x: pad.l, y: yOf(5.5), width: pw, height: yOf(4.5) - yOf(5.5),
      fill: c.trace, "fill-opacity": c.dark ? "0.10" : "0.07"
    }));

    /* Grid */
    [0, 2, 4, 6, 8].forEach(function (k) {
      var y = yOf(k);
      svg.appendChild(el("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: k === 0 ? c.axis : c.grid, "stroke-width": k === 0 ? 1.5 : 1 }));
      svg.appendChild(el("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: c.muted, "font-size": fsTick }, k + " kPa"));
    });
    for (var s = 0; s <= 16; s += compact ? 4 : 2) {
      var x = xOf(s);
      svg.appendChild(el("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: c.grid, "stroke-width": 1 }));
      svg.appendChild(el("text", { x: x, y: H - pad.b + (compact ? 21 : 18), "text-anchor": "middle", fill: c.muted, "font-size": fsTick }, s + " s"));
    }

    svg.appendChild(el("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: H - pad.b, stroke: c.axis, "stroke-width": 1.5 }));
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - (compact ? 12 : 8), "text-anchor": "middle", fill: c.text, "font-size": compact ? "15.5" : "12.5", "font-weight": "600" }, "Time (seconds)"));

    /* Build waveform points */
    var traceCol = p.alert ? c.alert : c.trace;
    var pts = [];
    var fillPts = [xOf(0).toFixed(1) + "," + yOf(0).toFixed(1)];
    for (var t = 0; t <= 16.001; t += 0.04) {
      var clampedT = Math.min(16, t);
      var kpa = co2At(state.presetId, clampedT);
      var px = xOf(clampedT).toFixed(1);
      var py = yOf(kpa).toFixed(1);
      pts.push(px + "," + py);
      fillPts.push(px + "," + py);
    }
    fillPts.push(xOf(16).toFixed(1) + "," + yOf(0).toFixed(1));

    svg.appendChild(el("polygon", {
      points: fillPts.join(" "),
      fill: traceCol, "fill-opacity": c.dark ? "0.14" : "0.10"
    }));
    svg.appendChild(el("polyline", {
      points: pts.join(" "), fill: "none", stroke: traceCol,
      "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round"
    }));

    /* Subtle live monitor sweep bar when enabled */
    if (state.liveSweep) {
      var sx = xOf(state.sweepX);
      svg.appendChild(el("rect", {
        x: sx, y: pad.t, width: 10, height: ph,
        fill: c.bg, "fill-opacity": "0.85", id: "capnoSweepBar"
      }));
      svg.appendChild(el("line", {
        x1: sx, y1: pad.t, x2: sx, y2: H - pad.b,
        stroke: c.accent, "stroke-width": 1.6, id: "capnoSweepLine"
      }));
    }

    /* S-289: band label drawn after the trace, with a halo, so preset traces cannot run through the words. */
    svg.appendChild(el("text", { x: W - pad.r - 4, y: yOf(5.5) - 5, "text-anchor": "end", fill: c.muted, "font-size": compact ? "14" : "11",
      "paint-order": "stroke", stroke: c.bg, "stroke-width": "4", "stroke-linejoin": "round" }, compact ? "Normal EtCO2 band" : "Normal EtCO2 band (4.5 to 5.5 kPa)"));

    /* Phase labels on Breath 1 when toggled on (and not hidden by quiz spoiler mask) */
    if (state.showPhases && state.presetId === "normal") {
      var fsPh = compact ? "14.5" : "11.5";
      svg.appendChild(el("text", { x: xOf(0.55), y: yOf(0.35), "text-anchor": "middle", fill: c.text, "font-size": fsPh, "font-weight": "700" }, compact ? "I" : "Phase I"));
      svg.appendChild(el("text", { x: xOf(1.15), y: yOf(2.6), "text-anchor": "end", fill: c.text, "font-size": fsPh, "font-weight": "700" }, compact ? "II" : "Phase II"));
      svg.appendChild(el("text", { x: compact ? xOf(2.45) : xOf(2.20), y: yOf(6.15), "text-anchor": "middle", fill: c.text, "font-size": fsPh, "font-weight": "700" }, compact ? "III" : "Phase III (plateau)"));
      svg.appendChild(el("text", { x: xOf(3.82), y: yOf(2.6), "text-anchor": "start", fill: c.text, "font-size": fsPh, "font-weight": "700" }, compact ? "IV" : "Phase IV"));
      svg.appendChild(el("circle", { cx: xOf(3.34), cy: yOf(4.8), r: 4.5, fill: c.accent, stroke: c.bg, "stroke-width": 1.5 }));
      svg.appendChild(el("text", { x: xOf(3.62), y: yOf(5.05), "text-anchor": "start", fill: c.accent, "font-size": compact ? "14.5" : "11.5", "font-weight": "700" }, "EtCO2"));
    }

    /* Legend */
    var leg = document.getElementById("capnoLegend");
    if (leg) {
      leg.innerHTML =
        '<span class="pt-legend-item"><span class="pt-swatch" style="background:' + traceCol + '"></span><span>Exhaled CO2 waveform (kPa)</span></span>' +
        '<span class="pt-legend-item"><span class="pt-swatch" style="background:' + c.trace + ';opacity:0.35"></span><span>Normal EtCO2 band (4.5 to 5.5 kPa)</span></span>';
    }
  }

  function renderReadoutAndExplain() {
    var p = getPreset(state.presetId);
    var noAlveolarSample = (p.id === "oesoph" || p.id === "disconn");
    var grad = state.paco2 - p.etco2;
    var gradLabel = noAlveolarSample ? "No exhaled CO2 sampled" : (grad < 0 ? "Negative (check ABG)" : (grad <= 0.7 ? "Normal (0.3 to 0.7 kPa)" : (grad <= 1.5 ? "Mildly widened" : "Marked alveolar dead space")));

    var ro = document.getElementById("capnoReadout");
    if (ro) {
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">EtCO2</span><span class="pt-stat-val">' + p.etco2.toFixed(1) + ' kPa</span><span class="pt-stat-sub">End-tidal reading</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Arterial PaCO2</span><span class="pt-stat-val">' + (noAlveolarSample ? "N/A" : state.paco2.toFixed(1) + " kPa") + '</span><span class="pt-stat-sub">' + (noAlveolarSample ? "Not sampled (absent trace)" : "ABG reference") + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">PaCO2 - EtCO2</span><span class="pt-stat-val">' + (noAlveolarSample ? "N/A" : grad.toFixed(1) + " kPa") + '</span><span class="pt-stat-sub">' + gradLabel + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Phase I baseline</span><span class="pt-stat-val">' + p.baseline.toFixed(1) + ' kPa</span><span class="pt-stat-sub">' + (p.baseline > 0.1 ? "Rebreathing present" : "Normal zero") + '</span></div>';
    }

    var ex = document.getElementById("capnoExplain");
    if (ex) {
      var calloutCls = p.alert ? "pt-callout pt-callout--warn" : "pt-callout";
      ex.innerHTML =
        '<div class="capno-spoiler-mask">' +
          '<h3>Spot the Trace active</h3>' +
          '<p>Waveform explanation is hidden until you answer the current quiz question. Inspect the shape, Phase I baseline, EtCO2 value and PaCO2 gradient on the monitor.</p>' +
        '</div>' +
        '<div class="capno-spoiler-body">' +
          '<h3>' + p.label + '</h3>' +
          '<p>' + p.summary + '</p>' +
          '<div class="' + calloutCls + '"><strong>Immediate clinical action:</strong> ' + p.action + '</div>' +
        '</div>';
    }
  }

  function startSweepLoop() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      state.liveSweep = false;
      syncControls();
      renderSvg();
      return;
    }
    function tick(ts) {
      if (state.liveSweep) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.1, (ts - lastTs) / 1000);
        lastTs = ts;
        state.sweepX = (state.sweepX + dt * 2.2) % 16;
        var bar = document.getElementById("capnoSweepBar");
        var line = document.getElementById("capnoSweepLine");
        if (bar && line) {
          var sx = geom.l + (state.sweepX / 16) * (geom.W - geom.l - geom.r);
          bar.setAttribute("x", sx.toFixed(1));
          line.setAttribute("x1", sx.toFixed(1));
          line.setAttribute("x2", sx.toFixed(1));
        }
      } else {
        lastTs = 0;
      }
      rafId = window.requestAnimationFrame(tick);
    }
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function selectPreset(id) {
    var p = getPreset(id);
    state.presetId = p.id;
    state.paco2 = p.paco2;
    syncControls();
    renderSvg();
    renderReadoutAndExplain();
  }

  function buildControls() {
    var wrap = document.getElementById("capnoPresets");
    if (wrap) {
      wrap.innerHTML = "";
      PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.textContent = p.label;
        b.dataset.id = p.id;
        b.addEventListener("click", function () { selectPreset(p.id); });
        wrap.appendChild(b);
      });
    }

    var sl = document.getElementById("sl_paco2");
    if (sl) {
      sl.addEventListener("input", function (e) {
        state.paco2 = Number(e.target.value);
        syncControls();
        renderReadoutAndExplain();
      });
    }

    var phBtn = document.getElementById("capnoPhaseToggle");
    if (phBtn) {
      phBtn.addEventListener("click", function () {
        state.showPhases = !state.showPhases;
        syncControls();
        renderSvg();
      });
    }

    var swBtn = document.getElementById("capnoSweepToggle");
    if (swBtn) {
      swBtn.addEventListener("click", function () {
        state.liveSweep = !state.liveSweep;
        syncControls();
        renderSvg();
      });
    }
  }

  function syncControls() {
    document.querySelectorAll("#capnoPresets button").forEach(function (b) {
      var on = b.dataset.id === state.presetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var sl = document.getElementById("sl_paco2");
    if (sl) { sl.value = state.paco2.toFixed(1); document.getElementById("vl_paco2").textContent = state.paco2.toFixed(1) + " kPa"; }

    var phBtn = document.getElementById("capnoPhaseToggle");
    if (phBtn) {
      phBtn.classList.toggle("is-active", state.showPhases);
      phBtn.setAttribute("aria-pressed", state.showPhases ? "true" : "false");
      phBtn.textContent = "Phase labels: " + (state.showPhases ? "On" : "Off");
    }

    var swBtn = document.getElementById("capnoSweepToggle");
    if (swBtn) {
      swBtn.classList.toggle("is-active", state.liveSweep);
      swBtn.setAttribute("aria-pressed", state.liveSweep ? "true" : "false");
      swBtn.textContent = "Live sweep: " + (state.liveSweep ? "On" : "Off");
    }
  }

  function init() {
    buildControls();
    syncControls();
    renderSvg();
    renderReadoutAndExplain();
    startSweepLoop();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          if (q && q.presetId) selectPreset(q.presetId);
        }
      });
    }

    var obs = new MutationObserver(function () {
      renderSvg();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });

    var rzT = null;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { renderSvg(); }, 120);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
