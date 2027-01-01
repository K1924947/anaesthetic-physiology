/* Shared UI helpers for Physio Lab interactive tools:
   1. Revise this topic tablist (click + Left/Right/Home/End keyboard support).
   2. Test yourself! interactive quiz controller with question navigator pills,
      revisiting answered questions with locked options and explanations,
      preset spoiler hiding while unanswered (S-170), no double-scoring (S-218),
      keyboard shortcuts (ArrowLeft/ArrowRight, 1-4 or A-D, Enter for Next),
      best-score persistence for the Progress page, and an end-of-quiz
      summary with All / Missed only review, Retry missed only and Copy missed notes. */
(function () {
  "use strict";

  function initReviseTabs(root) {
    var scope = root || document;
    var tabs = Array.prototype.slice.call(scope.querySelectorAll('.revise-tabs [role="tab"]'));
    if (!tabs.length) return;
    function activate(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        var panelId = t.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () { activate(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activate(next, true); }
      });
    });
  }

  /* Best quiz scores, stored through PhysioStore as "study.quizzes"
     (localStorage "physiolab:v1:study.quizzes"), the map the Progress page reads:
     { Slug: { best, bestPct, total, attempts, lastPct, title, at } } */
  var BEST_KEY = "study.quizzes";

  function quizSlug() {
    var path = (location.pathname || "").split("/").pop() || "";
    path = path.replace(/\.html?$/i, "");
    return path || "index";
  }

  function readBestMap() {
    var map = null;
    try {
      if (window.PhysioStore) map = window.PhysioStore.get(BEST_KEY, null);
      else {
        var raw = localStorage.getItem("physiolab:v1:" + BEST_KEY);
        map = raw ? JSON.parse(raw) : null;
      }
    } catch (e) { map = null; }
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  }

  function writeBestMap(map) {
    try {
      if (window.PhysioStore) window.PhysioStore.set(BEST_KEY, map);
      else localStorage.setItem("physiolab:v1:" + BEST_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function entryPct(entry) {
    if (!entry || typeof entry !== "object") return null;
    if (typeof entry.bestPct === "number") return entry.bestPct;
    if (typeof entry.pct === "number") return entry.pct;
    if (entry.total) return Math.round((entry.best || entry.score || 0) / entry.total * 100);
    return null;
  }

  function readBest(slug) {
    var entry = readBestMap()[slug];
    return entryPct(entry) == null ? null : entry;
  }

  /* Records a completed full attempt. The stored best is never lowered. */
  function recordBest(slug, right, total, title) {
    if (!total) return null;
    var map = readBestMap();
    var prev = map[slug] && typeof map[slug] === "object" ? map[slug] : null;
    var prevPct = entryPct(prev);
    var pct = Math.round(right / total * 100);
    var entry = prev ? Object.assign({}, prev) : {};
    entry.attempts = (Number(entry.attempts) || 0) + 1;
    entry.lastPct = pct;
    entry.title = title || entry.title || slug;
    entry.at = Date.now();
    if (prevPct == null || pct > prevPct) {
      entry.best = right;
      entry.bestPct = pct;
      entry.total = total;
    } else {
      entry.bestPct = prevPct;
      if (typeof entry.best !== "number" && prev.total) entry.best = Math.round(prevPct / 100 * prev.total);
      if (!entry.total) entry.total = total;
    }
    entry.completed = true;
    map[slug] = entry;
    writeBestMap(map);
    return entry;
  }

  function plainText(html) {
    var d = document.createElement("div");
    d.innerHTML = String(html == null ? "" : html);
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }

  function copyText(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error("copy failed"));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }

  /* Review queue (Home and Progress): remember each answered question in
     physiolab:v1:study.review so questions answered wrongly can resurface.
     Shape: { "Slug:index": { slug, title, idx, prompt, stem, options, answer,
     explain, takeaway, choice, correct, wrong, right, open, at } }
     open = still to review (set by a wrong answer, cleared by a later correct one). */
  var REVIEW_KEY = "physiolab:v1:study.review";
  function noteReviewAnswer(slug, title, idx, q, choice, correct) {
    try {
      var map = JSON.parse(localStorage.getItem(REVIEW_KEY) || "null");
      if (!map || typeof map !== "object" || Array.isArray(map)) map = {};
      var k = slug + ":" + idx;
      var e = map[k] && typeof map[k] === "object" ? map[k] : { wrong: 0, right: 0 };
      e.slug = slug; e.title = title || slug; e.idx = idx;
      e.prompt = plainText(q.prompt); e.stem = q.stem ? plainText(q.stem) : "";
      e.options = (q.options || []).map(function (o) { return plainText(o); });
      e.answer = q.answer;
      e.explain = plainText(q.explain); e.takeaway = q.takeaway ? plainText(q.takeaway) : "";
      e.choice = choice; e.correct = !!correct; e.at = Date.now();
      if (correct) { e.right = (Number(e.right) || 0) + 1; if (e.open) e.open = false; }
      else { e.wrong = (Number(e.wrong) || 0) + 1; e.open = true; }
      map[k] = e;
      localStorage.setItem(REVIEW_KEY, JSON.stringify(map));
    } catch (err) {}
  }

  function initQuiz(opts) {
    var toggleBtn = document.getElementById(opts.toggleId || "predictToggle");
    var scoreEl = document.getElementById(opts.scoreId || "testBannerScore");
    var box = document.getElementById(opts.boxId || "quizBox");
    if (!toggleBtn || !box || !opts.questions || !opts.questions.length) return;

    var allQuestions = opts.questions;
    var open = false;
    var view = "question"; // "question" | "summary"
    var summaryFilter = "all"; // "all" | "missed"
    var activeIndices = allQuestions.map(function (_, i) { return i; });
    var pos = 0;
    var answers = {}; // map origIdx -> { choice: number, correct: boolean }
    var slug = opts.slug || quizSlug();
    var h1 = document.querySelector("h1");
    var topicTitle = (h1 && h1.textContent.trim()) || document.title.split(" · ")[0].trim() || slug;
    var fullRunRecorded = false; // one best-score record per full run
    var copyStatus = ""; // "" | "copied" | "failed"

    function answeredCount() {
      var n = 0;
      for (var i = 0; i < activeIndices.length; i++) {
        if (answers[activeIndices[i]]) n += 1;
      }
      return n;
    }

    function correctCount() {
      var n = 0;
      for (var i = 0; i < activeIndices.length; i++) {
        var a = answers[activeIndices[i]];
        if (a && a.correct) n += 1;
      }
      return n;
    }

    function firstUnansweredPos() {
      for (var i = 0; i < activeIndices.length; i++) {
        if (!answers[activeIndices[i]]) return i;
      }
      return -1;
    }

    function missedIndices() {
      return activeIndices.filter(function (oi) {
        return answers[oi] && !answers[oi].correct;
      });
    }

    function syncSpoilerMask() {
      var currentOrig = activeIndices[pos];
      var hide = open && view === "question" && currentOrig !== undefined && !answers[currentOrig];
      document.body.classList.toggle("pt-quiz-hide-spoilers", !!hide);
    }

    function updateBanner() {
      toggleBtn.setAttribute("aria-checked", open ? "true" : "false");
      toggleBtn.setAttribute("aria-pressed", open ? "true" : "false");
      var lbl = toggleBtn.querySelector(".test-cta-label");
      if (lbl) lbl.textContent = open ? "Close" : "Start";
      if (scoreEl) {
        var done = answeredCount();
        var right = correctCount();
        if (open || done > 0) {
          scoreEl.hidden = false;
          scoreEl.textContent = "Score: " + right + " / " + activeIndices.length;
        } else {
          scoreEl.hidden = true;
        }
      }
      box.hidden = !open;
      syncSpoilerMask();
    }

    function fullRunComplete() {
      for (var i = 0; i < allQuestions.length; i++) {
        if (!answers[i]) return false;
      }
      return true;
    }

    function fullCorrectCount() {
      var n = 0;
      for (var i = 0; i < allQuestions.length; i++) {
        if (answers[i] && answers[i].correct) n += 1;
      }
      return n;
    }

    /* A full run is complete once every question has an answer. A "Retry missed
       only" round fills the gaps, so the improved full score can raise the best. */
    function maybeRecordFullRun() {
      if (fullRunRecorded || !fullRunComplete()) return;
      fullRunRecorded = true;
      recordBest(slug, fullCorrectCount(), allQuestions.length, topicTitle);
      /* Home streak and heatmap: one study activity per completed full quiz run. */
      if (window.PhysioStore && typeof window.PhysioStore.logActivity === "function") window.PhysioStore.logActivity("quiz");
    }

    function buildNavBar() {
      var nav = document.createElement("div");
      nav.className = "pt-quiz-nav";
      nav.setAttribute("role", "navigation");
      nav.setAttribute("aria-label", "Quiz question navigator");

      activeIndices.forEach(function (origIdx, i) {
        var rec = answers[origIdx];
        var pill = document.createElement("button");
        pill.type = "button";
        pill.className = "pt-quiz-pill";
        var num = i + 1;
        var stateLabel = "Unanswered";
        var mark = "";
        if (rec) {
          if (rec.correct) {
            pill.classList.add("is-correct");
            mark = " ✓";
            stateLabel = "Correct";
          } else {
            pill.classList.add("is-wrong");
            mark = " ✕";
            stateLabel = "Incorrect";
          }
        }
        if (view === "question" && i === pos) {
          pill.classList.add("is-current");
          pill.setAttribute("aria-current", "step");
        }
        pill.textContent = String(num) + mark;
        pill.setAttribute("aria-label", "Question " + num + ": " + stateLabel);
        pill.addEventListener("click", function () {
          view = "question";
          pos = i;
          render();
        });
        nav.appendChild(pill);
      });

      if (answeredCount() === activeIndices.length) {
        var sumPill = document.createElement("button");
        sumPill.type = "button";
        sumPill.className = "pt-quiz-pill pt-quiz-pill-summary" + (view === "summary" ? " is-current" : "");
        if (view === "summary") sumPill.setAttribute("aria-current", "step");
        sumPill.textContent = "Summary";
        sumPill.addEventListener("click", function () {
          view = "summary";
          render();
        });
        nav.appendChild(sumPill);
      }

      return nav;
    }

    function renderQuestion() {
      var origIdx = activeIndices[pos];
      var q = allQuestions[origIdx];
      var rec = answers[origIdx] || null;
      if (typeof opts.onQuestion === "function") opts.onQuestion(q, origIdx);
      syncSpoilerMask();
      box.innerHTML = "";
      box.setAttribute("tabindex", "-1");

      var top = document.createElement("div");
      top.className = "pt-quiz-top";
      var qNumSpan = document.createElement("span");
      var modeTag = activeIndices.length < allQuestions.length ? " (Missed only)" : "";
      qNumSpan.textContent = "Question " + (pos + 1) + " of " + activeIndices.length + modeTag;
      var cardScoreEl = document.createElement("span");
      cardScoreEl.textContent = "Score: " + correctCount() + " / " + activeIndices.length + " (" + answeredCount() + " answered)";
      top.appendChild(qNumSpan);
      top.appendChild(cardScoreEl);
      box.appendChild(top);

      box.appendChild(buildNavBar());

      var qEl = document.createElement("p");
      qEl.className = "pt-quiz-q";
      qEl.textContent = q.prompt;
      box.appendChild(qEl);

      if (q.stem) {
        var sEl = document.createElement("p");
        sEl.className = "pt-quiz-stem";
        sEl.textContent = q.stem;
        box.appendChild(sEl);
      }

      var optsWrap = document.createElement("div");
      optsWrap.className = "pt-quiz-opts";
      optsWrap.setAttribute("role", "group");
      optsWrap.setAttribute("aria-label", "Answer choices");

      q.options.forEach(function (optText, oi) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-quiz-opt";
        btn.setAttribute("data-opt-index", String(oi));

        var txtSpan = document.createElement("span");
        txtSpan.className = "pt-quiz-opt-text";
        txtSpan.textContent = optText;
        btn.appendChild(txtSpan);

        if (rec) {
          btn.disabled = true;
          var isRightOpt = oi === q.answer;
          var isUserPick = oi === rec.choice;
          if (isRightOpt && isUserPick) {
            btn.classList.add("is-correct");
            var b1 = document.createElement("span");
            b1.className = "pt-quiz-badge is-correct";
            b1.textContent = "✓ Your answer";
            btn.appendChild(b1);
          } else if (isRightOpt) {
            btn.classList.add("is-correct");
            var b2 = document.createElement("span");
            b2.className = "pt-quiz-badge is-correct";
            b2.textContent = "✓ Correct answer";
            btn.appendChild(b2);
          } else if (isUserPick) {
            btn.classList.add("is-wrong");
            var b3 = document.createElement("span");
            b3.className = "pt-quiz-badge is-wrong";
            b3.textContent = "✕ Your answer";
            btn.appendChild(b3);
          }
        } else {
          btn.addEventListener("click", function () {
            if (answers[origIdx]) return; // never double-score (S-218)
            var isRight = oi === q.answer;
            answers[origIdx] = { choice: oi, correct: isRight };
            noteReviewAnswer(slug, topicTitle, origIdx, q, oi, isRight);
            maybeRecordFullRun();
            updateBanner();
            renderQuestion();
          });
        }
        optsWrap.appendChild(btn);
      });

      box.appendChild(optsWrap);

      if (rec) {
        var fb = document.createElement("div");
        fb.className = "pt-quiz-fb" + (rec.correct ? "" : " is-wrong");
        fb.setAttribute("aria-live", "polite");
        var lead = document.createElement("strong");
        lead.textContent = rec.correct ? "✓ Correct. " : "✕ Not quite. ";
        fb.appendChild(lead);
        var expSpan = document.createElement("span");
        expSpan.innerHTML = q.explain;
        fb.appendChild(expSpan);
        if (q.takeaway) {
          var tk = document.createElement("p");
          tk.className = "pt-quiz-takeaway";
          tk.textContent = "Key takeaway: " + q.takeaway;
          fb.appendChild(tk);
        }
        box.appendChild(fb);
      }

      var actions = document.createElement("div");
      actions.className = "pt-quiz-actions";

      var prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "pt-btn";
      prevBtn.textContent = "← Previous";
      prevBtn.disabled = pos === 0;
      prevBtn.addEventListener("click", function () {
        if (pos > 0) {
          pos -= 1;
          render();
        }
      });
      actions.appendChild(prevBtn);

      var nextUnans = firstUnansweredPos();
      var allDone = answeredCount() === activeIndices.length;

      if (pos + 1 < activeIndices.length) {
        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "pt-btn" + (rec ? " is-active" : "");
        nextBtn.textContent = "Next →";
        nextBtn.addEventListener("click", function () {
          pos += 1;
          render();
        });
        actions.appendChild(nextBtn);
      } else if (allDone) {
        var sumBtn = document.createElement("button");
        sumBtn.type = "button";
        sumBtn.className = "pt-btn is-active";
        sumBtn.textContent = "View summary";
        sumBtn.addEventListener("click", function () {
          view = "summary";
          render();
        });
        actions.appendChild(sumBtn);
      }

      if (rec && nextUnans !== -1 && nextUnans !== pos && nextUnans !== pos + 1) {
        var jumpBtn = document.createElement("button");
        jumpBtn.type = "button";
        jumpBtn.className = "pt-btn";
        jumpBtn.textContent = "Back to Q" + (nextUnans + 1) + " (unanswered)";
        jumpBtn.addEventListener("click", function () {
          pos = nextUnans;
          render();
        });
        actions.appendChild(jumpBtn);
      }

      if (allDone && pos + 1 < activeIndices.length) {
        var toSumBtn = document.createElement("button");
        toSumBtn.type = "button";
        toSumBtn.className = "pt-btn";
        toSumBtn.textContent = "View summary";
        toSumBtn.addEventListener("click", function () {
          view = "summary";
          render();
        });
        actions.appendChild(toSumBtn);
      }

      box.appendChild(actions);

      var hint = document.createElement("p");
      hint.className = "pt-quiz-kbd-hint";
      hint.appendChild(document.createTextNode("Tip: tap any numbered pill above to revisit an answered question."));
      var kbd = document.createElement("span");
      kbd.className = "pt-quiz-kbd-desktop";
      kbd.textContent = " Keyboard: 1 to 4 (or A to D) to answer, Left/Right arrows to move between questions, Enter for Next once answered.";
      hint.appendChild(kbd);
      box.appendChild(hint);
    }

    function buildNotesText(missedOnly) {
      var lines = [];
      var picked = [];
      allQuestions.forEach(function (q, oi) {
        var rec = answers[oi];
        if (!rec) return;
        if (missedOnly && rec.correct) return;
        picked.push(oi);
      });
      lines.push("# " + topicTitle + ": " + (missedOnly ? "missed quiz questions" : "quiz study notes"));
      lines.push("");
      lines.push("Score: " + fullCorrectCount() + " / " + allQuestions.length + (missedOnly ? " (" + picked.length + " missed)" : ""));
      picked.forEach(function (oi) {
        var q = allQuestions[oi];
        var rec = answers[oi];
        lines.push("");
        lines.push("## Q" + (oi + 1) + ". " + plainText(q.prompt));
        if (q.stem) lines.push(plainText(q.stem));
        lines.push("");
        lines.push("- Your answer: " + plainText(q.options[rec.choice]) + (rec.correct ? " (correct)" : ""));
        if (!rec.correct) lines.push("- Correct answer: " + plainText(q.options[q.answer]));
        var exp = plainText(q.explain);
        if (exp) lines.push("- Explanation: " + exp);
        if (q.takeaway) lines.push("- Key takeaway: " + plainText(q.takeaway));
      });
      lines.push("");
      return lines.join("\n");
    }

    function renderSummary() {
      syncSpoilerMask();
      box.innerHTML = "";

      var total = activeIndices.length;
      var right = correctCount();
      var pct = total ? Math.round((right / total) * 100) : 0;
      var missed = missedIndices();

      var top = document.createElement("div");
      top.className = "pt-quiz-top";
      var titleSpan = document.createElement("span");
      titleSpan.textContent = "Quiz summary";
      var scoreSpan = document.createElement("span");
      scoreSpan.textContent = right + " / " + total + " · " + pct + "%";
      top.appendChild(titleSpan);
      top.appendChild(scoreSpan);
      box.appendChild(top);

      box.appendChild(buildNavBar());

      var headline = document.createElement("p");
      headline.className = "pt-quiz-q";
      headline.textContent = right === total
        ? "Full marks: " + right + " / " + total + " (" + pct + "%)"
        : "You scored " + right + " / " + total + " (" + pct + "%)";
      box.appendChild(headline);

      maybeRecordFullRun();
      var bestEntry = readBest(slug);
      if (bestEntry) {
        var bestP = document.createElement("p");
        bestP.className = "pt-quiz-best";
        var bestTxt = "Best score: " + bestEntry.bestPct + "%";
        if (typeof bestEntry.best === "number" && bestEntry.total) bestTxt += " (" + bestEntry.best + " / " + bestEntry.total + ")";
        bestP.textContent = bestTxt + ". Saved on this device and shown on your Progress page.";
        box.appendChild(bestP);
      }

      // Colour-blind-safe progress bar with text labels
      var barWrap = document.createElement("div");
      barWrap.className = "pt-quiz-bar-wrap";
      var bar = document.createElement("div");
      bar.className = "pt-quiz-bar";
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuenow", String(pct));
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      bar.setAttribute("aria-label", right + " correct out of " + total);
      var fill = document.createElement("div");
      fill.className = "pt-quiz-bar-fill";
      fill.style.width = pct + "%";
      bar.appendChild(fill);
      var barMeta = document.createElement("div");
      barMeta.className = "pt-quiz-bar-meta";
      barMeta.textContent = "✓ " + right + " correct · ✕ " + missed.length + " missed";
      barWrap.appendChild(bar);
      barWrap.appendChild(barMeta);
      box.appendChild(barWrap);

      // Action buttons
      var actions = document.createElement("div");
      actions.className = "pt-quiz-actions";

      if (missed.length > 0) {
        var retryMissedBtn = document.createElement("button");
        retryMissedBtn.type = "button";
        retryMissedBtn.className = "pt-btn is-active";
        retryMissedBtn.textContent = "Retry missed only (" + missed.length + ")";
        retryMissedBtn.addEventListener("click", function () {
          activeIndices = missed.slice();
          activeIndices.forEach(function (oi) { delete answers[oi]; });
          fullRunRecorded = false;
          copyStatus = "";
          pos = 0;
          view = "question";
          summaryFilter = "all";
          updateBanner();
          render();
        });
        actions.appendChild(retryMissedBtn);
      }

      var restartBtn = document.createElement("button");
      restartBtn.type = "button";
      restartBtn.className = "pt-btn" + (missed.length === 0 ? " is-active" : "");
      restartBtn.textContent = "Restart all questions";
      restartBtn.addEventListener("click", function () {
        activeIndices = allQuestions.map(function (_, i) { return i; });
        answers = {};
        fullRunRecorded = false;
        copyStatus = "";
        pos = 0;
        view = "question";
        summaryFilter = "all";
        updateBanner();
        render();
      });
      actions.appendChild(restartBtn);

      var reviewQ1Btn = document.createElement("button");
      reviewQ1Btn.type = "button";
      reviewQ1Btn.className = "pt-btn";
      reviewQ1Btn.textContent = "Review from Q1";
      reviewQ1Btn.addEventListener("click", function () {
        pos = 0;
        view = "question";
        render();
      });
      actions.appendChild(reviewQ1Btn);

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "pt-btn pt-quiz-copy" + (copyStatus === "copied" ? " is-copied" : "");
      var copyLabel = missed.length > 0 ? "Copy missed notes" : "Copy study notes";
      copyBtn.textContent = copyStatus === "copied" ? "Copied!" : copyLabel;
      copyBtn.addEventListener("click", function () {
        var text = buildNotesText(missed.length > 0);
        copyText(text).then(function () {
          copyStatus = "copied";
        }, function () {
          copyStatus = "failed";
        }).then(function () {
          if (view !== "summary") return;
          renderSummary();
          var again = box.querySelector(".pt-quiz-copy");
          if (again) again.focus({ preventScroll: true });
          setTimeout(function () {
            if (copyStatus === "copied") {
              copyStatus = "";
              var b = box.querySelector(".pt-quiz-copy");
              if (b && view === "summary") { b.textContent = copyLabel; b.classList.remove("is-copied"); }
            }
          }, 2500);
        });
      });
      actions.appendChild(copyBtn);

      var copyLive = document.createElement("span");
      copyLive.className = "pt-quiz-copy-status";
      copyLive.setAttribute("role", "status");
      copyLive.setAttribute("aria-live", "polite");
      copyLive.textContent = copyStatus === "copied"
        ? "Copied " + (missed.length > 0 ? "missed" : "study") + " notes to the clipboard."
        : (copyStatus === "failed" ? "Could not copy. Your browser blocked clipboard access." : "");
      actions.appendChild(copyLive);
      box.appendChild(actions);

      // Filter row
      var filterRow = document.createElement("div");
      filterRow.className = "pt-quiz-filters";
      filterRow.setAttribute("role", "group");
      filterRow.setAttribute("aria-label", "Filter review questions");

      var allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "pt-chip" + (summaryFilter === "all" ? " is-active" : "");
      allBtn.setAttribute("aria-pressed", summaryFilter === "all" ? "true" : "false");
      allBtn.textContent = "All (" + total + ")";
      allBtn.addEventListener("click", function () {
        summaryFilter = "all";
        renderSummary();
      });

      var missedBtn = document.createElement("button");
      missedBtn.type = "button";
      missedBtn.className = "pt-chip" + (summaryFilter === "missed" ? " is-active" : "");
      missedBtn.setAttribute("aria-pressed", summaryFilter === "missed" ? "true" : "false");
      missedBtn.textContent = "Missed only (" + missed.length + ")";
      missedBtn.addEventListener("click", function () {
        summaryFilter = "missed";
        renderSummary();
      });

      filterRow.appendChild(allBtn);
      filterRow.appendChild(missedBtn);
      box.appendChild(filterRow);

      // Review list
      var list = document.createElement("div");
      list.className = "pt-quiz-review-list";

      var shownCount = 0;
      activeIndices.forEach(function (origIdx, i) {
        var rec = answers[origIdx];
        if (!rec) return;
        if (summaryFilter === "missed" && rec.correct) return;
        shownCount += 1;
        var q = allQuestions[origIdx];

        var det = document.createElement("details");
        det.className = "pt-quiz-rev-item " + (rec.correct ? "is-correct" : "is-wrong");
        if (!rec.correct) det.open = true;

        var sum = document.createElement("summary");
        sum.className = "pt-quiz-rev-sum";
        var badge = document.createElement("span");
        badge.className = "pt-quiz-badge " + (rec.correct ? "is-correct" : "is-wrong");
        badge.textContent = rec.correct ? "✓ Q" + (i + 1) + " Correct" : "✕ Q" + (i + 1) + " Missed";
        var qTxt = document.createElement("span");
        qTxt.className = "pt-quiz-rev-q";
        qTxt.textContent = q.prompt;
        sum.appendChild(badge);
        sum.appendChild(qTxt);
        det.appendChild(sum);

        var body = document.createElement("div");
        body.className = "pt-quiz-rev-body";

        var yourP = document.createElement("p");
        yourP.className = "pt-quiz-rev-row";
        yourP.innerHTML = "<strong>Your answer:</strong> ";
        yourP.appendChild(document.createTextNode(q.options[rec.choice]));
        body.appendChild(yourP);

        if (!rec.correct) {
          var rightP = document.createElement("p");
          rightP.className = "pt-quiz-rev-row is-correct";
          rightP.innerHTML = "<strong>Correct answer:</strong> ";
          rightP.appendChild(document.createTextNode(q.options[q.answer]));
          body.appendChild(rightP);
        }

        var expP = document.createElement("p");
        expP.className = "pt-quiz-rev-exp";
        expP.innerHTML = q.explain;
        body.appendChild(expP);

        var inspectBtn = document.createElement("button");
        inspectBtn.type = "button";
        inspectBtn.className = "pt-btn";
        inspectBtn.textContent = "Inspect on diagram";
        inspectBtn.addEventListener("click", function () {
          pos = i;
          view = "question";
          render();
          box.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
        body.appendChild(inspectBtn);

        det.appendChild(body);
        list.appendChild(det);
      });

      if (shownCount === 0) {
        var empty = document.createElement("p");
        empty.className = "pt-quiz-stem";
        empty.textContent = "No missed questions in this round.";
        list.appendChild(empty);
      }

      box.appendChild(list);
    }

    function render() {
      if (view === "summary") renderSummary();
      else renderQuestion();
    }

    // Keyboard shortcuts: active while the open quiz is on screen, wherever focus is,
    // except inside text fields, selects or sliders, on the Revise tabs, or while Quick Search is open.
    function quizOnScreen() {
      if (!open || box.hidden) return false;
      var r = box.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      return r.height > 0 && r.bottom > 0 && r.top < vh;
    }

    function searchModalOpen() {
      var m = document.getElementById("appSearchModal");
      return !!(m && !m.hidden);
    }

    function isEditableTarget(el) {
      if (!el || el === document.body || el === document.documentElement) return false;
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "textarea" || tag === "select") return true;
      if (tag === "input") return true; // text fields, ranges and other sliders
      if (el.isContentEditable) return true;
      var role = el.getAttribute && el.getAttribute("role");
      return role === "slider" || role === "textbox" || role === "searchbox" || role === "combobox" || role === "spinbutton";
    }

    function goPrev() {
      if (view === "summary") {
        view = "question";
        pos = activeIndices.length - 1;
        render();
        return true;
      }
      if (pos > 0) {
        pos -= 1;
        render();
        return true;
      }
      return false;
    }

    function goNext() {
      if (view !== "question") return false;
      if (pos + 1 < activeIndices.length) {
        pos += 1;
        render();
        return true;
      }
      if (answeredCount() === activeIndices.length) {
        view = "summary";
        render();
        return true;
      }
      return false;
    }

    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!quizOnScreen() || searchModalOpen()) return;
      var t = e.target;
      if (isEditableTarget(t)) return;
      if (t && t.closest && t.closest(".revise-tabs")) return;

      if (e.key === "ArrowLeft") {
        if (goPrev()) e.preventDefault();
        return;
      }
      if (e.key === "ArrowRight") {
        if (goNext()) e.preventDefault();
        return;
      }
      if (view !== "question") return;

      if (e.key === "Enter") {
        // Let a focused button, link or disclosure keep its own Enter action.
        var tag = t && t.tagName ? t.tagName.toLowerCase() : "";
        if (tag === "button" || tag === "a" || tag === "summary" || (t && t.closest && t.closest("[role=\"button\"]"))) return;
        var cur = answers[activeIndices[pos]];
        if (cur && goNext()) e.preventDefault();
        return;
      }

      var oi = -1;
      if (/^[1-9]$/.test(e.key)) oi = parseInt(e.key, 10) - 1;
      else if (/^[a-dA-D]$/.test(e.key)) oi = e.key.toLowerCase().charCodeAt(0) - 97;
      if (oi < 0) return;
      var origIdx = activeIndices[pos];
      if (answers[origIdx]) return; // answered questions stay locked (S-218)
      var btn = box.querySelector('.pt-quiz-opt[data-opt-index="' + oi + '"]');
      if (btn && !btn.disabled) {
        e.preventDefault();
        btn.click();
      }
    });

    toggleBtn.addEventListener("click", function () {
      open = !open;
      updateBanner();
      if (open) {
        // Reopening keeps the exact state and answers so an answered question cannot be scored twice (S-218).
        render();
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    updateBanner();
  }

  window.PhysioTool = {
    initReviseTabs: initReviseTabs,
    initQuiz: initQuiz
  };
})();
