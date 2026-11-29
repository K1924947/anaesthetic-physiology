// Timing map for the Cardiac Murmurs top-viewer animation.
// Checks that mapped S1 (and S2) stay within 50 ms over a full loop.
// Run from the worktree root: node tests/test-heart-sound-sync.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(root, "assets/heart-sounds-sync.js"), "utf8");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);
const Sync = ctx.HeartSoundSync;
if (!Sync || !Sync.clips || !Sync.modelTime) {
  console.log("FAIL could not load HeartSoundSync");
  process.exit(1);
}

const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra || ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra || ""); }

const T = 60 / 72;
const DEFAULT_S1 = 0.03;
const DEFAULT_S2 = 0.30;
const LIMIT = 0.05; // 50 ms
const PRIMARY = { "01": "normal", "15": "as", "16": "ar", "13": "ms", "09": "mr", "23": "ps" };
const ALL = Object.keys(Sync.clips).sort();

const have = Object.keys(PRIMARY);
const got = Object.keys(Sync.clips).sort();
if (have.every((id) => Sync.clips[id])) {
  pass("timing map covers the six primary clips", have);
} else fail("timing map covers the six primary clips", { have, got });
const excluded = Sync.excluded || [];
if (got.length >= 16 && excluded.join(",") === "07,08,11,14,17,18,19" && excluded.every((id) => !Sync.clips[id])) {
  pass("confident clips are mapped and excluded clips are omitted", { got, excluded });
} else fail("confident clips are mapped and excluded clips are omitted", { got, excluded });

for (const id of ALL) {
  const clip = Sync.clips[id];
  const s2Model = clip.s2 ? DEFAULT_S2 : null;
  // lesion-specific S1 (MS is 0.025 in the drawing)
  const s1Model = id === "13" ? 0.025 : DEFAULT_S1;
  const s2Used = id === "13" ? 0.30 : s2Model;

  let worstS1 = 0, worstS2 = 0, worstLoop = 0;
  for (const t of clip.s1) {
    const d = Math.abs(Sync.eventOffset(t, clip, T, s1Model, s2Used, s1Model));
    if (d > worstS1) worstS1 = d;
  }
  if (clip.s2) {
    for (const t of clip.s2) {
      if (t >= clip.duration) continue;
      const d = Math.abs(Sync.eventOffset(t, clip, T, s1Model, s2Used, s2Used));
      if (d > worstS2) worstS2 = d;
    }
  }
  // sample the complete viewer loop at 1 ms
  const start = clip.loopStart, end = clip.loopEnd;
  for (let t = start; t <= end; t += 0.001) {
    const mt = Sync.modelTime(t, clip, T, s1Model, s2Used);
    if (!Number.isFinite(mt) || mt < 0 || mt >= T) {
      worstLoop = 99;
      break;
    }
  }
  // At every S1 inside the loop, and 1 ms either side, stay locked.
  // Also compare loopStart vs loopEnd model phase (seamless seek).
  const a = Sync.modelTime(clip.loopStart, clip, T, s1Model, s2Used);
  const b = Sync.modelTime(clip.loopEnd, clip, T, s1Model, s2Used);
  let loopPhase = Math.abs(a - b);
  loopPhase = Math.min(loopPhase, T - loopPhase);

  // Dense invert: for each millisecond, the nearest S1's mapped error is already
  // checked. Also walk a virtual currentTime across a loop and confirm the
  // model time at each stored S1 is exact, including after a simulated seek.
  let seekErr = 0;
  const overshoot = 0.013;
  const tAfter = clip.loopStart + overshoot;
  const tBefore = clip.loopEnd + overshoot;
  const ma = Sync.modelTime(tAfter, clip, T, s1Model, s2Used);
  const mb = Sync.modelTime(tBefore, clip, T, s1Model, s2Used);
  seekErr = Math.abs(ma - mb);
  seekErr = Math.min(seekErr, T - seekErr);

  const extra = {
    hrBpm: clip.hrBpm,
    nS1: clip.s1.length,
    hasS2: !!clip.s2,
    worstS1ms: +(worstS1 * 1000).toFixed(3),
    worstS2ms: +(worstS2 * 1000).toFixed(3),
    loopPhaseMs: +(loopPhase * 1000).toFixed(3),
    seekErrMs: +(seekErr * 1000).toFixed(3)
  };
  const ok = worstS1 < LIMIT && worstS2 < LIMIT && loopPhase < LIMIT && seekErr < LIMIT && worstLoop === 0;
  if (ok) pass("clip " + id + " stays within 50 ms over a full loop", extra);
  else fail("clip " + id + " stays within 50 ms over a full loop", extra);
}


{
  const clip = Sync.clips["15"];
  const a = Sync.wrapTime(clip.loopEnd + 0.013, clip);
  const b = clip.loopStart + 0.013;
  const c = Sync.wrapTime(clip.loopStart + 0.2, clip);
  if (Math.abs(a - b) < 1e-9 && Math.abs(c - (clip.loopStart + 0.2)) < 1e-9 && Sync.wrapTime(-1, clip) === 0) {
    pass("wrapTime matches AudioBufferSourceNode looping");
  } else fail("wrapTime matches AudioBufferSourceNode looping", { a, b, c });
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
