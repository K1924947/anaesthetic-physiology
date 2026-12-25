/* Interactive V/Q and Oxygen Delivery explorer.
   Part A: Oxyhaemoglobin dissociation curve (pH, PaCO2, temp, 2,3-BPG, Hb, CO, PaO2) -> live P50, SaO2, CaO2, DO2.
   Part B: V/Q spectrum (Shunt -> Low V/Q -> Normal -> High V/Q -> Dead Space) with 100% O2 toggle.
   Plus 6-question Test yourself! */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var KPA_TO_MMHG = 7.5006;

  var PRESETS = [
    {
      id: "normal", label: "Normal (HbA)", ph: 7.40, paco2: 5.3, temp: 37.0, bpg: 1.0, hb: 14.5, co: 5.0, pao2: 12.5, cohb: 0, hbf: false,
      badge: "Normal adult HbA",
      summary: "Normal sigmoid dissociation curve (P50 ~3.55 kPa / 26.6 mmHg). At PaO2 12.5 kPa, SaO2 is ~97%, CaO2 is ~19.1 mL/dL and DO2 is ~955 mL/min."
    },
    {
      id: "exercise", label: "Exercise / acidosis (Right shift)", ph: 7.25, paco2: 6.8, temp: 38.5, bpg: 1.2, hb: 14.5, co: 12.0, pao2: 12.0, cohb: 0, hbf: false,
      badge: "Right shift · Bohr effect",
      summary: "Acidaemia, raised PaCO2, raised temperature and 2,3-BPG increase P50 (right shift), lowering O2 affinity so haemoglobin unloads oxygen more readily in active tissues."
    },
    {
      id: "left", label: "Alkalosis / hypothermia (Left shift)", ph: 7.55, paco2: 3.4, temp: 34.5, bpg: 0.7, hb: 14.5, co: 4.5, pao2: 12.5, cohb: 0, hbf: false,
      badge: "Left shift · Tighter O2 binding",
      summary: "Alkalaemia, hypothermia and low 2,3-BPG (e.g. stored red cells) lower P50 (left shift). Haemoglobin holds onto oxygen more tightly, impairing unloading at the tissues."
    },
    {
      id: "co", label: "CO poisoning (40% COHb)", ph: 7.36, paco2: 5.0, temp: 37.0, bpg: 1.0, hb: 14.5, co: 6.0, pao2: 13.0, cohb: 0.40, hbf: false,
      badge: "Left shift + 40% Hb sites blocked",
      summary: "Double hit: CO occupies 40% of haem sites (slashing CaO2) AND shifts the remaining sites left (impeding tissue unloading). PaO2 remains normal and standard pulse oximeters read falsely reassuring."
    },
    {
      id: "anaemia", label: "Severe anaemia (Hb 7 g/dL)", ph: 7.40, paco2: 5.3, temp: 37.0, bpg: 1.15, hb: 7.0, co: 6.5, pao2: 12.5, cohb: 0, hbf: false,
      badge: "Normal PaO2 & SaO2 · Halved CaO2",
      summary: "PaO2 (12.5 kPa) and SaO2 (~97%) stay normal, but halving Hb cuts CaO2 almost in half (~9.4 mL/dL). Cardiac output rises to partially defend DO2."
    },
    {
      id: "hbf", label: "Fetal Hb (HbF)", ph: 7.40, paco2: 5.3, temp: 37.0, bpg: 1.0, hb: 16.5, co: 5.0, pao2: 4.0, cohb: 0, hbf: true,
      badge: "Strong left shift · P50 ~2.5 kPa",
      summary: "Fetal haemoglobin (alpha-2 gamma-2) binds 2,3-BPG poorly, shifting the curve sharply left (P50 ~2.5 kPa / 19 mmHg) so the fetus extracts oxygen across the placenta from maternal HbA."
    }
  ];

  var VQ_MODES = [
    {
      id: "shunt", label: "True shunt (V/Q = 0)", vq: "0",
      pao2Room: "6.8 kPa", pao2_100: "7.6 kPa (poor response!)",
      alveoli: "Blocked / collapsed (V = 0)", blood: "Perfusion intact (Q normal)",
      textRoom: "Blood passes unventilated alveoli (e.g. dense pneumonia, atelectasis, R-to-L intracardiac shunt) and enters systemic arteries with venous PO2 (~5.3 kPa), causing hypoxaemia.",
      text100: "Giving 100% O2 raises PaO2 only minimally! Ventilated alveoli are already ~100% saturated on the flat plateau of the curve, so extra dissolved O2 cannot offset the large unoxygenated shunt fraction."
    },
    {
      id: "low_vq", label: "Low V/Q (~0.2)", vq: "0.2",
      pao2Room: "7.5 kPa", pao2_100: "48 kPa (marked improvement)",
      alveoli: "Partially obstructed (low V)", blood: "Perfusion intact (Q normal)",
      textRoom: "Hypoventilated alveoli (e.g. asthma, COPD, mucus plugging) still receive some gas flow, but not enough to fully oxygenate passing capillary blood.",
      text100: "Giving 100% O2 flushes nitrogen out of the poorly ventilated alveoli, raising alveolar PO2 dramatically and correcting the hypoxaemia."
    },
    {
      id: "normal", label: "Normal (V/Q ≈ 0.8)", vq: "0.8",
      pao2Room: "12.5 kPa", pao2_100: "76 kPa",
      alveoli: "Ventilation ~4 L/min", blood: "Perfusion ~5 L/min",
      textRoom: "Matched ventilation and perfusion produce normal gas exchange (PAO2 ~13.3 kPa, PaO2 ~12.5 kPa, PaCO2 ~5.3 kPa).",
      text100: "On 100% O2, alveolar PO2 climbs above 85 kPa, raising dissolved arterial PaO2 markedly while Hb saturation only edges from 97% to 100%."
    },
    {
      id: "high_vq", label: "High V/Q (~3.0)", vq: "3.0",
      pao2Room: "17.5 kPa (unit)", pao2_100: "86 kPa (unit)",
      alveoli: "Well ventilated (V normal)", blood: "Reduced perfusion (low Q)",
      textRoom: "Ventilation exceeds perfusion (e.g. lung apex upright, hypovolaemia, partial pulmonary vascular occlusion). Wasted ventilation increases physiological dead space.",
      text100: "Oxygenation responds easily to supplemental O2, though CO2 elimination requires extra minute ventilation to compensate for wasted breaths."
    },
    {
      id: "deadspace", label: "Dead space (V/Q = ∞)", vq: "∞",
      pao2Room: "8.2 kPa (if massive PE)", pao2_100: "55 kPa (other units respond)",
      alveoli: "Ventilated (V normal)", blood: "Blocked capillary (Q = 0)",
      textRoom: "Alveolus is ventilated but receives zero blood flow (e.g. pulmonary embolism). Gas in this unit matches inspired air and contributes nothing to gas exchange, driving up total minute ventilation.",
      text100: "Supplemental O2 helps perfused units elsewhere in the lung, while treating the perfusion block is needed to clear the wasted dead space."
    }
  ];

  var QUIZ = [
    {
      preset: "exercise",
      prompt: "Which set of changes shifts the oxyhaemoglobin dissociation curve to the RIGHT (raising P50 and aiding tissue O2 unloading)?",
      options: [
        "Raised pH, low PaCO2, hypothermia, low 2,3-BPG",
        "Lower pH (acidosis), raised PaCO2, raised temperature, raised 2,3-BPG",
        "Carbon monoxide poisoning and fetal haemoglobin",
        "Hypothermia and stored bank blood"
      ],
      answer: 1,
      explain: "Acidaemia and hypercapnia shift the curve right via the Bohr effect; raised temperature and elevated 2,3-BPG also shift it right independently, promoting O2 release to metabolically active tissues."
    },
    {
      preset: "anaemia",
      prompt: "A patient with GI bleeding has Hb 7.0 g/dL, PaO2 12.5 kPa and SaO2 97%. What happens to their arterial oxygen content (CaO2)?",
      options: [
        "Normal (~19 mL/dL) because SaO2 is 97%",
        "Roughly halved (~9.4 mL/dL) because CaO2 depends directly on Hb concentration",
        "Doubled because dissolved oxygen compensates",
        "Zero"
      ],
      answer: 1,
      explain: "CaO2 = 1.34 x Hb x SaO2 + 0.0225 x PaO2(kPa). Dissolved oxygen contributes only ~0.28 mL/dL, so halving Hb halves CaO2 despite normal PaO2 and SaO2."
    },
    {
      preset: "co",
      prompt: "Why is carbon monoxide poisoning especially dangerous when relying on a standard pulse oximeter and arterial PaO2?",
      options: [
        "CO lowers PaO2 to near zero immediately",
        "CO blocks O2 binding sites AND left-shifts remaining sites, while PaO2 stays normal and standard SpO2 reads falsely high",
        "CO shifts the dissociation curve sharply to the right",
        "CO destroys dissolved oxygen in plasma"
      ],
      answer: 1,
      explain: "COHb absorbs red light similarly to oxyhaemoglobin, fooling standard two-wavelength pulse oximeters, while dissolved PaO2 stays normal. Co-oximetry on an ABG is needed to measure COHb."
    },
    {
      preset: "normal",
      vq: "shunt",
      prompt: "A patient with severe lobar consolidation has PaO2 6.8 kPa on room air. After switching to 100% O2 via a non-rebreather mask, PaO2 rises only to 7.6 kPa. Which mechanism dominates?",
      options: [
        "Pure alveolar hypoventilation",
        "Right-to-left intrapulmonary shunt (V/Q = 0)",
        "Alveolar dead space (V/Q = ∞)",
        "Low FiO2"
      ],
      answer: 1,
      explain: "Poor response to 100% O2 is the hallmark of a true right-to-left shunt: ventilated units are already fully saturated on the flat plateau of the curve and cannot compensate for shunted venous blood."
    },
    {
      preset: "hbf",
      prompt: "Why is fetal haemoglobin (HbF) left-shifted (P50 ~2.5 kPa) compared with adult HbA (P50 ~3.55 kPa)?",
      options: [
        "HbF has a lower affinity for oxygen",
        "HbF gamma subunits bind 2,3-BPG less avidly, increasing O2 affinity to pull oxygen across the placenta",
        "Fetal blood is markedly acidotic",
        "HbF carries 8 oxygen molecules per tetramer"
      ],
      answer: 1,
      explain: "Reduced 2,3-BPG binding to HbF gamma chains raises O2 affinity (lower P50), enabling oxygen transfer from maternal HbA to fetal HbF in the placenta."
    },
    {
      preset: "normal",
      vq: "deadspace",
      prompt: "A large pulmonary embolus completely blocks blood flow to a ventilated lung segment. What is the V/Q ratio of that segment?",
      options: [
        "V/Q = 0 (shunt)",
        "V/Q = 0.8 (normal)",
        "V/Q = ∞ (alveolar dead space)",
        "V/Q = 0.2 (low V/Q)"
      ],
      answer: 2,
      explain: "Ventilation with zero perfusion (Q = 0) gives V/Q = infinity, which is alveolar dead space."
    }
  ];

  var state = {
    presetId: "normal",
    ph: 7.40, paco2: 5.3, temp: 37.0, bpg: 1.0, hb: 14.5, co: 5.0, pao2: 12.5, cohb: 0, hbf: false,
    vqId: "shunt",
    o2_100: false
  };

  function calcP50Kpa(s) {
    if (s.hbf) return 2.53; // ~19 mmHg
    var p50Mmhg = 26.6;
    p50Mmhg *= Math.pow(10, 0.48 * (7.40 - s.ph));
    p50Mmhg *= Math.pow(10, 0.024 * (s.temp - 37.0));
    p50Mmhg *= (1 + 0.03 * (s.paco2 - 5.3));
    p50Mmhg *= (1 + 0.28 * (s.bpg - 1.0));
    if (s.cohb > 0) p50Mmhg *= (1 - 0.55 * s.cohb);
    return Math.max(1.6, Math.min(6.0, p50Mmhg / KPA_TO_MMHG));
  }

  // Hill equation approximation (n = 2.7)
  function satAt(po2Kpa, p50Kpa) {
    var n = 2.7;
    var pn = Math.pow(Math.max(0.01, po2Kpa), n);
    return 100 * pn / (pn + Math.pow(p50Kpa, n));
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderOhdc() {
    var svg = document.getElementById("ohdcSvg");
    if (!svg) return;
    svg.innerHTML = "";

    var p50 = calcP50Kpa(state);
    var normP50 = 26.6 / KPA_TO_MMHG;
    var rawSat = satAt(state.pao2, p50);
    // In CO poisoning, fractional oxyhaemoglobin (O2Hb%) is reduced by (1 - cohb)
    var effSat = rawSat * (1 - state.cohb);
    var cao2 = 1.34 * state.hb * (effSat / 100) + 0.0225 * state.pao2;
    var do2 = state.co * cao2 * 10;

    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 640, H = compact ? 260 : 320;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 58 : 58, padR = compact ? 14 : 20, padT = 22, padB = 46;
    var fs = compact ? 13 : 12, fsSm = compact ? 13 : 11.5;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xOf(po2) { return padL + (Math.min(16, po2) / 16) * plotW; }
    function yOf(sat) { return padT + plotH - (sat / 105) * plotH; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    [0, 25, 50, 75, 100].forEach(function (s) {
      var y = yOf(s);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: padL - 7, y: y + 4.5, "text-anchor": "end", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs }, s + "%"));
    });
    (compact ? [0, 4, 8, 12, 16] : [0, 2, 4, 6, 8, 10, 12, 14, 16]).forEach(function (p) {
      var x = xOf(p);
      svg.appendChild(el("line", { x1: x, y1: padT, x2: x, y2: H - padB, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: x, y: H - padB + 19, "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs }, String(p)));
    });

    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("text", {
      x: 12, y: padT + plotH / 2, transform: "rotate(-90 12 " + (padT + plotH / 2) + ")",
      "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "O2Hb sat (%)"));
    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 6, "text-anchor": "middle",
      fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "PO2 (kPa) · 1 kPa = 7.5 mmHg"));

    // Dashed normal HbA curve
    var nPts = [];
    for (var i = 0; i <= 80; i++) {
      var po2 = (i / 80) * 16;
      nPts.push(xOf(po2).toFixed(1) + "," + yOf(satAt(po2, normP50)).toFixed(1));
    }
    svg.appendChild(el("polyline", { points: nPts.join(" "), fill: "none", stroke: "var(--series-e)", "stroke-width": 2, "stroke-dasharray": "6 5" }));

    // Active curve (scaled by 1 - cohb if CO poisoning)
    var aPts = [];
    for (var j = 0; j <= 80; j++) {
      var po2a = (j / 80) * 16;
      var sa = satAt(po2a, p50) * (1 - state.cohb);
      aPts.push(xOf(po2a).toFixed(1) + "," + yOf(sa).toFixed(1));
    }
    svg.appendChild(el("polyline", { points: aPts.join(" "), fill: "none", stroke: "var(--series-a)", "stroke-width": 3 }));

    // P50 dotted crosshairs (at 50% of available saturation)
    var p50X = xOf(p50);
    var p50Y = yOf(50 * (1 - state.cohb));
    svg.appendChild(el("line", { x1: padL, y1: p50Y, x2: p50X, y2: p50Y, stroke: "var(--series-c)", "stroke-width": 1.6, "stroke-dasharray": "3 3" }));
    svg.appendChild(el("line", { x1: p50X, y1: p50Y, x2: p50X, y2: H - padB, stroke: "var(--series-c)", "stroke-width": 1.6, "stroke-dasharray": "3 3" }));
    svg.appendChild(el("circle", { cx: p50X, cy: p50Y, r: 5, fill: "var(--series-c)", stroke: "var(--surface)", "stroke-width": 2 }));
    svg.appendChild(el("text", { x: p50X + 8, y: p50Y + 14, fill: "var(--series-c)", "font-family": "var(--font-sans)", "font-size": fsSm, "font-weight": 700 }, "P50 " + p50.toFixed(1) + " kPa"));

    // Arterial operating point
    var opX = xOf(state.pao2);
    var opY = yOf(effSat);
    var dpts = opX + "," + (opY - 7) + " " + (opX + 7) + "," + opY + " " + opX + "," + (opY + 7) + " " + (opX - 7) + "," + opY;
    svg.appendChild(el("polygon", { points: dpts, fill: "var(--series-a)", stroke: "var(--surface)", "stroke-width": 2 }));

    // Readout
    var rBox = document.getElementById("ohdcReadout");
    if (rBox) {
      rBox.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">P50</span><span class="pt-stat-val">' + p50.toFixed(2) + ' kPa</span><span class="pt-stat-sub">' + Math.round(p50 * KPA_TO_MMHG) + ' mmHg</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">' + (state.cohb > 0 ? 'O2Hb sat' : 'SaO2') + '</span><span class="pt-stat-val">' + effSat.toFixed(1) + '%</span><span class="pt-stat-sub">at PaO2 ' + state.pao2.toFixed(1) + ' kPa</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">CaO2</span><span class="pt-stat-val">' + cao2.toFixed(1) + '</span><span class="pt-stat-sub">mL O2 / dL</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">DO2</span><span class="pt-stat-val">' + Math.round(do2) + '</span><span class="pt-stat-sub">mL O2 / min</span></div>';
    }

    var eBox = document.getElementById("ohdcExplain");
    if (eBox) {
      var pres = PRESETS[0];
      for (var k = 0; k < PRESETS.length; k++) if (PRESETS[k].id === state.presetId) pres = PRESETS[k];
      var shiftDir = p50 > 3.7 ? "Right-shifted (lower affinity, easier tissue unloading)"
        : (p50 < 3.35 ? "Left-shifted (higher affinity, tighter O2 binding)" : "Normal affinity (P50 ~3.55 kPa)");
      eBox.innerHTML =
        '<span class="pt-badge">' + (state.presetId ? pres.badge : shiftDir) + '</span>' +
        '<h3>' + (state.presetId ? pres.label : customLabel()) + '</h3>' +
        '<p>' + (state.presetId ? pres.summary : shiftDir + '. CaO2 is ' + cao2.toFixed(1) + ' mL O2/dL and DO2 is ' + Math.round(do2) + ' mL O2/min.') + '</p>' +
        '<ul>' +
          '<li><strong>Bound O2:</strong> ' + (1.34 * state.hb * (effSat / 100)).toFixed(2) + ' mL/dL (Hb ' + state.hb.toFixed(1) + ' g/dL)</li>' +
          '<li><strong>Dissolved O2:</strong> ' + (0.0225 * state.pao2).toFixed(2) + ' mL/dL (0.0225 &times; PaO2 in kPa)</li>' +
          '<li><strong>Delivery (DO2):</strong> CO (' + state.co.toFixed(1) + ' L/min) &times; CaO2 &times; 10 = ' + Math.round(do2) + ' mL/min</li>' +
        '</ul>';
    }
  }

  function renderVq() {
    var svg = document.getElementById("vqSvg");
    var exp = document.getElementById("vqExplain");
    if (!svg) return;
    svg.innerHTML = "";
    var mode = VQ_MODES[0];
    for (var i = 0; i < VQ_MODES.length; i++) if (VQ_MODES[i].id === state.vqId) mode = VQ_MODES[i];

    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 640, H = compact ? 316 : 220;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    var airBlocked = mode.id === "shunt";
    var bloodBlocked = mode.id === "deadspace";

    if (compact) {
      // Compact stacked layout for phones (>=12.5 user units on 360 viewBox -> >=11 px rendered)
      svg.appendChild(el("line", { x1: 36, y1: 40, x2: 324, y2: 40, stroke: "var(--axis)", "stroke-width": 3 }));
      var cPos = [36, 108, 180, 252, 324];
      VQ_MODES.forEach(function (m, idx) {
        var x = cPos[idx];
        var sel = m.id === state.vqId;
        svg.appendChild(el("circle", {
          cx: x, cy: 40, r: sel ? 9 : 6,
          fill: sel ? "var(--series-c)" : "var(--surface)",
          stroke: sel ? "var(--surface)" : "var(--primary)", "stroke-width": 2.2
        }));
        svg.appendChild(el("text", {
          x: x, y: 20, "text-anchor": "middle",
          fill: sel ? "var(--text)" : "var(--muted)",
          "font-family": "var(--font-sans)", "font-size": 12.5, "font-weight": sel ? 700 : 600
        }, "V/Q=" + m.vq));
      });

      svg.appendChild(el("rect", { x: 20, y: 64, width: 320, height: 64, rx: 24, fill: "var(--surface-2)", stroke: airBlocked ? "var(--series-c)" : "var(--series-a)", "stroke-width": 2.5, "stroke-dasharray": airBlocked ? "5 4" : "" }));
      svg.appendChild(el("text", { x: 180, y: 90, "text-anchor": "middle", fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": 14, "font-weight": 700 }, "Alveolus (V)"));
      svg.appendChild(el("text", { x: 180, y: 112, "text-anchor": "middle", fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": 13 }, mode.alveoli));

      svg.appendChild(el("line", { x1: 20, y1: 152, x2: 340, y2: 152, stroke: bloodBlocked ? "var(--series-e)" : "var(--series-b)", "stroke-width": 8, "stroke-dasharray": bloodBlocked ? "6 6" : "" }));
      if (bloodBlocked) {
        svg.appendChild(el("rect", { x: 158, y: 140, width: 44, height: 24, rx: 4, fill: "var(--series-c)" }));
        svg.appendChild(el("text", { x: 180, y: 157, "text-anchor": "middle", fill: "#FFFFFF", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 700 }, "Clot"));
      }
      svg.appendChild(el("text", { x: 20, y: 178, fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 600 }, "Mixed venous (PvO2 ~5.3 kPa)"));
      svg.appendChild(el("text", { x: 20, y: 198, fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 700 },
        (state.o2_100 ? "On 100% O2: PaO2 " + mode.pao2_100 : "On room air: PaO2 " + mode.pao2Room)));

      svg.appendChild(el("rect", { x: 20, y: 214, width: 320, height: 86, rx: 12, fill: "var(--surface-2)", stroke: "var(--border)", "stroke-width": 1.5 }));
      svg.appendChild(el("text", { x: 34, y: 240, fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": 14, "font-weight": 700 }, mode.label));
      svg.appendChild(el("text", { x: 34, y: 263, fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": 13 }, "FiO2: " + (state.o2_100 ? "1.00 (100% O2)" : "0.21 (room air)")));
      svg.appendChild(el("text", { x: 34, y: 286, fill: "var(--series-c)", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 700 }, state.o2_100 ? mode.pao2_100 : "PaO2 " + mode.pao2Room));
    } else {
      // Spectrum bar at top
      svg.appendChild(el("line", { x1: 60, y1: 36, x2: 580, y2: 36, stroke: "var(--axis)", "stroke-width": 3 }));
      var positions = [60, 190, 320, 450, 580];
      VQ_MODES.forEach(function (m, idx) {
        var x = positions[idx];
        var sel = m.id === state.vqId;
        svg.appendChild(el("circle", {
          cx: x, cy: 36, r: sel ? 9 : 6,
          fill: sel ? "var(--series-c)" : "var(--surface)",
          stroke: sel ? "var(--surface)" : "var(--primary)", "stroke-width": 2.2
        }));
        svg.appendChild(el("text", {
          x: x, y: 18, "text-anchor": "middle",
          fill: sel ? "var(--text)" : "var(--muted)",
          "font-family": "var(--font-sans)", "font-size": 11.5, "font-weight": sel ? 700 : 600
        }, "V/Q = " + m.vq));
      });

      // Schematic alveolus + capillary box
      svg.appendChild(el("rect", { x: 180, y: 66, width: 130, height: 74, rx: 32, fill: "var(--surface-2)", stroke: airBlocked ? "var(--series-c)" : "var(--series-a)", "stroke-width": 2.5, "stroke-dasharray": airBlocked ? "5 4" : "" }));
      svg.appendChild(el("text", { x: 245, y: 98, "text-anchor": "middle", fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 700 }, "Alveolus (V)"));
      svg.appendChild(el("text", { x: 245, y: 118, "text-anchor": "middle", fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": 11.5 }, mode.alveoli));

      // Capillary line underneath
      svg.appendChild(el("line", { x1: 70, y1: 168, x2: 570, y2: 168, stroke: bloodBlocked ? "var(--series-e)" : "var(--series-b)", "stroke-width": 8, "stroke-dasharray": bloodBlocked ? "6 6" : "" }));
      if (bloodBlocked) {
        svg.appendChild(el("rect", { x: 228, y: 156, width: 34, height: 24, rx: 4, fill: "var(--series-c)" }));
        svg.appendChild(el("text", { x: 245, y: 172, "text-anchor": "middle", fill: "#FFFFFF", "font-family": "var(--font-sans)", "font-size": 11, "font-weight": 700 }, "Clot"));
      }
      svg.appendChild(el("text", { x: 75, y: 196, fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": 12, "font-weight": 600 }, "Mixed venous (PvO2 ~5.3 kPa)"));
      svg.appendChild(el("text", { x: 565, y: 196, "text-anchor": "end", fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": 12.5, "font-weight": 700 },
        (state.o2_100 ? "On 100% O2: PaO2 " + mode.pao2_100 : "On room air: PaO2 " + mode.pao2Room)));

      // Right-hand status box
      svg.appendChild(el("rect", { x: 350, y: 66, width: 220, height: 74, rx: 12, fill: "var(--surface-2)", stroke: "var(--border)", "stroke-width": 1.5 }));
      svg.appendChild(el("text", { x: 364, y: 92, fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 700 }, mode.label));
      svg.appendChild(el("text", { x: 364, y: 112, fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": 12 }, "FiO2: " + (state.o2_100 ? "1.00 (100% O2)" : "0.21 (room air)")));
      svg.appendChild(el("text", { x: 364, y: 130, fill: "var(--series-c)", "font-family": "var(--font-sans)", "font-size": 12, "font-weight": 700 }, state.o2_100 ? mode.pao2_100 : "PaO2 " + mode.pao2Room));
    }

    if (exp) {
      exp.innerHTML = "<strong>" + mode.label + " (" + (state.o2_100 ? "100% O2" : "room air") + "):</strong> " + (state.o2_100 ? mode.text100 : mode.textRoom);
    }
  }

  var SLIDERS = [
    { key: "ph",    label: "Arterial pH", min: 7.10, max: 7.60, step: 0.01, fmt: function (v) { return v.toFixed(2); } },
    { key: "paco2", label: "PaCO2", min: 2.5, max: 9.0, step: 0.1, fmt: function (v) { return v.toFixed(1) + " kPa"; } },
    { key: "temp",  label: "Temperature", min: 32.0, max: 41.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " °C"; } },
    { key: "bpg",   label: "2,3-BPG (relative)", min: 0.5, max: 1.6, step: 0.05, fmt: function (v) { return Math.round(v * 100) + "%"; } },
    { key: "hb",    label: "Haemoglobin (Hb)", min: 5.0, max: 19.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " g/dL"; } },
    { key: "co",    label: "Cardiac output", min: 2.0, max: 15.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " L/min"; } },
    { key: "pao2",  label: "Arterial PaO2", min: 3.0, max: 16.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " kPa (" + Math.round(v * KPA_TO_MMHG) + " mmHg)"; } }
  ];

  function syncSliders() {
    SLIDERS.forEach(function (s) {
      var inp = document.getElementById("vqsl_" + s.key);
      var val = document.getElementById("vqvl_" + s.key);
      if (inp) inp.value = String(state[s.key]);
      if (val) val.textContent = s.fmt(state[s.key]);
    });
  }

  function customLabel() {
    var tags = [];
    if (state.cohb > 0) tags.push(Math.round(state.cohb * 100) + "% COHb");
    if (state.hbf) tags.push("HbF");
    return "Custom physiology" + (tags.length ? " (" + tags.join(", ") + ")" : "");
  }

  function selectPreset(id) {
    var p = PRESETS[0];
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) p = PRESETS[i];
    state.presetId = p.id;
    state.ph = p.ph; state.paco2 = p.paco2; state.temp = p.temp; state.bpg = p.bpg;
    state.hb = p.hb; state.co = p.co; state.pao2 = p.pao2; state.cohb = p.cohb; state.hbf = p.hbf;
    document.querySelectorAll("#ohdcPresets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === p.id ? "true" : "false");
    });
    syncSliders();
    renderOhdc();
  }

  function selectVq(id) {
    state.vqId = id;
    document.querySelectorAll("#vqModes button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    renderVq();
  }

  function init() {
    var pWrap = document.getElementById("ohdcPresets");
    if (pWrap) {
      PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.presetId ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectPreset(p.id); });
        pWrap.appendChild(b);
      });
    }

    var sWrap = document.getElementById("ohdcSliders");
    if (sWrap) {
      SLIDERS.forEach(function (s) {
        var row = document.createElement("div");
        row.className = "pt-slider-row";
        row.innerHTML =
          '<div class="pt-slider-head"><label class="pt-slider-label" for="vqsl_' + s.key + '">' + s.label + '</label><span class="pt-slider-val" id="vqvl_' + s.key + '"></span></div>' +
          '<input type="range" id="vqsl_' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + state[s.key] + '">';
        sWrap.appendChild(row);
        var inp = row.querySelector("input");
        inp.addEventListener("input", function () {
          state.presetId = "";
          state[s.key] = Number(inp.value);
          document.querySelectorAll("#ohdcPresets button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          syncSliders();
          renderOhdc();
        });
      });
    }

    var vqWrap = document.getElementById("vqModes");
    if (vqWrap) {
      VQ_MODES.forEach(function (m) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", m.id);
        b.setAttribute("aria-pressed", m.id === state.vqId ? "true" : "false");
        b.textContent = m.label;
        b.addEventListener("click", function () { selectVq(m.id); });
        vqWrap.appendChild(b);
      });
    }

    var o2Btn = document.getElementById("vqO2Btn");
    if (o2Btn) {
      o2Btn.addEventListener("click", function () {
        state.o2_100 = !state.o2_100;
        o2Btn.setAttribute("aria-pressed", state.o2_100 ? "true" : "false");
        renderVq();
      });
    }

    syncSliders();
    renderOhdc();
    renderVq();

    /* Re-draw charts when the viewport crosses the 540 px phone breakpoint (e.g. rotation) */
    var rzTimer = null, rzCompact = window.innerWidth <= 540;
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        var nowCompact = window.innerWidth <= 540;
        if (nowCompact === rzCompact) return;
        rzCompact = nowCompact;
        renderOhdc();
        renderVq();
      }, 120);
    });

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          if (q.preset) selectPreset(q.preset);
          if (q.vq) selectVq(q.vq);
        }
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
