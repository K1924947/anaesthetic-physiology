/* Interactive Heart Failure Physiology explorer.
   Frank-Starling curves (Normal, HFrEF, HFmrEF, HFpEF), preload slider,
   neurohormonal pathways, drug class actions, and Test yourself! */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var PHENOTYPES = [
    {
      id: "normal",
      label: "Normal LV",
      ef: "~60%",
      defaultPreload: 9,
      svFn: function (p) { return 105 * (1 - Math.exp(-0.14 * p)); },
      badge: "Normal ventricular function",
      summary: "Steep Frank-Starling ascent over normal filling pressures (LVEDP 6 to 12 mmHg): modest rises in preload produce a robust increase in stroke volume without reaching pulmonary congestion.",
      points: [
        "Operating point sits around LVEDP 8 to 10 mmHg with stroke volume ~70 to 75 mL.",
        "Plenty of preload reserve before LVEDP approaches the pulmonary congestion threshold (~18 to 20 mmHg)."
      ]
    },
    {
      id: "hfref",
      label: "HFrEF (LVEF ≤40%)",
      ef: "≤40%",
      defaultPreload: 20,
      svFn: function (p) { return 52 * (1 - Math.exp(-0.13 * p)); },
      badge: "Systolic dysfunction · Reduced EF",
      summary: "The Frank-Starling curve is shifted downwards and flattened. Even at high LVEDP (20 mmHg), stroke volume remains low (~48 mL) and the patient sits in the pulmonary congestion zone.",
      points: [
        "An intact human heart does not operate on a true descending limb; the pericardium and connective tissue prevent sarcomere overstretch.",
        "Because the curve is flat at high LVEDP, loop diuretics can move the operating point leftwards (relieving pulmonary oedema) with minimal drop in stroke volume.",
        "Prognostic four-pillar therapy (ACEi/ARNI, beta-blocker, MRA, SGLT2i) blunts maladaptive remodelling and shifts the curve upwards over time."
      ]
    },
    {
      id: "hfmref",
      label: "HFmrEF (LVEF 41 to 49%)",
      ef: "41 to 49%",
      defaultPreload: 16,
      svFn: function (p) { return 72 * (1 - Math.exp(-0.135 * p)); },
      badge: "Mildly reduced EF",
      summary: "Intermediate downward shift of the Frank-Starling curve between normal and HFrEF. Often shares ischaemic aetiology and therapeutic overlap with HFrEF.",
      points: [
        "Defined by LVEF 41 to 49% alongside symptoms or signs of heart failure (ESC / NICE NG106).",
        "May represent recovering HFrEF, early progressive systolic impairment, or an overlap phenotype.",
        "SGLT2 inhibitors have strong evidence across the EF spectrum; neurohormonal agents used in HFrEF are often considered."
      ]
    },
    {
      id: "hfpef",
      label: "HFpEF (LVEF ≥50%)",
      ef: "≥50%",
      defaultPreload: 19,
      svFn: function (p) { return 66 * (1 - Math.exp(-0.16 * p)); },
      badge: "Diastolic dysfunction · Preserved EF",
      summary: "Ejection fraction is preserved (≥50%), but a stiff, poorly relaxing ventricle requires much higher LVEDP to achieve a given end-diastolic volume, so small fluid loads rapidly trigger pulmonary congestion.",
      points: [
        "Concentric remodelling (often linked to hypertension, ageing, obesity, diabetes or AF) shifts the diastolic compliance curve upwards.",
        "The operating window is narrow: excessive diuresis can drop preload and stroke volume sharply, while modest fluid overload spikes LVEDP above 18 to 20 mmHg.",
        "SGLT2 inhibitors (dapagliflozin / empagliflozin) reduce HF hospitalisations; loop diuretics relieve congestion alongside comorbidity control."
      ]
    }
  ];

  var PATHWAYS = [
    {
      id: "sns",
      label: "SNS activation",
      kind: "Pathway",
      deltaPreload: 0,
      curveBoost: 0.08,
      title: "Sympathetic nervous system (SNS)",
      body: "Baroreceptors sense reduced effective arterial blood volume and increase noradrenaline release. Acutely this raises heart rate, contractility and arteriolar tone to maintain MAP. Chronically, persistent beta-1 stimulation drives myocyte apoptosis, arrhythmias, downregulation of beta-1 receptors and higher myocardial oxygen demand."
    },
    {
      id: "raas",
      label: "RAAS activation",
      kind: "Pathway",
      deltaPreload: 4,
      curveBoost: -0.05,
      title: "Renin-angiotensin-aldosterone system (RAAS)",
      body: "Reduced renal perfusion and beta-1 stimulation trigger renin release, raising angiotensin II and aldosterone. Angiotensin II causes systemic vasoconstriction (raising afterload) and efferent glomerular constriction; aldosterone drives Na+ and water retention (raising preload) and myocardial fibrosis."
    },
    {
      id: "adh",
      label: "ADH (vasopressin)",
      kind: "Pathway",
      deltaPreload: 3,
      curveBoost: -0.02,
      title: "Antidiuretic hormone (ADH / arginine vasopressin)",
      body: "Non-osmotic baroreceptor release of ADH inserts aquaporin-2 channels in the renal collecting duct, retaining free water. This expands intravascular volume (preload) and can cause dilutional hyponatraemia, a marker of advanced neurohormonal activation."
    },
    {
      id: "np",
      label: "Natriuretic peptides",
      kind: "Pathway",
      deltaPreload: -3,
      curveBoost: 0.04,
      title: "Natriuretic peptides (ANP and BNP)",
      body: "Released by stretched atrial (ANP) and ventricular (BNP) myocytes. They act via cGMP to cause balanced vasodilation, natriuresis and inhibition of renin and aldosterone. They are degraded by neprilysin, which is why neprilysin inhibition (sacubitril) augments their protective effects."
    }
  ];

  var DRUGS = [
    {
      id: "acei",
      label: "ACEi / ARB",
      kind: "Drug class",
      deltaPreload: -2,
      curveBoost: 0.14,
      title: "ACE inhibitors / Angiotensin receptor blockers",
      body: "Reduce angiotensin II and aldosterone signalling, lowering afterload and venous congestion while attenuating ventricular remodelling and fibrosis. Monitor U&Es (creatinine and potassium) after initiation and dose titration."
    },
    {
      id: "arni",
      label: "ARNI (sacubitril-valsartan)",
      kind: "Drug class",
      deltaPreload: -3,
      curveBoost: 0.2,
      title: "ARNI (sacubitril-valsartan)",
      body: "Combines valsartan (ARB) with sacubitril, a neprilysin inhibitor. Neprilysin degrades multiple endogenous vasoactive peptides (ANP, BNP, CNP, bradykinin and adrenomedullin), not BNP alone. Blocking it enhances natriuresis and vasodilation while valsartan blocks RAAS. Requires a 36-hour washout from any ACEi to avoid angioedema."
    },
    {
      id: "bb",
      label: "Beta-blocker",
      kind: "Drug class",
      deltaPreload: 0,
      curveBoost: 0.15,
      title: "Beta-blockers (bisoprolol, carvedilol, nebivolol)",
      body: "Block chronic sympathetic overstimulation, slowing heart rate (extending diastolic filling time), lowering myocardial oxygen demand, reducing sudden arrhythmic death and promoting reverse remodelling. Acutely, beta-blockers lower contractility; the upward curve shift shown represents chronic reverse remodelling over months (not seen in a normal LV). Start low and titrate slowly once euvolaemic."
    },
    {
      id: "mra",
      label: "MRA",
      kind: "Drug class",
      deltaPreload: -2,
      curveBoost: 0.1,
      title: "Mineralocorticoid receptor antagonists (spironolactone, eplerenone)",
      body: "Block aldosterone receptors in the collecting duct and myocardium, reducing Na+ retention, potassium wasting and myocardial fibrosis. Monitor serum potassium and renal function closely."
    },
    {
      id: "sglt2i",
      label: "SGLT2 inhibitor",
      kind: "Drug class",
      deltaPreload: -2,
      curveBoost: 0.12,
      title: "SGLT2 inhibitors (dapagliflozin, empagliflozin)",
      body: "Promote glucosuria and osmotic natriuresis in the proximal tubule, reducing interstitial congestion and preload with minimal neurohormonal activation, alongside favourable renal and myocardial metabolic effects. Proven benefit across HFrEF, HFmrEF and HFpEF."
    },
    {
      id: "diuretic",
      label: "Loop diuretic",
      kind: "Drug class",
      deltaPreload: -6,
      curveBoost: 0,
      title: "Loop diuretics (furosemide, bumetanide)",
      body: "Inhibit the NKCC2 cotransporter in the thick ascending limb of the loop of Henle, shifting the operating point leftwards along the Frank-Starling curve out of the pulmonary congestion zone. Essential for symptomatic relief of oedema and dyspnoea; monitor renal function and electrolytes."
    }
  ];

  var COMPARE = [
    {
      id: "hfref",
      title: "HFrEF (LVEF ≤40%)",
      bullets: [
        "Impaired systolic contraction; dilated, eccentric LV remodelling",
        "Flattened, downward-shifted Frank-Starling curve",
        "Core therapy: 4 pillars (ACEi/ARNI, beta-blocker, MRA, SGLT2i) + loop diuretic for congestion"
      ]
    },
    {
      id: "hfmref",
      title: "HFmrEF (LVEF 41 to 49%)",
      bullets: [
        "Mildly reduced systolic function; often ischaemic or transitional phenotype",
        "Intermediate downward shift on the Frank-Starling curve",
        "NICE NG106: consider all four HFrEF drug classes (ACEi/ARB or ARNI, beta-blocker, MRA, SGLT2i) plus loop diuretic for congestion"
      ]
    },
    {
      id: "hfpef",
      title: "HFpEF (LVEF ≥50%)",
      bullets: [
        "Impaired diastolic relaxation and stiff LV; concentric remodelling",
        "High LVEDP for normal volumes; steep sensitivity to fluid overload",
        "SGLT2i and an MRA (NICE NG106 / ESC), loop diuretic for congestion, and strict management of hypertension, AF and comorbidities"
      ]
    }
  ];

  var QUIZ = [
    {
      pheno: "hfref",
      prompt: "Which statement accurately describes the Frank-Starling curve in an intact failing human heart?",
      options: [
        "It shifts downwards and flattens; pericardial and connective-tissue constraint prevents a descending limb in vivo",
        "It shifts upwards and steepens because sarcomeres overstretch",
        "It routinely operates on a steep descending limb where raising preload halves stroke volume",
        "Preload has no relationship to pulmonary capillary pressure"
      ],
      answer: 0,
      explain: "In vivo, the pericardium and extracellular matrix prevent sarcomere overstretch. The failing curve is shifted downwards and flattened, so rising LVEDP causes pulmonary congestion rather than a true descending limb."
    },
    {
      pheno: "hfref",
      prompt: "Sacubitril inhibits neprilysin. Which endogenous peptides does neprilysin degrade?",
      options: [
        "BNP only",
        "ANP, BNP, CNP, bradykinin and adrenomedullin",
        "Renin and aldosterone only",
        "Noradrenaline and adrenaline only"
      ],
      answer: 1,
      explain: "Neprilysin degrades multiple endogenous vasoactive peptides including ANP, BNP, CNP, bradykinin and adrenomedullin. Its effect on bradykinin is why a 36-hour washout from ACE inhibitors is mandatory."
    },
    {
      pheno: "hfmref",
      prompt: "Under NICE NG106 (UK), which LVEF range defines HFmrEF?",
      options: [
        "≤ 35%",
        "≤ 40%",
        "41 to 49%",
        "≥ 50%"
      ],
      answer: 2,
      explain: "Under NICE NG106, HFrEF is LVEF ≤40%, HFmrEF (mildly reduced) is 41 to 49%, and HFpEF is ≥50% with evidence of diastolic/structural abnormality. Note that ESC 2026 removed HFmrEF and defines HFrEF as LVEF <50%."
    },
    {
      pheno: "hfref",
      prompt: "Why does a loop diuretic often relieve dyspnoea in decompensated HFrEF without causing a large drop in stroke volume?",
      options: [
        "It directly increases myocardial contractility",
        "It moves the operating point leftwards along the flat portion of the curve, lowering LVEDP out of the congestion zone",
        "It blocks beta-1 receptors on the sinoatrial node",
        "It doubles systemic vascular resistance"
      ],
      answer: 1,
      explain: "On the flat part of the failing Frank-Starling curve, lowering LVEDP from 22 to 15 mmHg relieves pulmonary capillary hydrostatic pressure with minimal fall in stroke volume, though renal function and electrolytes should be monitored."
    },
    {
      pheno: "hfpef",
      prompt: "A 76-year-old with longstanding hypertension has exertional dyspnoea, raised NT-proBNP and an LVEF of 58% with LV hypertrophy. What is the dominant haemodynamic abnormality?",
      options: [
        "Severe loss of systolic contractility",
        "Stiff, poorly relaxing LV causing raised LVEDP despite preserved EF (HFpEF)",
        "Primary right-to-left intracardiac shunt",
        "Low systemic vascular resistance"
      ],
      answer: 1,
      explain: "HFpEF (LVEF ≥50%) is driven by impaired diastolic relaxation and reduced ventricular compliance, so high filling pressures develop even at normal end-diastolic volumes."
    },
    {
      pheno: "hfref",
      prompt: "Under NICE NG106, an untreated patient with suspected chronic heart failure and an NT-proBNP above 2,000 ng/L should have specialist assessment and echocardiography within:",
      options: [
        "2 weeks",
        "6 weeks",
        "6 months",
        "No referral needed"
      ],
      answer: 0,
      explain: "NICE NG106 recommends urgent specialist assessment and transthoracic echocardiography within 2 weeks when NT-proBNP is above 2,000 ng/L (and within 6 weeks for 400 to 2,000 ng/L)."
    }
  ];

  var state = {
    phenoId: "hfref",
    preload: 20,
    activeModifier: null // { id, kind, ... }
  };

  function getPheno() {
    for (var i = 0; i < PHENOTYPES.length; i++) {
      if (PHENOTYPES[i].id === state.phenoId) return PHENOTYPES[i];
    }
    return PHENOTYPES[0];
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function effectivePreload() {
    var p = state.preload + (state.activeModifier ? state.activeModifier.deltaPreload : 0);
    return Math.max(4, Math.min(28, p));
  }

  function effectiveSv(pheno, p) {
    var m = state.activeModifier;
    var boost = (m && !(pheno.id === "normal" && m.kind === "Drug class")) ? (1 + m.curveBoost) : 1;
    return pheno.svFn(p) * boost;
  }

  function renderSvg() {
    var svg = document.getElementById("hfSvg");
    if (!svg) return;
    svg.innerHTML = "";

    var pheno = getPheno();
    var normal = PHENOTYPES[0];
    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 640, H = compact ? 270 : 330;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 48 : 56, padR = compact ? 14 : 20, padT = 26, padB = 46;
    var fs = compact ? 14 : 12, fsSm = compact ? 13.5 : 11.5;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xOf(p) { return padL + (p / 30) * plotW; }
    function yOf(sv) { return padT + plotH - (sv / 115) * plotH; }

    var defs = el("defs");
    var pat = el("pattern", { id: "hfCongest", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    pat.appendChild(el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "var(--series-c)", "stroke-width": 1.5, opacity: 0.25 }));
    defs.appendChild(pat);
    svg.appendChild(defs);

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    // Pulmonary congestion zone (LVEDP >= 18 mmHg)
    var congX = xOf(18);
    svg.appendChild(el("rect", {
      x: congX, y: padT, width: W - padR - congX, height: plotH,
      fill: "url(#hfCongest)"
    }));
    svg.appendChild(el("line", {
      x1: congX, y1: padT, x2: congX, y2: H - padB,
      stroke: "var(--series-c)", "stroke-width": 1.8, "stroke-dasharray": "3 4"
    }));
    svg.appendChild(el("text", {
      x: congX + 6, y: padT + 15, fill: "var(--series-c)",
      "font-family": "var(--font-sans)", "font-size": fsSm, "font-weight": 700
    }, compact ? "Congestion (>18)" : "Pulmonary congestion (>18 mmHg)"));

    // Grid
    [0, 25, 50, 75, 100].forEach(function (sv) {
      var y = yOf(sv);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: padL - 7, y: y + 4.5, "text-anchor": "end", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs }, String(sv)));
    });
    (compact ? [0, 10, 20, 30] : [0, 5, 10, 15, 20, 25, 30]).forEach(function (p) {
      var x = xOf(p);
      svg.appendChild(el("line", { x1: x, y1: padT, x2: x, y2: H - padB, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: x, y: H - padB + 19, "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs }, String(p)));
    });

    // Axes
    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("text", {
      x: 16, y: padT + plotH / 2, transform: "rotate(-90 16 " + (padT + plotH / 2) + ")",
      "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "Stroke volume (mL)"));
    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 8, "text-anchor": "middle",
      fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "LV end-diastolic pressure, LVEDP (mmHg)"));

    // Dashed normal reference curve
    var normPts = [];
    for (var p = 0; p <= 28; p += 0.5) {
      normPts.push(xOf(p).toFixed(1) + "," + yOf(normal.svFn(p)).toFixed(1));
    }
    svg.appendChild(el("polyline", {
      points: normPts.join(" "), fill: "none", stroke: "var(--series-e)",
      "stroke-width": 2, "stroke-dasharray": "6 5"
    }));
    svg.appendChild(el("text", {
      x: xOf(16.8), y: yOf(normal.svFn(16.8)) - 10, "text-anchor": "end",
      fill: "var(--series-e)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "Normal"));

    // Active phenotype curve (with modifier boost if selected)
    var actPts = [];
    for (var q = 0; q <= 28; q += 0.5) {
      actPts.push(xOf(q).toFixed(1) + "," + yOf(effectiveSv(pheno, q)).toFixed(1));
    }
    svg.appendChild(el("polyline", {
      points: actPts.join(" "), fill: "none", stroke: "var(--series-a)", "stroke-width": 3.2
    }));

    // Base operating point
    var baseX = xOf(state.preload);
    var baseY = yOf(pheno.svFn(state.preload));

    if (state.activeModifier) {
      var modP = effectivePreload();
      var modSv = effectiveSv(pheno, modP);
      var modX = xOf(modP);
      var modY = yOf(modSv);

      // Ghost baseline dot
      svg.appendChild(el("circle", { cx: baseX, cy: baseY, r: 5.5, fill: "var(--surface)", stroke: "var(--series-e)", "stroke-width": 2 }));
      // Shift arrow line
      svg.appendChild(el("line", {
        x1: baseX, y1: baseY, x2: modX, y2: modY,
        stroke: "var(--series-b)", "stroke-width": 2.4, "stroke-dasharray": "4 3"
      }));
      // New operating point (diamond)
      var dpts = modX + "," + (modY - 8) + " " + (modX + 8) + "," + modY + " " + modX + "," + (modY + 8) + " " + (modX - 8) + "," + modY;
      svg.appendChild(el("polygon", { points: dpts, fill: "var(--series-b)", stroke: "var(--surface)", "stroke-width": 2 }));
      svg.appendChild(el("text", {
        x: Math.min(W - padR - 60, Math.max(padL + 60, modX)), y: Math.max(padT + 28, modY - 12), "text-anchor": "middle",
        fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
      }, state.activeModifier.label));
    } else {
      svg.appendChild(el("circle", { cx: baseX, cy: baseY, r: 7.5, fill: "var(--series-a)", stroke: "var(--surface)", "stroke-width": 2.5 }));
      svg.appendChild(el("text", {
        x: Math.min(W - padR - 60, Math.max(padL + 60, baseX)), y: Math.max(padT + 28, baseY - 12), "text-anchor": "middle",
        fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
      }, "Operating point"));
    }
  }

  function renderReadout() {
    var box = document.getElementById("hfReadout");
    if (!box) return;
    var pheno = getPheno();
    var p = effectivePreload();
    var sv = Math.round(effectiveSv(pheno, p));
    var status = p > 18 ? "Pulmonary congestion" : (p < 6 ? "Low filling pressure" : (p <= 12 ? "Normal filling pressure" : "Raised filling pressure"));
    box.innerHTML =
      '<div class="pt-stat"><span class="pt-stat-label">Phenotype</span><span class="pt-stat-val">' + pheno.label.split(" (")[0] + '</span><span class="pt-stat-sub">LVEF ' + pheno.ef + '</span></div>' +
      '<div class="pt-stat"><span class="pt-stat-label">LVEDP</span><span class="pt-stat-val">' + p + ' mmHg</span><span class="pt-stat-sub">' + (state.activeModifier ? 'with ' + state.activeModifier.label : 'baseline') + '</span></div>' +
      '<div class="pt-stat"><span class="pt-stat-label">Est. stroke volume</span><span class="pt-stat-val">' + sv + ' mL</span><span class="pt-stat-sub">schematic</span></div>' +
      '<div class="pt-stat"><span class="pt-stat-label">Congestion status</span><span class="pt-stat-val">' + (p >= 18 ? 'High risk' : 'Below threshold') + '</span><span class="pt-stat-sub">' + status + '</span></div>';
  }

  function renderExplain() {
    var box = document.getElementById("hfExplain");
    if (!box) return;
    var pheno = getPheno();
    var html = '<span class="pt-badge">' + pheno.badge + '</span>';
    html += '<h3>' + pheno.label + '</h3>';
    html += '<p>' + pheno.summary + '</p>';
    html += '<ul>' + pheno.points.map(function (pt) { return '<li>' + pt + '</li>'; }).join("") + '</ul>';
    if (state.activeModifier) {
      html += '<div class="pt-callout"><strong>' + state.activeModifier.kind + ': ' + state.activeModifier.title + '.</strong> ' + state.activeModifier.body + '</div>';
    }
    box.innerHTML = html;
  }

  function renderCompare() {
    var grid = document.getElementById("hfCompareGrid");
    if (!grid) return;
    grid.innerHTML = COMPARE.map(function (c) {
      var sel = c.id === state.phenoId ? " is-selected" : "";
      return '<article class="pt-compare-card' + sel + '">' +
        '<h3>' + c.title + '</h3>' +
        '<ul>' + c.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join("") + '</ul>' +
      '</article>';
    }).join("");
  }

  function selectPheno(id) {
    state.phenoId = id;
    var pheno = getPheno();
    state.preload = pheno.defaultPreload;
    var slider = document.getElementById("hfPreload");
    var valEl = document.getElementById("hfPreloadVal");
    if (slider) slider.value = String(state.preload);
    if (valEl) valEl.textContent = state.preload + " mmHg";
    document.querySelectorAll("#hfPhenotypes button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    renderSvg();
    renderReadout();
    renderExplain();
    renderCompare();
  }

  function selectModifier(item) {
    state.activeModifier = (state.activeModifier && state.activeModifier.id === item.id) ? null : item;
    document.querySelectorAll("#hfPathways button, #hfDrugs button").forEach(function (b) {
      b.setAttribute("aria-pressed", (state.activeModifier && b.getAttribute("data-id") === state.activeModifier.id) ? "true" : "false");
    });
    renderSvg();
    renderReadout();
    renderExplain();
  }

  function init() {
    var pWrap = document.getElementById("hfPhenotypes");
    if (pWrap) {
      PHENOTYPES.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.phenoId ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectPheno(p.id); });
        pWrap.appendChild(b);
      });
    }

    var pathWrap = document.getElementById("hfPathways");
    if (pathWrap) {
      PATHWAYS.forEach(function (item) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "pt-chip";
        c.setAttribute("data-id", item.id);
        c.setAttribute("aria-pressed", "false");
        c.textContent = item.label;
        c.addEventListener("click", function () { selectModifier(item); });
        pathWrap.appendChild(c);
      });
    }

    var drugWrap = document.getElementById("hfDrugs");
    if (drugWrap) {
      DRUGS.forEach(function (item) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "pt-chip";
        c.setAttribute("data-id", item.id);
        c.setAttribute("aria-pressed", "false");
        c.textContent = item.label;
        c.addEventListener("click", function () { selectModifier(item); });
        drugWrap.appendChild(c);
      });
    }

    var slider = document.getElementById("hfPreload");
    var valEl = document.getElementById("hfPreloadVal");
    if (slider) {
      slider.addEventListener("input", function () {
        state.preload = Number(slider.value);
        if (valEl) valEl.textContent = state.preload + " mmHg";
        renderSvg();
        renderReadout();
      });
    }

    selectPheno("hfref");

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
          if (q.pheno) selectPheno(q.pheno);
        }
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
