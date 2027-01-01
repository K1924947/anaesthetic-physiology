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
     MAP 100 mmHg, P_GC ~60 mmHg, P_BS ~18 mmHg, pi_GC ~28 rising to ~36 mmHg,
     mean NFP ~10 mmHg, K_f ~12.5 mL/min/mmHg, GFR ~125 mL/min, RPF ~625 mL/min, FF ~20%. */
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
    var Kf = 13.65;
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
      note: "<strong>Healthy baseline:</strong> MAP ~100 mmHg, P_GC ~60 mmHg, Bowman's pressure ~18 mmHg, and plasma oncotic pressure rising from ~28 to ~36 mmHg along the capillary. Mean net filtration pressure is ~10 mmHg, giving GFR ~125 mL/min and filtration fraction ~20%."
    },
    {
      id: "nsaid",
      label: "NSAIDs (volume depletion)",
      badge: "Afferent constriction · GFR falls",
      badgeKind: "warn",
      vals: { map: 84, raPct: 24, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>NSAIDs in volume depletion:</strong> When renal perfusion is threatened, vasodilator prostaglandins (PGE2, PGI2) normally keep the afferent arteriole dilated. NSAIDs block COX and remove this protection, constricting the afferent arteriole so RPF, P_GC and GFR all fall (NICE NG148)."
    },
    {
      id: "acei",
      label: "ACE inhibitor / ARB",
      badge: "Efferent dilation · GFR & FF fall",
      badgeKind: "warn",
      vals: { map: 92, raPct: 0, rePct: -20, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>ACE inhibitor or ARB:</strong> Blocking angiotensin II dilates the efferent arteriole, lowering P_GC, GFR and filtration fraction while RPF is preserved or rises. In bilateral renal artery stenosis (or a solitary stenotic kidney), GFR depends heavily on efferent tone, so ACEi/ARB can precipitate acute renal failure."
    },
    {
      id: "triple",
      label: "Triple whammy",
      badge: "High AKI risk · P_GC collapses",
      badgeKind: "alert",
      vals: { map: 72, raPct: 28, rePct: -18, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>The triple whammy (diuretic + NSAID + ACEi/ARB):</strong> Diuretic-induced volume depletion drops MAP, the NSAID blocks compensatory afferent dilation, and the ACEi/ARB removes efferent constriction. P_GC drops from both sides at once, sharply cutting GFR and risking AKI (NICE NG148)."
    },
    {
      id: "hypotension",
      label: "Hypotension (anaesthesia / shock)",
      badge: "Below ~80 mmHg · Perioperative AKI risk",
      badgeKind: "alert",
      vals: { map: 64, raPct: 0, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>Hypotension below the autoregulatory threshold:</strong> Below roughly 80 mmHg MAP (and higher in chronic hypertension), afferent vasodilation is already maximal. Under general anaesthesia or in shock, further falls in MAP drop RPF, P_GC and GFR steeply, causing oliguria and perioperative AKI risk (NICE NG148)."
    },
    {
      id: "sglt2i",
      label: "SGLT2 inhibitor (early eGFR dip)",
      badge: "TGF restored · Mild initial eGFR dip",
      badgeKind: "warn",
      vals: { map: 100, raPct: 10, rePct: 0, piA: 28, pbs: 18, myo: true, tgf: true },
      note: "<strong>SGLT2 inhibitor (dapagliflozin / empagliflozin):</strong> Blocking proximal SGLT2 sends more NaCl to the macula densa, which senses it via NKCC2 and releases adenosine to constrict the afferent arteriole (restoring tubuloglomerular feedback). This lowers P_GC, explaining the expected, reversible initial eGFR dip and long-term renal protection."
    },
    {
      id: "obstruction",
      label: "Urinary obstruction",
      badge: "High Bowman's pressure · NFP shrinks",
      badgeKind: "alert",
      vals: { map: 100, raPct: 0, rePct: 0, piA: 28, pbs: 28, myo: true, tgf: true },
      note: "<strong>Post-renal obstruction (stone, BPH or blocked catheter):</strong> Back-pressure raises hydrostatic pressure in Bowman's space (P_BS). This directly opposes P_GC, shrinking net filtration pressure and lowering GFR even before RPF changes."
    }
  ];

  /* ===================== TGF STEP-THROUGH ===================== */
  var TGF_STEPS = [
    {
      tag: "1. MAP rises",
      text: "Mean arterial pressure rises (for example from 100 to 130 mmHg). Briefly, glomerular capillary pressure (P_GC) increases and pushes GFR above normal."
    },
    {
      tag: "2. More NaCl distally",
      text: "The higher GFR sends more tubular fluid and NaCl through the proximal tubule and loop of Henle, so a higher NaCl load reaches the macula densa."
    },
    {
      tag: "3. Macula densa NKCC2",
      text: "Macula densa cells sample luminal NaCl through apical NKCC2 cotransporters. Increased NaCl uptake triggers basolateral ATP and adenosine release."
    },
    {
      tag: "4. Adenosine constricts R_A",
      text: "Adenosine acts on A1 receptors on the adjacent afferent arteriole smooth muscle, constricting the afferent arteriole and raising afferent resistance (R_A)."
    },
    {
      tag: "5. GFR returns to normal",
      text: "Afferent constriction lowers glomerular capillary pressure (P_GC) back towards ~60 mmHg, returning GFR and distal NaCl delivery towards baseline."
    }
  ];

  /* ===================== QUIZ (10 QUESTIONS) ===================== */
  var QUIZ = [
    {
      prompt: "Along a normal glomerular capillary from the afferent end to the efferent end, how do hydrostatic pressure (P_GC) and capillary oncotic pressure (pi_GC) change?",
      options: [
        "P_GC stays nearly constant (~60 mmHg) while pi_GC rises as protein-free fluid is filtered",
        "P_GC drops by half while pi_GC falls as fluid leaves",
        "Both P_GC and pi_GC fall steeply along the capillary",
        "P_GC rises along the capillary while pi_GC stays constant at 28 mmHg"
      ],
      answer: 0,
      explain: "Because the glomerulus sits between two resistance arterioles, P_GC stays high (~60 mmHg) along its length. Meanwhile, filtering protein-free plasma concentrates plasma proteins, so pi_GC rises from ~28 to ~36 mmHg and net filtration pressure narrows towards the efferent end (Guyton & Hall)."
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
      explain: "Constricting the afferent arteriole increases upstream resistance, lowering both renal plasma flow (RPF) and glomerular capillary hydrostatic pressure (P_GC), which reduces GFR."
    },
    {
      prompt: "What happens with moderate efferent arteriolar constriction?",
      options: [
        "RPF falls, P_GC rises, GFR rises modestly and filtration fraction rises",
        "RPF rises, P_GC falls, GFR falls and filtration fraction falls",
        "RPF and GFR both rise in parallel so filtration fraction is unchanged",
        "RPF stays constant and Bowman's pressure rises"
      ],
      answer: 0,
      explain: "Moderate efferent constriction increases total renal resistance (lowering RPF) while backing up pressure into the glomerulus (raising P_GC). GFR increases modestly and filtration fraction (GFR / RPF) rises clearly."
    },
    {
      prompt: "Why does severe efferent arteriolar constriction eventually cause GFR to fall below baseline?",
      options: [
        "RPF falls so low that plasma proteins concentrate steeply, raising pi_GC until it opposes filtration",
        "Bowman's space oncotic pressure rises above 40 mmHg",
        "Efferent constriction dilates the afferent arteriole and drops P_GC",
        "The filtration coefficient Kf drops to zero immediately"
      ],
      answer: 0,
      explain: "At very high efferent resistance, RPF drops markedly and a large fraction of plasma is filtered early in the capillary. Plasma oncotic pressure (pi_GC) shoots up rapidly, shrinking net filtration pressure along the capillary so overall GFR falls (Guyton & Hall)."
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
      explain: "Increased NaCl uptake via macula densa NKCC2 triggers ATP/adenosine release, which acts on A1 receptors to constrict the afferent arteriole, bringing P_GC and GFR back down towards baseline."
    },
    {
      prompt: "Why are NSAIDs particularly dangerous for GFR in a volume-depleted patient?",
      options: [
        "They inhibit vasodilator prostaglandins (PGE2/PGI2) that normally keep the afferent arteriole dilated",
        "They block angiotensin II receptors on the efferent arteriole",
        "They raise Bowman's space pressure by causing ureteric spasm",
        "They increase plasma albumin concentration and pi_GC"
      ],
      answer: 0,
      explain: "In hypovolaemia, sympathetic tone and angiotensin II constrict renal vessels, so glomerular perfusion relies on prostaglandin-mediated afferent vasodilation. NSAIDs inhibit COX and remove this afferent defence, dropping RPF and GFR (NICE NG148)."
    },
    {
      prompt: "Why can starting an ACE inhibitor cause a sharp drop in GFR in bilateral renal artery stenosis?",
      options: [
        "Removing angiotensin II dilates the efferent arteriole, which was maintaining P_GC distal to the stenosis",
        "ACE inhibitors directly constrict the afferent arteriole via adenosine",
        "ACE inhibitors block proximal SGLT2 and raise Bowman's pressure",
        "ACE inhibitors increase renal blood flow so fast that filtration cannot occur"
      ],
      answer: 0,
      explain: "Distal to bilateral renal artery stenosis, afferent perfusion pressure is low and GFR is maintained by angiotensin II-mediated efferent constriction. Blocking angiotensin II dilates the efferent arteriole and causes P_GC and GFR to fall abruptly."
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
        "Bowman's space hydrostatic pressure (P_BS) rises, directly reducing net filtration pressure",
        "Arterial plasma oncotic pressure (pi_A) doubles",
        "Glomerular capillary hydrostatic pressure (P_GC) rises to 120 mmHg",
        "Bowman's space oncotic pressure (pi_BS) becomes negative"
      ],
      answer: 0,
      explain: "Back-pressure from the obstructed urinary tract elevates tubular and Bowman's space hydrostatic pressure (P_BS), opposing P_GC and reducing net filtration pressure (P_GC - P_BS - pi_GC) and GFR."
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
    var H = compact ? 290 : 330;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var padL = compact ? 44 : 62;
    var padR = compact ? 18 : 30;
    var padT = compact ? 28 : 30;
    var padB = compact ? 48 : 52;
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
    svg.appendChild(el("text", { x: xAt(0), y: H - 24, "text-anchor": "start", fill: p.text, "font-size": fs, "font-weight": "700" }, "Afferent end"));
    svg.appendChild(el("text", { x: xAt(1), y: H - 24, "text-anchor": "end", fill: p.text, "font-size": fs, "font-weight": "700" }, "Efferent end"));
    svg.appendChild(el("text", { x: xAt(0.5), y: H - 8, "text-anchor": "middle", fill: p.muted, "font-size": fs }, "Distance along glomerular capillary"));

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

    /* Opposing sum P_BS + pi_GC (dashed orange) */
    var oppD = prof.map(function (pt, i) {
      return (i === 0 ? "M " : "L ") + xAt(pt.x).toFixed(1) + " " + yAt(pt.opp).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", {
      d: oppD, fill: "none", stroke: p.orange, "stroke-width": 3, "stroke-dasharray": "8 5"
    }));

    /* P_GC line (solid blue) */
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

    /* Direct curve labels with surface halo */
    function haloText(x, y, txt, col, anchor) {
      svg.appendChild(el("text", {
        x: x, y: y, "text-anchor": anchor || "start", fill: col,
        "font-size": fsBold, "font-weight": "700",
        "paint-order": "stroke", stroke: p.surface, "stroke-width": 4, "stroke-linejoin": "round"
      }, txt));
    }

    var yPgcLab = Math.max(padT + 14, yAt(res.pgcStart) - 10);
    haloText(xAt(0.04), yPgcLab, "P_GC ~" + Math.round(res.pgcStart) + " mmHg", p.blue, "start");

    var oppEndY = Math.min(padT + plotH - 12, Math.max(padT + 26, yAt(res.pbs + res.piEnd) + 16));
    haloText(xAt(0.96), oppEndY, "P_BS + π_GC (" + Math.round(res.piStart) + "→" + Math.round(res.piEnd) + ")", p.orange, "end");

    var pbsLabY = Math.max(padT + 18, Math.min(padT + plotH - 6, yPbs - 7));
    haloText(xAt(0.04), pbsLabY, "P_BS " + Math.round(res.pbs), p.magenta, "start");

    /* NFP annotation in the middle of the band */
    if (res.nfpMean > 0.5) {
      var midPt = prof[Math.floor(prof.length * 0.42)];
      var midY = (yAt(midPt.pgc) + yAt(Math.min(midPt.pgc, midPt.opp))) / 2 + 4;
      haloText(xAt(0.42), midY, "NFP ~" + res.nfpMean.toFixed(1) + " mmHg", p.magenta, "middle");
    } else {
      haloText(xAt(0.5), padT + plotH * 0.35, "No net filtration (NFP = 0)", p.magenta, "middle");
    }
  }

  /* ===================== RENDER AUTOREGULATION SVG ===================== */
  function renderAutoSvg() {
    var svg = document.getElementById("autoSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var W = compact ? 340 : 680;
    var H = compact ? 290 : 330;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var padL = compact ? 46 : 62;
    var padR = compact ? 46 : 66;
    var padT = compact ? 30 : 30;
    var padB = compact ? 48 : 52;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var minM = 45, maxM = 210;
    var maxGfr = 250;
    var maxRbf = 2200;

    function xM(m) { return padL + ((m - minM) / (maxM - minM)) * plotW; }
    function yG(g) { return padT + plotH * (1 - Math.max(0, Math.min(maxGfr, g)) / maxGfr); }
    function yR(r) { return padT + plotH * (1 - Math.max(0, Math.min(maxRbf, r)) / maxRbf); }

    var fs = compact ? 11.5 : 13;

    /* Autoregulatory plateau zone ~80 to ~180 mmHg */
    var x80 = xM(80), x180 = xM(180);
    svg.appendChild(el("rect", { x: x80, y: padT, width: x180 - x80, height: plotH, fill: p.plateau }));
    svg.appendChild(el("line", { x1: x80, y1: padT, x2: x80, y2: padT + plotH, stroke: p.grid, "stroke-dasharray": "4 4" }));
    svg.appendChild(el("line", { x1: x180, y1: padT, x2: x180, y2: padT + plotH, stroke: p.grid, "stroke-dasharray": "4 4" }));


    /* Horizontal grid & left/right ticks */
    [0, 50, 100, 150, 200, 250].forEach(function (g) {
      var y = yG(g);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: padL + plotW, y2: y, stroke: p.grid, "stroke-width": 1 }));
      svg.appendChild(el("text", { x: padL - 7, y: y + 4, "text-anchor": "end", fill: p.blue, "font-size": fs }, String(g)));
    });
    [0, 550, 1100, 1650, 2200].forEach(function (r) {
      var y = yR(r);
      svg.appendChild(el("text", { x: padL + plotW + 7, y: y + 4, "text-anchor": "start", fill: p.orange, "font-size": fs }, String(r)));
    });

    /* X ticks */
    [50, 80, 100, 140, 180, 210].forEach(function (m) {
      var x = xM(m);
      svg.appendChild(el("text", { x: x, y: padT + plotH + 18, "text-anchor": "middle", fill: p.muted, "font-size": fs }, String(m)));
    });

    /* Axes */
    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: padT + plotH, stroke: p.blue, "stroke-width": 1.6 }));
    svg.appendChild(el("line", { x1: padL + plotW, y1: padT, x2: padL + plotW, y2: padT + plotH, stroke: p.orange, "stroke-width": 1.6 }));
    svg.appendChild(el("line", { x1: padL, y1: padT + plotH, x2: padL + plotW, y2: padT + plotH, stroke: p.muted, "stroke-width": 1.6 }));

    /* Axis titles */
    svg.appendChild(el("text", { x: padL - 4, y: padT - 10, fill: p.blue, "font-size": fs, "font-weight": "700" }, "GFR"));
    svg.appendChild(el("text", { x: padL + plotW + 4, y: padT - 10, "text-anchor": "end", fill: p.orange, "font-size": fs, "font-weight": "700" }, "RBF"));
    svg.appendChild(el("text", { x: padL + plotW / 2, y: H - 8, "text-anchor": "middle", fill: p.text, "font-size": fs, "font-weight": "700" }, "Mean arterial pressure (mmHg)"));

    /* Sample points across MAP */
    var gfrPts = [];
    var rbfPts = [];
    var pasPts = [];
    for (var m = minM; m <= maxM; m += 5) {
      var cur = simulate({ map: m, raPct: state.raPct, rePct: state.rePct, piA: state.piA, pbs: state.pbs, myo: state.myo, tgf: state.tgf });
      var pas = simulate({ map: m, raPct: state.raPct, rePct: state.rePct, piA: state.piA, pbs: state.pbs, myo: false, tgf: false });
      gfrPts.push([m, cur.gfr]);
      rbfPts.push([m, cur.rbf]);
      pasPts.push([m, pas.gfr]);
    }

    /* Passive reference curve (grey dashed) */
    var pasD = pasPts.map(function (pt, i) {
      return (i === 0 ? "M " : "L ") + xM(pt[0]).toFixed(1) + " " + yG(pt[1]).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", { d: pasD, fill: "none", stroke: p.grey, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: "0.75" }));

    /* RBF curve (orange dashed) */
    var rbfD = rbfPts.map(function (pt, i) {
      return (i === 0 ? "M " : "L ") + xM(pt[0]).toFixed(1) + " " + yR(pt[1]).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", { d: rbfD, fill: "none", stroke: p.orange, "stroke-width": 2.8, "stroke-dasharray": "8 5" }));

    /* GFR curve (blue solid) */
    var gfrD = gfrPts.map(function (pt, i) {
      return (i === 0 ? "M " : "L ") + xM(pt[0]).toFixed(1) + " " + yG(pt[1]).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", { d: gfrD, fill: "none", stroke: p.blue, "stroke-width": 3.2 }));

    /* Current MAP marker */
    var now = simulate(state);
    var xNow = xM(state.map);
    svg.appendChild(el("line", { x1: xNow, y1: padT, x2: xNow, y2: padT + plotH, stroke: p.magenta, "stroke-width": 2.2, "stroke-dasharray": "3 3" }));
    svg.appendChild(el("circle", { cx: xNow, cy: yG(now.gfr), r: 5.5, fill: p.blue, stroke: p.surface, "stroke-width": 2 }));
    svg.appendChild(el("rect", { x: xNow - 4.5, y: yR(now.rbf) - 4.5, width: 9, height: 9, fill: p.orange, stroke: p.surface, "stroke-width": 1.8 }));

    var tagW = compact ? 64 : 78;
    var tagX = Math.max(padL + 2, Math.min(padL + plotW - tagW - 2, xNow - tagW / 2));
    svg.appendChild(el("rect", { x: tagX, y: padT + plotH - 24, width: tagW, height: 20, rx: 6, fill: p.magenta }));
    svg.appendChild(el("text", { x: tagX + tagW / 2, y: padT + plotH - 10, "text-anchor": "middle", fill: "#FFFFFF", "font-size": compact ? 11.5 : 12.5, "font-weight": "700" }, "MAP " + state.map));
    svg.appendChild(el("text", {
      x: (x80 + x180) / 2, y: padT + 16, "text-anchor": "middle",
      fill: p.blue, "font-size": fs, "font-weight": "700",
      "paint-order": "stroke", stroke: p.surface, "stroke-width": 4, "stroke-linejoin": "round"
    }, compact ? "Plateau (~80 to 180)" : "Autoregulatory plateau (~80 to 180 mmHg)"));
  }

  /* ===================== UI RENDERING ===================== */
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
    var diff = cur - base;
    if (Math.abs(diff) < 1) return { txt: "At baseline (~" + base + ")", cls: "" };
    return {
      txt: (diff > 0 ? "+" : "") + Math.round(diff) + " " + unit + " vs baseline",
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

    var dRpf = deltaLabel(res.rpf, 625, "mL/min");
    var dGfr = deltaLabel(res.gfr, 125, "mL/min");
    var elDr = document.getElementById("kpiRpfDelta");
    if (elDr) { elDr.textContent = dRpf.txt; elDr.className = "gf-kpi-delta " + dRpf.cls; }
    var elDg = document.getElementById("kpiGfrDelta");
    if (elDg) { elDg.textContent = dGfr.txt; elDg.className = "gf-kpi-delta " + dGfr.cls; }
    var elDf = document.getElementById("kpiFfDelta");
    if (elDf) {
      var ffDiff = res.ff - 20;
      elDf.textContent = Math.abs(ffDiff) < 0.8 ? "Baseline (~20%)" : ((ffDiff > 0 ? "+" : "") + ffDiff.toFixed(1) + "% vs baseline");
      elDf.className = "gf-kpi-delta " + (ffDiff > 2 ? "is-up" : (ffDiff < -3 ? "is-down" : ""));
    }
    var elDn = document.getElementById("kpiNfpDelta");
    if (elDn) elDn.textContent = "P_GC ~" + Math.round(res.pgcStart) + " mmHg";

    /* Formula live */
    var fLive = document.getElementById("formulaLive");
    if (fLive) {
      fLive.innerHTML = "GFR = K<sub>f</sub> × NFP = ~" + res.gfr + " mL/min (mean NFP ~" + res.nfpMean.toFixed(1) + " mmHg)";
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
        pNote.innerHTML = "<strong>Custom settings:</strong> MAP " + state.map + " mmHg, afferent " + fmtTone(state.raPct).toLowerCase() + ", efferent " + fmtTone(state.rePct).toLowerCase() + ", π_A " + state.piA + " mmHg, P_BS " + state.pbs + " mmHg. Tap any clinical scenario above or Reset to return to baseline.";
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
        dirEl.textContent = "High efferent tone: steep π_GC rise now pulls GFR down despite high P_GC.";
      } else if (state.rePct >= 20) {
        dirEl.textContent = "Moderate efferent constriction: RPF falls, GFR rises modestly, FF rises.";
      } else if (state.raPct >= 15) {
        dirEl.textContent = "Afferent constriction: RPF, P_GC and GFR all fall.";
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
      window.PhysioTool.initQuiz({
        questions: QUIZ
      });
    }
  });
})();
