/* The Physio Lab: storage layer.
   One small API for everything the site remembers: favourites, recently used
   tools, theme, Resus results and history, progress.

     PhysioStore.get(key, fallback)      read a value (JSON)
     PhysioStore.set(key, value)         write a value and notify subscribers
     PhysioStore.update(key, fn, fb)     read, change, write
     PhysioStore.remove(key)
     PhysioStore.subscribe(key, fn)      fn(value, key) on change, here or in another tab;
                                         key "*" hears every change. Returns an unsubscribe.
     PhysioStore.keys()                  every key the store owns
     PhysioStore.clearAll()              forget everything on this device

   Keys are namespaced ("prefs.theme", "tools.recent", "resus.attempts") and
   stored as "physiolab:v1:<key>" with the schema version in "physiolab:schema".

   ADAPTER POINT (accounts later). All reads and writes go through ADAPTER,
   which is localStorage today. To sync with Supabase, call
   PhysioStore.setAdapter({ read, write, remove, list }) with an adapter that
   keeps localStorage as the fast local copy and pushes changes to a
   user_data table keyed by user id and key (see docs/accounts-plan.md).
   Nothing else in the site needs to change. */
(function () {
  "use strict";

  var PREFIX = "physiolab:v1:";
  var SCHEMA_KEY = "physiolab:schema";
  var SCHEMA = 1;
  var subs = {};

  var memory = {};
  function hasLocal() {
    try { var k = "physiolab:probe"; localStorage.setItem(k, "1"); localStorage.removeItem(k); return true; } catch (e) { return false; }
  }
  var LOCAL = hasLocal();

  var localAdapter = {
    read: function (k) { try { return LOCAL ? localStorage.getItem(PREFIX + k) : (k in memory ? memory[k] : null); } catch (e) { return null; } },
    write: function (k, raw) { try { if (LOCAL) localStorage.setItem(PREFIX + k, raw); else memory[k] = raw; } catch (e) { memory[k] = raw; } },
    remove: function (k) { try { if (LOCAL) localStorage.removeItem(PREFIX + k); delete memory[k]; } catch (e) { delete memory[k]; } },
    list: function () {
      var out = [];
      try {
        if (LOCAL) { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) out.push(k.slice(PREFIX.length)); } }
        else out = Object.keys(memory);
      } catch (e) {}
      return out;
    }
  };
  var ADAPTER = localAdapter;

  function emit(key, value) {
    (subs[key] || []).concat(subs["*"] || []).forEach(function (fn) { try { fn(value, key); } catch (e) {} });
  }
  function get(key, fallback) {
    var raw = ADAPTER.read(key);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }
  function set(key, value) {
    ADAPTER.write(key, JSON.stringify(value));
    emit(key, value);
    return value;
  }
  function update(key, fn, fallback) { return set(key, fn(get(key, fallback))); }
  function remove(key) { ADAPTER.remove(key); emit(key, undefined); }
  function subscribe(key, fn) {
    (subs[key] = subs[key] || []).push(fn);
    return function () { subs[key] = (subs[key] || []).filter(function (f) { return f !== fn; }); };
  }
  function keys() { return ADAPTER.list(); }
  function clearAll() {
    keys().forEach(function (k) { ADAPTER.remove(k); emit(k, undefined); });
    /* A to E, OSCE and older quiz records use other prefixes. */
    try {
      var extra = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && (key.indexOf("physiolab:") === 0 || key.indexOf("physiolab_") === 0)) extra.push(key);
      }
      extra.forEach(function (key) { localStorage.removeItem(key); });
      localStorage.setItem(SCHEMA_KEY, String(SCHEMA));
    } catch (e) {}
    /* Older keys from before the store, and the colour-blind setting */
    ["physiolab-recent", "physiolab-saved", "anaesthetic-physiology-colour-blind", "anaesthetic-physiology-scn-guide", "anaesthetic-physiology-scn-hints", "physioResusChallengeBest", "physiolab-install-tip-hidden", "physiolab-murmurs-volume"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
  }

  /* Another tab changed something */
  window.addEventListener("storage", function (e) {
    if (!e.key || e.key.indexOf(PREFIX) !== 0) return;
    var k = e.key.slice(PREFIX.length), v;
    try { v = e.newValue == null ? undefined : JSON.parse(e.newValue); } catch (x) { v = undefined; }
    emit(k, v);
  });

  /* Schema version and migration from the phase 1 keys */
  function migrate() {
    var from = 0;
    try { from = LOCAL ? parseInt(localStorage.getItem(SCHEMA_KEY) || "0", 10) || 0 : SCHEMA; } catch (e) {}
    if (from >= SCHEMA) return;
    try {
      var oldRecent = JSON.parse(localStorage.getItem("physiolab-recent") || "null");
      if (Array.isArray(oldRecent) && get("tools.recent") == null) set("tools.recent", oldRecent);
      var oldSaved = JSON.parse(localStorage.getItem("physiolab-saved") || "null");
      if (Array.isArray(oldSaved) && get("tools.saved") == null) set("tools.saved", oldSaved);
      localStorage.removeItem("physiolab-recent");
      localStorage.removeItem("physiolab-saved");
      localStorage.setItem(SCHEMA_KEY, String(SCHEMA));
    } catch (e) {}
  }
  migrate();

  window.PhysioStore = {
    SCHEMA: SCHEMA, PREFIX: PREFIX,
    get: get, set: set, update: update, remove: remove, subscribe: subscribe, keys: keys, clearAll: clearAll,
    setAdapter: function (a) { if (a && a.read && a.write && a.remove && a.list) ADAPTER = a; },
    adapter: function () { return ADAPTER; },
    localAdapter: localAdapter
  };

  /* ---------- Entitlements ----------
     Everything is free for now. isPlus() is false for everyone and every
     feature flag is on. When Plus launches, entitlements come from the
     account (Supabase) through the adapter; features check canUse(name). */
  var FLAGS = {
    "resus.history": true,
    "resus.allCases": true,
    "ecg.allTools": true,
    "progress.sync": false /* needs accounts */
  };
  window.PhysioPlus = {
    isPlus: function () { return get("account.plus", false) === true; },
    canUse: function (feature) { return Object.prototype.hasOwnProperty.call(FLAGS, feature) ? FLAGS[feature] !== false || window.PhysioPlus.isPlus() : true; },
    flags: function () { var o = {}; for (var k in FLAGS) o[k] = FLAGS[k]; return o; },
    /* Plus badge component: not shown anywhere yet. */
    badge: function (label) {
      return '<span class="ds-plus-badge"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.2 4.1 13.4 5 9 1.7 6l4.4-.5z" fill="currentColor"/></svg><span>' + (label || "Plus") + "</span></span>";
    }
  };

  /* ---------- Progress: Resus attempts ---------- */
  var MAX_ATTEMPTS = 50;
  function attempts() { var a = get("resus.attempts", []); return Array.isArray(a) ? a : []; }
  function dayKey(ts) { var d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function compactLog(list) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, 200).map(function (l) {
      l = l || {};
      return { t: Number(l.t) || 0, text: String(l.text || ""), act: String(l.act || ""), v: String(l.v || "info"), label: String(l.label || "") };
    });
  }
  function compactMarks(list) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, 40).map(function (x) {
      if (x && typeof x === "object") return { t: Number(x.t) || 0, text: String(x.text || x.label || ""), label: String(x.label || "") };
      return { t: 0, text: String(x || ""), label: "" };
    });
  }
  window.PhysioProgress = {
    MAX: MAX_ATTEMPTS,
    record: function (a) {
      if (!a || !a.id) return null;
      var rec = {
        id: String(a.id), title: String(a.title || ""), n: a.n || null,
        pts: Number(a.pts) || 0, of: Number(a.of) || 0,
        pct: a.of ? Math.round((Number(a.pts) || 0) / Number(a.of) * 100) : 0,
        simSec: Number(a.simSec) || 0, completed: !!a.completed, outcome: String(a.outcome || ""),
        random: !!a.random, solution: !!a.solution, challenge: !!a.challenge, at: a.at || Date.now(),
        ended: String(a.ended || ""),
        log: compactLog(a.log),
        missed: compactMarks(a.missed),
        incorrect: compactMarks(a.incorrect),
        late: compactMarks(a.late),
        well: compactMarks(a.well)
      };
      update("resus.attempts", function (list) { list = Array.isArray(list) ? list : []; list.push(rec); return list.slice(-MAX_ATTEMPTS); }, []);
      return rec;
    },
    attempts: attempts,
    best: function (id) {
      var b = null;
      attempts().forEach(function (r) { if (r.id === id && (!b || r.pct > b.pct || (r.pct === b.pct && r.pts > b.pts))) b = r; });
      return b;
    },
    bests: function () {
      var m = {};
      attempts().forEach(function (r) { var b = m[r.id]; if (!b || r.pct > b.pct || (r.pct === b.pct && r.pts > b.pts)) m[r.id] = r; });
      return m;
    },
    stats: function (now) {
      var list = attempts(), done = {}, days = {};
      list.forEach(function (r) { if (r.completed) done[r.id] = 1; days[dayKey(r.at)] = 1; });
      var streak = 0, d = new Date(now || Date.now());
      if (!days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1); /* today not played yet: streak still counts up to yesterday */
      while (days[dayKey(d.getTime())]) { streak++; d.setDate(d.getDate() - 1); }
      return { attempts: list.length, completed: Object.keys(done).length, tried: Object.keys(window.PhysioProgress.bests()).length, days: Object.keys(days).length, streak: streak, last: list[list.length - 1] || null };
    },
    clear: function () { remove("resus.attempts"); },
    dayKey: dayKey
  };

  /* ---------- Study activity by day (Home streak and heatmap) ----------
     "activity.days" holds { "YYYY-MM-DD": count } for activity logged through
     logActivity(). activityDays() merges that with dated records the site
     already keeps (quiz best scores, A to E and OSCE completions, Resus
     attempts), taking the larger count per day so nothing is counted twice. */
  var ACTIVITY_KEY = "activity.days";
  function readRaw(fullKey) { try { var raw = LOCAL ? localStorage.getItem(fullKey) : null; return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function addDay(map, ts) {
    if (ts == null || ts === "") return;
    var t = typeof ts === "number" ? ts : (/^\d+$/.test(String(ts)) ? Number(ts) : Date.parse(ts));
    if (!isFinite(t) || t <= 0) return;
    var k = dayKey(t);
    map[k] = (map[k] || 0) + 1;
  }
  function eachRecord(obj, fn) { if (obj && typeof obj === "object" && !Array.isArray(obj)) Object.keys(obj).forEach(function (k) { fn(obj[k]); }); }
  function derivedDays() {
    var m = {};
    ["physiolab:v1:study.quizzes", "physiolab_quiz_progress_v1", "physiolab:v1:quiz.results"].forEach(function (key) {
      eachRecord(readRaw(key), function (e) { if (e && typeof e === "object") addDay(m, e.at || e.updatedAt || e.lastAt); });
    });
    eachRecord(readRaw("physiolab:v2:a2e.completed"), function (e) { if (e && typeof e === "object") addDay(m, e.at || e.completedAt); });
    ["physiolab_osce_progress_v1", "physiolab:v1:osce.completed"].forEach(function (key) {
      eachRecord(readRaw(key), function (e) { if (e && typeof e === "object") addDay(m, e.updatedAt || e.at || e.completedAt); });
    });
    var att = get("resus.attempts", []);
    if (Array.isArray(att)) att.forEach(function (r) { if (r && typeof r === "object") addDay(m, r.at); });
    return m;
  }
  function loggedDays() { var m = get(ACTIVITY_KEY, {}); return m && typeof m === "object" && !Array.isArray(m) ? m : {}; }
  window.PhysioStore.logActivity = function (kind, ts) {
    var k = dayKey(ts || Date.now());
    update(ACTIVITY_KEY, function (m) {
      m = m && typeof m === "object" && !Array.isArray(m) ? m : {};
      m[k] = (Number(m[k]) || 0) + 1;
      return m;
    }, {});
    return k;
  };
  window.PhysioStore.activityDays = function () {
    var out = {}, logged = loggedDays(), derived = derivedDays();
    Object.keys(derived).forEach(function (k) { out[k] = derived[k]; });
    Object.keys(logged).forEach(function (k) { var n = Number(logged[k]) || 0; if (n > (out[k] || 0)) out[k] = n; });
    return out;
  };
  /* ---------- Custom quizzes: spaced review ----------
     Same study.review schema and Leitner rules as the shared quiz engine.
     Interactive drills are saved as text questions for Progress review. */
  window.PhysioStore.recordCustomQuiz = function (slug, provide) {
    try {
      var titles = { ECG_Basics: "ECG Basics", Cardiac_Action_Potential: "Cardiac Action Potential", PV_Loop: "Pressure-Volume Loop", Cardiac_Murmurs: "Cardiac Murmurs" };
      if (!titles[slug]) return;
      var c = typeof provide === "function" ? provide() : provide;
      var raw = localStorage.getItem(PREFIX + "study.review"), map;
      try { map = JSON.parse(raw || "null"); } catch (x) { map = null; }
      if (!map || typeof map !== "object" || Array.isArray(map)) map = {};
      var saved = 0, days = [1, 3, 7, 14, 30];
      function txt(v) {
        var s = String(v == null ? "" : v);
        if (/<\/?[a-z][^>]*>/i.test(s)) { var d = document.createElement("div"); d.innerHTML = s; s = d.textContent || ""; }
        return s.replace(/\s+/g, " ").trim();
      }
      function sentence(parts) {
        return parts.filter(function (p) { return p != null && String(p).trim() !== ""; }).map(function (p) {
          var s = txt(p); return /[.!?]$/.test(s) ? s : s + ".";
        }).join(" ");
      }
      function add(k, n) {
        var p = k.split("-");
        return dayKey(new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n));
      }
      function schedule(e) {
        var at = Number(e.at) || 0, day = dayKey(at), today = dayKey(Date.now());
        function put(box, due) { e.box = box; e.due = due; e.seenAt = at; e.open = true; }
        if (!(Number(e.box) >= 1 && Number(e.box) <= 5) || typeof e.due !== "string") {
          if (e.open) put(1, today);
          else if (Number(e.wrong) > 0) put(2, add(day, 3));
          else { e.box = 0; e.due = ""; e.seenAt = at; }
        } else if (at > (Number(e.seenAt) || 0)) {
          if (!e.correct) put(1, day);
          else {
            var box = Math.min(5, (Number(e.box) || 1) + 1);
            put(box, add(day, days[box - 1]));
          }
        }
      }
      function save(idx, q) {
        if (!q || !q.options || !q.options.length || q.answer < 0) return;
        var k = slug + ":" + idx;
        var e = map[k] && typeof map[k] === "object" ? map[k] : null;
        if (e) schedule(e); else e = { wrong: 0, right: 0 };
        var correct = !!q.correct;
        e.slug = slug; e.title = titles[slug]; e.url = slug; e.idx = idx;
        e.prompt = txt(q.prompt); e.stem = txt(q.stem);
        e.options = q.options.map(txt); e.answer = q.answer;
        e.explain = txt(q.explain); e.takeaway = txt(q.takeaway);
        e.choice = typeof q.choice === "number" ? q.choice : -1;
        e.correct = correct;
        e.at = Math.max(Date.now(), (Number(e.at) || 0) + 1);
        if (correct) { e.right = (Number(e.right) || 0) + 1; if (e.open) e.open = false; }
        else { e.wrong = (Number(e.wrong) || 0) + 1; e.open = true; }
        schedule(e);
        map[k] = e; saved++;
      }
      function selected(choices, i, options) {
        var v = choices ? choices[i] : undefined;
        return typeof v === "number" && options && v >= 0 && v < options.length;
      }
      function ordered(idx, options) {
        var out = options.slice(), h = 0, i;
        for (i = 0; i < idx.length; i++) h = (h * 31 + idx.charCodeAt(i)) >>> 0;
        if (out.length) { h = h % out.length; out = out.slice(h).concat(out.slice(0, h)); }
        return out;
      }
      function ms(sec) { return Math.round(sec * 1000); }

      if (slug === "PV_Loop") {
        c.s.predict.forEach(function (item, i) {
          if (!selected(c.choices, i, item.options)) return;
          save(c.id + "-" + i, {
            prompt: item.q, stem: "Pressure-volume loop: " + c.s.label + ".",
            options: item.options, answer: item.answer, choice: c.choices[i],
            correct: c.choices[i] === item.answer,
            explain: sentence([c.s.why, c.s.haem]), takeaway: c.s.loop
          });
        });
      } else if (slug === "Cardiac_Action_Potential") {
        c.P.qs.forEach(function (item, i) {
          if (!selected(c.choices, i, item.o)) return;
          var label = c.m.label + (c.P.grade !== undefined ? " (moderate)" : "");
          save(c.id + "-" + i, {
            prompt: item.q, stem: "Cardiac action potential: " + label + ".",
            options: item.o, answer: item.a, choice: c.choices[i],
            correct: c.choices[i] === item.a, explain: item.hint
          });
        });
      } else if (slug === "Cardiac_Murmurs") {
        var mq = c.q, mi = mq.item, opts = mq.opts || [];
        var correctKey = mi.type === "audio-clip" ? mi.clip : mi.id;
        var stem = "", explain = "";
        if (mi.type === "audio-clip") {
          var clip = c.clipRecord(mi.clip) || {};
          stem = sentence([clip.where, clip.timing]);
          explain = sentence([clip.timing]);
        } else {
          var m = c.M[mi.id], cm = c.CLUE[mi.id], man = c.MANS.filter(function (x) { return x.id === cm; })[0];
          var clues = ["Timing: " + m.timing, "Shape: " + m.shape, "Loudest: " + m.where, "Radiation: " + m.radiation];
          if (man && m.eff && m.eff[cm]) clues.push(man.label + ": " + c.EFF_WORD[m.eff[cm][0]].toLowerCase());
          if (m.hint) clues.push(m.hint);
          stem = sentence(clues);
          explain = sentence([m.timing, m.why]);
        }
        save((mi.type === "audio-clip" ? "clip-" : "lesion-") + correctKey, {
          prompt: mi.type === "audio-clip" ? "Which recording matches this description?" : "Which murmur matches this description?",
          stem: stem,
          options: opts.map(function (o) { return c.optionLabel(mi, o); }),
          answer: opts.indexOf(correctKey), choice: opts.indexOf(mq.choice),
          correct: mq.choice === correctKey, explain: explain
        });
      } else if (slug === "ECG_Basics") {
        var it = c.item, z = c.QZ, id = "", q = {};
        q.correct = !!z.ok;
        function named(right, wrong, options) {
          q.options = options;
          q.answer = options.indexOf(right);
          q.choice = wrong == null ? -1 : options.indexOf(wrong);
        }
        if (it.type === "click") {
          id = "click-" + it.target;
          var desc = {
            J: "The QRS complex ends here, where the ST segment begins.",
            ST: "The ventricles are fully depolarised, so there is little voltage difference and the line is flat. It runs from the J point to the start of the T wave.",
            PRs: "The impulse is delayed in the AV node, then travels through the bundle of His and the bundle branches. Too little tissue depolarises to write a wave, so this line stays isoelectric.",
            P: c.PARTS.P.event.split(". The impulse")[0],
            QRS: "Ventricular depolarisation. The septum depolarises first, left to right, then the main mass of both ventricles via the bundle branches and Purkinje fibres.",
            T: c.PARTS.T.event.replace("T wave", ""),
            U: c.PARTS.U.event
          };
          q.prompt = "Which part of the ECG matches this description?";
          q.stem = sentence([desc[it.target] || (c.PARTS[it.target] && c.PARTS[it.target].event)]);
          var parts = c.CLICK_PARTS.map(function (p) { return p.name; });
          var others = parts.filter(function (p) { return p !== it.targetName; });
          var clickOpts = [it.targetName];
          if (!z.ok && it.target && z.pick) {
            var pn = c.partLabel(z.pick);
            if (others.indexOf(pn) !== -1) clickOpts.push(pn);
          }
          var start = Math.max(0, parts.indexOf(it.targetName));
          for (var j = 1; clickOpts.length < 4 && j <= parts.length; j++) {
            var cand = parts[(start + j) % parts.length];
            if (clickOpts.indexOf(cand) === -1) clickOpts.push(cand);
          }
          named(it.targetName, z.pick ? c.partLabel(z.pick) : null, ordered(id, clickOpts));
          q.explain = c.PARTS[it.target] ? c.PARTS[it.target].event : "The ST segment starts at the end of the QRS complex. This junction is the J point.";
        } else if (it.type === "calipers") {
          var dur = ms(it.t1 - it.t0);
          id = "calipers-" + it.measure + "-" + (it.machineQtc ? it.sex + "-" + it.qtcMs : dur);
          q.prompt = it.machineQtc ? it.q : "How would you classify the " + it.measureName + "?";
          q.stem = it.machineQtc ? "" : "The " + it.measureName + " is " + dur + " ms (" + (Math.round(dur / 40 * 10) / 10) + " small squares).";
          q.options = it.options.map(function (o) { return o.label; });
          var ids = it.options.map(function (o) { return o.id; });
          q.answer = ids.indexOf(it.verdict); q.choice = ids.indexOf(z.classify);
          q.explain = sentence([it.machineQtc ? "" : "The " + it.measureName + " is " + dur + " ms", c.caliperFeedbackRule(it)]);
        } else if (it.type === "rate") {
          var rate = Number(it.rate), n = it.times ? it.times.length : 0;
          id = "rate-" + it.kind + "-" + (it.kind === "irregular" ? n : it.largeSq);
          q.prompt = "What is the heart rate?";
          if (it.kind === "irregular") {
            q.stem = "The rhythm is irregular. There are " + n + " QRS complexes in a 10-second lead II strip.";
            q.explain = "The rhythm is irregular, so count the QRS complexes in 10 seconds and multiply by 6: " + n + " × 6 = " + rate + " /min.";
          } else {
            q.stem = "The rhythm is regular. There are " + it.largeSq + " large squares between consecutive R waves.";
            var exact = Math.round(300 / it.largeSq * 10) / 10;
            q.explain = "For a regular rhythm at 25 mm/s, rate = 300 / large squares between R waves = 300 / " + it.largeSq + " = " + exact + (exact !== rate ? ", which rounds to " + rate : "") + " /min.";
          }
          var entered = c.rateEntered();
          var gap = Math.max(20, Math.ceil(rate * 0.4 / 10) * 10);
          var rates = [rate];
          if (!z.ok && entered != null && isFinite(Number(entered))) rates.push(Number(entered));
          [rate - gap, rate + gap, rate + 2 * gap].forEach(function (v) {
            if (rates.length < 4 && v > 0 && rates.indexOf(v) === -1) rates.push(v);
          });
          rates.sort(function (a, b) { return a - b; });
          named(rate + " /min", entered != null ? Number(entered) + " /min" : null, rates.map(function (v) { return v + " /min"; }));
        } else if (it.type === "axis") {
          id = "axis-" + it.trueAxis;
          var reason = c.axisReasoning(it.trueAxis);
          q.prompt = "What is the QRS axis?";
          q.stem = reason.split(". ")[0] + ".";
          var axes = ["Normal axis", "Left axis deviation", "Right axis deviation", "Extreme (northwest) axis"];
          var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
          named(cap(c.axisLabel(it.trueAxis).name), cap(c.axisLabel(it.guess).name), axes);
          q.explain = reason;
        } else if (it.type === "spot") {
          id = "spot-" + it.abnormality;
          q.prompt = "Which part of this beat, if any, is abnormal?";
          var b = it.beat;
          var qtc = it.qtcMs != null ? it.qtcMs : ms(b.qt);
          q.stem = (it.sex ? (it.sex === "woman" ? "Woman. " : "Man. ") : "") +
            "The PR interval is " + ms(b.pr) + " ms and the QRS complex is " + ms(b.qrs) + " ms. The machine reports a QTc of " + qtc + " ms.";
          var spotKeys = ["normal", "PRi", "QRS", "QT"];
          q.options = ["This beat is normal", "PR interval", "QRS complex", "QT interval"];
          q.answer = spotKeys.indexOf(it.abnormality);
          q.choice = spotKeys.indexOf(z.pick);
          q.explain = it.why;
        } else return;
        if (q.correct && q.choice < 0) q.choice = q.answer;
        save(id, q);
      }
      if (saved) localStorage.setItem(PREFIX + "study.review", JSON.stringify(map));
    } catch (err) {}
  };

  window.PhysioStore.dayKey = dayKey;
})();
