/* Interactive ABG and Acid-Base Simulator.
   Henderson-Hasselbalch live calculation, Davenport diagram, Anion Gap,
   Winter's formula, A-a gradient, mixed disorder detection, and 8-case Test yourself! */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var KPA_TO_MMHG = 7.5006;

  var PRESETS = [
    { id: "normal", label: "Normal", paco2: 5.3, hco3: 24, pao2: 12.5, fio2: 0.21, na: 140, cl: 104 },
    { id: "acute_resp_acid", label: "Acute resp. acidosis (opioid)", paco2: 8.6, hco3: 26, pao2: 7.4, fio2: 0.21, na: 140, cl: 103 },
    { id: "chron_resp_acid", label: "Chronic resp. acidosis (COPD)", paco2: 8.2, hco3: 33, pao2: 7.8, fio2: 0.24, na: 140, cl: 97 },
    { id: "resp_alk", label: "Resp. alkalosis (PE)", paco2: 3.4, hco3: 21, pao2: 8.2, fio2: 0.21, na: 140, cl: 108 },
    { id: "hagma", label: "High-AG met. acidosis (DKA)", paco2: 3.1, hco3: 10, pao2: 13.5, fio2: 0.21, na: 138, cl: 100 },
    { id: "nagma", label: "Normal-AG met. acidosis (diarrhoea)", paco2: 3.9, hco3: 15, pao2: 13.0, fio2: 0.21, na: 140, cl: 115 },
    { id: "met_alk", label: "Metabolic alkalosis (vomiting)", paco2: 6.4, hco3: 35, pao2: 11.0, fio2: 0.21, na: 137, cl: 91 }
  ];

  var QUIZ = [
    {
      vals: { paco2: 8.8, hco3: 26, pao2: 7.2, fio2: 0.21, na: 140, cl: 104 },
      prompt: "A 32-year-old found drowsy after an opioid overdose has pH 7.19, PaCO2 8.8 kPa, HCO3- 26 mmol/L, PaO2 7.2 kPa on room air. What is the primary acid-base disorder?",
      options: ["Acute respiratory acidosis with normal A-a gradient", "Chronic compensated respiratory acidosis", "High-AG metabolic acidosis", "Respiratory alkalosis"],
      answer: 0,
      explain: "Low pH with high PaCO2 and barely changed HCO3- (~26 mmol/L) indicates acute respiratory acidosis. PAO2 is ~8.9 kPa, so the A-a gradient (~1.7 kPa) is normal, confirming pure hypoventilation."
    },
    {
      vals: { paco2: 3.1, hco3: 10, pao2: 13.6, fio2: 0.21, na: 138, cl: 100 },
      prompt: "A 22-year-old with T1DM has pH 7.23, PaCO2 3.1 kPa (23 mmHg), HCO3- 10 mmol/L, Na+ 138, Cl- 100. What is the anion gap and compensation?",
      options: ["Normal AG (10), uncompensated", "High AG (28), appropriate respiratory compensation", "High AG (28), concurrent respiratory acidosis", "Normal AG (12), concurrent metabolic alkalosis"],
      answer: 1,
      explain: "AG = 138 minus (100 + 10) = 28 mmol/L (high). Winter's formula predicts PaCO2 = 1.5 x 10 + 8 = 23 mmHg (3.1 kPa), matching the patient's PaCO2."
    },
    {
      vals: { paco2: 8.2, hco3: 33, pao2: 7.8, fio2: 0.24, na: 140, cl: 97 },
      prompt: "A patient with severe COPD has pH 7.33, PaCO2 8.2 kPa, HCO3- 33 mmol/L, PaO2 7.8 kPa on 24% O2. Which best describes this gas?",
      options: ["Acute respiratory acidosis", "Chronic respiratory acidosis with metabolic compensation", "Primary metabolic alkalosis", "High-AG metabolic acidosis"],
      answer: 1,
      explain: "Markedly elevated HCO3- (33 mmol/L) bringing pH close to normal despite PaCO2 of 8.2 kPa is classic renal compensation for chronic CO2 retention."
    },
    {
      vals: { paco2: 3.4, hco3: 21, pao2: 8.0, fio2: 0.21, na: 140, cl: 108 },
      prompt: "A postoperative patient with sudden dyspnoea has pH 7.51, PaCO2 3.4 kPa, HCO3- 21 mmol/L, PaO2 8.0 kPa on room air. What does the A-a gradient show?",
      options: ["Normal A-a gradient (pure anxiety)", "Widened A-a gradient with acute respiratory alkalosis (suspect PE)", "Normal A-a gradient with respiratory acidosis", "Metabolic alkalosis"],
      answer: 1,
      explain: "PAO2 on room air with PaCO2 3.4 kPa is ~15.7 kPa, giving an A-a gradient of ~7.7 kPa (markedly raised). Hypoxaemia with a widened A-a gradient and respiratory alkalosis points to V/Q mismatch such as PE."
    },
    {
      vals: { paco2: 3.9, hco3: 15, pao2: 13.0, fio2: 0.21, na: 140, cl: 115 },
      prompt: "A patient with 5 days of profuse watery diarrhoea has pH 7.31, PaCO2 3.9 kPa, HCO3- 15 mmol/L, Na+ 140, Cl- 115. What is this pattern?",
      options: ["High-AG metabolic acidosis", "Normal-AG (hyperchloraemic) metabolic acidosis", "Chronic respiratory alkalosis", "Metabolic alkalosis"],
      answer: 1,
      explain: "AG = 140 minus (115 + 15) = 10 mmol/L (normal). Loss of bicarbonate-rich stool with renal chloride retention causes a normal-AG hyperchloraemic metabolic acidosis."
    },
    {
      vals: { paco2: 6.4, hco3: 35, pao2: 11.0, fio2: 0.21, na: 137, cl: 91 },
      prompt: "A patient with persistent vomiting from pyloric stenosis has pH 7.46, PaCO2 6.4 kPa, HCO3- 35 mmol/L, Cl- 91 mmol/L. What is the primary disorder?",
      options: ["Metabolic alkalosis with respiratory compensation", "Chronic respiratory acidosis", "Normal-AG metabolic acidosis", "Acute respiratory alkalosis"],
      answer: 0,
      explain: "High pH and high HCO3- (35 mmol/L) with hypochloraemia (Cl- 91) indicate metabolic alkalosis from gastric HCl loss, with mild hypoventilation (PaCO2 6.4 kPa) providing partial respiratory compensation."
    },
    {
      vals: { paco2: 5.4, hco3: 11, pao2: 10.5, fio2: 0.28, na: 139, cl: 100 },
      prompt: "A tiring patient in DKA has pH 7.03, PaCO2 5.4 kPa (41 mmHg), HCO3- 11 mmol/L, Na+ 139, Cl- 100. Why is the 'normal' PaCO2 alarming?",
      options: ["It confirms full compensation", "Winter's formula expects PaCO2 ~3.3 kPa, so 5.4 kPa reveals a concurrent respiratory acidosis (fatigue)", "It indicates metabolic alkalosis", "It means the sample is venous"],
      answer: 1,
      explain: "Winter's formula predicts PaCO2 = 1.5 x 11 + 8 = 24.5 mmHg (3.3 kPa). A PaCO2 of 5.4 kPa means the patient is failing to blow off CO2 and has a mixed metabolic and respiratory acidosis."
    },
    {
      vals: { paco2: 3.6, hco3: 16, pao2: 12.8, fio2: 0.21, na: 141, cl: 103 },
      prompt: "A patient after an aspirin overdose has pH 7.37, PaCO2 3.6 kPa (27 mmHg), HCO3- 16 mmol/L, Na+ 141, Cl- 103. Notice pH is within 7.35 to 7.45, yet AG is 22. What is happening?",
      options: ["Completely normal acid-base balance", "Mixed high-AG metabolic acidosis and primary respiratory alkalosis", "Pure chronic respiratory acidosis", "Pure metabolic alkalosis"],
      answer: 1,
      explain: "Salicylate toxicity classically causes BOTH a primary respiratory alkalosis (medullary stimulation) and a high-AG metabolic acidosis (uncoupled oxidative phosphorylation). A normal pH with abnormal PaCO2, HCO3- and high AG signals a mixed disorder."
    }
  ];

  var state = {
    presetId: "normal",
    paco2: 5.3,
    hco3: 24,
    pao2: 12.5,
    fio2: 0.21,
    na: 140,
    cl: 104
  };

  function calcPh(hco3, paco2Kpa) {
    var paco2Mmhg = paco2Kpa * KPA_TO_MMHG;
    return 6.1 + Math.log10(hco3 / (0.03 * paco2Mmhg));
  }

  function analyse() {
    var ph = calcPh(state.hco3, state.paco2);
    var paco2Mmhg = state.paco2 * KPA_TO_MMHG;
    var ag = state.na - (state.cl + state.hco3);
    var pAO2 = state.fio2 * (101.3 - 6.3) - (state.paco2 / 0.8);
    var aa = pAO2 - state.pao2;

    var primary = "Normal acid-base balance";
    var comp = "No compensation required.";
    var extra = [];

    var lowPh = ph < 7.35;
    var highPh = ph > 7.45;
    var highCo2 = state.paco2 > 6.0;
    var lowCo2 = state.paco2 < 4.7;
    var lowHco3 = state.hco3 < 22;
    var highHco3 = state.hco3 > 26;

    if (lowPh) {
      if (highCo2 && lowHco3) {
        primary = "Mixed respiratory and metabolic acidosis";
        comp = "Both PaCO2 is elevated and HCO3- is reduced, driving severe acidaemia.";
      } else if (highCo2) {
        var dCo2_10 = (paco2Mmhg - 40) / 10;
        var expAcute = 24 + 1.0 * dCo2_10;
        var expChron = 24 + 3.5 * dCo2_10;
        if (Math.abs(state.hco3 - expChron) < Math.abs(state.hco3 - expAcute) && state.hco3 >= 28) {
          primary = "Chronic respiratory acidosis (with metabolic compensation)";
          comp = "Expected chronic HCO3- is ~" + expChron.toFixed(1) + " mmol/L (actual " + state.hco3.toFixed(0) + " mmol/L).";
        } else {
          primary = "Acute respiratory acidosis";
          comp = "Expected acute HCO3- is ~" + expAcute.toFixed(1) + " mmol/L (actual " + state.hco3.toFixed(0) + " mmol/L).";
        }
      } else if (lowHco3) {
        primary = (ag > 12 ? "High anion gap" : "Normal anion gap") + " metabolic acidosis";
        var winterMmhg = 1.5 * state.hco3 + 8;
        var winterKpa = winterMmhg / KPA_TO_MMHG;
        if (paco2Mmhg > winterMmhg + 2.5) {
          comp = "Winter's formula expects PaCO2 ~" + winterKpa.toFixed(1) + " kPa (" + winterMmhg.toFixed(0) + " mmHg). Actual PaCO2 is higher: concurrent respiratory acidosis (check for fatigue).";
        } else if (paco2Mmhg < winterMmhg - 2.5) {
          comp = "Winter's formula expects PaCO2 ~" + winterKpa.toFixed(1) + " kPa (" + winterMmhg.toFixed(0) + " mmHg). Actual PaCO2 is lower: concurrent respiratory alkalosis.";
        } else {
          comp = "Appropriate respiratory compensation (Winter's formula expects ~" + winterKpa.toFixed(1) + " kPa / " + winterMmhg.toFixed(0) + " mmHg).";
        }
      } else {
        primary = "Acidaemia (borderline PaCO2 and HCO3-)";
        comp = "pH is below 7.35 with PaCO2 and HCO3- at the edges of their normal ranges; consider a mild mixed acidosis.";
      }
    } else if (highPh) {
      if (lowCo2 && highHco3) {
        primary = "Mixed respiratory and metabolic alkalosis";
        comp = "Both low PaCO2 and high HCO3- are contributing to alkalaemia.";
      } else if (lowCo2) {
        primary = "Respiratory alkalosis";
        var dLow = (40 - paco2Mmhg) / 10;
        comp = "Expected HCO3- is ~" + (24 - 2 * dLow).toFixed(1) + " mmol/L (acute) or ~" + (24 - 4.5 * dLow).toFixed(1) + " mmol/L (chronic).";
      } else if (highHco3) {
        primary = "Metabolic alkalosis";
        var expCo2Mmhg = 40 + 0.7 * (state.hco3 - 24);
        var expCo2Kpa = expCo2Mmhg / KPA_TO_MMHG;
        comp = "Expected compensatory PaCO2 is ~" + expCo2Kpa.toFixed(1) + " kPa (" + expCo2Mmhg.toFixed(0) + " mmHg).";
      } else {
        primary = "Alkalaemia (borderline PaCO2 and HCO3-)";
        comp = "pH is above 7.45 with PaCO2 and HCO3- at the edges of their normal ranges; consider a mild mixed alkalosis.";
      }
    } else {
      // pH 7.35 - 7.45
      if (ag > 14 || (lowCo2 && lowHco3) || (highCo2 && highHco3)) {
        primary = "Normal pH with abnormal PaCO2 / HCO3- (compensated or mixed disorder)";
        comp = "A normal pH does not rule out a significant acid-base disturbance when PaCO2, HCO3- or the anion gap are abnormal.";
      }
    }

    if (ag > 12) extra.push("Anion gap is raised (" + ag.toFixed(0) + " mmol/L; normal 8 to 12). Consider GOLDMARK causes (lactate, ketones, uraemia, toxins).");
    else extra.push("Anion gap is within normal range (" + ag.toFixed(0) + " mmol/L). Remember to correct for hypoalbuminaemia if albumin is low.");

    if (state.pao2 < 8.0) {
      extra.push("Hypoxaemia (PaO2 " + state.pao2.toFixed(1) + " kPa; <8.0 kPa defines respiratory failure). " + (state.paco2 > 6.0 ? "Type 2 (hypercapnic) respiratory failure." : "Type 1 (normocapnic/hypocapnic) respiratory failure."));
    } else {
      extra.push("PaO2 is " + state.pao2.toFixed(1) + " kPa on FiO2 " + Math.round(state.fio2 * 100) + "%.");
    }

    if (aa > 2.5) extra.push("A-a gradient is widened (" + aa.toFixed(1) + " kPa), suggesting V/Q mismatch, shunt or diffusion impairment.");
    else extra.push("A-a gradient is normal (" + Math.max(0, aa).toFixed(1) + " kPa).");

    return { ph: ph, paco2Mmhg: paco2Mmhg, ag: ag, pAO2: pAO2, aa: aa, primary: primary, comp: comp, extra: extra };
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderSvg(res) {
    var svg = document.getElementById("abgSvg");
    if (!svg) return;
    svg.innerHTML = "";

    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 640, H = compact ? 270 : 320;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 48 : 56, padR = compact ? 14 : 24, padT = 26, padB = 46;
    var fs = compact ? 14 : 12, fsSm = compact ? 13.5 : 11;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var minPh = 7.0, maxPh = 7.7;
    var minHco3 = 6, maxHco3 = 44;
    function xOf(ph) { return padL + ((Math.max(minPh, Math.min(maxPh, ph)) - minPh) / (maxPh - minPh)) * plotW; }
    function yOf(h) { return padT + plotH - ((Math.max(minHco3, Math.min(maxHco3, h)) - minHco3) / (maxHco3 - minHco3)) * plotH; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    // Grid
    (compact ? [7.0, 7.2, 7.4, 7.6] : [7.0, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7]).forEach(function (ph) {
      var x = xOf(ph);
      svg.appendChild(el("line", { x1: x, y1: padT, x2: x, y2: H - padB, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: x, y: H - padB + 19, "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs }, ph.toFixed(1)));
    });
    [10, 18, 24, 32, 40].forEach(function (h) {
      var y = yOf(h);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: padL - 7, y: y + 4.5, "text-anchor": "end", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs }, String(h)));
    });

    // Normal target box (pH 7.35-7.45, HCO3 22-26)
    var nx1 = xOf(7.35), nx2 = xOf(7.45), ny1 = yOf(26), ny2 = yOf(22);
    svg.appendChild(el("rect", {
      x: nx1, y: ny1, width: nx2 - nx1, height: ny2 - ny1,
      fill: "var(--primary)", opacity: 0.14, stroke: "var(--primary)", "stroke-width": 1.6
    }));
    svg.appendChild(el("text", {
      x: (nx1 + nx2) / 2, y: ny2 + 13, "text-anchor": "middle",
      fill: "var(--primary)", "font-family": "var(--font-sans)", "font-size": fsSm, "font-weight": 700
    }, "Normal"));

    // PaCO2 isobars (3.0, 5.3, 8.0 kPa)
    var isoLabels = [];
    [
      { kpa: 3.0, lbl: "PaCO2 3.0 kPa" },
      { kpa: 5.3, lbl: "5.3 kPa (normal)" },
      { kpa: 8.0, lbl: "8.0 kPa" }
    ].forEach(function (iso) {
      var pts = [];
      for (var ph = minPh; ph <= maxPh; ph += 0.02) {
        var h = 0.03 * (iso.kpa * KPA_TO_MMHG) * Math.pow(10, ph - 6.1);
        if (h >= minHco3 && h <= maxHco3) pts.push(xOf(ph).toFixed(1) + "," + yOf(h).toFixed(1));
      }
      if (pts.length > 1) {
        svg.appendChild(el("polyline", {
          points: pts.join(" "), fill: "none", stroke: "var(--series-e)",
          "stroke-width": iso.kpa === 5.3 ? 2 : 1.4, "stroke-dasharray": iso.kpa === 5.3 ? "" : "6 4"
        }));
        var last = pts[pts.length - 1].split(",");
        var ly = Math.max(padT + 14, Number(last[1]) - 4);
        if (compact && iso.kpa === 5.3) ly = padT + 38;
        isoLabels.push({ x: Math.min(W - padR - 4, Number(last[0]) - 4), y: ly, lbl: iso.lbl });
      }
    });
    // Isobar labels drawn after all curves, each on a solid pill so no curve crosses the text (S-214)
    isoLabels.forEach(function (L) {
      var lw = L.lbl.length * fsSm * 0.56 + 8, lh = fsSm + 5;
      svg.appendChild(el("rect", {
        x: L.x - lw + 3, y: L.y - fsSm, width: lw, height: lh, rx: 4,
        fill: "var(--chart-bg)", stroke: "var(--border)", "stroke-width": 1
      }));
      svg.appendChild(el("text", {
        x: L.x, y: L.y,
        "text-anchor": "end", fill: "var(--muted)", "font-family": "var(--font-sans)", "font-size": fsSm
      }, L.lbl));
    });

    // Axes
    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("text", {
      x: 16, y: padT + plotH / 2, transform: "rotate(-90 16 " + (padT + plotH / 2) + ")",
      "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "HCO3- (mmol/L)"));
    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 6, "text-anchor": "middle",
      fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, compact ? "Arterial pH" : "Arterial pH (Davenport diagram)"));

    // Patient point (diamond)
    var px = xOf(res.ph), py = yOf(state.hco3);
    var dpts = px + "," + (py - 9) + " " + (px + 9) + "," + py + " " + px + "," + (py + 9) + " " + (px - 9) + "," + py;
    svg.appendChild(el("polygon", { points: dpts, fill: "var(--series-c)", stroke: "var(--surface)", "stroke-width": 2.2 }));
    var phLbl = "pH " + res.ph.toFixed(2);
    var lx = Math.min(W - padR - 48, Math.max(padL + 48, px)), ly = Math.max(padT + 18, py - 14);
    if (compact) {
      // Keep the patient pH label clear of the fixed "5.3 kPa (normal)" isobar label (compact: y = padT + 38, right-aligned)
      // and of the "Normal" label under the normal box.
      var isoY = padT + 38;
      if (Math.abs(ly - isoY) < fs + 4 && lx + fs * 3.6 > W - padR - 4 - fs * 7.6) ly = isoY + fs + 8;
      var ncx = (nx1 + nx2) / 2, nY = ny2 + 13;
      if (Math.abs(ly - nY) < fs + 4 && Math.abs(lx - ncx) < fs * 5.2) {
        ly = (py - 14 >= nY) ? nY + fs + 8 : nY - fs - 6;
        if (ly < padT + fs) ly = nY + fs + 8;
      }
    }
    var pillW = phLbl.length * fs * 0.58 + 10, pillH = fs + 6;
    svg.appendChild(el("rect", {
      x: lx - pillW / 2, y: ly - fs + 1, width: pillW, height: pillH, rx: 4,
      fill: "var(--chart-bg)", stroke: "var(--border)", "stroke-width": 1
    }));
    var phText = el("text", {
      x: lx, y: ly, "text-anchor": "middle",
      fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
    }, phLbl);
    svg.appendChild(phText);
    {
      /* Keep the patient pH pill clear of the PaCO2 isobar label pills (e.g. high HCO3- with low PaCO2 puts it on "5.3 kPa (normal)"; on phones, low PaCO2 puts it on "PaCO2 3.0 kPa", S-342) */
      var pill = phText.previousSibling;
      var pb = pill.getBBox();
      var hit = isoLabels.some(function (L) {
        var w = L.lbl.length * fsSm * 0.56 + 8, h = fsSm + 5;
        var ix = Math.min(pb.x + pb.width, L.x + 3) - Math.max(pb.x, L.x - w + 3);
        var iy = Math.min(pb.y + pb.height, L.y - fsSm + h) - Math.max(pb.y, L.y - fsSm);
        return ix > 1 && iy > 1;
      });
      if (hit) {
        var dy = (py + 16 + fs) - ly;
        if (ly + dy > H - padB - 4) dy = (py - 18) - ly;
        [pill, phText].forEach(function (n) {
          n.setAttribute("y", Number(n.getAttribute("y")) + dy);
        });
      }
    }
  }

  function renderAll() {
    var res = analyse();
    renderSvg(res);

    var rBox = document.getElementById("abgReadout");
    if (rBox) {
      rBox.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">pH</span><span class="pt-stat-val">' + res.ph.toFixed(2) + '</span><span class="pt-stat-sub">7.35 to 7.45</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">PaCO2</span><span class="pt-stat-val">' + state.paco2.toFixed(1) + ' kPa</span><span class="pt-stat-sub">' + Math.round(res.paco2Mmhg) + ' mmHg</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">HCO3-</span><span class="pt-stat-val">' + state.hco3.toFixed(0) + '</span><span class="pt-stat-sub">mmol/L</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Anion gap</span><span class="pt-stat-val">' + res.ag.toFixed(0) + '</span><span class="pt-stat-sub">8 to 12</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">A-a gradient</span><span class="pt-stat-val">' + Math.max(0, res.aa).toFixed(1) + ' kPa</span><span class="pt-stat-sub">PAO2 ' + res.pAO2.toFixed(1) + '</span></div>';
    }

    var eBox = document.getElementById("abgExplain");
    if (eBox) {
      eBox.innerHTML =
        '<span class="pt-badge">Live interpretation</span>' +
        '<h3>' + res.primary + '</h3>' +
        '<p><strong>Compensation:</strong> ' + res.comp + '</p>' +
        '<ul>' + res.extra.map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ul>';
    }
  }

  var SLIDERS = [
    { key: "paco2", label: "PaCO2", min: 2.0, max: 11.5, step: 0.1, fmt: function (v) { return v.toFixed(1) + " kPa (" + Math.round(v * KPA_TO_MMHG) + " mmHg)"; } },
    { key: "hco3",  label: "HCO3-", min: 8, max: 42, step: 1, fmt: function (v) { return v.toFixed(0) + " mmol/L"; } },
    { key: "pao2",  label: "PaO2",  min: 4.5, max: 50.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " kPa (" + Math.round(v * KPA_TO_MMHG) + " mmHg)"; } },
    { key: "fio2",  label: "FiO2",  min: 0.21, max: 1.0, step: 0.01, fmt: function (v) { return Math.round(v * 100) + "% (" + v.toFixed(2) + ")"; } },
    { key: "na",    label: "Na+",   min: 122, max: 158, step: 1, fmt: function (v) { return v.toFixed(0) + " mmol/L"; } },
    { key: "cl",    label: "Cl-",   min: 80, max: 125, step: 1, fmt: function (v) { return v.toFixed(0) + " mmol/L"; } }
  ];

  function syncSliders() {
    SLIDERS.forEach(function (s) {
      var inp = document.getElementById("sl_" + s.key);
      var val = document.getElementById("vl_" + s.key);
      if (inp) inp.value = String(state[s.key]);
      if (val) val.textContent = s.fmt(state[s.key]);
    });
  }

  function applyValues(vals, presetId) {
    state.presetId = presetId || "";
    ["paco2", "hco3", "pao2", "fio2", "na", "cl"].forEach(function (k) {
      if (vals[k] !== undefined) state[k] = vals[k];
    });
    document.querySelectorAll("#abgPresets button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === state.presetId ? "true" : "false");
    });
    syncSliders();
    renderAll();
  }

  function init() {
    var pWrap = document.getElementById("abgPresets");
    if (pWrap) {
      PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.presetId ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { applyValues(p, p.id); });
        pWrap.appendChild(b);
      });
    }

    var sWrap = document.getElementById("abgSliders");
    if (sWrap) {
      SLIDERS.forEach(function (s) {
        var row = document.createElement("div");
        row.className = "pt-slider-row";
        row.innerHTML =
          '<div class="pt-slider-head"><label class="pt-slider-label" for="sl_' + s.key + '">' + s.label + '</label><span class="pt-slider-val" id="vl_' + s.key + '"></span></div>' +
          '<input type="range" id="sl_' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + state[s.key] + '">';
        sWrap.appendChild(row);
        var inp = row.querySelector("input");
        inp.addEventListener("input", function () {
          state.presetId = "";
          state[s.key] = Number(inp.value);
          document.querySelectorAll("#abgPresets button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          syncSliders();
          renderAll();
        });
      });
    }

    syncSliders();
    renderAll();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          if (q.vals) applyValues(q.vals, "");
        }
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
