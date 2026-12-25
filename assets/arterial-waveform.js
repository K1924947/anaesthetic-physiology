/* Interactive Arterial Pressure Waveform explorer.
   Presets, clickable landmarks, fast-flush square-wave damping test, and Test yourself! */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var PRESETS = [
    {
      id: "normal",
      label: "Normal",
      sbp: 120, dbp: 80, map: 93, ppv: "4%",
      damping: "Optimal",
      badge: "Normal radial trace",
      summary: "Steep systolic upstroke starting as the aortic valve opens, a clear dicrotic notch at aortic valve closure, and a smooth exponential diastolic runoff.",
      points: [
        "Upstroke begins at the end of isovolumetric contraction when the aortic valve opens.",
        "Dicrotic notch sits about one-third of the way down the descending limb (lower and slightly later in a radial line than in the aortic root).",
        "MAP (~93 mmHg) is determined by the area under the curve over one cardiac cycle."
      ],
      caveat: "Waveform shape alone cannot reliably quantify contractility, SVR or fluid status without checking damping and clinical context.",
      beats: function (u) { return beatNormal(u, 120, 80, 0.14, 0.34, 6); }
    },
    {
      id: "as",
      label: "Aortic stenosis",
      sbp: 104, dbp: 76, map: 87, ppv: "5%",
      damping: "Optimal",
      badge: "Pulsus parvus et tardus",
      summary: "Slow-rising, delayed and blunted systolic peak with a narrow pulse pressure (28 mmHg) and an anacrotic notch on the upstroke.",
      points: [
        "Fixed outflow obstruction slows left ventricular ejection, prolonging the upstroke and delaying peak systole.",
        "An anacrotic notch (shoulder) may appear on the ascending limb.",
        "The dicrotic notch is often diminished or slurred because valve closure is delayed and restricted."
      ],
      caveat: "An overdamped arterial line can mimic aortic stenosis by blunting the upstroke and narrowing pulse pressure: always perform a fast-flush test first.",
      beats: function (u) {
        if (u < 0.38) {
          var t = u / 0.38;
          var shoulder = t > 0.35 && t < 0.52 ? -3.5 * Math.sin(((t - 0.35) / 0.17) * Math.PI) : 0;
          return 76 + 28 * Math.pow(Math.sin(t * Math.PI * 0.5), 1.35) + shoulder;
        }
        var d = (u - 0.38) / 0.62;
        return 76 + 28 * Math.exp(-2.6 * d);
      }
    },
    {
      id: "ar",
      label: "Aortic regurgitation",
      sbp: 148, dbp: 52, map: 84, ppv: "6%",
      damping: "Optimal",
      badge: "Wide pulse pressure / collapsing",
      summary: "Very steep upstroke to a high systolic peak, a steep diastolic collapse to a low DBP (52 mmHg), and a wide pulse pressure (96 mmHg). A double systolic peak (pulsus bisferiens) can be seen.",
      points: [
        "Large forward stroke volume produces a rapid, tall systolic upstroke.",
        "Retrograde flow back into the left ventricle during diastole causes rapid diastolic runoff and a low DBP.",
        "A double systolic peak (bisferiens pulse) may appear in severe AR or mixed AS/AR."
      ],
      caveat: "Severe vasodilation can also produce a low DBP and wide pulse pressure; correlate with clinical examination and echocardiography.",
      beats: function (u) {
        if (u < 0.12) return 52 + 96 * Math.sin((u / 0.12) * Math.PI * 0.5);
        if (u < 0.28) {
          var b = (u - 0.12) / 0.16;
          return 148 - 18 * Math.sin(b * Math.PI) + 4 * Math.sin(b * Math.PI * 2);
        }
        var d = (u - 0.28) / 0.72;
        return 52 + 78 * Math.exp(-3.4 * d);
      }
    },
    {
      id: "high_svr",
      label: "High SVR",
      sbp: 146, dbp: 98, map: 114, ppv: "4%",
      damping: "Optimal",
      badge: "Vasoconstricted",
      summary: "Elevated baseline diastolic pressure (98 mmHg), a high dicrotic notch, and a slow, flat diastolic runoff reflecting high arteriolar tone.",
      points: [
        "High arteriolar resistance slows peripheral runoff, keeping diastolic pressure elevated.",
        "Early wave reflection shifts the dicrotic notch higher on the descending limb.",
        "Seen with sympathetic surge, pain, hypothermia or vasopressor infusions."
      ],
      caveat: "Do not estimate SVR from waveform appearance alone; cardiac output and clinical perfusion must be assessed alongside pressure.",
      beats: function (u) { return beatNormal(u, 146, 98, 0.13, 0.31, 8); }
    },
    {
      id: "low_svr",
      label: "Low SVR (sepsis)",
      sbp: 102, dbp: 48, map: 64, ppv: "8%",
      damping: "Optimal",
      badge: "Vasodilated",
      summary: "Steep diastolic runoff down to a low DBP (48 mmHg), a low dicrotic notch, and a relatively wide pulse pressure despite a low MAP (64 mmHg).",
      points: [
        "Peripheral vasodilation lets blood run off rapidly into the venous system during diastole.",
        "The dicrotic notch shifts lower on the downslope and may become less prominent.",
        "Classic teaching pattern in distributive shock (such as sepsis or anaphylaxis) or after vasodilators."
      ],
      caveat: "Waveform shape alone cannot distinguish low SVR from aortic regurgitation or hypovolaemia without clinical assessment.",
      beats: function (u) {
        if (u < 0.12) return 48 + 54 * Math.sin((u / 0.12) * Math.PI * 0.5);
        if (u < 0.34) {
          var t = (u - 0.12) / 0.22;
          return 102 - 38 * t;
        }
        var d = (u - 0.34) / 0.66;
        var notch = d < 0.09 ? 3.5 * Math.sin((d / 0.09) * Math.PI) : 0;
        return 48 + 16 * Math.exp(-3.6 * d) + notch;
      }
    },
    {
      id: "ppv",
      label: "Hypovolaemia (PPV)",
      sbp: 104, dbp: 68, map: 78, ppv: "22%",
      damping: "Optimal",
      badge: "High pulse pressure variation",
      summary: "Marked respiratory swing in systolic pressure and pulse pressure across beats (PPV ~22%), with narrow systolic peaks and a low dicrotic notch.",
      points: [
        "During positive-pressure inspiration, raised intrathoracic pressure reduces venous return to the right ventricle and transiently boosts LV preload, creating cyclic swing in LV stroke volume.",
        "PPV = (PPmax minus PPmin) / PPmean. Values above 13% suggest preload responsiveness only when strict conditions apply.",
        "Strict PPV caveats: controlled mechanical ventilation, adequate tidal volume (~8 mL/kg), closed chest, regular sinus rhythm and no spontaneous breathing effort."
      ],
      caveat: "PPV is unreliable in spontaneous breathing, atrial fibrillation, low tidal volumes (<6 to 7 mL/kg), open-chest surgery or right ventricular failure.",
      multiBeat: true,
      beats: function (u, beatIdx) {
        var scale = [1.0, 0.72, 0.84, 1.06][beatIdx % 4];
        var dbp = 66 + (scale - 0.85) * 14;
        var sbp = dbp + 34 * scale;
        return beatNormal(u, sbp, dbp, 0.13, 0.31, 4);
      }
    },
    {
      id: "overdamped",
      label: "Overdamped",
      sbp: 102, dbp: 88, map: 93, ppv: "2%",
      damping: "Overdamped (0 oscillations)",
      badge: "Measurement artefact",
      summary: "Slurred, rounded systolic upstroke, absent dicrotic notch, artificially low SBP (102 mmHg) and artificially high DBP (88 mmHg), while MAP stays close to true (93 mmHg).",
      points: [
        "Common causes: air bubbles in tubing, blood clot at catheter tip, kinked cannula, low flush bag pressure (<300 mmHg) or loose connections.",
        "Fast-flush test shows 0 oscillations and a sluggish return to baseline.",
        "True pressure is still 120/80 mmHg (dashed reference): never treat an overdamped low SBP without checking the line."
      ],
      caveat: "Click 'Fast-flush test (square wave)' above to see the 0-oscillation overdamped square-wave response.",
      beats: function (u) {
        var raw = beatNormal(u, 120, 80, 0.18, 0.38, 0);
        return 93 + (raw - 93) * 0.42;
      }
    },
    {
      id: "underdamped",
      label: "Underdamped",
      sbp: 146, dbp: 70, map: 93, ppv: "6%",
      damping: "Underdamped (>2 oscillations)",
      badge: "Resonant artefact",
      summary: "Tall, narrow systolic overshoot (146 mmHg), exaggerated ringing oscillations on the downslope and artificially low DBP (70 mmHg), while MAP remains close to true (93 mmHg).",
      points: [
        "Common causes: excessively long or overly stiff/compliant tubing, extra stopcocks, or high heart rate approaching the system's natural frequency.",
        "Fast-flush test shows more than 2 oscillations (ringing) after release of the square wave.",
        "True pressure is still 120/80 mmHg (dashed reference): relying on the inflated SBP risks unnecessary antihypertensive treatment."
      ],
      caveat: "Click 'Fast-flush test (square wave)' above to see the >2 oscillation underdamped ringing response.",
      beats: function (u) {
        var base = beatNormal(u, 120, 80, 0.11, 0.34, 6);
        var ring = 0;
        if (u > 0.08 && u < 0.65) {
          var t = u - 0.08;
          ring = 25 * Math.exp(-5.5 * t) * Math.sin(t * 58);
        }
        return base + ring;
      }
    }
  ];

  var LANDMARKS = [
    {
      id: "upstroke",
      label: "Systolic upstroke",
      xBeat: 0.07,
      title: "Systolic upstroke (rapid ejection)",
      body: "Starts when the aortic valve opens at the end of isovolumetric contraction (not during isovolumetric contraction). Slope reflects LV ejection rate and arterial compliance, but cannot reliably quantify contractility on its own."
    },
    {
      id: "sbp",
      label: "Peak SBP",
      xBeat: 0.14,
      title: "Systolic blood pressure (SBP)",
      body: "Highest arterial pressure during ejection. In a radial line, SBP is typically slightly higher than in the central aorta because of peripheral pulse amplification. Underdamping falsely raises SBP; overdamping falsely lowers it."
    },
    {
      id: "notch",
      label: "Dicrotic notch",
      xBeat: 0.34,
      title: "Dicrotic notch (incisura)",
      body: "Marks aortic valve closure and the transition from systole to diastole. Brief elastic recoil against the closed valve produces the small secondary dicrotic wave. Absent or slurred in overdamping and severe aortic stenosis."
    },
    {
      id: "runoff",
      label: "Diastolic runoff",
      xBeat: 0.66,
      title: "Diastolic runoff",
      body: "Passive exponential decay of pressure as elastic recoil of the aorta and large arteries drives blood through the systemic resistance vessels during diastole. Steep runoff occurs in low SVR or aortic regurgitation."
    },
    {
      id: "dbp",
      label: "DBP",
      xBeat: 0.96,
      title: "Diastolic blood pressure (DBP)",
      body: "Lowest arterial pressure just before the next aortic valve opening. Major determinant of left ventricular coronary perfusion pressure (coronary perfusion pressure is approximately DBP minus LVEDP)."
    },
    {
      id: "pp",
      label: "Pulse pressure",
      xBeat: 0.22,
      title: "Pulse pressure (PP = SBP minus DBP)",
      body: "Normal adult pulse pressure is about 40 mmHg. Widens with larger stroke volume (aortic regurgitation, exercise) or reduced arterial compliance (ageing); narrows with low stroke volume (hypovolaemia, tamponade) or aortic stenosis."
    },
    {
      id: "map",
      label: "MAP",
      xBeat: 0.50,
      title: "Mean arterial pressure (MAP)",
      body: "True MAP is the area under the arterial pressure curve divided by the duration of one cardiac cycle (approximated as DBP + 1/3 PP at normal heart rates). Unlike SBP and DBP, MAP stays close to true even when the line is overdamped or underdamped."
    }
  ];

  var QUIZ = [
    {
      preset: "normal",
      prompt: "When in the cardiac cycle does the arterial systolic upstroke begin?",
      options: [
        "At the start of isovolumetric contraction",
        "When the aortic valve opens (end of isovolumetric contraction)",
        "At mitral valve opening",
        "Immediately after the dicrotic notch"
      ],
      answer: 1,
      explain: "During isovolumetric contraction both valves are closed, so aortic pressure is still falling. The arterial upstroke begins only when LV pressure exceeds aortic pressure and the aortic valve opens."
    },
    {
      preset: "overdamped",
      prompt: "This arterial line reads 102/88 mmHg (MAP 93) with a slurred upstroke and no dicrotic notch. A fast-flush test shows 0 oscillations. What is happening?",
      options: [
        "Underdamped resonant system",
        "True severe aortic stenosis",
        "Overdamped system (e.g. air bubble or clot)",
        "High pulse pressure variation"
      ],
      answer: 2,
      explain: "Zero oscillations on fast-flush confirms overdamping. It underestimates SBP and overestimates DBP while leaving MAP (~93 mmHg) close to the true value."
    },
    {
      preset: "underdamped",
      prompt: "The monitor shows 146/70 mmHg (MAP 93) with sharp systolic spikes and ringing. The fast-flush test produces 4 oscillations. Which value is most reliable?",
      options: [
        "Systolic pressure (146 mmHg)",
        "Diastolic pressure (70 mmHg)",
        "Pulse pressure (76 mmHg)",
        "Mean arterial pressure (93 mmHg)"
      ],
      answer: 3,
      explain: "In an underdamped system, SBP is overestimated and DBP is underestimated, but MAP (area under the curve) remains close to the true value."
    },
    {
      preset: "ppv",
      prompt: "A ventilated patient has a PPV of 22%. Which condition would make this PPV unreliable for predicting fluid responsiveness?",
      options: [
        "Regular sinus rhythm",
        "Closed chest",
        "Atrial fibrillation or spontaneous breathing effort",
        "Controlled ventilation at 8 mL/kg"
      ],
      answer: 2,
      explain: "PPV > 13% requires regular sinus rhythm, controlled mechanical ventilation (~8 mL/kg), a closed chest and no spontaneous breathing effort. Arrhythmias or spontaneous breaths invalidate PPV."
    },
    {
      preset: "as",
      prompt: "Which valve lesion classically produces a slow-rising, delayed systolic peak (pulsus parvus et tardus) and an anacrotic notch?",
      options: [
        "Aortic stenosis",
        "Aortic regurgitation",
        "Mitral regurgitation",
        "Tricuspid regurgitation"
      ],
      answer: 0,
      explain: "Fixed left ventricular outflow obstruction in aortic stenosis slows ejection, producing a delayed, blunted peak and narrow pulse pressure (pulsus parvus et tardus)."
    },
    {
      preset: "ar",
      prompt: "Which pattern matches a wide pulse pressure (148/52 mmHg), steep diastolic collapse and an occasional double systolic peak (pulsus bisferiens)?",
      options: [
        "High systemic vascular resistance",
        "Aortic regurgitation",
        "Overdamped arterial line",
        "Aortic stenosis"
      ],
      answer: 1,
      explain: "Aortic regurgitation combines a large forward stroke volume (high SBP) with diastolic backflow into the LV (rapid runoff and low DBP), producing a wide collapsing pulse."
    },
    {
      preset: "low_svr",
      prompt: "What does the dicrotic notch on the arterial pressure waveform represent?",
      options: [
        "Mitral valve closure",
        "Aortic valve opening",
        "Aortic valve closure",
        "Atrial contraction"
      ],
      answer: 2,
      explain: "The dicrotic notch (incisura) marks closure of the aortic valve and the start of diastole."
    }
  ];

  function beatNormal(u, sbp, dbp, peakU, notchU, notchAmp) {
    if (u < peakU) {
      return dbp + (sbp - dbp) * Math.sin((u / peakU) * Math.PI * 0.5);
    }
    if (u < notchU) {
      var t = (u - peakU) / (notchU - peakU);
      var notchLevel = dbp + (sbp - dbp) * 0.45;
      return sbp - (sbp - notchLevel) * Math.pow(t, 1.15);
    }
    var d = (u - notchU) / (1 - notchU);
    var notchLevel2 = dbp + (sbp - dbp) * 0.45;
    var bump = notchAmp && d < 0.14 ? notchAmp * Math.sin((d / 0.14) * Math.PI) : 0;
    return dbp + (notchLevel2 - dbp) * Math.exp(-2.6 * d) + bump;
  }

  var state = {
    presetId: "normal",
    landmarkId: null,
    flushMode: false
  };

  function getPreset() {
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id === state.presetId) return PRESETS[i];
    }
    return PRESETS[0];
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderSvg() {
    var svg = document.getElementById("awSvg");
    if (!svg) return;
    svg.innerHTML = "";
    var preset = getPreset();

    var compact = window.innerWidth <= 540;
    var W = compact ? 360 : 640, H = compact ? 260 : 320;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var padL = compact ? 48 : 52, padR = compact ? 14 : 18, padT = (compact && state.flushMode) ? 58 : 22, padB = compact ? 44 : 40;
    var fs = compact ? 14 : 12;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var minP = state.flushMode ? 40 : 40;
    var maxP = state.flushMode ? 240 : 170;

    function xOf(t, maxT) { return padL + (t / maxT) * plotW; }
    function yOf(p) {
      var clamped = Math.max(minP, Math.min(maxP, p));
      return padT + plotH - ((clamped - minP) / (maxP - minP)) * plotH;
    }

    // Background
    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "var(--chart-bg)" }));

    // Horizontal grid lines
    var ticks = state.flushMode ? [40, 80, 120, 160, 200, 240] : [40, 60, 80, 100, 120, 140, 160];
    ticks.forEach(function (p) {
      var y = yOf(p);
      svg.appendChild(el("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", {
        x: padL - 8, y: y + 4, "text-anchor": "end",
        fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs
      }, String(p)));
    });

    // Vertical time grid
    var maxT = 3.2;
    for (var s = 0; s <= 3; s++) {
      var vx = xOf(s, maxT);
      svg.appendChild(el("line", { x1: vx, y1: padT, x2: vx, y2: H - padB, stroke: "var(--grid)", "stroke-width": 1 }));
      svg.appendChild(el("text", {
        x: vx, y: H - padB + 18, "text-anchor": "middle",
        fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs
      }, s + " s"));
    }

    // Axis frame and labels
    svg.appendChild(el("line", { x1: padL, y1: padT, x2: padL, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "var(--axis)", "stroke-width": 1.5 }));
    svg.appendChild(el("text", {
      x: 15, y: padT + plotH / 2, transform: "rotate(-90 15 " + (padT + plotH / 2) + ")",
      "text-anchor": "middle", fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, "Pressure (mmHg)"));
    svg.appendChild(el("text", {
      x: padL + plotW / 2, y: H - 6, "text-anchor": "middle",
      fill: "var(--axis)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 600
    }, state.flushMode ? "Fast-flush (square-wave) damping test (seconds)" : "Time (seconds)"));

    if (state.flushMode) {
      // Draw square-wave fast-flush test for optimal, overdamped, or underdamped
      var mode = preset.id === "overdamped" ? "over" : (preset.id === "underdamped" ? "under" : "optimal");
      var pts = [];
      var N = 320;
      for (var i = 0; i <= N; i++) {
        var t = (i / N) * maxT;
        var p;
        if (t < 0.8) {
          p = preset.beats((t / 0.8) % 1, 0);
        } else if (t < 1.35) {
          p = 225; // square wave plateau (capped on chart for clarity; real flush bag ~300 mmHg)
        } else if (t < 2.2) {
          var dt = t - 1.35;
          if (mode === "optimal") {
            p = 93 + 132 * Math.exp(-5.8 * dt) * Math.cos(dt * 21);
          } else if (mode === "over") {
            p = 93 + 132 * Math.exp(-3.2 * dt);
          } else {
            p = 93 + 132 * Math.exp(-1.9 * dt) * Math.cos(dt * 32);
          }
        } else {
          p = preset.beats(((t - 2.2) / 0.8) % 1, 1);
        }
        pts.push(xOf(t, maxT).toFixed(1) + "," + yOf(p).toFixed(1));
      }
      svg.appendChild(el("polyline", {
        points: pts.join(" "), fill: "none", stroke: "var(--series-a)", "stroke-width": 2.8, "stroke-linejoin": "round"
      }));

      // Annotations
      svg.appendChild(el("text", {
        x: compact ? xOf(1.07, maxT) : xOf(1.07, maxT), y: compact ? 22 : yOf(225) - 6, "text-anchor": "middle",
        fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
      }, "Flush square wave"));
      var oscLabel = mode === "optimal" ? "Optimal: 1 to 2 oscillations"
        : (mode === "over" ? "Overdamped: 0 oscillations (sluggish)" : "Underdamped: >2 oscillations (ringing)");
      svg.appendChild(el("text", {
        x: compact ? xOf(1.85, maxT) : W - padR - 4, y: compact ? 42 : padT + 18, "text-anchor": compact ? "middle" : "end",
        fill: "var(--series-c)", "font-family": "var(--font-sans)", "font-size": 13, "font-weight": 700
      }, oscLabel));
      return;
    }

    // Normal reference trace (dashed grey) when not normal
    var beatDur = 0.8;
    if (preset.id !== "normal") {
      var refPts = [];
      for (var r = 0; r <= 320; r++) {
        var tr = (r / 320) * maxT;
        var ur = (tr % beatDur) / beatDur;
        var pr = beatNormal(ur, 120, 80, 0.14, 0.34, 6);
        refPts.push(xOf(tr, maxT).toFixed(1) + "," + yOf(pr).toFixed(1));
      }
      svg.appendChild(el("polyline", {
        points: refPts.join(" "), fill: "none", stroke: "var(--series-e)",
        "stroke-width": 1.8, "stroke-dasharray": "6 5", opacity: 0.75
      }));
    }

    // MAP dotted line
    var mapY = yOf(preset.map);
    svg.appendChild(el("line", {
      x1: padL, y1: mapY, x2: W - padR, y2: mapY,
      stroke: "var(--series-c)", "stroke-width": 1.8, "stroke-dasharray": "3 4"
    }));

    // Active waveform trace
    var mainPts = [];
    for (var j = 0; j <= 360; j++) {
      var tj = (j / 360) * maxT;
      var beatIdx = Math.floor(tj / beatDur);
      var uj = (tj % beatDur) / beatDur;
      var pj = preset.beats(uj, beatIdx);
      mainPts.push(xOf(tj, maxT).toFixed(1) + "," + yOf(pj).toFixed(1));
    }
    svg.appendChild(el("polyline", {
      points: mainPts.join(" "), fill: "none", stroke: "var(--series-a)",
      "stroke-width": 3, "stroke-linejoin": "round"
    }));

    // Clickable landmark markers on beat 2 (t = 0.8 to 1.6 s)
    var bStart = 0.8;
    LANDMARKS.forEach(function (lm) {
      if (lm.id === "pp" || lm.id === "map") return;
      var t = bStart + lm.xBeat * beatDur;
      var p = preset.beats(lm.xBeat, 1);
      var cx = xOf(t, maxT);
      var cy = yOf(p);
      var isSel = state.landmarkId === lm.id;
      var g = el("g", { class: "clickable", tabindex: "0", role: "button", "aria-label": lm.label });
      g.appendChild(el("circle", {
        cx: cx, cy: cy, r: 28,
        fill: "transparent", stroke: "none"
      }));
      g.appendChild(el("circle", {
        cx: cx, cy: cy, r: isSel ? 8 : 6,
        fill: isSel ? "var(--series-c)" : "var(--surface)",
        stroke: isSel ? "var(--surface)" : "var(--series-a)",
        "stroke-width": 2.5
      }));
      if (isSel) {
        var lx = Math.min(W - padR - 54, Math.max(padL + 54, cx));
        g.appendChild(el("text", {
          x: lx, y: Math.max(padT + 14, cy - 13), "text-anchor": "middle",
          fill: "var(--text)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
        }, lm.label));
      }
      g.addEventListener("click", function () { selectLandmark(lm.id); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectLandmark(lm.id); }
      });
      svg.appendChild(g);
    });

    // If Pulse Pressure landmark selected, draw vertical bracket on beat 1
    if (state.landmarkId === "pp") {
      var bx = xOf(0.8 + 0.14 * beatDur, maxT);
      var yTop = yOf(preset.sbp);
      var yBot = yOf(preset.dbp);
      svg.appendChild(el("line", { x1: bx, y1: yTop, x2: bx, y2: yBot, stroke: "var(--series-c)", "stroke-width": 2.5 }));
      svg.appendChild(el("text", {
        x: bx + 8, y: (yTop + yBot) / 2 + 4, fill: "var(--series-c)",
        "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
      }, "PP = " + (preset.sbp - preset.dbp) + " mmHg"));
    }

    // MAP label, drawn last on a solid pill so the pressure wave does not cross it (S-214)
    var mapLbl = "MAP " + preset.map;
    var mapFs = Number(fs), mapW = mapLbl.length * mapFs * 0.62 + 8, mapH = mapFs + 5;
    var mapX = W - padR - 4;
    svg.appendChild(el("rect", {
      x: mapX - mapW + 3, y: mapY - 5 - mapFs, width: mapW, height: mapH, rx: 4,
      fill: "var(--chart-bg)", stroke: "var(--border)", "stroke-width": 1
    }));
    svg.appendChild(el("text", {
      x: mapX, y: mapY - 5, "text-anchor": "end",
      fill: "var(--series-c)", "font-family": "var(--font-sans)", "font-size": fs, "font-weight": 700
    }, mapLbl));
  }

  function renderReadout() {
    var box = document.getElementById("awReadout");
    if (!box) return;
    var p = getPreset();
    var pp = p.sbp - p.dbp;
    box.innerHTML =
      '<div class="pt-stat"><span class="pt-stat-label">SBP / DBP</span><span class="pt-stat-val">' + p.sbp + ' / ' + p.dbp + '</span><span class="pt-stat-sub">mmHg</span></div>' +
      '<div class="pt-stat"><span class="pt-stat-label">MAP</span><span class="pt-stat-val">' + p.map + '</span><span class="pt-stat-sub">mmHg</span></div>' +
      '<div class="pt-stat"><span class="pt-stat-label">Pulse pressure</span><span class="pt-stat-val">' + pp + '</span><span class="pt-stat-sub">mmHg</span></div>' +
      '<div class="pt-stat"><span class="pt-stat-label">PPV / Damping</span><span class="pt-stat-val">' + (p.id === "ppv" ? p.ppv : p.damping.split(" ")[0]) + '</span><span class="pt-stat-sub">' + (p.id === "ppv" ? "strict caveats" : "fast-flush") + '</span></div>';
  }

  function renderExplain() {
    var box = document.getElementById("awExplain");
    if (!box) return;
    var p = getPreset();
    var lm = null;
    if (state.landmarkId) {
      for (var i = 0; i < LANDMARKS.length; i++) {
        if (LANDMARKS[i].id === state.landmarkId) lm = LANDMARKS[i];
      }
    }

    var html = '<span class="pt-badge">' + p.badge + '</span>';
    html += '<h3>' + p.label + (state.flushMode ? " (Fast-flush test)" : "") + '</h3>';
    html += '<p>' + p.summary + '</p>';
    html += '<ul>' + p.points.map(function (pt) { return '<li>' + pt + '</li>'; }).join("") + '</ul>';
    if (lm) {
      html += '<div class="pt-callout"><strong>Landmark: ' + lm.title + '.</strong> ' + lm.body + '</div>';
    }
    html += '<div class="pt-callout pt-callout--warn"><strong>Clinical caveat:</strong> ' + p.caveat + '</div>';
    box.innerHTML = html;
  }

  function selectPreset(id) {
    state.presetId = id;
    var btns = document.querySelectorAll("#awPresets button");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    renderSvg();
    renderReadout();
    renderExplain();
  }

  function selectLandmark(id) {
    state.landmarkId = state.landmarkId === id ? null : id;
    state.flushMode = false;
    var flushBtn = document.getElementById("awFlushBtn");
    if (flushBtn) flushBtn.setAttribute("aria-pressed", "false");
    var chips = document.querySelectorAll("#awLandmarks button");
    chips.forEach(function (c) {
      c.setAttribute("aria-pressed", c.getAttribute("data-id") === state.landmarkId ? "true" : "false");
    });
    renderSvg();
    renderExplain();
  }

  function init() {
    var presetsWrap = document.getElementById("awPresets");
    if (presetsWrap) {
      PRESETS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pt-btn";
        b.setAttribute("data-id", p.id);
        b.setAttribute("aria-pressed", p.id === state.presetId ? "true" : "false");
        b.textContent = p.label;
        b.addEventListener("click", function () { selectPreset(p.id); });
        presetsWrap.appendChild(b);
      });
    }

    var lmWrap = document.getElementById("awLandmarks");
    if (lmWrap) {
      LANDMARKS.forEach(function (lm) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "pt-chip";
        c.setAttribute("data-id", lm.id);
        c.setAttribute("aria-pressed", "false");
        c.textContent = lm.label;
        c.addEventListener("click", function () { selectLandmark(lm.id); });
        lmWrap.appendChild(c);
      });
    }

    var flushBtn = document.getElementById("awFlushBtn");
    if (flushBtn) {
      flushBtn.addEventListener("click", function () {
        state.flushMode = !state.flushMode;
        flushBtn.setAttribute("aria-pressed", state.flushMode ? "true" : "false");
        renderSvg();
        renderExplain();
      });
    }

    renderSvg();
    renderReadout();
    renderExplain();

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function (q) {
          state.flushMode = false;
          if (flushBtn) flushBtn.setAttribute("aria-pressed", "false");
          if (q.preset) selectPreset(q.preset);
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
