// Real-browser check that the murmur playhead stays tied to the recording
// for at least 60 s and across several loops, plus pause/resume and murmur switch.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-heart-sound-tied.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8820";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "shots/murmurs-audio");
fs.mkdirSync(outDir, { recursive: true });

const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra ? JSON.stringify(extra) : ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra ? JSON.stringify(extra) : ""); }

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu", "--autoplay-policy=no-user-gesture-required"]
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (err) => errors.push("pageerror: " + err.message));
page.on("console", (msg) => { if (msg.type() === "error") errors.push("console.error: " + msg.text()); });

await page.goto(BASE + "/Cardiac_Murmurs.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__heartSounds && window.HeartSoundSync && window.MurmurTool, { timeout: 15000 });

async function selectMurmur(id) {
  await page.locator('.mm-btn[data-id="' + id + '"]').click();
}

await selectMurmur("as");
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.viewerIsPlaying() && window.__heartSounds.viewerClipId() === "15", { timeout: 20000 });

// Collect S1 crossings for `ms` milliseconds, optionally seeking first.
async function collect(ms, seekTo) {
  return page.evaluate(async ({ ms, seekTo }) => {
    const hs = window.__heartSounds;
    const sync = window.HeartSoundSync;
    const T = window.MurmurTool.T;
    const id = hs.viewerClipId();
    const clip = sync.clips[id];
    const s1Model = id === "13" ? 0.025 : 0.03;
    const s2Model = clip.s2 ? 0.30 : null;
    const loopLen = clip.loopEnd - clip.loopStart;
    function wrapDist(a, b) {
      let d = Math.abs(a - b);
      if (loopLen > 0) d = Math.min(d, Math.abs((a + loopLen) - b), Math.abs(a - (b + loopLen)));
      return d;
    }
    function nearestS1(t) {
      const w = sync.wrapTime(t, clip);
      let best = Infinity, which = null;
      for (let i = 0; i < clip.s1.length; i++) {
        const s = clip.s1[i];
        if (s < clip.loopStart - 0.05 || s > clip.loopEnd + 0.05) continue;
        const d = wrapDist(w, s);
        if (d < best) { best = d; which = s; }
      }
      // also compare against loop-wrapped first/last S1
      const first = clip.s1.find((s) => s >= clip.loopStart) ?? clip.s1[0];
      const last = [...clip.s1].reverse().find((s) => s <= clip.loopEnd) ?? clip.s1[clip.s1.length - 1];
      const wrappedLast = clip.loopStart + (last - (clip.loopStart - (clip.loopEnd - last) === last ? 0 : 0));
      // distance from w just after loopStart to first, or just before loopEnd to last, already covered
      void wrappedLast;
      void first;
      return { which, err: best };
    }
    function phaseDist(mt) {
      let d = mt - s1Model;
      const half = T / 2;
      if (d > half) d -= T;
      if (d < -half) d += T;
      return d;
    }
    if (seekTo != null && hs.seekViewer) hs.seekViewer(seekTo);
    const crossings = [];
    const frames = [];
    let lastMt = null, lastT = null, lastAt = null;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function tick() {
        const t = hs.viewerTime();
        const mt = window.MurmurTool.audioModelTime();
        const now = performance.now();
        if (mt != null && lastMt != null) {
          const a = phaseDist(lastMt);
          const b = phaseDist(mt);
          if (a <= 0 && b >= 0 && (b - a) < T / 2 && (now - lastAt) < 80) {
            const frac = (b === a) ? 0 : (-a) / (b - a);
            const tS1 = lastT + frac * (t - lastT);
            const n = nearestS1(tS1);
            crossings.push({
              t: +tS1.toFixed(4),
              nearest: n.which,
              errMs: +(n.err * 1000).toFixed(2),
              wall: +(now - t0).toFixed(0)
            });
          }
        }
        lastMt = mt;
        lastT = t;
        lastAt = now;
        if (frames.length < 8 || now - t0 > ms - 20) {
          frames.push({ t, mt, playing: hs.viewerIsPlaying() });
        }
        if (now - t0 >= ms) resolve();
        else requestAnimationFrame(tick);
      }
      tick();
    });
    const errs = crossings.map((c) => c.errMs);
    const maxErr = errs.length ? Math.max.apply(null, errs) : 999;
    return {
      id,
      latency: hs.viewerLatency ? hs.viewerLatency() : 0,
      crossings: crossings.length,
      maxErr,
      meanErr: errs.length ? errs.reduce((s, x) => s + x, 0) / errs.length : 999,
      first: crossings[0] || null,
      last: crossings[crossings.length - 1] || null,
      all: crossings,
      frames,
      playing: hs.viewerIsPlaying(),
      elapsed: performance.now() - t0
    };
  }, { ms, seekTo });
}

// Several forced loop crossings
const loops = [];
for (let i = 0; i < 5; i++) {
  const clip = await page.evaluate(() => window.HeartSoundSync.clips["15"]);
  const r = await collect(2500, clip.loopEnd - 1.2);
  loops.push({ i, crossings: r.crossings, maxErr: r.maxErr, meanErr: r.meanErr, last: r.last, first: r.first, elapsed: r.elapsed });
  console.log("loop", i, "crossings", r.crossings, "maxErr", r.maxErr);
}

const loopMax = Math.max(0, ...loops.map((l) => (l.crossings ? l.maxErr : 0)));
const loopCross = loops.reduce((s, l) => s + l.crossings, 0);
if (loopCross >= 5 && loopMax < 30) pass("drawn S1 stays within 30 ms across several forced loops", { loopCross, loopMax, loops: loops.map((l) => ({ i: l.i, crossings: l.crossings, maxErr: l.maxErr })) });
else fail("drawn S1 stays within 30 ms across several forced loops", { loopCross, loopMax, loops });

// Pause, freeze, resume
await page.evaluate(() => window.__heartSounds.seekViewer(10));
await page.waitForTimeout(400);
const beforePause = await page.evaluate(() => window.__heartSounds.viewerTime());
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && !window.__heartSounds.viewerIsPlaying(), { timeout: 5000 });
await page.waitForTimeout(500);
const paused = await page.evaluate((before) => {
  const t1 = window.__heartSounds.viewerTime();
  return { before, t1, drift: Math.abs(t1 - before), playing: window.__heartSounds.viewerIsPlaying() };
}, beforePause);
if (!paused.playing && paused.t1 > 8 && paused.drift < 0.08) pass("pause freezes the playhead", paused);
else fail("pause freezes the playhead", paused);
await page.locator("#mmSoundBtn").click();
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.viewerIsPlaying(), { timeout: 8000 });
const afterResume = await collect(2500, null);
if (afterResume.playing && afterResume.maxErr < 30 && afterResume.crossings >= 1) {
  pass("after resume, drawn S1 stays within 30 ms", { maxErr: afterResume.maxErr, crossings: afterResume.crossings, first: afterResume.first });
} else fail("after resume, drawn S1 stays within 30 ms", afterResume);

// 60 s continuous stretch that includes a natural loop
const clip15 = await page.evaluate(() => window.HeartSoundSync.clips["15"]);
const longRun = await collect(60000, clip15.loopEnd - 8);
const longLog = {
  elapsed: longRun.elapsed,
  crossings: longRun.crossings,
  maxErr: longRun.maxErr,
  meanErr: longRun.meanErr,
  latency: longRun.latency,
  first: longRun.first,
  last: longRun.last,
  playing: longRun.playing
};
console.log("60s run", JSON.stringify(longLog));
if (longRun.playing && longRun.elapsed >= 59000 && longRun.crossings >= 20 && longRun.maxErr < 30) {
  pass("drawn S1 stays within 30 ms over 60 s of playback including a loop", longLog);
} else fail("drawn S1 stays within 30 ms over 60 s of playback including a loop", longLog);

// Switch murmur while playing
await selectMurmur("mr");
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.viewerIsPlaying() && window.__heartSounds.viewerClipId() === "09", { timeout: 20000 });
const switched = await collect(2500, null);
if (switched.id === "09" && switched.playing && switched.crossings >= 1 && switched.maxErr < 30) {
  pass("switching to MR keeps the playhead within 30 ms of that clip's S1", { maxErr: switched.maxErr, crossings: switched.crossings });
} else fail("switching to MR keeps the playhead within 30 ms of that clip's S1", switched);

// Screenshot of the tied viewer mid-play
await selectMurmur("as");
await page.waitForFunction(() => window.__heartSounds && window.__heartSounds.viewerIsPlaying() && window.__heartSounds.viewerClipId() === "15", { timeout: 20000 });
await page.evaluate(() => window.__heartSounds.seekViewer(4));
await page.waitForTimeout(400);
const shot = path.join(outDir, "top-tied.png");
const card = page.locator(".graph-card");
await card.scrollIntoViewIfNeeded();
await card.screenshot({ path: shot });
if (fs.existsSync(shot) && fs.statSync(shot).size > 1000) pass("wrote top-tied.png", { bytes: fs.statSync(shot).size });
else fail("wrote top-tied.png", { exists: fs.existsSync(shot) });

const log = {
  when: new Date().toISOString(),
  loops,
  pause: paused,
  afterResume: { maxErr: afterResume.maxErr, crossings: afterResume.crossings, meanErr: afterResume.meanErr, all: afterResume.all },
  longRun: { ...longLog, all: longRun.all },
  switched: { id: switched.id, maxErr: switched.maxErr, crossings: switched.crossings, meanErr: switched.meanErr, all: switched.all },
  errors
};
fs.writeFileSync(path.join(outDir, "sync-log.json"), JSON.stringify(log, null, 2));
console.log("wrote", path.join(outDir, "sync-log.json"));

if (errors.length === 0) pass("no page errors"); else fail("no page errors", errors);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
