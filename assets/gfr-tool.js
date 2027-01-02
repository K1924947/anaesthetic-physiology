(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) {
          node.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function isDark() {
    return document.documentElement.getAttribute("data-scheme") === "dark";
  }

  function isCompact() {
    return window.innerWidth <= 540;
  }

  function getPalette() {
    var dark = isDark();
    return {
      blue: dark ? "#5BB4E5" : "#184A63",
      orange: dark ? "#F2994A" : "#C85A17",
      magenta: dark ? "#F06BA8" : "#9B1B5A",
      grey: dark ? "#94A3B8" : "#64748B",
      text: dark ? "#F1F5F9" : "#18222D",
      muted: dark ? "#CBD5E1" : "#475569",
      surface: dark ? "#141D26" : "#FFFFFF",
      grid: dark ? "rgba(148,163,184,0.22)" : "rgba(100,116,139,0.20)",
      band: dark ? "rgba(240,107,168,0.22)" : "rgba(155,27,90,0.14)",
      plateau: dark ? "rgba(91,180,229,0.13)" : "rgba(24,74,99,0.08)"
    };
  }

  /* ===================== HAEMODYNAMIC MODEL ===================== */
  /* Qualitative teaching model normalised to Guyton & Hall approximate baseline:
     MAP 100 mmHg, PGC ~60 mmHg, PBS ~18 mmHg, πGC ~28 rising to ~36 mmHg,
     mean NFP ~10 mmHg, Kf ~12.5 mL/min/mmHg, GFR ~125 mL/min, RPF ~625 mL/min, FF ~20%. */
  var BASE = { map: 100, raPct: 0, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true };

  function simulate(opts) {
    var map = opts.map;
    var raPct = opts.raPct;
    var rePct = opts.rePct;
    var piA = opts.piA;
    var pbs = opts.pbs;
    var myo = opts.myo;
    var tgf = opts.tgf;

    var RA0 = 40, RE0 = 45, PV = 15;
    var weight = (myo ? 0.54 : 0) + (tgf ? 0.40 : 0);
    var clamped = Math.max(80, Math.min(180, map));
    var raIdeal = Math.max(16, clamped - 60);
    var raAuto = RA0 + weight * (raIdeal - RA0);

    var RA = Math.max(10, raAuto * (1 + raPct / 100));
    var RE = Math.max(12, RE0 * (1 + rePct / 100));

    var dP = Math.max(5, map - PV);
    var rpf = 625 * (dP / (RA + RE));
    var pgcStart = PV + dP * (RE / (RA + RE));

    /* Calibrated Kf so baseline (100, 0, 0, 28, 18) gives GFR ~125 mL/min, FF ~20%, piEnd ~36 mmHg */
    var Kf = 13.5;
    var Q = Math.max(15, rpf);
    var gfr = 0;
    var steps = 40;
    var dx = 1 / steps;
    var nfpSum = 0;
    var profile = [];
    var eqReached = false;

    for (var i = 0; i <= steps; i++) {
      var x = i / steps;
      var pgc = pgcStart - 0.8 * x;
      var ratio = Math.min(4.5, Math.max(1, rpf / Math.max(10, Q)));
      var pi = piA * (0.86 * ratio + 0.14 * ratio * ratio);
      var opp = pbs + pi;
      var nfp = Math.max(0, pgc - opp);
      if (nfp <= 0.15) eqReached = true;
      if (i % 2 === 0) {
        profile.push({ x: x, pgc: pgc, pbs: pbs, pi: pi, opp: opp, nfp: nfp });
      }
      if (i < steps) {
        var dg = Kf * nfp * dx;
        gfr += dg;
        Q = Math.max(10, Q - dg);
        nfpSum += nfp;
      }
    }

    var last = profile[profile.length - 1];
    var ff = rpf > 0 ? (gfr / rpf) * 100 : 0;
    var rbf = rpf / 0.57;

    return {
      rpf: Math.round(rpf),
      rbf: Math.round(rbf),
      gfr: Math.round(gfr),
      ff: ff,
      pgcStart: pgcStart,
      pgcEnd: last.pgc,
      piStart: piA,
      piEnd: last.pi,
      pbs: pbs,
      nfpStart: profile[0].nfp,
      nfpEnd: last.nfp,
      nfpMean: nfpSum / steps,
      eqReached: eqReached,
      profile: profile
    };
  }

  /* ===================== PRESETS ===================== */
  var PRESETS = [
    {
      id: "baseline",
      label: "Baseline",
      badge: "Baseline (Guyton & Hall approx.)",
      badgeKind: "",
      vals: { map: 100, raPct: 0, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>Healthy baseline:</strong> MAP ~100 mmHg, PGC ~60 mmHg, Bowman's pressure ~18 mmHg, and plasma oncotic pressure rising from ~28 to ~36 mmHg along the capillary. Mean net filtration pressure is ~10 mmHg, giving GFR ~125 mL/min and filtration fraction ~20%."
    },
    {
      id: "nsaid",
      label: "NSAIDs (volume depletion)",
      badge: "Afferent constriction · GFR falls",
      badgeKind: "warn",
      vals: { map: 84, raPct: 24, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>NSAIDs in volume depletion:</strong> When renal perfusion is threatened, vasodilator prostaglandins (PGE2, PGI2) normally keep the afferent arteriole dilated. NSAIDs block COX and remove this protection, constricting the afferent arteriole so RPF, PGC and GFR all fall (NICE NG148)."
    },
    {
      id: "acei",
      label: "ACE inhibitor / ARB",
      badge: "Efferent dilation · GFR & FF fall",
      badgeKind: "warn",
      vals: { map: 92, raPct: 0, rePct: -20, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>ACE inhibitor or ARB:</strong> Blocking angiotensin II dilates the efferent arteriole, lowering PGC, GFR and filtration fraction while RPF is preserved or rises. In bilateral renal artery stenosis (or a solitary stenotic kidney), GFR depends heavily on efferent tone, so ACEi/ARB can precipitate acute renal failure."
    },
    {
      id: "triple",
      label: "Triple whammy",
      badge: "High AKI risk · PGC collapses",
      badgeKind: "alert",
      vals: { map: 72, raPct: 28, rePct: -18, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>The triple whammy (diuretic + NSAID + ACEi/ARB):</strong> Diuretic-induced volume depletion drops MAP, the NSAID blocks compensatory afferent dilation, and the ACEi/ARB removes efferent constriction. PGC drops from both sides at once, sharply cutting GFR and risking AKI (NICE NG148)."
    },
    {
      id: "hypotension",
      label: "Hypotension (anaesthesia / shock)",
      badge: "Below ~80 mmHg · Perioperative AKI risk",
      badgeKind: "alert",
      vals: { map: 64, raPct: 0, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>Hypotension below the autoregulatory threshold:</strong> Below roughly 80 mmHg MAP (and higher in chronic hypertension), afferent vasodilation is already maximal. Under general anaesthesia or in shock, further falls in MAP drop RPF, PGC and GFR steeply, causing oliguria and perioperative AKI risk (NICE NG148)."
    },
    {
      id: "sglt2i",
      label: "SGLT2 inhibitor (early eGFR dip)",
      badge: "TGF restored · Mild initial eGFR dip",
      badgeKind: "warn",
      vals: { map: 100, raPct: 10, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>SGLT2 inhibitor (dapagliflozin / empagliflozin):</strong> Blocking proximal SGLT2 sends more NaCl to the macula densa, which senses it via NKCC2 and releases adenosine to constrict the afferent arteriole (restoring tubuloglomerular feedback). This lowers PGC, explaining the expected, reversible initial eGFR dip and long-term renal protection."
    },
    {
      id: "obstruction",
      label: "Urinary obstruction",
      badge: "High Bowman's pressure · NFP shrinks",
      badgeKind: "alert",
      vals: { map: 100, raPct: 0, rePct: 0, piA: 28, pbs: 28, myo: true, tgf: true },
      note: "<strong>Post-renal obstruction (stone, BPH or blocked catheter):</strong> Back-pressure raises hydrostatic pressure in Bowman's space (PBS). This directly opposes PGC, shrinking net filtration pressure and lowering GFR even before RPF changes."
    }
  ];

  /* ===================== TGF STEP-THROUGH ===================== */
  var TGF_STEPS = [
    {
      tag: "1. MAP rises",
      text: "Mean arterial pressure rises (for example from 100 to 130 mmHg). Briefly, glomerular capillary pressure (PGC) increases and pushes GFR above normal."
    },
    {
      tag: "2. More salt reaches distal tubule",
      text: "The higher GFR sends more tubular fluid and NaCl through the proximal tubule and loop of Henle, so a higher NaCl load reaches the macula densa."
    },
    {
      tag: "3. Macula densa detects salt",
      text: "Macula densa cells sample luminal NaCl through apical NKCC2 cotransporters. Increased NaCl uptake triggers basolateral ATP and adenosine release."
    },
    {
      tag: "4. Adenosine narrows afferent arteriole",
      text: "Adenosine acts on A1 receptors on the adjacent afferent arteriole smooth muscle, constricting the afferent arteriole and raising afferent resistance."
    },
    {
      tag: "5. GFR returns to normal",
      text: "Afferent constriction lowers glomerular capillary pressure (PGC) back towards ~60 mmHg, returning GFR and distal NaCl delivery towards baseline."
    }
  ];

  /* ===================== QUIZ (10 QUESTIONS) ===================== */
  var QUIZ = [
    {
      prompt: "Along a normal glomerular capillary from the afferent end to the efferent end, how do hydrostatic pressure (PGC) and capillary oncotic pressure (πGC) change?",
      options: [
        "PGC stays nearly constant (~60 mmHg) while πGC rises as protein-free fluid is filtered",
        "PGC drops by half while πGC falls as fluid leaves",
        "Both PGC and πGC fall steeply along the capillary",
        "PGC rises along the capillary while πGC stays constant at 28 mmHg"
      ],
      answer: 0,
      explain: "Because the glomerulus sits between two resistance arterioles, PGC stays high (~60 mmHg) along its length. Meanwhile, filtering protein-free plasma concentrates plasma proteins, so πGC rises from ~28 to ~36 mmHg and net filtration pressure narrows towards the efferent end (Guyton & Hall)."
    },
    {
      prompt: "What is the effect of isolated afferent arteriolar constriction on RPF, GFR and filtration fraction?",
      options: [
        "RPF falls, GFR falls, and filtration fraction stays roughly unchanged or falls slightly",
        "RPF rises, GFR rises, and filtration fraction falls",
        "RPF falls, GFR rises markedly, and filtration fraction rises",
        "RPF stays constant while GFR falls to zero"
      ],
      answer: 0,
      explain: "Constricting the afferent arteriole increases upstream resistance, lowering both renal plasma flow (RPF) and glomerular capillary hydrostatic pressure (PGC), which reduces GFR."
    },
    {
      prompt: "What happens with moderate efferent arteriolar constriction?",
      options: [
        "RPF falls, PGC rises, GFR rises modestly and filtration fraction rises",
        "RPF rises, PGC falls, GFR falls and filtration fraction falls",
        "RPF and GFR both rise in parallel so filtration fraction is unchanged",
        "RPF stays constant and Bowman's pressure rises"
      ],
      answer: 0,
      explain: "Moderate efferent constriction increases total renal resistance (lowering RPF) while backing up pressure into the glomerulus (raising PGC). GFR increases modestly and filtration fraction (GFR / RPF) rises clearly."
    },
    {
      prompt: "Why does severe efferent arteriolar constriction eventually cause GFR to fall below baseline?",
      options: [
        "RPF falls so low that plasma proteins concentrate steeply, raising πGC until it opposes filtration",
        "Bowman's space oncotic pressure rises above 40 mmHg",
        "Efferent constriction dilates the afferent arteriole and drops PGC",
        "The filtration coefficient Kf drops to zero immediately"
      ],
      answer: 0,
      explain: "At very high efferent resistance, RPF drops markedly and a large fraction of plasma is filtered early in the capillary. Plasma oncotic pressure (πGC) shoots up rapidly, shrinking net filtration pressure along the capillary so overall GFR falls (Guyton & Hall)."
    },
    {
      prompt: "Across roughly what mean arterial pressure (MAP) range does renal autoregulation keep RBF and GFR nearly constant in a healthy adult?",
      options: [
        "Approximately 80 to 180 mmHg",
        "Approximately 40 to 90 mmHg",
        "Approximately 120 to 240 mmHg",
        "Approximately 50 to 100 mmHg"
      ],
      answer: 0,
      explain: "Intrinsic myogenic and tubuloglomerular feedback mechanisms keep RBF and GFR roughly flat between approximately 80 and 180 mmHg MAP. Below ~80 mmHg, afferent dilation is maximal and GFR falls steeply (Guyton & Hall / Vander)."
    },
    {
      prompt: "In tubuloglomerular feedback (TGF), what happens when high MAP delivers more NaCl to the macula densa?",
      options: [
        "Macula densa NKCC2 senses higher NaCl and releases adenosine, which constricts the afferent arteriole",
        "Macula densa releases renin, which dilates the afferent arteriole",
        "Macula densa releases prostaglandins to dilate the efferent arteriole",
        "Macula densa blocks AQP2 channels to lower Bowman's pressure"
      ],
      answer: 0,
      explain: "Increased NaCl uptake via macula densa NKCC2 triggers ATP/adenosine release, which acts on A1 receptors to constrict the afferent arteriole, bringing PGC and GFR back down towards baseline."
    },
    {
      prompt: "Why are NSAIDs particularly dangerous for GFR in a volume-depleted patient?",
      options: [
        "They inhibit vasodilator prostaglandins (PGE2/PGI2) that normally keep the afferent arteriole dilated",
        "They block angiotensin II receptors on the efferent arteriole",
        "They raise Bowman's space pressure by causing ureteric spasm",
        "They increase plasma albumin concentration and πGC"
      ],
      answer: 0,
      explain: "In hypovolaemia, sympathetic tone and angiotensin II constrict renal vessels, so glomerular perfusion relies on prostaglandin-mediated afferent vasodilation. NSAIDs inhibit COX and remove this afferent defence, dropping RPF and GFR (NICE NG148)."
    },
    {
      prompt: "Why can starting an ACE inhibitor cause a sharp drop in GFR in bilateral renal artery stenosis?",
      options: [
        "Removing angiotensin II dilates the efferent arteriole, which was maintaining PGC distal to the stenosis",
        "ACE inhibitors directly constrict the afferent arteriole via adenosine",
        "ACE inhibitors block proximal SGLT2 and raise Bowman's pressure",
        "ACE inhibitors increase renal blood flow so fast that filtration cannot occur"
      ],
      answer: 0,
      explain: "Distal to bilateral renal artery stenosis, afferent perfusion pressure is low and GFR is maintained by angiotensin II-mediated efferent constriction. Blocking angiotensin II dilates the efferent arteriole and causes PGC and GFR to fall abruptly."
    },
    {
      prompt: "How do SGLT2 inhibitors (dapagliflozin, empagliflozin) produce an expected initial dip in eGFR?",
      options: [
        "More NaCl reaches the macula densa, triggering TGF adenosine release and afferent constriction",
        "They block COX-2 and prevent prostaglandin synthesis",
        "They dilate the efferent arteriole by blocking AT1 receptors",
        "They cause acute tubular obstruction by precipitating glucose crystals"
      ],
      answer: 0,
      explain: "Blocking early PCT SGLT2 increases NaCl delivery to the macula densa. Restoring tubuloglomerular feedback constricts the afferent arteriole via adenosine, reducing intraglomerular hyperfiltration (consistent with the Nephron Transport tool)."
    },
    {
      prompt: "Which Starling pressure changes first in acute post-renal urinary tract obstruction (for example a blocked catheter or obstructing stone)?",
      options: [
        "Bowman's space hydrostatic pressure (PBS) rises, directly reducing net filtration pressure",
        "Arterial plasma oncotic pressure (πA) doubles",
        "Glomerular capillary hydrostatic pressure (PGC) rises to 120 mmHg",
        "Bowman's space oncotic pressure (πBS) becomes negative"
      ],
      answer: 0,
      explain: "Back-pressure from the obstructed urinary tract elevates tubular and Bowman's space hydrostatic pressure (PBS), opposing PGC and reducing net filtration pressure (PGC - PBS - πGC) and GFR."
    }
  ];

  /* ===================== STATE ===================== */
  var state = {
    presetId: "baseline",
    map: BASE.map,
    raPct: BASE.raPct,
    rePct: BASE.rePct,
    piA: BASE.piA,
    pbs: BASE.pbs,
    myo: BASE.myo,
    tgf: BASE.tgf,
    tgfStep: 0
  };

  /* ===================== RENDER STARLING SVG ===================== */
  function renderStarlingSvg(res) {
    var svg = document.getElementById("starlingSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var W = compact ? 340 : 680;
    var H = compact ? 350 : 380;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var padL = compact ? 44 : 62;
    var padR = compact ? 18 : 30;
    var padT = compact ? 28 : 30;
    var padB = 102;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var maxP = 90;

    function xAt(frac) { return padL + frac * plotW; }
    function yAt(mmhg) { return padT + plotH * (1 - Math.max(0, Math.min(maxP, mmhg)) / maxP); }

    var fs = compact ? 11.5 : 13;
    var fsBold = compact ? 12 : 13.5;

    /* Grid lines */
    [0, 20, 40, 60, 80].forEach(function (v) {
      var y = yAt(v);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: padL + plotW, y2: y, stroke: p.grid, "stroke-width": 1 }));
      svg.appendChild(el("text", { x: padL - 8, y: y + 4, "text-anchor": "end", fill: p.muted, "font-size": fs }, String(v)));
    });

    /* Axes */
    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: padT + plotH, stroke: p.muted, "stroke-width": 1.6 }));
    svg.appendChild(el("line", { x1: padL, y1: padT + plotH, x2: padL + plotW, y2: padT + plotH, stroke: p.muted, "stroke-width": 1.6 }));

    /* Axis labels */
    svg.appendChild(el("text", { x: padL, y: padT - 10, fill: p.muted, "font-size": fs, "font-weight": "700" }, "Pressure (mmHg)"));
    svg.appendChild(el("text", { x: xAt(0), y: padT + plotH + 18, "text-anchor": "start", fill: p.text, "font-size": fs, "font-weight": "700" }, "Afferent end"));
    svg.appendChild(el("text", { x: xAt(1), y: padT + plotH + 18, "text-anchor": "end", fill: p.text, "font-size": fs, "font-weight": "700" }, "Efferent end"));
    svg.appendChild(el("text", { x: xAt(0.5), y: padT + plotH + 35, "text-anchor": "middle", fill: p.muted, "font-size": fs }, "Distance along glomerular capillary"));

    var prof = res.profile;

    /* NFP shaded band where pgc > opp */
    var topPts = [];
    var botPts = [];
    prof.forEach(function (pt) {
      var x = xAt(pt.x);
      var yTop = yAt(pt.pgc);
      var yBot = yAt(Math.min(pt.pgc, pt.opp));
      topPts.push(x.toFixed(1) + "," + yTop.toFixed(1));
      botPts.unshift(x.toFixed(1) + "," + yBot.toFixed(1));
    });
    if (res.nfpMean > 0.1) {
      svg.appendChild(el("polygon", {
        points: topPts.concat(botPts).join(" "),
        fill: p.band, stroke: "none"
      }));
    }

    /* Bowman's pressure line (dotted magenta) */
    var yPbs = yAt(res.pbs);
    svg.appendChild(el("line", {
      x1: xAt(0), y1: yPbs, x2: xAt(1), y2: yPbs,
      stroke: p.magenta, "stroke-width": 2.4, "stroke-dasharray": "3 4"
    }));

    /* Opposing sum PBS + πGC (dashed orange) */
    var oppD = prof.map(function (pt, i) {
      return (i === 0 ? "M " : "L ") + xAt(pt.x).toFixed(1) + " " + yAt(pt.opp).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", {
      d: oppD, fill: "none", stroke: p.orange, "stroke-width": 3, "stroke-dasharray": "8 5"
    }));

    /* PGC line (solid blue) */
    var pgcD = prof.map(function (pt, i) {
      return (i === 0 ? "M " : "L ") + xAt(pt.x).toFixed(1) + " " + yAt(pt.pgc).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", {
      d: pgcD, fill: "none", stroke: p.blue, "stroke-width": 3.4
    }));

    /* Shape markers on curves (colour-blind redundancy) */
    [0, Math.floor(prof.length / 2), prof.length - 1].forEach(function (idx) {
      var pt = prof[idx];
      var x = xAt(pt.x);
      svg.appendChild(el("circle", { cx: x, cy: yAt(pt.pgc), r: 4.5, fill: p.blue, stroke: p.surface, "stroke-width": 1.5 }));
      svg.appendChild(el("rect", { x: x - 4, y: yAt(pt.opp) - 4, width: 8, height: 8, fill: p.orange, stroke: p.surface, "stroke-width": 1.5 }));
    });

    /* Values are listed below the plot so that no labels collide inside the narrow net pressure band. */
    function haloText(x, y, txt, col, anchor) {
      svg.appendChild(el("text", {
        x: x, y: y, "text-anchor": anchor || "start", fill: col,
        "font-size": fsBold, "font-weight": "700",
        "paint-order": "stroke", stroke: p.surface, "stroke-width": 4, "stroke-linejoin": "round"
      }, txt));
    }

    var pgcLabelY = yAt(res.pgcStart) - 10;
    if (pgcLabelY < padT + 13) pgcLabelY = yAt(Math.max(res.pgcStart, res.pbs + res.piStart)) + 17;
    haloText(xAt(0.04), Math.min(padT + plotH - 6, pgcLabelY), "Capillary pressure (PGC) ~" + Math.round(res.pgcStart), p.blue, "start");

    var pbsLabelY = yPbs + 16;
    if (pbsLabelY > padT + plotH - 5) pbsLabelY = yPbs - 7;
    haloText(xAt(0.04), pbsLabelY, "Bowman's pressure (PBS) " + Math.round(res.pbs), p.magenta, "start");

    var bottom = padT + plotH;
    svg.appendChild(el("text", {
      x: padL, y: bottom + 57, fill: p.orange, "font-size": fs, "font-weight": "700"
    }, "Opposing pressure (dashed): PBS + πGC"));
    svg.appendChild(el("text", {
      x: padL, y: bottom + 73, fill: p.orange, "font-size": fs
    }, "Oncotic pressure (πGC): ~" + Math.round(res.piStart) + " to ~" + Math.round(res.piEnd) + " mmHg"));
    svg.appendChild(el("text", {
      x: padL, y: bottom + 93, fill: p.magenta, "font-size": fs, "font-weight": "700"
    }, res.nfpMean > 0.05 ? "Shaded area: mean net pressure ~" + res.nfpMean.toFixed(1) + " mmHg" : "No net filtration (net pressure = 0)"));
  }

  /* ===================== RENDER AUTOREGULATION SVG ===================== */
  function renderAutoSvg() {
    var svg = document.getElementById("autoSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var W = compact ? 340 : 680;
    var H = compact ? 550 : 570;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var padL = compact ? 46 : 62;
    var padR = compact ? 16 : 30;
    var plotW = W - padL - padR;
    var minM = 45, maxM = 210;
    var fs = compact ? 12 : 13.5;
    function xM(m) { return padL + ((m - minM) / (maxM - minM)) * plotW; }

    var points = [];
    for (var m = minM; m <= maxM; m += 5) {
      var opts = { map: m, raPct: state.raPct, rePct: state.rePct, piA: state.piA, pbs: state.pbs, myo: state.myo, tgf: state.tgf };
      var cur = simulate(opts);
      var pas = simulate({ map: m, raPct: state.raPct, rePct: state.rePct, piA: state.piA, pbs: state.pbs, myo: false, tgf: false });
      points.push({ m: m, gfr: cur.gfr, rbf: cur.rbf, passive: pas.gfr });
    }

    var gfrMax = 400, rbfMax = 1600;
    points.forEach(function (pt) {
      while (pt.gfr > gfrMax) gfrMax += 400;
      while (pt.rbf > rbfMax) rbfMax += 800;
    });

    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: 18, "text-anchor": "middle",
      fill: p.muted, "font-size": fs, "font-weight": "700"
    }, "Shaded area: about 80 to 180 mmHg"));

    function label(x, y, txt, col, anchor) {
      svg.appendChild(el("text", {
        x: x, y: y, "text-anchor": anchor || "middle",
        fill: col, "font-size": fs, "font-weight": "700",
        "paint-order": "stroke", stroke: p.surface, "stroke-width": 4, "stroke-linejoin": "round"
      }, txt));
    }

    var now = simulate(state);

    function panel(cfg) {
      var top = cfg.top, height = cfg.height, bottom = top + height;
      function y(v) { return top + height * (1 - Math.max(0, Math.min(cfg.max, v)) / cfg.max); }

      svg.appendChild(el("text", {
        x: padL, y: top - 12, fill: cfg.colour, "font-size": fs, "font-weight": "700"
      }, cfg.title));

      svg.appendChild(el("rect", {
        x: xM(80), y: top, width: xM(180) - xM(80), height: height, fill: p.plateau
      }));
      [80, 180].forEach(function (m) {
        svg.appendChild(el("line", { x1: xM(m), y1: top, x2: xM(m), y2: bottom, stroke: p.grid, "stroke-dasharray": "4 4" }));
      });
      for (var i = 0; i <= 4; i++) {
        var v = cfg.max * i / 4;
        svg.appendChild(el("line", { x1: padL, y1: y(v), x2: padL + plotW, y2: y(v), stroke: p.grid, "stroke-width": 1 }));
        svg.appendChild(el("text", { x: padL - 7, y: y(v) + 4, "text-anchor": "end", fill: cfg.colour, "font-size": fs }, String(Math.round(v))));
      }
      [50, 80, 120, 160, 180, 210].forEach(function (m) {
        svg.appendChild(el("text", { x: xM(m), y: bottom + 17, "text-anchor": "middle", fill: p.muted, "font-size": fs }, String(m)));
      });
      svg.appendChild(el("path", {
        d: "M " + padL + " " + top + " L " + padL + " " + bottom + " L " + (padL + plotW) + " " + bottom,
        fill: "none", stroke: p.muted, "stroke-width": 1.5
      }));

      function path(key) {
        var d = [];
        for (var i = 0; i < points.length; i++) {
          var pt = points[i];
          if (pt[key] > cfg.max) {
            if (i > 0) {
              var prev = points[i - 1];
              var f = (cfg.max - prev[key]) / (pt[key] - prev[key]);
              var cross = prev.m + f * (pt.m - prev.m);
              d.push("L " + xM(cross).toFixed(1) + " " + top.toFixed(1));
            }
            break;
          }
          d.push((d.length ? "L " : "M ") + xM(pt.m).toFixed(1) + " " + y(pt[key]).toFixed(1));
        }
        return d.join(" ");
      }

      svg.appendChild(el("line", {
        x1: xM(state.map), y1: top, x2: xM(state.map), y2: bottom,
        stroke: p.magenta, "stroke-width": 2, "stroke-dasharray": "3 3"
      }));

      if (cfg.passive) {
        svg.appendChild(el("path", {
          d: path("passive"), fill: "none", stroke: p.grey, "stroke-width": 2.2, "stroke-dasharray": "5 5"
        }));
      }
      svg.appendChild(el("path", {
        d: path(cfg.key), fill: "none", stroke: cfg.colour, "stroke-width": 3,
        "stroke-dasharray": cfg.dash || null
      }));

      /* Place direct labels along the shaded-area plateau, away from the current MAP marker. */
      var candidates = [120, 140, 160, 100];
      var labelM = candidates.filter(function (m) { return Math.abs(m - state.map) >= 20; })[0] || 140;
      var lp = points.filter(function (pt) { return pt.m === labelM; })[0];
      var ly = y(lp[cfg.key]);
      var above = ly - 11;
      var below = ly + 21;
      var useAbove = above > top + 34;
      if (cfg.passive && below < bottom - 5) useAbove = false;
      if (below > bottom - 5) useAbove = true;
      label(xM(labelM), useAbove ? above : below, cfg.name, cfg.colour, "middle");

      if (cfg.key === "gfr") {
        svg.appendChild(el("circle", { cx: xM(state.map), cy: y(now.gfr), r: 5, fill: p.blue, stroke: p.surface, "stroke-width": 2 }));
      } else {
        svg.appendChild(el("rect", { x: xM(state.map) - 4.5, y: y(now.rbf) - 4.5, width: 9, height: 9, fill: p.orange, stroke: p.surface, "stroke-width": 1.8 }));
      }

      if (cfg.passive) {
        var exitM = null;
        for (var j = 1; j < points.length; j++) {
          if (points[j].passive > cfg.max) {
            var a = points[j - 1], b = points[j];
            exitM = a.m + (cfg.max - a[cfg.key === "gfr" ? "passive" : "passive"]) / (b.passive - a.passive) * (b.m - a.m);
            break;
          }
        }
        if (!state.myo && !state.tgf) {
          label(padL + plotW / 2, bottom + 37, "Autoregulation is off; curves follow passive GFR", p.muted, "middle");
        } else if (exitM !== null) {
          var ex = xM(exitM);
          svg.appendChild(el("path", {
            d: "M " + (ex - 5) + " " + (top + 8) + " L " + ex + " " + (top + 1) + " L " + (ex + 5) + " " + (top + 8),
            fill: "none", stroke: p.grey, "stroke-width": 2
          }));
          label(padL + plotW / 2, bottom + 37, "↑ Grey dashed line: passive GFR above chart", p.muted, "middle");
        } else {
          label(padL + plotW / 2, bottom + 37, "Grey dashed line: passive GFR", p.muted, "middle");
        }
      }
    }

    var panelH = compact ? 172 : 182;
    panel({
      top: 54, height: panelH, max: gfrMax, key: "gfr",
      title: "GFR (mL/min): solid line", name: "GFR",
      colour: p.blue, passive: true
    });
    panel({
      top: 54 + panelH + 90, height: panelH, max: rbfMax, key: "rbf",
      title: "Renal blood flow, RBF (mL/min): dashed line", name: "RBF",
      colour: p.orange, dash: "8 5", passive: false
    });

    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 25, "text-anchor": "middle",
      fill: p.text, "font-size": fs, "font-weight": "700"
    }, "Mean arterial pressure (mmHg)"));
    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 7, "text-anchor": "middle",
      fill: p.magenta, "font-size": fs, "font-weight": "700"
    }, "Dotted vertical line: current MAP " + state.map + " mmHg"));
  }

  /* ===================== PRESETS RENDER ===================== */

  function renderPresets() {
    var box = document.getElementById("presetList");
    if (!box) return;
    box.innerHTML = "";
    PRESETS.forEach(function (pr) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gf-preset-btn";
      btn.setAttribute("data-preset", pr.id);
      btn.setAttribute("aria-pressed", state.presetId === pr.id ? "true" : "false");
      btn.textContent = pr.label;
      btn.addEventListener("click", function () {
        applyPreset(pr.id);
      });
      box.appendChild(btn);
    });
  }

  function applyPreset(id) {
    var pr = PRESETS.filter(function (x) { return x.id === id; })[0];
    if (!pr) return;
    state.presetId = pr.id;
    state.map = pr.vals.map;
    state.raPct = pr.vals.raPct;
    state.rePct = pr.vals.rePct;
    state.piA = pr.vals.piA;
    state.pbs = pr.vals.pbs;
    state.myo = pr.vals.myo;
    state.tgf = pr.vals.tgf;
    syncSliders();
    renderAll();
  }

  function syncSliders() {
    var ids = [
      ["slMap", state.map],
      ["slRa", state.raPct],
      ["slRe", state.rePct],
      ["slPi", state.piA],
      ["slPbs", state.pbs]
    ];
    ids.forEach(function (pair) {
      var elInput = document.getElementById(pair[0]);
      if (elInput) elInput.value = String(pair[1]);
    });
  }

  function fmtTone(pct) {
    if (pct === 0) return "Baseline (0%)";
    return (pct > 0 ? "Constricted (+" : "Dilated (") + pct + "%)";
  }

  function deltaLabel(cur, base, unit) {
    var diff = Math.round(cur - base);
    if (diff === 0) return { txt: "At baseline", cls: "" };
    return {
      txt: (diff > 0 ? "+" : "") + diff + " " + unit + " vs baseline",
      cls: diff > 0 ? "is-up" : (diff < -35 ? "is-alert" : "is-down")
    };
  }

  function renderTgf() {
    var chain = document.getElementById("tgfChain");
    var txt = document.getElementById("tgfText");
    var lbl = document.getElementById("tgfStepLabel");
    var back = document.getElementById("tgfBack");
    var next = document.getElementById("tgfNext");
    if (!chain || !txt || !lbl) return;

    lbl.textContent = "Step " + (state.tgfStep + 1) + " of " + TGF_STEPS.length;
    txt.textContent = TGF_STEPS[state.tgfStep].text;
    chain.innerHTML = "";
    TGF_STEPS.forEach(function (s, idx) {
      var span = document.createElement("span");
      span.className = "gf-tgf-node" + (idx === state.tgfStep ? " is-now" : (idx < state.tgfStep ? " is-done" : ""));
      span.textContent = s.tag;
      chain.appendChild(span);
    });
    if (back) back.disabled = state.tgfStep === 0;
    if (next) next.textContent = state.tgfStep === TGF_STEPS.length - 1 ? "Start again" : "Next step";
  }

  function renderAll() {
    var res = simulate(state);

    /* Slider readout labels */
    var mEl = document.getElementById("valMap"); if (mEl) mEl.textContent = state.map + " mmHg";
    var raEl = document.getElementById("valRa"); if (raEl) raEl.textContent = fmtTone(state.raPct);
    var reEl = document.getElementById("valRe"); if (reEl) reEl.textContent = fmtTone(state.rePct);
    var piEl = document.getElementById("valPi"); if (piEl) piEl.textContent = state.piA + " mmHg";
    var pbsEl = document.getElementById("valPbs"); if (pbsEl) pbsEl.textContent = state.pbs + " mmHg";

    /* KPIs */
    var kRpf = document.getElementById("kpiRpf"); if (kRpf) kRpf.textContent = res.rpf + " mL/min";
    var kGfr = document.getElementById("kpiGfr"); if (kGfr) kGfr.textContent = res.gfr + " mL/min";
    var kFf = document.getElementById("kpiFf"); if (kFf) kFf.textContent = res.ff.toFixed(1) + "%";
    var kNfp = document.getElementById("kpiNfp"); if (kNfp) kNfp.textContent = res.nfpMean.toFixed(1) + " mmHg";

    var baseline = simulate(BASE);
    var dRpf = deltaLabel(res.rpf, baseline.rpf, "mL/min");
    var dGfr = deltaLabel(res.gfr, baseline.gfr, "mL/min");
    var elDr = document.getElementById("kpiRpfDelta");
    if (elDr) { elDr.textContent = dRpf.txt; elDr.className = "gf-kpi-delta " + dRpf.cls; }
    var elDg = document.getElementById("kpiGfrDelta");
    if (elDg) { elDg.textContent = dGfr.txt; elDg.className = "gf-kpi-delta " + dGfr.cls; }
    var elDf = document.getElementById("kpiFfDelta");
    if (elDf) {
      var ffDiff = Number(res.ff.toFixed(1)) - Number(baseline.ff.toFixed(1));
      elDf.textContent = Math.abs(ffDiff) < 0.05 ? "At baseline" : ((ffDiff > 0 ? "+" : "") + ffDiff.toFixed(1) + " points vs baseline");
      elDf.className = "gf-kpi-delta " + (ffDiff > 2 ? "is-up" : (ffDiff < -3 ? "is-down" : ""));
    }
    var elDn = document.getElementById("kpiNfpDelta");
    if (elDn) elDn.textContent = "Capillary pressure (PGC) ~" + Math.round(res.pgcStart) + " mmHg";

    /* Formula live */
    var fLive = document.getElementById("formulaLive");
    if (fLive) {
      fLive.innerHTML = "GFR = Kf × net filtration pressure";
    }

    /* Badge and preset note */
    var pr = PRESETS.filter(function (x) { return x.id === state.presetId; })[0];
    var badge = document.getElementById("stateBadge");
    if (badge) {
      badge.textContent = pr ? pr.badge : "Custom haemodynamics";
      badge.className = "gf-badge" + (pr && pr.badgeKind ? " gf-badge--" + pr.badgeKind : "");
    }
    var pNote = document.getElementById("presetNote");
    if (pNote) {
      if (pr) {
        pNote.innerHTML = pr.note;
      } else {
        pNote.innerHTML = "<strong>Custom settings:</strong> MAP " + state.map + " mmHg, afferent " + fmtTone(state.raPct).toLowerCase() + ", efferent " + fmtTone(state.rePct).toLowerCase() + ", πA " + state.piA + " mmHg, PBS " + state.pbs + " mmHg. Tap any clinical scenario above or Reset to return to baseline.";
      }
    }

    /* Preset buttons pressed state */
    document.querySelectorAll(".gf-preset-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-preset") === state.presetId ? "true" : "false");
    });

    /* Autoregulation toggles */
    var bMyo = document.getElementById("togMyo");
    var bTgf = document.getElementById("togTgf");
    if (bMyo) {
      bMyo.setAttribute("aria-pressed", state.myo ? "true" : "false");
      bMyo.querySelector("span:last-child").textContent = "Myogenic response: " + (state.myo ? "ON" : "OFF");
    }
    if (bTgf) {
      bTgf.setAttribute("aria-pressed", state.tgf ? "true" : "false");
      bTgf.querySelector("span:last-child").textContent = "Tubuloglomerular feedback (TGF): " + (state.tgf ? "ON" : "OFF");
    }
    var aBadge = document.getElementById("autoBadge");
    if (aBadge) {
      if (state.myo && state.tgf) { aBadge.textContent = "Myogenic + TGF active"; aBadge.className = "gf-badge"; }
      else if (state.myo || state.tgf) { aBadge.textContent = "Partial autoregulation"; aBadge.className = "gf-badge gf-badge--warn"; }
      else { aBadge.textContent = "Autoregulation OFF (passive)"; aBadge.className = "gf-badge gf-badge--alert"; }
    }

    /* Direction summary */
    var dirEl = document.getElementById("directionSummary");
    if (dirEl) {
      if (state.rePct >= 180) {
        dirEl.textContent = "High efferent tone: steep πGC rise now pulls GFR down despite high PGC.";
      } else if (state.rePct >= 20) {
        dirEl.textContent = "Moderate efferent constriction: RPF falls, GFR rises modestly, FF rises.";
      } else if (state.raPct >= 15) {
        dirEl.textContent = "Afferent constriction: RPF, PGC and GFR all fall.";
      } else if (state.map < 80) {
        dirEl.textContent = "Below ~80 mmHg MAP: autoregulation is exhausted and GFR falls steeply.";
      } else {
        dirEl.textContent = "Try raising efferent tone above +180% to see GFR peak and then fall.";
      }
    }

    renderStarlingSvg(res);
    renderAutoSvg();
    renderTgf();
  }

  /* ===================== INIT ===================== */
  function bindSlider(id, key) {
    var input = document.getElementById(id);
    if (!input) return;
    input.addEventListener("input", function () {
      state[key] = Number(input.value);
      state.presetId = "custom";
      renderAll();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderPresets();
    syncSliders();

    bindSlider("slMap", "map");
    bindSlider("slRa", "raPct");
    bindSlider("slRe", "rePct");
    bindSlider("slPi", "piA");
    bindSlider("slPbs", "pbs");

    var btnReset = document.getElementById("btnReset");
    if (btnReset) btnReset.addEventListener("click", function () { applyPreset("baseline"); });

    var bMyo = document.getElementById("togMyo");
    if (bMyo) bMyo.addEventListener("click", function () { state.myo = !state.myo; renderAll(); });

    var bTgf = document.getElementById("togTgf");
    if (bTgf) bTgf.addEventListener("click", function () { state.tgf = !state.tgf; renderAll(); });

    var tBack = document.getElementById("tgfBack");
    if (tBack) tBack.addEventListener("click", function () {
      if (state.tgfStep > 0) { state.tgfStep--; renderTgf(); }
    });
    var tNext = document.getElementById("tgfNext");
    if (tNext) tNext.addEventListener("click", function () {
      state.tgfStep = (state.tgfStep + 1) % TGF_STEPS.length;
      renderTgf();
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderAll, 120);
    });

    var obs = new MutationObserver(function () { renderAll(); });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme"] });

    renderAll();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      /* S-350: shuffle each question's options and keep the correct answer with its option. */
      var shuffledQuiz = QUIZ.map(function (q) {
        var order = q.options.map(function (_, i) { return i; });
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = order[i];
          order[i] = order[j];
          order[j] = tmp;
        }
        return Object.assign({}, q, {
          options: order.map(function (i) { return q.options[i]; }),
          answer: order.indexOf(q.answer)
        });
      });
      window.PhysioTool.initQuiz({
        questions: shuffledQuiz
      });
    }
  });
})();
