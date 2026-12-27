/* Interactive Control of Breathing and Drive explorer.
   Part A: Hypercapnic Ventilatory Response (Minute Ventilation L/min vs PaCO2 kPa)
           6 clinical presets + live PaCO2 slider + apnoeic threshold marker.
   Part B: Hypoxic Ventilatory Response (Minute Ventilation L/min vs PaO2 kPa)
           Hyperbolic carotid body curve comparing Normal PaCO2, Hypercapnia, and 0.1 MAC Volatile anaesthetic.
   Plus 6-question revisitable Test yourself! quiz via PhysioTool.initQuiz. */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var KPA_TO_MMHG = 7.5006;

  var CO2_PRESETS = [
    {
      id: "normal",
      label: "Normal awake",
      badge: "Normal central CO2 drive",
      slope: 18.0,
      threshold: 4.9,
      defaultPaco2: 5.3,
      summary: "Normal linear central chemoreceptor response (~15 to 20 L/min per kPa rise in PaCO2). At resting PaCO2 5.3 kPa (40 mmHg), minute ventilation is ~7.2 L/min.",
      mechanism: "Dissolved CO2 crosses the blood-brain barrier freely, lowers CSF pH, and stimulates medullary chemoreceptors (~70 to 80% of steady-state drive).",
      clinical: "Extrapolated apnoeic threshold sits around 4.9 kPa, though wakefulness behavioural drive maintains breathing in an awake person."
    },
    {
      id: "opioid",
      label: "Opioid analgesia (right shift)",
      badge: "Right shift + reduced slope",
      slope: 8.5,
      threshold: 6.0,
      defaultPaco2: 6.5,
      summary: "Mu-opioid agonists shift the CO2 response curve to the right (higher apnoeic threshold ~6.0 kPa) and reduce its slope (~8.5 L/min/kPa). At normal PaCO2 5.3 kPa, spontaneous drive falls below threshold.",
      mechanism: "Direct inhibition of brainstem rhythm-generating neurons (pre-Botzinger complex) and blunted central chemoreceptor gain reduce respiratory rate first.",
      clinical: "Titrate opioids cautiously and monitor respiratory rate, sedation score and capnography; naloxone reverses mu-receptor depression."
    },
    {
      id: "volatile",
      label: "Volatile / Propofol (blunted)",
      badge: "Marked blunting · High apnoeic threshold",
      slope: 4.5,
      threshold: 6.4,
      defaultPaco2: 7.2,
      summary: "Volatile anaesthetics (~1 MAC) and propofol cause dose-dependent severe flattening (~4.5 L/min/kPa) and right shift (apnoeic threshold ~6.4 kPa), leading to hypercapnia during spontaneous ventilation.",
      mechanism: "GABA-A potentiation and brainstem depression reduce both central hypercapnic and peripheral hypoxic ventilatory drive.",
      clinical: "Volatiles classically cause rapid, shallow breathing (high dead-space fraction); controlled ventilation is often needed to maintain normocapnia."
    },
    {
      id: "hypoxia",
      label: "Hypoxia potentiation (steeper)",
      badge: "Steeper slope · Synergistic drive",
      slope: 32.0,
      threshold: 4.7,
      defaultPaco2: 5.5,
      summary: "Concomitant hypoxaemia (PaO2 ~6.5 kPa) synergistically steepens the hypercapnic response curve (~32 L/min/kPa) and shifts it slightly left.",
      mechanism: "Carotid body peripheral chemoreceptors amplify the medullary response to CO2 when arterial PaO2 falls below ~8 kPa.",
      clinical: "Explains the vigorous hyperventilation seen in acute hypoxaemic respiratory distress, and why correcting hypoxia gently reduces excess ventilatory effort."
    },
    {
      id: "copd",
      label: "Chronic hypercapnic COPD",
      badge: "Blunted CO2 sensitivity · Raised CSF HCO3-",
      slope: 6.0,
      threshold: 6.3,
      defaultPaco2: 7.4,
      summary: "Chronic CO2 retention shifts the response curve right (threshold ~6.3 kPa) and flattens its slope (~6 L/min/kPa). Resting PaCO2 settles higher (~7.0 to 7.5 kPa).",
      mechanism: "Compensatory rise in plasma and CSF HCO3- buffers CSF pH back towards ~7.32, reducing central H+ stimulation; high work of breathing further limits ventilatory output.",
      clinical: "Target SpO2 88 to 92% (BTS): uncontrolled high-flow O2 worsens PaCO2 mainly via loss of hypoxic pulmonary vasoconstriction and the Haldane effect."
    },
    {
      id: "acidosis",
      label: "Metabolic acidosis (left shift)",
      badge: "Left shift · Kussmaul compensation",
      slope: 20.0,
      threshold: 3.8,
      defaultPaco2: 4.2,
      summary: "Raised arterial H+ shifts the CO2 response curve sharply left (threshold ~3.8 kPa), driving compensatory hyperventilation even when PaCO2 is low.",
      mechanism: "Peripheral carotid body chemoreceptors sense arterial acidaemia immediately and stimulate minute ventilation to blow off CO2 (e.g. Kussmaul breathing in DKA).",
      clinical: "Never sedate or hypoventilate a patient compensating for severe metabolic acidosis without matching their high minute ventilation on a ventilator."
    }
  ];

  var O2_PRESETS = [
    {
      id: "normocapnia",
      label: "Normal PaCO2 (5.3 kPa)",
      badge: "Classic hyperbolic carotid body curve",
      summary: "Minute ventilation stays nearly flat (~7 L/min) from PaO2 16 kPa down to ~8 kPa (60 mmHg), because haemoglobin remains >90% saturated. Below 8 kPa, carotid body firing surges steeply.",
      mechanism: "Carotid body type I glomus cells sense arterial PaO2 via O2-sensitive K+ channels and signal the medulla via the glossopharyngeal nerve (CN IX).",
      clinical: "Because carotid bodies sense PaO2 rather than CaO2, anaemia and CO poisoning (normal PaO2) do not strongly trigger this hypoxic surge."
    },
    {
      id: "hypercapnia",
      label: "Hypercapnia (PaCO2 6.5 kPa)",
      badge: "Synergistic upward and rightward shift",
      summary: "Raising PaCO2 from 5.3 to 6.5 kPa shifts the entire hypoxic response curve upward and causes the steep hypoxic surge to begin earlier (around PaO2 9 to 10 kPa).",
      mechanism: "Central hypercapnic drive and peripheral carotid body hypoxic signalling interact multiplicatively rather than merely adding together.",
      clinical: "A patient who is both hypercapnic and hypoxaemic experiences intense respiratory distress unless centrally depressed by drugs or fatigue."
    },
    {
      id: "volatile_01",
      label: "Volatile anaesthetic (0.1 MAC)",
      badge: "FRCA classic · Severe hypoxic blunting",
      summary: "Even sub-anaesthetic 0.1 MAC volatile (sevoflurane, isoflurane, desflurane) severely blunts the hypoxic ventilatory response by ~50 to 70%, flattening the surge below 8 kPa. At 1.0 MAC, hypoxic drive is virtually abolished.",
      mechanism: "Volatile agents directly inhibit carotid body glomus cell depolarisation and neurotransmitter release at concentrations far below those needed for unconsciousness.",
      clinical: "Critical recovery-room (PACU) hazard: a patient who is awake after surgery still has ~0.1 to 0.2 MAC end-tidal volatile and cannot mount a normal ventilatory rescue if airway obstruction or hypoxaemia occurs."
    }
  ];

  var QUIZ = [
    {
      co2: "normal",
      prompt: "Where are the central chemoreceptors located, and what is their direct chemical stimulus?",
      options: [
        "Carotid bifurcation; arterial PaO2",
        "Ventrolateral surface of the medulla; CSF H+ concentration derived from dissolved CO2",
        "Aortic arch; arterial oxygen content (CaO2)",
        "Pontine pneumotaxic centre; blood HCO3- concentration"
      ],
      answer: 1,
      explain: "Central chemoreceptors sit near the ventrolateral medullary surface and respond to CSF H+ ions. Dissolved CO2 crosses the blood-brain barrier freely and hydrates to H+ + HCO3- in poorly buffered CSF."
    },
    {
      co2: "normal",
      prompt: "What is the approximate normal slope of the linear hypercapnic ventilatory response in a healthy awake adult?",
      options: [
        "2 to 4 L/min per kPa rise in PaCO2",
        "6 to 8 L/min per kPa rise in PaCO2",
        "15 to 20 L/min per kPa rise in PaCO2",
        "45 to 60 L/min per kPa rise in PaCO2"
      ],
      answer: 2,
      explain: "In a normal awake adult, minute ventilation rises linearly by approximately 15 to 20 L/min for every 1 kPa increase in PaCO2 (~2 to 3 L/min per mmHg)."
    },
    {
      co2: "opioid",
      prompt: "How does a therapeutic dose of intravenous morphine alter the hypercapnic ventilatory response curve?",
      options: [
        "Shifts it left and steepens the slope",
        "Shifts it right, reduces the slope, and raises the apnoeic threshold",
        "Leaves the slope unchanged and lowers the apnoeic threshold",
        "Eliminates hypoxic drive while leaving the CO2 curve untouched"
      ],
      answer: 1,
      explain: "Opioids act on brainstem mu receptors to shift the CO2 response curve rightward (raising the apnoeic threshold) and flatten its slope, so a higher PaCO2 is required to maintain spontaneous breathing."
    },
    {
      o2: "normocapnia",
      prompt: "Below approximately what arterial PaO2 does the peripheral carotid body hypoxic ventilatory response curve begin to surge steeply, and which cranial nerve carries carotid body afferents?",
      options: [
        "Below ~12 kPa; vagus nerve (CN X)",
        "Below ~8 kPa (~60 mmHg); glossopharyngeal nerve (CN IX)",
        "Below ~5 kPa (~38 mmHg); hypoglossal nerve (CN XII)",
        "Linearly from 16 kPa downward; phrenic nerve (C3 to C5)"
      ],
      answer: 1,
      explain: "The carotid body hypoxic response is hyperbolic: flat above PaO2 ~8 kPa (60 mmHg) and surging steeply below 8 kPa. Carotid body afferents travel via the carotid sinus nerve, a branch of the glossopharyngeal nerve (CN IX)."
    },
    {
      o2: "volatile_01",
      prompt: "What effect does a sub-anaesthetic concentration of 0.1 MAC sevoflurane in recovery (PACU) have on the hypoxic ventilatory response?",
      options: [
        "No effect until concentrations exceed 1.0 MAC",
        "Potentiates hypoxic drive by sensitising carotid bodies",
        "Severely blunts the hypoxic ventilatory response (~50 to 70% reduction)",
        "Reverses opioid-induced respiratory depression"
      ],
      answer: 2,
      explain: "A classic FRCA concept: even 0.1 MAC of a volatile anaesthetic depresses carotid body signalling and blunts the hypoxic ventilatory response by ~50 to 70% (and 1.0 MAC virtually abolishes it), making recovery patients vulnerable to hypoxaemia."
    },
    {
      o2: "normocapnia",
      prompt: "Why does carbon monoxide poisoning (40% COHb, normal PaO2 13 kPa) fail to trigger a strong carotid body hypoxic ventilatory response?",
      options: [
        "Carbon monoxide directly stimulates medullary chemoreceptors instead",
        "Carotid bodies have very high blood flow per gram and sense arterial PaO2 rather than total O2 content (CaO2)",
        "Carbon monoxide increases CSF pH",
        "Carotid bodies only respond to venous PvO2"
      ],
      answer: 1,
      explain: "Carotid bodies receive ~2,000 mL/100 g/min blood flow, so O2 extraction is negligible and tissue PO2 matches arterial PaO2. Because PaO2 is normal in CO poisoning and anaemia, carotid bodies are not strongly stimulated."
    }
  ];

  var state = {
    co2Id: "normal",
    paco2: 5.3,
    o2Id: "normocapnia",
    pao2: 12.0
  };

  function isDark() {
    return document.documentElement.getAttribute("data-scheme") === "dark";
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    }
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* Phone layout: narrower viewBox so chart text renders at about 10 to 12 px on a 360 px screen */
  function isCompact() {
    return window.innerWidth <= 540;
  }

  function getCo2Preset(id) {
    for (var i = 0; i < CO2_PRESETS.length; i++) {
      if (CO2_PRESETS[i].id === id) return CO2_PRESETS[i];
    }
    return CO2_PRESETS[0];
  }

  function getO2Preset(id) {
    for (var i = 0; i < O2_PRESETS.length; i++) {
      if (O2_PRESETS[i].id === id) return O2_PRESETS[i];
    }
    return O2_PRESETS[0];
  }

  function veHypercapnic(paco2, preset) {
    if (paco2 <= preset.threshold) return 0;
    return (paco2 - preset.threshold) * preset.slope;
  }

  /* Hyperbolic hypoxic response VE(PaO2) = V0 + A / (PaO2 - C) */
  function veHypoxic(pao2, modeId) {
    var p = Math.max(4.1, pao2);
    if (modeId === "hypercapnia") {
      return 16.0 + 34.0 / (p - 3.3);
    }
    if (modeId === "volatile_01") {
      return 5.8 + 5.2 / (p - 3.2);
    }
    /* normocapnia: flat ~7.5 at 13 kPa, ~12 at 8 kPa, ~33 at 4.5 kPa */
    return 6.2 + 28.0 / (p - 3.5);
  }

  function renderCo2() {
    var svg = document.getElementById("co2Svg");
    if (!svg) return;
    svg.innerHTML = "";

    var preset = getCo2Preset(state.co2Id);
    var norm = CO2_PRESETS[0];
    var dark = isDark();

    var compact = isCompact();
    var W = compact ? 340 : 640, H = compact ? 300 : 330;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 46 : 58, padR = compact ? 12 : 24, padT = compact ? 30 : 22, padB = compact ? 50 : 48;
    var pW = W - padL - padR;
    var pH = H - padT - padB;
    var minP = 3.0, maxP = 10.0;
    var maxV = 65;

    function xOf(p) { return padL + ((p - minP) / (maxP - minP)) * pW; }
    function yOf(v) { return padT + (1 - Math.min(maxV, Math.max(0, v)) / maxV) * pH; }

    var colA = cssVar("--series-a", dark ? "#60A5FA" : "#184A63");
    var colC = cssVar("--series-c", dark ? "#E879F9" : "#9E2B6B");
    var colRef = cssVar("--series-e", dark ? "#94A3B8" : "#64748B");
    var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
    var axisCol = dark ? "#94A3B8" : "#475569";
    var textCol = dark ? "#E2E8F0" : "#1E293B";

    /* Normal PaCO2 shaded band (4.7 to 6.0 kPa) */
    svg.appendChild(svgEl("rect", {
      x: xOf(4.7), y: padT, width: xOf(6.0) - xOf(4.7), height: pH,
      fill: colA, "fill-opacity": dark ? "0.08" : "0.06"
    }));
    svg.appendChild(svgEl("text", compact ? { x: xOf(5.35), y: 18, "text-anchor": "middle", fill: axisCol, "font-size": "13", "font-weight": "600" } : { x: xOf(5.35), y: padT + 13, "text-anchor": "middle", fill: axisCol, "font-size": "10", "font-weight": "600" }, "Normal PaCO2"));

    /* Grid */
    for (var gp = 3; gp <= 10; gp += 1) {
      var showGp = !compact || gp % 2 === 1;
      svg.appendChild(svgEl("line", { x1: xOf(gp), y1: padT, x2: xOf(gp), y2: H - padB, stroke: gridCol, "stroke-width": "1" }));
      if (showGp) svg.appendChild(svgEl("text", { x: xOf(gp), y: H - padB + (compact ? 19 : 16), "text-anchor": "middle", fill: axisCol, "font-size": compact ? "14" : "11" }, gp.toFixed(0)));
    }
    for (var gv = 0; gv <= 60; gv += 10) {
      svg.appendChild(svgEl("line", { x1: padL, y1: yOf(gv), x2: W - padR, y2: yOf(gv), stroke: gridCol, "stroke-width": "1" }));
      svg.appendChild(svgEl("text", { x: padL - 8, y: yOf(gv) + (compact ? 5 : 4), "text-anchor": "end", fill: axisCol, "font-size": compact ? "14" : "11" }, String(gv)));
    }

    /* Axes */
    svg.appendChild(svgEl("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: axisCol, "stroke-width": "1.6" }));
    svg.appendChild(svgEl("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: axisCol, "stroke-width": "1.6" }));
    svg.appendChild(svgEl("text", { x: padL + pW / 2, y: H - 8, "text-anchor": "middle", fill: textCol, "font-size": compact ? "14.5" : "12", "font-weight": "600" }, "Arterial PaCO2 (kPa)"));
    svg.appendChild(svgEl("text", {
      x: compact ? 15 : 16, y: padT + pH / 2, "text-anchor": "middle", fill: textCol, "font-size": compact ? "14" : "12", "font-weight": "600",
      transform: "rotate(-90 " + (compact ? 15 : 16) + " " + (padT + pH / 2) + ")"
    }, "Minute ventilation VE (L/min)"));

    var refBox = null;
    /* Normal awake dashed reference line */
    if (preset.id !== "normal") {
      var refP2 = Math.min(maxP, norm.threshold + maxV / norm.slope);
      svg.appendChild(svgEl("line", {
        x1: xOf(norm.threshold), y1: yOf(0),
        x2: xOf(refP2), y2: yOf(veHypercapnic(refP2, norm)),
        stroke: colRef, "stroke-width": "2", "stroke-dasharray": "6 4"
      }));
      /* Label sits beside the dashed line lower down, clear of the live VE tag at the top right */
      var refLblP = Math.min(refP2, norm.threshold + 36 / norm.slope);
      svg.appendChild(svgEl("text", { x: xOf(refLblP) + 8, y: yOf(veHypercapnic(refLblP, norm)) + 16, fill: colRef, "font-size": compact ? "13.5" : "10.5", "font-weight": "600" }, "Normal ref"));
      if (compact) {
        var rbX = xOf(refLblP) + 8, rbY = yOf(veHypercapnic(refLblP, norm)) + 16;
        refBox = { l: rbX, r: rbX + 72, t: rbY - 11, b: rbY + 4 };
      }
    }

    /* Active curve */
    var actP2 = Math.min(maxP, preset.threshold + maxV / preset.slope);
    svg.appendChild(svgEl("line", {
      x1: xOf(preset.threshold), y1: yOf(0),
      x2: xOf(actP2), y2: yOf(veHypercapnic(actP2, preset)),
      stroke: colA, "stroke-width": "3", "stroke-linecap": "round"
    }));

    /* Apnoeic threshold dotted drop line and diamond marker */
    svg.appendChild(svgEl("line", {
      x1: xOf(preset.threshold), y1: padT + 18, x2: xOf(preset.threshold), y2: yOf(0),
      stroke: colC, "stroke-width": "1.6", "stroke-dasharray": "3 3"
    }));
    var tx = xOf(preset.threshold), ty = yOf(0);
    svg.appendChild(svgEl("polygon", {
      points: tx + "," + (ty - 6) + " " + (tx + 6) + "," + ty + " " + tx + "," + (ty + 6) + " " + (tx - 6) + "," + ty,
      fill: colC, stroke: dark ? "#0F172A" : "#FFFFFF", "stroke-width": "1.4"
    }));
    var haloCol = dark ? "#0F172A" : "#FFFFFF";
    var thrBox = null;
    if (compact) {
      var thrX = Math.min(W - padR - 118, Math.max(padL + 4, tx + 6));
      var thrW = ("Threshold " + preset.threshold.toFixed(1) + " kPa").length * 7.6;
      thrBox = { l: thrX, r: thrX + thrW, t: ty - 10 - 11, b: ty - 10 + 4 };
    }

    /* Live PaCO2 marker */
    var curVe = veHypercapnic(state.paco2, preset);
    var mx = xOf(state.paco2);
    var my = yOf(curVe);
    svg.appendChild(svgEl("line", { x1: mx, y1: my, x2: mx, y2: yOf(0), stroke: colA, "stroke-width": "1.2", "stroke-dasharray": "3 3", "opacity": "0.7" }));
    svg.appendChild(svgEl("circle", { cx: mx, cy: my, r: "6", fill: colA, stroke: dark ? "#0F172A" : "#FFFFFF", "stroke-width": "2" }));

    var tagX = mx > W - (compact ? 120 : 150) ? mx - (compact ? 96 : 118) : mx + 10;
    var tagY = Math.max(padT + 22, Math.min(H - padB - 24, my - 8));
    if (compact) {
      /* Phones: keep the live VE tag clear of the "Normal ref" and apnoeic threshold labels */
      var tagStr = curVe <= 0.1 ? "Below threshold (apnoea)" : curVe.toFixed(1) + " L/min";
      var tagW = tagStr.length * 8.2;
      var boxes = [];
      if (thrBox) boxes.push(thrBox);
      if (refBox) boxes.push(refBox);
      var hit = function (x, y, w) {
        var b = { l: x, r: x + w, t: y - 12, b: y + 4 };
        return boxes.some(function (o) { return b.l < o.r + 2 && b.r > o.l - 2 && b.t < o.b + 2 && b.b > o.t - 2; });
      };
      var cands = curVe <= 0.1
        ? [[padL + 6, ty - 30], [padL + 6, ty - 48], [mx + 10, ty - 30]]
        : [[mx + 10, my - 10], [mx - 10 - tagW, my - 10], [mx + 10, my - 28], [mx - 10 - tagW, my - 28], [mx + 10, my + 20], [mx - 10 - tagW, my + 20], [mx - tagW / 2, my - 30]];
      var placed = false;
      for (var ci = 0; ci < cands.length && !placed; ci++) {
        var cx = Math.max(padL + 4, Math.min(W - padR - tagW - 2, cands[ci][0]));
        var cy = Math.max(padT + 14, Math.min(H - padB - 6, cands[ci][1]));
        if (!hit(cx, cy, tagW)) { tagX = cx; tagY = cy; placed = true; }
      }
      if (!placed && curVe <= 0.1) { tagX = padL + 6; tagY = ty - 30; }
    }
    svg.appendChild(svgEl("text", { x: tagX, y: tagY, fill: textCol, "font-size": compact ? "14.5" : "11.5", "font-weight": "700",
      "paint-order": "stroke", stroke: haloCol, "stroke-width": "4.5", "stroke-linejoin": "round" },
      curVe <= 0.1 ? "Below threshold (apnoea)" : curVe.toFixed(1) + " L/min"));
    /* S-289: draw the threshold label after the curves and the live marker so presets cannot cover it; lift it clear of the diamond. */
    svg.appendChild(svgEl("text", {
      x: Math.min(W - padR - (compact ? 118 : 70), Math.max(padL + 4, tx + 6)), y: compact ? ty - 16 : ty - 10,
      fill: colC, "font-size": compact ? "13" : "10.5", "font-weight": "700",
      "paint-order": "stroke", stroke: haloCol, "stroke-width": "4.5", "stroke-linejoin": "round"
    }, "Threshold " + preset.threshold.toFixed(1) + " kPa"));

    /* Readouts */
    var rBox = document.getElementById("co2Readout");
    if (rBox) {
      var mmhg = (state.paco2 * KPA_TO_MMHG).toFixed(0);
      var status = curVe <= 0.1 ? "Below apnoeic threshold" : (curVe < 5 ? "Hypoventilation" : (curVe > 15 ? "Strong hypercapnic drive" : "Resting ventilation"));
      rBox.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">PaCO2</span><span class="pt-stat-val">' + state.paco2.toFixed(1) + ' kPa (' + mmhg + ' mmHg)</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Minute ventilation (VE)</span><span class="pt-stat-val">' + curVe.toFixed(1) + ' L/min</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Slope / Apnoeic threshold</span><span class="pt-stat-val">' + preset.slope.toFixed(1) + ' L/min/kPa · ' + preset.threshold.toFixed(1) + ' kPa</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Ventilatory state</span><span class="pt-stat-val">' + status + '</span></div>';
    }

    var eBox = document.getElementById("co2Explain");
    if (eBox) {
      eBox.innerHTML =
        '<span class="pt-badge">' + preset.badge + '</span>' +
        '<h3>' + preset.label + '</h3>' +
        '<p>' + preset.summary + '</p>' +
        '<p><strong>Mechanism:</strong> ' + preset.mechanism + '</p>' +
        '<p><strong>Clinical link:</strong> ' + preset.clinical + '</p>';
    }
  }

  function renderO2() {
    var svg = document.getElementById("o2Svg");
    if (!svg) return;
    svg.innerHTML = "";

    var preset = getO2Preset(state.o2Id);
    var dark = isDark();

    var compact = isCompact();
    var W = compact ? 320 : 640, H = compact ? 300 : 310;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 44 : 58, padR = compact ? 12 : 24, padT = compact ? 30 : 22, padB = compact ? 50 : 48;
    var pW = W - padL - padR;
    var pH = H - padT - padB;
    var minP = 4.0, maxP = 16.0;
    var maxV = 45;

    function xOf(p) { return padL + ((p - minP) / (maxP - minP)) * pW; }
    function yOf(v) { return padT + (1 - Math.min(maxV, Math.max(0, v)) / maxV) * pH; }

    var colA = cssVar("--series-a", dark ? "#60A5FA" : "#184A63");
    var colB = cssVar("--series-b", dark ? "#FB923C" : "#C85A17");
    var colC = cssVar("--series-c", dark ? "#E879F9" : "#9E2B6B");
    var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
    var axisCol = dark ? "#94A3B8" : "#475569";
    var textCol = dark ? "#E2E8F0" : "#1E293B";

    /* Hypoxic surge threshold zone (< 8 kPa) */
    svg.appendChild(svgEl("rect", {
      x: xOf(4.0), y: padT, width: xOf(8.0) - xOf(4.0), height: pH,
      fill: colB, "fill-opacity": dark ? "0.10" : "0.07"
    }));
    svg.appendChild(svgEl("line", { x1: xOf(8.0), y1: padT, x2: xOf(8.0), y2: H - padB, stroke: colB, "stroke-width": "1.3", "stroke-dasharray": "4 3" }));
    svg.appendChild(svgEl("text", compact ? { x: xOf(6.0), y: 18, "text-anchor": "middle", fill: colB, "font-size": "13.5", "font-weight": "700" } : { x: xOf(6.0), y: padT + 14, "text-anchor": "middle", fill: colB, "font-size": "10.5", "font-weight": "700" }, "Hypoxic surge (< 8 kPa)"));

    /* Grid */
    for (var gp = 4; gp <= 16; gp += 2) {
      svg.appendChild(svgEl("line", { x1: xOf(gp), y1: padT, x2: xOf(gp), y2: H - padB, stroke: gridCol, "stroke-width": "1" }));
      svg.appendChild(svgEl("text", { x: xOf(gp), y: H - padB + (compact ? 19 : 16), "text-anchor": "middle", fill: axisCol, "font-size": compact ? "14" : "11" }, String(gp)));
    }
    for (var gv = 0; gv <= 45; gv += 10) {
      svg.appendChild(svgEl("line", { x1: padL, y1: yOf(gv), x2: W - padR, y2: yOf(gv), stroke: gridCol, "stroke-width": "1" }));
      svg.appendChild(svgEl("text", { x: padL - 8, y: yOf(gv) + (compact ? 5 : 4), "text-anchor": "end", fill: axisCol, "font-size": compact ? "14" : "11" }, String(gv)));
    }

    /* Axes */
    svg.appendChild(svgEl("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: axisCol, "stroke-width": "1.6" }));
    svg.appendChild(svgEl("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: axisCol, "stroke-width": "1.6" }));
    svg.appendChild(svgEl("text", { x: padL + pW / 2, y: H - 8, "text-anchor": "middle", fill: textCol, "font-size": compact ? "14.5" : "12", "font-weight": "600" }, "Arterial PaO2 (kPa)"));
    svg.appendChild(svgEl("text", {
      x: compact ? 15 : 16, y: padT + pH / 2, "text-anchor": "middle", fill: textCol, "font-size": compact ? "14" : "12", "font-weight": "600",
      transform: "rotate(-90 " + (compact ? 15 : 16) + " " + (padT + pH / 2) + ")"
    }, "Minute ventilation VE (L/min)"));

    /* Draw all 3 comparison curves with distinct strokes + highlight active curve */
    var curves = [
      { id: "normocapnia", col: colA, dash: "", label: "Normal PaCO2" },
      { id: "hypercapnia", col: colB, dash: "7 4", label: "Hypercapnia 6.5 kPa" },
      { id: "volatile_01", col: colC, dash: "3 3", label: "0.1 MAC volatile" }
    ];

    curves.forEach(function (c) {
      var pts = [];
      for (var p = 4.2; p <= 16.0; p += 0.2) {
        var v = veHypoxic(p, c.id);
        if (v <= maxV) {
          pts.push(xOf(p).toFixed(1) + "," + yOf(v).toFixed(1));
        }
      }
      var active = c.id === state.o2Id;
      svg.appendChild(svgEl("polyline", {
        points: pts.join(" "),
        fill: "none",
        stroke: c.col,
        "stroke-width": active ? "3.2" : "1.8",
        "stroke-dasharray": c.dash,
        "opacity": active ? "1" : "0.62",
        "stroke-linecap": "round"
      }));
    });

    /* Direct right-end labels with halo for phone legibility (S-267) */
    var o2Halo = dark ? "#0F172A" : "#FFFFFF";
    var o2LblStyle = { "text-anchor": "end", "font-size": compact ? "13" : "10.5", "font-weight": "700", "paint-order": "stroke", stroke: o2Halo, "stroke-width": "4.5", "stroke-linejoin": "round" };
    svg.appendChild(svgEl("text", Object.assign({ x: xOf(15.8), y: yOf(veHypoxic(15.8, "hypercapnia")) - (compact ? 10 : 6), fill: colB }, o2LblStyle), "Hypercapnia"));
    svg.appendChild(svgEl("text", Object.assign({ x: xOf(15.8), y: yOf(veHypoxic(15.8, "normocapnia")) - (compact ? 8 : 6), fill: colA }, o2LblStyle), "Normal PaCO2"));
    svg.appendChild(svgEl("text", Object.assign({ x: xOf(15.8), y: yOf(veHypoxic(15.8, "volatile_01")) + (compact ? 16 : 13), fill: colC }, o2LblStyle), "0.1 MAC volatile"));

    /* Active PaO2 marker */
    var activeCol = state.o2Id === "hypercapnia" ? colB : (state.o2Id === "volatile_01" ? colC : colA);
    var curVe = veHypoxic(state.pao2, state.o2Id);
    var mx = xOf(state.pao2);
    var my = yOf(curVe);
    svg.appendChild(svgEl("line", { x1: mx, y1: my, x2: mx, y2: yOf(0), stroke: activeCol, "stroke-width": "1.2", "stroke-dasharray": "3 3", "opacity": "0.7" }));
    svg.appendChild(svgEl("circle", { cx: mx, cy: my, r: "6", fill: activeCol, stroke: dark ? "#0F172A" : "#FFFFFF", "stroke-width": "2" }));

    /* Readouts */
    var orBox = document.getElementById("o2Readout");
    if (orBox) {
      var mmhg = (state.pao2 * KPA_TO_MMHG).toFixed(0);
      var normVe = veHypoxic(state.pao2, "normocapnia");
      var firing = state.pao2 < 8.0
        ? (state.o2Id === "volatile_01" ? "Blunted by 0.1 MAC volatile!" : "Strong carotid body surge")
        : "Minimal hypoxic drive (flat plateau)";
      orBox.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Arterial PaO2</span><span class="pt-stat-val">' + state.pao2.toFixed(1) + ' kPa (' + mmhg + ' mmHg)</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Active VE</span><span class="pt-stat-val">' + curVe.toFixed(1) + ' L/min</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Normal PaCO2 ref VE</span><span class="pt-stat-val">' + normVe.toFixed(1) + ' L/min</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Carotid body drive</span><span class="pt-stat-val">' + firing + '</span></div>';
    }

    var oeBox = document.getElementById("o2Explain");
    if (oeBox) {
      oeBox.innerHTML =
        '<span class="pt-badge">' + preset.badge + '</span>' +
        '<h3>' + preset.label + '</h3>' +
        '<p>' + preset.summary + '</p>' +
        '<p><strong>Mechanism:</strong> ' + preset.mechanism + '</p>' +
        '<p><strong>Clinical link:</strong> ' + preset.clinical + '</p>';
    }
  }

  function syncSliders() {
    var cIn = document.getElementById("cb_paco2");
    var cVal = document.getElementById("cb_paco2_val");
    if (cIn) cIn.value = String(state.paco2);
    if (cVal) cVal.textContent = state.paco2.toFixed(1) + " kPa (" + (state.paco2 * KPA_TO_MMHG).toFixed(0) + " mmHg)";

    var oIn = document.getElementById("cb_pao2");
    var oVal = document.getElementById("cb_pao2_val");
    if (oIn) oIn.value = String(state.pao2);
    if (oVal) oVal.textContent = state.pao2.toFixed(1) + " kPa (" + (state.pao2 * KPA_TO_MMHG).toFixed(0) + " mmHg)";
  }

  function selectCo2Preset(id) {
    var p = getCo2Preset(id);
    state.co2Id = p.id;
    state.paco2 = p.defaultPaco2;
    document.querySelectorAll("#co2Presets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === p.id ? "true" : "false");
    });
    syncSliders();
    renderCo2();
  }

  function selectO2Preset(id) {
    var p = getO2Preset(id);
    state.o2Id = p.id;
    document.querySelectorAll("#o2Presets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === p.id ? "true" : "false");
    });
    renderO2();
  }

  function init() {
    var cWrap = document.getElementById("co2Presets");
    if (cWrap) {
      CO2_PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.co2Id ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectCo2Preset(p.id); });
        cWrap.appendChild(b);
      });
    }

    var csWrap = document.getElementById("co2Sliders");
    if (csWrap) {
      csWrap.innerHTML =
        '<div class="pt-slider-row">' +
          '<div class="pt-slider-head"><label class="pt-slider-label" for="cb_paco2">Arterial PaCO2</label><span class="pt-slider-val" id="cb_paco2_val"></span></div>' +
          '<input type="range" id="cb_paco2" min="3.5" max="9.5" step="0.1" value="' + state.paco2 + '">' +
        '</div>';
      var cIn = document.getElementById("cb_paco2");
      if (cIn) {
        cIn.addEventListener("input", function () {
          state.paco2 = Number(cIn.value);
          syncSliders();
          renderCo2();
        });
      }
    }

    var oWrap = document.getElementById("o2Presets");
    if (oWrap) {
      O2_PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.o2Id ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectO2Preset(p.id); });
        oWrap.appendChild(b);
      });
    }

    var osWrap = document.getElementById("o2Sliders");
    if (osWrap) {
      osWrap.innerHTML =
        '<div class="pt-slider-row">' +
          '<div class="pt-slider-head"><label class="pt-slider-label" for="cb_pao2">Arterial PaO2</label><span class="pt-slider-val" id="cb_pao2_val"></span></div>' +
          '<input type="range" id="cb_pao2" min="4.5" max="15.0" step="0.1" value="' + state.pao2 + '">' +
        '</div>';
      var oIn = document.getElementById("cb_pao2");
      if (oIn) {
        oIn.addEventListener("input", function () {
          state.pao2 = Number(oIn.value);
          syncSliders();
          renderO2();
        });
      }
    }

    syncSliders();
    renderCo2();
    renderO2();

    var rzTimer = null, rzCompact = isCompact();
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        if (isCompact() === rzCompact) return;
        rzCompact = isCompact();
        renderCo2();
        renderO2();
      }, 120);
    });

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          if (q.co2) selectCo2Preset(q.co2);
          if (q.o2) selectO2Preset(q.o2);
        }
      });
    }

    var obs = new MutationObserver(function () {
      renderCo2();
      renderO2();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
