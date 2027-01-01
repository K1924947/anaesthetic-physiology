/* Heart Sounds: University of Michigan library player. The test lives in murmurs.js. */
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
      note: "The library file name says sitting; its diagram says supine.",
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
      timing: "A murmur in systole after S1, then a softer murmur in diastole. The library diagram marks S2, but S2 is not clearly heard on this recording.",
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
      return '<svg class="hs-diagram" viewBox="0 0 280 218" role="img" aria-label="Timing diagram: S1, then a split S2 that comes and goes.">' +
        "<defs>" + hatch + "</defs>" +
        '<text x="10" y="22" font-size="18" font-weight="700" fill="currentColor">Transient split S2</text>' +
        '<rect x="10" y="36" width="260" height="66" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="28" y="52" width="12" height="38" fill="currentColor"/>' +
        '<text x="34" y="124" font-size="17" text-anchor="middle" fill="currentColor">S1</text>' +
        '<rect x="172" y="58" width="9" height="32" fill="currentColor"/>' +
        '<rect x="185" y="66" width="9" height="24" fill="currentColor"/>' +
        '<text x="183" y="124" font-size="17" text-anchor="middle" fill="currentColor">Split S2</text>' +
        '<text x="10" y="156" font-size="17" fill="currentColor">The split comes and goes</text>' +
        '<text x="10" y="180" font-size="17" fill="currentColor">with breathing. No murmur</text>' +
        '<text x="10" y="204" font-size="17" fill="currentColor">on this clip.</text>' +
        "</svg>";
    }
    if (kind === "esm-split-transient") {
      return '<svg class="hs-diagram" viewBox="0 0 280 276" role="img" aria-label="Timing diagram: S1, a hatched systolic murmur, then a transient split S2.">' +
        "<defs>" + hatch + "</defs>" +
        '<text x="10" y="22" font-size="18" font-weight="700" fill="currentColor">Ejection systolic murmur,</text>' +
        '<text x="10" y="46" font-size="18" font-weight="700" fill="currentColor">transient split S2</text>' +
        '<rect x="10" y="60" width="260" height="76" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="24" y="76" width="11" height="32" fill="currentColor"/>' +
        '<text x="30" y="158" font-size="17" text-anchor="middle" fill="currentColor">S1</text>' +
        '<polygon points="44,108 112,70 180,108" fill="url(#hsHatch-' + kind + ')" stroke="currentColor" stroke-width="1.4"/>' +
        '<text x="112" y="130" font-size="17" text-anchor="middle" fill="currentColor">Murmur</text>' +
        '<rect x="196" y="76" width="9" height="32" fill="currentColor"/>' +
        '<rect x="209" y="84" width="9" height="24" fill="currentColor"/>' +
        '<text x="207" y="158" font-size="17" text-anchor="middle" fill="currentColor">Split S2</text>' +
        '<text x="10" y="190" font-size="17" fill="currentColor">The murmur is the hatched</text>' +
        '<text x="10" y="214" font-size="17" fill="currentColor">triangle, labelled, not</text>' +
        '<text x="10" y="238" font-size="17" fill="currentColor">colour alone. The S2 split</text>' +
        '<text x="10" y="262" font-size="17" fill="currentColor">is transient.</text>' +
        "</svg>";
    }
    return "";
  }

  /* Lossless WebP copies of the library diagrams, with their own dimensions. */
  var FIGURE_SIZES = {
    "aortic-early_diastolic_murmur.png": [334, 156],
    "aortic-normal_s1_s2.png": [305, 165],
    "aortic-systolic_and_diastolic_murmurs.png": [317, 156],
    "aortic-systolic_murmur_with_absent_s2.png": [287, 152],
    "early-systolic-murmur.png": [278, 163],
    "holosystolic-murmur.png": [342, 220],
    "late-systolic-murmur.png": [339, 170],
    "mid-systolic-click_mitral_valve_prolapse.png": [266, 167],
    "mid-systolic-murmur.png": [335, 155],
    "mitral_opening_snap_and_diastolic_murmur.png": [315, 196],
    "pulmonic-ejection_systolic_murmur_single_s2_ejection_click.png": [340, 188],
    "pulmonic-ejection_systolic_murmur_with_transient_splitting_s2.png": [311, 156],
    "pulmonic-single_s2.png": [311, 153],
    "pulmonic-split_s2_transient.png": [294, 210],
    "s3_and_holosystolic_murmur.png": [309, 164],
    "s3_gallop.png": [309, 168],
    "s4_and_mid-systolic_murmur.png": [305, 167],
    "s4_gallop.png": [303, 161],
    "single_s1_s2_normal.png": [230, 166],
    "split_s1_normal.png": [234, 173],
    "systolic_click_with_late_systolic_murmur.png": [331, 186]
  };
  function figureFor(clip) {
    if (clip.image) {
      var size = FIGURE_SIZES[clip.image];
      var figure = size ? { src: clip.image.replace(/\.png$/, ".webp"), w: size[0], h: size[1] } : { src: clip.image, w: 340, h: 180 };
      var alt = clip.imageTitle + (clip.label ? " (" + clip.label + ")" : "");
      var cap = "Library phonocardiogram: " + clip.imageTitle + ".";
      if (clip.imageNameNote) cap += " The zip filename for this diagram does not match the printed title; it is shown here because the printed title matches this clip.";
      return '<figure class="hs-figure"><img src="' + BASE + encodeURI(figure.src) + '" alt="' + esc(alt) + '" width="' + figure.w + '" height="' + figure.h + '" loading="lazy" decoding="async"><figcaption class="hs-caption">' + esc(cap) + "</figcaption></figure>";
    }
    return '<figure class="hs-figure">' + timingSvg(clip.diagram) +
      '<figcaption class="hs-caption">Timing diagram added on this page, not from the library. Solid bars are heart sounds; the murmur is a hatched, labelled shape.</figcaption></figure>';
  }

  function cardHtml(clip) {
    var label = clip.label
      ? '<p class="hs-label"><strong>Library label:</strong> ' + esc(clip.label) + "</p>"
      : "";
    var note = clip.note ? '<p class="hs-meta hs-note">' + esc(clip.note) + "</p>" : "";
    return '<article class="hs-card" id="hs-card-' + clip.id + '" data-clip="' + clip.id + '">' +
      '<h3 class="hs-card-title">' + esc(clip.title) + "</h3>" +
      '<p class="hs-meta"><strong>Where:</strong> ' + esc(clip.where) + "</p>" +
      '<p class="hs-meta"><strong>Timing:</strong> ' + esc(clip.timing) + "</p>" +
      label +
      note +
      figureFor(clip) +
      '<div class="hs-controls">' +
        '<button type="button" class="ds-btn ds-btn--primary hs-play" data-clip="' + clip.id + '" aria-pressed="false">Play</button>' +
        '<button type="button" class="ds-btn hs-loop" data-clip="' + clip.id + '" aria-pressed="false">Loop</button>' +
      "</div></article>";
  }

  function groupMark(id) { return MARK[id] || ""; }

  var audio = new Audio();
  var VOLUME_KEY = "physiolab-murmurs-volume";
  var volume = 1;
  function clampVol(v) {
    v = Number(v);
    if (!isFinite(v)) return 1;
    if (v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }
  function loadVolume() {
    try {
      var raw = localStorage.getItem(VOLUME_KEY);
      if (raw != null && raw !== "") volume = clampVol(raw);
    } catch (e) {}
  }
  function saveVolume() {
    try { localStorage.setItem(VOLUME_KEY, String(volume)); } catch (e) {}
  }
  function syncVolumeUI() {
    var slider = document.getElementById("mmVolumeSlider");
    var val = document.getElementById("mmVolumeValue");
    var icon = document.querySelector("#mmVolume .mm-volume-icon");
    var pct = Math.round(volume * 100);
    if (slider) {
      slider.value = String(pct);
      slider.setAttribute("aria-valuenow", String(pct));
      slider.setAttribute("aria-valuetext", pct + " percent");
    }
    if (val) val.textContent = pct + "%";
    if (icon) {
      if (volume <= 0) {
        icon.innerHTML = '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><path d="M16 9l6 6"></path><path d="M22 9l-6 6"></path>';
      } else {
        icon.innerHTML = '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><path d="M16 9.5a4 4 0 0 1 0 5"></path><path d="M18.5 7a7 7 0 0 1 0 10"></path>';
      }
    }
  }
  function applyVolume() {
    try { audio.volume = volume; } catch (e) {}
    if (Viewer.gain) {
      try { Viewer.gain.gain.value = volume; } catch (e) {}
    }
    syncVolumeUI();
  }
  function setVolume(v) {
    volume = clampVol(v);
    applyVolume();
    saveVolume();
  }
  function getVolume() { return volume; }
  function bindVolume() {
    loadVolume();
    applyVolume();
    var slider = document.getElementById("mmVolumeSlider");
    if (!slider) return;
    slider.addEventListener("input", function () {
      setVolume((Number(slider.value) || 0) / 100);
    });
  }

  audio.preload = "none";
  var current = null;
  var looping = {};
  var quiz = { on: false, clip: null, answered: false, score: 0, total: 0, order: [], i: 0, records: {}, optCache: {}, summaryFilter: "all", view: "question" };

  var SOUND_ICON = {
    play: '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><path d="M16 9.5a4 4 0 0 1 0 5"></path><path d="M18.5 7a7 7 0 0 1 0 10"></path>',
    pause: '<rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none"></rect><rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none"></rect>',
    none: '<path d="M3 10v4h4l5 4V6L7 10H3z"></path><path d="M16 9l6 6M22 9l-6 6"></path>',
    restart: '<path d="M4 12a8 8 0 1 0 2-5.3"></path><path d="M4 4v5h5"></path>'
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

  function syncMap(id) {
    var maps = window.HeartSoundSync && window.HeartSoundSync.clips;
    return (maps && id && maps[id]) || null;
  }

  /* ---------- Top-viewer player (Web Audio, sample-accurate loop) ---------- */
  var Viewer = {
    ctx: null,
    gain: null,
    buffers: {},
    loading: {},
    source: null,
    id: null,
    playing: false,
    playOffset: 0,
    startedAt: 0,
    pausedAt: 0,
    scrubbing: false
  };

  function ensureCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!Viewer.ctx) {
      Viewer.ctx = new AC();
      Viewer.gain = Viewer.ctx.createGain();
      Viewer.gain.gain.value = volume;
      Viewer.gain.connect(Viewer.ctx.destination);
    }
    if (Viewer.ctx.state === "suspended") {
      var p = Viewer.ctx.resume();
      if (p && p.catch) p.catch(function () {});
    }
    return Viewer.ctx;
  }

  function resumeContext() {
    if (Viewer.ctx && Viewer.ctx.state === "suspended") {
      var p = Viewer.ctx.resume();
      if (p && p.catch) p.catch(function () {});
    }
  }

  function latency() {
    var ctx = Viewer.ctx;
    if (!ctx) return 0;
    if (typeof ctx.outputLatency === "number" && ctx.outputLatency > 0) return ctx.outputLatency;
    return 0;
  }

  function clipDuration(id) {
    if (id && Viewer.buffers[id]) return Viewer.buffers[id].duration;
    var map = syncMap(id);
    return (map && map.duration) || 0;
  }

  function wrapViewerTime(t, id) {
    var sync = window.HeartSoundSync;
    var map = syncMap(id);
    if (sync && typeof sync.wrapTime === "function" && map) return sync.wrapTime(t, map);
    return t < 0 ? 0 : t;
  }

  function rawBufferTime() {
    if (!Viewer.playing || !Viewer.ctx) return Viewer.pausedAt;
    var elapsed = Viewer.ctx.currentTime - Viewer.startedAt;
    return wrapViewerTime(Viewer.playOffset + elapsed, Viewer.id);
  }

  /* Position used for the drawing: the buffer time currently at the speakers.
     Clamp elapsed so the first outputLatency of a start does not jump backwards. */
  function viewerTime() {
    if (!Viewer.playing || !Viewer.ctx) return Viewer.pausedAt;
    var elapsed = Viewer.ctx.currentTime - Viewer.startedAt - latency();
    if (elapsed < 0) elapsed = 0;
    return wrapViewerTime(Viewer.playOffset + elapsed, Viewer.id);
  }

  function stopSource() {
    if (Viewer.source) {
      try { Viewer.source.onended = null; } catch (e) {}
      try { Viewer.source.stop(); } catch (e) {}
      try { Viewer.source.disconnect(); } catch (e) {}
      Viewer.source = null;
    }
  }

  function decodeClip(id) {
    if (Viewer.buffers[id]) return Promise.resolve(Viewer.buffers[id]);
    if (Viewer.loading[id]) return Viewer.loading[id];
    var clip = clipById(id);
    if (!clip) return Promise.reject(new Error("no clip"));
    var ctx = ensureCtx();
    if (!ctx) return Promise.reject(new Error("no AudioContext"));
    Viewer.loading[id] = fetch(BASE + encodeURI(clip.file))
      .then(function (res) {
        if (!res.ok) throw new Error("fetch " + res.status);
        return res.arrayBuffer();
      })
      .then(function (buf) { return ctx.decodeAudioData(buf.slice(0)); })
      .then(function (audioBuf) {
        Viewer.buffers[id] = audioBuf;
        delete Viewer.loading[id];
        return audioBuf;
      })
      .catch(function (err) {
        delete Viewer.loading[id];
        throw err;
      });
    return Viewer.loading[id];
  }

  function startSource(offset) {
    var ctx = ensureCtx();
    var buf = Viewer.buffers[Viewer.id];
    if (!ctx || !buf) return;
    stopSource();
    var map = syncMap(Viewer.id);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    if (map && map.loopEnd > map.loopStart) {
      src.loop = true;
      src.loopStart = Math.max(0, map.loopStart);
      src.loopEnd = Math.min(buf.duration, map.loopEnd);
      if (!(src.loopEnd > src.loopStart)) src.loop = false;
    }
    src.connect(Viewer.gain);
    var startAt = offset;
    if (startAt < 0) startAt = 0;
    if (startAt >= buf.duration) startAt = wrapViewerTime(startAt, Viewer.id);
    Viewer.playOffset = startAt;
    Viewer.startedAt = ctx.currentTime;
    Viewer.playing = true;
    src.start(0, startAt);
    Viewer.source = src;
    src.onended = function () {
      if (Viewer.source !== src) return;
      Viewer.playing = false;
      Viewer.pausedAt = buf.duration;
      Viewer.source = null;
      syncTopPlayer();
      if (window.MurmurTool && typeof window.MurmurTool.tickPlayhead === "function") {
        window.MurmurTool.tickPlayhead();
      }
    };
  }

  function pauseHtmlAudio() {
    if (!audio.paused) {
      audio.pause();
    }
  }

  function pauseViewer() {
    if (!Viewer.playing) {
      syncTopPlayer();
      return;
    }
    Viewer.pausedAt = viewerTime();
    Viewer.playing = false;
    stopSource();
    syncTopPlayer();
    if (window.MurmurTool && typeof window.MurmurTool.tickPlayhead === "function") {
      window.MurmurTool.tickPlayhead();
    }
  }

  function stopViewer() {
    Viewer.playing = false;
    Viewer.pausedAt = 0;
    Viewer.playOffset = 0;
    stopSource();
    syncTopPlayer();
    if (window.MurmurTool && typeof window.MurmurTool.tickPlayhead === "function") {
      window.MurmurTool.tickPlayhead();
    }
  }

  function seekViewer(t) {
    if (t == null || !isFinite(t)) t = 0;
    if (t < 0) t = 0;
    var dur = clipDuration(Viewer.id);
    if (dur && t > dur) t = dur;
    t = wrapViewerTime(t, Viewer.id);
    if (Viewer.playing) startSource(t);
    else Viewer.pausedAt = t;
    syncTopPlayer();
    if (window.MurmurTool && typeof window.MurmurTool.tickPlayhead === "function") {
      window.MurmurTool.tickPlayhead();
    }
  }

  function playViewer(id) {
    var clip = clipById(id);
    if (!clip) return Promise.resolve();
    pauseHtmlAudio();
    current = null;
    var same = Viewer.id === id;
    var offset = same ? Viewer.pausedAt : 0;
    if (!same) {
      stopSource();
      Viewer.playing = false;
      Viewer.id = id;
      Viewer.pausedAt = 0;
      offset = 0;
    }
    setViewerLoading(true);
    return decodeClip(id).then(function () {
      setViewerLoading(false);
      if (Viewer.id !== id) return;
      startSource(offset);
      syncTopPlayer();
      if (window.MurmurTool && typeof window.MurmurTool.tickPlayhead === "function") {
        window.MurmurTool.tickPlayhead();
      }
    }).catch(function () {
      setViewerLoading(false);
      var note = document.getElementById("mmSoundNote");
      if (note) note.textContent = "The recording could not be loaded. The drawing is static.";
    });
  }

  function setViewerLoading(on) {
    var btn = document.getElementById("mmSoundBtn");
    if (!btn) return;
    var label = btn.querySelector(".mm-sound-label");
    btn.setAttribute("data-loading", on ? "true" : "false");
    if (on) {
      btn.disabled = true;
      if (label) label.textContent = "Loading";
      btn.setAttribute("aria-label", "Loading recording");
    }
  }

  function formatTime(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60);
    return m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function updateViewerScrub() {
    if (Viewer.scrubbing) return;
    var scrub = document.getElementById("mmSoundScrub");
    var time = document.getElementById("mmSoundTime");
    /* Before Play, show the selected recording (0:00 and its own length),
       not the last recording the viewer played. */
    var selBtn = document.getElementById("mmSoundBtn");
    var sel = selBtn && selBtn.getAttribute("data-clip");
    if (sel && sel !== Viewer.id) {
      if (scrub && !scrub.disabled) scrub.value = "0";
      if (time) time.textContent = "0:00 / " + formatTime(clipDuration(sel));
      return;
    }
    var dur = clipDuration(Viewer.id);
    var t = viewerTime();
    if (scrub && !scrub.disabled && dur) {
      if (Math.abs(Number(scrub.value) - t) > 0.03) scrub.value = String(t);
    }
    if (time && Viewer.id) time.textContent = formatTime(t) + " / " + formatTime(dur);
  }

  function stop() {
    stopViewer();
    audio.loop = false;
    audio.pause();
    try { audio.currentTime = 0; } catch (e) {}
    current = null;
    setPlaying("", false);
  }

  function play(id, fromQuiz) {
    var clip = clipById(id);
    if (!clip) return;
    if (quizLocked() && !fromQuiz) return;
    pauseViewer();
    if (current === id && !audio.paused) { audio.pause(); setPlaying(id, false); return; }
    audio.loop = !!looping[id];
    if (current !== id) {
      audio.src = BASE + encodeURI(clip.file);
      current = id;
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
    setPlaying(id, true);
  }

  audio.addEventListener("ended", function () {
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

  function setScrubEnabled(on, duration) {
    var scrub = document.getElementById("mmSoundScrub");
    var restart = document.getElementById("mmSoundRestart");
    var time = document.getElementById("mmSoundTime");
    if (scrub) {
      scrub.disabled = !on;
      if (duration) {
        scrub.max = String(duration);
        if (!Viewer.scrubbing) scrub.value = String(viewerTime());
      } else if (!on) {
        scrub.value = "0";
        scrub.max = "1";
      }
    }
    if (restart) restart.disabled = !on;
    if (time && !on) time.textContent = "0:00 / 0:00";
    if (time && on) updateViewerScrub();
  }

  function syncTopPlayer() {
    var btn = document.getElementById("mmSoundBtn");
    if (!btn) return;
    var icon = btn.querySelector(".mm-sound-icon");
    var label = btn.querySelector(".mm-sound-label");
    var note = document.getElementById("mmSoundNote");
    var bar = document.getElementById("mmSoundBar");
    var hidden = btn.getAttribute("data-hidden") === "true";
    if (bar) bar.hidden = hidden;
    if (hidden) {
      setScrubEnabled(false);
      return;
    }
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
      setScrubEnabled(false);
      return;
    }
    var loading = btn.getAttribute("data-loading") === "true";
    if (!loading) {
      btn.disabled = false;
      btn.removeAttribute("aria-disabled");
    }
    btn.setAttribute("data-clip", clip.id);
    var on = Viewer.playing && Viewer.id === clip.id;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    if (!loading) {
      if (label) label.textContent = on ? "Pause" : "Play";
      btn.setAttribute("aria-label", on ? "Pause" : "Play: " + clip.title);
      if (icon) icon.innerHTML = on ? SOUND_ICON.pause : SOUND_ICON.play;
    }
    if (note) {
      note.textContent = on
        ? "Playing " + clip.title + ". The drawing is tied to this recording and freezes when you pause."
        : "A University of Michigan library recording, tied to this drawing. Play starts or resumes; pause keeps the place.";
    }
    if (!sameClipPrepared(clip.id)) {
      /* Keep the scrubber on this clip even before the buffer is loaded. */
    }
    setScrubEnabled(true, clipDuration(Viewer.id === clip.id ? Viewer.id : clip.id) || (syncMap(clip.id) && syncMap(clip.id).duration) || 1);
  }

  function sameClipPrepared(id) { return Viewer.id === id; }

  function compactHtml(clip) {
    var label = clip.label
      ? '<p class="hs-label"><strong>Library label:</strong> ' + esc(clip.label) + "</p>"
      : "";
    var note = clip.note ? '<p class="hs-meta hs-note">' + esc(clip.note) + "</p>" : "";
    return '<article class="hs-card hs-card--mini" id="hs-card-' + clip.id + '" data-clip="' + clip.id + '">' +
      '<h4 class="hs-card-title">' + esc(clip.title) + "</h4>" +
      '<p class="hs-meta"><strong>Where:</strong> ' + esc(clip.where) + "</p>" +
      '<p class="hs-meta"><strong>Timing:</strong> ' + esc(clip.timing) + "</p>" +
      label +
      note +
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

  function buildHsRound() {
    var pool = CLIPS.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    return pool.slice(0, Math.min(6, pool.length));
  }

  function recomputeHsScore() {
    var done = 0, sc = 0;
    for (var k = 0; k < quiz.order.length; k++) {
      if (quiz.records[k]) { done += 1; if (quiz.records[k].ok) sc += 1; }
    }
    quiz.total = done;
    quiz.score = sc;
  }

  function firstUnansweredHs() {
    for (var k = 0; k < quiz.order.length; k++) {
      if (!quiz.records[k]) return k;
    }
    return -1;
  }

  function ensureHsExtras(box) {
    var nav = document.getElementById("hsQuizNav");
    if (!nav) {
      nav = document.createElement("div");
      nav.id = "hsQuizNav";
      nav.className = "qr-nav";
      nav.setAttribute("role", "navigation");
      nav.setAttribute("aria-label", "Quiz clips");
      box.insertBefore(nav, box.firstChild);
    }
    var sum = document.getElementById("hsQuizSummary");
    if (!sum) {
      sum = document.createElement("div");
      sum.id = "hsQuizSummary";
      sum.hidden = true;
      box.appendChild(sum);
    }
    var prev = document.getElementById("hsQuizPrev");
    var next = document.getElementById("hsQuizNext");
    if (!prev && next && next.parentNode) {
      prev = document.createElement("button");
      prev.type = "button";
      prev.id = "hsQuizPrev";
      prev.className = "ds-btn";
      prev.textContent = "\u2190 Previous";
      prev.addEventListener("click", function () {
        if (quiz.i > 0) loadHsQuestion(quiz.i - 1, false);
      });
      next.parentNode.insertBefore(prev, next);
    }
    return { nav: nav, sum: sum, prev: prev };
  }

  function renderHsNav(nav) {
    var allDone = quiz.order.length > 0 && quiz.total === quiz.order.length;
    nav.innerHTML = "";
    quiz.order.forEach(function (_, idx) {
      var rec = quiz.records[idx];
      var isCur = quiz.view === "question" && quiz.i === idx;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "qr-pill" + (rec ? (rec.ok ? " is-correct" : " is-wrong") : "") + (isCur ? " is-current" : "");
      if (isCur) b.setAttribute("aria-current", "step");
      b.textContent = String(idx + 1) + (rec ? (rec.ok ? " \u2713" : " \u2715") : "");
      b.setAttribute("aria-label", "Clip " + (idx + 1) + ": " + (rec ? (rec.ok ? "Correct" : "Incorrect") : "Unanswered"));
      b.addEventListener("click", function () { loadHsQuestion(idx, false); });
      nav.appendChild(b);
    });
    if (allDone) {
      var sb = document.createElement("button");
      sb.type = "button";
      sb.className = "qr-pill qr-pill-summary" + (quiz.view === "summary" ? " is-current" : "");
      if (quiz.view === "summary") sb.setAttribute("aria-current", "step");
      sb.textContent = "Summary";
      sb.addEventListener("click", function () { showHsSummary(); });
      nav.appendChild(sb);
    }
  }

  function setHsQuestionVisibility(box, showQuestion) {
    Array.prototype.forEach.call(box.children, function (ch) {
      if (ch.id === "hsQuizNav") { ch.hidden = false; return; }
      if (ch.id === "hsQuizSummary") { ch.hidden = showQuestion; return; }
      if (ch.id === "hsQuizReveal") { return; }
      ch.hidden = !showQuestion;
    });
  }

  function showHsSummary() {
    stop();
    quiz.view = "summary";
    var box = document.getElementById("hsQuiz");
    if (!box) return;
    var extras = ensureHsExtras(box);
    renderHsNav(extras.nav);
    setHsQuestionVisibility(box, false);
    var reveal = document.getElementById("hsQuizReveal");
    if (reveal) reveal.hidden = true;
    var total = quiz.order.length;
    var pct = total ? Math.round((quiz.score / total) * 100) : 0;
    var missedClips = [];
    for (var k = 0; k < total; k++) {
      if (quiz.records[k] && !quiz.records[k].ok) missedClips.push(quiz.order[k]);
    }
    var h = '<p class="hs-quiz-score">Quiz summary: ' + quiz.score + " / " + total + " \u00b7 " + pct + "%</p>";
    h += '<div class="qr-bar-wrap"><div class="qr-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="qr-bar-fill" style="width:' + pct + '%"></div></div><div class="qr-bar-meta">\u2713 ' + quiz.score + " correct \u00b7 \u2715 " + missedClips.length + " missed</div></div>";
    h += '<div class="predict-actions">';
    if (missedClips.length) h += '<button type="button" class="ds-btn ds-btn--primary" id="hsRetryMissed">Retry missed only (' + missedClips.length + ")</button>";
    h += '<button type="button" class="ds-btn" id="hsNewRound">New round</button>';
    h += '<button type="button" class="ds-btn" id="hsReviewQ1">Review from Q1</button>';
    h += "</div>";
    h += '<div class="qr-filters" role="group" aria-label="Filter review">';
    h += '<button type="button" class="qr-filter-btn" data-hs-filter="all" aria-pressed="' + (quiz.summaryFilter === "all") + '">All (' + total + ")</button>";
    h += '<button type="button" class="qr-filter-btn" data-hs-filter="missed" aria-pressed="' + (quiz.summaryFilter === "missed") + '">Missed only (' + missedClips.length + ")</button>";
    h += "</div><div class='qr-rev-list'>";
    var shown = 0;
    quiz.order.forEach(function (c, idx) {
      var rec = quiz.records[idx];
      if (!rec) return;
      if (quiz.summaryFilter === "missed" && rec.ok) return;
      shown += 1;
      var chosenClip = CLIPS.filter(function (x) { return x.id === rec.choice; })[0];
      h += '<details class="qr-rev-item ' + (rec.ok ? "is-correct" : "is-wrong") + '"' + (rec.ok ? "" : " open") + ">";
      h += '<summary class="qr-rev-sum"><span class="qr-badge ' + (rec.ok ? "is-correct" : "is-wrong") + '">' + (rec.ok ? "\u2713 Q" + (idx + 1) + " Correct" : "\u2715 Q" + (idx + 1) + " Missed") + "</span><span>" + esc(c.title) + "</span></summary>";
      h += '<div class="qr-rev-body"><p><strong>Your answer:</strong> ' + esc(chosenClip ? chosenClip.title : rec.choice) + "</p>";
      if (!rec.ok) h += "<p><strong>Correct answer:</strong> " + esc(c.title) + "</p>";
      if (c.timing) h += "<p>" + esc(c.timing) + "</p>";
      h += '<div class="predict-actions"><button type="button" class="ds-btn" data-hs-inspect="' + idx + '">Inspect clip</button></div>';
      h += "</div></details>";
    });
    if (!shown) h += "<p>No missed clips in this round.</p>";
    h += "</div>";
    extras.sum.innerHTML = h;
    extras.sum.hidden = false;
    extras.sum.querySelectorAll("[data-hs-filter]").forEach(function (b) {
      b.addEventListener("click", function () { quiz.summaryFilter = b.getAttribute("data-hs-filter"); showHsSummary(); });
    });
    extras.sum.querySelectorAll("[data-hs-inspect]").forEach(function (b) {
      b.addEventListener("click", function () { loadHsQuestion(parseInt(b.getAttribute("data-hs-inspect"), 10), false); });
    });
    var rm = document.getElementById("hsRetryMissed");
    if (rm) rm.addEventListener("click", function () { startQuiz(missedClips); });
    var nr = document.getElementById("hsNewRound");
    if (nr) nr.addEventListener("click", function () { startQuiz(); });
    var rq1 = document.getElementById("hsReviewQ1");
    if (rq1) rq1.addEventListener("click", function () { loadHsQuestion(0, false); });
  }

  function loadHsQuestion(idx, autoPlay) {
    if (idx >= quiz.order.length) { showHsSummary(); return; }
    quiz.i = idx;
    quiz.view = "question";
    var clip = quiz.order[idx];
    quiz.clip = clip;
    var rec = quiz.records[idx] || null;
    quiz.answered = !!rec;
    var root = quizRoot();
    root.classList.add("hs-is-quizing");
    root.classList.toggle("hs-quiz-answered", !!rec);
    document.body.classList.add("hs-is-quizing");
    document.body.classList.toggle("hs-quiz-answered", !!rec);
    document.querySelectorAll(".hs-card").forEach(function (el) {
      el.classList.remove("is-quiz-target", "is-playing");
    });
    var box = document.getElementById("hsQuiz");
    box.hidden = false;
    var extras = ensureHsExtras(box);
    setHsQuestionVisibility(box, true);
    renderHsNav(extras.nav);
    if (extras.prev) extras.prev.hidden = (idx === 0);

    var reveal = document.getElementById("hsQuizReveal");
    if (reveal) {
      if (rec) {
        reveal.innerHTML = '<p class="hs-card-title">' + esc(clip.title) + "</p>" + (clip.timing ? "<p>" + esc(clip.timing) + "</p>" : "") + figureFor(clip);
        reveal.hidden = false;
      } else {
        reveal.hidden = true;
        reveal.innerHTML = "";
      }
    }
    $("#hsQuizScore").textContent = "Clip " + (idx + 1) + " of " + quiz.order.length + " \u00b7 Score " + quiz.score + " / " + quiz.order.length;
    $("#hsQuizFeedback").textContent = rec
      ? (rec.ok ? "\u2713 Correct: " + clip.title + "." : "\u2715 Not quite: that was " + clip.title + ".")
      : "";
    if (!quiz.optCache[idx]) quiz.optCache[idx] = pickOptions(clip);
    var opts = quiz.optCache[idx];
    var mount = $("#hsQuizOpts");
    mount.innerHTML = "";
    opts.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ds-btn hs-quiz-opt";
      b.setAttribute("data-answer", c.id);
      if (rec) {
        b.disabled = true;
        if (c.id === clip.id) {
          b.classList.add("is-correct");
          b.innerHTML = esc(c.title) + ' <span class="qr-badge is-correct">' + (rec.choice === c.id ? "\u2713 Your answer" : "\u2713 Correct answer") + "</span>";
        } else if (c.id === rec.choice) {
          b.classList.add("is-wrong");
          b.innerHTML = esc(c.title) + ' <span class="qr-badge is-wrong">\u2715 Your answer</span>';
        } else {
          b.textContent = c.title;
        }
      } else {
        b.textContent = c.title;
      }
      mount.appendChild(b);
    });
    var nextBtn = $("#hsQuizNext");
    if (nextBtn) {
      var allDone = quiz.total === quiz.order.length;
      nextBtn.hidden = !rec;
      nextBtn.textContent = (idx + 1 < quiz.order.length) ? "Next \u2192" : (allDone ? "View summary" : "Next \u2192");
    }
    if (rec) {
      var card = document.getElementById("hs-card-" + clip.id);
      if (card) card.classList.add("is-quiz-target");
    }
    syncButtons();
    if (autoPlay && !rec) play(clip.id, true);
    if (box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function startQuiz(forcedOrder) {
    stop();
    quiz.on = true;
    quiz.order = forcedOrder && forcedOrder.length ? forcedOrder.slice() : buildHsRound();
    quiz.i = 0;
    quiz.records = {};
    quiz.optCache = {};
    quiz.summaryFilter = "all";
    quiz.view = "question";
    recomputeHsScore();
    document.getElementById("hsQuizStart").setAttribute("aria-pressed", "true");
    document.getElementById("hsQuizStart").textContent = "Stop quiz";
    loadHsQuestion(0, true);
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
    if (!quiz.on || quiz.answered || !quiz.clip || quiz.records[quiz.i]) return;
    var ok = id === quiz.clip.id;
    quiz.records[quiz.i] = { choice: id, ok: ok };
    recomputeHsScore();
    loadHsQuestion(quiz.i, false);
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
      if (quiz.i + 1 < quiz.order.length) loadHsQuestion(quiz.i + 1, true);
      else showHsSummary();
    });
  }

  function bindViewerControls() {
    var restart = document.getElementById("mmSoundRestart");
    if (restart) {
      restart.addEventListener("click", function () {
        var btn = document.getElementById("mmSoundBtn");
        var id = (btn && btn.getAttribute("data-clip")) || Viewer.id;
        if (!id || restart.disabled) return;
        var was = Viewer.playing && Viewer.id === id;
        Viewer.id = id;
        Viewer.pausedAt = 0;
        if (was) playViewer(id);
        else { stopSource(); Viewer.playing = false; seekViewer(0); }
      });
    }
    var scrub = document.getElementById("mmSoundScrub");
    if (scrub) {
      scrub.addEventListener("pointerdown", function () { Viewer.scrubbing = true; });
      scrub.addEventListener("pointerup", function () { Viewer.scrubbing = false; });
      scrub.addEventListener("input", function () {
        var btn = document.getElementById("mmSoundBtn");
        var id = (btn && btn.getAttribute("data-clip")) || Viewer.id;
        if (!id || scrub.disabled) return;
        if (Viewer.id !== id) Viewer.id = id;
        Viewer.scrubbing = true;
        seekViewer(Number(scrub.value) || 0);
        var time = document.getElementById("mmSoundTime");
        if (time) time.textContent = formatTime(viewerTime()) + " / " + formatTime(clipDuration(Viewer.id));
      });
      scrub.addEventListener("change", function () {
        Viewer.scrubbing = false;
        if (!scrub.disabled) seekViewer(Number(scrub.value) || 0);
      });
    }
  }

  function init() {
    renderLibrary();
    bind();
    bindViewerControls();
    bindVolume();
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
    figureFor: figureFor,
    syncButtons: syncButtons,
    syncTopPlayer: syncTopPlayer,
    isPlaying: isPlaying,
    currentId: currentId,
    quiz: quiz,
    playViewer: playViewer,
    pauseViewer: pauseViewer,
    stopViewer: stopViewer,
    seekViewer: seekViewer,
    viewerTime: viewerTime,
    viewerBufferTime: rawBufferTime,
    viewerIsPlaying: function () { return !!(Viewer.playing && Viewer.source); },
    viewerClipId: function () { return Viewer.id; },
    viewerLatency: latency,
    viewerDuration: function () { return clipDuration(Viewer.id); },
    updateViewerScrub: updateViewerScrub,
    resumeContext: resumeContext,
    setVolume: setVolume,
    getVolume: getVolume
  };
})();
