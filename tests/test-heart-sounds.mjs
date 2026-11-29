// Heart Sounds library page: files, licence, player, quiz, catalogue.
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

const pageHtml = fs.readFileSync(path.join(root, "Heart_Sounds.html"), "utf8");
if (/noindex/i.test(pageHtml) && /Judge/.test(pageHtml) && /Mangrulkar/.test(pageHtml) &&
    /deepblue\.lib\.umich\.edu\/handle\/2027\.42\/120554/.test(pageHtml) &&
    /creativecommons\.org\/licenses\/by-sa\/4\.0/.test(pageHtml) &&
    /unmodified/.test(pageHtml) && /simulated/.test(pageHtml) && /computer-generated/.test(pageHtml)) {
  pass("page has noindex, author credit, DeepBlue link, CC BY-SA 4.0, unmodified note and simulated-clip note");
} else fail("page has noindex, author credit, DeepBlue link, CC BY-SA 4.0, unmodified note and simulated-clip note");

const js = fs.readFileSync(path.join(root, "assets/heart-sounds.js"), "utf8");
const jsClips = [...js.matchAll(/file: "([^"]+\.mp3)"/g)].map((m) => m[1]);
const missingFiles = jsClips.filter((f) => !fs.existsSync(path.join(audioDir, f)));
if (jsClips.length === 23 && missingFiles.length === 0) pass("catalogue lists all 23 official MP3 filenames");
else fail("catalogue lists all 23 official MP3 filenames", { count: jsClips.length, missingFiles });

const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
if (/Heart_Sounds/.test(sw) && /assets\/heart-sounds\.js/.test(sw) && /assets\/heart-sounds\.css/.test(sw) &&
    !sw.includes("assets/audio/heart-sounds") && /CACHE_VERSION = "20261129-7"/.test(sw)) {
  pass("service worker precaches the page and scripts, but not the audio");
} else fail("service worker precaches the page and scripts, but not the audio");

const cardiac = fs.readFileSync(path.join(root, "cardiac.html"), "utf8");
const learn = fs.readFileSync(path.join(root, "learn.html"), "utf8");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (/href="Heart_Sounds"/.test(cardiac) && /Eight tools are live/.test(cardiac) &&
    /8 tools/.test(learn) && /8 tools/.test(home)) {
  pass("Heart Sounds is on the Cardiac hub, and Home and Learn say 8 tools");
} else fail("Heart Sounds is on the Cardiac hub, and Home and Learn say 8 tools");

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (err) => errors.push("pageerror: " + err.message));
page.on("console", (msg) => { if (msg.type() === "error") errors.push("console.error: " + msg.text()); });

await page.goto(BASE + "/Heart_Sounds.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.clips.length === 23, { timeout: 10000 });

const state = await page.evaluate(() => {
  const cards = [...document.querySelectorAll(".hs-card")];
  const groups = [...document.querySelectorAll(".hs-group-title")].map((el) => el.textContent.trim());
  const credit = (document.querySelector(".hs-credit") || {}).innerText || "";
  const robots = (document.querySelector('meta[name="robots"]') || {}).content || "";
  const diagrams = document.querySelectorAll(".hs-diagram").length;
  const images = document.querySelectorAll(".hs-figure img").length;
  const plays = document.querySelectorAll(".hs-play").length;
  const loops = document.querySelectorAll(".hs-loop").length;
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  return {
    cards: cards.length,
    groups,
    creditHasJudge: /Richard D\. Judge/.test(credit) && /Rajesh Mangrulkar/.test(credit),
    creditHasLicence: /Creative Commons Attribution-ShareAlike 4.0/.test(credit),
    robots,
    diagrams,
    images,
    plays,
    loops,
    overflow,
    quizStart: !!(document.getElementById("hsQuizStart"))
  };
});
if (state.cards === 23 && state.groups.includes("Normal and splits") && state.groups.includes("Extra sounds") &&
    state.groups.includes("Systolic murmurs") && state.groups.includes("Diastolic murmurs")) {
  pass("page renders 23 cards in the four named groups", state.groups);
} else fail("page renders 23 cards in the four named groups", state);
if (state.creditHasJudge && state.creditHasLicence && /noindex/i.test(state.robots)) {
  pass("visible credit names the authors and CC BY-SA 4.0, and the page is noindex");
} else fail("visible credit names the authors and CC BY-SA 4.0, and the page is noindex", state);
if (state.images === 21 && state.diagrams === 2 && state.plays === 23 && state.loops === 23 && !state.overflow && state.quizStart) {
  pass("21 library diagrams, 2 added timing diagrams, play and loop on every card, no desktop overflow");
} else fail("21 library diagrams, 2 added timing diagrams, play and loop on every card, no desktop overflow", state);

await page.locator(".hs-play").first().click();
await page.waitForFunction(() => {
  const card = document.querySelector(".hs-card.is-playing");
  const btn = card && card.querySelector(".hs-play");
  return !!(card && btn && btn.getAttribute("aria-pressed") === "true" && btn.textContent === "Pause");
}, { timeout: 8000 });
pass("Play starts the first clip and marks the card as playing");
await page.locator(".hs-card.is-playing .hs-play").click();
await page.waitForFunction(() => !document.querySelector(".hs-card.is-playing"), { timeout: 5000 });
pass("Pause stops playback");

await page.locator("#hsQuizStart").click();
const quiz = await page.evaluate(() => {
  const box = document.getElementById("hsQuiz");
  const opts = [...document.querySelectorAll(".hs-quiz-opt")].map((b) => b.textContent.trim());
  const hiddenOthers = document.body.querySelector("#hsBody").classList.contains("is-quizing");
  const target = document.querySelector(".hs-card.is-quiz-target");
  return {
    visible: box && !box.hidden,
    optCount: opts.length,
    unique: new Set(opts).size === opts.length,
    quizing: hiddenOthers,
    hasTarget: !!target,
    nameHiddenFromPrompt: !/hs-card-title/.test((document.querySelector(".hs-quiz-prompt") || {}).textContent || "")
  };
});
if (quiz.visible && quiz.optCount === 4 && quiz.unique && quiz.quizing && quiz.hasTarget) {
  pass("Quiz me opens a 4-option quiz on a highlighted clip", quiz);
} else fail("Quiz me opens a 4-option quiz on a highlighted clip", quiz);

await page.locator(".hs-quiz-opt").first().click();
const answered = await page.evaluate(() => {
  const fb = (document.getElementById("hsQuizFeedback") || {}).textContent || "";
  const next = document.getElementById("hsQuizNext");
  return { fb: fb.length > 0, next: next && !next.hidden, marked: !!document.querySelector(".hs-quiz-opt.is-correct") };
});
if (answered.fb && answered.next && answered.marked) pass("choosing an answer reveals the correct title and Next clip");
else fail("choosing an answer reveals the correct title and Next clip", answered);

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
const phone = await page.evaluate(() => {
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  const cols = getComputedStyle(document.querySelector(".hs-grid")).gridTemplateColumns;
  const oneCol = cols.split(" ").filter(Boolean).length === 1;
  const playH = document.querySelector(".hs-play").getBoundingClientRect().height;
  return { overflow, oneCol, playH };
});
if (!phone.overflow && phone.oneCol && phone.playH >= 40) pass("on a phone, cards are one column, play is large enough, and there is no overflow", phone);
else fail("on a phone, cards are one column, play is large enough, and there is no overflow", phone);

if (errors.length === 0) pass("no page errors"); else fail("no page errors", errors);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
