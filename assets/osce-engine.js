/* The Physio Lab: Interactive OSCE Stations Engine
   Voice recognition (Web Speech API en-GB), spoken patient replies (speechSynthesis en-GB),
   animated 2D vector SVG patient avatar, multi-intent clinical NLU, timed focused exams,
   8:00 OSCE countdown timer and granular UK OSCE mark-scheme debrief. */
(function (global) {
  "use strict";

  var STORAGE_KEY = "physiolab_osce_progress_v1";

  var EXPRESSION_LABELS = {
    pain: { label: "In pain", cls: "osce-badge-orange" },
    breathless: { label: "Tight chest", cls: "osce-badge-orange" },
    anxious: { label: "Anxious", cls: "osce-badge-magenta" },
    reassured: { label: "Reassured", cls: "osce-badge-blue" },
    calm: { label: "Comfortable", cls: "osce-badge-blue" }
  };

  var ABBREV_MAP = [
    [/\bdob\b/g, "date of birth"],
    [/\bpmh\b/g, "past medical history"],
    [/\bdhx\b/g, "drug history medications"],
    [/\bshx\b/g, "social history smoke alcohol"],
    [/\bfhx\b/g, "family history"],
    [/\bsob\b/g, "short of breath breathless"],
    [/\bnkda\b/g, "allergies"],
    [/\bnbm\b/g, "nil by mouth fast"],
    [/\baf\b/g, "atrial fibrillation"],
    [/\bacs\b/g, "acute coronary heart attack"],
    [/\bsah\b/g, "subarachnoid haemorrhage bleed"],
    [/\bponv\b/g, "sick after nausea vomiting"],
    [/\bosa\b/g, "sleep apnoea snoring"],
    [/\bc-?section\b/g, "caesarean section"],
    [/\bcs\b/g, "caesarean section"],
    [/\bga\b/g, "general anaesthetic"],
    [/\bpdph\b/g, "post dural puncture headache"],
    [/\bhfref\b/g, "heart failure reduced ejection fraction"],
    [/\blvef\b/g, "ejection fraction"],
    [/\becho\b/g, "echocardiogram"],
    [/\bacei\b/g, "ace inhibitor"],
    [/\barni\b/g, "sacubitril valsartan arni"],
    [/\bmra\b/g, "mineralocorticoid spironolactone eplerenone"],
    [/\bsglt2\b/g, "sglt2 dapagliflozin empagliflozin"],
    [/\bdvt\b/g, "deep vein thrombosis clot leg"],
    [/\bpe\b/g, "pulmonary embolism clot lung"],
    [/\bvte\b/g, "venous thromboembolism clot"],
    [/\btkr\b/g, "total knee replacement"],
    [/\bctpa\b/g, "ct pulmonary angiogram scan"],
    [/\bdoac\b/g, "anticoagulant apixaban rivaroxaban"],
    [/\blmwh\b/g, "heparin injection anticoagulant"],
    [/\blmp\b/g, "last menstrual period"],
    [/\b(?:beta\s*)?b?hcg\b/g, "pregnancy test hcg"],
    [/\bpid\b/g, "pelvic inflammatory disease"],
    [/\biud\b/g, "coil intrauterine device"],
    [/\brif\b/g, "right iliac fossa right lower"],
    [/\buti\b/g, "urinary tract infection urine infection"],
    [/\b4at\b/g, "delirium screen 4at"],
    [/\bout of ten\b/g, "out of 10"],
    [/\bsix hours\b/g, "6 hours"],
    [/\btwo hours\b/g, "2 hours"],
    [/\bthree hundred\b/g, "300"],
    [/\bwhat(?: is| has)? brought you in\b/g, "brings you in"],
    [/\bbrought you into?\b/g, "brings you in"],
    [/\b(?:hi|hey) i am\b/g, "hello my name is"],
    [/\bhi there\b/g, "hello"],
    [/\b(?:medical student|student doctor|one of the doctors|one of the junior doctors|gp doctor|a&e doctor|anaesthetic doctor)\b/g, "junior doctor"],
    [/\bcheck your name\b/g, "confirm your name"],
    [/\bpills\b/g, "tablets medication"],
    [/\bthrowing up\b/g, "vomiting sick"],
    [/\b(?:passing water|pass water|having a wee|waterworks)\b/g, "passing urine pee wee"],
    [/\bpeeing\b/g, "passing urine pee"],
    [/\bwater infection\b/g, "urinary tract infection urine infection"],
    [/\b(?:put under|put to sleep)\b/g, "general anaesthetic previous anaesthetic"],
    [/\bworr(?:y|ies|ied|ying)\b/g, "worried concerns"],
    [/\b(?:tumbler test|glass test|pressing a glass)\b/g, "glass test non blanching"],
    [/\b(?:jabs|vaccines)\b/g, "immunisations jabs"],
    [/\bincident form\b/g, "datix incident report"],
    [/\b(?:poorly controlled|not well controlled)\b/g, "uncontrolled"],
    [/\bblood thinning\b/g, "blood thinner anticoagulant"],
    [/\bblood thinners\b/g, "blood thinner anticoagulant"]
  ];

  var SPEECH_RATES = [0.9, 1.0, 1.15];

  var FILTER_DEFS = [
    { id: "all", label: "All" },
    { id: "ae", label: "A&E" },
    { id: "gp", label: "GP" },
    { id: "ward", label: "Ward" },
    { id: "anaesthetics", label: "Anaesthetics" }
  ];

  var DOMAIN_SHORT = {
    opening: "Opening",
    hpc: "HPC",
    red_flags: "Red Flags",
    ice: "ICE",
    background: "Background",
    exam: "Exam",
    plan: "Plan"
  };

  var state = {
    view: "lobby", /* "lobby" | "station" | "debrief" */
    mode: "practice", /* "practice" | "exam" */
    activeFilter: "all", /* "all" | "ae" | "gp" | "ward" | "anaesthetics" */
    lobbyQuery: "",
    stuckHintsOpen: false,
    speechRate: 1.0,
    progressStripOpen: true,
    station: null,
    tab: "talk", /* "talk" | "exam" */
    briefOpen: true,
    hintsOpen: false,
    voiceEnabled: true,
    isSpeaking: false,
    isListening: false,
    micSupported: false,
    micMessage: "",
    interimText: "",
    expression: "calm",
    remainingSec: 480,
    paused: false,
    warnedOneMin: false,
    timerId: null,
    messages: [],
    covered: {},
    usedPrompts: {},
    examsDone: {},
    examsRunning: {},
    fallbackIdx: 0,
    debriefCopied: false,
    copyTimer: null,
    speakTimer: null,
    recognition: null
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadProgress() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function bandForPct(pct) {
    return pct >= 75
      ? { title: "Clear Pass", cls: "band-pass", symbol: "✓" }
      : pct >= 55
        ? { title: "Borderline", cls: "band-borderline", symbol: "!" }
        : { title: "Needs Practice", cls: "band-needs-practice", symbol: "○" };
  }

  function saveProgress(stationId, pct, coveredCount, totalCount) {
    try {
      var all = loadProgress();
      var prev = all[stationId];
      var band = bandForPct(pct);
      if (!prev || pct >= prev.bestPct) {
        all[stationId] = {
          bestPct: pct,
          covered: coveredCount,
          total: totalCount,
          bandTitle: band.title,
          bandCls: band.cls,
          bandSymbol: band.symbol,
          updatedAt: new Date().toISOString()
        };
      }
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function announce(msg) {
    var live = document.getElementById("osceLive");
    if (live) live.textContent = msg;
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("osceToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2800);
  }

  function playWarningChime() {
    if (!state.voiceEnabled) return;
    try {
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {}
  }

  /* ---------- 2D VECTOR SVG PATIENT AVATAR ---------- */
  function renderAvatarSVG(patient, expression, compact) {
    var av = patient.avatar;
    var expr = expression || av.defaultExpression || "calm";
    var browPath = expr === "pain" || expr === "anxious"
      ? '<path d="M50 56 Q58 51 64 55" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M80 55 Q86 51 94 56" stroke="#222" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : '<path d="M50 55 Q57 52 64 55" stroke="#222" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M80 55 Q87 52 94 55" stroke="#222" stroke-width="2.4" fill="none" stroke-linecap="round"/>';

    var mouthRest = expr === "reassured"
      ? '<path class="osce-mouth-rest" d="M61 83 Q72 91 83 83" stroke="#7A3636" stroke-width="2.8" fill="none" stroke-linecap="round"/>'
      : (expr === "pain" || expr === "breathless" || expr === "anxious")
        ? '<path class="osce-mouth-rest" d="M62 87 Q72 81 82 87" stroke="#7A3636" stroke-width="2.8" fill="none" stroke-linecap="round"/>'
        : '<path class="osce-mouth-rest" d="M62 84 Q72 87 82 84" stroke="#7A3636" stroke-width="2.6" fill="none" stroke-linecap="round"/>';

    var hairBack = "";
    var hairFront = "";
    if (av.hairStyle === "long-dark") {
      hairBack = '<path d="M36 58 Q34 98 42 118 L102 118 Q110 98 108 58 Q106 24 72 22 Q38 24 36 58 Z" fill="' + av.hair + '"/>';
      hairFront = '<path d="M40 54 Q52 34 72 34 Q92 34 104 54 Q96 32 72 28 Q48 32 40 54 Z" fill="' + av.hair + '"/>';
    } else if (av.hairStyle === "bob" || av.hairStyle === "shoulder") {
      hairBack = '<path d="M38 56 Q36 86 44 102 L100 102 Q108 86 106 56 Q104 24 72 23 Q40 24 38 56 Z" fill="' + av.hair + '"/>';
      hairFront = '<path d="M41 52 Q54 32 74 33 Q92 34 103 52 Q94 28 72 27 Q50 28 41 52 Z" fill="' + av.hair + '"/>';
    } else if (av.hairStyle === "short-receding") {
      hairFront = '<path d="M42 54 Q44 36 56 32 Q72 36 88 32 Q100 36 102 54 Q98 30 72 26 Q46 30 42 54 Z" fill="' + av.hair + '"/>';
    } else {
      hairFront = '<path d="M41 54 Q44 28 72 26 Q100 28 103 54 Q95 36 72 36 Q49 36 41 54 Z" fill="' + av.hair + '"/>';
    }

    var glassesSvg = av.glasses
      ? '<g stroke="#222" stroke-width="2" fill="none"><rect x="48" y="59" width="18" height="12" rx="4"/><rect x="78" y="59" width="18" height="12" rx="4"/><line x1="66" y1="65" x2="78" y2="65"/></g>'
      : "";

    var sweatSvg = expr === "pain" || expr === "breathless"
      ? '<path d="M97 46 Q101 52 97 56 Q93 52 97 46 Z" fill="#6BB6F0" opacity="0.85"/>'
      : "";

    var wavesSvg = compact ? "" :
      '<g class="osce-sound-waves" stroke="var(--primary)" stroke-width="2.4" fill="none" stroke-linecap="round">' +
        '<path d="M118 60 Q125 68 118 76"/>' +
        '<path d="M125 54 Q135 68 125 82"/>' +
      '</g>';

    return '<svg class="osce-avatar-svg" viewBox="0 0 144 144" role="img" aria-label="Illustrated portrait of ' + esc(patient.name) + '">' +
      '<g class="osce-avatar-body">' +
        hairBack +
        '<path d="M26 144 Q32 108 72 108 Q112 108 118 144 Z" fill="' + av.shirt + '"/>' +
        '<path d="M60 106 L72 120 L84 106 Z" fill="#FFFFFF" opacity="0.9"/>' +
        '<rect x="63" y="92" width="18" height="19" rx="7" fill="' + av.skin + '"/>' +
        '<ellipse cx="42" cy="69" rx="5.5" ry="8" fill="' + av.skin + '"/>' +
        '<ellipse cx="102" cy="69" rx="5.5" ry="8" fill="' + av.skin + '"/>' +
        '<rect x="44" y="34" width="56" height="66" rx="26" fill="' + av.skin + '"/>' +
        hairFront +
        browPath +
        '<circle cx="57" cy="65" r="3.2" fill="#1B222A"/>' +
        '<circle cx="87" cy="65" r="3.2" fill="#1B222A"/>' +
        glassesSvg +
        '<path d="M72 67 L70 76 L75 76" stroke="#8F6348" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        mouthRest +
        '<ellipse class="osce-mouth-talk" cx="72" cy="85" rx="7.5" ry="5.5" fill="#7A3636"/>' +
        sweatSvg +
      '</g>' +
      wavesSvg +
    '</svg>';
  }

  /* ---------- SPEECH SYNTHESIS ---------- */
  function stopSpeaking() {
    if (state.speakTimer) {
      clearTimeout(state.speakTimer);
      state.speakTimer = null;
    }
    try {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
    } catch (e) {}
    state.isSpeaking = false;
    updateSpeakingDOM();
  }

  function pickBritishVoice(sex) {
    try {
      var voices = global.speechSynthesis ? global.speechSynthesis.getVoices() : [];
      if (!voices || !voices.length) return null;
      var gb = voices.filter(function (v) { return /en[-_]GB/i.test(v.lang); });
      var pool = gb.length ? gb : voices.filter(function (v) { return /^en/i.test(v.lang); });
      if (!pool.length) return null;
      var prefer = sex === "female"
        ? /(serena|kate|martha|susan|libby|sonia|female|google uk english female)/i
        : /(daniel|arthur|oliver|george|ryan|male|google uk english male)/i;
      for (var i = 0; i < pool.length; i++) {
        if (prefer.test(pool[i].name)) return pool[i];
      }
      return pool[0];
    } catch (e) {
      return null;
    }
  }

  function updateSpeakingDOM() {
    var frame = document.getElementById("osceAvatarFrame");
    if (frame) {
      frame.classList.toggle("is-speaking", state.isSpeaking);
    }
  }

  function speakText(text) {
    stopSpeaking();
    if (!text) return;
    if (!state.voiceEnabled) return;

    var estMs = Math.min(8000, Math.max(1200, text.length * 48));
    try {
      if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== "function") {
        state.isSpeaking = true;
        updateSpeakingDOM();
        state.speakTimer = setTimeout(function () {
          state.isSpeaking = false;
          updateSpeakingDOM();
        }, Math.min(2200, estMs));
        return;
      }
      var utter = new global.SpeechSynthesisUtterance(text);
      utter.lang = "en-GB";
      utter.rate = state.speechRate || 1.0;
      utter.pitch = state.station && state.station.patient.voicePitch ? state.station.patient.voicePitch : 1.0;
      var voice = pickBritishVoice(state.station ? state.station.patient.sex : "female");
      if (voice) utter.voice = voice;
      utter.onstart = function () {
        state.isSpeaking = true;
        updateSpeakingDOM();
      };
      utter.onend = function () {
        state.isSpeaking = false;
        if (state.speakTimer) { clearTimeout(state.speakTimer); state.speakTimer = null; }
        updateSpeakingDOM();
      };
      utter.onerror = function () {
        state.isSpeaking = false;
        updateSpeakingDOM();
      };
      state.isSpeaking = true;
      updateSpeakingDOM();
      global.speechSynthesis.speak(utter);
      state.speakTimer = setTimeout(function () {
        state.isSpeaking = false;
        updateSpeakingDOM();
      }, estMs + 1500);
    } catch (e) {
      state.isSpeaking = false;
      updateSpeakingDOM();
    }
  }

  /* ---------- SPEECH RECOGNITION (WEB SPEECH API) ---------- */
  function initSpeechRecognition() {
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) {
      state.micSupported = false;
      state.micMessage = "Voice input is not supported in this browser. Type your questions below or use Hint prompts.";
      return;
    }
    state.micSupported = true;
    state.micMessage = "Tap Speak to talk to the patient (en-GB), or type below.";
  }

  function stopListening() {
    if (state.recognition) {
      try { state.recognition.stop(); } catch (e) {}
    }
    state.isListening = false;
    state.interimText = "";
  }

  function toggleMicrophone() {
    if (!state.micSupported) {
      showToast("Microphone speech recognition is not supported in this browser; type below instead.");
      return;
    }
    if (state.isListening) {
      stopListening();
      render();
      return;
    }
    stopSpeaking();
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    try {
      var rec = new SR();
      rec.lang = "en-GB";
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      state.recognition = rec;
      state.isListening = true;
      state.interimText = "";
      state.micMessage = "Listening... speak naturally to the patient.";

      rec.onresult = function (evt) {
        var interim = "";
        var finalStr = "";
        for (var i = evt.resultIndex; i < evt.results.length; i++) {
          var t = evt.results[i][0].transcript;
          if (evt.results[i].isFinal) finalStr += t;
          else interim += t;
        }
        state.interimText = interim;
        var interimEl = document.getElementById("osceInterim");
        if (interimEl) {
          interimEl.hidden = !interim;
          interimEl.textContent = interim ? 'Hearing: "' + interim + '"' : "";
        }
        if (finalStr.trim()) {
          state.isListening = false;
          state.interimText = "";
          state.micMessage = "Tap Speak to talk again, or type below.";
          handleStudentUtterance(finalStr.trim());
        }
      };

      rec.onerror = function (evt) {
        state.isListening = false;
        state.interimText = "";
        if (evt.error === "not-allowed" || evt.error === "service-not-allowed") {
          state.micMessage = "Microphone permission was blocked. Allow mic access in your browser, or type your questions below.";
        } else if (evt.error === "no-speech") {
          state.micMessage = "No speech detected. Tap Speak to try again, or type below.";
        } else if (evt.error === "audio-capture") {
          state.micMessage = "No microphone was found. Type your questions below or use Hint prompts.";
        } else if (evt.error === "network") {
          state.micMessage = "Voice input could not connect. Check your connection, or type your questions below.";
        } else if (evt.error === "aborted") {
          state.micMessage = "Voice input stopped. Tap Speak to try again, or type below.";
        } else {
          state.micMessage = "Voice input stopped unexpectedly. Tap Speak to try again, or type below.";
        }
        render();
      };

      rec.onend = function () {
        if (state.isListening) {
          state.isListening = false;
          state.interimText = "";
          state.micMessage = "Tap Speak to talk to the patient, or type below.";
          render();
        }
      };

      rec.start();
      render();
    } catch (e) {
      state.isListening = false;
      state.micMessage = "Could not start microphone. Please type your questions below.";
      render();
    }
  }

  /* ---------- CLINICAL NLU / MULTI-INTENT MATCHER ---------- */
  var CONTRACTIONS = [
    [/\bwhat's\b/g, "what is"],
    [/\bwhats\b/g, "what is"],
    [/\bthat's\b/g, "that is"],
    [/\bit's\b/g, "it is"],
    [/\bi'm\b/g, "i am"],
    [/\byou're\b/g, "you are"],
    [/\bwe're\b/g, "we are"],
    [/\bdon't\b/g, "do not"],
    [/\bdoesn't\b/g, "does not"],
    [/\bisn't\b/g, "is not"],
    [/\baren't\b/g, "are not"],
    [/\bhaven't\b/g, "have not"],
    [/\bhasn't\b/g, "has not"],
    [/\bcan't\b/g, "cannot"],
    [/\bwon't\b/g, "will not"],
    [/\bwouldn't\b/g, "would not"],
    [/\bshouldn't\b/g, "should not"],
    [/\bwe'll\b/g, "we will"],
    [/\bi'll\b/g, "i will"],
    [/\byou'll\b/g, "you will"],
    [/\bi've\b/g, "i have"],
    [/\byou've\b/g, "you have"],
    [/\bwe'd\b/g, "we would"],
    [/\byou'd\b/g, "you would"]
  ];

  var EXACT_SHORT_WORDS = {
    rest: 1, form: 1, fast: 1, fear: 1, heat: 1, salt: 1, acid: 1,
    beer: 1, wine: 1, born: 1, home: 1, wife: 1, knee: 1, neck: 1,
    calf: 1, coil: 1, dust: 1, peak: 1, four: 1, pads: 1, caps: 1,
    jabs: 1, legs: 1, mets: 1, chad: 1, gerd: 1, gord: 1, ponv: 1,
    nkda: 1, copd: 1, cpap: 1, ctpa: 1, arni: 1, pill: 1
  };

  var _patRegexCache = {};

  function expandContractions(s) {
    for (var i = 0; i < CONTRACTIONS.length; i++) {
      s = s.replace(CONTRACTIONS[i][0], CONTRACTIONS[i][1]);
    }
    return s;
  }

  function normaliseText(raw) {
    var s = String(raw || "").toLowerCase();
    s = s.replace(/[’‘]/g, "'").replace(/[^a-z0-9'\s&-]/g, " ").replace(/\s+/g, " ").trim();
    s = expandContractions(s);
    for (var i = 0; i < ABBREV_MAP.length; i++) {
      s = s.replace(ABBREV_MAP[i][0], ABBREV_MAP[i][1]);
    }
    return s.replace(/\s+/g, " ").trim();
  }

  function patternMatches(norm, rawPattern) {
    var p = expandContractions(String(rawPattern || "").toLowerCase().trim());
    if (!p) return false;
    var re = _patRegexCache[p];
    if (!re) {
      var escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var needTrailing = p.length <= 3 || !!EXACT_SHORT_WORDS[p];
      re = new RegExp("(?:^|\\s)" + escaped + (needTrailing ? "(?=$|\\s)" : ""));
      _patRegexCache[p] = re;
    }
    return re.test(norm);
  }

  function matchIntents(station, rawText) {
    var norm = normaliseText(rawText);
    var scored = [];
    for (var i = 0; i < station.intents.length; i++) {
      var intent = station.intents[i];
      var bestScore = 0;
      for (var j = 0; j < intent.patterns.length; j++) {
        var p = intent.patterns[j];
        if (patternMatches(norm, p)) {
          /* Longer phrase matches get slightly higher priority */
          var sc = p.length >= 10 ? 3 : (p.length >= 5 ? 2 : 1);
          if (sc > bestScore) bestScore = sc;
        }
      }
      if (bestScore > 0) {
        scored.push({ intent: intent, score: bestScore, isNew: !state.covered[intent.checklistId] });
      }
    }
    /* Sort: newly uncovered items first, then higher match score */
    scored.sort(function (a, b) {
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      return b.score - a.score;
    });
    return scored;
  }

  function handleStudentUtterance(rawText) {
    var text = String(rawText || "").trim();
    if (!text || !state.station) return;

    var nowLabel = formatTime(state.station.durationSec - state.remainingSec);
    var matches = matchIntents(state.station, text);
    var tags = [];
    var replies = [];
    var newExpression = null;

    if (matches.length > 0) {
      /* Credit every matched checklist item (handles multi-part questions smoothly) */
      for (var i = 0; i < matches.length; i++) {
        var m = matches[i].intent;
        state.covered[m.checklistId] = true;
        if (m.tag && tags.indexOf(m.tag) === -1) tags.push(m.tag);
        if (replies.length < 2 && replies.indexOf(m.reply) === -1) {
          replies.push(m.reply);
        }
        if (m.expression) newExpression = m.expression;
      }
    } else {
      var fb = state.station.fallbackReplies;
      replies.push(fb[state.fallbackIdx % fb.length]);
      state.fallbackIdx += 1;
    }

    state.messages.push({
      speaker: "user",
      name: "You",
      time: nowLabel,
      text: text,
      tags: tags
    });

    var combinedReply = replies.join(" ");
    if (newExpression) state.expression = newExpression;

    state.messages.push({
      speaker: "patient",
      name: state.station.patient.firstName,
      time: nowLabel,
      text: combinedReply,
      tags: []
    });

    render();
    scrollChatToBottom();
    speakText(combinedReply);
    announce(state.station.patient.firstName + " says: " + combinedReply);
  }

  function scrollChatToBottom() {
    var log = document.getElementById("osceChatLog");
    if (log) log.scrollTop = log.scrollHeight;
  }

  /* ---------- TIMER ---------- */
  function clearTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    clearTimer();
    state.timerId = setInterval(function () {
      if (state.paused || state.view !== "station") return;
      if (state.remainingSec > 0) {
        state.remainingSec -= 1;
        if (state.remainingSec === 60 && !state.warnedOneMin) {
          state.warnedOneMin = true;
          playWarningChime();
          showToast("1 minute remaining in this OSCE station.");
          announce("One minute remaining.");
        }
        if (state.remainingSec === 0) {
          playWarningChime();
          showToast("Time is up (8:00). Select Finish & mark to review your debrief.");
          announce("Time is up.");
        }
        var tEl = document.getElementById("osceTimerVal");
        var tBox = document.getElementById("osceTimerBox");
        if (tEl) tEl.textContent = formatTime(state.remainingSec);
        if (tBox) {
          tBox.classList.toggle("is-warning", state.remainingSec <= 60 && state.remainingSec > 0);
          tBox.classList.toggle("is-expired", state.remainingSec === 0);
        }
        updatePaceBadge();
      }
    }, 1000);
  }

  function paceInfo() {
    if (state.remainingSec === 0) return { text: "Time up", cls: "is-up" };
    if (state.remainingSec <= 120) return { text: Math.ceil(state.remainingSec / 60) + " min left", cls: "is-low" };
    return null;
  }

  function paceBadgeHtml() {
    var p = paceInfo();
    return '<span id="oscePaceBadge" class="osce-pace-badge' + (p ? " " + p.cls : "") + '"' + (p ? "" : " hidden") + '>' +
      (p ? (p.cls === "is-up" ? "\u25A0 " : "! ") + p.text : "") + '</span>';
  }

  function updatePaceBadge() {
    var el = document.getElementById("oscePaceBadge");
    if (!el) return;
    var p = paceInfo();
    if (!p) { el.hidden = true; el.textContent = ""; el.className = "osce-pace-badge"; return; }
    el.hidden = false;
    el.className = "osce-pace-badge " + p.cls;
    el.textContent = (p.cls === "is-up" ? "\u25A0 " : "! ") + p.text;
  }

  /* ---------- STATION LIFECYCLE ---------- */
  function startStation(stationId) {
    var list = global.OSCE_CASES.STATIONS;
    var found = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === stationId) { found = list[i]; break; }
    }
    if (!found) return;

    stopListening();
    stopSpeaking();
    state.station = found;
    state.leaveConfirm = false;
    state.view = "station";
    try {
      var targetHash = "#station=" + encodeURIComponent(found.id);
      if (global.location.hash !== targetHash && global.history && global.history.replaceState) {
        global.history.replaceState(null, "", global.location.pathname + global.location.search + targetHash);
      }
    } catch (e) {}
    state.tab = "talk";
    state.briefOpen = false;
    state.hintsOpen = state.mode === "practice";
    state.progressStripOpen = true;
    state.expression = found.patient.avatar.defaultExpression || "calm";
    state.remainingSec = found.durationSec || 480;
    state.paused = false;
    state.stuckHintsOpen = false;
    state.warnedOneMin = false;
    state.covered = {};
    state.usedPrompts = {};
    state.examsDone = {};
    state.examsRunning = {};
    state.fallbackIdx = 0;
    state.debriefCopied = false;
    state.messages = [
      {
        speaker: "patient",
        name: found.patient.firstName,
        time: "0:00",
        text: found.openingLine,
        tags: []
      }
    ];

    startTimer();
    render();
    try { global.scrollTo({ top: 0, behavior: "instant" }); } catch (e) { try { global.scrollTo(0, 0); } catch (e2) {} }
    speakText(found.openingLine);
    announce("Started OSCE station: " + found.title);
    var osceRoot = document.getElementById("osceApp");
    var stTitle = osceRoot && osceRoot.querySelector(".osce-topbar-title");
    if (stTitle) {
      stTitle.setAttribute("tabindex", "-1");
      try { stTitle.focus({ preventScroll: true }); } catch (e) { stTitle.focus(); }
    }
  }

  function runExam(examId) {
    if (!state.station || state.examsDone[examId] || state.examsRunning[examId]) return;
    var exam = null;
    for (var i = 0; i < state.station.exams.length; i++) {
      if (state.station.exams[i].id === examId) { exam = state.station.exams[i]; break; }
    }
    if (!exam) return;

    state.examsRunning[examId] = true;
    render();

    var examStation = state.station;
    var finishExamCheck = function () {
      if (state.station !== examStation || state.view !== "station") return;
      if (state.paused) { setTimeout(finishExamCheck, 250); return; }
      state.examsRunning[examId] = false;
      state.examsDone[examId] = true;
      state.covered[exam.checklistId] = true;
      render();
      showToast("Completed: " + exam.title);
      announce(exam.title + " completed. " + exam.finding);
    };
    setTimeout(finishExamCheck, 1500);
  }

  function endConfirmActive() {
    return !!state.endConfirmUntil && Date.now() < state.endConfirmUntil;
  }

  function endStation() {
    if (!state.station) return;
    if (state.view === "debrief") return; // already finished: never log the same run twice
    clearOsceSession();
    stopListening();
    stopSpeaking();
    clearTimer();
    state.view = "debrief";
    var toastEl = document.getElementById("osceToast"); if (toastEl) toastEl.hidden = true;

    var stats = computeScore(state.station);
    saveProgress(state.station.id, stats.pct, stats.covered, stats.total);
    /* Home streak and heatmap: one study activity per finished station. */
    if (window.PhysioStore && typeof window.PhysioStore.logActivity === "function") window.PhysioStore.logActivity("osce");
    render();
    var app = document.getElementById("osceApp");
    if (app && app.scrollIntoView) app.scrollIntoView({ behavior: "smooth", block: "start" });
    announce("Station ended. Score " + stats.covered + " of " + stats.total + ", " + stats.band.title);
  }

  function returnToLobby() {
    clearOsceSession();
    stopListening();
    stopSpeaking();
    clearTimer();
    state.view = "lobby";
    state.station = null;
    try {
      if (/^#station=/i.test(global.location.hash) && global.history && global.history.replaceState) {
        global.history.replaceState(null, "", global.location.pathname + global.location.search);
      }
    } catch (e) {}
    render();
  }

  function computeScore(station) {
    var total = station.checklist.length;
    var covered = 0;
    for (var i = 0; i < total; i++) {
      if (state.covered[station.checklist[i].id]) covered += 1;
    }
    var pct = total ? Math.round((covered / total) * 100) : 0;
    var band = bandForPct(pct);
    return { covered: covered, total: total, pct: pct, band: band };
  }

  /* ---------- RENDERING ---------- */
  function stationMatchesFilter(st, filterId) {
    if (filterId === "all") return true;
    if (st.filterCategory) return st.filterCategory === filterId;
    var s = (st.setting + " " + st.specialty).toLowerCase();
    if (filterId === "ae") return s.indexOf("a&e") !== -1;
    if (filterId === "gp") return s.indexOf("gp") !== -1;
    if (filterId === "anaesthetics") return s.indexOf("anaesth") !== -1 || s.indexOf("pre-op") !== -1;
    if (filterId === "ward") return s.indexOf("ward") !== -1;
    return true;
  }

  function stationMatchesQuery(st, query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return true;
    var parts = [st.title, st.setting, st.specialty, st.difficulty, st.briefing, st.candidateRole];
    if (st.patient) parts.push(st.patient.name);
    var domains = global.OSCE_CASES.DOMAINS || [];
    for (var d = 0; d < domains.length; d++) {
      var has = st.checklist.some(function (c) { return c.domain === domains[d].id; });
      if (has) parts.push(domains[d].title);
    }
    var hay = parts.filter(Boolean).join(" ").toLowerCase();
    var words = q.split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      if (hay.indexOf(words[i]) === -1) return false;
    }
    return true;
  }

  function renderLobby() {
    var progress = loadProgress();
    var allStations = global.OSCE_CASES.STATIONS;
    var completedCount = allStations.filter(function (st) { return !!progress[st.id]; }).length;
    var filtered = allStations.filter(function (st) { return stationMatchesFilter(st, state.activeFilter) && stationMatchesQuery(st, state.lobbyQuery); });

    var modeHint = state.mode === "practice"
      ? "Practice mode: Hint prompts tray starts open, domain tags appear on your questions, and a collapsible Live Domain Progress strip tracks touched areas."
      : "Exam mode: Hint prompts start collapsed and domain tags and live progress stay hidden until the end-of-station debrief.";

    var pillsHtml = FILTER_DEFS.map(function (f) {
      var cnt = allStations.filter(function (st) { return stationMatchesFilter(st, f.id); }).length;
      return '<button type="button" class="osce-filter-pill" data-filter-cat="' + esc(f.id) + '" aria-pressed="' + (state.activeFilter === f.id) + '">' +
        esc(f.label) + ' (' + cnt + ')' +
      '</button>';
    }).join("");

    var cards = filtered.map(function (st) {
      var rec = progress[st.id];
      var scoreHtml;
      if (rec) {
        var b = bandForPct(rec.bestPct);
        var bTitle = rec.bandTitle || b.title;
        var bCls = rec.bandCls || b.cls;
        var bSym = rec.bandSymbol || b.symbol;
        scoreHtml = '<span class="osce-completion-badge ' + esc(bCls) + '">' +
          bSym + ' ' + esc(bTitle) + ' · ' + rec.bestPct + '%' +
        '</span>';
      } else {
        scoreHtml = '<span class="osce-card-score">Not attempted yet</span>';
      }

      return '<article class="osce-station-card" data-station-id="' + esc(st.id) + '" data-station-cat="' + esc(st.filterCategory || "") + '">' +
        '<div class="osce-card-head">' +
          '<div class="osce-card-avatar">' + renderAvatarSVG(st.patient, st.patient.avatar.defaultExpression, true) + '</div>' +
          '<div class="osce-card-meta">' +
            '<div class="osce-card-badges">' +
              '<span class="osce-badge osce-badge-blue">' + esc(st.setting) + '</span>' +
              '<span class="osce-badge">' + esc(st.specialty) + '</span>' +
              '<span class="osce-badge osce-badge-orange">8:00</span>' +
            '</div>' +
            '<h2 class="osce-card-title">' + esc(st.title) + '</h2>' +
            '<p class="osce-card-patient">' + esc(st.patient.name) + ', ' + st.patient.age + 'y · ' + esc(st.difficulty) + '</p>' +
          '</div>' +
        '</div>' +
        '<p class="osce-card-brief">' + esc(st.briefing) + '</p>' +
        '<div class="osce-card-foot">' +
          scoreHtml +
          '<button type="button" class="osce-btn osce-btn-primary" data-start-station="' + esc(st.id) + '">Start station</button>' +
        '</div>' +
      '</article>';
    }).join("");

    return '<div class="osce-lobby-controls">' +
      '<div class="osce-lobby-bar">' +
        '<div>' +
          '<div class="osce-mode-group" role="group" aria-label="OSCE station mode">' +
            '<button type="button" class="osce-mode-btn" data-set-mode="practice" aria-pressed="' + (state.mode === "practice") + '">Practice mode</button>' +
            '<button type="button" class="osce-mode-btn" data-set-mode="exam" aria-pressed="' + (state.mode === "exam") + '">Exam mode</button>' +
          '</div>' +
        '</div>' +
        '<p class="osce-mode-hint">' + esc(modeHint) + '</p>' +
      '</div>' +
      '<div class="osce-filter-row">' +
        '<div class="osce-filter-pills" role="group" aria-label="Filter OSCE stations by setting or specialty">' +
          pillsHtml +
        '</div>' +
        '<span class="osce-lobby-summary">Practised: ' + completedCount + ' / ' + allStations.length + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="osce-lobby-search">' +
      '<label class="osce-lobby-search-label" for="osceLobbySearch">Filter stations by topic, symptom or domain</label>' +
      '<input type="search" id="osceLobbySearch" class="osce-lobby-search-input" value="' + esc(state.lobbyQuery) + '" placeholder="e.g. chest pain, cauda, ICE" autocomplete="off" enterkeyhint="search">' +
    '</div>' +
    '<p class="osce-lobby-result-count visually-hidden" role="status" aria-live="polite">' + filtered.length + ' of ' + allStations.length + ' stations shown</p>' +
    (filtered.length
      ? '<div class="osce-lobby-grid">' + cards + '</div>'
      : '<div class="osce-lobby-empty" role="status">' +
          '<p>No stations match' + (state.lobbyQuery.trim() ? ' "' + esc(state.lobbyQuery.trim()) + '"' : ' this filter') + '. Try a different topic or clear the filter.</p>' +
          '<button type="button" class="osce-btn osce-btn-primary" data-clear-lobby-filter="1">Clear filter</button>' +
        '</div>');
  }

  function renderProgressStrip(st) {
    if (state.mode !== "practice") return "";
    var domains = global.OSCE_CASES.DOMAINS;
    var touchedCount = 0;
    var activeDomains = 0;
    var pills = domains.map(function (dom) {
      var items = st.checklist.filter(function (c) { return c.domain === dom.id; });
      if (!items.length) return "";
      activeDomains += 1;
      var done = items.filter(function (c) { return !!state.covered[c.id]; }).length;
      if (done > 0) touchedCount += 1;
      var cls = "osce-dom-pill" + (done === items.length ? " is-complete" : (done > 0 ? " is-touched" : ""));
      var sym = done > 0 ? "✓" : "○";
      var shortName = DOMAIN_SHORT[dom.id] || dom.title;
      return '<span class="' + cls + '" data-domain-id="' + esc(dom.id) + '">' + sym + ' ' + esc(shortName) + '</span>';
    }).join("");

    return '<div class="osce-progress-strip" id="osceProgressStrip">' +
      '<button type="button" class="osce-progress-toggle" data-toggle-progress="1" aria-expanded="' + state.progressStripOpen + '">' +
        '<span>Live domain progress · ' + touchedCount + ' / ' + activeDomains + ' domains touched</span>' +
        '<span>' + (state.progressStripOpen ? 'Hide' : 'Show') + '</span>' +
      '</button>' +
      (state.progressStripOpen ? '<div class="osce-progress-pills">' + pills + '</div>' : '') +
    '</div>';
  }

  var STUCK_PROMPTS = {
    opening: "Open well: introduce yourself, confirm who the patient is and set out what you will cover",
    hpc: "Explore the presenting complaint in more depth",
    red_flags: "Ask about red flags",
    ice: "Explore ideas, concerns and expectations",
    background: "Check past medical history and medications",
    exam: "Think about focused observations or examination",
    plan: "Explain your thinking, agree a plan and safety-net"
  };

  function uncoveredDomains(st) {
    var domains = global.OSCE_CASES.DOMAINS || [];
    return domains.filter(function (dom) {
      var items = st.checklist.filter(function (c) { return c.domain === dom.id; });
      return items.length > 0 && items.some(function (c) { return !state.covered[c.id]; });
    });
  }

  function renderStuckHints(st) {
    var left = uncoveredDomains(st);
    var body = "";
    if (state.stuckHintsOpen) {
      body = '<div class="osce-stuck-body" id="osceStuckBody">' +
        (left.length
          ? '<p class="osce-stuck-note">Gentle prompts only. Put each one into your own words.</p>' +
            '<ul class="osce-stuck-list">' +
              left.slice(0, 3).map(function (dom) {
                return '<li class="osce-stuck-card"><span class="osce-stuck-domain">' + esc(dom.title.replace(/^\d+\.\s*/, "")) + '</span>' +
                  '<span>' + esc(STUCK_PROMPTS[dom.id] || "Cover this area of the consultation") + '</span></li>';
              }).join("") +
            '</ul>'
          : '<p class="osce-stuck-note">\u2713 You have touched every mark-scheme area. Review anything you want to go back over.</p>') +
      '</div>';
    }
    return '<div class="osce-stuck-box">' +
      '<button type="button" class="osce-stuck-toggle" data-toggle-stuck="1" aria-expanded="' + state.stuckHintsOpen + '" aria-controls="osceStuckBody">' +
        '<span>Stuck? Hint prompts</span>' +
        '<span class="osce-stuck-count">Hints (' + left.length + ' left) \u00B7 ' + (state.stuckHintsOpen ? 'Hide' : 'Show') + '</span>' +
      '</button>' +
      body +
    '</div>';
  }

  function renderTalkPhase(st) {
    var exprMeta = EXPRESSION_LABELS[state.expression] || EXPRESSION_LABELS.calm;
    var latestPatientMsg = st.openingLine;
    for (var i = state.messages.length - 1; i >= 0; i--) {
      if (state.messages[i].speaker === "patient") {
        latestPatientMsg = state.messages[i].text;
        break;
      }
    }

    var logHtml = state.messages.map(function (m) {
      var cls = m.speaker === "user" ? "osce-msg osce-msg-user" : "osce-msg osce-msg-patient";
      var tagsHtml = (state.mode === "practice" && m.tags && m.tags.length)
        ? '<div class="osce-msg-tags">' + m.tags.map(function (t) { return '<span class="osce-msg-tag">✓ ' + esc(t) + '</span>'; }).join("") + '</div>'
        : "";
      return '<div class="' + cls + '">' +
        '<div class="osce-msg-head"><span>' + esc(m.name) + '</span><span>·</span><span>' + esc(m.time) + '</span></div>' +
        '<div>' + esc(m.text) + '</div>' +
        tagsHtml +
      '</div>';
    }).join("");

    var hintsBody = "";
    if (state.hintsOpen) {
      hintsBody = '<div class="osce-hints-body">' +
        st.quickPrompts.map(function (grp) {
          return '<div>' +
            '<p class="osce-hint-group-title">' + esc(grp.group) + '</p>' +
            '<div class="osce-hint-chips">' +
              grp.items.map(function (promptText) {
                var used = !!state.usedPrompts[promptText];
                return '<button type="button" class="osce-chip' + (used ? ' is-used' : '') + '" data-quick-prompt="' + esc(promptText) + '">' + esc(promptText) + '</button>';
              }).join("") +
            '</div>' +
          '</div>';
        }).join("") +
      '</div>';
    }

    var micLabel = state.isListening ? "Stop listening" : (state.micSupported ? "Tap to speak" : "Voice unavailable");

    return '<div class="osce-talk-layout">' +
      '<div class="osce-stage-card">' +
        '<div id="osceAvatarFrame" class="osce-avatar-frame' + (state.isSpeaking ? ' is-speaking' : '') + '">' +
          renderAvatarSVG(st.patient, state.expression, false) +
        '</div>' +
        '<div class="osce-stage-meta">' +
          '<span class="osce-patient-name">' + esc(st.patient.name) + ' (' + st.patient.age + ')</span>' +
          '<span class="osce-badge ' + exprMeta.cls + '">' + esc(exprMeta.label) + '</span>' +
        '</div>' +
        '<div class="osce-speech-bubble" aria-live="polite">' +
          '<div>"' + esc(latestPatientMsg) + '"</div>' +
          '<div class="osce-speech-bubble-foot">' +
            '<span>Latest reply</span>' +
            (function () {
              var reason = replayDisabledReason();
              return '<button type="button" class="osce-btn osce-btn-ghost osce-replay-btn" data-replay-voice="1" aria-label="Replay last patient reply"' +
                (reason ? ' disabled title="' + esc(reason) + '"' : '') + '><span aria-hidden="true">&#128266;</span> Replay</button>';
            })() +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="osce-chat-panel">' +
        '<div id="osceChatLog" class="osce-chat-log" aria-label="Conversation transcript">' + logHtml + '</div>' +
        '<div class="osce-input-dock">' +
          '<div class="osce-mic-row">' +
            '<button type="button" id="osceMicBtn" class="osce-mic-btn' + (state.isListening ? ' is-listening' : '') + '" ' + (state.micSupported ? '' : 'disabled') + ' aria-pressed="' + state.isListening + '">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
                '<rect x="9" y="2" width="6" height="12" rx="3"/>' +
                '<path d="M5 10a7 7 0 0 0 14 0"/>' +
                '<line x1="12" y1="17" x2="12" y2="22"/>' +
                '<line x1="8" y1="22" x2="16" y2="22"/>' +
              '</svg>' +
              '<span>' + esc(micLabel) + '</span>' +
            '</button>' +
            '<span class="osce-mic-status">' + esc(state.micMessage) + '</span>' +
          '</div>' +
          '<div id="osceInterim" class="osce-interim"' + (state.interimText ? '' : ' hidden') + '>' +
            (state.interimText ? 'Hearing: "' + esc(state.interimText) + '"' : '') +
          '</div>' +
          '<form id="osceTextForm" class="osce-text-form">' +
            '<label class="visually-hidden" for="osceTextInput">Type what you want to say to the patient</label>' +
            '<input id="osceTextInput" class="osce-text-input" type="text" placeholder="Type what you want to say" autocomplete="off">' +
            '<button type="submit" class="osce-btn osce-btn-primary">Send</button>' +
          '</form>' +
          renderStuckHints(st) +
          '<div class="osce-hints-box">' +
            '<button type="button" class="osce-hints-toggle" data-toggle-hints="1" aria-expanded="' + state.hintsOpen + '">' +
              '<span>Hint prompts (quick-ask chips)</span>' +
              '<span>' + (state.hintsOpen ? 'Hide' : 'Show') + '</span>' +
            '</button>' +
            hintsBody +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderExamPhase(st) {
    var obs = st.observations;
    var obTiles = [
      { label: "Resp Rate", item: obs.rr },
      { label: "SpO2", item: obs.spo2 },
      { label: "Blood Pressure", item: obs.bp },
      { label: "Heart Rate", item: obs.hr },
      { label: "Temperature", item: obs.temp },
      { label: "Consciousness", item: obs.acvpu }
    ];

    var obsHtml = '<div class="osce-obs-card">' +
      '<div class="osce-domain-head">' +
        '<h3 class="osce-section-title" style="margin:0">Baseline Observations (NEWS2)</h3>' +
        '<span class="osce-badge ' + (obs.news2 >= 5 ? 'osce-badge-orange' : 'osce-badge-blue') + '">' + esc(obs.news2Band) + '</span>' +
      '</div>' +
      '<div class="osce-obs-grid">' +
        obTiles.map(function (t) {
          return '<div class="osce-ob-tile' + (t.item.abnormal ? ' is-abnormal' : '') + '">' +
            '<div class="osce-ob-label">' + esc(t.label) + (t.item.abnormal ? ' (!)' : '') + '</div>' +
            '<div class="osce-ob-val">' + esc(t.item.val) + '</div>' +
          '</div>';
        }).join("") +
      '</div>' +
    '</div>';

    var examsHtml = '<div class="osce-exam-grid">' +
      st.exams.map(function (ex) {
        var done = !!state.examsDone[ex.id];
        var running = !!state.examsRunning[ex.id];
        var actionHtml = done
          ? '<span class="osce-badge osce-badge-blue">✓ Completed</span>'
          : running
            ? '<span class="osce-ring-wrap"><svg class="osce-ring" viewBox="0 0 26 26" aria-hidden="true"><circle class="osce-ring-track" cx="13" cy="13" r="11"/><circle class="osce-ring-fill" cx="13" cy="13" r="11"/></svg>Examining...</span>'
            : '<button type="button" class="osce-btn osce-btn-primary" data-run-exam="' + esc(ex.id) + '">Perform check</button>';

        return '<article class="osce-exam-card' + (done ? ' is-done' : '') + '">' +
          '<div class="osce-exam-head">' +
            '<div>' +
              '<h4 class="osce-exam-title">' + esc(ex.title) + '</h4>' +
              '<p class="osce-card-patient">' + esc(ex.subtitle) + '</p>' +
            '</div>' +
            actionHtml +
          '</div>' +
          (done ? '<p class="osce-exam-finding">' + (ex.abnormal ? '<strong>Key finding (!): </strong>' : '<strong>Finding: </strong>') + esc(ex.finding) + '</p>' : '') +
        '</article>';
      }).join("") +
    '</div>';

    return obsHtml + examsHtml;
  }

  function speechSynthesisAvailable() {
    try {
      return !!global.speechSynthesis && typeof global.SpeechSynthesisUtterance === "function";
    } catch (e) {
      return false;
    }
  }

  function lastPatientReply() {
    for (var i = state.messages.length - 1; i >= 0; i--) {
      if (state.messages[i].speaker === "patient" && state.messages[i].text) return state.messages[i].text;
    }
    return "";
  }

  function replayDisabledReason() {
    if (!speechSynthesisAvailable()) return "Speech is not available in this browser";
    if (!lastPatientReply()) return "No patient reply yet";
    return "";
  }

  function renderReplayButton() {
    var reason = replayDisabledReason();
    return '<button type="button" class="osce-btn osce-replay-btn" data-replay-voice="1" aria-label="Replay last patient reply"' +
      (reason ? ' disabled title="' + esc(reason) + '"' : '') + '>' +
      '<span aria-hidden="true">&#128266;</span> Replay</button>';
  }

  function nextStationId(stationId) {
    var list = global.OSCE_CASES && global.OSCE_CASES.STATIONS ? global.OSCE_CASES.STATIONS : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === stationId) return i + 1 < list.length ? list[i + 1].id : "";
    }
    return "";
  }

  function isRedFlagItem(it) {
    return !!it && (it.domain === "red_flags" || it.redFlag === true || it.critical === true);
  }

  function renderStationView() {
    var st = state.station;
    var timerCls = "osce-timer" +
      (state.remainingSec <= 60 && state.remainingSec > 0 ? " is-warning" : "") +
      (state.remainingSec === 0 ? " is-expired" : "");
    var examCount = Object.keys(state.examsDone).length;

    return '<div class="osce-station-shell">' +
      '<div class="osce-topbar">' +
      '<div class="osce-topbar-left">' +
        '<button type="button" class="osce-btn" data-back-lobby="1">' + (state.leaveConfirm ? 'Tap again to leave' : 'Stations') + '</button>' +
        '<h2 class="osce-topbar-title">' + esc(st.title) + '</h2>' +
      '</div>' +
      '<div class="osce-topbar-controls">' +
        '<span id="osceTimerBox" class="' + timerCls + '" aria-label="Time remaining">' +
          '<span>' + (state.remainingSec <= 60 ? '!' : '⏱') + '</span>' +
          '<span id="osceTimerVal">' + formatTime(state.remainingSec) + '</span>' +
        '</span>' +
        '<button type="button" class="osce-btn osce-pause-btn" data-toggle-pause="1" aria-pressed="' + state.paused + '" aria-label="' + (state.paused ? 'Resume station timer' : 'Pause station timer') + '">' +
          '<span aria-hidden="true">' + (state.paused ? '\u25B6' : '\u275A\u275A') + '</span> ' + (state.paused ? 'Resume' : 'Pause') + '</button>' +
        (state.paused ? '<span class="osce-paused-badge" id="oscePausedBadge"><span aria-hidden="true">\u275A\u275A</span> Paused</span>' : '') +
        paceBadgeHtml() +
        '<button type="button" class="osce-btn" data-toggle-voice="1" aria-pressed="' + state.voiceEnabled + '">Voice: ' + (state.voiceEnabled ? 'On' : 'Off') + '</button>' +
        '<button type="button" class="osce-btn" data-cycle-speed="1" aria-label="Patient speech speed">' + 'Speed: ' + state.speechRate.toFixed(state.speechRate === 1.15 ? 2 : 1) + 'x</button>' +
        renderReplayButton() +
      '</div>' +
    '</div>' +

    '<div class="osce-brief-box">' +
      '<button type="button" class="osce-brief-toggle" data-toggle-brief="1" aria-expanded="' + state.briefOpen + '">' +
        '<span>Candidate briefing · ' + esc(st.setting) + ' (' + esc(st.candidateRole) + ')</span>' +
        '<span>' + (state.briefOpen ? 'Hide' : 'Show') + '</span>' +
      '</button>' +
      (state.briefOpen
        ? '<div class="osce-brief-body"><p>' + esc(st.briefing) + '</p><p><strong>Patient:</strong> ' + esc(st.patient.name) + ', age ' + st.patient.age + ' (DOB ' + esc(st.patient.dob) + ').</p></div>'
        : '') +
    '</div>' +

    '<div class="osce-phase-nav">' +
      '<div class="osce-tabs" role="tablist" aria-label="Station phases">' +
        '<button type="button" role="tab" id="osceTabTalk" class="osce-tab" data-switch-tab="talk" aria-selected="' + (state.tab === "talk") + '" aria-controls="oscePanelTalk" tabindex="' + (state.tab === "talk" ? "0" : "-1") + '">1. Talk</button>' +
        '<button type="button" role="tab" id="osceTabExam" class="osce-tab" data-switch-tab="exam" aria-selected="' + (state.tab === "exam") + '" aria-controls="oscePanelExam" tabindex="' + (state.tab === "exam" ? "0" : "-1") + '">2. Obs &amp; Exam (' + examCount + '/' + st.exams.length + ')</button>' +
      '</div>' +
      '<button type="button" class="osce-btn osce-btn-accent osce-finish-btn" data-end-station="1"' + (endConfirmActive() ? ' data-confirm-end="1"' : '') + '>' + (endConfirmActive() && state.remainingSec > 0 ? 'Tap again to finish' : 'Finish &amp; mark') + '</button>' +
    '</div>' +

    renderProgressStrip(st) +
    '<div id="oscePanelTalk" class="osce-tabpanel" role="tabpanel" aria-labelledby="osceTabTalk" tabindex="0"' + (state.tab === "talk" ? "" : " hidden") + '>' +
      renderTalkPhase(st) +
    '</div>' +
    '<div id="oscePanelExam" class="osce-tabpanel" role="tabpanel" aria-labelledby="osceTabExam" tabindex="0"' + (state.tab === "exam" ? "" : " hidden") + '>' +
      renderExamPhase(st) +
    '</div>' +
    (state.paused
      ? '<div class="osce-pause-overlay" id="oscePauseOverlay">' +
          '<div class="osce-pause-card" role="dialog" aria-modal="true" aria-labelledby="oscePauseTitle" aria-describedby="oscePauseText">' +
            '<p class="osce-pause-title" id="oscePauseTitle"><span aria-hidden="true">\u275A\u275A</span> Station paused</p>' +
            '<p class="osce-pause-text" id="oscePauseText">The timer and the conversation are on hold. Nothing you do counts until you resume.</p>' +
            '<button type="button" class="osce-btn osce-btn-primary osce-pause-resume" data-toggle-pause="1" id="oscePauseResume">\u25B6 Resume station</button>' +
          '</div>' +
        '</div>'
      : '') +
    '</div>';
  }

  function getExamplePhrasing(station, item) {
    if (item.examplePhrasing) {
      return { prefix: "Try asking:", text: '"' + item.examplePhrasing + '"' };
    }
    for (var e = 0; e < station.exams.length; e++) {
      if (station.exams[e].checklistId === item.id) {
        return { prefix: "In Obs & Exam:", text: 'Select "' + station.exams[e].title + '" to check this finding.' };
      }
    }
    var allPrompts = [];
    var groups = station.quickPrompts || [];
    for (var g = 0; g < groups.length; g++) {
      var arr = groups[g].items || [];
      for (var k = 0; k < arr.length; k++) allPrompts.push(arr[k]);
    }
    var bestPrompt = null;
    var bestMatchesCount = 999;
    for (var p = 0; p < allPrompts.length; p++) {
      var matches = matchIntents(station, allPrompts[p]);
      var hitsTarget = false;
      for (var m = 0; m < matches.length; m++) {
        if (matches[m].intent.checklistId === item.id) { hitsTarget = true; break; }
      }
      if (hitsTarget && matches.length < bestMatchesCount) {
        bestPrompt = allPrompts[p];
        bestMatchesCount = matches.length;
      }
    }
    if (bestPrompt) {
      return { prefix: "Try asking:", text: '"' + bestPrompt + '"' };
    }
    return { prefix: "Focus on:", text: item.label + "." };
  }

  function buildDebriefSummaryText(st, stats, usedSec) {
    var lines = [];
    lines.push("The Physio Lab: OSCE Station Debrief");
    lines.push("Station: " + st.title + " (" + st.subtitle + ")");
    lines.push("Setting: " + st.setting + " | Mode: " + (state.mode === "practice" ? "Practice" : "Exam"));
    lines.push("Result: " + stats.band.title + " (" + stats.covered + "/" + stats.total + ", " + stats.pct + "%)");
    lines.push("Time used: " + formatTime(usedSec) + " of " + formatTime(st.durationSec));
    lines.push("");
    var domains = global.OSCE_CASES.DOMAINS;
    for (var d = 0; d < domains.length; d++) {
      var dom = domains[d];
      var items = st.checklist.filter(function (c) { return c.domain === dom.id; });
      if (!items.length) continue;
      var domCovered = items.filter(function (c) { return !!state.covered[c.id]; }).length;
      lines.push(dom.title + " (" + domCovered + "/" + items.length + "):");
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var ok = !!state.covered[it.id];
        lines.push("  " + (ok ? "[Covered]" : "[Missed] ") + " " + ((!ok && isRedFlagItem(it)) ? "[RED FLAG] " : "") + it.label);
        if (!ok) {
          var ex = getExamplePhrasing(st, it);
          lines.push("    Example phrasing: " + ex.prefix + " " + ex.text);
        }
      }
    }
    if (st.pearls && st.pearls.length) {
      lines.push("");
      lines.push("UK Guideline Clinical Pearls:");
      for (var j = 0; j < st.pearls.length; j++) {
        lines.push("  - " + st.pearls[j]);
      }
    }
    return lines.join("\n");
  }

  function copyTextToClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        onDone(true);
      }, function () {
        fallbackCopyText(text, onDone);
      });
    } else {
      fallbackCopyText(text, onDone);
    }
  }

  function fallbackCopyText(text, onDone) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      onDone(!!ok);
    } catch (e) {
      onDone(false);
    }
  }

  function copyDebriefSummary() {
    if (!state.station) return;
    var st = state.station;
    var stats = computeScore(st);
    var usedSec = (st.durationSec || 480) - state.remainingSec;
    var summary = buildDebriefSummaryText(st, stats, usedSec);
    copyTextToClipboard(summary, function () {
      state.debriefCopied = true;
      if (state.copyTimer) clearTimeout(state.copyTimer);
      showToast("Debrief summary copied to clipboard.");
      announce("Debrief summary copied.");
      render();
      state.copyTimer = setTimeout(function () {
        state.debriefCopied = false;
        render();
      }, 2500);
    });
  }

  function renderDebriefView() {
    var st = state.station;
    var stats = computeScore(st);
    var usedSec = (st.durationSec || 480) - state.remainingSec;
    var nextId = nextStationId(st.id);
    var missedRedFlags = st.checklist.filter(function (c) {
      return isRedFlagItem(c) && !state.covered[c.id];
    }).length;
    var redFlagSummaryHtml = missedRedFlags
      ? '<p class="osce-rf-summary" role="note"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 2.2 18.6 17H1.4L10 2.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 7.4v4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="14.2" r="1" fill="currentColor"/></svg><span><strong>' +
        missedRedFlags + (missedRedFlags === 1 ? ' red flag missed.' : ' red flags missed.') +
        '</strong> Missed red-flag items are marked RED FLAG below.</span></p>'
      : '';

    var domainsHtml = global.OSCE_CASES.DOMAINS.map(function (dom) {
      var items = st.checklist.filter(function (c) { return c.domain === dom.id; });
      if (!items.length) return "";
      var domCovered = items.filter(function (c) { return !!state.covered[c.id]; }).length;

      return '<section class="osce-domain-card">' +
        '<div class="osce-domain-head">' +
          '<h3 class="osce-domain-title">' + esc(dom.title) + '</h3>' +
          '<span class="osce-badge ' + (domCovered === items.length ? 'osce-badge-blue' : 'osce-badge-orange') + '">' + domCovered + ' / ' + items.length + '</span>' +
        '</div>' +
        '<ul class="osce-check-list">' +
          items.map(function (it) {
            var ok = !!state.covered[it.id];
            var ex = ok ? null : getExamplePhrasing(st, it);
            var missedRedFlag = !ok && isRedFlagItem(it);
            return '<li class="osce-check-item ' + (ok ? 'is-covered' : 'is-missed') + (missedRedFlag ? ' is-missed-red-flag' : '') + '">' +
              '<span class="osce-check-status">' + (ok ? '✓ Covered' : '○ Missed') + '</span>' +
              '<div class="osce-check-body">' +
                (missedRedFlag ? '<span class="osce-rf-badge"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 2.2 18.6 17H1.4L10 2.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 7.4v4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="14.2" r="1" fill="currentColor"/></svg>RED FLAG</span>' : '') +
                '<div class="osce-check-label">' + esc(it.label) + '</div>' +
                '<p class="osce-check-detail">' + esc(it.detail) + '</p>' +
                (ex ? '<p class="osce-check-example"><strong>Example phrasing:</strong> ' + esc(ex.prefix) + ' ' + esc(ex.text) + '</p>' : '') +
              '</div>' +
            '</li>';
          }).join("") +
        '</ul>' +
      '</section>';
    }).join("");

    var pearlsHtml = '<section class="osce-pearl-card">' +
      '<h3 class="osce-section-title" style="margin:0">UK Guideline Clinical Pearls</h3>' +
      '<ul class="osce-pearl-list">' +
        st.pearls.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") +
      '</ul>' +
    '</section>';

    var transcriptHtml = '<details class="osce-brief-box">' +
      '<summary class="osce-brief-toggle"><span>Transcript review (' + state.messages.length + ' messages)</span><span>Toggle</span></summary>' +
      '<div class="osce-brief-body">' +
        state.messages.map(function (m) {
          return '<p><strong>' + esc(m.name) + ' (' + esc(m.time) + '):</strong> ' + esc(m.text) + '</p>';
        }).join("") +
      '</div>' +
    '</details>';

    return '<div class="osce-debrief-hero ' + stats.band.cls + '">' +
      '<div>' +
        '<span class="osce-badge osce-badge-blue">' + esc(st.title) + ' · ' + esc(st.subtitle) + '</span>' +
        '<h2 class="osce-band-title">' + stats.band.symbol + ' ' + esc(stats.band.title) + ' (' + stats.covered + ' / ' + stats.total + ', ' + stats.pct + '%)</h2>' +
        '<p class="osce-band-sub">Time used: ' + formatTime(usedSec) + ' of ' + formatTime(st.durationSec) + ' · Mode: ' + (state.mode === "practice" ? "Practice" : "Exam") + '</p>' +
      '</div>' +
      '<div class="osce-topbar-controls osce-debrief-actions">' +
        '<button type="button" class="osce-btn' + (state.debriefCopied ? ' is-copied' : '') + '" data-copy-debrief="1">' + (state.debriefCopied ? '✓ Copied' : 'Copy debrief summary') + '</button>' +
        '<button type="button" class="osce-btn osce-btn-primary" data-retry-station="' + esc(st.id) + '">Retry station</button>' +
        (nextId
          ? '<button type="button" class="osce-btn" data-next-station="' + esc(nextId) + '">Next station</button>'
          : '<button type="button" class="osce-btn" data-next-station="" disabled title="This is the last station">Next station</button>') +
        '<button type="button" class="osce-btn" data-back-lobby="1">Back to stations</button>' +
      '</div>' +
    '</div>' +
    redFlagSummaryHtml +
    domainsHtml +
    pearlsHtml +
    transcriptHtml;
  }

  function render() {
    var root = document.getElementById("osceApp");
    if (!root || !global.OSCE_CASES) return;
    if (state.view === "lobby") {
      root.innerHTML = renderLobby();
    } else if (state.view === "station") {
      root.innerHTML = renderStationView();
    } else {
      root.innerHTML = renderDebriefView();
    }
    bindEvents();
  }

  function switchStationTab(tab, focusTab) {
    if (tab !== "talk" && tab !== "exam") return;
    state.tab = tab;
    render();
    if (state.tab === "talk") scrollChatToBottom();
    if (focusTab) {
      var el = document.getElementById(state.tab === "talk" ? "osceTabTalk" : "osceTabExam");
      if (el && el.focus) el.focus();
    }
  }

  function onTabKeydown(e) {
    var tab = e.target && e.target.closest ? e.target.closest('[role="tab"]') : null;
    if (!tab || !tab.dataset.switchTab) return;
    var next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tab.dataset.switchTab === "talk" ? "exam" : "talk";
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tab.dataset.switchTab === "talk" ? "exam" : "talk";
    else if (e.key === "Home") next = "talk";
    else if (e.key === "End") next = "exam";
    if (!next) return;
    e.preventDefault();
    switchStationTab(next, true);
  }

  function bindEvents() {
    var root = document.getElementById("osceApp");
    if (!root) return;

    var form = document.getElementById("osceTextForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = document.getElementById("osceTextInput");
        if (!inp) return;
        var val = inp.value.trim();
        if (!val) return;
        inp.value = "";
        handleStudentUtterance(val);
        /* The reply rerenders the station, so put keyboard focus back in the text box for the next question. */
        var again = document.getElementById("osceTextInput");
        if (again) { try { again.focus({ preventScroll: true }); } catch (e) { again.focus(); } }
      });
    }

    var micBtn = document.getElementById("osceMicBtn");
    if (micBtn) {
      micBtn.addEventListener("click", function () {
        toggleMicrophone();
      });
    }

    var tablist = root.querySelector('.osce-tabs[role="tablist"]');
    if (tablist) tablist.addEventListener("keydown", onTabKeydown);

    var search = document.getElementById("osceLobbySearch");
    if (search) {
      search.addEventListener("input", function () {
        var pos = search.selectionStart;
        state.lobbyQuery = search.value;
        render();
        var again = document.getElementById("osceLobbySearch");
        if (again) {
          again.focus();
          try { again.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
      search.addEventListener("keydown", function (e) {
        if (e.key === "Enter") e.preventDefault();
      });
    }
  }

  function stationPaused() {
    return state.view === "station" && !!state.paused;
  }

  function blockWhilePaused(e) {
    if (!stationPaused()) return;
    var t = e.target;
    if (t && t.closest && t.closest("#oscePauseResume")) return;
    e.preventDefault();
    e.stopPropagation();
    var rb = document.getElementById("oscePauseResume");
    if (rb && e.type !== "submit") rb.focus({ preventScroll: true });
  }

  function trapPauseFocus(e) {
    if (!stationPaused()) return;
    if (e.key === "Tab") {
      e.preventDefault();
      var rb = document.getElementById("oscePauseResume");
      if (rb) rb.focus({ preventScroll: true });
    }
  }

  function focusPauseResume() {
    if (!stationPaused()) return;
    var rb = document.getElementById("oscePauseResume");
    if (rb) { try { rb.focus({ preventScroll: true }); } catch (err) { rb.focus(); } }
  }

  function onRootClick(e) {
    var btn = e.target.closest("button");
    if (!btn) return;

    if (btn.dataset.setMode) {
      state.mode = btn.dataset.setMode;
      render();
      return;
    }
    if (btn.dataset.filterCat) {
      state.activeFilter = btn.dataset.filterCat;
      render();
      return;
    }
    if (btn.dataset.cycleSpeed) {
      var idx = SPEECH_RATES.indexOf(state.speechRate);
      state.speechRate = SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
      var lbl = state.speechRate.toFixed(state.speechRate === 1.15 ? 2 : 1) + "x";
      showToast("Patient speech speed set to " + lbl + ".");
      render();
      return;
    }
    if (btn.dataset.toggleProgress) {
      state.progressStripOpen = !state.progressStripOpen;
      render();
      return;
    }
    if (btn.dataset.startStation) {
      startStation(btn.dataset.startStation);
      return;
    }
    if (btn.dataset.retryStation) {
      startStation(btn.dataset.retryStation);
      return;
    }
    if (btn.dataset.nextStation) {
      startStation(btn.dataset.nextStation);
      return;
    }
    if (btn.dataset.copyDebrief) {
      copyDebriefSummary();
      return;
    }
    if (btn.dataset.backLobby) {
      /* Leaving an active station loses the conversation, so ask for a second tap once the student has said or done something. */
      var osceProgress = state.view === "station" && (state.messages.length > 1 || Object.keys(state.examsDone || {}).length > 0);
      if (osceProgress && !state.leaveConfirm) {
        state.leaveConfirm = true;
        render();
        var lv = document.querySelector('[data-back-lobby="1"]');
        if (lv && lv.focus) lv.focus({ preventScroll: true });
        showToast("Tap again to leave this station. Your progress in this attempt will be lost.");
        clearTimeout(state.leaveConfirmTimer);
        state.leaveConfirmTimer = setTimeout(function () {
          state.leaveConfirm = false;
          if (state.view === "station") render();
        }, 4000);
        return;
      }
      state.leaveConfirm = false;
      returnToLobby();
      return;
    }
    if (btn.dataset.toggleBrief) {
      state.briefOpen = !state.briefOpen;
      render();
      return;
    }
    if (btn.dataset.toggleHints) {
      state.hintsOpen = !state.hintsOpen;
      render();
      return;
    }
    if (btn.dataset.togglePause) {
      state.paused = !state.paused;
      if (state.paused) {
        stopListening();
        stopSpeaking();
      }
      render();
      announce(state.paused ? "Station paused at " + formatTime(state.remainingSec) + " remaining. Actions are blocked until you resume." : "Station resumed.");
      if (state.paused) {
        focusPauseResume();
      } else {
        var pb = document.querySelector('.osce-pause-btn[data-toggle-pause="1"]');
        if (pb && pb.focus) pb.focus();
      }
      return;
    }
    if (btn.dataset.toggleStuck) {
      state.stuckHintsOpen = !state.stuckHintsOpen;
      render();
      var sb = document.querySelector('[data-toggle-stuck="1"]');
      if (sb && sb.focus) sb.focus();
      return;
    }
    if (btn.dataset.clearLobbyFilter) {
      state.lobbyQuery = "";
      state.activeFilter = "all";
      render();
      var si = document.getElementById("osceLobbySearch");
      if (si && si.focus) si.focus();
      return;
    }
    if (btn.dataset.toggleVoice) {
      state.voiceEnabled = !state.voiceEnabled;
      if (!state.voiceEnabled) stopSpeaking();
      showToast(state.voiceEnabled ? "Patient voice turned on." : "Patient voice muted.");
      render();
      return;
    }
    if (btn.dataset.replayVoice) {
      if (btn.disabled || replayDisabledReason()) return;
      var reply = lastPatientReply();
      if (!state.voiceEnabled) {
        state.voiceEnabled = true;
        render();
      }
      speakText(reply);
      announce("Replaying last patient reply.");
      return;
    }
    if (btn.dataset.switchTab) {
      switchStationTab(btn.dataset.switchTab, true);
      return;
    }
    if (btn.dataset.runExam) {
      runExam(btn.dataset.runExam);
      return;
    }
    if (btn.dataset.endStation) {
      /* S-287: keep the confirm state in state so a redraw cannot reset it. */
      if (state.remainingSec > 0 && !endConfirmActive()) {
        state.endConfirmUntil = Date.now() + 4000;
        btn.dataset.confirmEnd = "1";
        btn.dataset.origLabel = btn.textContent;
        btn.textContent = "Tap again to finish";
        announce("Tap again to finish the station and open the mark scheme.");
        clearTimeout(state.endConfirmTimer);
        state.endConfirmTimer = setTimeout(function () {
          state.endConfirmUntil = 0;
          Array.prototype.forEach.call(document.querySelectorAll('[data-end-station="1"]'), function (b) {
            if (b.dataset.confirmEnd === "1") {
              delete b.dataset.confirmEnd;
              if (b.dataset.origLabel) b.textContent = b.dataset.origLabel;
            }
          });
        }, 4000);
        return;
      }
      state.endConfirmUntil = 0;
      clearTimeout(state.endConfirmTimer);
      endStation();
      return;
    }
    if (btn.dataset.quickPrompt) {
      var q = btn.dataset.quickPrompt;
      state.usedPrompts[q] = true;
      handleStudentUtterance(q);
      return;
    }
  }

  function getDeepLinkStationId() {
    try {
      var h = (global.location.hash || "").replace(/^#/, "");
      var m = /(?:^|&)station=([^&]+)/i.exec(h);
      if (m && m[1]) return decodeURIComponent(m[1]);
      if (global.URLSearchParams) {
        var q = new URLSearchParams(global.location.search).get("station");
        if (q) return q;
      }
    } catch (e) {}
    return "";
  }

  function findStationById(stationId) {
    if (!stationId || !global.OSCE_CASES || !global.OSCE_CASES.STATIONS) return null;
    var list = global.OSCE_CASES.STATIONS;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === stationId) return list[i];
    }
    return null;
  }

  /* Reload resume: the active station is kept in sessionStorage (this tab only) so an accidental reload does not lose the conversation. */
  var OSCE_SESSION_KEY = "physiolab:v1:osce.session";
  var OSCE_SESSION_FIELDS = ["mode", "tab", "briefOpen", "hintsOpen", "progressStripOpen", "expression", "remainingSec", "warnedOneMin", "messages", "covered", "usedPrompts", "examsDone", "fallbackIdx", "stuckHintsOpen"];

  function saveOsceSession() {
    try {
      if (state.view !== "station" || !state.station) { sessionStorage.removeItem(OSCE_SESSION_KEY); return; }
      var data = { v: 1, stationId: state.station.id, savedAt: Date.now() };
      OSCE_SESSION_FIELDS.forEach(function (k) { data[k] = state[k]; });
      sessionStorage.setItem(OSCE_SESSION_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function clearOsceSession() {
    try { sessionStorage.removeItem(OSCE_SESSION_KEY); } catch (e) {}
  }

  function restoreOsceSession(stationId) {
    var data = null;
    try { data = JSON.parse(sessionStorage.getItem(OSCE_SESSION_KEY) || "null"); } catch (e) { data = null; }
    if (!data || data.v !== 1 || data.stationId !== stationId) return false;
    startStation(stationId);
    OSCE_SESSION_FIELDS.forEach(function (k) { if (data[k] !== undefined) state[k] = data[k]; });
    state.examsRunning = {};
    state.paused = true;
    stopSpeaking();
    render();
    showToast("Station resumed where you left off. The station is paused; press Resume station to continue.");
    announce("Station resumed where you left off. It is paused, and actions are blocked until you resume.");
    focusPauseResume();
    return true;
  }

  function applyDeepLink() {
    var id = getDeepLinkStationId();
    if (!id) {
      if (state.view !== "lobby") {
        stopListening();
        stopSpeaking();
        clearTimer();
        state.view = "lobby";
        state.station = null;
        render();
      }
      return false;
    }
    var match = findStationById(id);
    if (!match) {
      if (state.view !== "lobby") {
        stopListening();
        stopSpeaking();
        clearTimer();
        state.view = "lobby";
        state.station = null;
      }
      render();
      return false;
    }
    if (state.view === "station" && state.station && state.station.id === match.id) {
      return true;
    }
    if (state.view === "lobby" && restoreOsceSession(match.id)) return true;
    startStation(match.id);
    return true;
  }

  function init() {
    initSpeechRecognition();
    var root = document.getElementById("osceApp");
    if (root) {
      root.addEventListener("click", onRootClick);
      root.addEventListener("click", blockWhilePaused, true);
      root.addEventListener("submit", blockWhilePaused, true);
      root.addEventListener("keydown", trapPauseFocus, true);
    }
    /* Warm up voices list in Chrome/Safari */
    try {
      if (global.speechSynthesis && global.speechSynthesis.getVoices) {
        global.speechSynthesis.getVoices();
      }
    } catch (e) {}
    global.addEventListener("hashchange", applyDeepLink);
    global.addEventListener("pagehide", saveOsceSession);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") saveOsceSession(); });
    if (!applyDeepLink()) render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.OSCEEngine = {
    startStation: startStation,
    endStation: endStation,
    handleStudentUtterance: handleStudentUtterance,
    getState: function () { return state; }
  };
})(window);
