/* Interactive Myocardial Infarction Timeline.
   6 stages, cellular healing curves, biomarker curves, rupture window, and Test yourself! */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var STAGES = [
    {
      id: 0,
      short: "<4 hours",
      title: "<4 hours: Early ischaemia",
      badge: "Stage 1 of 6",
      gross: "No macroscopic change visible to the naked eye.",
      histology: "Early wavy myocardial fibres at the infarct border and intercellular oedema. Electron microscopy shows mitochondrial swelling and sarcolemmal disruption (irreversible injury after ~20 to 40 minutes).",
      ecg: "Hyperacute peaked T waves followed by ST-segment elevation in the affected territory.",
      biomarkers: "hs-Troponin begins rising by 1 to 3 hours. CK-MB is still normal or just starting to rise.",
      complications: "Ventricular fibrillation (VF) and ventricular tachycardia (VT) are the leading causes of early death; acute cardiogenic shock if infarct is large."
    },
    {
      id: 1,
      short: "4 to 24 hours",
      title: "4 to 24 hours: Coagulative necrosis begins",
      badge: "Stage 2 of 6",
      gross: "Dark mottling of the myocardium due to stagnant blood and early necrosis.",
      histology: "Early coagulative necrosis (loss of striations, hypereosinophilic cytoplasm, nuclear pyknosis) and onset of neutrophil infiltration at the infarct margin. Contraction band necrosis if reperfused.",
      ecg: "Established ST elevation; T waves begin to invert and pathological Q waves start to form.",
      biomarkers: "hs-Troponin rises steeply toward its peak (12 to 24 hours). CK-MB rises (3 to 6 hours) and approaches its peak (18 to 24 hours).",
      complications: "Ongoing ventricular arrhythmias, heart block (especially inferior MI affecting the AV node), acute heart failure."
    },
    {
      id: 2,
      short: "1 to 3 days",
      title: "1 to 3 days: Peak neutrophil infiltration",
      badge: "Stage 3 of 6",
      gross: "Mottled infarct with a yellow-tan centre and a hyperaemic rim.",
      histology: "Extensive coagulative necrosis with loss of myocyte nuclei and striations, accompanied by peak neutrophil infiltration.",
      ecg: "Deep pathological Q waves, resolving ST elevation and deepening T-wave inversion.",
      biomarkers: "hs-Troponin remains markedly elevated. CK-MB falls rapidly and usually returns to baseline by 48 to 72 hours.",
      complications: "Early fibrinous pericarditis (pleuritic chest pain, friction rub), ongoing arrhythmias and pump failure."
    },
    {
      id: 3,
      short: "3 to 7 days",
      title: "3 to 7 days: Macrophage softening (peak rupture window)",
      badge: "Stage 4 of 6 · Peak rupture risk",
      gross: "Hyperaemic border with a maximally soft, yellow-tan necrotic centre.",
      histology: "Extensive necrosis, residual neutrophils, connective-tissue breakdown and rising macrophage phagocytosis (peaking around days 7 to 10) soften the wall. Fibrovascular granulation tissue just begins at the edges.",
      ecg: "Pathological Q waves with symmetric T-wave inversion; ST segments usually near baseline.",
      biomarkers: "hs-Troponin remains elevated (slowly declining). CK-MB is back to baseline unless reinfarction has occurred.",
      complications: "Peak window for mechanical rupture (though rupture can also occur within the first 24 hours): LV free wall rupture (cardiac tamponade), interventricular septal rupture (acute VSD with new pansystolic murmur), and papillary muscle rupture (acute severe mitral regurgitation)."
    },
    {
      id: 4,
      short: "1 to 2 weeks",
      title: "1 to 2 weeks: Granulation tissue",
      badge: "Stage 5 of 6",
      gross: "Maximally yellow-tan and soft early in week 2, developing depressed red-grey margins as granulation tissue grows inward.",
      histology: "Well-developed vascular granulation tissue with abundant macrophages, neovascularisation, and fibroblasts depositing type III collagen.",
      ecg: "Persistent pathological Q waves; T waves remain inverted or begin normalising.",
      biomarkers: "hs-Troponin returns towards baseline by 7 to 14 days.",
      complications: "Residual rupture risk falls as collagen accumulates; mural thrombus over akinetic wall segments; early remodelling."
    },
    {
      id: 5,
      short: ">2 weeks",
      title: ">2 weeks: Fibrous collagen scar",
      badge: "Stage 6 of 6",
      gross: "Grey-white, firm, contracted scar progressing from the border to the core (mature by ~6 to 8 weeks).",
      histology: "Increased dense type I collagen deposition with progressively decreased cellularity and fewer blood vessels.",
      ecg: "Permanent pathological Q waves. Persistent ST elevation weeks later suggests a true LV aneurysm.",
      biomarkers: "hs-Troponin and CK-MB at normal baseline.",
      complications: "True LV aneurysm (mural thrombus, ventricular arrhythmias, heart failure), Dressler syndrome (immune-mediated pericarditis weeks after MI), chronic HFrEF."
    }
  ];

  // Relative heights (0 to 100) at each of the 6 stage centres (x = 0..5)
  var CURVES = {
    neutrophils: { label: "Neutrophils", color: "var(--series-a)", dash: "", shape: "circle", vals: [5, 42, 95, 38, 10, 2] },
    macrophages: { label: "Macrophages", color: "var(--series-b)", dash: "8 5", shape: "square", vals: [2, 8, 28, 76, 94, 18] },
    fibroblasts: { label: "Fibroblasts / collagen", color: "var(--series-d)", dash: "2 4", shape: "triangle", vals: [0, 0, 5, 25, 72, 96] },
    troponin:    { label: "hs-Troponin", color: "var(--series-c)", dash: "", shape: "diamond", vals: [28, 96, 84, 54, 18, 3] },
    ckmb:        { label: "CK-MB", color: "var(--series-e)", dash: "6 4", shape: "none", vals: [12, 88, 36, 4, 2, 2] }
  };

  var QUIZ = [
    {
      stage: 3,
      prompt: "Five days after an anterior STEMI, a patient develops sudden hypotension, raised JVP and muffled heart sounds. Which histological process explains why rupture peaks in this window?",
      options: [
        "Wavy fibres and intercellular oedema",
        "Peak neutrophil infiltration",
        "Macrophage phagocytosis causing maximal wall softening",
        "Dense type I collagen scar contraction"
      ],
      answer: 2,
      explain: "At 3 to 7 days, macrophages digest necrotic myocytes before strong collagen is laid down, leaving the wall maximally softened and vulnerable to free wall, septal or papillary muscle rupture."
    },
    {
      stage: 2,
      prompt: "When does neutrophil infiltration peak after an acute transmural myocardial infarction?",
      options: [
        "Under 4 hours",
        "4 to 24 hours",
        "1 to 3 days",
        "1 to 2 weeks"
      ],
      answer: 2,
      explain: "Neutrophil infiltration starts at 4 to 24 hours and peaks cleanly at 1 to 3 days, coinciding with extensive coagulative necrosis and early fibrinous pericarditis."
    },
    {
      stage: 0,
      prompt: "What is the most common cause of death in the first few hours (<4 hours) after myocardial infarction?",
      options: [
        "Ventricular arrhythmias (VF / VT)",
        "Free wall rupture",
        "Dressler syndrome",
        "True LV aneurysm"
      ],
      answer: 0,
      explain: "Electrical instability from acute ischaemia makes ventricular fibrillation and ventricular tachycardia the leading cause of death in the first hours."
    },
    {
      stage: 5,
      prompt: "Four weeks after a large anterior MI, a patient has persistent ST-segment elevation in V1 to V4 without chest pain. Which complication should you suspect?",
      options: [
        "Acute papillary muscle rupture",
        "Early fibrinous pericarditis",
        "True left ventricular aneurysm",
        "Reinfarction with raised CK-MB"
      ],
      answer: 2,
      explain: "Persistent ST elevation weeks after an MI is a classic ECG clue to a true LV aneurysm formed by thinning and outward bulging of the fibrous scar."
    },
    {
      stage: 2,
      prompt: "Which biomarker normally returns to baseline within 48 to 72 hours, whereas hs-Troponin stays raised for 7 to 14 days?",
      options: [
        "BNP",
        "CK-MB",
        "D-dimer",
        "CRP"
      ],
      answer: 1,
      explain: "CK-MB rises at 3 to 6 hours, peaks around 18 to 24 hours and normalises by 48 to 72 hours."
    },
    {
      stage: 3,
      prompt: "Four days after an inferior MI, a patient develops acute pulmonary oedema and a new pansystolic murmur radiating to the axilla. Which structure is most likely ruptured?",
      options: [
        "Posteromedial papillary muscle",
        "Anterolateral papillary muscle",
        "Aortic valve cusp",
        "Right atrial appendage"
      ],
      answer: 0,
      explain: "The posteromedial papillary muscle has a single blood supply (usually from the posterior descending artery), so it is much more vulnerable to rupture at 3 to 7 days after an inferior MI than the dual-supplied anterolateral muscle."
    }
  ];

  var state = {
    stage: 0,
    showCells: true,
    showBio: true
  };

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function smoothPath(points) {
    if (points.length < 2) return "";
    var d = "M " + points[0][0].toFixed(1) + " " + points[0][1].toFixed(1);
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i === 0 ? 0 : i - 1];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2 < points.length ? i + 2 : points.length - 1];
      var cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      var cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      var cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      var cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C " + cp1x.toFixed(1) + " " + cp1y.toFixed(1) + ", " + cp2x.toFixed(1) + " " + cp2y.toFixed(1) + ", " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d;
  }

  function drawMarker(svg, shape, x, y, color) {
    if (shape === "circle") {
      svg.appendChild(el("circle", { cx: x, cy: y, r: 4.5, fill: "var(--surface)", stroke: color, "stroke-width": 2.2 }));
    } else if (shape === "square") {
      svg.appendChild(el("rect", { x: x - 4, y: y - 4, width: 8, height: 8, fill: "var(--surface)", stroke: color, "stroke-width": 2.2 }));
    } else if (shape === "triangle") {
      var pts = x + "," + (y - 5) + " " + (x - 4.8) + "," + (y + 4) + " " + (x + 4.8) + "," + (y + 4);
      svg.appendChild(el("polygon", { points: pts, fill: "var(--surface)", stroke: color, "stroke-width": 2.2 }));
    } else if (shape === "diamond") {
      var dpts = x + "," + (y - 5.2) + " " + (x + 5.2) + "," + y + " " + x + "," + (y + 5.2) + " " + (x - 5.2) + "," + y;
      svg.appendChild(el("polygon", { points: dpts, fill: "var(--surface)", stroke: color, "stroke-width": 2.2 }));
    }
  }

  function renderSvg() {
    var svg = document.getElementById("miSvg");
    if (!svg) return;
    svg.innerHTML = "";

    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 640, H = compact ? 270 : 340;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 30 : 48, padR = compact ? 8 : 20, padT = 34, padB = 54;
    var fs = compact ? 14.5 : 12, fsSm = compact ? 14 : 11.5;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xOf(i) { return padL + (i + 0.5) * (plotW / 6); }
    function yOf(v) { return padT + plotH - (v / 105) * plotH; }

    // Hatch pattern for 3 to 7 day mechanical rupture window
    var defs = el("defs");
    var pat = el("pattern", { id: "miHatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    pat.appendChild(el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "var(--series-c)", "stroke-width": 1.6, opacity: 0.35 }));
    defs.appendChild(pat);
    svg.appendChild(defs);

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    // Highlight mechanical rupture window (stage 3: 3 to 7 days)
    var colW = plotW / 6;
    var rupX = padL + 3 * colW;
    svg.appendChild(el("rect", {
      x: rupX, y: padT, width: colW, height: plotH,
      fill: "url(#miHatch)", stroke: "var(--series-c)", "stroke-width": 1.2, "stroke-dasharray": "4 3"
    }));
    svg.appendChild(el("text", {
      x: rupX + colW / 2, y: padT - 8, "text-anchor": "middle",
      fill: "var(--series-c)", "font-family": "var(--font-sans)", "font-size": fsSm, "font-weight": 700
    }, compact ? "Rupture (3-7d)" : "Rupture window (3 to 7 d)"));

    // Selected stage column band
    var selX = padL + state.stage * colW;
    svg.appendChild(el("rect", {
      x: selX, y: padT, width: colW, height: plotH,
      fill: "var(--primary)", opacity: 0.1
    }));
    svg.appendChild(el("rect", {
      x: selX, y: padT, width: colW, height: plotH,
      fill: "none", stroke: "var(--primary)", "stroke-width": 2
    }));

    // Horizontal grid lines
    [0, 25, 50, 75, 100].forEach(function (v) {
      var y = yOf(v);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "var(--grid)", "stroke-width": 1 }));
    });

    // Stage separators and clickable x-axis labels
    STAGES.forEach(function (st, i) {
      var cx = xOf(i);
      if (i > 0) {
        svg.appendChild(el("line", { x1: padL + i * colW, y1: padT, x2: padL + i * colW, y2: H - padB, stroke: "var(--grid)", "stroke-width": 1 }));
      }
      var isSel = i === state.stage;
      var shortCompact = ["<4h", "4-24h", "1-3d", "3-7d", "1-2wk", ">2wk"];
      var lbl = el("text", {
        x: cx, y: H - padB + 20, "text-anchor": "middle",
        fill: isSel ? "var(--primary)" : "var(--axis)",
        "font-family": "var(--font-sans)", "font-size": fsSm, "font-weight": isSel ? 700 : 600,
        class: "clickable"
      }, compact ? shortCompact[i] : st.short);
      lbl.addEventListener("click", function () { selectStage(i); });
      svg.appendChild(lbl);
    });

    // Axes
    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("text", {
      x: 16, y: padT + plotH / 2, transform: "rotate(-90 16 " + (padT + plotH / 2) + ")",
      "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "Relative intensity"));
    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 8, "text-anchor": "middle",
      fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "Time since coronary occlusion (click any stage)"));

    var activeKeys = [];
    if (state.showCells) activeKeys.push("neutrophils", "macrophages", "fibroblasts");
    if (state.showBio) activeKeys.push("troponin", "ckmb");

    activeKeys.forEach(function (k) {
      var c = CURVES[k];
      var pts = c.vals.map(function (v, idx) { return [xOf(idx), yOf(v)]; });
      var pathAttrs = { d: smoothPath(pts), fill: "none", stroke: c.color, "stroke-width": 2.6 };
      if (c.dash) pathAttrs["stroke-dasharray"] = c.dash;
      svg.appendChild(el("path", pathAttrs));
      pts.forEach(function (pt) {
        drawMarker(svg, c.shape, pt[0], pt[1], c.color);
      });
    });

    // Clickable hit columns for easy stage switching on chart
    STAGES.forEach(function (st, i) {
      var hit = el("rect", {
        x: padL + i * colW, y: padT, width: colW, height: plotH,
        fill: "transparent", class: "clickable"
      });
      hit.addEventListener("click", function () { selectStage(i); });
      svg.appendChild(hit);
    });
  }

  function renderExplain() {
    var box = document.getElementById("miExplain");
    if (!box) return;
    var st = STAGES[state.stage];
    box.innerHTML =
      '<span class="pt-badge">' + st.badge + '</span>' +
      '<h3>' + st.title + '</h3>' +
      '<ul>' +
        '<li><strong>Gross appearance:</strong> ' + st.gross + '</li>' +
        '<li><strong>Histology:</strong> ' + st.histology + '</li>' +
        '<li><strong>ECG evolution:</strong> ' + st.ecg + '</li>' +
        '<li><strong>Biomarkers:</strong> ' + st.biomarkers + '</li>' +
      '</ul>' +
      '<div class="pt-callout' + (st.id === 3 ? ' pt-callout--warn' : '') + '"><strong>Key complications:</strong> ' + st.complications + '</div>';
  }

  function selectStage(idx) {
    state.stage = idx;
    var btns = document.querySelectorAll("#miStageBar button");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", Number(b.getAttribute("data-stage")) === idx ? "true" : "false");
    });
    var scrub = document.getElementById("miScrub");
    if (scrub) scrub.value = String(idx);
    var lbl = document.getElementById("miScrubLabel");
    if (lbl) lbl.textContent = STAGES[idx].short;
    renderSvg();
    renderExplain();
  }

  function init() {
    var bar = document.getElementById("miStageBar");
    if (bar) {
      STAGES.forEach(function (st, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-stage", String(idx));
        b.setAttribute("aria-pressed", idx === state.stage ? "true" : "false");
        b.textContent = st.short;
        b.addEventListener("click", function () { selectStage(idx); });
        bar.appendChild(b);
      });
    }

    var scrub = document.getElementById("miScrub");
    if (scrub) {
      scrub.addEventListener("input", function () { selectStage(Number(scrub.value)); });
    }

    var cellsBtn = document.getElementById("miLayerCells");
    var bioBtn = document.getElementById("miLayerBio");
    if (cellsBtn) {
      cellsBtn.addEventListener("click", function () {
        state.showCells = !state.showCells;
        if (!state.showCells && !state.showBio) state.showBio = true;
        cellsBtn.setAttribute("aria-pressed", state.showCells ? "true" : "false");
        if (bioBtn) bioBtn.setAttribute("aria-pressed", state.showBio ? "true" : "false");
        renderSvg();
      });
    }
    if (bioBtn) {
      bioBtn.addEventListener("click", function () {
        state.showBio = !state.showBio;
        if (!state.showCells && !state.showBio) state.showCells = true;
        bioBtn.setAttribute("aria-pressed", state.showBio ? "true" : "false");
        if (cellsBtn) cellsBtn.setAttribute("aria-pressed", state.showCells ? "true" : "false");
        renderSvg();
      });
    }

    selectStage(0);

    /* Re-draw charts when the viewport crosses the 540 px phone breakpoint (e.g. rotation) */
    var rzTimer = null, rzCompact = window.innerWidth <= 540;
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        var nowCompact = window.innerWidth <= 540;
        if (nowCompact === rzCompact) return;
        rzCompact = nowCompact;
        renderSvg();
      }, 120);
    });

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          if (typeof q.stage === "number") selectStage(q.stage);
        }
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
