/* Interactive Spirometry and Flow-Volume Loops explorer.
   Side-by-side Flow-Volume Loop + Volume-Time curve, bronchodilator reversibility toggle,
   and 6-case Test yourself! */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  // Volume axis on Flow-Volume loop runs standard clinical orientation: TLC on left (6.5 L) to RV on right (0 L).
  var PATTERNS = [
    {
      id: "normal",
      label: "Normal",
      fev1: 4.0, fvc: 5.0, pef: 9.2, tlc: 6.2, rv: 1.2,
      bdFev1: 4.1, bdFvc: 5.0, bdPef: 9.3, bdRv: 1.2,
      badge: "Normal spirometry",
      summary: "Rapid rise to peak expiratory flow (PEF), straight or gently convex descending expiratory limb, and a semicircular inspiratory limb. FEV1/FVC is 0.80.",
      points: [
        "Expiratory flow reaches PEF early (~15% of FVC) and then falls linearly in the effort-independent phase.",
        "Volume-time curve reaches 80% of FVC within the first second (FEV1 = 4.0 L, FVC = 5.0 L)."
      ],
      expFlow: function (u) {
        // u = 0 (TLC) to 1 (RV)
        if (u < 0.14) return 9.2 * Math.sin((u / 0.14) * Math.PI * 0.5);
        return 9.2 * (1 - (u - 0.14) / 0.86);
      },
      inspFlow: function (u) { return -5.8 * Math.sin(u * Math.PI); }
    },
    {
      id: "asthma",
      label: "Obstructive: Asthma",
      fev1: 2.3, fvc: 4.4, pef: 5.6, tlc: 6.4, rv: 2.0,
      bdFev1: 3.1, bdFvc: 4.8, bdPef: 7.8, bdRv: 1.5,
      badge: "Reversible airflow obstruction",
      summary: "Reduced FEV1/FVC (0.52) with concave expiratory 'scooping'. Toggle bronchodilator above to see a positive reversibility response (+800 mL / +35% in FEV1).",
      points: [
        "Bronchoconstriction and airway inflammation cause early dynamic airway collapse, scooping the descending expiratory limb.",
        "Positive adult bronchodilator reversibility is an FEV1 rise of at least 12% AND 200 mL (here +35% and +800 mL)."
      ],
      expFlow: function (u, bd) {
        var peak = bd ? 7.8 : 5.6;
        var scoop = bd ? 1.55 : 2.55;
        if (u < 0.14) return peak * Math.sin((u / 0.14) * Math.PI * 0.5);
        return peak * Math.pow(Math.max(0, 1 - (u - 0.14) / 0.86), scoop);
      },
      inspFlow: function (u, bd) { return -(bd ? 5.5 : 4.8) * Math.sin(u * Math.PI); }
    },
    {
      id: "copd",
      label: "Obstructive: COPD",
      fev1: 1.5, fvc: 3.6, pef: 3.9, tlc: 7.2, rv: 3.6,
      bdFev1: 1.58, bdFvc: 3.65, bdPef: 4.1, bdRv: 3.55,
      badge: "Persistent airflow obstruction + hyperinflation",
      summary: "Severely reduced FEV1/FVC (0.42), marked expiratory scooping ('dog-leg' curve), and leftward shift due to hyperinflation (raised TLC and RV). Minimal bronchodilator response.",
      points: [
        "Loss of alveolar elastic recoil (emphysema) and small-airway remodelling collapse airways early in expiration.",
        "Post-bronchodilator FEV1 rises by only +80 mL (+5%), confirming persistent airflow limitation (FEV1/FVC stays <0.70)."
      ],
      expFlow: function (u, bd) {
        var peak = bd ? 4.1 : 3.9;
        if (u < 0.12) return peak * Math.sin((u / 0.12) * Math.PI * 0.5);
        return peak * Math.pow(Math.max(0, 1 - (u - 0.12) / 0.88), 3.2);
      },
      inspFlow: function (u) { return -4.4 * Math.sin(u * Math.PI); }
    },
    {
      id: "restrictive",
      label: "Restrictive (fibrosis)",
      fev1: 2.5, fvc: 2.8, pef: 7.2, tlc: 3.8, rv: 1.0,
      bdFev1: 2.52, bdFvc: 2.82, bdPef: 7.2, bdRv: 0.98,
      badge: "Restrictive defect · Narrow loop",
      summary: "Both FEV1 (2.5 L) and FVC (2.8 L) are reduced in proportion, giving a high FEV1/FVC ratio (0.89). The flow-volume loop is a tall, narrow 'witch's hat' shifted right (low TLC).",
      points: [
        "Stiff, fibrotic lungs have high elastic recoil, which holds airways open and keeps peak flow relatively preserved for the reduced volume.",
        "True restriction must be confirmed with reduced total lung capacity (TLC) on full pulmonary function testing."
      ],
      expFlow: function (u) {
        if (u < 0.18) return 7.2 * Math.sin((u / 0.18) * Math.PI * 0.5);
        return 7.2 * Math.pow(Math.max(0, 1 - (u - 0.18) / 0.82), 0.9);
      },
      inspFlow: function (u) { return -4.5 * Math.sin(u * Math.PI); }
    },
    {
      id: "fixed_uao",
      label: "Fixed upper airway",
      fev1: 2.6, fvc: 4.8, pef: 3.4, tlc: 6.1, rv: 1.3,
      bdFev1: 2.6, bdFvc: 4.8, bdPef: 3.4,
      badge: "Box-shaped loop · Fixed UAO",
      summary: "Flattening (plateau) of BOTH the expiratory and inspiratory limbs, producing a classic 'box-shaped' loop with sharply reduced PEF (3.4 L/s).",
      points: [
        "A rigid narrowing (such as tracheal stenosis after prolonged intubation, or a large compressing goitre) cannot change calibre with transmural pressure.",
        "Therefore airflow is capped equally during both inspiration and expiration."
      ],
      expFlow: function (u) {
        var norm = u < 0.14 ? 9.2 * Math.sin((u / 0.14) * Math.PI * 0.5) : 9.2 * (1 - (u - 0.14) / 0.86);
        return Math.min(3.4, norm);
      },
      inspFlow: function (u) {
        return Math.max(-3.1, -5.8 * Math.sin(u * Math.PI));
      }
    },
    {
      id: "var_extra",
      label: "Variable extrathoracic",
      fev1: 3.8, fvc: 4.9, pef: 8.6, tlc: 6.1, rv: 1.2,
      bdFev1: 3.8, bdFvc: 4.9, bdPef: 8.6,
      badge: "Flattened inspiratory limb",
      summary: "Normal expiratory limb, but marked flattening (plateau) of the INSPIRATORY limb.",
      points: [
        "Above the thoracic inlet (e.g. bilateral vocal cord palsy, subglottic oedema), surrounding pressure is atmospheric.",
        "During inspiration, negative intraluminal pressure sucks the floppy airway inward, capping inspiratory flow; during expiration, positive airway pressure holds it open."
      ],
      expFlow: function (u) {
        if (u < 0.14) return 8.6 * Math.sin((u / 0.14) * Math.PI * 0.5);
        return 8.6 * (1 - (u - 0.14) / 0.86);
      },
      inspFlow: function (u) {
        return Math.max(-2.4, -5.8 * Math.sin(u * Math.PI));
      }
    },
    {
      id: "var_intra",
      label: "Variable intrathoracic",
      fev1: 2.7, fvc: 4.8, pef: 3.6, tlc: 6.1, rv: 1.3,
      bdFev1: 2.7, bdFvc: 4.8, bdPef: 3.6,
      badge: "Flattened expiratory limb",
      summary: "Marked flattening (plateau) of the EXPIRATORY limb with a preserved, normal inspiratory limb.",
      points: [
        "Below the thoracic inlet (e.g. distal tracheal tumour or intrathoracic tracheomalacia), the airway is surrounded by pleural pressure.",
        "During forced expiration, positive pleural pressure compresses the lesion inward, capping expiratory flow; during inspiration, negative pleural pressure pulls it open."
      ],
      expFlow: function (u) {
        var norm = u < 0.14 ? 9.2 * Math.sin((u / 0.14) * Math.PI * 0.5) : 9.2 * (1 - (u - 0.14) / 0.86);
        return Math.min(3.6, norm);
      },
      inspFlow: function (u) {
        return -5.6 * Math.sin(u * Math.PI);
      }
    }
  ];

  var QUIZ = [
    {
      pattern: "asthma",
      prompt: "A 24-year-old with nocturnal wheeze has baseline FEV1 2.3 L, FVC 4.4 L (ratio 0.52). After salbutamol, FEV1 rises to 3.1 L (+35%, +800 mL). Which diagnosis fits best?",
      options: ["Asthma (reversible obstructive pattern)", "Idiopathic pulmonary fibrosis", "Fixed tracheal stenosis", "Normal spirometry"],
      answer: 0,
      explain: "FEV1/FVC < 0.70 shows airflow obstruction, and a post-bronchodilator FEV1 increase of ≥12% AND ≥200 mL confirms significant bronchodilator reversibility."
    },
    {
      pattern: "restrictive",
      prompt: "A 68-year-old with progressive dyspnoea and fine bibasal crackles has FEV1 2.5 L (62% pred), FVC 2.8 L (56% pred) and FEV1/FVC 0.89. What is the spirometry pattern?",
      options: ["Obstructive", "Restrictive pattern (confirm with TLC)", "Variable extrathoracic obstruction", "Fixed upper airway obstruction"],
      answer: 1,
      explain: "Proportionately reduced FEV1 and FVC with a preserved or high FEV1/FVC ratio (≥0.70) indicates a restrictive pattern, producing a narrow 'witch's hat' loop."
    },
    {
      pattern: "var_extra",
      prompt: "A patient develops stridor after thyroid surgery. The flow-volume loop shows a normal expiratory limb and a markedly flattened inspiratory limb. Where is the obstruction?",
      options: ["Variable extrathoracic airway (e.g. vocal cord palsy)", "Variable intrathoracic airway", "Fixed upper airway", "Small peripheral airways"],
      answer: 0,
      explain: "Negative intraluminal pressure during inspiration pulls a collapsible extrathoracic airway inward, flattening the inspiratory limb while expiration remains normal."
    },
    {
      pattern: "fixed_uao",
      prompt: "Three months after prolonged ITU intubation, a patient has exertional dyspnoea and a 'box-shaped' flow-volume loop flattening BOTH inspiration and expiration. What is the likely pattern?",
      options: ["Fixed upper airway obstruction (e.g. tracheal stenosis)", "COPD", "Pulmonary fibrosis", "Variable intrathoracic obstruction"],
      answer: 0,
      explain: "A rigid, fixed stenosis (such as post-intubation tracheal stenosis) limits flow equally during inspiration and expiration, producing plateaus on both limbs."
    },
    {
      pattern: "var_intra",
      prompt: "Which loop change is classic for a variable INTRATHORACIC airway obstruction (such as a distal tracheal tumour)?",
      options: ["Flattened inspiratory limb only", "Flattened expiratory limb with normal inspiration", "Narrow tall loop with high FEV1/FVC", "Normal loop"],
      answer: 1,
      explain: "Positive pleural pressure during forced expiration compresses a collapsible intrathoracic airway, flattening the expiratory limb while negative pleural pressure during inspiration pulls it open."
    },
    {
      pattern: "copd",
      prompt: "A 66-year-old smoker has post-bronchodilator FEV1 1.58 L, FVC 3.65 L (ratio 0.43), concave expiratory scooping and elevated TLC. Which feature best distinguishes this from asthma?",
      options: ["Presence of expiratory scooping", "Persistent airflow limitation (FEV1/FVC < 0.70) without significant bronchodilator reversibility", "High FEV1/FVC ratio", "Flattened inspiratory limb"],
      answer: 1,
      explain: "Both asthma and COPD show expiratory scooping, but COPD demonstrates persistent post-bronchodilator airflow limitation (FEV1/FVC < 0.70) with poor reversibility and often hyperinflation."
    }
  ];

  var state = { patternId: "normal", bd: false };

  function getPattern() {
    for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].id === state.patternId) return PATTERNS[i];
    return PATTERNS[0];
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildLoopPoints(pat, bd, xOf, yOf) {
    var fvc = bd ? pat.bdFvc : pat.fvc;
    var rv = (bd && pat.bdRv != null) ? pat.bdRv : pat.rv;
    var tlc = rv + fvc;
    var pts = [];
    // Expiratory limb: from TLC (u=0) to RV (u=1)
    for (var i = 0; i <= 60; i++) {
      var u = i / 60;
      var vol = tlc - u * fvc;
      var fl = pat.expFlow(u, bd);
      pts.push(xOf(vol).toFixed(1) + "," + yOf(fl).toFixed(1));
    }
    // Inspiratory limb: from RV (u=1) back to TLC (u=0)
    for (var j = 60; j >= 0; j--) {
      var u2 = j / 60;
      var vol2 = tlc - u2 * fvc;
      var fl2 = pat.inspFlow(u2, bd);
      pts.push(xOf(vol2).toFixed(1) + "," + yOf(fl2).toFixed(1));
    }
    return pts.join(" ");
  }

  function renderFvSvg() {
    var svg = document.getElementById("spFvSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var pat = getPattern();
    var norm = PATTERNS[0];

    var compact = window.innerWidth <= 540;
    var W = 360, H = compact ? 316 : 300;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var fsAx = compact ? 15 : 11, fsTitle = compact ? 15.5 : 12.5; /* S-212 / S-233: >= 11 px on phones without overlap */
    var padL = compact ? 48 : 44, padR = 14, padT = compact ? 28 : 24, padB = compact ? 52 : 38;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    // Standard clinical FV x-axis: 8 L on left (high volume / TLC) to 0 L on right (RV)
    function xOf(vol) { return padL + ((8 - vol) / 8) * plotW; }
    // Flow y-axis: +11 (exp) to -7 (insp)
    function yOf(fl) { return padT + ((11 - fl) / 18) * plotH; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    // Grid
    [-6, -3, 0, 3, 6, 9].forEach(function (fl) {
      var y = yOf(fl);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: fl === 0 ? "var(--axis)" : "var(--grid)", "stroke-width": fl === 0 ? 1.5 : 1 }));
      svg.appendChild(el("text", { x: padL - 6, y: y + 4, "text-anchor": "end", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fsAx }, String(fl)));
    });
    [8, 6, 4, 2, 0].forEach(function (v) {
      var x = xOf(v);
      svg.appendChild(el("line", { x1: x, y1: padT, x2: x, y2: H - padB, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: x, y: H - padB + (compact ? 19 : 16), "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fsAx }, v + " L"));
    });

    svg.appendChild(el("text", { x: padL + 6, y: padT + (compact ? 15 : 12), fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": fsAx, "font-weight": 600 }, "Expiration (+)"));
    svg.appendChild(el("text", { x: padL + 6, y: H - padB - 6, fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": fsAx, "font-weight": 600 }, "Inspiration (-)"));
    svg.appendChild(el("text", { x: padL + plotW / 2, y: compact ? 17 : 14, "text-anchor": "middle", fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fsTitle, "font-weight": 700 }, "Flow-Volume Loop"));
    svg.appendChild(el("text", { x: padL + plotW / 2, y: H - 6, "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fsAx, "font-weight": 600 }, "Lung volume (TLC left to RV right)"));

    // Normal dashed reference
    svg.appendChild(el("polyline", {
      points: buildLoopPoints(norm, false, xOf, yOf),
      fill: "none", stroke: "var(--series-e)", "stroke-width": 1.8, "stroke-dasharray": "5 4", opacity: 0.75
    }));

    // Active loop
    svg.appendChild(el("polyline", {
      points: buildLoopPoints(pat, state.bd, xOf, yOf),
      fill: "var(--series-a)", "fill-opacity": 0.08, stroke: "var(--series-a)", "stroke-width": 2.8, "stroke-linejoin": "round"
    }));
  }

  function renderVtSvg() {
    var svg = document.getElementById("spVtSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var pat = getPattern();
    var norm = PATTERNS[0];

    var compact = window.innerWidth <= 540;
    var W = 360, H = compact ? 316 : 300;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var fsAx = compact ? 15 : 11, fsTitle = compact ? 15.5 : 12.5; /* S-212 / S-233: >= 11 px on phones without overlap */
    var padL = compact ? 48 : 44, padR = 14, padT = compact ? 28 : 24, padB = compact ? 52 : 38;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xOf(t) { return padL + (t / 6) * plotW; }
    function yOf(v) { return padT + plotH - (v / 6) * plotH; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    [0, 1, 2, 3, 4, 5, 6].forEach(function (v) {
      var y = yOf(v);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: padL - 6, y: y + 4, "text-anchor": "end", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fsAx }, String(v)));
    });
    [0, 1, 2, 3, 4, 5, 6].forEach(function (t) {
      var x = xOf(t);
      svg.appendChild(el("line", { x1: x, y1: padT, x2: x, y2: H - padB, stroke: t === 1 ? "var(--series-c)" : "var(--grid)", "stroke-width": t === 1 ? 1.6 : 1, "stroke-dasharray": t === 1 ? "3 3" : "" }));
      svg.appendChild(el("text", { x: x, y: H - padB + (compact ? 19 : 16), "text-anchor": "middle", fill: t === 1 ? "var(--series-c)" : "var(--axis)", "font-family": "var(--font-sans)", "font-size": fsAx, "font-weight": t === 1 ? 700 : 400 }, t + " s"));
    });

    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("text", { x: padL + plotW / 2, y: compact ? 17 : 14, "text-anchor": "middle", fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fsTitle, "font-weight": 700 }, "Volume-Time Curve (FEV1 / FVC)"));
    svg.appendChild(el("text", { x: padL + plotW / 2, y: H - 6, "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fsAx, "font-weight": 600 }, "Time (seconds)"));

    function vtPoints(fev1, fvc) {
      var k = -Math.log(Math.max(0.05, 1 - fev1 / fvc));
      var pts = [];
      for (var i = 0; i <= 60; i++) {
        var t = (i / 60) * 6;
        var v = fvc * (1 - Math.exp(-k * t));
        pts.push(xOf(t).toFixed(1) + "," + yOf(v).toFixed(1));
      }
      return pts.join(" ");
    }

    // Normal dashed
    svg.appendChild(el("polyline", {
      points: vtPoints(norm.fev1, norm.fvc),
      fill: "none", stroke: "var(--series-e)", "stroke-width": 1.8, "stroke-dasharray": "5 4", opacity: 0.75
    }));

    var fev1 = state.bd ? pat.bdFev1 : pat.fev1;
    var fvc = state.bd ? pat.bdFvc : pat.fvc;
    svg.appendChild(el("polyline", {
      points: vtPoints(fev1, fvc),
      fill: "none", stroke: "var(--series-a)", "stroke-width": 2.8
    }));

    // FEV1 dot at 1 s
    svg.appendChild(el("circle", { cx: xOf(1), cy: yOf(fev1), r: 5.5, fill: "var(--series-c)", stroke: "var(--surface)", "stroke-width": 2 }));
    svg.appendChild(el("text", {
      x: xOf(1) + 8, y: yOf(fev1) + 4, fill: "var(--text)",
      "font-family": "var(--font-sans)", "font-size": compact ? 15 : 11.5, "font-weight": 700
    }, "FEV1 " + fev1.toFixed(1) + " L"));
  }

  function renderAll() {
    var pat = getPattern();
    var fev1 = state.bd ? pat.bdFev1 : pat.fev1;
    var fvc = state.bd ? pat.bdFvc : pat.fvc;
    var pef = state.bd ? pat.bdPef : pat.pef;
    var rv = (state.bd && pat.bdRv != null) ? pat.bdRv : pat.rv;
    var tlc = rv + fvc;
    var ratio = fev1 / fvc;

    renderFvSvg();
    renderVtSvg();

    var rBox = document.getElementById("spReadout");
    if (rBox) {
      rBox.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">FEV1</span><span class="pt-stat-val">' + fev1.toFixed(2) + ' L</span><span class="pt-stat-sub">' + (state.bd ? 'post-BD' : 'baseline') + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">FVC</span><span class="pt-stat-val">' + fvc.toFixed(2) + ' L</span><span class="pt-stat-sub">RV ' + rv.toFixed(2) + ' · TLC ' + tlc.toFixed(2) + ' L</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">FEV1 / FVC</span><span class="pt-stat-val">' + ratio.toFixed(2) + '</span><span class="pt-stat-sub">' + (ratio < 0.7 ? 'Obstructive (<0.70)' : 'Preserved (≥0.70)') + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">PEF</span><span class="pt-stat-val">' + pef.toFixed(1) + ' L/s</span><span class="pt-stat-sub">' + Math.round(pef * 60) + ' L/min</span></div>';
    }

    var eBox = document.getElementById("spExplain");
    if (eBox) {
      var bdNote = "";
      if (state.bd) {
        var diffMl = Math.round((pat.bdFev1 - pat.fev1) * 1000);
        var diffPct = Math.round(((pat.bdFev1 - pat.fev1) / pat.fev1) * 100);
        var pos = diffPct >= 12 && diffMl >= 200;
        var baseTlc = pat.rv + pat.fvc;
        var volNote = (pat.bdRv != null && pat.bdRv < pat.rv - 0.1)
          ? ' Reversing bronchospasm relieves gas trapping: RV falls (' + pat.rv.toFixed(2) + ' to ' + rv.toFixed(2) + ' L) and FVC rises while TLC stays stable or slightly lower (' + baseTlc.toFixed(2) + ' to ' + tlc.toFixed(2) + ' L).'
          : ' Lung volumes: RV ' + rv.toFixed(2) + ' L, TLC ' + tlc.toFixed(2) + ' L.';
        bdNote = '<div class="pt-callout"><strong>Post-bronchodilator change:</strong> FEV1 changed by +' + diffMl + ' mL (+' + diffPct + '%). ' +
          (pos ? 'Meets adult reversibility criteria (≥12% and ≥200 mL), supporting asthma.' : 'Does not meet reversibility criteria (<12% or <200 mL).') + volNote + '</div>';
      }
      eBox.innerHTML =
        '<span class="pt-badge">' + pat.badge + '</span>' +
        '<h3>' + pat.label + '</h3>' +
        '<p>' + pat.summary + '</p>' +
        '<ul>' + pat.points.map(function (pt) { return '<li>' + pt + '</li>'; }).join("") + '</ul>' +
        bdNote;
    }
  }

  function selectPattern(id) {
    state.patternId = id;
    document.querySelectorAll("#spPresets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    renderAll();
  }

  function init() {
    var wrap = document.getElementById("spPresets");
    if (wrap) {
      PATTERNS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.patternId ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectPattern(p.id); });
        wrap.appendChild(b);
      });
    }

    var bdBtn = document.getElementById("spBdBtn");
    if (bdBtn) {
      bdBtn.addEventListener("click", function () {
        state.bd = !state.bd;
        bdBtn.setAttribute("aria-pressed", state.bd ? "true" : "false");
        renderAll();
      });
    }

    renderAll();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          state.bd = false;
          if (bdBtn) bdBtn.setAttribute("aria-pressed", "false");
          if (q.pattern) selectPattern(q.pattern);
        }
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
