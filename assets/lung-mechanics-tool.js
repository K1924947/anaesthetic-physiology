/* Interactive Lung Mechanics and West's Zones explorer.
   Part A: Static Pressure-Volume hysteresis loop (Lung Volume L vs Transpulmonary Pressure cmH2O),
           4 clinical presets, static compliance readout, and elastic vs resistive work of breathing shading.
   Part B: West's Zones of the upright lung (Zones 1, 2 and 3) with PEEP and Mean PAP / volume status controls.
   Plus 6-question revisitable Test yourself! quiz via PhysioTool.initQuiz. */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var MMHG_TO_CMH2O = 1.3595;

  var PV_PRESETS = [
    {
      id: "normal",
      label: "Normal lung",
      badge: "Normal compliance · Balanced recoil",
      cl: 200,
      crs: 100,
      frc: 2.4,
      tlc: 6.0,
      rv: 1.2,
      pFrc: 5.0,
      pTlc: 30.0,
      hyst: 3.4,
      resBow: 1.8,
      pMidInf: 13.5,
      kInf: 0.24,
      pMidDef: 9.8,
      kDef: 0.26,
      wobElastic: "Normal (~65% of total WOB)",
      wobResistive: "Low (~35% of total WOB)",
      summary: "Normal adult lung: static lung compliance (CL) is ~200 mL/cmH2O (total respiratory system Crs ~100 mL/cmH2O). Surfactant limits surface tension and keeps hysteresis modest, with FRC at 2.4 L where inward lung recoil balances outward chest wall recoil.",
      mechanism: "Inflation requires higher transpulmonary pressure than deflation at the same lung volume (hysteresis), mainly because alveolar surface tension is higher during expansion than contraction.",
      clinical: "Tidal breathing (~500 mL above FRC) sits on the steepest, most compliant portion of the curve, requiring only ~2.5 cmH2O of transpulmonary pressure change."
    },
    {
      id: "emphysema",
      label: "Emphysema (high compliance)",
      badge: "High compliance · Floppy lung",
      cl: 380,
      crs: 131,
      frc: 3.8,
      tlc: 7.4,
      rv: 2.6,
      pFrc: 2.8,
      pTlc: 20.0,
      hyst: 2.0,
      resBow: 4.4,
      pMidInf: 8.5,
      kInf: 0.34,
      pMidDef: 6.4,
      kDef: 0.36,
      wobElastic: "Reduced (weak elastic recoil)",
      wobResistive: "Markedly raised (airway collapse)",
      summary: "Destruction of alveolar walls and elastin shifts the P-V curve up and left with a steeper slope (CL ~380 mL/cmH2O). Weak inward lung recoil lets the chest wall spring outward to a high FRC (~3.8 L) and hyperinflated TLC (~7.4 L).",
      mechanism: "Loss of elastic recoil lowers the static pressure needed to inflate the lung, but loss of radial traction causes small airways to collapse dynamically on expiration, bowing the resistive work loop outward.",
      clinical: "Patients breathe at high lung volumes with flattened diaphragms and pursed-lip breathing (generating intrinsic PEEP to splint open collapsing small airways)."
    },
    {
      id: "fibrosis",
      label: "Pulmonary Fibrosis / ARDS (stiff)",
      badge: "Low compliance · Stiff lung",
      cl: 65,
      crs: 49,
      frc: 1.5,
      tlc: 3.7,
      rv: 0.9,
      pFrc: 8.0,
      pTlc: 36.0,
      hyst: 3.8,
      resBow: 1.6,
      pMidInf: 19.0,
      kInf: 0.16,
      pMidDef: 15.0,
      kDef: 0.17,
      wobElastic: "Severely raised (dominant)",
      wobResistive: "Near normal",
      summary: "Interstitial fibrosis or oedematous ARDS lungs are stiff, shifting the P-V curve down and right with a flattened slope (CL ~65 mL/cmH2O, Crs ~49 mL/cmH2O). High transpulmonary pressures are required for modest tidal volumes.",
      mechanism: "Collagen deposition (fibrosis) or alveolar flooding and collapse (ARDS) increases elastic recoil, reducing FRC and TLC and greatly expanding the elastic work of breathing triangle.",
      clinical: "Patients adopt a rapid, shallow breathing pattern to minimise elastic work. In ARDS, lung-protective ventilation (6 mL/kg predicted body weight, plateau pressure <= 30 cmH2O) prevents barotrauma and volutrauma."
    },
    {
      id: "nrds",
      label: "Surfactant deficiency / NRDS",
      badge: "High surface tension · Wide hysteresis",
      cl: 48,
      crs: 39,
      frc: 1.1,
      tlc: 3.4,
      rv: 0.7,
      pFrc: 11.5,
      pTlc: 37.0,
      hyst: 8.8,
      resBow: 2.2,
      pMidInf: 23.5,
      kInf: 0.20,
      pMidDef: 14.5,
      kDef: 0.21,
      wobElastic: "Extremely high (opening pressure)",
      wobResistive: "Moderately raised",
      summary: "Without surfactant, alveolar surface tension T is high. By Laplace's Law (P = 2T / r), small alveoli collapse and require a high critical opening pressure before inflating, producing a wide hysteresis loop and very low compliance (scaled to adult volume axis for comparison).",
      mechanism: "In preterm neonates (NRDS), immature type II pneumocytes produce insufficient DPPC surfactant. High opening pressures create a pronounced lower inflection point and severe atelectasis.",
      clinical: "Exogenous surfactant and CPAP/PEEP lower surface tension, recruit collapsed alveoli, narrow hysteresis and restore compliance. (Adult lung volume scale shown to compare mechanics directly.)"
    }
  ];

  var WEST_PRESETS = [
    {
      id: "normal",
      label: "Normal resting",
      peep: 0,
      mpap: 15,
      lap: 6,
      badge: "Minimal or no Zone 1",
      note: "At rest breathing spontaneously (PA ~0 cmH2O), mean PAP (~15 mmHg / 20.4 cmH2O) is just enough to perfuse the upright lung apex (~15 cm above the left atrium), so Zone 1 is absent or negligible."
    },
    {
      id: "hypovolaemia",
      label: "Hypovolaemia + PEEP",
      peep: 12,
      mpap: 10,
      lap: 3,
      badge: "Large Zone 1 · Alveolar dead space",
      note: "Positive-pressure ventilation with PEEP 12 cmH2O raises PA while haemorrhage/hypovolaemia drops mean PAP to 10 mmHg (13.6 cmH2O). Apical capillaries collapse (PA > Pa > Pv), expanding Zone 1 alveolar dead space."
    },
    {
      id: "peep_only",
      label: "High PEEP (normovolaemic)",
      peep: 14,
      mpap: 15,
      lap: 6,
      badge: "Expanded Zone 1 and Zone 2",
      note: "Raising PEEP to 14 cmH2O shifts the alveolar pressure line rightward. Upper lung units move from Zone 2 into Zone 1, increasing alveolar dead space and reducing venous return."
    },
    {
      id: "exercise",
      label: "Exercise / hyperdynamic",
      peep: 0,
      mpap: 25,
      lap: 10,
      badge: "Capillary recruitment · Zone 3 expands",
      note: "Increased cardiac output raises pulmonary arterial (25 mmHg) and venous (10 mmHg) pressures, recruiting apical capillaries so Zone 1 disappears and Zone 3 expands upward."
    }
  ];

  var QUIZ = [
    {
      preset: "normal",
      prompt: "An adult has normal isolated lung compliance (CL) of 200 mL/cmH2O and normal chest wall compliance (Ccw) of 200 mL/cmH2O. What is their total respiratory system compliance (Crs)?",
      options: [
        "400 mL/cmH2O",
        "200 mL/cmH2O",
        "100 mL/cmH2O",
        "50 mL/cmH2O"
      ],
      answer: 2,
      explain: "The lung and chest wall operate in series, so their elastances (reciprocals of compliance) add: 1/Crs = 1/CL + 1/Ccw = 1/200 + 1/200 = 1/100, giving Crs = 100 mL/cmH2O."
    },
    {
      preset: "emphysema",
      prompt: "How does severe emphysema alter the static lung pressure-volume curve compared with a normal lung?",
      options: [
        "Shifts it down and right with a flatter slope (low compliance)",
        "Shifts it up and left with a steeper slope (high compliance) and elevated FRC",
        "Leaves FRC unchanged but lowers TLC",
        "Produces a high lower inflection point due to surfactant deficiency"
      ],
      answer: 1,
      explain: "Emphysema destroys alveolar walls and elastin, reducing elastic recoil. The static P-V curve shifts up and left (higher compliance, steeper slope) and the balance point with outward chest wall recoil moves to a higher FRC."
    },
    {
      preset: "nrds",
      prompt: "According to Laplace's Law for a spherical alveolus (P = 2T / r), how does pulmonary surfactant prevent small alveoli from collapsing into larger ones?",
      options: [
        "It increases surface tension T uniformly across all alveoli",
        "It lowers surface tension T disproportionately more as alveolar radius r decreases",
        "It doubles the radius r of small alveoli without changing surface tension",
        "It eliminates elastic recoil of pulmonary elastin fibres"
      ],
      answer: 1,
      explain: "As an alveolus shrinks, surfactant molecules pack more closely at the air-liquid interface, lowering surface tension T more sharply than the fall in radius r. This keeps P = 2T / r balanced and stabilises alveoli of varying sizes."
    },
    {
      preset: "normal",
      prompt: "During laminar airflow through a small bronchiole, oedema halves the internal airway radius. By Poiseuille's Law, by what factor does airway resistance increase?",
      options: [
        "2-fold",
        "4-fold",
        "8-fold",
        "16-fold"
      ],
      answer: 3,
      explain: "By Poiseuille's Law (R = 8 x viscosity x length / (pi x r^4)), resistance is inversely proportional to the fourth power of radius. Halving radius (1/2)^4 = 1/16 increases laminar resistance 16-fold."
    },
    {
      west: "normal",
      prompt: "In West's Zone 2 of the upright lung (Pa > PA > Pv), what pressure difference determines pulmonary capillary blood flow?",
      options: [
        "Pulmonary arterial minus pulmonary venous pressure (Pa - Pv)",
        "Pulmonary arterial minus alveolar pressure (Pa - PA)",
        "Alveolar minus pulmonary venous pressure (PA - Pv)",
        "Transpulmonary pressure (PA - Ppl)"
      ],
      answer: 1,
      explain: "Zone 2 behaves as a Starling resistor (vascular waterfall): alveolar pressure PA compresses the downstream capillary, so flow is driven by Pa minus PA rather than Pa minus Pv."
    },
    {
      west: "hypovolaemia",
      prompt: "A hypovolaemic trauma patient is intubated and placed on high PEEP (12 to 15 cmH2O). Which change occurs in West's Zones of the lung?",
      options: [
        "Zone 1 expands, increasing alveolar dead space",
        "Zone 3 expands to the lung apex, reducing dead space",
        "Zone 1 disappears because PEEP raises pulmonary venous pressure above PA",
        "All zones remain unchanged because pulmonary circulation is independent of gravity"
      ],
      answer: 0,
      explain: "PEEP elevates alveolar pressure (PA) while hypovolaemia lowers pulmonary arterial pressure (Pa). More lung units meet the Zone 1 condition (PA > Pa > Pv), collapsing capillaries and expanding alveolar dead space."
    }
  ];

  var state = {
    pvId: "normal",
    showWob: true,
    westId: "normal",
    peep: 0,
    mpap: 15,
    lap: 6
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

  function sigmoidVol(p, rv, tlc, pMid, k) {
    var s = 1 / (1 + Math.exp(-k * (p - pMid)));
    var s0 = 1 / (1 + Math.exp(-k * (0 - pMid)));
    var sMax = 1 / (1 + Math.exp(-k * (40 - pMid)));
    var norm = (s - s0) / (sMax - s0);
    return rv + norm * (tlc - rv);
  }

  /* Phone layout: narrower viewBox so chart text renders at about 10 to 12 px on a 360 px screen */
  function isCompact() {
    return window.innerWidth <= 540;
  }

  function getPreset(id) {
    for (var i = 0; i < PV_PRESETS.length; i++) {
      if (PV_PRESETS[i].id === id) return PV_PRESETS[i];
    }
    return PV_PRESETS[0];
  }

  function getWestPreset(id) {
    for (var i = 0; i < WEST_PRESETS.length; i++) {
      if (WEST_PRESETS[i].id === id) return WEST_PRESETS[i];
    }
    return null;
  }

  function renderPv() {
    var svg = document.getElementById("pvSvg");
    if (!svg) return;
    svg.innerHTML = "";

    var preset = getPreset(state.pvId);
    var norm = PV_PRESETS[0];
    var dark = isDark();

    var compact = isCompact();
    var W = compact ? 340 : 640, H = compact ? 300 : 340;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 44 : 58, padR = compact ? 12 : 24, padT = compact ? 16 : 22, padB = compact ? 50 : 48;
    var pW = W - padL - padR;
    var pH = H - padT - padB;
    var maxP = 40;
    var maxV = 8.0;

    function xOf(p) { return padL + (p / maxP) * pW; }
    function yOf(v) { return padT + (1 - v / maxV) * pH; }

    var colA = cssVar("--series-a", dark ? "#60A5FA" : "#184A63");
    var colB = cssVar("--series-b", dark ? "#FB923C" : "#C85A17");
    var colC = cssVar("--series-c", dark ? "#E879F9" : "#9E2B6B");
    var colRef = cssVar("--series-e", dark ? "#94A3B8" : "#64748B");
    var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
    var axisCol = dark ? "#94A3B8" : "#475569";
    var textCol = dark ? "#E2E8F0" : "#1E293B";

    /* Hatch pattern for elastic WOB & dot pattern for resistive WOB (colour-blind safe) */
    var defs = svgEl("defs");
    var patEl = svgEl("pattern", { id: "pvElasticHatch", width: "8", height: "8", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    patEl.appendChild(svgEl("rect", { width: "8", height: "8", fill: colA, "fill-opacity": dark ? "0.18" : "0.12" }));
    patEl.appendChild(svgEl("line", { x1: "0", y1: "0", x2: "0", y2: "8", stroke: colA, "stroke-width": "1.6", "stroke-opacity": dark ? "0.45" : "0.35" }));
    defs.appendChild(patEl);

    var patRes = svgEl("pattern", { id: "pvResistDots", width: "7", height: "7", patternUnits: "userSpaceOnUse" });
    patRes.appendChild(svgEl("rect", { width: "7", height: "7", fill: colB, "fill-opacity": dark ? "0.22" : "0.16" }));
    patRes.appendChild(svgEl("circle", { cx: "3.5", cy: "3.5", r: "1.3", fill: colB, "fill-opacity": dark ? "0.65" : "0.55" }));
    defs.appendChild(patRes);
    svg.appendChild(defs);

    /* Grid */
    for (var gp = 0; gp <= maxP; gp += 5) {
      svg.appendChild(svgEl("line", { x1: xOf(gp), y1: padT, x2: xOf(gp), y2: H - padB, stroke: gridCol, "stroke-width": "1" }));
      svg.appendChild(svgEl("text", { x: xOf(gp), y: H - padB + (compact ? 19 : 16), "text-anchor": "middle", fill: axisCol, "font-size": compact ? "14" : "11" }, String(gp)));
    }
    for (var gv = 0; gv <= maxV; gv += 1) {
      svg.appendChild(svgEl("line", { x1: padL, y1: yOf(gv), x2: W - padR, y2: yOf(gv), stroke: gridCol, "stroke-width": "1" }));
      svg.appendChild(svgEl("text", { x: padL - 8, y: yOf(gv) + (compact ? 5 : 4), "text-anchor": "end", fill: axisCol, "font-size": compact ? "14" : "11" }, gv.toFixed(0)));
    }

    /* Axes */
    svg.appendChild(svgEl("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: axisCol, "stroke-width": "1.6" }));
    svg.appendChild(svgEl("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: axisCol, "stroke-width": "1.6" }));
    svg.appendChild(svgEl("text", { x: padL + pW / 2, y: H - 8, "text-anchor": "middle", fill: textCol, "font-size": compact ? "13.5" : "12", "font-weight": "600" }, compact ? "PL = PA - Ppl (cmH2O)" : "Transpulmonary pressure PL = PA - Ppl (cmH2O)"));
    svg.appendChild(svgEl("text", {
      x: compact ? 14 : 16, y: padT + pH / 2, "text-anchor": "middle", fill: textCol, "font-size": compact ? "14" : "12", "font-weight": "600",
      transform: "rotate(-90 " + (compact ? 14 : 16) + " " + (padT + pH / 2) + ")"
    }, "Lung volume (L)"));

    /* Normal dotted reference loop if another preset active */
    if (preset.id !== "normal") {
      var refInf = [];
      var refDef = [];
      for (var rp = 0; rp <= 36; rp += 1) {
        refInf.push(xOf(rp).toFixed(1) + "," + yOf(sigmoidVol(rp, norm.rv, norm.tlc, norm.pMidInf, norm.kInf)).toFixed(1));
        refDef.push(xOf(rp).toFixed(1) + "," + yOf(sigmoidVol(rp, norm.rv, norm.tlc, norm.pMidDef, norm.kDef)).toFixed(1));
      }
      svg.appendChild(svgEl("polyline", { points: refInf.join(" "), fill: "none", stroke: colRef, "stroke-width": "1.6", "stroke-dasharray": "3 4" }));
      svg.appendChild(svgEl("polyline", { points: refDef.join(" "), fill: "none", stroke: colRef, "stroke-width": "1.4", "stroke-dasharray": "3 4", "opacity": "0.75" }));
      svg.appendChild(svgEl("text", { x: xOf(28), y: yOf(5.9) - 6, fill: colRef, "font-size": compact ? "13.5" : "10.5", "font-weight": "600" }, "Normal ref"));
    }

    /* Optional Work of Breathing shading for a 0.8 L breath from FRC */
    if (state.showWob) {
      var vStart = preset.frc;
      var vEnd = Math.min(preset.tlc - 0.3, preset.frc + 1.0);
      var dP = (vEnd - vStart) / (preset.cl / 1000);
      var pStart = preset.pFrc;
      var pEnd = Math.min(maxP - 1, pStart + dP);

      /* Elastic work trapezoid/triangle (from P=0 or P=pStart to static line) */
      var elPts = [
        xOf(pStart).toFixed(1) + "," + yOf(vStart).toFixed(1),
        xOf(pEnd).toFixed(1) + "," + yOf(vEnd).toFixed(1),
        xOf(pStart).toFixed(1) + "," + yOf(vEnd).toFixed(1)
      ].join(" ");
      svg.appendChild(svgEl("polygon", { points: elPts, fill: "url(#pvElasticHatch)", stroke: colA, "stroke-width": "1.2", "stroke-dasharray": "4 2" }));

      /* Resistive work bowed inspiration curve to the right of static compliance line */
      var bowMidP = (pStart + pEnd) / 2 + preset.resBow;
      var bowMidV = (vStart + vEnd) / 2 - 0.08;
      var resD = "M " + xOf(pStart).toFixed(1) + " " + yOf(vStart).toFixed(1) +
        " Q " + xOf(Math.min(maxP - 0.5, bowMidP)).toFixed(1) + " " + yOf(bowMidV).toFixed(1) +
        " " + xOf(pEnd).toFixed(1) + " " + yOf(vEnd).toFixed(1) +
        " L " + xOf(pStart).toFixed(1) + " " + yOf(vStart).toFixed(1) + " Z";
      svg.appendChild(svgEl("path", { d: resD, fill: "url(#pvResistDots)", stroke: colB, "stroke-width": "1.4" }));

      /* Compact WOB callout labels inside/beside shaded tidal region */
      var lblX = compact ? W - padR - 142 : W - padR - 126;
      var lblY = compact ? H - padB - 40 : H - padB - 32;
      /* S-334: NRDS occupies the lower right; keep its key in the clear upper left. */
      if (preset.id === "nrds") {
        lblX = padL + 8;
        lblY = padT + (compact ? 20 : 16);
      }
      svg.appendChild(svgEl("rect", {
        x: lblX - 4, y: lblY - (compact ? 16 : 12), width: compact ? "144" : "118", height: compact ? "44" : "34", rx: "6",
        fill: dark ? "rgba(15,23,42,0.88)" : "rgba(255,255,255,0.92)",
        stroke: gridCol, "stroke-width": "1"
      }));
      svg.appendChild(svgEl("text", { x: lblX + 2, y: lblY, fill: colA, "font-size": compact ? "13" : "10", "font-weight": "700" }, "Hatch: Elastic WOB"));
      svg.appendChild(svgEl("text", { x: lblX + 2, y: lblY + (compact ? 19 : 14), fill: colB, "font-size": compact ? "13" : "10", "font-weight": "700" }, "Dots: Resistive WOB"));
    }

    /* Active inflation & deflation curves */
    var infPts = [];
    var defPts = [];
    var pMaxPlot = Math.min(maxP, preset.pTlc + 3);
    for (var p = 0; p <= pMaxPlot; p += 0.8) {
      var vI = sigmoidVol(p, preset.rv, preset.tlc, preset.pMidInf, preset.kInf);
      var vD = sigmoidVol(p, preset.rv, preset.tlc, preset.pMidDef, preset.kDef);
      infPts.push(xOf(p).toFixed(1) + "," + yOf(vI).toFixed(1));
      defPts.push(xOf(p).toFixed(1) + "," + yOf(vD).toFixed(1));
    }

    /* Soft hysteresis fill between inflation & deflation */
    var loopPts = infPts.concat(defPts.slice().reverse()).join(" ");
    svg.appendChild(svgEl("polygon", { points: loopPts, fill: colA, "fill-opacity": dark ? "0.09" : "0.06" }));

    svg.appendChild(svgEl("polyline", { points: infPts.join(" "), fill: "none", stroke: colA, "stroke-width": "2.8", "stroke-linecap": "round" }));
    svg.appendChild(svgEl("polyline", { points: defPts.join(" "), fill: "none", stroke: colB, "stroke-width": "2.6", "stroke-dasharray": "7 4", "stroke-linecap": "round" }));

    /* Direction arrows / text on inflation & deflation limbs */
    var midPInf = preset.pMidInf + 1.5;
    var midVInf = sigmoidVol(midPInf, preset.rv, preset.tlc, preset.pMidInf, preset.kInf);
    svg.appendChild(svgEl("text", { x: xOf(midPInf) + 8, y: yOf(midVInf) + 12, fill: colA, "font-size": compact ? "14" : "11", "font-weight": "700" }, "Inflation ->"));

    var midPDef = Math.max(2.5, preset.pMidDef - 1.5);
    var midVDef = sigmoidVol(midPDef, preset.rv, preset.tlc, preset.pMidDef, preset.kDef);
    svg.appendChild(svgEl("text", { x: Math.max(padL + 6, xOf(midPDef) - (compact ? 84 : 66)), y: yOf(midVDef) - 8, fill: colB, "font-size": compact ? "14" : "11", "font-weight": "700" }, "<- Deflation"));

    /* FRC marker */
    var frcY = yOf(preset.frc);
    var pvHalo = dark ? "#0F172A" : "#FFFFFF";
    svg.appendChild(svgEl("circle", { cx: xOf(preset.pFrc), cy: frcY, r: "5", fill: colC, stroke: pvHalo, "stroke-width": "1.8" }));
    svg.appendChild(svgEl("text", { x: xOf(preset.pFrc) + 9, y: frcY + (compact ? 14 : 4), fill: colC, "font-size": compact ? "13.5" : "11", "font-weight": "700", "paint-order": "stroke", stroke: pvHalo, "stroke-width": "4.5", "stroke-linejoin": "round" }, "FRC " + preset.frc.toFixed(1) + " L"));

    /* Readout strip */
    var rBox = document.getElementById("pvReadout");
    if (rBox) {
      rBox.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Static lung compliance (CL)</span><span class="pt-stat-val">' + preset.cl + ' mL/cmH2O</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Respiratory system (Crs)</span><span class="pt-stat-val">' + preset.crs + ' mL/cmH2O</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">FRC / TLC</span><span class="pt-stat-val">' + preset.frc.toFixed(1) + ' / ' + preset.tlc.toFixed(1) + ' L</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Hysteresis width</span><span class="pt-stat-val">~' + preset.hyst.toFixed(1) + ' cmH2O</span></div>';
    }

    /* Explain panel */
    var eBox = document.getElementById("pvExplain");
    if (eBox) {
      eBox.innerHTML =
        '<span class="pt-badge">' + preset.badge + '</span>' +
        '<h3>' + preset.label + '</h3>' +
        '<p>' + preset.summary + '</p>' +
        '<p><strong>Mechanics:</strong> ' + preset.mechanism + '</p>' +
        '<p><strong>Work of breathing:</strong> Elastic: ' + preset.wobElastic + '. Resistive: ' + preset.wobResistive + '.</p>' +
        '<p><strong>Clinical link:</strong> ' + preset.clinical + '</p>';
    }
  }

  function renderWest() {
    var svg = document.getElementById("westSvg");
    if (!svg) return;
    svg.innerHTML = "";

    var dark = isDark();
    var compact = isCompact();
    var W = compact ? 320 : 640, H = compact ? 620 : 320;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    /* Phones: lung on top, pressure profile stacked underneath (each drawn in its own group) */
    var gLung = svgEl("g", compact ? { transform: "translate(24 0)" } : {});
    var gProf = svgEl("g", compact ? { transform: "translate(0 302)" } : {});
    var fsT = compact ? "15" : "12";

    var colA = cssVar("--series-a", dark ? "#60A5FA" : "#184A63");
    var colB = cssVar("--series-b", dark ? "#FB923C" : "#C85A17");
    var colC = cssVar("--series-c", dark ? "#E879F9" : "#9E2B6B");
    var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
    var axisCol = dark ? "#94A3B8" : "#475569";
    var textCol = dark ? "#E2E8F0" : "#1E293B";

    /* Upright lung height: h = 0 cm (base) to 30 cm (apex); left atrium / heart level at h = 15 cm.
       Hydrostatic pressure changes by -1 cmH2O per cm height above heart level. */
    var paHeart = state.mpap * MMHG_TO_CMH2O;
    var pvHeart = state.lap * MMHG_TO_CMH2O;
    var pAlv = state.peep;

    /* At height h (0 = base, 30 = apex):
       Pa(h) = paHeart + (15 - h)
       Pv(h) = pvHeart + (15 - h)
       Zone 1 where pAlv > Pa(h) => h > 15 + paHeart - pAlv
       Zone 3 where Pv(h) > pAlv => h < 15 + pvHeart - pAlv */
    var hZ1Start = Math.max(0, Math.min(30, 15 + paHeart - pAlv));
    var hZ3End = Math.max(0, Math.min(30, 15 + pvHeart - pAlv));
    if (hZ3End > hZ1Start) hZ3End = hZ1Start;

    var z1Pct = Math.round(((30 - hZ1Start) / 30) * 100);
    var z2Pct = Math.round(((hZ1Start - hZ3End) / 30) * 100);
    var z3Pct = Math.max(0, 100 - z1Pct - z2Pct);

    /* Patterns for Zone 1 (diagonal hatch), Zone 2 (dots), Zone 3 (solid tint) */
    var defs = svgEl("defs");
    var patZ1 = svgEl("pattern", { id: "westZ1Pat", width: "8", height: "8", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    patZ1.appendChild(svgEl("rect", { width: "8", height: "8", fill: colC, "fill-opacity": dark ? "0.24" : "0.14" }));
    patZ1.appendChild(svgEl("line", { x1: "0", y1: "0", x2: "0", y2: "8", stroke: colC, "stroke-width": "2", "stroke-opacity": dark ? "0.7" : "0.55" }));
    defs.appendChild(patZ1);

    var patZ2 = svgEl("pattern", { id: "westZ2Pat", width: "8", height: "8", patternUnits: "userSpaceOnUse" });
    patZ2.appendChild(svgEl("rect", { width: "8", height: "8", fill: colB, "fill-opacity": dark ? "0.18" : "0.12" }));
    patZ2.appendChild(svgEl("circle", { cx: "4", cy: "4", r: "1.4", fill: colB, "fill-opacity": dark ? "0.65" : "0.55" }));
    defs.appendChild(patZ2);

    var lungTop = 34, lungBot = 274;
    var lungH = lungBot - lungTop;
    function yForHeight(hCm) {
      return lungBot - (hCm / 30) * lungH;
    }

    /* Clip path for upright lung silhouette on left (x: 44 to 230) */
    var clip = svgEl("clipPath", { id: "westLungClip" });
    var lungPath = "M 136 36 C 176 36 218 82 224 160 C 228 214 218 264 196 272 C 166 280 104 276 74 268 C 52 260 44 218 48 164 C 54 88 96 36 136 36 Z";
    clip.appendChild(svgEl("path", { d: lungPath }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(gLung);
    svg.appendChild(gProf);

    /* Left side title */
    gLung.appendChild(svgEl("text", { x: 136, y: 20, "text-anchor": "middle", fill: textCol, "font-size": fsT, "font-weight": "700" }, "Upright lung (30 cm height)"));

    /* Zone fills clipped to lung shape */
    var yZ1 = yForHeight(hZ1Start);
    var yZ3 = yForHeight(hZ3End);

    var gZones = svgEl("g", { "clip-path": "url(#westLungClip)" });
    if (yZ1 > lungTop) {
      gZones.appendChild(svgEl("rect", { x: 40, y: lungTop, width: 196, height: yZ1 - lungTop, fill: "url(#westZ1Pat)" }));
    }
    if (yZ3 > yZ1) {
      gZones.appendChild(svgEl("rect", { x: 40, y: yZ1, width: 196, height: yZ3 - yZ1, fill: "url(#westZ2Pat)" }));
    }
    if (lungBot > yZ3) {
      gZones.appendChild(svgEl("rect", { x: 40, y: yZ3, width: 196, height: lungBot - yZ3, fill: colA, "fill-opacity": dark ? "0.24" : "0.16" }));
    }
    /* Horizontal zone dividers */
    if (hZ1Start > 0.5 && hZ1Start < 29.5) {
      gZones.appendChild(svgEl("line", { x1: 40, y1: yZ1, x2: 236, y2: yZ1, stroke: colC, "stroke-width": "2", "stroke-dasharray": "5 3" }));
    }
    if (hZ3End > 0.5 && hZ3End < 29.5) {
      gZones.appendChild(svgEl("line", { x1: 40, y1: yZ3, x2: 236, y2: yZ3, stroke: colA, "stroke-width": "2", "stroke-dasharray": "5 3" }));
    }
    gLung.appendChild(gZones);

    /* Lung outline */
    gLung.appendChild(svgEl("path", { d: lungPath, fill: "none", stroke: axisCol, "stroke-width": "2" }));

    /* Apex / Heart / Base labels */
    gLung.appendChild(svgEl("text", { x: 38, y: lungTop + 10, "text-anchor": "end", fill: axisCol, "font-size": compact ? "14" : "10.5", "font-weight": "600" }, "Apex"));
    gLung.appendChild(svgEl("text", { x: 38, y: yForHeight(15) + 4, "text-anchor": "end", fill: axisCol, "font-size": compact ? "14" : "10" }, "Heart"));
    gLung.appendChild(svgEl("text", { x: 38, y: lungBot - 2, "text-anchor": "end", fill: axisCol, "font-size": compact ? "14" : "10.5", "font-weight": "600" }, "Base"));

    /* Zone labels inside lung (only where zone is tall enough) */
    var zMin = compact ? 40 : 26;
    var zDy = compact ? 17 : 12;
    if (yZ1 - lungTop >= zMin) {
      var m1 = (lungTop + yZ1) / 2;
      gLung.appendChild(svgEl("text", { x: 136, y: m1 - 1, "text-anchor": "middle", fill: textCol, "font-size": compact ? "15" : "11.5", "font-weight": "700" }, "Zone 1 (" + z1Pct + "%)"));
      gLung.appendChild(svgEl("text", { x: 136, y: m1 + zDy, "text-anchor": "middle", fill: textCol, "font-size": compact ? "13.5" : "10" }, "PA > Pa > Pv"));
    }
    if (yZ3 - yZ1 >= zMin) {
      var m2 = (yZ1 + yZ3) / 2;
      var wHalo = dark ? "#0F172A" : "#FFFFFF";
      gLung.appendChild(svgEl("text", { x: 136, y: m2 - 1, "text-anchor": "middle", fill: textCol, "font-size": compact ? "13.5" : "11.5", "font-weight": "700", "paint-order": "stroke", stroke: wHalo, "stroke-width": "4.5", "stroke-linejoin": "round" }, "Zone 2 (" + z2Pct + "%)"));
      gLung.appendChild(svgEl("text", { x: 136, y: m2 + zDy, "text-anchor": "middle", fill: textCol, "font-size": compact ? "12.5" : "10", "paint-order": "stroke", stroke: wHalo, "stroke-width": "4.5", "stroke-linejoin": "round" }, "Pa > PA > Pv"));
    }
    if (lungBot - yZ3 >= zMin) {
      var m3 = (yZ3 + lungBot) / 2;
      gLung.appendChild(svgEl("text", { x: 136, y: m3 - 1, "text-anchor": "middle", fill: textCol, "font-size": compact ? "15" : "11.5", "font-weight": "700" }, "Zone 3 (" + z3Pct + "%)"));
      gLung.appendChild(svgEl("text", { x: 136, y: m3 + zDy, "text-anchor": "middle", fill: textCol, "font-size": compact ? "13.5" : "10" }, "Pa > Pv > PA"));
    }

    /* Right side: Hydrostatic pressure profile (cmH2O) vs lung height */
    var gxL = compact ? 40 : 290, gxR = compact ? 308 : 616;
    var gW = gxR - gxL;
    var minPr = -15, maxPr = 50;
    function xPr(pr) {
      var clamped = Math.max(minPr, Math.min(maxPr, pr));
      return gxL + ((clamped - minPr) / (maxPr - minPr)) * gW;
    }

    gProf.appendChild(svgEl("text", { x: gxL + gW / 2, y: 20, "text-anchor": "middle", fill: textCol, "font-size": fsT, "font-weight": "700" }, compact ? "Pressure profile (cmH2O)" : "Pressure profile vs lung height (cmH2O)"));

    for (var prTick = -10; prTick <= 50; prTick += 10) {
      var tx = xPr(prTick);
      gProf.appendChild(svgEl("line", { x1: tx, y1: lungTop, x2: tx, y2: lungBot, stroke: prTick === 0 ? axisCol : gridCol, "stroke-width": prTick === 0 ? "1.3" : "1" }));
      gProf.appendChild(svgEl("text", { x: tx, y: lungBot + 16, "text-anchor": "middle", fill: axisCol, "font-size": compact ? "14" : "10.5" }, String(prTick)));
    }
    gProf.appendChild(svgEl("line", { x1: gxL, y1: lungBot, x2: gxR, y2: lungBot, stroke: axisCol, "stroke-width": "1.5" }));
    gProf.appendChild(svgEl("line", { x1: gxL, y1: lungTop, x2: gxL, y2: lungBot, stroke: axisCol, "stroke-width": "1.5" }));
    gProf.appendChild(svgEl("text", { x: gxL + gW / 2, y: (compact ? 320 : H) - 8, "text-anchor": "middle", fill: textCol, "font-size": compact ? "14.5" : "11.5", "font-weight": "600" }, "Pressure (cmH2O)"));

    /* Horizontal reference lines across pressure graph for zone boundaries */
    if (hZ1Start > 0.5 && hZ1Start < 29.5) {
      gProf.appendChild(svgEl("line", { x1: gxL, y1: yZ1, x2: gxR, y2: yZ1, stroke: colC, "stroke-width": "1.2", "stroke-dasharray": "4 3", "opacity": "0.8" }));
    }
    if (hZ3End > 0.5 && hZ3End < 29.5) {
      gProf.appendChild(svgEl("line", { x1: gxL, y1: yZ3, x2: gxR, y2: yZ3, stroke: colA, "stroke-width": "1.2", "stroke-dasharray": "4 3", "opacity": "0.8" }));
    }

    /* PA vertical line */
    gProf.appendChild(svgEl("line", { x1: xPr(pAlv), y1: lungTop, x2: xPr(pAlv), y2: lungBot, stroke: colC, "stroke-width": "2.6" }));
    var pHalo = dark ? "#0F172A" : "#FFFFFF";
    gProf.appendChild(svgEl("text", { x: xPr(pAlv) + 5, y: lungTop + 14, fill: colC, "font-size": compact ? "13.5" : "11", "font-weight": "700", "paint-order": "stroke", stroke: pHalo, "stroke-width": "4.5", "stroke-linejoin": "round" }, "PA=" + pAlv));

    /* Pa hydrostatic line (apex h=30 -> paHeart-15; base h=0 -> paHeart+15) */
    gProf.appendChild(svgEl("line", {
      x1: xPr(paHeart - 15), y1: lungTop, x2: xPr(paHeart + 15), y2: lungBot,
      stroke: colA, "stroke-width": "2.6"
    }));
    gProf.appendChild(svgEl("text", { x: Math.min(gxR - 24, xPr(paHeart + 15) + 4), y: lungBot - 8, fill: colA, "font-size": compact ? "14.5" : "11", "font-weight": "700" }, "Pa"));

    /* Pv hydrostatic line (dashed) */
    gProf.appendChild(svgEl("line", {
      x1: xPr(pvHeart - 15), y1: lungTop, x2: xPr(pvHeart + 15), y2: lungBot,
      stroke: colB, "stroke-width": "2.4", "stroke-dasharray": "6 3"
    }));
    gProf.appendChild(svgEl("text", { x: Math.max(gxL + 4, xPr(pvHeart + 15) - 24), y: lungBot - 8, fill: colB, "font-size": compact ? "13.5" : "11", "font-weight": "700", "paint-order": "stroke", stroke: pHalo, "stroke-width": "4.5", "stroke-linejoin": "round" }, "Pv"));

    /* Readouts */
    var wr = document.getElementById("westReadout");
    if (wr) {
      wr.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Zone 1 (dead space)</span><span class="pt-stat-val">' + z1Pct + '%</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Zone 2 (Pa - PA)</span><span class="pt-stat-val">' + z2Pct + '%</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Zone 3 (Pa - Pv)</span><span class="pt-stat-val">' + z3Pct + '%</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Apical Pa / PA</span><span class="pt-stat-val">' + (paHeart - 15).toFixed(0) + ' / ' + pAlv + ' cmH2O</span></div>';
    }

    /* Explain box */
    var we = document.getElementById("westExplain");
    if (we) {
      var wp = getWestPreset(state.westId);
      var statusBadge = z1Pct >= 25 ? "Significant Zone 1 dead space" : (z1Pct > 0 ? "Small apical Zone 1 present" : "No Zone 1 · Full apical perfusion");
      var customNote = wp ? wp.note : (
        z1Pct >= 25
          ? "Alveolar pressure (" + pAlv + " cmH2O) exceeds apical arterial pressure (" + (paHeart - 15).toFixed(0) + " cmH2O) across the upper " + z1Pct + "% of the lung, collapsing capillaries and increasing alveolar dead space."
          : (z1Pct > 0
            ? "A modest apical Zone 1 (" + z1Pct + "%) is present. Further PEEP or a drop in preload/mean PAP will push Zone 1 downward."
            : "Pulmonary arterial pressure exceeds alveolar pressure even at the apex, keeping capillaries perfused throughout Zones 2 and 3.")
      );
      we.innerHTML =
        '<span class="pt-badge">' + statusBadge + '</span>' +
        '<h3>' + (wp ? wp.label : "Custom PEEP / PAP settings") + '</h3>' +
        '<p>' + customNote + '</p>' +
        '<p><strong>Pressure inputs:</strong> PEEP (PA) = ' + pAlv + ' cmH2O; Mean PAP = ' + state.mpap + ' mmHg (' + paHeart.toFixed(1) + ' cmH2O); Mean LAP/Pv = ' + state.lap + ' mmHg (' + pvHeart.toFixed(1) + ' cmH2O).</p>' +
        '<p><strong>Anaesthetic relevance:</strong> During positive-pressure ventilation, high PEEP combined with hypovolaemia or vasodilatation increases Zone 1 dead space and widens the PaCO2-to-ETCO2 gradient.</p>';
    }
  }

  function selectPvPreset(id) {
    state.pvId = id;
    document.querySelectorAll("#pvPresets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    renderPv();
  }

  function syncWestSliders() {
    var peepIn = document.getElementById("lm_peep");
    var mpapIn = document.getElementById("lm_mpap");
    if (peepIn) peepIn.value = String(state.peep);
    if (mpapIn) mpapIn.value = String(state.mpap);
    var peepVal = document.getElementById("lm_peep_val");
    var mpapVal = document.getElementById("lm_mpap_val");
    if (peepVal) peepVal.textContent = state.peep + " cmH2O";
    if (mpapVal) mpapVal.textContent = state.mpap + " mmHg (" + (state.mpap * MMHG_TO_CMH2O).toFixed(0) + " cmH2O)";
  }

  function selectWestPreset(id) {
    var wp = getWestPreset(id);
    if (!wp) return;
    state.westId = wp.id;
    state.peep = wp.peep;
    state.mpap = wp.mpap;
    state.lap = wp.lap;
    document.querySelectorAll("#westPresets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    syncWestSliders();
    renderWest();
  }

  function init() {
    var pvWrap = document.getElementById("pvPresets");
    if (pvWrap) {
      PV_PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.pvId ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectPvPreset(p.id); });
        pvWrap.appendChild(b);
      });
    }

    var wobBtn = document.getElementById("wobToggle");
    if (wobBtn) {
      wobBtn.addEventListener("click", function () {
        state.showWob = !state.showWob;
        wobBtn.setAttribute("aria-pressed", state.showWob ? "true" : "false");
        renderPv();
      });
    }

    var wWrap = document.getElementById("westPresets");
    if (wWrap) {
      WEST_PRESETS.forEach(function (wp) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", wp.id);
        b.setAttribute("aria-pressed", wp.id === state.westId ? "true" : "false");
        b.textContent = wp.label;
        b.addEventListener("click", function () { selectWestPreset(wp.id); });
        wWrap.appendChild(b);
      });
    }

    var wsWrap = document.getElementById("westSliders");
    if (wsWrap) {
      wsWrap.innerHTML =
        '<div class="pt-slider-row">' +
          '<div class="pt-slider-head"><label class="pt-slider-label" for="lm_peep">PEEP / Alveolar pressure (PA)</label><span class="pt-slider-val" id="lm_peep_val"></span></div>' +
          '<input type="range" id="lm_peep" min="0" max="20" step="1" value="' + state.peep + '">' +
        '</div>' +
        '<div class="pt-slider-row">' +
          '<div class="pt-slider-head"><label class="pt-slider-label" for="lm_mpap">Mean PAP (volume status)</label><span class="pt-slider-val" id="lm_mpap_val"></span></div>' +
          '<input type="range" id="lm_mpap" min="8" max="28" step="1" value="' + state.mpap + '">' +
        '</div>';

      var peepIn = document.getElementById("lm_peep");
      var mpapIn = document.getElementById("lm_mpap");
      if (peepIn) {
        peepIn.addEventListener("input", function () {
          state.westId = "";
          state.peep = Number(peepIn.value);
          document.querySelectorAll("#westPresets button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          syncWestSliders();
          renderWest();
        });
      }
      if (mpapIn) {
        mpapIn.addEventListener("input", function () {
          state.westId = "";
          state.mpap = Number(mpapIn.value);
          state.lap = Math.max(2, Math.round(state.mpap * 0.4));
          document.querySelectorAll("#westPresets button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          syncWestSliders();
          renderWest();
        });
      }
    }

    syncWestSliders();
    renderPv();
    renderWest();

    var rzTimer = null, rzCompact = isCompact();
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        if (isCompact() === rzCompact) return;
        rzCompact = isCompact();
        renderPv();
        renderWest();
      }, 120);
    });

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          if (q.preset) selectPvPreset(q.preset);
          if (q.west) selectWestPreset(q.west);
        }
      });
    }

    var obs = new MutationObserver(function () {
      renderPv();
      renderWest();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
