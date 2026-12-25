/* Interactive Local Anaesthetics, Henderson-Hasselbalch pKa, Max Dose and AoA LAST Rescue Tool */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var AGENTS = [
    {
      id: "lido",
      name: "Lidocaine",
      cls: "Amide",
      pka: 7.9,
      onset: "Fast",
      potency: "Moderate",
      protein: "65%",
      maxPlain: 3,
      capPlain: 200,
      maxAdr: 7,
      capAdr: 500,
      adrRaisesMax: true,
      concs: [0.5, 1, 2],
      dash: "",
      shape: "circle",
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      note: "Fast onset (pKa 7.9, ~24% unionised at pH 7.4). Adrenaline vasoconstriction slows systemic absorption, raising the safe max dose from 3 mg/kg to 7 mg/kg."
    },
    {
      id: "prilo",
      name: "Prilocaine",
      cls: "Amide",
      pka: 7.9,
      onset: "Fast",
      potency: "Moderate",
      protein: "55%",
      maxPlain: 6,
      capPlain: 400,
      maxAdr: 8,
      capAdr: 600,
      adrRaisesMax: true,
      concs: [0.5, 1, 2],
      dash: "8 4",
      shape: "square",
      colorLight: "#a21caf",
      colorDark: "#e879f9",
      note: "High clearance and low direct cardiotoxicity (favoured for Bier's block), but large doses (>600 mg) metabolise to o-toluidine and risk methaemoglobinaemia (treat with IV methylthioninium chloride)."
    },
    {
      id: "bupi",
      name: "Bupivacaine",
      cls: "Amide",
      pka: 8.1,
      onset: "Moderate",
      potency: "High",
      protein: "95%",
      maxPlain: 2,
      capPlain: 150,
      maxAdr: 2,
      capAdr: 150,
      adrRaisesMax: false,
      concs: [0.25, 0.5],
      dash: "",
      shape: "diamond",
      colorLight: "#c2410c",
      colorDark: "#fb923c",
      note: "Long duration (95% protein bound) and high potency, but racemic bupivacaine carries the highest cardiotoxicity ('fast-in, slow-out' cardiac Na+ block). Adrenaline does NOT raise the 2 mg/kg UK max dose."
    },
    {
      id: "levo",
      name: "Levobupivacaine",
      cls: "Amide",
      pka: 8.1,
      onset: "Moderate",
      potency: "High",
      protein: "97%",
      maxPlain: 2,
      capPlain: 150,
      maxAdr: 2,
      capAdr: 150,
      adrRaisesMax: false,
      concs: [0.25, 0.5],
      dash: "6 3 2 3",
      shape: "triangle",
      colorLight: "#1e293b",
      colorDark: "#f1f5f9",
      note: "Pure S(-)-enantiomer of bupivacaine with similar block potency and duration but reduced cardiac Na+ channel affinity. UK max dose remains 2 mg/kg."
    },
    {
      id: "ropi",
      name: "Ropivacaine",
      cls: "Amide",
      pka: 8.1,
      onset: "Moderate",
      potency: "High",
      protein: "94%",
      maxPlain: 3,
      capPlain: 200,
      maxAdr: 3,
      capAdr: 200,
      adrRaisesMax: false,
      concs: [0.2, 0.5, 0.75],
      dash: "3 3",
      shape: "circle",
      colorLight: "#475569",
      colorDark: "#94a3b8",
      note: "Pure S-enantiomer, less lipophilic than bupivacaine, giving greater sensory-motor separation (motor-sparing at low concentration) and lower cardiotoxicity. UK max dose 3 mg/kg."
    },
    {
      id: "proc",
      name: "Procaine",
      cls: "Ester",
      pka: 8.9,
      onset: "Slow",
      potency: "Low",
      protein: "6%",
      maxPlain: 12,
      capPlain: 600,
      maxAdr: 12,
      capAdr: 600,
      adrRaisesMax: false,
      concs: [1, 2],
      dash: "2 4",
      shape: "square",
      colorLight: "#64748b",
      colorDark: "#cbd5e1",
      note: "Classic ester reference (pKa 8.9): only ~3% unionised at pH 7.4, giving slow onset. Rapidly hydrolysed by plasma esterases to PABA (allergy risk)."
    }
  ];

  var PH_PRESETS = [
    { id: "normal", label: "Normal tissue (pH 7.40)", ph: 7.40 },
    { id: "infected", label: "Infected abscess (pH 6.80)", ph: 6.80 },
    { id: "alk", label: "Bicarbonate-buffered (pH 7.65)", ph: 7.65 }
  ];

  var QUIZ = [
    {
      prompt: "Which form of a local anaesthetic crosses the axonal phospholipid membrane, and which form binds the intracellular voltage-gated Na+ channel?",
      options: [
        "Ionised (BH+) crosses the membrane; unionised (B) blocks the channel",
        "Unionised (B) crosses the membrane; ionised (BH+) blocks the channel from inside",
        "Both crossing and channel blockade require the ionised (BH+) form",
        "Both crossing and channel blockade require the unionised (B) form"
      ],
      answer: 1,
      explain: "Only the uncharged, lipid-soluble unionised base (B) diffuses across the nerve membrane. Inside the axoplasm it re-equilibrates to the charged cation (BH+), which blocks intracellular voltage-gated Na+ channels."
    },
    {
      prompt: "At physiological pH 7.40, roughly what percentage of lidocaine (pKa 7.9) is in the unionised form, and what happens in an infected abscess at pH 6.80?",
      options: [
        "~24% at pH 7.40, falling to ~7% at pH 6.80 (slowing onset)",
        "~76% at pH 7.40, rising to ~93% at pH 6.80 (speeding onset)",
        "~50% at pH 7.40, unchanged by tissue pH",
        "~3% at pH 7.40, rising to ~24% at pH 6.80"
      ],
      answer: 0,
      explain: "By Henderson-Hasselbalch for a weak base, % unionised = 100 / (1 + 10^(pKa - pH)). For lidocaine (pKa 7.9), that is 24% at pH 7.40 and only 7.4% at pH 6.80, explaining poor efficacy in infected tissue."
    },
    {
      prompt: "A 70 kg adult needs plain 1% lidocaine infiltration (no adrenaline). Using the UK BNF guide (3 mg/kg), what is the safe maximum volume?",
      options: [
        "10 mL (100 mg)",
        "20 to 21 mL (~200 to 210 mg)",
        "49 mL (490 mg)",
        "70 mL (700 mg)"
      ],
      answer: 1,
      explain: "3 mg/kg x 70 kg = 210 mg (commonly capped at 200 mg in adults). Because 1% lidocaine contains 10 mg/mL, the safe maximum volume is 20 to 21 mL."
    },
    {
      prompt: "Which local anaesthetic is classically associated with methaemoglobinaemia at high doses via its hepatic metabolite o-toluidine?",
      options: [
        "Bupivacaine",
        "Ropivacaine",
        "Prilocaine",
        "Lidocaine"
      ],
      answer: 2,
      explain: "Prilocaine is metabolised in the liver to o-toluidine, which oxidises haemoglobin iron (Fe2+ to Fe3+), producing methaemoglobinaemia (treated with IV methylthioninium chloride / methylene blue)."
    },
    {
      prompt: "Under the Association of Anaesthetists (AoA 2023) LAST guideline, what is the initial IV bolus and infusion rate of 20% Intralipid for an 80 kg patient?",
      options: [
        "120 mL bolus over 1 min (1.5 mL/kg), then 1,200 mL/h infusion (15 mL/kg/h)",
        "80 mL bolus over 1 min (1.0 mL/kg), then 800 mL/h infusion (10 mL/kg/h)",
        "240 mL bolus over 5 min (3.0 mL/kg), then 400 mL/h infusion (5 mL/kg/h)",
        "Give 100 mL of 1% propofol emulsion instead of Intralipid"
      ],
      answer: 0,
      explain: "AoA 2023 specifies 20% Intralipid 1.5 mL/kg IV over 1 minute (120 mL for 80 kg), followed immediately by 15 mL/kg/h (1,200 mL/h), up to a maximum cumulative dose of 12 mL/kg (960 mL). Propofol is never a substitute."
    },
    {
      prompt: "During cardiac arrest caused by Local Anaesthetic Systemic Toxicity (LAST), how should resuscitation drug therapy be modified?",
      options: [
        "Give standard 1 mg adrenaline boluses plus IV lidocaine for ventricular arrhythmias",
        "Use smaller adrenaline doses (<= 1 microgram/kg) and avoid vasopressin, beta-blockers, calcium channel blockers and lidocaine",
        "Give high-dose vasopressin 40 units IV as first-line vasopressor",
        "Stop CPR after 15 minutes because LAST arrest is irreversible"
      ],
      answer: 1,
      explain: "AoA 2023 recommends smaller adrenaline doses (<= 1 microgram/kg IV) to avoid impairing lipid resuscitation and worsening arrhythmias, strictly avoiding vasopressin, calcium channel blockers, beta-blockers and lidocaine, and continuing prolonged CPR."
    }
  ];

  var state = {
    ph: 7.40,
    phPresetId: "normal",
    weight: 70,
    drugId: "lido",
    withAdr: false,
    conc: 1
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
      orange: dark ? "#fb923c" : "#c2410c",
      blue: dark ? "#60a5fa" : "#1d4ed8"
    };
  }

  function unionisedPct(pka, ph) {
    return 100 / (1 + Math.pow(10, pka - ph));
  }

  function getAgent(id) {
    for (var i = 0; i < AGENTS.length; i++) {
      if (AGENTS[i].id === id) return AGENTS[i];
    }
    return AGENTS[0];
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function drawMarker(shape, cx, cy, col, bg) {
    var node;
    if (shape === "square") {
      node = el("rect", { x: cx - 4, y: cy - 4, width: 8, height: 8, fill: col, stroke: bg, "stroke-width": 1.4 });
    } else if (shape === "diamond") {
      node = el("polygon", { points: cx + "," + (cy - 5) + " " + (cx + 5) + "," + cy + " " + cx + "," + (cy + 5) + " " + (cx - 5) + "," + cy, fill: col, stroke: bg, "stroke-width": 1.4 });
    } else if (shape === "triangle") {
      node = el("polygon", { points: cx + "," + (cy - 5) + " " + (cx + 5) + "," + (cy + 4) + " " + (cx - 5) + "," + (cy + 4), fill: col, stroke: bg, "stroke-width": 1.4 });
    } else {
      node = el("circle", { cx: cx, cy: cy, r: 4.5, fill: col, stroke: bg, "stroke-width": 1.4 });
    }
    return node;
  }

  function renderSvgAndCards() {
    var svg = document.getElementById("laSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var c = themeColors();

    /* Phone layout: narrow viewBox so labels render at ~10 to 12 px on a 360 px screen */
    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 680, H = compact ? 300 : 340;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var pad = compact ? { l: 70, r: 12, t: 26, b: 54 } : { l: 56, r: 24, t: 22, b: 46 };
    var fsTick = compact ? "15" : "12";
    var fsAxis = compact ? "15.5" : "13";
    var axX = compact ? 17 : 16;
    var pw = W - pad.l - pad.r;
    var phH = H - pad.t - pad.b;

    function xOf(ph) { return pad.l + ((ph - 6.4) / 1.4) * pw; }
    function yOf(pct) { return pad.t + ((50 - Math.min(50, pct)) / 50) * phH; }

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: c.bg, rx: 8 }));

    /* Grid */
    [0, 10, 20, 30, 40, 50].forEach(function (pct) {
      var y = yOf(pct);
      svg.appendChild(el("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: c.grid, "stroke-width": 1 }));
      svg.appendChild(el("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: c.muted, "font-size": fsTick }, pct + "%"));
    });
    (compact ? [6.4, 6.8, 7.0, 7.4, 7.8] : [6.4, 6.6, 6.8, 7.0, 7.2, 7.4, 7.6, 7.8]).forEach(function (ph) {
      var x = xOf(ph);
      var isNorm = Math.abs(ph - 7.4) < 0.01;
      svg.appendChild(el("line", {
        x1: x, y1: pad.t, x2: x, y2: H - pad.b,
        stroke: isNorm ? c.axis : c.grid,
        "stroke-width": isNorm ? 1.4 : 1,
        "stroke-dasharray": isNorm ? "4 4" : ""
      }));
      svg.appendChild(el("text", {
        x: x, y: H - pad.b + (compact ? 21 : 18), "text-anchor": "middle",
        fill: isNorm ? c.text : c.muted, "font-size": fsTick,
        "font-weight": isNorm ? "700" : "400"
      }, ph.toFixed(1)));
    });

    svg.appendChild(el("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: H - pad.b, stroke: c.axis, "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: pad.l, y1: H - pad.b, x2: W - pad.r, y2: H - pad.b, stroke: c.axis, "stroke-width": 1.5 }));
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - (compact ? 12 : 10), "text-anchor": "middle", fill: c.text, "font-size": fsAxis, "font-weight": "600" }, "Tissue pH"));
    svg.appendChild(el("text", { x: axX, y: pad.t + phH / 2, "text-anchor": "middle", fill: c.text, "font-size": fsAxis, "font-weight": "600", transform: "rotate(-90 " + axX + " " + (pad.t + phH / 2) + ")" }, "Unionised fraction (%)"));

    /* Active tissue pH vertical line */
    var xCur = xOf(state.ph);
    svg.appendChild(el("line", { x1: xCur, y1: pad.t, x2: xCur, y2: H - pad.b, stroke: c.orange, "stroke-width": 2.2 }));
    var flipPh = compact ? state.ph >= 7.2 : state.ph > 7.55;
    var lblAnchor = flipPh ? "end" : "start";
    var lblDx = flipPh ? -6 : 6;
    svg.appendChild(el("text", { x: xCur + lblDx, y: pad.t + 14, "text-anchor": lblAnchor, fill: c.orange, "font-size": compact ? "15" : "12", "font-weight": "700" }, "Tissue pH " + state.ph.toFixed(2)));

    /* Plot unique pKa curves (7.9, 8.1, 8.9) plus highlight active drug */
    var curves = [
      { label: "Lidocaine / Prilocaine (pKa 7.9)", pka: 7.9, color: c.dark ? "#60a5fa" : "#1d4ed8", dash: "", shape: "circle" },
      { label: "Bupivacaine / Levo / Ropi (pKa 8.1)", pka: 8.1, color: c.dark ? "#fb923c" : "#c2410c", dash: "8 4", shape: "diamond" },
      { label: "Procaine (pKa 8.9)", pka: 8.9, color: c.dark ? "#e879f9" : "#a21caf", dash: "3 3", shape: "square" }
    ];

    curves.forEach(function (cv) {
      var pts = [];
      for (var p = 6.4; p <= 7.801; p += 0.025) {
        pts.push(xOf(Math.min(7.8, p)).toFixed(1) + "," + yOf(unionisedPct(cv.pka, p)).toFixed(1));
      }
      svg.appendChild(el("polyline", {
        points: pts.join(" "), fill: "none", stroke: cv.color,
        "stroke-width": 3, "stroke-dasharray": cv.dash
      }));
      var uCur = unionisedPct(cv.pka, state.ph);
      svg.appendChild(drawMarker(cv.shape, xCur, yOf(uCur), cv.color, c.bg));
    });

    /* Legend */
    var leg = document.getElementById("laLegend");
    if (leg) {
      leg.innerHTML = curves.map(function (cv) {
        var u = unionisedPct(cv.pka, state.ph).toFixed(1);
        var swClass = cv.dash === "8 4" ? "pt-swatch pt-swatch--dashed" : (cv.dash === "3 3" ? "pt-swatch pt-swatch--dotted" : "pt-swatch");
        var swStyle = cv.dash ? ("border-color:" + cv.color) : ("background:" + cv.color);
        return '<span class="pt-legend-item"><span class="' + swClass + '" style="' + swStyle + '"></span><span>' + cv.label + ": <strong>" + u + "%</strong></span></span>";
      }).join("");
    }

    /* Comparison cards */
    var cards = document.getElementById("laCards");
    if (cards) {
      cards.innerHTML = AGENTS.map(function (a) {
        var u = unionisedPct(a.pka, state.ph).toFixed(1);
        var sel = a.id === state.drugId ? " is-selected" : "";
        return '<div class="pt-compare-card' + sel + '">' +
          '<strong>' + a.name + '</strong> <span class="pt-badge">' + a.cls + '</span>' +
          '<div style="font-size:13px;margin-top:4px;">pKa <strong>' + a.pka.toFixed(1) + '</strong> · Unionised <strong>' + u + '%</strong></div>' +
          '<div style="font-size:12.5px;color:var(--muted);margin-top:2px;">Onset: ' + a.onset + ' · Potency: ' + a.potency + ' · Protein: ' + a.protein + '</div>' +
          '</div>';
      }).join("");
    }
  }

  function renderDoseAndLast() {
    var a = getAgent(state.drugId);
    var wt = state.weight;
    var mgPerKg = state.withAdr ? a.maxAdr : a.maxPlain;
    var capMg = state.withAdr ? a.capAdr : a.capPlain;
    var rawMg = wt * mgPerKg;
    var safeMg = Math.min(rawMg, capMg);
    var mgPerMl = state.conc * 10; // 1% = 10 mg/mL
    var safeMl = safeMg / mgPerMl;

    var ro = document.getElementById("laDoseReadout");
    if (ro) {
      ro.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Max dose guide</span><span class="pt-stat-val">' + mgPerKg + ' mg/kg</span><span class="pt-stat-sub">' + (state.withAdr ? "With adrenaline" : "Plain solution") + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Safe max (mg)</span><span class="pt-stat-val">' + Math.round(safeMg) + ' mg</span><span class="pt-stat-sub">' + (rawMg > capMg ? "Capped at " + capMg + " mg" : wt + " kg x " + mgPerKg) + '</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Concentration</span><span class="pt-stat-val">' + state.conc + '%</span><span class="pt-stat-sub">' + mgPerMl.toFixed(1) + ' mg/mL</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Safe max volume</span><span class="pt-stat-val">' + safeMl.toFixed(1) + ' mL</span><span class="pt-stat-sub">Single-agent limit</span></div>';
    }

    var noteEl = document.getElementById("laDoseNote");
    if (noteEl) {
      var warnHtml = "";
      if (a.id === "prilo") {
        warnHtml = '<div class="pt-callout pt-callout--warn"><strong>Methaemoglobinaemia warning:</strong> Prilocaine doses above ~600 mg (or lower in infants/G6PD deficiency) generate o-toluidine, oxidising Hb Fe2+ to Fe3+. Treat symptomatic methaemoglobinaemia with IV methylthioninium chloride (methylene blue) 1 to 2 mg/kg.</div>';
      } else if (state.withAdr && !a.adrRaisesMax) {
        warnHtml = '<div class="pt-callout"><strong>Adrenaline note for ' + a.name + ':</strong> Adding adrenaline does not increase the UK maximum dose (' + a.maxPlain + ' mg/kg), though it can act as an intravascular marker and modestly prolong some blocks.</div>';
      } else if (a.id === "bupi") {
        warnHtml = '<div class="pt-callout pt-callout--warn"><strong>Cardiotoxicity alert:</strong> Racemic bupivacaine has the narrowest cardiovascular safety margin; aspirate frequently, inject incrementally and monitor ECG.</div>';
      }
      noteEl.innerHTML = warnHtml;
    }

    /* AoA 2023 LAST 20% Intralipid rescue doses */
    var bolusMl = Math.round(wt * 1.5);
    var infMlHr = Math.round(wt * 15);
    var infDoubled = Math.round(wt * 30);
    var maxCumMl = Math.round(wt * 12);
    var adrMicrog = Math.min(100, Math.round(wt * 1));

    var lastRo = document.getElementById("laLastReadout");
    if (lastRo) {
      lastRo.innerHTML =
        '<div class="pt-stat"><span class="pt-stat-label">Initial IV bolus</span><span class="pt-stat-val">' + bolusMl + ' mL</span><span class="pt-stat-sub">1.5 mL/kg over 1 min</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">IV infusion</span><span class="pt-stat-val">' + infMlHr + ' mL/h</span><span class="pt-stat-sub">15 mL/kg/h (max ' + infDoubled + ')</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Max cumulative</span><span class="pt-stat-val">' + maxCumMl + ' mL</span><span class="pt-stat-sub">12 mL/kg ceiling</span></div>' +
        '<div class="pt-stat"><span class="pt-stat-label">Adrenaline bolus</span><span class="pt-stat-val">&lt;= ' + adrMicrog + ' micrograms</span><span class="pt-stat-sub">&lt;= 1 microgram/kg IV (max 100)</span></div>';
    }

    /* Explain rail */
    var ex = document.getElementById("laExplain");
    if (ex) {
      var uSel = unionisedPct(a.pka, state.ph).toFixed(1);
      var phMsg = state.ph < 7.1
        ? '<div class="pt-callout pt-callout--warn"><strong>Acidic / infected tissue (pH ' + state.ph.toFixed(2) + '):</strong> Only ' + uSel + '% of ' + a.name + ' is unionised. Far less drug crosses the nerve membrane, explaining why direct infiltration into an abscess often fails.</div>'
        : '<div class="pt-callout"><strong>At pH ' + state.ph.toFixed(2) + ':</strong> ' + uSel + '% of ' + a.name + ' (pKa ' + a.pka.toFixed(1) + ') is unionised and free to cross the axonal lipid membrane.</div>';
      ex.innerHTML =
        '<h3>' + a.name + ' (' + a.cls + ')</h3>' +
        '<p>' + a.note + '</p>' +
        phMsg +
        '<p style="margin-top:8px;font-size:13px;color:var(--muted);"><em>Max doses are teaching guides based on UK BNF / AoA principles; always adjust for vascularity of block site, elderly or frail patients, hepatic/cardiac disease, and flag for senior review.</em></p>';
    }
  }

  function buildControls() {
    /* pH presets */
    var phWrap = document.getElementById("laPhPresets");
    if (phWrap) {
      phWrap.innerHTML = "";
      PH_PRESETS.forEach(function (pr) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.textContent = pr.label;
        b.dataset.id = pr.id;
        b.addEventListener("click", function () {
          state.ph = pr.ph;
          state.phPresetId = pr.id;
          syncControls();
          renderSvgAndCards();
          renderDoseAndLast();
        });
        phWrap.appendChild(b);
      });
    }

    var slPh = document.getElementById("sl_ph");
    if (slPh) {
      slPh.addEventListener("input", function (e) {
        state.ph = Number(e.target.value);
        state.phPresetId = "custom";
        syncControls();
        renderSvgAndCards();
        renderDoseAndLast();
      });
    }

    var slWt = document.getElementById("sl_weight");
    if (slWt) {
      slWt.addEventListener("input", function (e) {
        state.weight = Number(e.target.value);
        syncControls();
        renderDoseAndLast();
      });
    }

    /* Drug selector chips (5 UK clinical agents) */
    var dWrap = document.getElementById("laDrugChips");
    if (dWrap) {
      dWrap.innerHTML = "";
      AGENTS.slice(0, 5).forEach(function (a) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn pt-btn--secondary";
        b.textContent = a.name;
        b.dataset.id = a.id;
        b.addEventListener("click", function () {
          state.drugId = a.id;
          if (a.concs.indexOf(state.conc) === -1) state.conc = a.concs[0];
          buildConcAndAdrChips();
          syncControls();
          renderSvgAndCards();
          renderDoseAndLast();
        });
        dWrap.appendChild(b);
      });
    }

    buildConcAndAdrChips();
  }

  function buildConcAndAdrChips() {
    var cWrap = document.getElementById("laConcChips");
    if (!cWrap) return;
    cWrap.innerHTML = "";
    var a = getAgent(state.drugId);

    a.concs.forEach(function (cn) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pt-btn pt-btn--secondary";
      b.textContent = cn + "% (" + (cn * 10) + " mg/mL)";
      b.dataset.conc = String(cn);
      b.addEventListener("click", function () {
        state.conc = cn;
        syncControls();
        renderDoseAndLast();
      });
      cWrap.appendChild(b);
    });

    var adrBtn = document.createElement("button");
    adrBtn.type = "button";
    adrBtn.className = "pt-btn pt-btn--secondary";
    adrBtn.id = "laAdrToggle";
    adrBtn.addEventListener("click", function () {
      state.withAdr = !state.withAdr;
      syncControls();
      renderDoseAndLast();
    });
    cWrap.appendChild(adrBtn);
  }

  function syncControls() {
    document.querySelectorAll("#laPhPresets button").forEach(function (b) {
      var on = b.dataset.id === state.phPresetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var slPh = document.getElementById("sl_ph");
    if (slPh) { slPh.value = state.ph.toFixed(2); document.getElementById("vl_ph").textContent = state.ph.toFixed(2); }

    var slWt = document.getElementById("sl_weight");
    if (slWt) { slWt.value = String(state.weight); document.getElementById("vl_weight").textContent = state.weight + " kg"; }

    document.querySelectorAll("#laDrugChips button").forEach(function (b) {
      var on = b.dataset.id === state.drugId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    document.querySelectorAll("#laConcChips button[data-conc]").forEach(function (b) {
      var on = Number(b.dataset.conc) === state.conc;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var adrBtn = document.getElementById("laAdrToggle");
    if (adrBtn) {
      adrBtn.classList.toggle("is-active", state.withAdr);
      adrBtn.setAttribute("aria-pressed", state.withAdr ? "true" : "false");
      adrBtn.textContent = "Adrenaline: " + (state.withAdr ? "With adrenaline" : "Plain");
    }
  }

  function init() {
    buildControls();
    syncControls();
    renderSvgAndCards();
    renderDoseAndLast();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({ questions: QUIZ });
    }

    var obs = new MutationObserver(function () {
      renderSvgAndCards();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });

    var rzT = null;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { renderSvgAndCards(); }, 120);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
