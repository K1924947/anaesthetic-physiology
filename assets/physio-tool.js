/* Shared UI helpers for Physio Lab interactive tools:
   1. Revise this topic tablist (click + Left/Right/Home/End keyboard support).
   2. Test yourself! interactive quiz controller (Start/Close, running score,
      Correct / Not quite feedback with non-colour indicators, Next/Restart). */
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

  function initQuiz(opts) {
    var toggleBtn = document.getElementById(opts.toggleId || "predictToggle");
    var scoreEl = document.getElementById(opts.scoreId || "testBannerScore");
    var box = document.getElementById(opts.boxId || "quizBox");
    if (!toggleBtn || !box || !opts.questions || !opts.questions.length) return;

    var open = false;
    var idx = 0;
    var score = 0;
    var answered = false;

    function updateBanner() {
      toggleBtn.setAttribute("aria-checked", open ? "true" : "false");
      toggleBtn.setAttribute("aria-pressed", open ? "true" : "false");
      var lbl = toggleBtn.querySelector(".test-cta-label");
      if (lbl) lbl.textContent = open ? "Close" : "Start";
      if (scoreEl) {
        if (open || score > 0) {
          scoreEl.hidden = false;
          scoreEl.textContent = "Score: " + score + " / " + opts.questions.length;
        } else {
          scoreEl.hidden = true;
        }
      }
      box.hidden = !open;
    }

    function renderQuestion() {
      answered = false;
      var q = opts.questions[idx];
      if (typeof opts.onQuestion === "function") opts.onQuestion(q, idx);
      box.innerHTML = "";

      var top = document.createElement("div");
      top.className = "pt-quiz-top";
      var qNumSpan = document.createElement("span");
      qNumSpan.textContent = "Question " + (idx + 1) + " of " + opts.questions.length;
      var cardScoreEl = document.createElement("span");
      cardScoreEl.textContent = "Score: " + score + " / " + opts.questions.length;
      top.appendChild(qNumSpan);
      top.appendChild(cardScoreEl);
      box.appendChild(top);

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

      var fb = document.createElement("div");
      fb.className = "pt-quiz-fb";
      fb.setAttribute("aria-live", "polite");
      fb.hidden = true;

      var actions = document.createElement("div");
      actions.className = "pt-quiz-actions";
      actions.hidden = true;

      q.options.forEach(function (optText, oi) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pt-quiz-opt";
        btn.textContent = optText;
        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          var isRight = oi === q.answer;
          if (isRight) score += 1;
          cardScoreEl.textContent = "Score: " + score + " / " + opts.questions.length;
          updateBanner();
          var allBtns = optsWrap.querySelectorAll("button");
          allBtns.forEach(function (b, bi) {
            b.disabled = true;
            if (bi === q.answer) {
              b.classList.add("is-correct");
              b.textContent = "\u2713 " + q.options[bi];
            } else if (bi === oi && !isRight) {
              b.classList.add("is-wrong");
              b.textContent = "\u2715 " + q.options[bi];
            }
          });
          fb.hidden = false;
          fb.className = "pt-quiz-fb" + (isRight ? "" : " is-wrong");
          fb.innerHTML = "<strong>" + (isRight ? "\u2713 Correct. " : "\u2715 Not quite. ") + "</strong>" + q.explain;
          actions.hidden = false;
          actions.innerHTML = "";
          var nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "pt-btn is-active";
          if (idx + 1 < opts.questions.length) {
            nextBtn.textContent = "Next question";
            nextBtn.addEventListener("click", function () {
              idx += 1;
              renderQuestion();
            });
          } else {
            nextBtn.textContent = "Restart quiz";
            nextBtn.addEventListener("click", function () {
              idx = 0;
              score = 0;
              updateBanner();
              renderQuestion();
            });
          }
          actions.appendChild(nextBtn);
        });
        optsWrap.appendChild(btn);
      });

      box.appendChild(optsWrap);
      box.appendChild(fb);
      box.appendChild(actions);
    }

    toggleBtn.addEventListener("click", function () {
      open = !open;
      updateBanner();
      if (open) {
        // Reopening keeps the current question as it was, so an answered question cannot be scored twice (S-218).
        if (!box.childNodes.length) renderQuestion();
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
