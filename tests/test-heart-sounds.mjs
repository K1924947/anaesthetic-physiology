// Michigan library integrated into Cardiac Murmurs: files, licence, players, quiz privacy, redirect.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-heart-sounds.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8820";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const audioDir = path.join(root, "assets/audio/heart-sounds");
const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra || ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra || ""); }

const mp3s = fs.readdirSync(audioDir).filter((f) => f.endsWith(".mp3")).sort();
const pngs = fs.readdirSync(audioDir).filter((f) => f.endsWith(".png")).sort();
if (mp3s.length === 23) pass("23 official MP3s are present"); else fail("23 official MP3s are present", mp3s.length);
if (pngs.length === 21) pass("21 official phonocardiogram PNGs are present"); else fail("21 official phonocardiogram PNGs are present", pngs.length);

const source = fs.readFileSync(path.join(audioDir, "SOURCE.txt"), "utf8");
const listed = {};
for (const line of source.split("\n")) {
  const m = /^([0-9a-f]{64})  (.+\.mp3)$/.exec(line);
  if (m) listed[m[2]] = m[1];
}
const badHash = [];
for (const f of mp3s) {
  const hex = createHash("sha256").update(fs.readFileSync(path.join(audioDir, f))).digest("hex");
  if (listed[f] !== hex) badHash.push(f);
}
if (Object.keys(listed).length === 23 && badHash.length === 0) pass("MP3s match the recorded SHA-256 checksums (unmodified)");
else fail("MP3s match the recorded SHA-256 checksums (unmodified)", { listed: Object.keys(listed).length, badHash });

const pageHtml = fs.readFileSync(path.join(root, "Cardiac_Murmurs.html"), "utf8");
if (!/noindex/i.test(pageHtml) && /Judge/.test(pageHtml) && /Mangrulkar/.test(pageHtml) &&
    /deepblue\.lib\.umich\.edu\/handle\/2027\.42\/120554/.test(pageHtml) &&
    /creativecommons\.org\/licenses\/by-sa\/4\.0/.test(pageHtml) &&
    /unmodified/.test(pageHtml) && /simulated/.test(pageHtml) && /computer-generated/.test(pageHtml) &&
    /id="hsListen"/.test(pageHtml) && /id="hsQuizStart"/.test(pageHtml)) {
  pass("Cardiac Murmurs keeps its indexing status, has author credit, DeepBlue, CC BY-SA 4.0, unmodified and simulated-clip notes, and a Listen section with a quiz");
} else fail("Cardiac Murmurs keeps its indexing status, has author credit, DeepBlue, CC BY-SA 4.0, unmodified and simulated-clip notes, and a Listen section with a quiz");

const js = fs.readFileSync(path.join(root, "assets/heart-sounds.js"), "utf8");
const jsClips = [...js.matchAll(/file: "([^"]+\.mp3)"/g)].map((m) => m[1]);
const missingFiles = jsClips.filter((f) => !fs.existsSync(path.join(audioDir, f)));
if (jsClips.length === 23 && missingFiles.length === 0) pass("catalogue lists all 23 official MP3 filenames");
else fail("catalogue lists all 23 official MP3 filenames", { count: jsClips.length, missingFiles });

const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
if (/Cardiac_Murmurs/.test(sw) && /assets\/heart-sounds\.js/.test(sw) && /assets\/heart-sounds-sync\.js/.test(sw) &&
    /assets\/heart-sounds\.css/.test(sw) &&
    !sw.includes("assets/audio/heart-sounds") && /CACHE_VERSION = "20261129-11"/.test(sw)) {
  pass("service worker precaches Cardiac Murmurs scripts, but not the audio");
} else fail("service worker precaches Cardiac Murmurs scripts, but not the audio");

const cardiac = fs.readFileSync(path.join(root, "cardiac.html"), "utf8");
const learn = fs.readFileSync(path.join(root, "learn.html"), "utf8");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (!/href="Heart_Sounds"/.test(cardiac) && /Seven tools are live/.test(cardiac) &&
    /7 tools/.test(learn) && /7 tools/.test(home) && !/href="Heart_Sounds"/.test(learn) && !/href="Heart_Sounds"/.test(home)) {
  pass("Heart Sounds is not a standalone tool, and Home and Learn say 7 tools");
} else fail("Heart Sounds is not a standalone tool, and Home and Learn say 7 tools");

const stub = fs.readFileSync(path.join(root, "Heart_Sounds.html"), "utf8");
const redirects = fs.readFileSync(path.join(root, "_redirects"), "utf8");
if (/http-equiv="refresh"/i.test(stub) && /url=Cardiac_Murmurs/.test(stub) &&
    /rel="canonical"\s+href="https:\/\/thephysiolab\.co\.uk\/Cardiac_Murmurs"/.test(stub) &&
    /noindex/i.test(stub) &&
    /\/Heart_Sounds\s+\/Cardiac_Murmurs\s+301/.test(redirects) &&
    /\/Heart_Sounds\.html\s+\/Cardiac_Murmurs\s+301/.test(redirects)) {
  pass("/Heart_Sounds redirects to Cardiac Murmurs via stub and _redirects");
} else fail("/Heart_Sounds redirects to Cardiac Murmurs via stub and _redirects");

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (err) => errors.push("pageerror: " + err.message));
page.on("console", (msg) => { if (msg.type() === "error") errors.push("console.error: " + msg.text()); });

await page.goto(BASE + "/Heart_Sounds.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForURL(/Cardiac_Murmurs/, { timeout: 10000 });
if (/Cardiac_Murmurs/.test(page.url())) pass("opening /Heart_Sounds.html lands on Cardiac Murmurs");
else fail("opening /Heart_Sounds.html lands on Cardiac Murmurs", page.url());

await page.goto(BASE + "/Cardiac_Murmurs.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.clips.length === 23, { timeout: 10000 });

const state = await page.evaluate(() => {
  const credit = (document.querySelector(".hs-credit") || {}).innerText || "";
  const robots = (document.querySelector('meta[name="robots"]') || {}).content || "";
  const listenCards = [...document.querySelectorAll("#hsLibrary .hs-card")];
  const asLib = document.querySelector("#explainPanel .mm-lib");
  const asTitles = [...document.querySelectorAll("#explainPanel .mm-lib .hs-card-title")].map((el) => el.textContent.trim());
  const asImgs = document.querySelectorAll("#explainPanel .mm-lib img").length;
  const asPlays = document.querySelectorAll("#explainPanel .mm-lib .hs-play").length;
  const asLoops = document.querySelectorAll("#explainPanel .mm-lib .hs-loop").length;
  const remaining = window.__heartSounds.remainingClips().map((c) => c.id);
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  return {
    remainingCount: listenCards.length,
    remainingIds: remaining,
    listenIds: listenCards.map((el) => el.getAttribute("data-clip")),
    groups: [...document.querySelectorAll("#hsLibrary .hs-group-title")].map((el) => el.textContent.trim()),
    creditHasJudge: /Richard D\. Judge/.test(credit) && /Rajesh Mangrulkar/.test(credit),
    creditHasLicence: /Creative Commons Attribution-ShareAlike 4.0/.test(credit),
    creditSimulated: /simulated/.test(credit) && /computer-generated/.test(credit),
    robots,
    asLib: !!asLib,
    asTitles,
    asImgs,
    asPlays,
    asLoops,
    overflow,
    quizStart: !!(document.getElementById("hsQuizStart")),
    defaultMurmur: document.querySelector('.mm-btn[aria-pressed="true"]') && document.querySelector('.mm-btn[aria-pressed="true"]').getAttribute("data-id")
  };
});
if (state.asLib && state.asTitles.some((t) => /absent S2/i.test(t)) &&
    state.asTitles.some((t) => /Systolic and diastolic/i.test(t)) &&
    state.asImgs >= 1 && state.asPlays >= 1 && state.asLoops >= 1) {
  pass("AS panel shows matching library clip(s) with play, loop and a phonocardiogram", state.asTitles);
} else fail("AS panel shows matching library clip(s) with play, loop and a phonocardiogram", state);

if (state.remainingCount === state.remainingIds.length &&
    state.listenIds.slice().sort().join(",") === state.remainingIds.slice().sort().join(",") &&
    state.remainingCount === 9 &&
    state.groups.includes("Normal and splits") && state.groups.includes("Extra sounds")) {
  pass("Listen section lists the 9 remaining clips (normal, splits, extra sounds, unmatched)", state.groups);
} else fail("Listen section lists the 9 remaining clips (normal, splits, extra sounds, unmatched)", state);

if (state.creditHasJudge && state.creditHasLicence && state.creditSimulated && !/noindex/i.test(state.robots)) {
  pass("visible credit names the authors and CC BY-SA 4.0, notes simulated clips, and Cardiac Murmurs is not noindex");
} else fail("visible credit names the authors and CC BY-SA 4.0, notes simulated clips, and Cardiac Murmurs is not noindex", state);
if (!state.overflow && state.quizStart) pass("desktop view has no overflow and a quiz control");
else fail("desktop view has no overflow and a quiz control", state);

async function selectMurmur(id) {
  await page.locator('.mm-btn[data-id="' + id + '"]').click();
  await page.waitForFunction((want) => {
    const b = document.querySelector('.mm-btn[data-id="' + want + '"]');
    return b && b.getAttribute("aria-pressed") === "true";
  }, id, { timeout: 5000 });
}

const pairs = await page.evaluate(() => {
  const ids = ["as", "ar", "ms", "mr", "ps", "normal", "vsd", "asd", "tr", "hocm", "pda", "innocent", "coa", "tof"];
  const out = {};
  ids.forEach((id) => {
    out[id] = window.__heartSounds.clipsForLesion(id).map((c) => ({ id: c.id, title: c.title, label: c.label || "" }));
  });
  return out;
});
const expectHave = {
  as: ["15", "17"],
  ar: ["16", "17"],
  ms: ["13"],
  mr: ["09", "06", "07", "08", "10", "11", "12"],
  ps: ["23"],
  normal: ["01", "14"]
};
const expectNone = ["vsd", "asd", "tr", "hocm", "pda", "innocent", "coa", "tof"];
let pairOk = true;
const pairNotes = { pairs, missing: [], unexpected: [] };
for (const [id, want] of Object.entries(expectHave)) {
  const got = (pairs[id] || []).map((c) => c.id);
  for (const w of want) if (!got.includes(w)) { pairOk = false; pairNotes.missing.push(id + ":" + w); }
}
for (const id of expectNone) {
  if ((pairs[id] || []).length) { pairOk = false; pairNotes.unexpected.push(id); }
}
if (pairOk) pass("lesion pairings match genuine library labels only", { have: expectHave, none: expectNone });
else fail("lesion pairings match genuine library labels only", pairNotes);

await selectMurmur("mr");
const mr = await page.evaluate(() => {
  const titles = [...document.querySelectorAll("#explainPanel .mm-lib .hs-card-title")].map((el) => el.textContent.trim());
  const first = (document.querySelector("#explainPanel .mm-lib .hs-card-title") || {}).textContent || "";
  const more = document.querySelector("#explainPanel .mm-lib-more");
  return { titles, first, hasMore: !!more, plays: document.querySelectorAll("#explainPanel .mm-lib .hs-play").length };
});
if (/Holosystolic/.test(mr.first) && mr.plays >= 2 && mr.hasMore) pass("MR shows the classic holosystolic clip first, with further library examples", mr);
else fail("MR shows the classic holosystolic clip first, with further library examples", mr);

await selectMurmur("vsd");
const vsd = await page.evaluate(() => !!document.querySelector("#explainPanel .mm-lib"));
if (!vsd) pass("VSD is not forced onto the apex classic-MR clip");
else fail("VSD is not forced onto the apex classic-MR clip");

await selectMurmur("asd");
const asd = await page.evaluate(() => {
  const labels = [...document.querySelectorAll("#explainPanel .mm-lib")].map((el) => el.innerText);
  return labels.join(" ");
});
if (!/Arterial Septal Defect/.test(asd)) pass("ASD is not forced onto the Arterial Septal Defect library label");
else fail("ASD is not forced onto the Arterial Septal Defect library label", asd);

await selectMurmur("as");
const topAs = await page.evaluate(() => {
  const btn = document.getElementById("mmSoundBtn");
  const note = document.getElementById("mmSoundNote");
  const icon = btn && btn.querySelector(".mm-sound-icon");
  const label = btn && btn.querySelector(".mm-sound-label");
  const scrub = document.getElementById("mmSoundScrub");
  const restart = document.getElementById("mmSoundRestart");
  return {
    present: !!btn,
    disabled: !!(btn && btn.disabled),
    pressed: btn ? btn.getAttribute("aria-pressed") : null,
    text: label ? label.textContent.trim() : (btn ? btn.textContent.trim() : ""),
    hasIcon: !!(icon && icon.querySelector("path, rect")),
    hasNote: !!(note && /Michigan|library recording/i.test(note.textContent)),
    clip: btn ? btn.getAttribute("data-clip") : null,
    minH: btn ? btn.getBoundingClientRect().height : 0,
    hasScrub: !!(scrub && !scrub.disabled),
    hasRestart: !!(restart && !restart.disabled),
    noAnimToggle: !document.getElementById("animSwitch")
  };
});
if (topAs.present && !topAs.disabled && topAs.pressed === "false" && topAs.text === "Play" &&
    topAs.hasIcon && topAs.hasNote && topAs.clip === "15" && topAs.minH >= 40 &&
    topAs.hasScrub && topAs.hasRestart && topAs.noAnimToggle) {
  pass("top viewer has a Play control, scrubber and Start again for AS, and no separate animation toggle", topAs);
} else fail("top viewer has a Play control, scrubber and Start again for AS, and no separate animation toggle", topAs);

await selectMurmur("vsd");
const topVsd = await page.evaluate(() => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  const ph = document.getElementById("mmPlayhead");
  return {
    disabled: !!(btn && btn.disabled),
    text: label ? label.textContent.trim() : "",
    pressed: btn ? btn.getAttribute("aria-pressed") : null,
    hidden: !!(document.getElementById("mmSoundBar") && document.getElementById("mmSoundBar").hidden),
    playhead: ph ? ph.getAttribute("visibility") : "missing",
    noIndependentClock: window.MurmurTool.audioModelTime() == null
  };
});
if (topVsd.disabled && topVsd.text === "No recording available" && topVsd.pressed === "false" &&
    !topVsd.hidden && topVsd.playhead === "hidden" && topVsd.noIndependentClock) {
  pass("murmurs without a clip show a static diagram and No recording available", topVsd);
} else fail("murmurs without a clip show a static diagram and No recording available", topVsd);

await selectMurmur("as");
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  return !!(btn && !btn.disabled && btn.getAttribute("aria-pressed") === "true" &&
    label && label.textContent.trim() === "Pause" &&
    window.__heartSounds && window.__heartSounds.viewerIsPlaying() &&
    window.__heartSounds.viewerClipId() === "15");
}, { timeout: 15000 });
const topPlayVal = await page.evaluate(() => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  return {
    text: label ? label.textContent.trim() : "",
    pressed: btn ? btn.getAttribute("aria-pressed") : null,
    current: window.__heartSounds && window.__heartSounds.viewerClipId(),
    playing: window.__heartSounds && window.__heartSounds.viewerIsPlaying(),
    t: window.__heartSounds && window.__heartSounds.viewerTime()
  };
});
if (topPlayVal.text === "Pause" && topPlayVal.pressed === "true" &&
    topPlayVal.current === "15" && topPlayVal.playing) {
  pass("Play starts the AS recording and shows Pause", topPlayVal);
} else fail("Play starts the AS recording and shows Pause", topPlayVal);

const lock = await page.evaluate(async () => {
  const T = window.MurmurTool.T;
  const clip = window.HeartSoundSync.clips["15"];
  const errs = [];
  const t0 = performance.now();
  await new Promise((resolve) => {
    function tick() {
      const t = window.__heartSounds.viewerTime();
      const mt = window.MurmurTool.audioModelTime();
      const expected = window.HeartSoundSync.modelTime(t, clip, T, 0.03, null);
      let d = (mt == null || expected == null) ? 99 : mt - expected;
      const half = T / 2;
      if (d > half) d -= T;
      if (d < -half) d += T;
      errs.push(Math.abs(d) * 1000);
      if (performance.now() - t0 > 700) resolve();
      else requestAnimationFrame(tick);
    }
    tick();
  });
  return { maxErr: Math.max.apply(null, errs), n: errs.length, playing: window.__heartSounds.viewerIsPlaying() };
});
if (lock.playing && lock.n >= 10 && lock.maxErr < 30) {
  pass("AS playhead stays within 30 ms of the clip timing map", lock);
} else fail("AS playhead stays within 30 ms of the clip timing map", lock);

await selectMurmur("mr");
await page.waitForFunction(() => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  return !!(window.__heartSounds && window.__heartSounds.viewerIsPlaying() &&
    window.__heartSounds.viewerClipId() === "09" &&
    label && label.textContent.trim() === "Pause");
}, { timeout: 15000 });
const topMr = await page.evaluate(() => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  return {
    clip: btn ? btn.getAttribute("data-clip") : null,
    text: label ? label.textContent.trim() : "",
    pressed: btn ? btn.getAttribute("aria-pressed") : null,
    current: window.__heartSounds && window.__heartSounds.viewerClipId(),
    playing: window.__heartSounds && window.__heartSounds.viewerIsPlaying()
  };
});
if (topMr.clip === "09" && topMr.text === "Pause" && topMr.pressed === "true" && topMr.current === "09" && topMr.playing) {
  pass("switching murmur while playing moves to that murmur's primary clip", topMr);
} else fail("switching murmur while playing moves to that murmur's primary clip", topMr);

await selectMurmur("asd");
const topAsd = await page.evaluate(() => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  const ph = document.getElementById("mmPlayhead");
  return {
    disabled: !!(btn && btn.disabled),
    text: label ? label.textContent.trim() : "",
    playing: window.__heartSounds && window.__heartSounds.viewerIsPlaying(),
    hidden: !!(document.getElementById("mmSoundBar") && document.getElementById("mmSoundBar").hidden),
    playhead: ph ? ph.getAttribute("visibility") : "missing"
  };
});
if (topAsd.disabled && topAsd.text === "No recording available" && !topAsd.playing && !topAsd.hidden && topAsd.playhead === "hidden") {
  pass("switching to a murmur with no clip stops playback and shows a static diagram", topAsd);
} else fail("switching to a murmur with no clip stops playback and shows a static diagram", topAsd);

await selectMurmur("as");
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.viewerIsPlaying() && window.__heartSounds.viewerClipId() === "15" && window.__heartSounds.viewerTime() > 0.25, { timeout: 15000 });
const beforePause = await page.evaluate(() => window.__heartSounds.viewerTime());
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && !window.__heartSounds.viewerIsPlaying(), { timeout: 5000 });
await page.waitForTimeout(400);
const topPause = await page.evaluate((before) => {
  const btn = document.getElementById("mmSoundBtn");
  const label = btn && btn.querySelector(".mm-sound-label");
  const t = window.__heartSounds.viewerTime();
  return {
    text: label ? label.textContent.trim() : "",
    pressed: btn ? btn.getAttribute("aria-pressed") : null,
    playing: window.__heartSounds.viewerIsPlaying(),
    before,
    t,
    drift: Math.abs(t - before)
  };
}, beforePause);
if (topPause.text === "Play" && topPause.pressed === "false" && !topPause.playing && topPause.t > 0.2 && topPause.drift < 0.08) {
  pass("Pause freezes the playhead and keeps the place in the recording", topPause);
} else fail("Pause freezes the playhead and keeps the place in the recording", topPause);

await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.viewerIsPlaying(), { timeout: 8000 });
const resumed = await page.evaluate((pausedAt) => {
  const t = window.__heartSounds.viewerTime();
  return { t, pausedAt, stillAheadOrClose: t + 0.05 >= pausedAt };
}, topPause.t);
if (resumed.stillAheadOrClose) pass("Play resumes from the paused place", resumed);
else fail("Play resumes from the paused place", resumed);
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && !window.__heartSounds.viewerIsPlaying(), { timeout: 5000 });

await page.locator("#testToggle").click();
await page.waitForFunction(() => {
  const bar = document.getElementById("mmSoundBar");
  const ph = document.getElementById("mmPlayhead");
  return !!(bar && bar.hidden && ph && ph.getAttribute("visibility") === "hidden");
}, { timeout: 5000 });
const testHide = await page.evaluate(() => {
  const bar = document.getElementById("mmSoundBar");
  const ph = document.getElementById("mmPlayhead");
  return {
    hidden: !!(bar && bar.hidden),
    playhead: ph ? ph.getAttribute("visibility") : "missing",
    playing: window.__heartSounds && window.__heartSounds.viewerIsPlaying()
  };
});
if (testHide.hidden && testHide.playhead === "hidden" && !testHide.playing) {
  pass("Test yourself hides the sound bar and playhead", testHide);
} else fail("Test yourself hides the sound bar and playhead", testHide);
await page.locator("#testToggle").click();
await page.waitForFunction(() => {
  const bar = document.getElementById("mmSoundBar");
  return !!(bar && !bar.hidden);
}, { timeout: 5000 });

await page.locator("#hsLibrary .hs-play").first().click();
await page.waitForFunction(() => {
  const card = document.querySelector("#hsLibrary .hs-card.is-playing");
  const btn = card && card.querySelector(".hs-play");
  return !!(card && btn && btn.getAttribute("aria-pressed") === "true" && btn.textContent === "Pause");
}, { timeout: 8000 });
pass("Play starts a Listen clip and marks that card as playing");
await page.locator("#hsLibrary .hs-card.is-playing .hs-play").click();
await page.waitForFunction(() => !document.querySelector("#hsLibrary .hs-card.is-playing"), { timeout: 5000 });
pass("Pause clears the playing state");

await page.locator("#hsQuizStart").click();
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.quiz.on && document.getElementById("hsQuiz") && !document.getElementById("hsQuiz").hidden, { timeout: 8000 });

const quizLeak = await page.evaluate(() => {
  const quiz = window.__heartSounds.quiz;
  const clip = quiz.clip;
  const player = document.getElementById("hsQuizPlayer");
  const playBtn = document.getElementById("hsQuizPlay");
  const playerText = (player ? player.innerText : "") + (player ? player.outerHTML : "");
  const visibleIdentifying = [];
  document.querySelectorAll(".hs-card .hs-card-title, .hs-card .hs-label, .hs-card .hs-figure, .hs-card img, .hs-card .hs-diagram, .hs-card .hs-caption, .hs-card .hs-meta").forEach((el) => {
    const cs = getComputedStyle(el);
    const hidden = cs.display === "none" || cs.visibility === "hidden" || el.getAttribute("hidden") !== null;
    if (!hidden && el.getClientRects().length) visibleIdentifying.push((el.className || el.tagName) + ":" + (el.textContent || "").slice(0, 40));
  });
  const opts = [...document.querySelectorAll(".hs-quiz-opt")].map((b) => b.textContent.trim());
  return {
    on: quiz.on,
    answered: quiz.answered,
    playingCards: document.querySelectorAll(".hs-card.is-playing").length,
    targets: document.querySelectorAll(".hs-card.is-quiz-target").length,
    playerHasTitle: !!(clip && playerText.includes(clip.title)),
    playerHasFile: !!(clip && playerText.includes(clip.file)),
    playerHasLabel: !!(clip && clip.label && playerText.includes(clip.label)),
    playerHasImg: !!(player && player.querySelector("img, .hs-diagram")),
    playText: playBtn ? playBtn.textContent.trim() : "",
    playAria: playBtn ? playBtn.getAttribute("aria-label") : null,
    revealHidden: !!(document.getElementById("hsQuizReveal") && document.getElementById("hsQuizReveal").hidden),
    visibleIdentifying,
    optCount: opts.length,
    unique: new Set(opts).size === opts.length,
    promptLeak: /highlighted|hs-card-title/.test((document.querySelector(".hs-quiz-prompt") || {}).textContent || "")
  };
});
const playIsNeutral = quizLeak.playText === "Play clip" || quizLeak.playText === "Pause";
if (quizLeak.on && !quizLeak.answered && quizLeak.playingCards === 0 && quizLeak.targets === 0 &&
    !quizLeak.playerHasTitle && !quizLeak.playerHasFile && !quizLeak.playerHasLabel && !quizLeak.playerHasImg &&
    playIsNeutral && !quizLeak.playAria && quizLeak.revealHidden &&
    quizLeak.visibleIdentifying.length === 0 && quizLeak.optCount === 4 && quizLeak.unique) {
  pass("in quiz mode a neutral player is used and nothing reveals the clip before an answer is chosen", quizLeak);
} else fail("in quiz mode a neutral player is used and nothing reveals the clip before an answer is chosen", quizLeak);

await page.locator(".hs-quiz-opt").first().click();
const answered = await page.evaluate(() => {
  const fb = (document.getElementById("hsQuizFeedback") || {}).textContent || "";
  const next = document.getElementById("hsQuizNext");
  const reveal = document.getElementById("hsQuizReveal");
  return {
    fb: fb.length > 0,
    next: next && !next.hidden,
    marked: !!document.querySelector(".hs-quiz-opt.is-correct"),
    revealShown: reveal && !reveal.hidden && /hs-card-title|Library phonocardiogram|Timing diagram/.test(reveal.innerHTML)
  };
});
if (answered.fb && answered.next && answered.marked) pass("choosing an answer reveals the correct title and Next clip");
else fail("choosing an answer reveals the correct title and Next clip", answered);

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
const phone = await page.evaluate(() => {
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  const grid = document.querySelector(".hs-grid");
  const cols = grid ? getComputedStyle(grid).gridTemplateColumns : "";
  const oneCol = !grid || cols.split(" ").filter(Boolean).length === 1;
  const play = document.querySelector("#hsQuizPlay, .hs-play");
  const playH = play ? play.getBoundingClientRect().height : 0;
  const top = document.getElementById("mmSoundBtn");
  const topH = top ? top.getBoundingClientRect().height : 0;
  const topLabel = top && top.querySelector(".mm-sound-label");
  return { overflow, oneCol, playH, topH, topText: topLabel ? topLabel.textContent.trim() : "" };
});
if (!phone.overflow && phone.oneCol && phone.playH >= 40 && phone.topH >= 40 && phone.topText) {
  pass("on a phone, Listen cards are one column, play is large enough, and there is no overflow", phone);
} else fail("on a phone, Listen cards are one column, play is large enough, and there is no overflow", phone);

if (errors.length === 0) pass("no page errors"); else fail("no page errors", errors);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
