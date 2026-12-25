/* Neuromuscular Blockade and Quantitative TOF Monitor (App v2) */
(function () {
  "use strict";

  var DRUGS = [
    {
      id: "roc", name: "Rocuronium", group: "Aminosteroid (non-depolarising)",
      type: "nd", sugammadex: true, rescue16: true,
      onset: "60 to 90 s (0.6 to 1.2 mg/kg)", elim: "Hepatobiliary (minimal renal)",
      note: "Fast-onset aminosteroid competitive antagonist. Shows fade and post-tetanic facilitation; directly encapsulated by sugammadex."
    },
    {
      id: "vec", name: "Vecuronium", group: "Aminosteroid (non-depolarising)",
      type: "nd", sugammadex: true, rescue16: false,
      onset: "2 to 3 min (0.1 mg/kg)", elim: "Hepatic and renal",
      note: "Intermediate-acting aminosteroid with minimal cardiovascular effects. Reversible with sugammadex (2 or 4 mg/kg) or neostigmine."
    },
    {
      id: "atra", name: "Atracurium", group: "Benzylisoquinolinium (non-depolarising)",
      type: "nd", sugammadex: false, rescue16: false,
      onset: "2 to 3 min (0.5 mg/kg)", elim: "Hofmann degradation + ester hydrolysis",
      note: "Organ-independent elimination (useful in renal/hepatic failure). Can release histamine. NOT reversed by sugammadex."
    },
    {
      id: "cis", name: "Cisatracurium", group: "Benzylisoquinolinium (non-depolarising)",
      type: "nd", sugammadex: false, rescue16: false,
      onset: "3 to 4 min (0.15 mg/kg)", elim: "Mainly Hofmann degradation",
      note: "Single isomer of atracurium with organ-independent clearance and minimal histamine release. NOT reversed by sugammadex."
    },
    {
      id: "miva", name: "Mivacurium", group: "Benzylisoquinolinium (non-depolarising)",
      type: "nd", sugammadex: false, rescue16: false,
      onset: "2 to 3 min (0.2 mg/kg)", elim: "Plasma cholinesterase",
      note: "Short-acting non-depolarising agent metabolised by plasma cholinesterase. Prolonged in suxamethonium apnoea; NOT reversed by sugammadex."
    },
    {
      id: "sux1", name: "Suxamethonium (Phase I)", group: "Depolarising (Phase I)",
      type: "depol1", sugammadex: false, rescue16: false,
      onset: "45 to 60 s (1 to 1.5 mg/kg)", elim: "Plasma cholinesterase",
      note: "Persistent depolarising agonist: causes fasciculations, uniform depression of T1 to T4, NO fade (TOF ratio ~100%), and NO post-tetanic facilitation. Neostigmine PROLONGS Phase I block."
    },
    {
      id: "sux2", name: "Suxamethonium (Phase II)", group: "Depolarising (Phase II desensitisation)",
      type: "depol2", sugammadex: false, rescue16: false,
      onset: "After repeated boluses or infusion", elim: "Plasma cholinesterase",
      note: "Repeated doses cause receptor desensitisation, producing a non-depolarising-like pattern with fade (TOF ratio <100%) and slow, unpredictable recovery."
    }
  ];

  var MODES = [
    { id: "tof", label: "Train-of-Four (2 Hz)" },
    { id: "ptc", label: "Tetanic (50 Hz) + PTC" },
    { id: "dbs", label: "Double-Burst (DBS 3,3)" }
  ];

  var STAGES = [
    { id: "base",     label: "Baseline (0%)",       occ: 0 },
    { id: "safe",     label: "Safe recovery (60%)", occ: 60 },
    { id: "shallow",  label: "Shallow fade (78%)",  occ: 78 },
    { id: "moderate", label: "Moderate (85%)",      occ: 85 },
    { id: "deep",     label: "Deep / PTC (95%)",    occ: 95 },
    { id: "profound", label: "Profound (99%)",      occ: 99 }
  ];

  var QUIZ = [
    {
      prompt: "Approximately what percentage of postsynaptic nicotinic acetylcholine receptors must be occupied before the fourth twitch (T4) of a Train-of-Four disappears?",
      options: [
        "25% to 30%",
        "50% to 55%",
        "75% to 80%",
        "98% to 100%"
      ],
      answer: 2,
      explain: "Because of the large neuromuscular margin of safety (iceberg phenomenon), around 70% to 75% of receptors can be blocked with normal single twitches; T4 disappears at ~75% to 80% occupancy, T3 at ~80% to 85%, T2 at ~85% to 90%, and T1 at ~90% to 95%."
    },
    {
      prompt: "According to the Association of Anaesthetists Monitoring Guidelines (2021), what quantitative TOF ratio at the adductor pollicis confirms safe recovery before extubation?",
      options: [
        "TOF ratio >= 0.70 (70%)",
        "TOF ratio >= 0.80 (80%)",
        "TOF ratio >= 0.90 (90%)",
        "Any 4 visible twitches on qualitative stimulation"
      ],
      answer: 2,
      explain: "A quantitative TOF ratio of at least 0.90 (90%) at the adductor pollicis is required before extubation to prevent residual neuromuscular blockade, airway obstruction and aspiration."
    },
    {
      prompt: "A patient receives suxamethonium 1.5 mg/kg for rapid sequence induction. What TOF pattern is seen during a partial Phase I block?",
      options: [
        "Marked fade with TOF ratio < 50% and strong post-tetanic facilitation",
        "Uniform depression of T1 to T4, NO fade (TOF ratio ~100%), and NO post-tetanic facilitation",
        "Loss of T1 first while T4 remains 100%",
        "Complete reversal within 30 seconds after neostigmine"
      ],
      answer: 1,
      explain: "Phase I depolarising block reduces all four twitches equally without fade (TOF ratio remains ~100%) and shows no post-tetanic facilitation. Neostigmine inhibits plasma cholinesterase and prolongs Phase I block."
    },
    {
      prompt: "A patient paralysed with rocuronium has a TOF count of 0 and a Post-Tetanic Count (PTC) of 2. What is the correct sugammadex dose for reversal?",
      options: [
        "2 mg/kg",
        "4 mg/kg",
        "16 mg/kg",
        "Sugammadex cannot be given until TOF count reaches 2"
      ],
      answer: 1,
      explain: "Deep rocuronium block (TOF count 0 with PTC 1 to 2) requires sugammadex 4 mg/kg. Moderate block (TOF count >= 2) uses 2 mg/kg, and 16 mg/kg is reserved for immediate rescue after 1.2 mg/kg rocuronium."
    },
    {
      prompt: "A patient with end-stage renal failure receives cisatracurium and has a TOF count of 1 at the end of surgery. Which reversal strategy is appropriate?",
      options: [
        "Give sugammadex 4 mg/kg immediately",
        "Wait for TOF count to reach at least 2 (ideally 3 to 4), then give neostigmine with glycopyrrolate",
        "Give neostigmine alone without an antimuscarinic",
        "Give suxamethonium to displace cisatracurium"
      ],
      answer: 1,
      explain: "Sugammadex does NOT bind benzylisoquinoliniums (atracurium, cisatracurium, mivacurium). Because neostigmine has a ceiling effect in deep block, wait until TOF count is >= 2 (ideally 3 to 4) and pair neostigmine with glycopyrrolate."
    },
    {
      prompt: "Why is glycopyrrolate co-administered with neostigmine during reversal of non-depolarising neuromuscular blockade?",
      options: [
        "To block nicotinic receptors and speed onset",
        "To prevent muscarinic side effects such as bradycardia, bronchospasm and salivation",
        "To encapsulate rocuronium in plasma",
        "To prevent suxamethonium-induced hyperkalaemia"
      ],
      answer: 1,
      explain: "Neostigmine raises ACh at both nicotinic and muscarinic synapses. Glycopyrrolate (an antimuscarinic that does not cross the blood-brain barrier) blocks muscarinic bradycardia, salivation and bronchoconstriction while matching neostigmine's onset profile."
    },
    {
      prompt: "Why does atracurium remain reliable in patients with combined hepatic and renal failure?",
      options: [
        "It is exhaled unchanged via the lungs",
        "It undergoes spontaneous Hofmann degradation and non-specific ester hydrolysis",
        "It is cleared exclusively by red blood cell dialysis",
        "It is reversed by endogenous sugammadex"
      ],
      answer: 1,
      explain: "Atracurium (and cisatracurium) undergoes spontaneous temperature- and pH-dependent Hofmann degradation in plasma plus ester hydrolysis, making elimination independent of hepatic or renal function."
    }
  ];

  var state = {
    drugId: "roc",
    mode: "tof",
    occ: 85,
    pulseIdx: -1,
    reversalMsg: null,
    reversalTone: "info"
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

  function currentDrug() {
    return DRUGS.filter(function (d) { return d.id === state.drugId; })[0] || DRUGS[0];
  }

  /* Compute T1..T4 heights (0..100%), TOF count, TOF ratio (0..100 or null), PTC (0..15) */
  function computeMetrics(occ, drug) {
    var t1, t2, t3, t4, tofCount, tofRatio, ptc;

    if (drug.type === "depol1") {
      /* Phase I depolarising: uniform depression, NO fade, NO post-tetanic facilitation */
      var h;
      if (occ <= 70) {
        h = 100;
      } else if (occ >= 95) {
        h = 0;
      } else {
        h = Math.round(100 * (1 - (occ - 70) / 25));
      }
      t1 = t2 = t3 = t4 = h;
      tofCount = h > 3 ? 4 : 0;
      tofRatio = h > 3 ? 100 : null;
      ptc = h > 3 ? 15 : 0;
    } else {
      /* Non-depolarising (or Phase II desensitisation): classic 75% to 95% fade progression */
      function twitch(o, start, zero) {
        if (o <= start) return 100;
        if (o >= zero) return 0;
        return Math.round(100 * (1 - (o - start) / (zero - start)));
      }
      t1 = twitch(occ, 72, 93);
      t2 = twitch(occ, 69, 89);
      t3 = twitch(occ, 66, 85);
      t4 = twitch(occ, 62, 81);

      var arr = [t1, t2, t3, t4];
      tofCount = arr.filter(function (x) { return x > 2; }).length;
      tofRatio = tofCount === 4 ? Math.min(100, Math.round((t4 / Math.max(1, t1)) * 100)) : null;

      if (tofCount > 0) {
        ptc = 15;
      } else if (occ >= 98) {
        ptc = 0;
      } else {
        /* 93% -> PTC ~9, 95% -> PTC ~3, 97% -> PTC ~1 */
        ptc = Math.max(0, Math.round((98 - occ) * 2.2));
      }
    }

    var status, badgeCol;
    if (tofCount === 4 && tofRatio !== null && tofRatio >= 90 && t1 >= 90) {
      status = "SAFE TO EXTUBATE (TOF ratio >= 90%)";
      badgeCol = isDark() ? "#60a5fa" : "#1d4ed8";
    } else if (drug.type === "depol1" && tofCount === 4 && t1 < 90) {
      status = "PARTIAL PHASE I BLOCK (uniform depression, no fade)";
      badgeCol = isDark() ? "#fb923c" : "#c2410c";
    } else if (tofCount === 4) {
      status = "SHALLOW BLOCK / RESIDUAL FADE (DO NOT EXTUBATE)";
      badgeCol = isDark() ? "#fb923c" : "#c2410c";
    } else if (tofCount >= 1) {
      status = "MODERATE BLOCK (TOF count " + tofCount + ")";
      badgeCol = isDark() ? "#fb923c" : "#c2410c";
    } else if (ptc >= 1) {
      status = "DEEP BLOCK (TOF 0, PTC " + ptc + ")";
      badgeCol = isDark() ? "#e879f9" : "#a21caf";
    } else {
      status = "INTENSE / PROFOUND BLOCK (TOF 0, PTC 0)";
      badgeCol = isDark() ? "#e879f9" : "#a21caf";
    }

    return { t: [t1, t2, t3, t4], tofCount: tofCount, tofRatio: tofRatio, ptc: ptc, status: status, badgeCol: badgeCol };
  }

  function renderSvg() {
    var svg = document.getElementById("nmbSvg");
    if (!svg) return;
    var ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";

    var drug = currentDrug();
    var m = computeMetrics(state.occ, drug);
    var dark = isDark();

    var bgScreen = dark ? "#0f172a" : "#f8fafc";
    var borderCol = dark ? "#334155" : "#cbd5e1";
    var textCol = dark ? "#f1f5f9" : "#0f172a";
    var muted = dark ? "#94a3b8" : "#475569";
    var blue = dark ? "#60a5fa" : "#1d4ed8";
    var orange = dark ? "#fb923c" : "#c2410c";
    var mag = dark ? "#e879f9" : "#a21caf";

    var compact = window.innerWidth <= 540;
    var W = compact ? 340 : 680, H = compact ? 476 : 340; /* S-213: extra room for the two-line tetanus caption on phones */
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var fsSm = compact ? "14.5" : "10.5";
    var fsMd = compact ? "15" : "11.5";
    var fsLg = compact ? "14" : "12";

    /* Outer monitor bezel */
    var bezel = document.createElementNS(ns, "rect");
    bezel.setAttribute("x", "4"); bezel.setAttribute("y", "4");
    bezel.setAttribute("width", String(W - 8)); bezel.setAttribute("height", String(H - 8));
    bezel.setAttribute("rx", "12"); bezel.setAttribute("fill", bgScreen);
    bezel.setAttribute("stroke", borderCol); bezel.setAttribute("stroke-width", "1.5");
    svg.appendChild(bezel);

    /* Status banner inside monitor */
    var stBg = document.createElementNS(ns, "rect");
    stBg.setAttribute("x", compact ? "12" : "20"); stBg.setAttribute("y", compact ? "12" : "18");
    stBg.setAttribute("width", String(W - (compact ? 24 : 40))); var stLines = [m.status];
    if (compact && m.status.length > 36) {
      var cut = m.status.indexOf(" (");
      if (cut < 0) cut = m.status.lastIndexOf(" ", 36);
      if (cut > 0) stLines = [m.status.slice(0, cut), m.status.slice(cut + 1)];
    }
    stBg.setAttribute("height", stLines.length > 1 ? "44" : (compact ? "32" : "30"));
    stBg.setAttribute("rx", "6");
    stBg.setAttribute("fill", dark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.05)");
    stBg.setAttribute("stroke", m.badgeCol); stBg.setAttribute("stroke-width", "1.4");
    svg.appendChild(stBg);

    var stTxt = document.createElementNS(ns, "text");
    stTxt.setAttribute("x", String(W / 2)); stTxt.setAttribute("y", stLines.length > 1 ? "30" : (compact ? "33" : "38"));
    stTxt.setAttribute("text-anchor", "middle"); stTxt.setAttribute("font-size", compact ? "13" : "12");
    stTxt.setAttribute("font-weight", "700"); stTxt.setAttribute("fill", m.badgeCol);
    if (stLines.length > 1) {
      stLines.forEach(function (ln, li) {
        var ts = document.createElementNS(ns, "tspan");
        ts.setAttribute("x", String(W / 2));
        if (li > 0) ts.setAttribute("dy", "16");
        ts.textContent = ln;
        stTxt.appendChild(ts);
      });
    } else {
      stTxt.textContent = m.status;
    }
    svg.appendChild(stTxt);

    /* Twitch panel */
    var pL = compact ? 48 : 56, pT = compact ? 60 : 72, pW = compact ? 276 : 360, pH = compact ? 152 : 168;
    var baseY = pT + pH;

    /* 100% and 90% reference lines */
    [100, 90, 50, 0].forEach(function (pct) {
      var y = baseY - (pct / 100) * pH;
      var l = document.createElementNS(ns, "line");
      l.setAttribute("x1", pL); l.setAttribute("x2", pL + pW);
      l.setAttribute("y1", y); l.setAttribute("y2", y);
      l.setAttribute("stroke", pct === 90 ? blue : (pct === 0 ? muted : borderCol));
      l.setAttribute("stroke-width", pct === 90 ? "1.4" : "1");
      if (pct === 90 || pct === 50) l.setAttribute("stroke-dasharray", "4 3");
      svg.appendChild(l);

      var lb = document.createElementNS(ns, "text");
      lb.setAttribute("x", pL - 6); lb.setAttribute("y", compact && pct === 100 ? y + 1 : (compact && pct === 90 ? y + 8 : y + 4.5));
      lb.setAttribute("text-anchor", "end"); lb.setAttribute("font-size", fsSm);
      lb.setAttribute("fill", pct === 90 ? blue : muted);
      lb.textContent = pct + "%";
      svg.appendChild(lb);
    });

    if (state.mode === "tof") {
      var barW = compact ? 44 : 54, gap = compact ? 22 : 28;
      for (var i = 0; i < 4; i++) {
        var bx = pL + (compact ? 16 : 22) + i * (barW + gap);
        var val = m.t[i];
        var bh = (val / 100) * pH;
        var col = (m.tofCount === 4 && m.tofRatio >= 90 && m.t[0] >= 90) ? blue : (val > 0 ? orange : muted);
        var isPulsing = state.pulseIdx === i;

        var rect = document.createElementNS(ns, "rect");
        rect.setAttribute("x", bx);
        rect.setAttribute("y", baseY - bh);
        rect.setAttribute("width", barW);
        rect.setAttribute("height", Math.max(2, bh));
        rect.setAttribute("rx", "4");
        rect.setAttribute("fill", val > 0 ? col : "none");
        rect.setAttribute("stroke", isPulsing ? textCol : col);
        rect.setAttribute("stroke-width", isPulsing ? "3" : "1.8");
        if (val === 0) rect.setAttribute("stroke-dasharray", "3 3");
        svg.appendChild(rect);

        var vLbl = document.createElementNS(ns, "text");
        vLbl.setAttribute("x", bx + barW / 2);
        vLbl.setAttribute("y", Math.max(pT + 12, baseY - bh - 6));
        vLbl.setAttribute("text-anchor", "middle");
        vLbl.setAttribute("font-size", compact ? "14.5" : "11"); vLbl.setAttribute("font-weight", "700");
        vLbl.setAttribute("fill", textCol);
        vLbl.textContent = val + "%";
        svg.appendChild(vLbl);

        var xLbl = document.createElementNS(ns, "text");
        xLbl.setAttribute("x", bx + barW / 2); xLbl.setAttribute("y", baseY + 18);
        xLbl.setAttribute("text-anchor", "middle");
        xLbl.setAttribute("font-size", compact ? "15" : "12"); xLbl.setAttribute("font-weight", "700");
        xLbl.setAttribute("fill", textCol);
        xLbl.textContent = "T" + (i + 1);
        svg.appendChild(xLbl);
      }
      var capTof = document.createElementNS(ns, "text");
      capTof.setAttribute("x", pL + pW / 2); capTof.setAttribute("y", baseY + 38);
      capTof.setAttribute("text-anchor", "middle"); capTof.setAttribute("font-size", fsSm);
      capTof.setAttribute("fill", muted);
      capTof.textContent = compact ? "TOF: 4 pulses at 2 Hz (every 0.5 s)" : "Train-of-Four: 4 supramaximal pulses at 2 Hz (every 0.5 s)";
      svg.appendChild(capTof);
    } else if (state.mode === "ptc") {
      /* 50 Hz tetanic block on left, then post-tetanic 1 Hz twitches */
      var tetH = drug.type === "depol1" ? (m.t[0] / 100) * pH : Math.max(m.t[0] > 0 ? 35 : 0, (m.t[0] / 100) * pH);
      var tetEndH = drug.type === "depol1" ? tetH : tetH * 0.45;
      var tetPoly = document.createElementNS(ns, "polygon");
      var tx1 = pL + (compact ? 6 : 12), tx2 = pL + (compact ? 84 : 106);
      tetPoly.setAttribute("points", tx1 + "," + baseY + " " + tx1 + "," + (baseY - tetH) + " " + tx2 + "," + (baseY - tetEndH) + " " + tx2 + "," + baseY);
      tetPoly.setAttribute("fill", drug.type === "depol1" ? orange : mag);
      tetPoly.setAttribute("fill-opacity", "0.35");
      tetPoly.setAttribute("stroke", drug.type === "depol1" ? orange : mag);
      tetPoly.setAttribute("stroke-width", "2");
      svg.appendChild(tetPoly);

      var tetLbl = document.createElementNS(ns, "text");
      tetLbl.setAttribute("x", (tx1 + tx2) / 2); tetLbl.setAttribute("y", baseY + 18);
      tetLbl.setAttribute("text-anchor", "middle"); tetLbl.setAttribute("font-size", compact ? "14.5" : "11");
      tetLbl.setAttribute("font-weight", "700"); tetLbl.setAttribute("fill", textCol);
      tetLbl.textContent = "50 Hz (5 s)";
      svg.appendChild(tetLbl);

      /* Post-tetanic 1 Hz twitches (up to 10 shown) */
      var shown = Math.min(10, m.ptc);
      for (var k = 0; k < 10; k++) {
        var px = pL + (compact ? 100 + k * 17 : 130 + k * 22);
        var has = k < shown;
        var ph = has ? Math.max(14, (1 - k / 12) * pH * (m.tofCount > 0 ? 0.85 : 0.48)) : 2;
        var pr = document.createElementNS(ns, "rect");
        pr.setAttribute("x", px); pr.setAttribute("y", baseY - ph);
        pr.setAttribute("width", compact ? "10" : "12"); pr.setAttribute("height", ph);
        pr.setAttribute("rx", "2");
        pr.setAttribute("fill", has ? blue : "none");
        pr.setAttribute("stroke", has ? blue : borderCol);
        svg.appendChild(pr);
      }

      var ptcLbl = document.createElementNS(ns, "text");
      ptcLbl.setAttribute("x", compact ? pL + 181 : pL + 236); ptcLbl.setAttribute("y", baseY + 18);
      ptcLbl.setAttribute("text-anchor", "middle"); ptcLbl.setAttribute("font-size", compact ? "14.5" : "11");
      ptcLbl.setAttribute("font-weight", "700"); ptcLbl.setAttribute("fill", textCol);
      ptcLbl.textContent = drug.type === "depol1" ? "No facilitation (Phase I)" : "1 Hz twitches (PTC = " + m.ptc + ")";
      svg.appendChild(ptcLbl);

      var capPtc = document.createElementNS(ns, "text");
      capPtc.setAttribute("x", pL + pW / 2); capPtc.setAttribute("y", baseY + 38);
      capPtc.setAttribute("text-anchor", "middle"); capPtc.setAttribute("font-size", compact ? "14.5" : "11");
      capPtc.setAttribute("fill", muted);
      if (compact) {
        /* S-213: wrap the caption onto two lines so it stays inside the drawing on phones */
        [["50 Hz tetanus (5 s), 3 s pause,", 0], ["then 1 Hz post-tetanic count", 17]].forEach(function (ln) {
          var ts = document.createElementNS(ns, "tspan");
          ts.setAttribute("x", pL + pW / 2); ts.setAttribute("dy", ln[1] ? String(ln[1]) : "0");
          ts.textContent = ln[0]; capPtc.appendChild(ts);
        });
      } else {
        capPtc.textContent = "50 Hz tetanus (5 s), 3 s pause, then 1 Hz post-tetanic count";
      }
      svg.appendChild(capPtc);
    } else {
      /* Double-Burst Stimulation (DBS 3,3) */
      var b1 = m.t[0];
      var b2 = drug.type === "depol1" ? m.t[0] : m.t[3];
      var bursts = [
        { label: "Burst 1 (3 x 50 Hz)", val: b1, x: pL + (compact ? 36 : 56) },
        { label: "Burst 2 (750 ms later)", val: b2, x: pL + (compact ? 166 : 216) }
      ];
      bursts.forEach(function (b) {
        var bh = (b.val / 100) * pH;
        var col = b1 >= 90 && b2 >= 81 ? blue : orange;
        var r = document.createElementNS(ns, "rect");
        r.setAttribute("x", b.x); r.setAttribute("y", baseY - bh);
        r.setAttribute("width", compact ? "72" : "78"); r.setAttribute("height", Math.max(2, bh));
        r.setAttribute("rx", "5");
        r.setAttribute("fill", b.val > 0 ? col : "none");
        r.setAttribute("stroke", col); r.setAttribute("stroke-width", "2");
        svg.appendChild(r);

        var vt = document.createElementNS(ns, "text");
        vt.setAttribute("x", b.x + (compact ? 36 : 39)); vt.setAttribute("y", Math.max(pT + 12, baseY - bh - 6));
        vt.setAttribute("text-anchor", "middle"); vt.setAttribute("font-size", compact ? "15" : "12");
        vt.setAttribute("font-weight", "700"); vt.setAttribute("fill", textCol);
        vt.textContent = b.val + "%";
        svg.appendChild(vt);

        var bt = document.createElementNS(ns, "text");
        bt.setAttribute("x", b.x + (compact ? 36 : 39)); bt.setAttribute("y", baseY + 18);
        bt.setAttribute("text-anchor", "middle"); bt.setAttribute("font-size", compact ? "14.5" : "11");
        bt.setAttribute("font-weight", "700"); bt.setAttribute("fill", textCol);
        bt.textContent = compact ? b.label.split(" (")[0] : b.label; /* phones: short labels so Burst 1 and Burst 2 do not collide */
        svg.appendChild(bt);
      });
      var capDbs = document.createElementNS(ns, "text");
      capDbs.setAttribute("x", pL + pW / 2); capDbs.setAttribute("y", baseY + (compact ? 36 : 38));
      capDbs.setAttribute("text-anchor", "middle"); capDbs.setAttribute("font-size", compact ? "12" : "11");
      capDbs.setAttribute("fill", muted);
      /* Wrap the caption so it stays inside the drawing on phones and inside the left panel on desktop */
      var dbsLines = compact
        ? ["DBS (3,3): 3 x 50 Hz bursts, 750 ms apart", "Tactile fade is easier to feel than TOF,", "but quantitative TOF >=90% remains gold standard"]
        : ["DBS (3,3): tactile fade is easier to feel than TOF,", "but quantitative TOF >=90% remains gold standard"];
      dbsLines.forEach(function (ln, li) {
        var ts = document.createElementNS(ns, "tspan");
        ts.setAttribute("x", String(pL + pW / 2));
        ts.setAttribute("dy", li === 0 ? "0" : (compact ? "14" : "14"));
        ts.textContent = ln;
        capDbs.appendChild(ts);
      });
      svg.appendChild(capDbs);
    }

    /* Receptor Occupancy "Iceberg" Gauge (right on desktop, stacked below on phone) */
    var gx = compact ? 36 : 468, gy = compact ? 306 : 72, gw = compact ? 42 : 44, gh = compact ? 112 : 186;
    var gTitle = document.createElementNS(ns, "text");
    gTitle.setAttribute("x", compact ? 170 : 554); gTitle.setAttribute("y", compact ? 294 : 66);
    gTitle.setAttribute("text-anchor", "middle"); gTitle.setAttribute("font-size", fsMd);
    gTitle.setAttribute("font-weight", "700"); gTitle.setAttribute("fill", textCol);
    gTitle.textContent = "nAChR Occupancy (" + state.occ + "%)";
    svg.appendChild(gTitle);

    /* Background gauge */
    var gBg = document.createElementNS(ns, "rect");
    gBg.setAttribute("x", gx); gBg.setAttribute("y", gy);
    gBg.setAttribute("width", gw); gBg.setAttribute("height", gh);
    gBg.setAttribute("rx", "6"); gBg.setAttribute("fill", dark ? "#1e293b" : "#e2e8f0");
    gBg.setAttribute("stroke", borderCol);
    svg.appendChild(gBg);

    /* Margin of safety band (75% to 95%) */
    var y95 = gy + (1 - 0.95) * gh;
    var y75 = gy + (1 - 0.75) * gh;
    var band = document.createElementNS(ns, "rect");
    band.setAttribute("x", gx); band.setAttribute("y", y95);
    band.setAttribute("width", gw); band.setAttribute("height", y75 - y95);
    band.setAttribute("fill", orange); band.setAttribute("fill-opacity", "0.22");
    svg.appendChild(band);

    /* Fill up to state.occ */
    var fillH = (state.occ / 100) * gh;
    var fillCol = state.occ >= 93 ? mag : (state.occ >= 75 ? orange : blue);
    var gFill = document.createElementNS(ns, "rect");
    gFill.setAttribute("x", gx); gFill.setAttribute("y", gy + gh - fillH);
    gFill.setAttribute("width", gw); gFill.setAttribute("height", fillH);
    gFill.setAttribute("rx", "4"); gFill.setAttribute("fill", fillCol);
    gFill.setAttribute("fill-opacity", "0.85");
    svg.appendChild(gFill);

    /* Annotations to the right of gauge */
    var ann = [
      { pct: 95, txt: "95%: T1 lost (PTC)", col: mag },
      { pct: 75, txt: "75%: Margin of safety", col: orange },
      { pct: 0,  txt: "0%: All receptors free", col: muted }
    ];
    ann.forEach(function (a) {
      var ay = gy + (1 - a.pct / 100) * gh;
      var tick = document.createElementNS(ns, "line");
      tick.setAttribute("x1", gx + gw); tick.setAttribute("x2", gx + gw + 6);
      tick.setAttribute("y1", ay); tick.setAttribute("y2", ay);
      tick.setAttribute("stroke", a.col); tick.setAttribute("stroke-width", "1.5");
      svg.appendChild(tick);

      var at = document.createElementNS(ns, "text");
      at.setAttribute("x", gx + gw + 10); at.setAttribute("y", ay + 4.5);
      at.setAttribute("font-size", fsSm); at.setAttribute("font-weight", "600");
      at.setAttribute("fill", a.col);
      at.textContent = a.txt;
      svg.appendChild(at);
    });

    /* Live occupancy value under gauge */
    var occTxt = document.createElementNS(ns, "text");
    occTxt.setAttribute("x", gx + gw / 2); occTxt.setAttribute("y", gy + gh + 20);
    occTxt.setAttribute("text-anchor", "middle"); occTxt.setAttribute("font-size", "14");
    occTxt.setAttribute("font-weight", "700"); occTxt.setAttribute("fill", fillCol);
    occTxt.textContent = state.occ + "%";
    svg.appendChild(occTxt);

    var iceNote = document.createElementNS(ns, "text");
    iceNote.setAttribute("x", compact ? 170 : 554); iceNote.setAttribute("y", compact ? gy + gh + 44 : gy + gh + 40);
    iceNote.setAttribute("text-anchor", "middle"); iceNote.setAttribute("font-size", fsSm);
    iceNote.setAttribute("fill", muted);
    iceNote.textContent = "Iceberg: 70%+ blocked before T1 falls";
    svg.appendChild(iceNote);
  }

  function renderReadoutAndExplain() {
    var drug = currentDrug();
    var m = computeMetrics(state.occ, drug);

    var ro = document.getElementById("nmbReadout");
    if (ro) {
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">TOF Count</span><span class="pt-stat-val">' + m.tofCount + ' / 4</span><span class="pt-stat-sub">2 Hz supramaximal</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">TOF Ratio (T4/T1)</span><span class="pt-stat-val">' + (m.tofRatio !== null ? m.tofRatio + '%' : 'N/A') + '</span><span class="pt-stat-sub">extubate >= 90%</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Post-Tetanic Count</span><span class="pt-stat-val">' + (m.tofCount === 0 ? m.ptc : 'N/A (TOF > 0)') + '</span><span class="pt-stat-sub">' + (drug.type === "depol1" ? 'no facilitation' : 'deep block gauge') + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Receptor Occupancy</span><span class="pt-stat-val">' + state.occ + '%</span><span class="pt-stat-sub">margin: 75% to 95%</span></div>';
    }

    var revLog = document.getElementById("nmbReversalLog");
    if (revLog) {
      if (state.reversalMsg) {
        revLog.innerHTML = '<div class="pt-callout' + (state.reversalTone === "warn" ? ' pt-callout--warn' : '') + '">' + state.reversalMsg + '</div>';
      } else {
        revLog.innerHTML = "";
      }
    }

    var exp = document.getElementById("nmbExplain");
    if (exp) {
      var recText;
      if (drug.type === "depol1") {
        recText = "<strong>Reversal rule (Suxamethonium Phase I):</strong> wait for spontaneous plasma cholinesterase hydrolysis. Do <strong>not</strong> give neostigmine (it inhibits plasma cholinesterase and prolongs the block) and sugammadex has no effect.";
      } else if (drug.sugammadex) {
        if (m.tofCount === 0 && m.ptc >= 1) {
          recText = "<strong>Reversal options at deep block (PTC " + m.ptc + "):</strong> <strong>Sugammadex 4 mg/kg</strong> reverses deep " + drug.name.toLowerCase() + " block rapidly. Neostigmine is ineffective here (wait until TOF count >= 2).";
        } else if (m.tofCount === 0 && m.ptc === 0) {
          recText = "<strong>Reversal options at profound block (PTC 0):</strong> " + (drug.rescue16 ? "<strong>Sugammadex 16 mg/kg</strong> is reserved for immediate rescue ~3 min after 1.2 mg/kg rocuronium RSI." : "Wait for PTC >= 1 for sugammadex 4 mg/kg, or TOF >= 2 for neostigmine.");
        } else if (m.tofCount >= 2 && (m.tofRatio === null || m.tofRatio < 90)) {
          recText = "<strong>Reversal options at TOF count " + m.tofCount + ":</strong> <strong>Sugammadex 2 mg/kg</strong> OR <strong>neostigmine 50 micrograms/kg (max 5 mg) + glycopyrrolate 10 micrograms/kg</strong>.";
        } else if (m.tofCount === 1) {
          recText = "<strong>Reversal options at TOF count 1:</strong> <strong>Sugammadex 4 mg/kg</strong> (or wait for T2 to use 2 mg/kg or neostigmine + glycopyrrolate).";
        } else {
          recText = "<strong>Recovered (TOF ratio >= 90%):</strong> safe threshold for extubation met (Association of Anaesthetists 2021).";
        }
      } else {
        recText = "<strong>Reversal options (" + drug.name + "):</strong> <strong>Sugammadex does NOT work</strong> on benzylisoquinoliniums or Phase II suxamethonium. " +
          (m.tofCount >= 2 && (m.tofRatio === null || m.tofRatio < 90)
            ? "TOF count is " + m.tofCount + ", so <strong>neostigmine + glycopyrrolate</strong> can be given."
            : m.tofCount < 2
              ? "Wait for spontaneous recovery to at least <strong>TOF count >= 2</strong> before giving neostigmine + glycopyrrolate."
              : "TOF ratio is >= 90% (safe recovery).");
      }

      exp.innerHTML =
        '<div class="card-title">' + drug.name + '</div>' +
        '<p><span class="pt-badge">' + drug.group + '</span></p>' +
        '<p>' + drug.note + '</p>' +
        '<ul>' +
          '<li><strong>Typical onset:</strong> ' + drug.onset + '</li>' +
          '<li><strong>Elimination:</strong> ' + drug.elim + '</li>' +
          '<li><strong>Sugammadex reversible:</strong> ' + (drug.sugammadex ? 'Yes (aminosteroid)' : 'No') + '</li>' +
        '</ul>' +
        '<div class="pt-callout">' + recText + '</div>' +
        '<p class="ds-small" style="margin-top:8px;color:var(--muted);">Teaching simulator grounded in Association of Anaesthetists Monitoring Guidelines (2021) and BNF. Always confirm drug dosing locally.</p>';
    }
  }

  function renderAll() {
    renderSvg();
    renderReadoutAndExplain();
  }

  function syncSlider() {
    var sl = document.getElementById("sl_occ");
    var vl = document.getElementById("vl_occ");
    if (sl) sl.value = state.occ;
    if (vl) vl.textContent = state.occ + "%";
  }

  function triggerPulse() {
    if (state.mode !== "tof") {
      renderSvg();
      return;
    }
    var i = 0;
    function step() {
      state.pulseIdx = i;
      renderSvg();
      i += 1;
      if (i < 4) setTimeout(step, 260);
      else setTimeout(function () { state.pulseIdx = -1; renderSvg(); }, 320);
    }
    step();
  }

  function buildControls() {
    /* Drugs */
    var dWrap = document.getElementById("nmbDrugs");
    if (dWrap) {
      dWrap.innerHTML = "";
      DRUGS.forEach(function (d) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-btn" + (state.drugId === d.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.drugId === d.id ? "true" : "false");
        btn.textContent = d.name;
        btn.addEventListener("click", function () {
          state.drugId = d.id;
          state.reversalMsg = null;
          dWrap.querySelectorAll("button").forEach(function (b, idx) {
            var on = DRUGS[idx].id === state.drugId;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderAll();
        });
        dWrap.appendChild(btn);
      });
    }

    /* Modes */
    var mWrap = document.getElementById("nmbModeBtns");
    if (mWrap) {
      mWrap.innerHTML = "";
      MODES.forEach(function (md) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-chip" + (state.mode === md.id ? " is-active" : "");
        btn.setAttribute("aria-pressed", state.mode === md.id ? "true" : "false");
        btn.textContent = md.label;
        btn.addEventListener("click", function () {
          state.mode = md.id;
          mWrap.querySelectorAll("button").forEach(function (b, idx) {
            var on = MODES[idx].id === state.mode;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          renderAll();
        });
        mWrap.appendChild(btn);
      });
    }

    /* Stages */
    var stWrap = document.getElementById("nmbStages");
    if (stWrap) {
      stWrap.innerHTML = "";
      STAGES.forEach(function (st) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-btn pt-btn--secondary";
        btn.textContent = st.label;
        btn.addEventListener("click", function () {
          state.occ = st.occ;
          state.reversalMsg = null;
          syncSlider();
          renderAll();
        });
        stWrap.appendChild(btn);
      });
    }

    /* Occupancy slider */
    var sl = document.getElementById("sl_occ");
    if (sl) {
      sl.addEventListener("input", function () {
        state.occ = Number(sl.value);
        state.reversalMsg = null;
        syncSlider();
        renderAll();
      });
    }

    /* Stimulate button */
    var stimBtn = document.getElementById("nmbStimBtn");
    if (stimBtn) stimBtn.addEventListener("click", triggerPulse);

    /* Sugammadex */
    var sugBtn = document.getElementById("btnSugammadex");
    if (sugBtn) {
      sugBtn.addEventListener("click", function () {
        var drug = currentDrug();
        var m = computeMetrics(state.occ, drug);
        if (!drug.sugammadex) {
          state.reversalTone = "warn";
          state.reversalMsg = "<strong>No effect with Sugammadex:</strong> sugammadex only encapsulates aminosteroids (rocuronium and vecuronium). It has zero activity against " + drug.name + ".";
          renderAll();
          return;
        }
        if (m.tofCount === 4 && m.tofRatio >= 90 && m.t[0] >= 90) {
          state.reversalTone = "info";
          state.reversalMsg = "<strong>Already recovered:</strong> TOF ratio is already >= 90%, so sugammadex is not required.";
          renderAll();
          return;
        }
        var doseNote;
        if (m.tofCount === 0 && m.ptc === 0) {
          doseNote = drug.rescue16
            ? "<strong>Sugammadex 16 mg/kg (immediate rescue):</strong> encapsulates rocuronium rapidly (~3 min after 1.2 mg/kg RSI dose). Receptor occupancy drops to safe recovery (TOF ratio >= 90%)."
            : "<strong>Profound vecuronium block:</strong> 16 mg/kg immediate rescue is licensed for rocuronium only; wait for PTC >= 1 for 4 mg/kg.";
          if (!drug.rescue16) {
            state.reversalTone = "warn";
            state.reversalMsg = doseNote;
            renderAll();
            return;
          }
        } else if (m.tofCount <= 1) {
          doseNote = "<strong>Sugammadex 4 mg/kg (deep block, PTC " + m.ptc + "):</strong> encapsulates " + drug.name.toLowerCase() + " molecules in plasma, creating a gradient out of the NMJ. TOF ratio recovers to >= 90%.";
        } else {
          doseNote = "<strong>Sugammadex 2 mg/kg (moderate block, TOF count " + m.tofCount + "):</strong> rapidly reverses " + drug.name.toLowerCase() + " to TOF ratio >= 90%.";
        }
        state.occ = 45;
        state.reversalTone = "info";
        state.reversalMsg = doseNote;
        syncSlider();
        renderAll();
      });
    }

    /* Neostigmine + Glycopyrrolate */
    var neoBtn = document.getElementById("btnNeostigmine");
    if (neoBtn) {
      neoBtn.addEventListener("click", function () {
        var drug = currentDrug();
        var m = computeMetrics(state.occ, drug);
        if (drug.type === "depol1") {
          state.occ = Math.min(98, state.occ + 8);
          state.reversalTone = "warn";
          state.reversalMsg = "<strong>Harmful in Phase I Suxamethonium:</strong> neostigmine inhibits plasma cholinesterase as well as acetylcholinesterase, <strong>prolonging</strong> Phase I depolarising block!";
          syncSlider();
          renderAll();
          return;
        }
        if (m.tofCount < 2) {
          state.reversalTone = "warn";
          state.reversalMsg = "<strong>Too deep for Neostigmine (ceiling effect):</strong> TOF count is " + m.tofCount + ". Wait until at least <strong>TOF count >= 2</strong> (ideally 3 to 4) before giving neostigmine + glycopyrrolate, or use sugammadex if an aminosteroid was given.";
          renderAll();
          return;
        }
        if (m.tofCount === 4 && m.tofRatio >= 90 && m.t[0] >= 90) {
          state.reversalTone = "info";
          state.reversalMsg = "<strong>Already recovered:</strong> TOF ratio is >= 90%. Routine neostigmine is unnecessary and can occasionally cause paradoxical weakness when no block remains.";
          renderAll();
          return;
        }
        state.occ = 55;
        state.reversalTone = "info";
        state.reversalMsg = "<strong>Neostigmine 50 micrograms/kg (max 5 mg) + Glycopyrrolate 10 micrograms/kg:</strong> inhibits acetylcholinesterase so synaptic ACh outcompetes " + drug.name.toLowerCase() + ", restoring TOF ratio >= 90% while glycopyrrolate prevents muscarinic bradycardia.";
        syncSlider();
        renderAll();
      });
    }

    /* Reset button */
    var resetBtn = document.getElementById("btnRedose");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.occ = 85;
        state.reversalMsg = null;
        syncSlider();
        renderAll();
      });
    }
  }

  function init() {
    buildControls();
    syncSlider();
    renderAll();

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
