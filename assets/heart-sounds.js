/* Heart Sounds: University of Michigan library player and quiz. */
(function () {
  "use strict";

  var BASE = "assets/audio/heart-sounds/";

  var GROUPS = [
    { id: "normal", title: "Normal and splits", mark: "splits" },
    { id: "extra", title: "Extra sounds", mark: "extra" },
    { id: "systolic", title: "Systolic murmurs", mark: "sys" },
    { id: "diastolic", title: "Diastolic murmurs", mark: "dias" }
  ];

  /* Titles, where and timing come from the Michigan library titles, section
     headings and the text printed on the official phonocardiograms.
     Causes are quoted only when they appear on those diagrams.
     Two pulmonic PNG filenames in the zip do not match the printed title;
     those two are paired by the printed title. */
  var CLIPS = [
    { id: "01", group: "normal", file: "01_apex_normal_s1_s2_supine_bell.mp3",
      title: "Normal S1 and S2, apex",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "S1 then S2, with no added sound.",
      image: "single_s1_s2_normal.png", imageTitle: "Single S1 S2",
      label: "Normal" ,
      lesions: ["normal"],
      primary: 1 },
    { id: "14", group: "normal", file: "14_aortic_normal_s1_s2_sitting_bell.mp3",
      title: "Normal S1 and S2, aortic area",
      where: "Aortic area, patient sitting, bell of the stethoscope.",
      timing: "S1 then S2, with no added sound. S2 is the louder sound at this area.",
      image: "aortic-normal_s1_s2.png", imageTitle: "Normal S1 S2",
      label: "Supine Normal" ,
      lesions: ["normal"] },
    { id: "02", group: "normal", file: "02_apex_split_s1_supine_bell.mp3",
      title: "Split S1, apex",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "S1 is split into two close sounds, then S2.",
      image: "split_s1_normal.png", imageTitle: "Split S1",
      label: "Normal" },
    { id: "18", group: "normal", file: "18_pulm_single_s2_supine_diaph.mp3",
      title: "Single S2, pulmonic area",
      where: "Pulmonic area, patient supine, diaphragm of the stethoscope.",
      timing: "S1 then a single S2, not split.",
      image: "pulmonic-single_s2.png", imageTitle: "Single S2",
      label: "Normal in Elderly" },
    { id: "19", group: "normal", file: "19_pulm_spilt_s2_persistent_supine_diaph.mp3",
      title: "Persistent split S2, pulmonic area",
      where: "Pulmonic area, patient supine, diaphragm of the stethoscope.",
      timing: "S2 stays split into two sounds (the split is persistent).",
      image: "pulmonic-ejection_systolic_murmur_with_transient_splitting_s2.png",
      imageTitle: "Split S2 Persistent",
      label: "Complete Right Bundle Branch Block (On ECG)",
      imageNameNote: 1 },
    { id: "20", group: "normal", file: "20_pulm_spilt_s2_transient_supine_diaph.mp3",
      title: "Transient split S2, pulmonic area",
      where: "Pulmonic area, patient supine, diaphragm of the stethoscope.",
      timing: "S2 splits and comes back together (a transient split).",
      diagram: "split-transient" },
    { id: "05", group: "extra", file: "05_apex_s3_lld_bell.mp3",
      title: "S3 gallop",
      where: "Apex, patient in the left lateral decubitus position, bell of the stethoscope.",
      timing: "S3 comes just after S2, in early diastole.",
      image: "s3_gallop.png", imageTitle: "S3 Gallop",
      label: "Both Normal and Cardiomyopathy" },
    { id: "03", group: "extra", file: "03_apex_s4_lld_bell.mp3",
      title: "S4 gallop",
      where: "Apex, patient in the left lateral decubitus position, bell of the stethoscope.",
      timing: "S4 comes just before S1, in late diastole.",
      image: "s4_gallop.png", imageTitle: "S4 Gallop",
      label: "Left Ventricular Hypertrophy" },
    { id: "04", group: "extra", file: "04_apex_mid_sys_click_supine_bell.mp3",
      title: "Mid-systolic click",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "A click in mid-systole, between S1 and S2.",
      image: "mid-systolic-click_mitral_valve_prolapse.png", imageTitle: "Mid-Systolic Click",
      label: "Mitral Valve Prolapse" },
    { id: "06", group: "systolic", file: "06_apex_early_sys_mur_supine_bell.mp3",
      title: "Early systolic murmur, apex",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "A murmur in early systole, just after S1, fading before S2.",
      image: "early-systolic-murmur.png", imageTitle: "Early Systolic Murmur",
      label: "Acute Mitral Regurgitation" ,
      lesions: ["mr"] },
    { id: "07", group: "systolic", file: "07_apex_mid_sys_mur_supine_bell.mp3",
      title: "Mid-systolic murmur, apex",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "A murmur in mid-systole, between S1 and S2.",
      image: "mid-systolic-murmur.png", imageTitle: "Mid-Systolic Murmur",
      label: "Mitral Regurgitation due to CAD (Coronary Artery Disease)" ,
      lesions: ["mr"] },
    { id: "08", group: "systolic", file: "08_apex_late_sys_mur_supine_bell.mp3",
      title: "Late systolic murmur, apex",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "A murmur in late systole, ending at S2.",
      image: "late-systolic-murmur.png", imageTitle: "Late Systolic Murmur",
      label: "Mitral Regurgitation due to MVP (Mitral Valve Prolapse)" ,
      lesions: ["mr"] },
    { id: "09", group: "systolic", file: "09_apex_holo_sys_mur_supine_bell.mp3",
      title: "Holosystolic murmur, apex",
      where: "Apex, patient supine, bell of the stethoscope.",
      timing: "A murmur from S1 all the way to S2 (holosystolic).",
      image: "holosystolic-murmur.png", imageTitle: "Holosystolic Murmur",
      label: "Classic Mitral Regurgitation -or- Ventricular Septal Defect when heard along the left sternal border" ,
      lesions: ["mr"],
      primary: 1 },
    { id: "10", group: "systolic", file: "10_apex_sys_click__late_sys_mur_lld_bell.mp3",
      title: "Systolic click with late systolic murmur",
      where: "Apex, patient in the left lateral decubitus position, bell of the stethoscope.",
      timing: "A click after S1, then a murmur in late systole up to S2.",
      image: "systolic_click_with_late_systolic_murmur.png",
      imageTitle: "Systolic Click with Late Systolic Murmur",
      label: "Mitral Valve Prolapse with Mitral Regurgitation" ,
      lesions: ["mr"] },
    { id: "11", group: "systolic", file: "11_apex_s4__mid_sys_mur_lld_bell.mp3",
      title: "S4 and mid-systolic murmur",
      where: "Apex, patient in the left lateral decubitus position, bell of the stethoscope.",
      timing: "S4 just before S1, then a murmur in mid-systole.",
      image: "s4_and_mid-systolic_murmur.png", imageTitle: "S4 and Mid-Systolic Murmur",
      label: "Ischemic Cardiomyopathy with Mitral Regurgitation" ,
      lesions: ["mr"] },
    { id: "12", group: "systolic", file: "12_apex_s3__holo_sys_mur_lld_bell.mp3",
      title: "S3 and holosystolic murmur",
      where: "Apex, patient in the left lateral decubitus position, bell of the stethoscope.",
      timing: "A murmur from S1 to S2, then S3 just after S2.",
      image: "s3_and_holosystolic_murmur.png", imageTitle: "S3 and Holosystolic Murmur",
      label: "Dilated Cardiomyopathy with Mitral Regurgitation" ,
      lesions: ["mr"] },
    { id: "15", group: "systolic", file: "15_aortic_sys_mur__absent_s2_sitting_bell.mp3",
      title: "Systolic murmur with absent S2, aortic area",
      where: "Aortic area, patient sitting, bell of the stethoscope.",
      timing: "A systolic murmur after S1. S2 is absent.",
      image: "aortic-systolic_murmur_with_absent_s2.png",
      imageTitle: "Systolic Murmur with Absent S2",
      label: "Severe Aortic Stenosis" ,
      lesions: ["as"],
      primary: 1 },
    { id: "21", group: "systolic", file: "21_pulm_eject_sys_mur__trans_split_s2_supine_diaph.mp3",
      title: "Ejection systolic murmur with transient split S2, pulmonic area",
      where: "Pulmonic area, patient supine, diaphragm of the stethoscope.",
      timing: "A murmur in systole after S1, then a transient split S2.",
      diagram: "esm-split-transient" },
    { id: "22", group: "systolic", file: "22_pulm_split_s2__eject_sys_mur_supine_diaph.mp3",
      title: "Ejection systolic murmur with persistent split S2, pulmonic area",
      where: "Pulmonic area, patient supine, diaphragm of the stethoscope.",
      timing: "A murmur in systole after S1, then a persistent split S2.",
      image: "pulmonic-split_s2_transient.png",
      imageTitle: "Ejection Systolic Murmur with Persistent Split S2 and Ejection, Systolic Murmur",
      label: "Arterial Septal Defect",
      imageNameNote: 1 },
    { id: "23", group: "systolic", file: "23_pulm_eject_sys_mur__single_s2__eject_click_supine_diaph.mp3",
      title: "Ejection systolic murmur with single S2 and ejection click, pulmonic area",
      where: "Pulmonic area, patient supine, diaphragm of the stethoscope.",
      timing: "A click after S1, a systolic murmur, then a single S2.",
      image: "pulmonic-ejection_systolic_murmur_single_s2_ejection_click.png",
      imageTitle: "Ejection Systolic Murmur with Single S2 and Ejection Click",
      label: "Pulmonary Valve Stenosis" ,
      lesions: ["ps"],
      primary: 1 },
    { id: "13", group: "diastolic", file: "13_apex_os__dias_mur_lld_bell.mp3",
      title: "Mitral opening snap and diastolic murmur",
      where: "Apex, patient in the left lateral decubitus position, bell of the stethoscope.",
      timing: "After S2, an opening snap (the library diagram also marks this as a click), then a murmur in diastole up to the next S1.",
      image: "mitral_opening_snap_and_diastolic_murmur.png",
      imageTitle: "Mitral Opening Snap and Diastolic Murmur",
      label: "Mitral Stenosis" ,
      lesions: ["ms"],
      primary: 1 },
    { id: "16", group: "diastolic", file: "16_aortic_early_dias_mur_sitting_bell.mp3",
      title: "Early diastolic murmur, aortic area",
      where: "Aortic area, patient sitting, bell of the stethoscope.",
      timing: "A murmur in early diastole, just after S2, fading away.",
      image: "aortic-early_diastolic_murmur.png", imageTitle: "Early Diastolic Murmur",
      label: "Aortic Regurgitation" ,
      lesions: ["ar"],
      primary: 1 },
    { id: "17", group: "diastolic", file: "17_aortic_sys__dias_mur_sitting_bell.mp3",
      title: "Systolic and diastolic murmurs, aortic area",
      where: "Aortic area, patient sitting, bell of the stethoscope.",
      timing: "A murmur in systole after S1, then a murmur in diastole after S2.",
      image: "aortic-systolic_and_diastolic_murmurs.png",
      imageTitle: "Systolic and Diastolic Murmurs",
      label: "Combined Aortic Stenosis and Regurgitation" ,
      lesions: ["as", "ar"] }
  ];

  var MARK = {
    splits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 18V8M9 18V10M15 18V8M19 18V10"/></svg>',
    extra: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18V10M12 18V6M18 18V12"/><circle cx="12" cy="4" r="1.2" fill="currentColor" stroke="none"/></svg>',
    sys: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 18V8h4v10M10 18V11h8v7"/><path d="M10 11l4-5 4 5"/></svg>',
    dias: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 18V8h5v10M14 18V12l5-6v12"/></svg>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function timingSvg(kind) {
    var hatch = '<pattern id="hsHatch-' + kind + '" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 6L6 0" stroke="currentColor" stroke-width="1.4"/></pattern>';
    if (kind === "split-transient") {
      return '<svg class="hs-diagram" viewBox="0 0 360 140" role="img" aria-label="Timing diagram: S1, then a split S2 that comes and goes.">' +
        "<defs>" + hatch + "</defs>" +
        '<text x="8" y="18" font-size="13" font-weight="700" fill="currentColor">Transient split S2</text>' +
        '<rect x="16" y="36" width="328" height="70" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="36" y="52" width="14" height="38" fill="currentColor"/>' +
        '<text x="43" y="118" font-size="12" text-anchor="middle" fill="currentColor">S1</text>' +
        '<rect x="210" y="58" width="10" height="32" fill="currentColor"/>' +
        '<rect x="224" y="66" width="10" height="24" fill="currentColor"/>' +
        '<text x="222" y="118" font-size="12" text-anchor="middle" fill="currentColor">Split S2</text>' +
        '<text x="16" y="136" font-size="11" fill="currentColor">The split comes and goes with breathing. There is no murmur on this clip.</text>' +
        "</svg>";
    }
    if (kind === "esm-split-transient") {
      return '<svg class="hs-diagram" viewBox="0 0 360 150" role="img" aria-label="Timing diagram: S1, a hatched systolic murmur, then a transient split S2.">' +
        "<defs>" + hatch + "</defs>" +
        '<text x="8" y="18" font-size="13" font-weight="700" fill="currentColor">Ejection systolic murmur, transient split S2</text>' +
        '<rect x="16" y="36" width="328" height="70" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="32" y="58" width="12" height="32" fill="currentColor"/>' +
        '<text x="38" y="122" font-size="12" text-anchor="middle" fill="currentColor">S1</text>' +
        '<polygon points="52,90 130,48 208,90" fill="url(#hsHatch-' + kind + ')" stroke="currentColor" stroke-width="1.4"/>' +
        '<text x="130" y="106" font-size="11" text-anchor="middle" fill="currentColor">Murmur</text>' +
        '<rect x="230" y="58" width="10" height="32" fill="currentColor"/>' +
        '<rect x="244" y="66" width="10" height="24" fill="currentColor"/>' +
        '<text x="242" y="122" font-size="12" text-anchor="middle" fill="currentColor">Split S2</text>' +
        '<text x="16" y="142" font-size="11" fill="currentColor">The murmur is the hatched triangle, labelled, not colour alone. The S2 split is transient.</text>' +
        "</svg>";
    }
    return "";
  }

  function figureFor(clip) {
    if (clip.image) {
      var alt = clip.imageTitle + (clip.label ? " (" + clip.label + ")" : "");
      var cap = "Library phonocardiogram: " + clip.imageTitle + ".";
      if (clip.imageNameNote) cap += " The zip filename for this diagram does not match the printed title; it is shown here because the printed title matches this clip.";
      return '<figure class="hs-figure"><img src="' + BASE + encodeURI(clip.image) + '" alt="' + esc(alt) + '" width="340" height="180"><figcaption class="hs-caption">' + esc(cap) + "</figcaption></figure>";
    }
    return '<figure class="hs-figure">' + timingSvg(clip.diagram) +
      '<figcaption class="hs-caption">Timing diagram added on this page, not from the library. Solid bars are heart sounds; the murmur is a hatched, labelled shape.</figcaption></figure>';
  }

  function cardHtml(clip) {
    var label = clip.label
      ? '<p class="hs-label"><strong>Library label:</strong> ' + esc(clip.label) + "</p>"
      : "";
    return '<article class="hs-card" id="hs-card-' + clip.id + '" data-clip="' + clip.id + '">' +
      '<h3 class="hs-card-title">' + esc(clip.title) + "</h3>" +
      '<p class="hs-meta"><strong>Where:</strong> ' + esc(clip.where) + "</p>" +
      '<p class="hs-meta"><strong>Timing:</strong> ' + esc(clip.timing) + "</p>" +
      label +
      figureFor(clip) +
      '<div class="hs-controls">' +
        '<button type="button" class="ds-btn ds-btn--primary hs-play" data-clip="' + clip.id + '" aria-pressed="false">Play</button>' +
        '<button type="button" class="ds-btn hs-loop" data-clip="' + clip.id + '" aria-pressed="false">Loop</button>' +
      "</div></article>";
  }

  function groupMark(id) { return MARK[id] || ""; }

  var audio = new Audio();
  audio.preload = "none";
  var current = null;
  var looping = {};
  var viewerLoop = false;
  var viewerLoopRaf = null;
  var quiz = { on: false, clip: null, answered: false, score: 0, total: 0 };

  var SOUND_ICON = {
    play: '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><path d="M16 9.5a4 4 0 0 1 0 5"></path><path d="M18.5 7a7 7 0 0 1 0 10"></path>',
    stop: '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><rect x="16" y="8" width="6" height="8" rx="1" fill="currentColor" stroke="none"></rect>',
    none: '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><path d="M16 9l6 6M22 9l-6 6"></path>'
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function clipById(id) {
    for (var i = 0; i < CLIPS.length; i++) if (CLIPS[i].id === id) return CLIPS[i];
    return null;
  }

  function quizLocked() { return quiz.on && !quiz.answered; }

  function quizRoot() {
    return document.getElementById("hsListen") || document.body;
  }

  function setQuizPlayer(on) {
    var btn = document.getElementById("hsQuizPlay");
    if (!btn) return;
    if (on) {
      btn.textContent = "Pause";
      btn.setAttribute("aria-pressed", "true");
    } else {
      btn.textContent = "Play clip";
      btn.setAttribute("aria-pressed", "false");
    }
  }

  function setPlaying(id, on) {
    if (quizLocked()) {
      document.querySelectorAll(".hs-card").forEach(function (el) {
        el.classList.remove("is-playing");
        var btn = el.querySelector(".hs-play");
        if (btn) {
          btn.textContent = "Play";
          btn.setAttribute("aria-pressed", "false");
        }
      });
      setQuizPlayer(!!(on && current === id));
      syncTopPlayer();
      return;
    }
    document.querySelectorAll(".hs-card").forEach(function (el) {
      var match = el.getAttribute("data-clip") === id;
      el.classList.toggle("is-playing", !!(on && match));
      var btn = el.querySelector(".hs-play");
      if (!btn) return;
      if (on && match) { btn.textContent = "Pause"; btn.setAttribute("aria-pressed", "true"); }
      else { btn.textContent = "Play"; btn.setAttribute("aria-pressed", "false"); }
    });
    if (quiz.on && quiz.clip && quiz.clip.id === id) setQuizPlayer(!!on);
    else if (!quiz.on) setQuizPlayer(false);
    syncTopPlayer();
  }

  function syncButtons() {
    var playing = !!(current && audio && !audio.paused);
    setPlaying(current, playing);
    syncTopPlayer();
    document.querySelectorAll(".hs-loop").forEach(function (btn) {
      var id = btn.getAttribute("data-clip");
      var on = !!looping[id];
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Loop on" : "Loop";
    });
    var qLoop = document.getElementById("hsQuizLoop");
    if (qLoop && quiz.clip) {
      var qOn = !!looping[quiz.clip.id];
      qLoop.setAttribute("aria-pressed", qOn ? "true" : "false");
      qLoop.textContent = qOn ? "Loop on" : "Loop";
    }
  }

  function currentTime() {
    try { return audio.currentTime || 0; } catch (e) { return 0; }
  }

  function syncMap(id) {
    var maps = window.HeartSoundSync && window.HeartSoundSync.clips;
    return (maps && id && maps[id]) || null;
  }

  function stopViewerLoop() {
    viewerLoop = false;
    if (viewerLoopRaf) { cancelAnimationFrame(viewerLoopRaf); viewerLoopRaf = null; }
  }

  function tickViewerLoop() {
    viewerLoopRaf = requestAnimationFrame(tickViewerLoop);
    if (!viewerLoop || audio.paused) return;
    var map = syncMap(current);
    if (!map) return;
    var t = currentTime();
    if (t >= map.loopEnd) {
      try { audio.currentTime = map.loopStart + (t - map.loopEnd); } catch (e) {}
    }
  }

  function startViewerLoop() {
    if (viewerLoopRaf) cancelAnimationFrame(viewerLoopRaf);
    viewerLoopRaf = requestAnimationFrame(tickViewerLoop);
  }

  function stop() {
    stopViewerLoop();
    audio.loop = false;
    audio.pause();
    try { audio.currentTime = 0; } catch (e) {}
    current = null;
    setPlaying("", false);
  }

  function play(id, fromQuiz, opts) {
    var clip = clipById(id);
    if (!clip) return;
    if (quizLocked() && !fromQuiz) return;
    if (opts && opts.viewerLoop) viewerLoop = true;
    else if (current !== id) stopViewerLoop();
    if (current === id && !audio.paused) { audio.pause(); setPlaying(id, false); return; }
    var map = (opts && opts.viewerLoop) ? syncMap(id) : null;
    audio.loop = map ? false : (!!looping[id] || !!viewerLoop);
    if (current !== id) {
      audio.src = BASE + encodeURI(clip.file);
      current = id;
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
    setPlaying(id, true);
    if (map) startViewerLoop();
  }

  audio.addEventListener("ended", function () {
    var map = viewerLoop ? syncMap(current) : null;
    if (map) {
      try { audio.currentTime = map.loopStart; } catch (e) {}
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
      return;
    }
    if (!audio.loop) setPlaying(current, false);
  });
  audio.addEventListener("pause", function () {
    if (audio.ended) return;
    setPlaying(current, false);
  });
  audio.addEventListener("play", function () {
    setPlaying(current, true);
  });

  function remainingClips() {
    return CLIPS.filter(function (c) { return !c.lesions || !c.lesions.length; });
  }

  function clipsForLesion(id) {
    var list = CLIPS.filter(function (c) { return c.lesions && c.lesions.indexOf(id) !== -1; });
    list.sort(function (a, b) {
      var ap = a.primary ? 0 : 1;
      var bp = b.primary ? 0 : 1;
      return ap - bp;
    });
    return list;
  }

  function primaryClipForLesion(id) {
    var list = clipsForLesion(id);
    return list.length ? list[0] : null;
  }

  function isPlaying() { return !!(current && audio && !audio.paused); }
  function currentId() { return current; }

  function syncTopPlayer() {
    var btn = document.getElementById("mmSoundBtn");
    if (!btn) return;
    var icon = btn.querySelector(".mm-sound-icon");
    var label = btn.querySelector(".mm-sound-label");
    var note = document.getElementById("mmSoundNote");
    var bar = document.getElementById("mmSoundBar");
    var hidden = btn.getAttribute("data-hidden") === "true";
    if (bar) bar.hidden = hidden;
    if (hidden) return;
    var lesion = btn.getAttribute("data-lesion") || "";
    var clip = primaryClipForLesion(lesion);
    var blocked = quiz.on;
    if (!clip || blocked) {
      btn.disabled = true;
      btn.setAttribute("aria-disabled", "true");
      btn.setAttribute("aria-pressed", "false");
      btn.removeAttribute("data-clip");
      if (label) label.textContent = blocked ? "Recording paused in the quiz" : "No recording available";
      btn.setAttribute("aria-label", blocked ? "Recording paused in the quiz" : "No recording available");
      if (icon) icon.innerHTML = SOUND_ICON.none;
      if (note) {
        note.textContent = blocked
          ? "Stop the quiz to play the recording for the murmur selected above."
          : "No recording available for this murmur.";
      }
      return;
    }
    btn.disabled = false;
    btn.removeAttribute("aria-disabled");
    btn.setAttribute("data-clip", clip.id);
    var on = isPlaying() && current === clip.id;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    if (label) label.textContent = on ? "Stop" : "Play sound";
    btn.setAttribute("aria-label", on ? "Stop sound" : "Play sound: " + clip.title);
    if (icon) icon.innerHTML = on ? SOUND_ICON.stop : SOUND_ICON.play;
    if (note) {
      note.textContent = on
        ? "Playing " + clip.title + ". The drawing follows this recording, and loops with it."
        : "A University of Michigan library recording. The drawing follows the recording while it plays, then returns to 72 beats per minute.";
    }
  }

  function compactHtml(clip) {
    var label = clip.label
      ? '<p class="hs-label"><strong>Library label:</strong> ' + esc(clip.label) + "</p>"
      : "";
    return '<article class="hs-card hs-card--mini" id="hs-card-' + clip.id + '" data-clip="' + clip.id + '">' +
      '<h4 class="hs-card-title">' + esc(clip.title) + "</h4>" +
      '<p class="hs-meta"><strong>Where:</strong> ' + esc(clip.where) + "</p>" +
      '<p class="hs-meta"><strong>Timing:</strong> ' + esc(clip.timing) + "</p>" +
      label +
      figureFor(clip) +
      '<div class="hs-controls">' +
        '<button type="button" class="ds-btn ds-btn--primary hs-play" data-clip="' + clip.id + '" aria-pressed="false">Play</button>' +
        '<button type="button" class="ds-btn hs-loop" data-clip="' + clip.id + '" aria-pressed="false">Loop</button>' +
      "</div></article>";
  }

  function renderLesionClips(id) {
    var clips = clipsForLesion(id);
    if (!clips.length) return "";
    var first = clips[0];
    var rest = clips.slice(1);
    var h = '<div class="mm-lib">' +
      "<h3 class=\"mm-lib-title\">Library recording" + (clips.length > 1 ? "s" : "") + "</h3>" +
      '<p class="mm-lib-note">From the University of Michigan Heart Sound and Murmur Library. The library label is shown as printed.</p>' +
      compactHtml(first);
    if (rest.length) {
      h += '<details class="mm-lib-more"><summary>More library examples (' + rest.length + ")</summary>" +
        rest.map(compactHtml).join("") + "</details>";
    }
    return h + "</div>";
  }

  function renderLibrary() {
    var host = document.getElementById("hsLibrary");
    if (!host) return;
    var remainingOnly = host.getAttribute("data-filter") === "remaining";
    host.innerHTML = GROUPS.map(function (g) {
      var items = CLIPS.filter(function (c) {
        if (c.group !== g.id) return false;
        if (remainingOnly) return !c.lesions || !c.lesions.length;
        return true;
      });
      if (!items.length) return "";
      return '<section class="hs-group" aria-labelledby="hs-g-' + g.id + '">' +
        '<h3 class="hs-group-title" id="hs-g-' + g.id + '"><span class="hs-group-mark">' + groupMark(g.mark) + "</span>" + esc(g.title) + "</h3>" +
        '<div class="hs-grid">' + items.map(cardHtml).join("") + "</div></section>";
    }).join("");
  }

  function pickOptions(correct) {
    var others = CLIPS.filter(function (c) { return c.id !== correct.id; });
    var opts = [correct];
    var i, n, t;
    for (i = others.length - 1; i > 0; i--) {
      n = Math.floor(Math.random() * (i + 1));
      t = others[i]; others[i] = others[n]; others[n] = t;
    }
    opts = opts.concat(others.slice(0, 3));
    for (i = opts.length - 1; i > 0; i--) {
      n = Math.floor(Math.random() * (i + 1));
      t = opts[i]; opts[i] = opts[n]; opts[n] = t;
    }
    return opts;
  }

  function showQuizClip(clip) {
    quiz.clip = clip;
    quiz.answered = false;
    var root = quizRoot();
    root.classList.add("hs-is-quizing");
    root.classList.remove("hs-quiz-answered");
    document.body.classList.add("hs-is-quizing");
    document.body.classList.remove("hs-quiz-answered");
    document.querySelectorAll(".hs-card").forEach(function (el) {
      el.classList.remove("is-quiz-target", "is-playing");
    });
    var box = document.getElementById("hsQuiz");
    box.hidden = false;
    var reveal = document.getElementById("hsQuizReveal");
    if (reveal) {
      reveal.hidden = true;
      reveal.innerHTML = "";
    }
    $("#hsQuizScore").textContent = "Score " + quiz.score + " of " + quiz.total;
    $("#hsQuizFeedback").textContent = "";
    var opts = pickOptions(clip);
    var mount = $("#hsQuizOpts");
    mount.innerHTML = "";
    opts.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ds-btn hs-quiz-opt";
      b.setAttribute("data-answer", c.id);
      b.textContent = c.title;
      mount.appendChild(b);
    });
    $("#hsQuizNext").hidden = true;
    syncButtons();
    play(clip.id, true);
    if (box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function startQuiz() {
    stop();
    quiz.on = true;
    quiz.score = 0;
    quiz.total = 0;
    document.getElementById("hsQuizStart").setAttribute("aria-pressed", "true");
    document.getElementById("hsQuizStart").textContent = "Stop quiz";
    var first = CLIPS[Math.floor(Math.random() * CLIPS.length)];
    showQuizClip(first);
  }

  function stopQuiz() {
    quiz.on = false;
    quiz.clip = null;
    quiz.answered = false;
    var root = quizRoot();
    root.classList.remove("hs-is-quizing", "hs-quiz-answered");
    document.body.classList.remove("hs-is-quizing", "hs-quiz-answered");
    document.querySelectorAll(".hs-card").forEach(function (el) { el.classList.remove("is-quiz-target"); });
    document.getElementById("hsQuiz").hidden = true;
    document.getElementById("hsQuizStart").setAttribute("aria-pressed", "false");
    document.getElementById("hsQuizStart").textContent = "Quiz me";
    var reveal = document.getElementById("hsQuizReveal");
    if (reveal) { reveal.hidden = true; reveal.innerHTML = ""; }
    stop();
  }

  function answerQuiz(id) {
    if (!quiz.on || quiz.answered || !quiz.clip) return;
    quiz.answered = true;
    quiz.total += 1;
    var ok = id === quiz.clip.id;
    if (ok) quiz.score += 1;
    $("#hsQuizScore").textContent = "Score " + quiz.score + " of " + quiz.total;
    $("#hsQuizFeedback").textContent = ok
      ? "Yes, that is " + quiz.clip.title + "."
      : "That was " + quiz.clip.title + ".";
    document.querySelectorAll(".hs-quiz-opt").forEach(function (b) {
      var aid = b.getAttribute("data-answer");
      if (aid === quiz.clip.id) b.classList.add("is-correct");
      else if (aid === id && !ok) b.classList.add("is-wrong");
      b.disabled = true;
    });
    $("#hsQuizNext").hidden = false;
    var root = quizRoot();
    root.classList.add("hs-quiz-answered");
    document.body.classList.add("hs-quiz-answered");
    var reveal = document.getElementById("hsQuizReveal");
    if (reveal) {
      reveal.innerHTML = '<p class="hs-card-title">' + esc(quiz.clip.title) + "</p>" + figureFor(quiz.clip);
      reveal.hidden = false;
    }
    var card = document.getElementById("hs-card-" + quiz.clip.id);
    if (card) card.classList.add("is-quiz-target");
    syncButtons();
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener("click", function (e) {
      if (e.target.closest("#hsQuizPlay")) {
        if (quiz.on && quiz.clip) play(quiz.clip.id, true);
        return;
      }
      if (e.target.closest("#hsQuizLoop")) {
        if (!quiz.on || !quiz.clip) return;
        var qid = quiz.clip.id;
        looping[qid] = !looping[qid];
        if (current === qid) audio.loop = looping[qid];
        syncButtons();
        return;
      }
      var playBtn = e.target.closest(".hs-play");
      var loopBtn = e.target.closest(".hs-loop");
      if (playBtn) {
        play(playBtn.getAttribute("data-clip"));
      } else if (loopBtn) {
        var id = loopBtn.getAttribute("data-clip");
        looping[id] = !looping[id];
        loopBtn.setAttribute("aria-pressed", looping[id] ? "true" : "false");
        loopBtn.textContent = looping[id] ? "Loop on" : "Loop";
        if (current === id) audio.loop = looping[id];
      }
    });
    var start = document.getElementById("hsQuizStart");
    if (start) start.addEventListener("click", function () {
      if (quiz.on) stopQuiz(); else startQuiz();
    });
    var opts = document.getElementById("hsQuizOpts");
    if (opts) opts.addEventListener("click", function (e) {
      var b = e.target.closest(".hs-quiz-opt");
      if (b) answerQuiz(b.getAttribute("data-answer"));
    });
    var next = document.getElementById("hsQuizNext");
    if (next) next.addEventListener("click", function () {
      if (!quiz.on) return;
      var nxt = CLIPS[Math.floor(Math.random() * CLIPS.length)];
      if (CLIPS.length > 1) {
        var guard = 0;
        while (quiz.clip && nxt.id === quiz.clip.id && guard < 8) {
          nxt = CLIPS[Math.floor(Math.random() * CLIPS.length)];
          guard += 1;
        }
      }
      showQuizClip(nxt);
    });
  }

  function init() {
    renderLibrary();
    bind();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.__heartSounds = {
    clips: CLIPS,
    groups: GROUPS,
    play: play,
    stop: stop,
    clipsForLesion: clipsForLesion,
    primaryClipForLesion: primaryClipForLesion,
    remainingClips: remainingClips,
    renderLesionClips: renderLesionClips,
    syncButtons: syncButtons,
    syncTopPlayer: syncTopPlayer,
    isPlaying: isPlaying,
    currentId: currentId,
    currentTime: currentTime,
    quiz: quiz
  };
})();
