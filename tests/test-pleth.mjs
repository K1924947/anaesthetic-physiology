import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
const { chromium } = pkg;
const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8771";
const SHOT = process.env.SHOT || "";
let bad = 0;
const ok = (c, n, x) => { console.log((c ? "PASS " : "FAIL ") + n, x === undefined ? "" : JSON.stringify(x)); if (!c) bad++; };
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; page.on("pageerror", e => errs.push(e.message));
await page.goto(BASE + "/Resus_Scenarios" + (BASE.includes("127.0.0.1") ? ".html" : ""), { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__scn && window.__scn.all);
for (const id of ["h22", "s6", "s3", "h7"]) {
  await page.evaluate(i => { window.__scn.start(i); window.__scn.act("spo2Probe"); }, id);
  await page.waitForFunction(() => window.monitor && window.monitor.t > 0.5 && window.__scn.sim.plethLane && window.__scn.sim.plethLane.cur.length, null, { timeout: 15000 });
  // force a wrap by advancing the clock to the end of the window
  const r = await page.evaluate(async () => {
    const m = window.monitor, L = window.__scn.sim.plethLane;
    const before = L.cur.slice();
    const pre = before.length;
    m.t = m.win - 0.02;
    await new Promise(res => setTimeout(res, 400));
    const after = L.cur, old = L.old;
    const endOld = old.filter(p => p[0] <= m.win).slice(-1)[0][1], start = after[0][1];
    // per-beat check in the new sweep
    const beats = m.beats.filter(b => b[0] > 0.3 && b[0] < m.win - 1.2);
    const at = t => { const i = Math.round(t / (m.win / (after.length - 1))); return after[Math.max(0, Math.min(after.length - 1, i))][1]; };
    const peaks = beats.map((b, i) => { const nx = (m.beats.find(c => c[0] > b[0] + 0.01) || [b[0] + 0.6])[0]; let best = -1, bt = 0; for (let x = 0; x < Math.min(0.6, nx - b[0] + 0.15); x += 0.01) { const v = at(b[0] + x); if (v > best) { best = v; bt = x; } } return [+(bt).toFixed(2), +best.toFixed(2)]; });
    // monotonic segments: count local maxima per beat interval (peak + dicrotic hump allowed = max 2)
    let maxPerBeat = 0;
    for (let i = 0; i + 1 < beats.length; i++) { let n = 0, prev = at(beats[i][0]), dir = 0; for (let x = beats[i][0] + 0.01; x < beats[i + 1][0]; x += 0.01) { const v = at(x); const d = v > prev + 1e-4 ? 1 : v < prev - 1e-4 ? -1 : dir; if (dir === 1 && d === -1) n++; dir = d; prev = v; } maxPerBeat = Math.max(maxPerBeat, n); }
    // after a vitals refresh the drawn sweep must not change
    const snap = JSON.stringify(L.cur.slice(0, 50)), oldLen = L.old.length;
    if (typeof syncSweepLanes === "function") syncSweepLanes(window.__scn.sim);
    const stable = snap === JSON.stringify(L.cur.slice(0, 50)) && L.old.length === oldLen;
    return { jump: +Math.abs(endOld - start).toFixed(3), peaks, maxPerBeat, stable, max: Math.max(...after.map(p => p[1])) };
  });
  ok(r.jump < 0.06, id + ": no step at the sweep gap", r.jump);
  ok(r.peaks.every(p => p[0] >= 0.2 && p[0] <= 0.42), id + ": pulse peak 0.2 to 0.42 s after each R", r.peaks.slice(0, 4));
  ok(r.maxPerBeat <= 2, id + ": at most a peak and one dicrotic hump per beat", r.maxPerBeat);
  ok(r.stable, id + ": vitals refresh does not redraw or wipe the pleth");
  ok(r.max < 1.05, id + ": fits the lane", r.max);
}
{
  await page.evaluate(() => window.__scn.start("h22"));
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const v0 = monitor.beatsV, c0 = JSON.stringify(monitor.cur.slice(0, 400)); window.__scn.act("spo2Probe"); window.__scn.act("pads"); return { same: v0 === monitor.beatsV, drawn: c0 === JSON.stringify(monitor.cur.slice(0, 400)) }; });
  ok(r.same && r.drawn, "attaching the probe or pads does not splice a new recording into the sweep", r);
}
ok(errs.length === 0, "no page errors", errs);
if (SHOT) {
  await page.evaluate((SID) => { window.__scn.start(SID); window.__scn.act("spo2Probe"); }, process.env.SHOT_ID || "h22");
  await page.waitForTimeout(12500);
  const h = await page.$("#scnDefib") || await page.$("#scnMonitor");
  await h.screenshot({ path: SHOT }); console.log("shot", SHOT);
}
await browser.close();
process.exit(bad ? 1 : 0);
