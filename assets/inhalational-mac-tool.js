/* Inhalational Uptake and MAC interactive simulator (App v2) */
(function () {
  "use strict";

  var AGENTS = [
    { id: "n2o",  name: "Nitrous oxide", short: "N2O",  bg: 0.47, og: 1.4,  mac: 104,  color: "#1d4ed8", dash: "",          shape: "circle",   concBoost: 0.12 },
    { id: "des",  name: "Desflurane",    short: "Des",  bg: 0.42, og: 18.7, mac: 6.0,  color: "#c2410c", dash: "8 4",       shape: "square",   concBoost: 0 },
    { id: "sevo", name: "Sevoflurane",   short: "Sevo", bg: 0.65, og: 47,   mac: 2.0,  color: "#a21caf", dash: "9 3 2.5 3", shape: "diamond",  concBoost: 0 },
    { id: "iso",  name: "Isoflurane",    short: "Iso",  bg: 1.4,  og: 98,   mac: 1.15, color: "#0f172a", dash: "3 3.5",     shape: "triangle", concBoost: 0 },
    { id: "halo", name: "Halothane",     short: "Halo", bg: 2.4,  og: 224,  mac: 0.75, color: "#64748b", dash: "12 4",      shape: "ring",     concBoost: 0 }
  ];

  var PRESETS = [
    { id: "normal",   label: "Normal adult",        va: 4.5, co: 5.0, over: 1.0, secondGas: false, desc: "Baseline resting alveolar ventilation (4.5 L/min) and normal cardiac output (5.0 L/min). Notice how N2O and desflurane rise fastest while soluble isoflurane and halothane lag behind." },
    { id: "high_co",  label: "High CO (sepsis)",    va: 4.5, co: 9.0, over: 1.0, secondGas: false, desc: "Hyperdynamic circulation (CO 9.0 L/min) pulls more agent out of the alveoli into pulmonary blood, lowering FA/FI and slowing induction, especially for soluble agents." },
    { id: "low_co",   label: "Low CO (shock)",      va: 4.5, co: 2.5, over: 1.0, secondGas: false, desc: "Shock (CO 2.5 L/min) reduces pulmonary uptake, so alveolar FA/FI climbs sharply and induction is faster. High risk of unintended overdose with soluble agents." },
    { id: "hyperv",   label: "High VA + Overpressure", va: 8.0, co: 5.0, over: 2.0, secondGas: false, desc: "Increasing alveolar ventilation (8.0 L/min) delivers more agent into the FRC, while 2.0x MAC overpressure drives brain partial pressure to 1.0 MAC much earlier." },
    { id: "secgas",   label: "Second Gas (70% N2O)", va: 4.5, co: 5.0, over: 1.0, secondGas: true,  desc: "Co-administering 70% N2O accelerates early volatile wash-in via alveolar volume contraction and augmented inspiratory flow (the second gas effect)." }
  ];

  var AGES = [
    { id: "neo",   label: "Neonate",       mult: 1.05, note: "Neonatal MAC is slightly lower than peak infancy (around 1.05x adult 40 yr baseline; preterm lower still)." },
    { id: "inf",   label: "Infant (6 mo)", mult: 1.25, note: "MAC peaks around 6 months of age at roughly 1.25x adult 40 yr MAC." },
    { id: "adult", label: "Adult (40 yr)", mult: 1.00, note: "Standard reference age for quoted MAC values." },
    { id: "a60",   label: "Adult (60 yr)", mult: Math.pow(10, -0.00269 * 20), note: "Mapleson rule: MAC falls ~6% per decade above age 40 (~0.88x at 60 yr)." },
    { id: "a80",   label: "Elderly (80 yr)", mult: Math.pow(10, -0.00269 * 40), note: "Mapleson rule: by age 80, MAC is ~0.78x the 40 yr value (~22% lower)." }
  ];

  var MODIFIERS = [
    { id: "hypo",   label: "Hypothermia (34 degC)", mult: 0.85, note: "MAC falls ~5% per degC below 37 degC (~15% reduction at 34 degC)." },
    { id: "opioid", label: "Opioid / alpha-2",      mult: 0.70, note: "Opioids and alpha-2 agonists (e.g. fentanyl, clonidine) markedly reduce volatile MAC (~30% here)." },
    { id: "preg",   label: "Pregnancy",             mult: 0.72, note: "Progesterone and endogenous endorphins reduce MAC by ~25% to 30%." },
    { id: "ac_alc", label: "Acute alcohol",         mult: 0.85, excludes: "ch_alc", note: "Acute alcohol intoxication acts as a CNS depressant and lowers MAC (~15%)." },
    { id: "ch_alc", label: "Chronic alcohol",       mult: 1.15, excludes: "ac_alc", note: "Chronic alcohol use induces CNS cross-tolerance and increases MAC (~15%)." },
    { id: "hyper",  label: "Hyperthermia / Hypernatraemia", mult: 1.15, note: "Raised core temperature, hypernatraemia or acute sympathomimetics increase MAC (~15%)." }
  ];

  var QUIZ = [
    {
      prompt: "A patient in septic shock has a hyperdynamic cardiac output of 9.0 L/min. How does this affect the speed of inhalational induction with isoflurane?",
      options: [
        "Induction is slower because higher pulmonary blood flow removes more agent from the alveoli, lowering FA/FI",
        "Induction is faster because more blood delivers agent to the brain sooner",
        "Induction speed is unchanged because cardiac output cancels out in the uptake equation",
        "Only nitrous oxide is slowed; soluble agents are unaffected by cardiac output"
      ],
      answer: 0,
      explain: "High cardiac output increases alveolar uptake (U = lambda b:g x CO x (PA minus Pv) / PB), pulling more volatile agent out of alveolar gas and lowering FA/FI. Soluble agents (higher blood:gas) show the largest slowing."
    },
    {
      prompt: "Which property primarily determines how rapidly FA/FI rises during an inhalational induction?",
      options: [
        "Oil:gas partition coefficient",
        "Blood:gas partition coefficient",
        "Molecular weight of the volatile agent",
        "Saturated vapour pressure at 20 degC"
      ],
      answer: 1,
      explain: "The blood:gas partition coefficient governs solubility in blood and therefore speed of onset and offset. The oil:gas partition coefficient governs potency (1/MAC)."
    },
    {
      prompt: "Why does nitrous oxide (blood:gas 0.47) have a slightly faster initial FA/FI rise than desflurane (blood:gas 0.42) in clinical practice?",
      options: [
        "Nitrous oxide has a much higher oil:gas coefficient",
        "Nitrous oxide is given at high inspired concentration (50% to 70%), producing the concentration effect",
        "Desflurane is metabolised rapidly in pulmonary capillaries",
        "Nitrous oxide bypasses the functional residual capacity"
      ],
      answer: 1,
      explain: "Although desflurane has a slightly lower blood:gas coefficient (0.42 vs 0.47), N2O is delivered at high inspired fractions (typically 50% to 70%), creating the concentration effect that accelerates its early FA/FI rise."
    },
    {
      prompt: "According to Mapleson's meta-analysis, approximately how does MAC change with age in adults over 40 years?",
      options: [
        "Increases by 6% per decade",
        "Remains constant after age 18",
        "Decreases by about 6% per decade",
        "Decreases by 25% per decade"
      ],
      answer: 2,
      explain: "MAC peaks in infancy (around 6 months) and then decreases by approximately 6% per decade of age above 40 years."
    },
    {
      prompt: "Which of the following combinations of factors ALL decrease MAC?",
      options: [
        "Hypothermia, pregnancy, acute alcohol intoxication and fentanyl",
        "Hypernatraemia, chronic alcohol use, hypothermia and pregnancy",
        "Infancy (6 months), opioids, hyperthermia and acute alcohol",
        "Sympathomimetics, chronic alcohol use, elderly age and clonidine"
      ],
      answer: 0,
      explain: "Hypothermia, pregnancy, acute alcohol intoxication and opioids all decrease MAC. Chronic alcohol use, hypernatraemia, hyperthermia, infancy and acute sympathomimetics increase MAC."
    },
    {
      prompt: "At the end of a case using 70% N2O and sevoflurane, why is 100% oxygen given for 3 to 5 minutes after stopping N2O?",
      options: [
        "To reverse the Meyer-Overton effect at GABA-A receptors",
        "To prevent diffusion hypoxia (Fink effect) caused by rapid N2O efflux diluting alveolar oxygen",
        "To speed hepatic metabolism of nitrous oxide",
        "To increase the blood:gas partition coefficient of sevoflurane"
      ],
      answer: 1,
      explain: "When N2O is turned off, large volumes diffuse rapidly from venous blood back into the alveoli, diluting PAO2 and PACO2 (diffusion hypoxia or Fink effect). Giving 100% O2 for 3 to 5 minutes prevents hypoxaemia."
    },
    {
      prompt: "An anaesthetist delivers 1.0% sevoflurane (MAC 2.0%) together with 52% nitrous oxide (MAC 104%) to a healthy 40-year-old. What is the combined MAC?",
      options: [
        "0.5 MAC",
        "1.0 MAC",
        "1.5 MAC",
        "MAC values cannot be added between volatile agents and N2O"
      ],
      answer: 1,
      explain: "MAC values are additive: 1.0% / 2.0% = 0.5 MAC of sevoflurane, plus 52% / 104% = 0.5 MAC of nitrous oxide, giving a total of 1.0 MAC."
    }
  ];

  var state = {
    presetId: "normal",
    activeAgents: { n2o: true, des: true, sevo: true, iso: true, halo: true },
    va: 4.5,
    co: 5.0,
    over: 1.0,
    secondGas: false,
    calcAgent: "sevo",
    ageId: "adult",
    mods: {}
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

  function agentStroke(a) {
    if (!isDark()) return a.color;
    var map = { n2o: "#60a5fa", des: "#fb923c", sevo: "#e879f9", iso: "#f1f5f9", halo: "#94a3b8" };
    return map[a.id] || a.color;
  }

  /* Physiologically grounded 3-phase wash-in teaching model:
     - Phase 1 (0 to ~2 min): FRC wash-in governed by VA/FRC vs blood uptake (lambda_bg * CO)
     - Phase 2 (~2 to 10 min): Vessel-rich group (brain, heart, kidneys) equilibration
     - Phase 3 (10 to 30 min): Muscle and fat slow tail
     Returns FA/FI in [0, 0.99] at time t (min). */
  function faFiAt(agent, t) {
    if (t <= 0) return 0;
    var va = state.va;
    var co = state.co;
    var frc = 2.4;
    var bg = agent.bg;

    /* Effective alveolar-to-uptake balance: higher VA raises knee, higher bg*CO lowers knee */
    var uptakeRatio = (bg * co) / Math.max(0.5, va);
    var knee = 1 / (1 + 0.58 * uptakeRatio);

    /* Concentration effect for N2O + Second Gas Effect for volatiles */
    var boost = agent.concBoost;
    if (state.secondGas && agent.id !== "n2o") {
      boost += 0.10 * Math.exp(-t / 12);
    }

    var kFrc = (va / frc) * (1 + 0.25 * uptakeRatio);
    var kVrg = 0.14 + 0.18 / (1 + bg);
    var kTail = 0.018 + 0.025 / (1 + bg);

    var p1 = knee * (1 - Math.exp(-kFrc * t));
    var rem1 = 1 - knee;
    var p2 = rem1 * 0.52 * (1 - Math.exp(-kVrg * t));
    var p3 = rem1 * 0.48 * (1 - Math.exp(-kTail * t));

    var raw = p1 + p2 + p3 + boost * (1 - Math.exp(-kFrc * t)) * (1 - (p1 + p2 + p3));
    return Math.min(0.99, Math.max(0, raw));
  }

  function timeToTarget(agent, targetRatio) {
    if (targetRatio <= 0) return 0;
    for (var t = 0.1; t <= 30; t += 0.1) {
      if (faFiAt(agent, t) >= targetRatio) return t;
    }
    return null;
  }

  function drawMarker(svgNS, shape, cx, cy, col) {
    var el;
    if (shape === "circle") {
      el = document.createElementNS(svgNS, "circle");
      el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", "4");
      el.setAttribute("fill", col);
    } else if (shape === "square") {
      el = document.createElementNS(svgNS, "rect");
      el.setAttribute("x", cx - 3.5); el.setAttribute("y", cy - 3.5);
      el.setAttribute("width", "7"); el.setAttribute("height", "7");
      el.setAttribute("fill", col);
    } else if (shape === "diamond") {
      el = document.createElementNS(svgNS, "polygon");
      el.setAttribute("points", cx + "," + (cy - 4.5) + " " + (cx + 4.5) + "," + cy + " " + cx + "," + (cy + 4.5) + " " + (cx - 4.5) + "," + cy);
      el.setAttribute("fill", col);
    } else if (shape === "triangle") {
      el = document.createElementNS(svgNS, "polygon");
      el.setAttribute("points", cx + "," + (cy - 4.5) + " " + (cx + 4.5) + "," + (cy + 3.5) + " " + (cx - 4.5) + "," + (cy + 3.5));
      el.setAttribute("fill", col);
    } else {
      el = document.createElementNS(svgNS, "circle");
      el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", "4");
      el.setAttribute("fill", isDark() ? "#111827" : "#ffffff");
      el.setAttribute("stroke", col); el.setAttribute("stroke-width", "2.2");
    }
    return el;
  }

  function macSwatchHtml(col, dash, shape) {
    var mk = "";
    if (shape === "circle") mk = '<circle cx="14" cy="7" r="3.5" fill="' + col + '"/>';
    else if (shape === "square") mk = '<rect x="10.5" y="3.5" width="7" height="7" fill="' + col + '"/>';
    else if (shape === "diamond") mk = '<polygon points="14,2.5 18.5,7 14,11.5 9.5,7" fill="' + col + '"/>';
    else if (shape === "triangle") mk = '<polygon points="14,2.5 18.5,11 9.5,11" fill="' + col + '"/>';
    else mk = '<circle cx="14" cy="7" r="3.5" fill="var(--chart-bg)" stroke="' + col + '" stroke-width="2"/>';
    return '<svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true" style="width:28px;min-width:28px;height:14px;flex:none;vertical-align:middle;"><line x1="1" y1="7" x2="27" y2="7" stroke="' + col + '" stroke-width="2.4"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' + mk + '</svg>';
  }

  function renderSvg() {
    var svg = document.getElementById("macSvg");
    if (!svg) return;
    var ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";

    var compact = window.innerWidth <= 540;
    var W = compact ? 340 : 680, H = compact ? 260 : 340;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 48 : 56, padR = compact ? 14 : 104, padT = compact ? 22 : 24, padB = compact ? 44 : 46;
    var fsTick = compact ? "13.5" : "11";
    var fsTitle = compact ? "13.5" : "12";
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var dark = isDark();
    var gridCol = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
    var axisCol = dark ? "#94a3b8" : "#475569";
    var textCol = dark ? "#e2e8f0" : "#1e293b";

    function xOf(t) { return padL + (t / 30) * plotW; }
    function yOf(v) { return padT + (1 - v) * plotH; }

    /* Grid */
    (compact ? [0, 0.25, 0.5, 0.75, 1.0] : [0, 0.2, 0.4, 0.6, 0.8, 1.0]).forEach(function (v) {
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
      lbl.textContent = compact ? (v === 0 || v === 1 ? v.toFixed(1) : v.toFixed(2)) : v.toFixed(1);
      svg.appendChild(lbl);
    });

    (compact ? [0, 10, 20, 30] : [0, 5, 10, 15, 20, 25, 30]).forEach(function (t) {
      var x = xOf(t);
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", x); line.setAttribute("x2", x);
      line.setAttribute("y1", padT); line.setAttribute("y2", padT + plotH);
      line.setAttribute("stroke", t === 0 ? axisCol : gridCol);
      line.setAttribute("stroke-width", t === 0 ? "1.5" : "1");
      svg.appendChild(line);

      var lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", x); lbl.setAttribute("y", padT + plotH + (compact ? 19 : 18));
      lbl.setAttribute("text-anchor", "middle"); lbl.setAttribute("font-size", fsTick);
      lbl.setAttribute("fill", axisCol);
      lbl.textContent = t + "";
      svg.appendChild(lbl);
    });

    /* Axis titles */
    var xTitle = document.createElementNS(ns, "text");
    xTitle.setAttribute("x", padL + plotW / 2); xTitle.setAttribute("y", H - 6);
    xTitle.setAttribute("text-anchor", "middle"); xTitle.setAttribute("font-size", fsTitle);
    xTitle.setAttribute("font-weight", "600"); xTitle.setAttribute("fill", textCol);
    xTitle.textContent = compact ? "Time (min)" : "Time of administration (minutes)";
    svg.appendChild(xTitle);

    var yTitle = document.createElementNS(ns, "text");
    yTitle.setAttribute("x", compact ? 13 : 16); yTitle.setAttribute("y", padT + plotH / 2);
    yTitle.setAttribute("text-anchor", "middle"); yTitle.setAttribute("font-size", fsTitle);
    yTitle.setAttribute("font-weight", "600"); yTitle.setAttribute("fill", textCol);
    yTitle.setAttribute("transform", "rotate(-90 " + (compact ? 13 : 16) + " " + (padT + plotH / 2) + ")");
    yTitle.textContent = compact ? "FA / FI" : "FA / FI ratio";
    svg.appendChild(yTitle);

    /* Overpressure 1.0 MAC threshold line when over > 1 */
    if (state.over > 1.01) {
      var macLineRatio = 1 / state.over;
      var yMac = yOf(macLineRatio);
      var mLine = document.createElementNS(ns, "line");
      mLine.setAttribute("x1", padL); mLine.setAttribute("x2", padL + plotW);
      mLine.setAttribute("y1", yMac); mLine.setAttribute("y2", yMac);
      mLine.setAttribute("stroke", dark ? "#fb923c" : "#c2410c");
      mLine.setAttribute("stroke-width", "1.4");
      mLine.setAttribute("stroke-dasharray", "4 4");
      svg.appendChild(mLine);

      var mTxt = document.createElementNS(ns, "text");
      mTxt.setAttribute("x", padL + 6); mTxt.setAttribute("y", yMac - 5);
      mTxt.setAttribute("font-size", compact ? "13" : "11"); mTxt.setAttribute("font-weight", "600");
      mTxt.setAttribute("fill", dark ? "#fb923c" : "#c2410c");
      mTxt.textContent = "1.0 MAC reached (FA/FI = " + macLineRatio.toFixed(2) + " at " + state.over.toFixed(1) + "x FI)";
      svg.appendChild(mTxt);
    }

    /* Curves + collision-de-overlapped end labels */
    var endLabels = [];
    AGENTS.forEach(function (a) {
      if (!state.activeAgents[a.id]) return;
      var col = agentStroke(a);
      var pts = [];
      for (var t = 0; t <= 30; t += 0.5) {
        pts.push(xOf(t).toFixed(1) + "," + yOf(faFiAt(a, t)).toFixed(1));
      }
      var poly = document.createElementNS(ns, "polyline");
      poly.setAttribute("fill", "none");
      poly.setAttribute("stroke", col);
      poly.setAttribute("stroke-width", "2.6");
      poly.setAttribute("stroke-linecap", "round");
      poly.setAttribute("stroke-linejoin", "round");
      if (a.dash) poly.setAttribute("stroke-dasharray", a.dash);
      poly.setAttribute("points", pts.join(" "));
      svg.appendChild(poly);

      /* Staggered markers so converging curves remain distinct without colour */
      var mkTimes = a.id === "n2o" ? [4, 13, 25] : a.id === "des" ? [7, 17, 29] : a.id === "sevo" ? [5, 15, 27] : [5, 15, 28];
      mkTimes.forEach(function (tm) {
        svg.appendChild(drawMarker(ns, a.shape, xOf(tm), yOf(faFiAt(a, tm)), col));
      });

      endLabels.push({
        agent: a,
        col: col,
        yRaw: yOf(faFiAt(a, 30)),
        y: yOf(faFiAt(a, 30)),
        val: faFiAt(a, 30)
      });
    });

    /* De-overlap end labels on desktop (minimum 20px gap); phones use HTML legend below */
    if (!compact) {
      var minGap = 20;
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

      endLabels.forEach(function (item) {
        var tEl = document.createElementNS(ns, "text");
        tEl.setAttribute("x", padL + plotW + 8);
        tEl.setAttribute("y", item.y + 4);
        tEl.setAttribute("font-size", "11.5");
        tEl.setAttribute("font-weight", "700");
        tEl.setAttribute("fill", item.col);
        tEl.textContent = item.agent.short + " (" + item.val.toFixed(2) + ")";
        svg.appendChild(tEl);
      });
    }
  }

  function renderLegendAndReadout() {
    var leg = document.getElementById("macLegend");
    if (leg) {
      leg.innerHTML = "";
      AGENTS.forEach(function (a) {
        if (!state.activeAgents[a.id]) return;
        var span = document.createElement("span");
        span.className = "pt-legend-item";
        var col = agentStroke(a);
        span.innerHTML = macSwatchHtml(col, a.dash, a.shape) + '<span>' + a.name + ' (' + faFiAt(a, 30).toFixed(2) + ' at 30m · b:g ' + a.bg + ')</span>';
        leg.appendChild(span);
      });
    }

    var ro = document.getElementById("macReadout");
    if (ro) {
      var sevo = AGENTS[2];
      var iso = AGENTS[3];
      var sevo5 = faFiAt(sevo, 5);
      var iso5 = faFiAt(iso, 5);
      var tSevoMac = timeToTarget(sevo, Math.min(0.95, 1 / state.over));
      var tIsoMac = timeToTarget(iso, Math.min(0.95, 1 / state.over));
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Sevo FA/FI at 5 min</span><span class="pt-stat-val">' + sevo5.toFixed(2) + '</span><span class="pt-stat-sub">b:g 0.65 (low solubility)</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Iso FA/FI at 5 min</span><span class="pt-stat-val">' + iso5.toFixed(2) + '</span><span class="pt-stat-sub">b:g 1.4 (more soluble)</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Sevo time to 1 MAC</span><span class="pt-stat-val">' + (tSevoMac ? tSevoMac.toFixed(1) + ' min' : '>30 min') + '</span><span class="pt-stat-sub">at ' + state.over.toFixed(1) + 'x FI overpressure</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Iso time to 1 MAC</span><span class="pt-stat-val">' + (tIsoMac ? tIsoMac.toFixed(1) + ' min' : '>30 min') + '</span><span class="pt-stat-sub">VA ' + state.va.toFixed(1) + ' · CO ' + state.co.toFixed(1) + ' L/min</span></div>';
    }
  }

  function renderMacCalculator() {
    var agent = AGENTS.filter(function (a) { return a.id === state.calcAgent; })[0] || AGENTS[2];
    var age = AGES.filter(function (x) { return x.id === state.ageId; })[0] || AGES[2];
    var mult = age.mult;
    var notes = [age.note];
    MODIFIERS.forEach(function (m) {
      if (state.mods[m.id]) {
        mult *= m.mult;
        notes.push(m.note);
      }
    });
    var effMac = agent.mac * mult;
    var macAwake = effMac * 0.35;
    var macBar = effMac * 1.6;
    var pctDelta = Math.round((mult - 1) * 100);
    var deltaStr = pctDelta === 0 ? "Baseline (0%)" : (pctDelta > 0 ? "+" + pctDelta + "% vs 40 yr" : pctDelta + "% vs 40 yr");

    var ro = document.getElementById("macCalcReadout");
    if (ro) {
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">' + agent.name + ' baseline MAC</span><span class="pt-stat-val">' + agent.mac + '%</span><span class="pt-stat-sub">40 yr adult · oil:gas ' + agent.og + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Effective 1.0 MAC</span><span class="pt-stat-val">' + effMac.toFixed(2) + '%</span><span class="pt-stat-sub">' + deltaStr + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">MAC-awake (~0.35)</span><span class="pt-stat-val">' + macAwake.toFixed(2) + '%</span><span class="pt-stat-sub">loss of verbal response</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">MAC-BAR (~1.6)</span><span class="pt-stat-val">' + macBar.toFixed(2) + '%</span><span class="pt-stat-sub">blunts adrenergic surge</span></div>';
    }

    var exp = document.getElementById("macExplain");
    if (exp) {
      var coMsg = state.co >= 7.0
        ? "<strong>High cardiac output (" + state.co.toFixed(1) + " L/min):</strong> faster pulmonary blood flow removes more volatile agent from the alveoli, pulling FA/FI down and <strong>slowing induction</strong>."
        : state.co <= 3.2
          ? "<strong>Low cardiac output (" + state.co.toFixed(1) + " L/min):</strong> less blood passes through the lungs, so alveolar FA/FI climbs rapidly and <strong>speeds induction</strong> (higher risk of overdose, especially with isoflurane or halothane)."
          : "<strong>Normal cardiac output (" + state.co.toFixed(1) + " L/min):</strong> balanced pulmonary uptake. Try raising CO to 9 L/min or dropping it to 2.5 L/min to see the cardiac output paradox.";

      var sgMsg = state.secondGas
        ? '<div class="pt-callout"><strong>Second Gas Effect active:</strong> rapid uptake of 70% N2O concentrates the co-administered volatile agent and draws extra inspired gas into the alveoli, shifting early volatile FA/FI upward.</div>'
        : "";

      exp.innerHTML =
        '<div class="card-title">Live physiological explanation</div>' +
        '<p>' + coMsg + '</p>' +
        '<p><strong>Alveolar ventilation (' + state.va.toFixed(1) + ' L/min):</strong> increasing VA refreshes the FRC faster and raises FA/FI. ' +
        (state.over > 1.05 ? '<strong>Overpressure (' + state.over.toFixed(1) + 'x MAC):</strong> setting FI above target maintenance MAC reaches 1.0 MAC in the alveoli sooner.' : 'Raise the overpressure slider above 1.0x to see how higher FI shortens time to 1.0 MAC.') + '</p>' +
        sgMsg +
        '<hr style="border:0;border-top:1px solid var(--border);margin:12px 0;">' +
        '<div class="card-title">Effective MAC breakdown (' + agent.name + ')</div>' +
        '<p><strong>' + effMac.toFixed(2) + '%</strong> (' + deltaStr + ' from ' + agent.mac + '% baseline).</p>' +
        '<ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' +
        '<p class="ds-small" style="margin-top:8px;color:var(--muted);">Teaching wash-in model for conceptual understanding; verify clinical dosing against BNF and local vapouriser protocols.</p>';
    }
  }

  function renderAll() {
    renderSvg();
    renderLegendAndReadout();
    renderMacCalculator();
  }

  function buildControls() {
    /* Presets */
    var pWrap = document.getElementById("macPresets");
    if (pWrap) {
      pWrap.innerHTML = "";
      PRESETS.forEach(function (p) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-btn" + (state.presetId === p.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.presetId === p.id ? "true" : "false");
        btn.textContent = p.label;
        btn.addEventListener("click", function () {
          state.presetId = p.id;
          state.va = p.va;
          state.co = p.co;
          state.over = p.over;
          state.secondGas = p.secondGas;
          syncControls();
          renderAll();
        });
        pWrap.appendChild(btn);
      });
    }

    /* Agent toggles */
    var aWrap = document.getElementById("macAgentChips");
    if (aWrap) {
      aWrap.innerHTML = "";
      AGENTS.forEach(function (a) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-chip" + (state.activeAgents[a.id] ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.activeAgents[a.id] ? "true" : "false");
        btn.dataset.agent = a.id;
        btn.textContent = a.name;
        btn.addEventListener("click", function () {
          var activeCount = AGENTS.filter(function (x) { return state.activeAgents[x.id]; }).length;
          if (state.activeAgents[a.id] && activeCount <= 1) return;
          state.activeAgents[a.id] = !state.activeAgents[a.id];
          btn.classList.toggle("is-active", state.activeAgents[a.id]);
          btn.setAttribute("aria-pressed", state.activeAgents[a.id] ? "true" : "false");
          renderAll();
        });
        aWrap.appendChild(btn);
      });
    }

    /* Sliders */
    var sWrap = document.getElementById("macSliders");
    var SLIDERS = [
      { key: "va",   label: "Alveolar ventilation (VA)", min: 2.0, max: 10.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " L/min"; } },
      { key: "co",   label: "Cardiac output (CO)",       min: 2.0, max: 10.0, step: 0.5, fmt: function (v) { return v.toFixed(1) + " L/min"; } },
      { key: "over", label: "Overpressure (FI / MAC)",   min: 1.0, max: 2.5,  step: 0.1, fmt: function (v) { return v.toFixed(1) + "x MAC"; } }
    ];
    if (sWrap) {
      sWrap.innerHTML = "";
      SLIDERS.forEach(function (s) {
        var row = document.createElement("div");
        row.className = "pt-slider-row";
        row.innerHTML =
          '<div class="pt-slider-head"><label class="pt-slider-label" for="sl_' + s.key + '">' + s.label + '</label><span class="pt-slider-val" id="vl_' + s.key + '">' + s.fmt(state[s.key]) + '</span></div>' +
          '<input type="range" id="sl_' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + state[s.key] + '">';
        sWrap.appendChild(row);
        var inp = row.querySelector("input");
        inp.addEventListener("input", function () {
          state.presetId = "";
          state[s.key] = Number(inp.value);
          syncControls();
          renderAll();
        });
      });
    }

    /* Second gas toggle */
    var sgBtn = document.getElementById("secondGasToggle");
    if (sgBtn) {
      sgBtn.addEventListener("click", function () {
        state.presetId = "";
        state.secondGas = !state.secondGas;
        syncControls();
        renderAll();
      });
    }

    /* MAC calculator agent buttons */
    var caWrap = document.getElementById("macCalcAgent");
    if (caWrap) {
      caWrap.innerHTML = "";
      AGENTS.forEach(function (a) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-btn" + (state.calcAgent === a.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.calcAgent === a.id ? "true" : "false");
        btn.dataset.calcAgent = a.id;
        btn.textContent = a.name + " (" + a.mac + "%)";
        btn.addEventListener("click", function () {
          state.calcAgent = a.id;
          caWrap.querySelectorAll("button").forEach(function (b) {
            var on = b.dataset.calcAgent === state.calcAgent;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderMacCalculator();
        });
        caWrap.appendChild(btn);
      });
    }

    /* Age buttons */
    var ageWrap = document.getElementById("macAgeGroup");
    if (ageWrap) {
      ageWrap.innerHTML = "";
      AGES.forEach(function (ag) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-btn" + (state.ageId === ag.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.ageId === ag.id ? "true" : "false");
        btn.dataset.age = ag.id;
        btn.textContent = ag.label;
        btn.addEventListener("click", function () {
          state.ageId = ag.id;
          ageWrap.querySelectorAll("button").forEach(function (b) {
            var on = b.dataset.age === state.ageId;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderMacCalculator();
        });
        ageWrap.appendChild(btn);
      });
    }

    /* Modifier chips */
    var mWrap = document.getElementById("macModChips");
    if (mWrap) {
      mWrap.innerHTML = "";
      MODIFIERS.forEach(function (m) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-chip";
        btn.setAttribute("aria-pressed", "false");
        btn.dataset.mod = m.id;
        btn.textContent = m.label;
        btn.addEventListener("click", function () {
          var next = !state.mods[m.id];
          state.mods[m.id] = next;
          if (next && m.excludes) state.mods[m.excludes] = false;
          mWrap.querySelectorAll("button").forEach(function (b) {
            var on = !!state.mods[b.dataset.mod];
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderMacCalculator();
        });
        mWrap.appendChild(btn);
      });
    }
  }

  function syncControls() {
    var vaInp = document.getElementById("sl_va");
    var coInp = document.getElementById("sl_co");
    var ovInp = document.getElementById("sl_over");
    if (vaInp) { vaInp.value = state.va; document.getElementById("vl_va").textContent = state.va.toFixed(1) + " L/min"; }
    if (coInp) { coInp.value = state.co; document.getElementById("vl_co").textContent = state.co.toFixed(1) + " L/min"; }
    if (ovInp) { ovInp.value = state.over; document.getElementById("vl_over").textContent = state.over.toFixed(1) + "x MAC"; }

    var sgBtn = document.getElementById("secondGasToggle");
    if (sgBtn) {
      sgBtn.classList.toggle("is-active", state.secondGas);
      sgBtn.setAttribute("aria-pressed", state.secondGas ? "true" : "false");
      sgBtn.textContent = "Second Gas Effect (with 70% N2O): " + (state.secondGas ? "On" : "Off");
    }

    document.querySelectorAll("#macPresets button").forEach(function (b, i) {
      var on = PRESETS[i] && PRESETS[i].id === state.presetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function init() {
    buildControls();
    syncControls();
    renderAll();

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
      window.PhysioTool.initQuiz({ questions: QUIZ });
    }

    /* Re-render SVG on theme or colour-blind mode changes */
    var obs = new MutationObserver(function () { renderSvg(); renderLegendAndReadout(); });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
