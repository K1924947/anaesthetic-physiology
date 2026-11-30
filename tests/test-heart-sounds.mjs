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
    /id="hsListen"/.test(pageHtml) && /id="testToggle"/.test(pageHtml) && !/id="hsQuizStart"/.test(pageHtml)) {
  pass("Cardiac Murmurs keeps its indexing status, has author credit, DeepBlue, CC BY-SA 4.0, unmodified and simulated-clip notes, and a Listen section without a second quiz");
} else fail("Cardiac Murmurs keeps its indexing status, has author credit, DeepBlue, CC BY-SA 4.0, unmodified and simulated-clip notes, and a Listen section without a second quiz");

const js = fs.readFileSync(path.join(root, "assets/heart-sounds.js"), "utf8");
const jsClips = [...js.matchAll(/file: "([^"]+\.mp3)"/g)].map((m) => m[1]);
const missingFiles = jsClips.filter((f) => !fs.existsSync(path.join(audioDir, f)));
if (jsClips.length === 23 && missingFiles.length === 0) pass("catalogue lists all 23 official MP3 filenames");
else fail("catalogue lists all 23 official MP3 filenames", { count: jsClips.length, missingFiles });

const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
if (/Cardiac_Murmurs/.test(sw) && /assets\/heart-sounds\.js/.test(sw) && /assets\/heart-sounds-sync\.js/.test(sw) &&
    /assets\/heart-sounds\.css/.test(sw) &&
    !sw.includes("assets/audio/heart-sounds") && /CACHE_VERSION = "20261129-13"/.test(sw)) {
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
await page.addInitScript(() => { try { localStorage.removeItem("physiolab-murmurs-volume"); } catch (e) {} });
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
    testToggle: !!(document.getElementById("testToggle")),
    noQuizMe: !document.getElementById("hsQuizStart"),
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
if (!state.overflow && state.testToggle && state.noQuizMe) pass("desktop view has no overflow, one Test yourself entry, and no separate Listen quiz");
else fail("desktop view has no overflow, one Test yourself entry, and no separate Listen quiz", state);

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

const vol = await page.evaluate(() => {
  const slider = document.getElementById("mmVolumeSlider");
  const label = document.querySelector(".mm-volume-label");
  const value = document.getElementById("mmVolumeValue");
  const icon = document.querySelector("#mmVolume .mm-volume-icon");
  return {
    present: !!slider,
    type: slider ? slider.type : null,
    label: label ? label.textContent.trim() : "",
    value: value ? value.textContent.trim() : "",
    aria: slider ? slider.getAttribute("aria-label") : null,
    icon: !!(icon && icon.querySelector("path")),
    minH: slider ? slider.getBoundingClientRect().height : 0,
    initial: window.__heartSounds && window.__heartSounds.getVolume()
  };
});
if (vol.present && vol.type === "range" && vol.label === "Volume" && vol.value === "100%" &&
    vol.aria === "Volume" && vol.icon && vol.minH >= 40 && vol.initial === 1) {
  pass("a Volume slider with icon, label and percent sits by the top player", vol);
} else fail("a Volume slider with icon, label and percent sits by the top player", vol);

await page.locator("#mmVolumeSlider").fill("40");
const volSet = await page.evaluate(() => {
  return {
    v: window.__heartSounds.getVolume(),
    stored: localStorage.getItem("physiolab-murmurs-volume"),
    ui: (document.getElementById("mmVolumeValue") || {}).textContent
  };
});
if (volSet.v === 0.4 && volSet.stored === "0.4" && volSet.ui === "40%") {
  pass("the volume slider sets the page level and remembers it", volSet);
} else fail("the volume slider sets the page level and remembers it", volSet);
await page.evaluate(() => window.__heartSounds.setVolume(1));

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
await page.waitForFunction(() => window.MurmurTool && window.MurmurTool.state && window.MurmurTool.state.test, { timeout: 8000 });
const round = await page.evaluate(() => {
  const t = window.MurmurTool.state.test;
  const keys = t.order.map((it) => it.type + ":" + it.id + ":" + (it.clip || ""));
  return {
    n: t.order.length,
    unique: new Set(keys).size === t.order.length,
    nLesion: t.order.filter((it) => it.type === "audio-lesion" || it.type === "diagram").length,
    nAudio: t.order.filter((it) => it.type.startsWith("audio")).length,
    nDiagram: t.order.filter((it) => it.type === "diagram").length,
    kicker: (document.querySelector(".explain-kicker") || {}).textContent || "",
    submit: !!(document.getElementById("tqSubmit") && document.getElementById("tqSubmit").disabled),
    barHidden: !!(document.getElementById("mmSoundBar") && document.getElementById("mmSoundBar").hidden),
    volumeVisible: !!(document.getElementById("mmVolume") && document.getElementById("mmVolume").getClientRects().length),
    playhead: (document.getElementById("mmPlayhead") || {}).getAttribute?.("visibility") || "missing"
  };
});
if (round.n >= 13 && round.unique && round.nLesion === 13 && round.nAudio >= 5 && /Question 1 of /.test(round.kicker) && round.submit && round.barHidden && round.volumeVisible && round.playhead === "hidden") {
  pass("merged test is a finite round with no repeats, Question n of N, and the top player hidden", round);
} else fail("merged test is a finite round with no repeats, Question n of N, and the top player hidden", round);

await page.evaluate(() => {
  const S = window.MurmurTool.state;
  let i = S.test.order.findIndex((it) => it.type === "audio-lesion" && it.clip === "15");
  if (i < 0) i = S.test.order.findIndex((it) => it.type.startsWith("audio"));
  S.test.i = i;
  window.MurmurTool.newQuestion();
  window.MurmurTool.refresh();
});
await page.waitForFunction(() => document.getElementById("tqSubmit") && document.querySelector(".predict-opts button"), { timeout: 5000 });

const strip = await page.evaluate(() => {
  const svg = document.getElementById("mmSvg");
  const text = svg ? svg.textContent : "";
  const opts = [...document.querySelectorAll(".predict-opts button")];
  const sub = document.getElementById("tqSubmit");
  return {
    hasS1: /S1/.test(text),
    hasS2orAbsent: /S2/.test(text) || /not heard/.test(text),
    noMurmurWord: !/Crescendo|Pansystolic|Rumble|Machinery/i.test(text),
    quizHead: !!document.getElementById("mmQuizHead"),
    play: !!(document.getElementById("tqPlay")),
    optCount: opts.length,
    unique: new Set(opts.map((b) => b.getAttribute("data-opt"))).size === opts.length,
    submitDisabled: !!(sub && sub.disabled),
    marked: !!document.querySelector(".predict-opts button.is-correct, .predict-opts button.is-wrong")
  };
});
if (strip.hasS1 && strip.hasS2orAbsent && strip.noMurmurWord && strip.quizHead && strip.play && strip.optCount === 4 && strip.unique && strip.submitDisabled && !strip.marked) {
  pass("audio questions show an S1/S2-only strip, four options, and a disabled Submit", strip);
} else fail("audio questions show an S1/S2-only strip, four options, and a disabled Submit", strip);

await page.locator(".predict-opts button").nth(0).click();
const selected = await page.evaluate(() => {
  const opts = [...document.querySelectorAll(".predict-opts button")];
  const first = opts[0];
  const sel = first && first.classList.contains("is-selected") && first.getAttribute("aria-pressed") === "true";
  const verdict = ((first && first.querySelector(".predict-verdict")) || {}).textContent || "";
  const sub = document.getElementById("tqSubmit");
  return {
    sel, verdict,
    submitOn: !!(sub && !sub.disabled),
    notMarked: !document.querySelector(".predict-opts button.is-correct, .predict-opts button.is-wrong")
  };
});
if (selected.sel && selected.verdict === "Selected" && selected.submitOn && selected.notMarked) {
  pass("clicking an answer selects it (tick and Selected) and does not submit", selected);
} else fail("clicking an answer selects it (tick and Selected) and does not submit", selected);

await page.locator(".predict-opts button").nth(1).click();
const changed = await page.evaluate(() => {
  const opts = [...document.querySelectorAll(".predict-opts button")];
  return {
    firstOff: opts[0].getAttribute("aria-pressed") === "false" && !opts[0].classList.contains("is-selected"),
    secondOn: opts[1].getAttribute("aria-pressed") === "true" && opts[1].classList.contains("is-selected")
  };
});
if (changed.firstOff && changed.secondOn) pass("the selected answer can be changed before Submit", changed);
else fail("the selected answer can be changed before Submit", changed);

await page.locator("#tqSubmit").click();
await page.waitForFunction(() => document.getElementById("tqNext"), { timeout: 5000 });
const after = await page.evaluate(() => {
  return {
    next: !!document.getElementById("tqNext"),
    noSubmit: !document.getElementById("tqSubmit"),
    marked: !!document.querySelector(".predict-opts button.is-correct"),
    done: window.MurmurTool.state.test.done
  };
});
if (after.next && after.noSubmit && after.marked && after.done === 1) pass("Submit marks the answer and shows Next", after);
else fail("Submit marks the answer and shows Next", after);

await page.evaluate(() => {
  const S = window.MurmurTool.state;
  S.test.i = S.test.order.length;
  window.MurmurTool.refresh();
});
const score = await page.evaluate(() => {
  const title = (document.querySelector(".explain-title") || {}).textContent || "";
  const body = (document.querySelector(".predict-score") || {}).textContent || "";
  return { title, body, restart: !!document.getElementById("tqRestart") };
});
if (score.title === "Finished" && /You scored /.test(score.body) && score.restart) pass("the round ends with a score and Restart", score);
else fail("the round ends with a score and Restart", score);

await page.locator("#tqRestart").click();
await page.waitForFunction(() => {
  const k = document.querySelector(".explain-kicker");
  return !!(k && /Question 1 of /.test(k.textContent));
}, { timeout: 8000 });
pass("Restart begins a new finite round");

await page.locator("#testToggle").click();
await page.waitForFunction(() => {
  const bar = document.getElementById("mmSoundBar");
  return !!(bar && !bar.hidden && !window.MurmurTool.state.test);
}, { timeout: 5000 });

await page.locator('.mm-btn[data-id="mr"]').click();
await page.waitForTimeout(200);
await page.locator('.mm-btn[data-id="as"]').click();
await page.waitForFunction(() => {
  const md = window.MurmurTool.model("as", "rest");
  const svg = document.getElementById("mmSvg");
  return !!(md.s2Absent && svg && /This recording happens to have no audible S2/.test(svg.textContent));
}, { timeout: 8000 });


const asModel = await page.evaluate(() => {
  const as = window.MurmurTool.model("as", "rest");
  const vsd = window.MurmurTool.model("vsd", "rest");
  const T = window.MurmurTool.T;
  const map = window.HeartSoundSync.clips["15"];
  const N = as.env.length;
  let tail = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N * T;
    if (t > as.ev.s2[1] + 0.04) tail = Math.max(tail, as.env[i]);
  }
  const note = [...document.querySelectorAll("#mmSvg text")].map((n) => n.textContent).join(" | ");
  return {
    asS2: as.ev.s2[1],
    textbookS2: 0.30,
    s2Absent: !!as.s2Absent,
    hasEnv: as.env.some((v) => v > 0.05),
    vsdHasMap: !!vsd.map,
    vsdHasEnv: vsd.env.some((v) => v > 0.05),
    sysFrac: map && map.sysFrac,
    asTail: tail,
    note
  };
});
if (asModel.s2Absent && asModel.hasEnv && !asModel.vsdHasMap && asModel.vsdHasEnv && asModel.asTail < 0.02 &&
    /S2 may be soft, single or absent in severe AS/.test(asModel.note)) {
  pass("AS diagram has a systolic diamond, no S2, no wrap speck, and the S2 note; unpaired VSD stays textbook", asModel);
} else fail("AS diagram has a systolic diamond, no S2, no wrap speck, and the S2 note; unpaired VSD stays textbook", asModel);

const shapes = await page.evaluate(() => {
  const T = window.MurmurTool.T;
  const N = window.MurmurTool.N;
  function band(env, t0, t1) {
    let max = 0, sum = 0, n = 0;
    for (let i = 0; i < N; i++) {
      const t = i / N * T;
      let tt = t;
      if (t1 > T && t < t1 - T) tt = t + T;
      if (tt >= t0 && tt <= t1) { max = Math.max(max, env[i]); sum += env[i]; n++; }
    }
    return { max, mean: n ? sum / n : 0 };
  }
  const ms = window.MurmurTool.model("ms", "rest");
  const ar = window.MurmurTool.model("ar", "rest");
  const mr = window.MurmurTool.model("mr", "rest");
  const pda = window.MurmurTool.model("pda", "rest");
  const ps = window.MurmurTool.model("ps", "rest");
  const as_ = window.MurmurTool.model("as", "rest");
  const midSys = (m) => {
    const a = m.ev.s1[1] + 0.04, b = m.ev.s2[1] - 0.04;
    return band(m.env, a, b);
  };
  const earlyDias = (m, dur) => band(m.env, m.ev.s2[1] + 0.02, m.ev.s2[1] + dur);
  const lateDias = (m) => band(m.env, T - 0.08, T + m.ev.s1[1]);
  return {
    msOs: ms.osT,
    msS2: ms.ev.s2[1],
    msSys: midSys(ms),
    msAfterOs: band(ms.env, ms.osT + 0.02, T + ms.ev.s1[1] - 0.01),
    msLate: lateDias(ms),
    msEarlyRumble: band(ms.env, ms.osT + 0.03, ms.osT + 0.12).mean,
    msPresys: band(ms.env, T - 0.06, T + ms.ev.s1[1] - 0.005).mean,
    arSys: midSys(ar),
    arEarly: earlyDias(ar, 0.12),
    arLate: lateDias(ar),
    mrSys: midSys(mr),
    mrDias: band(mr.env, mr.ev.s2[1] + 0.04, T - 0.02),
    pdaSys: midSys(pda),
    pdaDias: band(pda.env, pda.ev.s2[1] + 0.04, T - 0.04),
    psClick: ps.clickT,
    psS1: ps.ev.s1[1],
    psS2: ps.ev.s2[1],
    psSys: midSys(ps),
    psSplit: ps.split,
    asWarp: as_.warp && as_.warp.s2d,
    mrWarpActive: !!(mr.warp && mr.warp.active),
    mrSysFrac: window.HeartSoundSync.clips["09"] && window.HeartSoundSync.clips["09"].sysFrac,
    evAligned: Math.abs(mr.ev.s2[1] - (mr.ev.s1[1] + window.HeartSoundSync.clips["09"].sysFrac * T)) < 0.003
  };
});
const msOk = shapes.msOs > shapes.msS2 && shapes.msSys.max < 0.02 && shapes.msAfterOs.max > 0.15 &&
  shapes.msPresys > shapes.msEarlyRumble;
const arOk = shapes.arSys.max < 0.02 && shapes.arEarly.max > 0.15 && shapes.arLate.max < 0.05;
const mrOk = shapes.mrSys.mean > 0.4 && shapes.mrDias.max < 0.02 && shapes.evAligned;
const pdaOk = shapes.pdaSys.max > 0.15 && shapes.pdaDias.max > 0.15;
const psOk = shapes.psClick > shapes.psS1 && shapes.psClick < shapes.psS2 && shapes.psSys.max > 0.15 && shapes.psSplit === 0;
if (msOk && arOk && mrOk && pdaOk && psOk) pass("phonocardiogram shapes match the library or textbook pattern, with events aligned to measured S1/S2", shapes);
else fail("phonocardiogram shapes match the library or textbook pattern, with events aligned to measured S1/S2", { msOk, arOk, mrOk, pdaOk, psOk, shapes });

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

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
const phone = await page.evaluate(() => {
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  const grid = document.querySelector(".hs-grid");
  const cols = grid ? getComputedStyle(grid).gridTemplateColumns : "";
  const oneCol = !grid || cols.split(" ").filter(Boolean).length === 1;
  const play = document.querySelector(".hs-play");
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
