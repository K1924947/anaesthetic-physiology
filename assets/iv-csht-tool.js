/* IV Kinetics and Context-Sensitive Half-Time simulator (App v2) */
(function () {
  "use strict";

  /* Anchored to classic Hughes et al. (1992) & Peck & Harris CSHT curves:
     points: [minutes_infusion, csht_minutes] */
  var DRUGS = [
    {
      id: "remi", name: "Remifentanil", short: "Remi", defaultOn: true,
      color: "#1d4ed8", darkColor: "#60a5fa", dash: "", shape: "circle",
      tHalfBeta: "10 to 20 min", tPeak: "1.1 to 1.5 min", ke0: 0.59,
      pts: [[0, 3.2], [15, 3.3], [60, 3.5], [120, 3.6], [240, 3.7], [360, 3.8], [480, 3.9]],
      note: "Context-insensitive (~3 to 4 min) due to rapid hydrolysis by non-specific blood and tissue esterases."
    },
    {
      id: "prop", name: "Propofol", short: "Propofol", defaultOn: true,
      color: "#c2410c", darkColor: "#fb923c", dash: "8 4", shape: "square",
      tHalfBeta: "4 to 7 h", tPeak: "1.6 min", ke0: 0.46,
      pts: [[0, 6], [15, 9], [60, 15], [120, 20], [240, 28], [360, 34], [480, 40]],
      note: "Remains short (~10 to 40 min over 8 h) despite a long terminal t1/2 because clearance is high and redistribution continues."
    },
    {
      id: "sufe", name: "Sufentanil", short: "Sufent", defaultOn: false,
      color: "#64748b", darkColor: "#94a3b8", dash: "12 4", shape: "ring",
      tHalfBeta: "2.5 to 4 h", tPeak: "5.6 min", ke0: 0.11,
      pts: [[0, 10], [15, 14], [60, 21], [120, 27], [240, 38], [360, 48], [480, 58]],
      note: "Rises slowly to ~58 min at 8 h; much shorter CSHT than fentanyl for long infusions."
    },
    {
      id: "alfe", name: "Alfentanil", short: "Alfent", defaultOn: true,
      color: "#0f172a", darkColor: "#f1f5f9", dash: "2.5 3.5", shape: "triangle",
      tHalfBeta: "1.5 to 2 h", tPeak: "1.4 min", ke0: 0.77,
      pts: [[0, 8], [15, 18], [60, 45], [120, 53], [240, 57], [360, 58], [480, 59]],
      note: "Small volume of distribution causes fast onset (high ke0) and an early plateau around 55 to 60 min."
    },
    {
      id: "mida", name: "Midazolam", short: "Midaz", defaultOn: false,
      color: "#0f766e", darkColor: "#2dd4bf", dash: "5 3", shape: "hsquare",
      tHalfBeta: "2 to 4 h", tPeak: "2.8 min", ke0: 0.14,
      pts: [[0, 14], [15, 22], [60, 38], [120, 50], [240, 62], [360, 68], [480, 74]],
      note: "CSHT climbs to ~70 min over 8 h; active metabolite (1-hydroxymidazolam) can accumulate in renal impairment."
    },
    {
      id: "thio", name: "Thiopental", short: "Thio", defaultOn: true,
      color: "#a21caf", darkColor: "#e879f9", dash: "14 4", shape: "diamond",
      tHalfBeta: "11 h", tPeak: "1.2 min", ke0: 0.58,
      pts: [[0, 6], [15, 14], [60, 34], [120, 68], [240, 128], [360, 172], [480, 210]],
      note: "Steep rise as fat saturates; high cumulative doses saturate hepatic enzymes (zero-order kinetics), making it unsuitable for TIVA."
    },
    {
      id: "fent", name: "Fentanyl", short: "Fentanyl", defaultOn: true,
      color: "#92400e", darkColor: "#d6a35c", dash: "10 3 2 3", shape: "htriangle",
      tHalfBeta: "3 to 4 h", tPeak: "3.6 min", ke0: 0.15,
      pts: [[0, 10], [15, 18], [60, 26], [120, 58], [240, 155], [360, 225], [480, 275]],
      note: "Steepest climb: after 2 to 3 h, V3 saturates and returns drug to V1, driving CSHT toward 250 to 275 min at 8 h."
    }
  ];

  var COMP_DRUGS = [
    { id: "prop", name: "Propofol",     ke0: 0.46, tPeak: 1.6, csht2h: 20, k10: 0.12, k12: 0.11, k13: 0.04, summary: "Fast ke0 (~1.6 min peak) and high metabolic clearance keep recovery crisp even after multi-hour TCI." },
    { id: "remi", name: "Remifentanil", ke0: 0.59, tPeak: 1.3, csht2h: 3.6, k10: 0.38, k12: 0.16, k13: 0.02, summary: "Rapid esterase clearance (very high k10) dominates over redistribution, so Ce tracks Cp closely and drops within minutes." },
    { id: "fent", name: "Fentanyl",     ke0: 0.15, tPeak: 3.6, csht2h: 58, k10: 0.04, k12: 0.14, k13: 0.07, summary: "Lower ke0 causes noticeable hysteresis (~3.6 min to peak effect), and a large lipophilic V3 releases drug back into V1 after long infusions." },
    { id: "thio", name: "Thiopental",   ke0: 0.58, tPeak: 1.2, csht2h: 68, k10: 0.02, k12: 0.18, k13: 0.06, summary: "Single bolus wakes rapidly by V1 -> V2 redistribution, but low k10 and enzyme saturation cause prolonged offset after infusions." }
  ];

  var QUIZ = [
    {
      prompt: "What does the 'context' in Context-Sensitive Half-Time (CSHT) refer to?",
      options: [
        "The patient's age and renal function",
        "The duration of a continuous infusion maintaining a steady plasma concentration",
        "Whether volatile agents are co-administered",
        "The dose of the initial induction bolus"
      ],
      answer: 1,
      explain: "Context-sensitive half-time is the time for plasma concentration to fall by 50% after stopping a steady infusion, where the context is the duration of that infusion."
    },
    {
      prompt: "Why does remifentanil have a flat CSHT of approximately 3 to 4 minutes even after an 8-hour infusion?",
      options: [
        "It is excreted unchanged in urine within 3 minutes",
        "It is rapidly hydrolysed by non-specific blood and tissue esterases",
        "It does not cross the blood-brain barrier",
        "It is metabolised exclusively by plasma cholinesterase"
      ],
      answer: 1,
      explain: "Remifentanil contains an ester bond hydrolysed by abundant non-specific blood and tissue esterases, making its clearance very high and independent of infusion duration (and unaffected by suxamethonium apnoea)."
    },
    {
      prompt: "After a 6-hour infusion, which opioid has the LONGEST context-sensitive half-time?",
      options: [
        "Remifentanil",
        "Sufentanil",
        "Alfentanil",
        "Fentanyl"
      ],
      answer: 3,
      explain: "Fentanyl's CSHT rises steeply after 2 hours as its large lipophilic peripheral compartment (V3) saturates and returns drug into V1, exceeding 200 minutes by 6 hours."
    },
    {
      prompt: "A patient wakes up 8 minutes after a single induction bolus of thiopental, despite thiopental's terminal elimination half-life of ~11 hours. Why?",
      options: [
        "Hepatic metabolism destroys 90% of the bolus within 5 minutes",
        "Redistribution from the central compartment (V1) into fast peripheral tissues (V2, mainly skeletal muscle) rapidly lowers plasma and brain concentration",
        "Thiopental is cleared by pulmonary exhalation",
        "Thiopental is inactivated by red cell esterases"
      ],
      answer: 1,
      explain: "After a single bolus, clinical recovery is driven by rapid redistribution out of V1 (and brain) into V2 and V3, long before metabolic elimination removes the drug from the body."
    },
    {
      prompt: "What does a HIGHER effect-site equilibration rate constant (ke0) indicate?",
      options: [
        "Slower equilibration between plasma and brain, with a longer time to peak effect",
        "Faster equilibration between plasma (Cp) and effect site (Ce), with less hysteresis",
        "Greater lipid storage in adipose tissue (V3)",
        "Higher risk of zero-order hepatic saturation"
      ],
      answer: 1,
      explain: "ke0 is the first-order rate constant for transfer between plasma and the effect site. A higher ke0 (shorter t1/2 ke0) means Ce catches up to Cp faster, shortening time to peak effect."
    },
    {
      prompt: "Which statement correctly compares the Marsh and Schnider TCI models for propofol?",
      options: [
        "Marsh scales V1 by age and lean body mass; Schnider uses only total body weight",
        "Marsh uses total body weight with a larger V1; Schnider incorporates age, height, weight and sex with a smaller fixed V1",
        "Both models use identical V1 volumes and only differ in ke0",
        "Schnider is used for remifentanil while Marsh is used for propofol"
      ],
      answer: 1,
      explain: "Marsh uses total body weight (age is not in its equations) and has a larger V1 (~16 L for 70 kg). Schnider incorporates age, height, weight and sex (LBM) with a smaller fixed V1 (~4.27 L), making it well suited to effect-site targeting."
    },
    {
      prompt: "Why is thiopental avoided for prolonged maintenance infusions?",
      options: [
        "Its ester bond degrades in saline bags",
        "Prolonged infusions saturate hepatic enzymes, shifting elimination to zero-order kinetics with markedly prolonged recovery",
        "It has a flat CSHT of 3 minutes that causes intraoperative awareness",
        "It causes malignant hyperthermia"
      ],
      answer: 1,
      explain: "At high cumulative doses, thiopental saturates hepatic metabolising enzymes and transitions from first-order to zero-order kinetics, causing slow, unpredictable emergence."
    }
  ];

  var state = {
    activeDrugs: {},
    duration: 120,
    compMode: "tci", /* "bolus" or "tci" */
    compDrug: "prop"
  };
  DRUGS.forEach(function (d) { state.activeDrugs[d.id] = d.defaultOn; });

  function isDark() {
    var s = document.documentElement.getAttribute("data-scheme");
    if (s === "dark") return true;
    if (s === "light") return false;
    var t = document.documentElement.getAttribute("data-theme");
    if (t === "dark") return true;
    if (t === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function drugCol(d) { return isDark() ? d.darkColor : d.color; }

  function cshtAt(drug, mins) {
    var pts = drug.pts;
    if (mins <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (mins <= pts[i][0]) {
        var x0 = pts[i - 1][0], y0 = pts[i - 1][1];
        var x1 = pts[i][0], y1 = pts[i][1];
        return y0 + ((mins - x0) / (x1 - x0)) * (y1 - y0);
      }
    }
    return pts[pts.length - 1][1];
  }

  function drawMarker(ns, shape, cx, cy, col) {
    var el;
    if (shape === "circle") {
      el = document.createElementNS(ns, "circle");
      el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", "4");
      el.setAttribute("fill", col);
    } else if (shape === "square") {
      el = document.createElementNS(ns, "rect");
      el.setAttribute("x", cx - 3.5); el.setAttribute("y", cy - 3.5);
      el.setAttribute("width", "7"); el.setAttribute("height", "7");
      el.setAttribute("fill", col);
    } else if (shape === "diamond") {
      el = document.createElementNS(ns, "polygon");
      el.setAttribute("points", cx + "," + (cy - 4.5) + " " + (cx + 4.5) + "," + cy + " " + cx + "," + (cy + 4.5) + " " + (cx - 4.5) + "," + cy);
      el.setAttribute("fill", col);
    } else if (shape === "triangle") {
      el = document.createElementNS(ns, "polygon");
      el.setAttribute("points", cx + "," + (cy - 4.5) + " " + (cx + 4.5) + "," + (cy + 3.5) + " " + (cx - 4.5) + "," + (cy + 3.5));
      el.setAttribute("fill", col);
    } else if (shape === "hsquare") {
      el = document.createElementNS(ns, "rect");
      el.setAttribute("x", cx - 3.5); el.setAttribute("y", cy - 3.5);
      el.setAttribute("width", "7"); el.setAttribute("height", "7");
      el.setAttribute("fill", isDark() ? "#111827" : "#ffffff");
      el.setAttribute("stroke", col); el.setAttribute("stroke-width", "2");
    } else if (shape === "htriangle") {
      el = document.createElementNS(ns, "polygon");
      el.setAttribute("points", cx + "," + (cy - 4.5) + " " + (cx + 4.5) + "," + (cy + 3.5) + " " + (cx - 4.5) + "," + (cy + 3.5));
      el.setAttribute("fill", isDark() ? "#111827" : "#ffffff");
      el.setAttribute("stroke", col); el.setAttribute("stroke-width", "2");
      el.setAttribute("stroke-linejoin", "round");
    } else {
      el = document.createElementNS(ns, "circle");
      el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", "4");
      el.setAttribute("fill", isDark() ? "#111827" : "#ffffff");
      el.setAttribute("stroke", col); el.setAttribute("stroke-width", "2.2");
    }
    return el;
  }

  function legendSwatchHtml(col, dash, shape) {
    var mk = "";
    if (shape === "circle") mk = '<circle cx="14" cy="7" r="3.5" fill="' + col + '"/>';
    else if (shape === "square") mk = '<rect x="10.5" y="3.5" width="7" height="7" fill="' + col + '"/>';
    else if (shape === "diamond") mk = '<polygon points="14,2.5 18.5,7 14,11.5 9.5,7" fill="' + col + '"/>';
    else if (shape === "triangle") mk = '<polygon points="14,2.5 18.5,11 9.5,11" fill="' + col + '"/>';
    else if (shape === "hsquare") mk = '<rect x="10.5" y="3.5" width="7" height="7" fill="var(--chart-bg)" stroke="' + col + '" stroke-width="2"/>';
    else if (shape === "htriangle") mk = '<polygon points="14,2.5 18.5,11 9.5,11" fill="var(--chart-bg)" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>';
    else mk = '<circle cx="14" cy="7" r="3.5" fill="var(--chart-bg)" stroke="' + col + '" stroke-width="2"/>';
    return '<svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true" style="width:28px;min-width:28px;height:14px;flex:none;vertical-align:middle;"><line x1="1" y1="7" x2="27" y2="7" stroke="' + col + '" stroke-width="2.4"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' + mk + '</svg>';
  }

  function renderCshtSvg() {
    var svg = document.getElementById("cshtSvg");
    if (!svg) return;
    var ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";

    var compact = window.innerWidth <= 540;
    var W = compact ? 340 : 680, H = compact ? 260 : 340;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 44 : 56, padR = compact ? 14 : 116, padT = compact ? 26 : 24, padB = compact ? 44 : 46;
    var fsTick = compact ? "13.5" : "11";
    var fsTitle = compact ? "13.5" : "12";
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var dark = isDark();
    var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
    var axisCol = dark ? "#94a3b8" : "#475569";
    var textCol = dark ? "#e2e8f0" : "#1e293b";

    function xOf(m) { return padL + (m / 480) * plotW; }
    function yOf(v) { return padT + (1 - Math.min(300, v) / 300) * plotH; }

    (compact ? [0, 100, 200, 300] : [0, 50, 100, 150, 200, 250, 300]).forEach(function (v) {
      var y = yOf(v);
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", padL); line.setAttribute("x2", padL + plotW);
      line.setAttribute("y1", y); line.setAttribute("y2", y);
      line.setAttribute("stroke", v === 0 ? axisCol : gridCol);
      line.setAttribute("stroke-width", v === 0 ? "1.5" : "1");
      svg.appendChild(line);

      var lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", padL - 6); lbl.setAttribute("y", y + 4.5);
      lbl.setAttribute("text-anchor", "end"); lbl.setAttribute("font-size", fsTick);
      lbl.setAttribute("fill", axisCol);
      lbl.textContent = v + "";
      svg.appendChild(lbl);
    });

    (compact ? [0, 120, 240, 360, 480] : [0, 60, 120, 180, 240, 300, 360, 420, 480]).forEach(function (m) {
      var x = xOf(m);
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", x); line.setAttribute("x2", x);
      line.setAttribute("y1", padT); line.setAttribute("y2", padT + plotH);
      line.setAttribute("stroke", m === 0 ? axisCol : gridCol);
      line.setAttribute("stroke-width", m === 0 ? "1.5" : "1");
      svg.appendChild(line);

      var lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", m === 0 ? x + 4 : x); lbl.setAttribute("y", padT + plotH + (compact ? 19 : 18));
      lbl.setAttribute("text-anchor", m === 0 ? "start" : "middle"); lbl.setAttribute("font-size", fsTick);
      lbl.setAttribute("fill", axisCol);
      lbl.textContent = (m / 60) + " h";
      svg.appendChild(lbl);
    });

    var xTitle = document.createElementNS(ns, "text");
    xTitle.setAttribute("x", padL + plotW / 2); xTitle.setAttribute("y", H - 6);
    xTitle.setAttribute("text-anchor", "middle"); xTitle.setAttribute("font-size", fsTitle);
    xTitle.setAttribute("font-weight", "600"); xTitle.setAttribute("fill", textCol);
    xTitle.textContent = "Infusion duration (hours)";
    svg.appendChild(xTitle);

    var yTitle = document.createElementNS(ns, "text");
    yTitle.setAttribute("x", compact ? 13 : 16); yTitle.setAttribute("y", padT + plotH / 2);
    yTitle.setAttribute("text-anchor", "middle"); yTitle.setAttribute("font-size", fsTitle);
    yTitle.setAttribute("font-weight", "600"); yTitle.setAttribute("fill", textCol);
    yTitle.setAttribute("transform", "rotate(-90 " + (compact ? 13 : 16) + " " + (padT + plotH / 2) + ")");
    yTitle.textContent = "CSHT (min)";
    svg.appendChild(yTitle);

    /* Scrubber vertical line */
    var sx = xOf(state.duration);
    var scrubLine = document.createElementNS(ns, "line");
    scrubLine.setAttribute("x1", sx); scrubLine.setAttribute("x2", sx);
    scrubLine.setAttribute("y1", padT); scrubLine.setAttribute("y2", padT + plotH);
    scrubLine.setAttribute("stroke", dark ? "#fb923c" : "#c2410c");
    scrubLine.setAttribute("stroke-width", "1.6");
    scrubLine.setAttribute("stroke-dasharray", "4 3");
    svg.appendChild(scrubLine);

    var scrubTag = document.createElementNS(ns, "text");
    scrubTag.setAttribute("x", Math.min(padL + plotW - (compact ? 58 : 40), Math.max(padL + (compact ? 58 : 36), sx)));
    scrubTag.setAttribute("y", padT - 7);
    scrubTag.setAttribute("text-anchor", "middle");
    scrubTag.setAttribute("font-size", fsTick); scrubTag.setAttribute("font-weight", "700");
    scrubTag.setAttribute("fill", dark ? "#fb923c" : "#c2410c");
    scrubTag.textContent = state.duration + " min (" + (state.duration / 60).toFixed(1) + " h)";
    svg.appendChild(scrubTag);

    var endLabels = [];
    DRUGS.forEach(function (d) {
      if (!state.activeDrugs[d.id]) return;
      var col = drugCol(d);
      var pts = [];
      for (var m = 0; m <= 480; m += 15) {
        pts.push(xOf(m).toFixed(1) + "," + yOf(cshtAt(d, m)).toFixed(1));
      }
      var poly = document.createElementNS(ns, "polyline");
      poly.setAttribute("fill", "none");
      poly.setAttribute("stroke", col);
      poly.setAttribute("stroke-width", "2.6");
      poly.setAttribute("stroke-linecap", "round");
      poly.setAttribute("stroke-linejoin", "round");
      if (d.dash) poly.setAttribute("stroke-dasharray", d.dash);
      poly.setAttribute("points", pts.join(" "));
      svg.appendChild(poly);

      var valNow = cshtAt(d, state.duration);
      [180, 360, 480].forEach(function (tm) {
        svg.appendChild(drawMarker(ns, d.shape, xOf(tm), yOf(cshtAt(d, tm)), col));
      });
      svg.appendChild(drawMarker(ns, d.shape, sx, yOf(valNow), col));

      var valEnd = cshtAt(d, 480);
      endLabels.push({
        drug: d, col: col, yRaw: yOf(valEnd), y: yOf(valEnd), valNow: valNow
      });
    });

    /* De-overlap right-edge labels on desktop (phones use HTML legend below) */
    if (!compact) {
      var minGap = 19;
      endLabels.sort(function (a, b) { return a.yRaw - b.yRaw; });
      for (var i = 1; i < endLabels.length; i++) {
        if (endLabels[i].y - endLabels[i - 1].y < minGap) {
          endLabels[i].y = endLabels[i - 1].y + minGap;
        }
      }
      var maxY = padT + plotH - 4;
      for (var j = endLabels.length - 1; j >= 0; j--) {
        if (endLabels[j].y > maxY) {
          endLabels[j].y = maxY;
          maxY -= minGap;
        }
      }

      endLabels.forEach(function (it) {
        var tEl = document.createElementNS(ns, "text");
        tEl.setAttribute("x", padL + plotW + 8);
        tEl.setAttribute("y", it.y + 4);
        tEl.setAttribute("font-size", "11.5");
        tEl.setAttribute("font-weight", "700");
        tEl.setAttribute("fill", it.col);
        tEl.textContent = it.drug.short + " (" + Math.round(it.valNow) + "m)";
        svg.appendChild(tEl);
      });
    }

    var leg = document.getElementById("cshtLegend");
    if (leg) {
      leg.innerHTML = "";
      DRUGS.forEach(function (d) {
        if (!state.activeDrugs[d.id]) return;
        var span = document.createElement("span");
        span.className = "pt-legend-item";
        var col = drugCol(d);
        span.innerHTML = legendSwatchHtml(col, d.dash, d.shape) + '<span>' + d.name + ' (' + Math.round(cshtAt(d, state.duration)) + ' min)</span>';
        leg.appendChild(span);
      });
    }
  }

  function renderCshtReadout() {
    var ro = document.getElementById("cshtReadout");
    if (!ro) return;
    var active = DRUGS.filter(function (d) { return state.activeDrugs[d.id]; });
    active.sort(function (a, b) { return cshtAt(a, state.duration) - cshtAt(b, state.duration); });
    ro.innerHTML = active.map(function (d) {
      var v = cshtAt(d, state.duration);
      return '<div class="pt-stat">' +
        '<span class="pt-stat-label">' + d.name + '</span>' +
        '<span class="pt-stat-val">' + (v < 10 ? v.toFixed(1) : Math.round(v)) + ' min</span>' +
        '<span class="pt-stat-sub">t1/2 beta: ' + d.tHalfBeta + '</span>' +
        '</div>';
    }).join("");
  }

  function renderCompartment() {
    var drug = COMP_DRUGS.filter(function (d) { return d.id === state.compDrug; })[0] || COMP_DRUGS[0];
    var dark = isDark();
    var ns = "http://www.w3.org/2000/svg";
    var blue = dark ? "#60a5fa" : "#1d4ed8";
    var orange = dark ? "#fb923c" : "#c2410c";
    var mag = dark ? "#e879f9" : "#a21caf";
    var slate = dark ? "#e2e8f0" : "#0f172a";
    var muted = dark ? "#94a3b8" : "#475569";
    var boxFill = dark ? "#1e293b" : "#f8fafc";

    /* Left SVG: 3-compartment diagram */
    var dSvg = document.getElementById("compDiagramSvg");
    if (dSvg) {
      dSvg.innerHTML = "";
      /* S-181: phone text ~12 px or larger once the 360-unit viewBox is scaled to a 360 px screen */
      var dCompact = window.innerWidth <= 540;
      dSvg.setAttribute("viewBox", dCompact ? "0 0 360 286" : "0 0 360 250");
      var fsBox = dCompact ? "13.5" : "12", fsSub = dCompact ? "12" : "10", fsArrow = dCompact ? "13" : "10", fsCap = dCompact ? "14" : "11";
      function box(x, y, w, h, title, sub, strokeCol) {
        var r = document.createElementNS(ns, "rect");
        r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", h);
        r.setAttribute("rx", "8"); r.setAttribute("fill", boxFill);
        r.setAttribute("stroke", strokeCol); r.setAttribute("stroke-width", "2");
        dSvg.appendChild(r);
        var t1 = document.createElementNS(ns, "text");
        t1.setAttribute("x", x + w / 2); t1.setAttribute("y", y + (dCompact ? 22 : 22));
        t1.setAttribute("text-anchor", "middle"); t1.setAttribute("font-size", fsBox);
        t1.setAttribute("font-weight", "700"); t1.setAttribute("fill", strokeCol);
        t1.textContent = title;
        dSvg.appendChild(t1);
        var t2 = document.createElementNS(ns, "text");
        t2.setAttribute("x", x + w / 2); t2.setAttribute("y", y + (dCompact ? 44 : 38));
        t2.setAttribute("text-anchor", "middle"); t2.setAttribute("font-size", fsSub);
        t2.setAttribute("fill", muted);
        t2.textContent = sub;
        dSvg.appendChild(t2);
      }
      function arrow(x1, y1, x2, y2, col, label, lx, ly, dashed, anchor) {
        var l = document.createElementNS(ns, "line");
        l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
        l.setAttribute("stroke", col); l.setAttribute("stroke-width", "2");
        if (dashed) l.setAttribute("stroke-dasharray", "4 3");
        dSvg.appendChild(l);
        var t = document.createElementNS(ns, "text");
        t.setAttribute("x", lx); t.setAttribute("y", ly);
        t.setAttribute("text-anchor", anchor || "middle"); t.setAttribute("font-size", fsArrow);
        t.setAttribute("font-weight", "600"); t.setAttribute("fill", col);
        t.textContent = label;
        dSvg.appendChild(t);
      }

      /* Boxes (S-181: slightly narrower boxes on phones leave room for the larger k labels) */
      var bx2 = dCompact ? 6 : 12, bw2 = dCompact ? 94 : 92;
      var bx1 = dCompact ? 128 : 134, bw1 = dCompact ? 104 : 92;
      var bx3 = dCompact ? 260 : 256, bw3 = dCompact ? 94 : 92;
      var bcx = bx1 + bw1 / 2;
      var rowY = dCompact ? 106 : 92, rowH = dCompact ? 58 : 54;
      var ceY = dCompact ? 8 : 14, ceH = dCompact ? 56 : 48;
      box(bx2, rowY, bw2, rowH, "V2 (Fast)", "Muscle / lean", slate);
      box(bx1, rowY, bw1, rowH, "V1 (Central)", "Plasma / VRG", blue);
      box(bx3, rowY, bw3, rowH, "V3 (Slow)", "Fat (adipose)", mag);
      box(bx1, ceY, bw1, ceH, "Ce (Brain)", "Effect site", orange);

      /* Connectors */
      var g1 = (bx2 + bw2 + bx1) / 2, g2 = (bx1 + bw1 + bx3) / 2;
      var a1Y = rowY + 20, a2Y = rowY + 38;
      arrow(bx2 + bw2, a1Y, bx1, a1Y, slate, "k21", g1, dCompact ? rowY - 6 : 106, false);
      arrow(bx2 + bw2, a2Y, bx1, a2Y, slate, "k12", g1, dCompact ? rowY + rowH + 16 : 142, true);
      arrow(bx1 + bw1, a1Y, bx3, a1Y, mag, "k13", g2 + (dCompact ? 4 : 0), dCompact ? rowY - 6 : 106, false);
      arrow(bx1 + bw1, a2Y, bx3, a2Y, mag, "k31", g2, dCompact ? rowY + rowH + 16 : 142, true);
      arrow(bcx, rowY, bcx, ceY + ceH, orange, "ke0 " + drug.ke0, dCompact ? bcx + 6 : bcx + 32, dCompact ? ceY + ceH + 18 : 81, false, dCompact ? "start" : "middle");
      arrow(bcx, rowY + rowH, bcx, dCompact ? 214 : 198, blue, "k10 elimination", bcx, dCompact ? 232 : 216, false);

      var cap = document.createElementNS(ns, "text");
      cap.setAttribute("x", 180); cap.setAttribute("y", dCompact ? 256 : 238);
      cap.setAttribute("text-anchor", "middle"); cap.setAttribute("font-size", fsCap);
      cap.setAttribute("font-weight", "600"); cap.setAttribute("fill", slate);
      var capText = state.compMode === "bolus"
        ? drug.name + ": single bolus (redistribution terminates effect)"
        : drug.name + ": TCI infusion then stop (V3 return governs offset)";
      if (dCompact) {
        /* S-181: wrap the caption onto two lines so the larger phone text fits the 360-unit viewBox */
        var ci = capText.indexOf(" (");
        if (ci < 0) ci = capText.lastIndexOf(" ", 34);
        [capText.slice(0, ci), capText.slice(ci + 1)].forEach(function (ln, li) {
          var ts = document.createElementNS(ns, "tspan");
          ts.setAttribute("x", "180"); ts.setAttribute("dy", li === 0 ? "0" : "18");
          ts.textContent = ln; cap.appendChild(ts);
        });
      } else {
        cap.textContent = capText;
      }
      dSvg.appendChild(cap);
    }

    /* Right SVG: Cp vs Ce curve */
    var cSvg = document.getElementById("compCurveSvg");
    if (cSvg) {
      cSvg.innerHTML = "";
      var W = 360, H = 250;
      var cCompact = window.innerWidth <= 540;
      var pL = cCompact ? 52 : 44, pR = 16, pT = 24, pB = 38;
      var fsAx = cCompact ? "16" : "10", fsLeg = cCompact ? "16" : "10.5", fsX = cCompact ? "16" : "11";
      var pw = W - pL - pR, ph = H - pT - pB;
      var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
      var tMax = state.compMode === "bolus" ? 15 : 40;

      function xOf(t) { return pL + (t / tMax) * pw; }
      function yOf(v) { return pT + (1 - Math.max(0, Math.min(1.15, v)) / 1.15) * ph; }

      [0, 0.5, 1.0].forEach(function (v) {
        var y = yOf(v);
        var l = document.createElementNS(ns, "line");
        l.setAttribute("x1", pL); l.setAttribute("x2", pL + pw);
        l.setAttribute("y1", y); l.setAttribute("y2", y);
        l.setAttribute("stroke", v === 0 ? muted : gridCol);
        l.setAttribute("stroke-dasharray", v === 0.5 ? "3 3" : "");
        cSvg.appendChild(l);
        var t = document.createElementNS(ns, "text");
        t.setAttribute("x", pL - 6); t.setAttribute("y", y + 4);
        t.setAttribute("text-anchor", "end"); t.setAttribute("font-size", fsAx);
        t.setAttribute("fill", muted);
        t.textContent = Math.round(v * 100) + "%";
        cSvg.appendChild(t);
      });

      /* Compute Cp and Ce trajectories */
      var cpPts = [], cePts = [];
      var dt = 0.2;
      var cp = state.compMode === "bolus" ? 1.05 : 0;
      var ce = 0;
      var stopTime = 15;
      var halfTime = Math.max(3.5, Math.min(24, drug.csht2h * 0.35));

      for (var t = 0; t <= tMax; t += dt) {
        if (state.compMode === "bolus") {
          cp = 1.05 * (0.65 * Math.exp(-(drug.k10 + drug.k12) * t) + 0.35 * Math.exp(-(drug.k10 * 0.45) * t));
        } else {
          if (t <= stopTime) {
            cp = 1.0 * (1 - Math.exp(-0.9 * t));
          } else {
            var td = t - stopTime;
            cp = 1.0 * Math.pow(0.5, td / halfTime);
          }
        }
        ce += drug.ke0 * (cp - ce) * dt;
        cpPts.push(xOf(t).toFixed(1) + "," + yOf(cp).toFixed(1));
        cePts.push(xOf(t).toFixed(1) + "," + yOf(ce).toFixed(1));
      }

      if (state.compMode === "tci") {
        var sx = xOf(stopTime);
        var sl = document.createElementNS(ns, "line");
        sl.setAttribute("x1", sx); sl.setAttribute("x2", sx);
        sl.setAttribute("y1", pT); sl.setAttribute("y2", pT + ph);
        sl.setAttribute("stroke", muted); sl.setAttribute("stroke-dasharray", "3 3");
        cSvg.appendChild(sl);
        var st = document.createElementNS(ns, "text");
        st.setAttribute("x", sx + 4); st.setAttribute("y", pT + ph - 6);
        st.setAttribute("font-size", fsAx); st.setAttribute("fill", muted);
        st.textContent = "Infusion stopped";
        cSvg.appendChild(st);
      }

      var pCp = document.createElementNS(ns, "polyline");
      pCp.setAttribute("fill", "none"); pCp.setAttribute("stroke", blue);
      pCp.setAttribute("stroke-width", "2.4"); pCp.setAttribute("points", cpPts.join(" "));
      cSvg.appendChild(pCp);

      var pCe = document.createElementNS(ns, "polyline");
      pCe.setAttribute("fill", "none"); pCe.setAttribute("stroke", orange);
      pCe.setAttribute("stroke-width", "2.4"); pCe.setAttribute("stroke-dasharray", "7 3.5");
      pCe.setAttribute("points", cePts.join(" "));
      cSvg.appendChild(pCe);

      /* Legend inside top-right */
      var leg1 = document.createElementNS(ns, "text");
      leg1.setAttribute("x", pL + pw - 2); leg1.setAttribute("y", pT + 12);
      leg1.setAttribute("text-anchor", "end"); leg1.setAttribute("font-size", fsLeg);
      leg1.setAttribute("font-weight", "700"); leg1.setAttribute("fill", blue);
      leg1.textContent = "Solid: Plasma (Cp)";
      cSvg.appendChild(leg1);

      var leg2 = document.createElementNS(ns, "text");
      leg2.setAttribute("x", pL + pw - 2); leg2.setAttribute("y", pT + (cCompact ? 34 : 26));
      leg2.setAttribute("text-anchor", "end"); leg2.setAttribute("font-size", fsLeg);
      leg2.setAttribute("font-weight", "700"); leg2.setAttribute("fill", orange);
      leg2.textContent = "Dashed: Effect site (Ce)";
      cSvg.appendChild(leg2);

      var xAxisLbl = document.createElementNS(ns, "text");
      xAxisLbl.setAttribute("x", pL + pw / 2); xAxisLbl.setAttribute("y", H - 8);
      xAxisLbl.setAttribute("text-anchor", "middle"); xAxisLbl.setAttribute("font-size", fsX);
      xAxisLbl.setAttribute("font-weight", "600"); xAxisLbl.setAttribute("fill", slate);
      xAxisLbl.textContent = state.compMode === "bolus" ? "Time after bolus (0 to 15 min)" : "Time during TCI and offset (schematic)";
      cSvg.appendChild(xAxisLbl);
    }

    var cr = document.getElementById("compReadout");
    if (cr) {
      cr.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Selected drug</span><span class="pt-stat-val">' + drug.name + '</span><span class="pt-stat-sub">ke0 ~' + drug.ke0 + ' min-1</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Time to peak effect</span><span class="pt-stat-val">' + drug.tPeak + ' min</span><span class="pt-stat-sub">Cp to Ce hysteresis lag</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">CSHT at 2 hours</span><span class="pt-stat-val">' + drug.csht2h + ' min</span><span class="pt-stat-sub">50% fall after stop</span></div>';
    }

    var exp = document.getElementById("cshtExplain");
    if (exp) {
      var fentVal = Math.round(cshtAt(DRUGS[6], state.duration));
      var propVal = Math.round(cshtAt(DRUGS[1], state.duration));
      var remiVal = cshtAt(DRUGS[0], state.duration).toFixed(1);
      exp.innerHTML =
        '<div class="card-title">At ' + state.duration + ' min (' + (state.duration / 60).toFixed(1) + ' h) infusion</div>' +
        '<p><strong>Remifentanil (' + remiVal + ' min):</strong> stays completely flat because non-specific blood and tissue esterases clear it almost immediately.</p>' +
        '<p><strong>Propofol (' + propVal + ' min):</strong> rises gently, staying clinically predictable even after long cases because hepatic and extrahepatic clearance remain high.</p>' +
        '<p><strong>Fentanyl (' + fentVal + ' min):</strong> ' +
        (state.duration >= 180
          ? 'by ' + (state.duration / 60).toFixed(1) + ' hours, V3 (fat) is heavily loaded and returns drug back into V1 when the infusion stops, causing a dramatic rise in CSHT.'
          : 'still relatively modest for short infusions, because V3 has not yet saturated. Drag the scrubber past 3 hours to watch fentanyl climb steeply.') +
        '</p>' +
        '<div class="pt-callout"><strong>' + drug.name + ' (' + (state.compMode === "bolus" ? "Bolus" : "TCI then stop") + '):</strong> ' + drug.summary + '</div>' +
        '<p class="ds-small" style="margin-top:8px;color:var(--muted);">CSHT curves reflect standard multicompartment teaching models (Hughes et al. 1992); real-world recovery also depends on target concentration, age, organ function and co-administered drugs.</p>';
    }
  }

  function renderAll() {
    renderCshtSvg();
    renderCshtReadout();
    renderCompartment();
  }

  function buildControls() {
    var dWrap = document.getElementById("cshtDrugChips");
    if (dWrap) {
      dWrap.innerHTML = "";
      DRUGS.forEach(function (d) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-chip" + (state.activeDrugs[d.id] ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.activeDrugs[d.id] ? "true" : "false");
        btn.textContent = d.name;
        btn.addEventListener("click", function () {
          var count = DRUGS.filter(function (x) { return state.activeDrugs[x.id]; }).length;
          if (state.activeDrugs[d.id] && count <= 1) return;
          state.activeDrugs[d.id] = !state.activeDrugs[d.id];
          btn.classList.toggle("is-active", state.activeDrugs[d.id]);
          btn.setAttribute("aria-pressed", state.activeDrugs[d.id] ? "true" : "false");
          renderAll();
        });
        dWrap.appendChild(btn);
      });
    }

    var sl = document.getElementById("sl_duration");
    var vl = document.getElementById("vl_duration");
    if (sl) {
      sl.addEventListener("input", function () {
        state.duration = Number(sl.value);
        if (vl) vl.textContent = state.duration + " min (" + (state.duration / 60).toFixed(1) + " h)";
        renderAll();
      });
    }

    var mWrap = document.getElementById("compModeBtns");
    if (mWrap) {
      var modes = [
        { id: "bolus", label: "Single IV Bolus (redistribution)" },
        { id: "tci",   label: "TCI Infusion then Stop (CSHT)" }
      ];
      modes.forEach(function (m) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-btn" + (state.compMode === m.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.compMode === m.id ? "true" : "false");
        btn.textContent = m.label;
        btn.addEventListener("click", function () {
          state.compMode = m.id;
          mWrap.querySelectorAll("button").forEach(function (b, i) {
            var on = modes[i].id === state.compMode;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderCompartment();
        });
        mWrap.appendChild(btn);
      });
    }

    var cdWrap = document.getElementById("compDrugBtns");
    if (cdWrap) {
      COMP_DRUGS.forEach(function (d) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-chip" + (state.compDrug === d.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.compDrug === d.id ? "true" : "false");
        btn.textContent = d.name;
        btn.addEventListener("click", function () {
          state.compDrug = d.id;
          cdWrap.querySelectorAll("button").forEach(function (b, i) {
            var on = COMP_DRUGS[i].id === state.compDrug;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderCompartment();
        });
        cdWrap.appendChild(btn);
      });
    }
  }

  function init() {
    buildControls();
    renderAll();

    /* Re-draw charts when the viewport crosses the 540 px phone breakpoint (e.g. rotation) */
    var rzTimer = null, rzCompact = window.innerWidth <= 540;
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        var nowCompact = window.innerWidth <= 540;
        if (nowCompact === rzCompact) return;
        rzCompact = nowCompact;
        renderCshtSvg();
        renderCompartment();
      }, 120);
    });

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({ questions: QUIZ });
    }

    var obs = new MutationObserver(function () { renderAll(); });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
