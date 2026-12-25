/* Interactive Airway, Pre-Oxygenation and Mechanical Ventilation Simulator
   Teaching model for FRC oxygen reserve, safe apnoea time, and VCV/PCV waveforms. */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var PATIENTS = [
    {
      id: "healthy",
      label: "Healthy 70 kg adult",
      frc: 2400,
      vo2: 250,
      shuntPenalty: 1.0,
      thriveFactor: 2.3,
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      note: "A normal 2,400 mL FRC washed out with 100% O2 holds ~2,090 mL of alveolar oxygen. At a resting VO2 of 250 mL/min, SpO2 remains above 90% for roughly 7.8 minutes before entering the steep limb of the dissociation curve."
    },
    {
      id: "obese",
      label: "Obese (BMI 40)",
      frc: 1400,
      vo2: 320,
      shuntPenalty: 0.90,
      thriveFactor: 1.75,
      colorLight: "#c2410c",
      colorDark: "#fb923c",
      note: "Chest wall and abdominal mass compress the diaphragm, cutting FRC to ~1,400 mL while resting VO2 climbs to ~320 mL/min. Even after good pre-oxygenation, SpO2 drops below 90% in roughly 3.3 minutes. Ramped 25 to 30 deg head-up positioning and CPAP/PEEP are vital."
    },
    {
      id: "pregnant",
      label: "Term pregnancy",
      frc: 1700,
      vo2: 310,
      shuntPenalty: 0.93,
      thriveFactor: 1.85,
      colorLight: "#a21caf",
      colorDark: "#e879f9",
      note: "The gravid uterus reduces FRC by ~20 to 30% (~1,700 mL) while fetal and maternal metabolism raise VO2 by ~20 to 25% (~310 mL/min). Safe apnoea time is roughly halved (~4.2 min), making left lateral tilt, head-up positioning and thorough denitrogenation essential."
    },
    {
      id: "sepsis",
      label: "Critically ill / Sepsis",
      frc: 1600,
      vo2: 380,
      shuntPenalty: 0.78,
      thriveFactor: 1.45,
      colorLight: "#1e293b",
      colorDark: "#f1f5f9",
      note: "High metabolic demand (VO2 ~380 mL/min), pulmonary oedema/atelectasis reducing FRC (~1,600 mL) and venous admixture (shunt) combine to exhaust oxygen stores in ~2.7 minutes even after 100% O2 pre-oxygenation. Apnoeic O2 helps less when shunt is large."
    },
    {
      id: "child",
      label: "Child (10 kg)",
      frc: 300,
      vo2: 75,
      shuntPenalty: 0.95,
      thriveFactor: 1.65,
      colorLight: "#475569",
      colorDark: "#94a3b8",
      note: "Young children have a high metabolic oxygen demand per kilogram (~7 to 8 mL/kg/min vs ~3.5 mL/kg/min in adults) relative to a small FRC (~30 mL/kg). Safe apnoea is roughly 3.1 minutes even after 100% O2 (and under 0.5 min on room air), with rapid desaturation."
    }
  ];

  var PREOX_MODES = [
    { id: "room", label: "Room air (21% O2)", fao2: 0.14, apnoeic: false },
    { id: "preox", label: "3 min 100% O2 (EtO2 > 85%)", fao2: 0.87, apnoeic: false },
    { id: "thrive", label: "100% O2 + Apnoeic O2 / THRIVE", fao2: 0.90, apnoeic: true }
  ];

  var VENT_PRESETS = [
    { id: "normal", label: "Normal lungs", crs: 60, raw: 5, peep: 5 },
    { id: "ards", label: "ARDS (stiff lung)", crs: 25, raw: 7, peep: 10 },
    { id: "broncho", label: "Bronchospasm / kinked ETT", crs: 60, raw: 20, peep: 5 },
    { id: "emphysema", label: "Emphysema (high compliance)", crs: 95, raw: 12, peep: 5 }
  ];

  var QUIZ = [
    {
      prompt: "Which physiological change is the main reason an obese patient (BMI 40) desaturates much faster during apnoea than a lean 70 kg adult?",
      options: [
        "Markedly reduced functional residual capacity (FRC) combined with higher resting VO2",
        "Lower haemoglobin oxygen affinity shifting the dissociation curve right",
        "Complete failure of nitrogen washout even after 5 minutes of 100% O2",
        "Reduced cardiac output slowing pulmonary oxygen uptake"
      ],
      answer: 0,
      explain: "Obesity reduces FRC (the main alveolar oxygen reservoir) through cephalad diaphragmatic displacement and basal atelectasis, while raising resting oxygen consumption (VO2). Together these shrink safe apnoea time from ~8 min to ~3 min."
    },
    {
      prompt: "What is the most reliable clinical endpoint confirming adequate pre-oxygenation before rapid sequence induction?",
      options: [
        "SpO2 reading 100% on the pulse oximeter",
        "End-tidal oxygen (EtO2) greater than 85% (ideally > 90%)",
        "1 minute of tidal breathing at 6 L/min fresh gas flow",
        "Normal square-wave capnography trace"
      ],
      answer: 1,
      explain: "SpO2 reaches 100% well before the FRC is denitrogenated. An EtO2 above 85% (ideally > 90%) directly confirms alveolar nitrogen washout and a tight facemask seal."
    },
    {
      prompt: "During apnoeic oxygenation with THRIVE (high-flow nasal oxygen at 70 L/min), which statement about gas exchange is accurate?",
      options: [
        "PaCO2 stays normal indefinitely because high flow washes out all alveolar CO2",
        "Oxygen enters the alveoli by aventilatory mass flow, but PaCO2 still rises steadily during apnoea",
        "It works equally well even if the upper airway is completely obstructed",
        "It eliminates the need for pre-oxygenation before induction"
      ],
      answer: 1,
      explain: "Because alveolar O2 uptake (~250 mL/min) greatly exceeds CO2 excretion into the alveoli during apnoea, a sub-atmospheric gradient draws O2 down a patent airway (aventilatory mass flow). However, CO2 elimination is minimal and PaCO2 continues to rise (~0.4 to 0.6 kPa/min after minute 1)."
    },
    {
      prompt: "In the Difficult Airway Society (DAS) adult unanticipated difficult intubation algorithm, what is Plan B?",
      options: [
        "Emergency front-of-neck airway (scalpel cricothyroidotomy)",
        "Final attempt at two-person facemask ventilation",
        "Maintaining oxygenation via a second-generation supraglottic airway device (SAD)",
        "Immediate awake fibreoptic intubation"
      ],
      answer: 2,
      explain: "In DAS adult guidelines: Plan A is facemask ventilation and tracheal intubation, Plan B is maintaining oxygenation with a second-generation SAD, Plan C is final facemask ventilation (or declaring CICO), and Plan D is emergency front-of-neck airway (eFONA)."
    },
    {
      prompt: "A ventilated patient in Volume-Controlled Ventilation (VCV) suddenly develops a peak pressure (Ppeak) of 39 cmH2O, while the plateau pressure (Pplat) on an inspiratory hold remains 19 cmH2O. What is the cause?",
      options: [
        "Worsening lung compliance such as acute pulmonary oedema or ARDS",
        "Increased airway resistance such as bronchospasm, secretions or a kinked ETT",
        "Tension pneumothorax compressing both lungs",
        "Excessive PEEP setting on the ventilator"
      ],
      answer: 1,
      explain: "Ppeak minus Pplat reflects the resistive pressure drop (Flow x Raw). A normal Pplat (19 cmH2O) with a widened gradient (20 cmH2O) points to high airway resistance rather than stiff lungs."
    },
    {
      prompt: "A patient with ARDS is ventilated in Pressure-Controlled Ventilation (PCV). If their airway resistance suddenly doubles due to bronchospasm, what happens first?",
      options: [
        "Peak airway pressure jumps sharply while tidal volume stays identical",
        "Delivered tidal volume falls while peak airway pressure remains capped at the set limit",
        "Plateau pressure rises above the set inspiratory pressure",
        "Inspiratory flow switches from decelerating to a constant square wave"
      ],
      answer: 1,
      explain: "In PCV, airway pressure is fixed by the ventilator. Higher airway resistance lowers peak inspiratory flow and slows alveolar filling, so delivered tidal volume drops unless the pressure limit is increased or the obstruction is treated."
    }
  ];

  var state = {
    activeTab: "apnoea",
    patientId: "healthy",
    preoxId: "preox",
    ventMode: "vcv",
    ventPresetId: "normal",
    crs: 60,
    raw: 5,
    peep: 5
  };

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
      blue: dark ? "#60a5fa" : "#1d4ed8",
      orange: dark ? "#fb923c" : "#c2410c",
      magenta: dark ? "#e879f9" : "#a21caf",
      slate: dark ? "#f1f5f9" : "#1e293b",
      grey: dark ? "#94a3b8" : "#64748b"
    };
  }

  function getPatient(id) {
    for (var i = 0; i < PATIENTS.length; i++) {
      if (PATIENTS[i].id === id) return PATIENTS[i];
    }
    return PATIENTS[0];
  }

  function getPreox(id) {
    for (var i = 0; i < PREOX_MODES.length; i++) {
      if (PREOX_MODES[i].id === id) return PREOX_MODES[i];
    }
    return PREOX_MODES[1];
  }

  /* Physiologically grounded safe apnoea teaching model:
     Calculates usable FRC O2 store (mL), time to SpO2 90% (t90, min),
     and sigmoid oxyhaemoglobin desaturation SpO2(t) from 0 to 10 min. */
  function apnoeaMetrics(patient, preox) {
    var frcO2 = Math.round(patient.frc * preox.fao2);
    /* Usable fraction of alveolar O2 before PaO2 hits ~8 kPa (SpO2 90%) plus blood reserve */
    var usableAlveolar = Math.max(patient.frc * 0.05, frcO2 - patient.frc * 0.11);
    var bloodReserve = (patient.id === "child") ? 20 : 120;
    var baseMin = ((usableAlveolar + bloodReserve) / patient.vo2) * patient.shuntPenalty;
    if (preox.apnoeic) {
      baseMin = baseMin * patient.thriveFactor;
    }
    /* Calibrate against published Benumof 1997 / Nunn benchmarks */
    var t90 = Math.max(0.4, baseMin);
    /* Steepness of desaturation once below 90% scales with VO2/FRC ratio */
    var slopePerMin = Math.min(35, Math.max(8, (patient.vo2 / Math.max(250, patient.frc)) * 115));
    return {
      frcO2: frcO2,
      t90: t90,
      slopePerMin: slopePerMin
    };
  }

  function spo2At(patient, preox, t) {
    var m = apnoeaMetrics(patient, preox);
    var startSat = (patient.id === "sepsis" && preox.id === "room") ? 94 : (preox.id === "room" ? 98 : 100);
    if (t <= 0) return startSat;
    var t90 = m.t90;
    if (t <= t90) {
      /* Flat upper plateau then shoulder approaching 90% */
      var u = t / t90;
      var drop = (startSat - 90) * Math.pow(u, 3.2);
      return Math.max(90, startSat - drop);
    }
    /* Steep limb below 90% down to floor of 50% */
    var over = t - t90;
    var sat = 90 - m.slopePerMin * over;
    return Math.max(50, sat);
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderApnoea() {
    var svg = document.getElementById("apnoeaSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var c = themeColors();
    var p = getPatient(state.patientId);
    var preox = getPreox(state.preoxId);
    var m = apnoeaMetrics(p, preox);
    var healthy = getPatient("healthy");
    var healthyM = apnoeaMetrics(healthy, preox);

    /* Phone layout: narrow viewBox so labels render at ~10 to 12 px on a 360 px screen */
    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 680, H = compact ? 300 : 340;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var pad = compact ? { l: 66, r: 12, t: 24, b: 54 } : { l: 56, r: 24, t: 22, b: 46 };
    var fsTick = compact ? "15" : "12";
    var fsAxis = compact ? "15.5" : "13";
    var axX = compact ? 17 : 16;
    var pw = W - pad.l - pad.r;
    var ph = H - pad.t - pad.b;

    function xOf(t) { return pad.l + (t / 10) * pw; }
    function yOf(sat) { return pad.t + ((100 - sat) / 50) * ph; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: c.bg, rx: 8 }));

    /* Danger zone shading below SpO2 90% */
    svg.appendChild(el("rect", {
      x: pad.l, y: yOf(90), width: pw, height: yOf(50) - yOf(90),
      fill: c.orange, "fill-opacity": c.dark ? "0.10" : "0.07"
    }));

    /* Grid lines */
    [50, 60, 70, 80, 90, 100].forEach(function (sat) {
      var y = yOf(sat);
      var is90 = sat === 90;
      svg.appendChild(el("line", {
        x1: pad.l, y1: y, x2: W - pad.r, y2: y,
        stroke: is90 ? c.orange : c.grid,
        "stroke-width": is90 ? 1.8 : 1,
        "stroke-dasharray": is90 ? "6 4" : ""
      }));
      svg.appendChild(el("text", {
        x: pad.l - 10, y: y + 4, "text-anchor": "end",
        fill: is90 ? c.orange : c.muted, "font-size": fsTick,
        "font-weight": is90 ? "700" : "400"
      }, sat + "%"));
    });

    for (var t = 0; t <= 10; t += compact ? 2 : 1) {
      var x = xOf(t);
      svg.appendChild(el("line", {
        x1: x, y1: pad.t, x2: x, y2: H - pad.b,
        stroke: c.grid, "stroke-width": 1
      }));
      svg.appendChild(el("text", {
        x: x, y: H - pad.b + (compact ? 21 : 18), "text-anchor": "middle",
        fill: c.muted, "font-size": fsTick
      }, String(t)));
    }

    /* Axes */
    svg.appendChild(el("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: H - pad.b, stroke: c.axis, "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: pad.l, y1: H - pad.b, x2: W - pad.r, y2: H - pad.b, stroke: c.axis, "stroke-width": 1.5 }));

    svg.appendChild(el("text", {
      x: pad.l + pw / 2, y: H - (compact ? 12 : 10), "text-anchor": "middle",
      fill: c.text, "font-size": fsAxis, "font-weight": "600"
    }, "Apnoea time (minutes)"));
    svg.appendChild(el("text", {
      x: axX, y: pad.t + ph / 2, "text-anchor": "middle",
      fill: c.text, "font-size": fsAxis, "font-weight": "600",
      transform: "rotate(-90 " + axX + " " + (pad.t + ph / 2) + ")"
    }, "SpO2 (%)"));

    /* SpO2 90% callout label (left-aligned below line so it never collides with t90 marker) */
    svg.appendChild(el("text", {
      x: pad.l + 8, y: yOf(90) + (compact ? 50 : 15), "text-anchor": "start",
      fill: c.orange, "font-size": compact ? "14" : "11.5", "font-weight": "700"
    }, compact ? "SpO2 90% threshold" : "SpO2 90% threshold (steep desaturation below)"));

    /* Reference healthy curve (dashed grey) when comparing another patient */
    if (p.id !== "healthy") {
      var refPts = [];
      for (var rt = 0; rt <= 10.001; rt += 0.1) {
        refPts.push(xOf(Math.min(10, rt)).toFixed(1) + "," + yOf(spo2At(healthy, preox, rt)).toFixed(1));
      }
      svg.appendChild(el("polyline", {
        points: refPts.join(" "), fill: "none",
        stroke: c.grey, "stroke-width": 2, "stroke-dasharray": "7 5"
      }));
    }

    /* Active patient curve */
    var pColor = c.dark ? p.colorDark : p.colorLight;
    var pts = [];
    for (var st = 0; st <= 10.001; st += 0.08) {
      pts.push(xOf(Math.min(10, st)).toFixed(1) + "," + yOf(spo2At(p, preox, st)).toFixed(1));
    }
    svg.appendChild(el("polyline", {
      points: pts.join(" "), fill: "none",
      stroke: pColor, "stroke-width": 3.2, "stroke-linecap": "round", "stroke-linejoin": "round"
    }));

    /* Marker at time to SpO2 90% */
    if (m.t90 <= 10) {
      var mx = xOf(m.t90);
      var my = yOf(90);
      svg.appendChild(el("line", {
        x1: mx, y1: my, x2: mx, y2: H - pad.b,
        stroke: pColor, "stroke-width": 1.4, "stroke-dasharray": "3 3"
      }));
      svg.appendChild(el("circle", { cx: mx, cy: my, r: 5.5, fill: pColor, stroke: c.bg, "stroke-width": 2 }));
      var flipAt = compact ? W - 125 : W - 165;
      var lblX = mx > flipAt ? mx - 10 : mx + 10;
      var anchor = mx > flipAt ? "end" : "start";
      /* Phones: right of the marker and above the 90% line (curve has fallen there); if no room, left of the marker under the line */
      var t90Y = my - 10;
      if (compact) {
        if (mx + 10 + 104 <= W - pad.r) { anchor = "start"; lblX = mx + 10; }
        else { anchor = "end"; lblX = mx - 10; t90Y = my + 24; }
      }
      svg.appendChild(el("text", {
        x: lblX, y: t90Y, "text-anchor": anchor,
        fill: pColor, "font-size": compact ? "15" : "12.5", "font-weight": "700"
      }, "t90 = " + m.t90.toFixed(1) + " min"));
    } else {
      svg.appendChild(el("text", {
        x: W - pad.r - 8, y: yOf(97), "text-anchor": "end",
        fill: pColor, "font-size": compact ? "15" : "12.5", "font-weight": "700"
      }, compact ? "t90 > 10 min (~" + m.t90.toFixed(1) + " min)" : "t90 > 10 min (~" + m.t90.toFixed(1) + " min; monitor PaCO2)"));
    }

    /* Legend */
    var leg = document.getElementById("apnoeaLegend");
    if (leg) {
      leg.innerHTML = "";
      var item1 = document.createElement("span");
      item1.className = "pt-legend-item";
      item1.innerHTML = '<span class="pt-swatch" style="background:' + pColor + '"></span><span>' + p.label + " (" + preox.label + ")</span>";
      leg.appendChild(item1);
      if (p.id !== "healthy") {
        var item2 = document.createElement("span");
        item2.className = "pt-legend-item";
        item2.innerHTML = '<span class="pt-swatch pt-swatch--dashed" style="border-color:' + c.grey + '"></span><span>Healthy 70 kg reference (' + (healthyM.t90 > 10 ? ">10" : healthyM.t90.toFixed(1)) + " min)</span>";
        leg.appendChild(item2);
      }
    }

    /* Readout */
    var ro = document.getElementById("apnoeaReadout");
    if (ro) {
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">FRC O2 reservoir</span><span class="pt-stat-val">' + m.frcO2 + ' mL</span><span class="pt-stat-sub">FRC ' + p.frc + ' mL</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Resting VO2</span><span class="pt-stat-val">' + p.vo2 + ' mL/min</span><span class="pt-stat-sub">Metabolic demand</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Time to SpO2 90%</span><span class="pt-stat-val">' + (m.t90 > 10 ? "> 10 min" : m.t90.toFixed(1) + " min") + '</span><span class="pt-stat-sub">' + (preox.apnoeic ? "With apnoeic O2" : "No apnoeic O2") + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Steep slope (&lt;90%)</span><span class="pt-stat-val">-' + Math.round(m.slopePerMin) + '%/min</span><span class="pt-stat-sub">Desaturation rate</span></div>';
    }

    /* Explain panel */
    var ex = document.getElementById("apnoeaExplain");
    if (ex) {
      var caveat = preox.apnoeic
        ? '<div class="pt-callout pt-callout--warn"><strong>Apnoeic O2 / THRIVE caveat:</strong> Oxygenation is prolonged by aventilatory mass flow, but CO2 is not cleared. PaCO2 rises by ~1.0 to 1.5 kPa in minute 1 and ~0.4 to 0.6 kPa/min thereafter, risking hypercapnic acidosis and raised ICP.</div>'
        : (preox.id === "room"
          ? '<div class="pt-callout pt-callout--warn"><strong>Room air induction hazard:</strong> Without pre-oxygenation, the FRC holds mostly nitrogen (~80%). Even a healthy adult hits SpO2 90% in roughly 1 minute.</div>'
          : '<div class="pt-callout"><strong>Target EtO2 &gt; 85%:</strong> Use a tight-fitting facemask with 100% O2 for 3 minutes (or 8 vital capacity breaths) and sit obese or pregnant patients 20 to 30 deg head-up.</div>');
      ex.innerHTML =
        '<h3>' + p.label + '</h3>' +
        '<p>' + p.note + '</p>' +
        caveat +
        '<p style="margin-top:8px;font-size:13px;color:var(--muted);"><em>Teaching model calibrated to published Benumof (1997) and Nunn benchmarks; clinical figures flagged for senior anaesthetic review.</em></p>';
    }
  }

  /* Mechanical Ventilation Waveforms (VCV vs PCV) */
  function ventMetrics() {
    var crs = state.crs;   // mL / cmH2O
    var raw = state.raw;   // cmH2O / (L/s)
    var peep = state.peep; // cmH2O
    var ti = 1.0;          // active inspiratory flow time (s)
    var tPause = 0.3;      // end-inspiratory pause in VCV (s)
    var tTotal = 4.0;      // 15 breaths/min

    if (state.ventMode === "vcv") {
      var vt = 480; // mL (e.g. 6-7 mL/kg IBW for 70 kg adult)
      var flowLps = (vt / 1000) / ti; // 0.48 L/s -> 28.8 L/min
      var pResist = flowLps * raw;
      var pElastic = vt / crs;
      var pPlat = peep + pElastic;
      var pPeak = pPlat + pResist;
      return {
        mode: "vcv", vt: vt, flowLps: flowLps, pPeak: pPeak, pPlat: pPlat,
        pResist: pResist, driving: pElastic, peep: peep, ti: ti, tPause: tPause, tTotal: tTotal
      };
    } else {
      /* PCV: set Pinsp = 15 cmH2O above PEEP */
      var pInsp = 15;
      var pPeakPCV = peep + pInsp;
      var tau = (raw * (crs / 1000)); // time constant in seconds
      var tiPCV = 1.3;
      var fillFrac = 1 - Math.exp(-tiPCV / Math.max(0.05, tau));
      var vtPCV = Math.round(pInsp * crs * fillFrac);
      var pPlatPCV = peep + (vtPCV / crs);
      var peakFlowLps = pInsp / Math.max(1, raw);
      return {
        mode: "pcv", vt: vtPCV, flowLps: peakFlowLps, pPeak: pPeakPCV, pPlat: pPlatPCV,
        pResist: Math.max(0, pPeakPCV - pPlatPCV), driving: pPlatPCV - peep, peep: peep,
        ti: tiPCV, tPause: 0, tTotal: tTotal, tau: tau, pInsp: pInsp
      };
    }
  }

  function renderVent() {
    var svg = document.getElementById("ventSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var c = themeColors();
    var m = ventMetrics();

    /* Phone layout: narrow viewBox so labels render at ~10 to 12 px on a 360 px screen */
    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 680, H = compact ? 440 : 390;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 58 : 58, padR = compact ? 12 : 24;
    var pw = W - padL - padR;
    var fsTick = compact ? "15" : "11.5";
    var fsAxis = compact ? "15.5" : "12";
    var fsAnn = compact ? "15" : "12";
    var axX = compact ? 17 : 16;

    /* Top plot: Pressure (0 to 50 cmH2O) y: 24..184 (phones 30..206) */
    var pTop = compact ? 30 : 24, pBot = compact ? 206 : 184, pH = pBot - pTop;
    /* Bottom plot: Flow (-60 to +60 L/min) y: 224..348 (phones 252..386) */
    var fTop = compact ? 252 : 224, fBot = compact ? 386 : 348, fH = fBot - fTop;

    function xOf(t) { return padL + (t / m.tTotal) * pw; }
    function yP(val) { return pBot - (Math.min(50, Math.max(0, val)) / 50) * pH; }
    function yF(val) { return fTop + ((60 - Math.max(-60, Math.min(60, val))) / 120) * fH; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: c.bg, rx: 8 }));

    /* Pressure grid */
    [0, 10, 20, 30, 40, 50].forEach(function (pv) {
      var y = yP(pv);
      var is30 = pv === 30;
      svg.appendChild(el("line", {
        x1: padL, y1: y, x2: W - padR, y2: y,
        stroke: is30 ? c.orange : c.grid, "stroke-width": is30 ? 1.5 : 1,
        "stroke-dasharray": is30 ? "5 4" : ""
      }));
      svg.appendChild(el("text", {
        x: padL - 8, y: y + 4, "text-anchor": "end",
        fill: is30 ? c.orange : c.muted, "font-size": fsTick,
        "font-weight": is30 ? "700" : "400"
      }, String(pv)));
    });
    svg.appendChild(el("text", {
      x: W - padR - 4, y: compact ? 19 : yP(30) - 5, "text-anchor": "end",
      fill: c.orange, "font-size": compact ? "14" : "11", "font-weight": "700"
    }, compact ? "Pplat limit 30 cmH2O" : "Pplat safety limit (30 cmH2O)"));

    svg.appendChild(el("text", {
      x: axX, y: pTop + pH / 2, "text-anchor": "middle",
      fill: c.text, "font-size": fsAxis, "font-weight": "600",
      transform: "rotate(-90 " + axX + " " + (pTop + pH / 2) + ")"
    }, "Pressure (cmH2O)"));

    /* Flow grid */
    [-60, -30, 0, 30, 60].forEach(function (fv) {
      var y = yF(fv);
      svg.appendChild(el("line", {
        x1: padL, y1: y, x2: W - padR, y2: y,
        stroke: fv === 0 ? c.axis : c.grid, "stroke-width": fv === 0 ? 1.4 : 1
      }));
      svg.appendChild(el("text", {
        x: padL - 8, y: y + 4, "text-anchor": "end",
        fill: c.muted, "font-size": fsTick
      }, String(fv)));
    });
    svg.appendChild(el("text", {
      x: axX, y: fTop + fH / 2, "text-anchor": "middle",
      fill: c.text, "font-size": fsAxis, "font-weight": "600",
      transform: "rotate(-90 " + axX + " " + (fTop + fH / 2) + ")"
    }, "Flow (L/min)"));

    /* Time ticks */
    [0, 1, 2, 3, 4].forEach(function (sec) {
      var x = xOf(sec);
      svg.appendChild(el("line", { x1: x, y1: pTop, x2: x, y2: pBot, stroke: c.grid, "stroke-width": 1 }));
      svg.appendChild(el("line", { x1: x, y1: fTop, x2: x, y2: fBot, stroke: c.grid, "stroke-width": 1 }));
      svg.appendChild(el("text", { x: x, y: fBot + (compact ? 21 : 18), "text-anchor": "middle", fill: c.muted, "font-size": fsTick }, sec + " s"));
    });
    svg.appendChild(el("text", { x: padL + pw / 2, y: H - (compact ? 10 : 6), "text-anchor": "middle", fill: c.text, "font-size": compact ? "15.5" : "12.5", "font-weight": "600" }, compact ? "Time (s, 15 breaths/min)" : "Time (seconds, 15 breaths/min)"));

    /* Build pressure & flow polylines */
    var pPts = [];
    var fPts = [];
    var t0 = 0.25; // start of inspiration
    var tauExp = Math.max(0.15, state.raw * (state.crs / 1000));
    var expPeakLmin = -Math.min(58, ((m.pPlat - m.peep) / Math.max(2, state.raw)) * 60);

    for (var t = 0; t <= m.tTotal + 0.001; t += 0.02) {
      var pVal = m.peep;
      var fVal = 0;
      if (t >= t0) {
        var dt = t - t0;
        if (m.mode === "vcv") {
          if (dt <= m.ti) {
            pVal = m.peep + m.pResist + (m.driving * (dt / m.ti));
            fVal = m.flowLps * 60;
          } else if (dt <= m.ti + m.tPause) {
            /* End-inspiratory pause: zero flow, pressure drops to Pplat */
            pVal = m.pPlat;
            fVal = 0;
          } else {
            var te = dt - (m.ti + m.tPause);
            pVal = m.peep + (m.pPlat - m.peep) * Math.exp(-te / (tauExp * 0.65));
            fVal = expPeakLmin * Math.exp(-te / tauExp);
          }
        } else {
          /* PCV */
          if (dt <= m.ti) {
            pVal = m.pPeak;
            fVal = Math.min(58, m.flowLps * 60 * Math.exp(-dt / Math.max(0.08, m.tau)));
          } else {
            var te2 = dt - m.ti;
            pVal = m.peep + (m.pPeak - m.peep) * Math.exp(-te2 / (tauExp * 0.65));
            fVal = expPeakLmin * Math.exp(-te2 / tauExp);
          }
        }
      }
      pPts.push(xOf(Math.min(m.tTotal, t)).toFixed(1) + "," + yP(pVal).toFixed(1));
      fPts.push(xOf(Math.min(m.tTotal, t)).toFixed(1) + "," + yF(fVal).toFixed(1));
    }

    svg.appendChild(el("polyline", { points: pPts.join(" "), fill: "none", stroke: c.blue, "stroke-width": 3, "stroke-linejoin": "round" }));
    svg.appendChild(el("polyline", { points: fPts.join(" "), fill: "none", stroke: c.magenta, "stroke-width": 2.8, "stroke-linejoin": "round" }));

    /* Annotate Ppeak & Pplat in VCV */
    if (m.mode === "vcv") {
      var xPk = xOf(t0 + m.ti);
      var yPk = yP(m.pPeak);
      var xPl = xOf(t0 + m.ti + m.tPause * 0.55);
      var yPl = yP(m.pPlat);

      svg.appendChild(el("circle", { cx: xPk, cy: yPk, r: 4.5, fill: c.orange, stroke: c.bg, "stroke-width": 1.8 }));
      svg.appendChild(el("text", { x: xPk - 6, y: Math.max(pTop + 14, yPk - 8), "text-anchor": "end", fill: c.orange, "font-size": fsAnn, "font-weight": "700" }, "Ppeak " + m.pPeak.toFixed(0)));

      svg.appendChild(el("circle", { cx: xPl, cy: yPl, r: 4.5, fill: c.blue, stroke: c.bg, "stroke-width": 1.8 }));
      svg.appendChild(el("text", { x: xPl + 10, y: Math.min(pBot - 6, yPl + 4), "text-anchor": "start", fill: c.blue, "font-size": fsAnn, "font-weight": "700" }, "Pplat " + m.pPlat.toFixed(0) + " (grad " + m.pResist.toFixed(0) + ")"));
    } else {
      var xMid = xOf(t0 + m.ti * 0.5);
      svg.appendChild(el("text", { x: compact ? padL + 8 : xMid, y: Math.max(pTop + 14, yP(m.pPeak) - 7), "text-anchor": compact ? "start" : "middle", fill: c.blue, "font-size": fsAnn, "font-weight": "700" }, compact ? "Pinsp + PEEP " + m.pPeak.toFixed(0) + " (VT " + m.vt + " mL)" : "Set Pinsp + PEEP = " + m.pPeak.toFixed(0) + " cmH2O (VT = " + m.vt + " mL)"));
    }

    /* Legend */
    var leg = document.getElementById("ventLegend");
    if (leg) {
      leg.innerHTML =
        '<span class="pt-legend-item"><span class="pt-swatch" style="background:' + c.blue + '"></span><span>Airway pressure (cmH2O)</span></span>' +
        '<span class="pt-legend-item"><span class="pt-swatch" style="background:' + c.magenta + '"></span><span>Airway flow (L/min, +insp / -exp)</span></span>' +
        '<span class="pt-legend-item"><span class="pt-swatch pt-swatch--dashed" style="border-color:' + c.orange + '"></span><span>30 cmH2O Pplat limit</span></span>';
    }

    /* Readout */
    var ro = document.getElementById("ventReadout");
    if (ro) {
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Ppeak</span><span class="pt-stat-val">' + m.pPeak.toFixed(0) + ' cmH2O</span><span class="pt-stat-sub">Peak airway</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Pplat</span><span class="pt-stat-val">' + m.pPlat.toFixed(0) + ' cmH2O</span><span class="pt-stat-sub">Alveolar static</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Ppeak - Pplat</span><span class="pt-stat-val">' + m.pResist.toFixed(0) + ' cmH2O</span><span class="pt-stat-sub">Resistive gradient</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Delivered VT</span><span class="pt-stat-val">' + m.vt + ' mL</span><span class="pt-stat-sub">Drive ' + m.driving.toFixed(0) + ' cmH2O</span></div>';
    }

    /* Explain */
    var ex = document.getElementById("ventExplain");
    if (ex) {
      var warn = "";
      if (m.pPlat > 30) {
        warn = '<div class="pt-callout pt-callout--warn"><strong>Barotrauma warning (Pplat &gt; 30 cmH2O):</strong> Reduced compliance or excessive PEEP has pushed alveolar plateau pressure above the 30 cmH2O lung-protective ceiling. Reduce tidal volume toward 6 mL/kg IBW or review PEEP.</div>';
      } else if (m.mode === "vcv" && m.pResist >= 8) {
        warn = '<div class="pt-callout pt-callout--warn"><strong>Wide Ppeak minus Pplat gradient (' + m.pResist.toFixed(0) + ' cmH2O):</strong> Airway resistance is elevated while static alveolar pressure remains ' + m.pPlat.toFixed(0) + ' cmH2O. Check for bronchospasm, secretions, kinked ETT or biting.</div>';
      } else if (m.mode === "pcv" && m.vt < 350) {
        warn = '<div class="pt-callout pt-callout--warn"><strong>Low tidal volume in PCV (' + m.vt + ' mL):</strong> Because inspiratory pressure is capped, stiff lungs or high airway resistance reduce delivered VT, risking hypercapnia.</div>';
      } else {
        warn = '<div class="pt-callout"><strong>Safe mechanics:</strong> Pplat is within the &lt; 30 cmH2O lung-protective target and driving pressure (Pplat minus PEEP) is ' + m.driving.toFixed(0) + ' cmH2O (target &lt; 15 cmH2O).</div>';
      }
      ex.innerHTML =
        '<h3>' + (m.mode === "vcv" ? "Volume-Controlled Ventilation (VCV)" : "Pressure-Controlled Ventilation (PCV)") + '</h3>' +
        '<p>' + (m.mode === "vcv"
          ? "VCV delivers a fixed tidal volume (480 mL) using constant square inspiratory flow. The 0.3 s end-inspiratory pause stops flow so pressure falls from Ppeak to Pplat, separating airway resistance (Ppeak minus Pplat) from lung compliance."
          : "PCV holds inspiratory pressure constant at 15 cmH2O above PEEP, producing a decelerating flow curve. Peak pressure stays controlled, but delivered tidal volume drops whenever compliance falls or airway resistance rises.") + '</p>' +
        warn;
    }
  }

  function buildControls() {
    /* Patient presets */
    var pWrap = document.getElementById("awPatientPresets");
    if (pWrap) {
      pWrap.innerHTML = "";
      PATIENTS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.textContent = p.label;
        b.dataset.id = p.id;
        b.addEventListener("click", function () {
          state.patientId = p.id;
          syncControls();
          renderApnoea();
        });
        pWrap.appendChild(b);
      });
    }

    /* Pre-ox chips */
    var poWrap = document.getElementById("awPreoxModes");
    if (poWrap) {
      poWrap.innerHTML = "";
      PREOX_MODES.forEach(function (pm) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn pt-btn--secondary";
        b.textContent = pm.label;
        b.dataset.id = pm.id;
        b.addEventListener("click", function () {
          state.preoxId = pm.id;
          syncControls();
          renderApnoea();
        });
        poWrap.appendChild(b);
      });
    }

    /* Vent mode chips */
    var vmWrap = document.getElementById("ventModeChips");
    if (vmWrap) {
      vmWrap.innerHTML = "";
      [
        { id: "vcv", label: "VCV (Volume-Controlled)" },
        { id: "pcv", label: "PCV (Pressure-Controlled)" }
      ].forEach(function (vm) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn pt-btn--secondary";
        b.textContent = vm.label;
        b.dataset.id = vm.id;
        b.addEventListener("click", function () {
          state.ventMode = vm.id;
          syncControls();
          renderVent();
        });
        vmWrap.appendChild(b);
      });
    }

    /* Vent presets */
    var vpWrap = document.getElementById("ventPresets");
    if (vpWrap) {
      vpWrap.innerHTML = "";
      VENT_PRESETS.forEach(function (vp) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.textContent = vp.label;
        b.dataset.id = vp.id;
        b.addEventListener("click", function () {
          state.ventPresetId = vp.id;
          state.crs = vp.crs;
          state.raw = vp.raw;
          state.peep = vp.peep;
          syncControls();
          renderVent();
        });
        vpWrap.appendChild(b);
      });
    }

    /* Vent sliders */
    var slWrap = document.getElementById("ventSliders");
    if (slWrap) {
      slWrap.innerHTML = "";
      var specs = [
        { key: "crs", label: "Compliance (Crs)", min: 20, max: 100, step: 1, unit: " mL/cmH2O", hint: "Normal ~60, ARDS ~25, Emphysema ~95" },
        { key: "raw", label: "Airway resistance (Raw)", min: 3, max: 25, step: 1, unit: " cmH2O/(L/s)", hint: "Normal ~5, Bronchospasm/kink ~20" },
        { key: "peep", label: "PEEP", min: 0, max: 15, step: 1, unit: " cmH2O", hint: "Recruits alveoli; raises Ppeak and Pplat" }
      ];
      specs.forEach(function (sp) {
        var row = document.createElement("div");
        row.className = "pt-slider-row";
        row.innerHTML =
          '<div class="pt-slider-head"><label class="pt-slider-label" for="sl_' + sp.key + '">' + sp.label + '</label><span class="pt-slider-val" id="vl_' + sp.key + '"></span></div>' +
          '<input type="range" id="sl_' + sp.key + '" min="' + sp.min + '" max="' + sp.max + '" step="' + sp.step + '" value="' + state[sp.key] + '">' +
          '<div class="pt-slider-hint">' + sp.hint + '</div>';
        slWrap.appendChild(row);
        row.querySelector("input").addEventListener("input", function (e) {
          state[sp.key] = Number(e.target.value);
          state.ventPresetId = "custom";
          syncControls();
          renderVent();
        });
      });
    }

    /* Mode tabs */
    var tAp = document.getElementById("awTabApnoea");
    var tVn = document.getElementById("awTabVent");
    var pAp = document.getElementById("awPanelApnoea");
    var pVn = document.getElementById("awPanelVent");
    function setTab(which) {
      state.activeTab = which;
      var isAp = which === "apnoea";
      if (tAp) { tAp.classList.toggle("is-active", isAp); tAp.setAttribute("aria-selected", isAp ? "true" : "false"); }
      if (tVn) { tVn.classList.toggle("is-active", !isAp); tVn.setAttribute("aria-selected", !isAp ? "true" : "false"); }
      if (pAp) pAp.hidden = !isAp;
      if (pVn) pVn.hidden = isAp;
      if (isAp) renderApnoea(); else renderVent();
    }
    if (tAp) tAp.addEventListener("click", function () { setTab("apnoea"); });
    if (tVn) tVn.addEventListener("click", function () { setTab("vent"); });
  }

  function syncControls() {
    document.querySelectorAll("#awPatientPresets button").forEach(function (b) {
      var on = b.dataset.id === state.patientId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("#awPreoxModes button").forEach(function (b) {
      var on = b.dataset.id === state.preoxId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("#ventModeChips button").forEach(function (b) {
      var on = b.dataset.id === state.ventMode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("#ventPresets button").forEach(function (b) {
      var on = b.dataset.id === state.ventPresetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var crsIn = document.getElementById("sl_crs");
    var rawIn = document.getElementById("sl_raw");
    var peepIn = document.getElementById("sl_peep");
    if (crsIn) { crsIn.value = state.crs; document.getElementById("vl_crs").textContent = state.crs + " mL/cmH2O"; }
    if (rawIn) { rawIn.value = state.raw; document.getElementById("vl_raw").textContent = state.raw + " cmH2O/(L/s)"; }
    if (peepIn) { peepIn.value = state.peep; document.getElementById("vl_peep").textContent = state.peep + " cmH2O"; }
  }

  function init() {
    buildControls();
    syncControls();
    renderApnoea();
    renderVent();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({ questions: QUIZ });
    }

    var obs = new MutationObserver(function () {
      renderApnoea();
      renderVent();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });

    var rzT = null;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { renderApnoea(); renderVent(); }, 120);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
