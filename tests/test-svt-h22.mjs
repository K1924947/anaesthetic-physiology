import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
const { chromium } = pkg;
const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8770";
const SHOT = process.env.SHOT || "";
let bad = 0;
const ok = (c, n, x) => { console.log((c ? "PASS " : "FAIL ") + n, x === undefined ? "" : JSON.stringify(x)); if (!c) bad++; };
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; page.on("pageerror", e => errs.push(e.message));
await page.goto(BASE + "/Resus_Scenarios" + (BASE.includes("127.0.0.1") ? ".html" : ""), { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__scn && window.__scn.all);
await page.evaluate(() => window.__scn.start("h22"));
await page.waitForTimeout(800);
const r = await page.evaluate(() => {
  const m = window.monitor, out = [];
  const sweep = (b) => {
    const s = b.s, q = s.qrs.filter(t => t > 0.5 && t < 9.5).sort((a, b) => a - b);
    const pts = b.pts; const at = t => pts[Math.round(t * 500)][1];
    // morphology: mean of window +-0.1 s around R; peak sign; QRS width where |v|>0.08 around R
    const tR = q[2]; let mx = -9, mn = 9;
    for (let t = tR - 0.1; t <= tR + 0.1; t += 0.002) { const v = at(t); mx = Math.max(mx, v); mn = Math.min(mn, v); }
    let on = tR, off = tR; while (Math.abs(at(on)) > 0.08 && on > tR - 0.2) on -= 0.002; while (Math.abs(at(off)) > 0.08 && off < tR + 0.2) off += 0.002;
    // isoelectric gap before the next QRS: longest run with |v|<0.06 between tR+0.1 and next R
    let run = 0, best = 0; for (let t = tR + 0.1; t < q[3] - 0.04; t += 0.002) { if (Math.abs(at(t)) < 0.06) { run += 0.002; best = Math.max(best, run); } else run = 0; }
    let pS = 9; for (let t = tR + 0.035; t <= tR + 0.07; t += 0.002) pS = Math.min(pS, at(t));
    let preP = -9; for (let t = tR - 0.1; t <= tR - 0.035; t += 0.002) preP = Math.max(preP, at(t));
    return { pS: +pS.toFixed(2), preP: +preP.toFixed(2), rate: s.measure.rate, max: +mx.toFixed(2), min: +mn.toFixed(2), qrs: +(off - on).toFixed(3), gap: +best.toFixed(3), lock: s.lock };
  };
  out.push(sweep({ s: m.lastSig, pts: m.cur }));
  for (let i = 0; i < 6; i++) out.push(sweep(m.build(m.locked(m.spec), false, Math.floor(Math.random() * 2e9))));
  return { gen: m.spec.gen, sweeps: out, hr: window.__scn.sim.sig.measure.rate };
});
ok(r.gen === "svt", "h22 uses the narrow SVT generator", r.gen);
ok(r.sweeps.every(s => s.rate >= 176 && s.rate <= 184), "rate about 180 on every sweep", r.sweeps.map(s => s.rate));
ok(r.sweeps.every(s => s.max > 0.9 && s.min > -0.45), "tall upright narrow R in II on every sweep", r.sweeps.map(s => [s.max, s.min]));
ok(r.sweeps.every(s => s.qrs >= 0.02 && s.qrs < 0.12), "QRS under 120 ms", r.sweeps.map(s => s.qrs));
ok(r.sweeps.every(s => s.gap <= 0.08), "short or absent baseline before next QRS (T runs on)", r.sweeps.map(s => s.gap));
ok(r.sweeps.every(s => s.pS < -0.12), "pseudo-S (retrograde P) at the end of each QRS", r.sweeps.map(s => s.pS));
ok(r.sweeps.every(s => s.preP < 0.26), "no upright P before the QRS (only the merged T tail)", r.sweeps.map(s => s.preP));
ok(r.hr >= 176 && r.hr <= 184, "monitor HR about 180", r.hr);
// VT case keeps one shape across sweeps
for (const id of ["h7"]) {
  await page.evaluate(i => window.__scn.start(i), id);
  await page.waitForTimeout(300);
  const v = await page.evaluate(() => { const m = window.monitor, L = [m.lastSig.lock]; for (let i = 0; i < 8; i++) L.push(m.build(m.locked(m.spec), false, Math.floor(Math.random() * 2e9)).s.lock); return { gen: m.spec.gen, L }; });
  ok(v.gen === "vt" && v.L.every(x => x.type === v.L[0].type && x.rate === v.L[0].rate), "VT case " + id + " keeps one QRS shape and rate across sweeps", v.L[0]);
}
// amiodarone feedback in h22
await page.evaluate(() => window.__scn.start("h22"));
await page.evaluate(() => window.__scn.act("amio300"));
await page.waitForTimeout(300);
const fb = await page.evaluate(() => { const l = window.__scn.sim.log; return JSON.stringify(l[l.length - 1] || {}); });
ok(/Not first line here/.test(fb + await page.content()), "amiodarone feedback explains the stable narrow regular branch");
ok(!/same wide complexes|aberran/i.test(fb + await page.evaluate(() => document.getElementById("scnStage").innerText)), "no aberrancy or wide-complex wording in the case");
const nv = await page.evaluate(() => { const n = document.querySelector(".scn-under-review"); const st = document.getElementById("scnStage"); return n && n.offsetParent !== null && /Under review/.test(n.textContent) && !!n.querySelector("svg") && !st.classList.contains("hidden"); });
ok(nv, "Under review notice with icon is visible in the scenario view");
ok(errs.length === 0, "no page errors", errs);
if (SHOT) {
  await page.evaluate(() => window.__scn.start("h22"));
  await page.waitForTimeout(12500);
  await (await page.$("#scnMonitor")).screenshot({ path: SHOT });
  console.log("shot", SHOT);
}
await browser.close();
process.exit(bad ? 1 : 0);
