import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8770";
const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra || ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra || ""); }

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__scn && window.__scn.all, null, { timeout: 10000 });

const out = await page.evaluate(() => {
  const scn = window.__scn;
  const last = (act) => (scn.sim.log || []).filter((x) => x.o && x.act === act).pop();
  const logText = () => (scn.sim.log || []).map((x) => (x.o && (x.o.event || x.o.outcome || x.text)) || x.text || "").join(" | ");
  const modelLog = (id) => {
    if (typeof window.runModelLog === "function") return window.runModelLog(id);
    if (scn.runModelLog) return scn.runModelLog(id);
    return scn.modelLog ? scn.modelLog(id) : null;
  };
  const r = {};

  scn.setHints(true);
  scn.start("s1");
  const t0 = scn.sim.clock;
  scn.act("oxygen");
  r.s1oxygen = { v: last("oxygen") && last("oxygen").o && last("oxygen").o.v, keys: last("oxygen") && last("oxygen").o && last("oxygen").o.keys, dt: scn.sim.clock - t0 };
  scn.act("airwayCheck");
  r.s1airway = { v: last("airwayCheck") && last("airwayCheck").o && last("airwayCheck").o.v, keys: last("airwayCheck") && last("airwayCheck").o && last("airwayCheck").o.keys, dt: scn.sim.clock - t0 };

  // Long pre-shock pause: skip time after clear until > 30 s hands-off
  scn.start("s1");
  scn.act("assess");
  scn.act("charge");
  scn.act("clear");
  if (typeof scn.setClock === "function") scn.setClock((scn.sim.handsOffFrom || 0) + 35);
  const pause = scn.sim.clock - scn.sim.handsOffFrom;
  scn.act("shock");
  const shock = last("shock");
  r.longPause = { pause, v: shock && shock.o && shock.o.v, keys: shock && shock.o && shock.o.keys, shocks: scn.sim.shocks || scn.sim.nShocks, done: !!scn.sim.done, endReason: scn.sim.endReason };

  // S9 / h1 insulin in model path
  r.h1model = (scn.MODEL_ACTS && scn.MODEL_ACTS.h1) || (window.MODEL_ACTS && window.MODEL_ACTS.h1) || null;
  scn.start("h1");
  scn.act("assess");
  scn.act("cpr");
  scn.act("adr");
  scn.act("cause:hyperkalaemia");
  scn.act("calcium:arrest");
  scn.act("bicarb");
  scn.act("insulin");
  r.h1insulin = { v: last("insulin") && last("insulin").o && last("insulin").o.v, keys: last("insulin") && last("insulin").o && last("insulin").o.keys, event: last("insulin") && last("insulin").o && last("insulin").o.event };

  // S5/S8 blood products
  scn.start("s2");
  scn.act("assess");
  scn.act("cpr");
  scn.act("adr");
  scn.act("cause:hypovolaemia");
  scn.act("blood");
  r.s2blood = { v: last("blood") && last("blood").o && last("blood").o.v, keys: last("blood") && last("blood").o && last("blood").o.keys, did: !!(scn.sim.did && scn.sim.did.blood) };
  scn.start("s2");
  scn.act("assess");
  scn.act("cpr");
  scn.act("adr");
  scn.act("cause:hypovolaemia");
  scn.act("fluid:saline");
  const fluidRow = (scn.sim.log || []).filter((x) => x.o && (x.act === "fluid" || x.act === "fluid:saline")).pop();
  r.s2cryst = { v: fluidRow && fluidRow.o && fluidRow.o.v, keys: fluidRow && fluidRow.o && fluidRow.o.keys, act: fluidRow && fluidRow.act, fluidFlag: !!(scn.sim.fluid || (scn.sim.did && scn.sim.did.fluid)) };

  // S12 / h2 thoracostomy vs needle
  const hasNeedle = !!document.querySelector("[data-a='needleDecomp']");
  const hasThora = !!document.querySelector("[data-a='thoracostomy']");
  const hasOld = !!document.querySelector("[data-a='decompress']");
  scn.start("h2");
  const hasNeedle2 = !!document.querySelector("[data-a='needleDecomp']");
  const hasThora2 = !!document.querySelector("[data-a='thoracostomy']");
  const hasOld2 = !!document.querySelector("[data-a='decompress']");
  scn.act("assess");
  scn.act("cpr");
  scn.act("adr");
  scn.act("cause:tension");
  scn.act("needleDecomp");
  r.h2needle = { v: last("needleDecomp") && last("needleDecomp").o && last("needleDecomp").o.v, keys: last("needleDecomp") && last("needleDecomp").o && last("needleDecomp").o.keys, buttons: { hasNeedle: hasNeedle2, hasThora: hasThora2, hasOld: hasOld2 }, decomp: !!(scn.sim.did && scn.sim.did.decompress) };
  scn.act("thoracostomy");
  r.h2thora = { v: last("thoracostomy") && last("thoracostomy").o && last("thoracostomy").o.v, keys: last("thoracostomy") && last("thoracostomy").o && last("thoracostomy").o.keys, decomp: !!(scn.sim.did && scn.sim.did.decompress) };

  // S15 / h21 hard fail
  function tryHarm(act) {
    scn.setHints(true);
    scn.start("h21");
    scn.act("assess");
    scn.act(act);
    const row = (scn.sim.log || []).filter((x) => x.o && x.act && !x.o.notAction).pop();
    return {
      done: !!scn.sim.done,
      completed: !!scn.sim.completed,
      endReason: scn.sim.endReason,
      act: row && row.act,
      v: row && row.o && row.o.v,
      verdict: row && row.o && row.o.verdictText,
      harmId: row && row.o && row.o.harm && row.o.harm.id,
      keys: row && row.o && row.o.keys
    };
  }
  r.h21aden = tryHarm("aden:6");
  r.h21verap = tryHarm("verap");

  // S-025 model / case flow for h18, h15, h16
  function runRoscFlow(id, treatActs, rhythm) {
    scn.setHints(true);
    scn.start(id);
    scn.act("assess");
    scn.act("cpr");
    scn.act("adr");
    treatActs.forEach((a) => scn.act(a));
    // last act in treatActs may already be the cycle that reveals the organised rhythm
    if (scn.sim.phase !== "organisedCheck") scn.act("ff");
    const afterFf = {
      phase: scn.sim.phase,
      pulse: !!scn.sim.pulse,
      gen: scn.sim.rhythm && scn.sim.rhythm.gen,
      events: (scn.sim.log || []).map((x) => (x.o && x.o.event) || x.text || ""),
      keys: last("ff") && last("ff").o && last("ff").o.keys
    };
    const tPulse = scn.sim.clock;
    scn.act("assess");
    const mon = scn.sim.mon || {};
    const afterAssess = {
      dt: scn.sim.clock - tPulse,
      pulse: !!scn.sim.pulse,
      done: !!scn.sim.done,
      events: (scn.sim.log || []).map((x) => (x.o && (x.o.event || x.o.pulseLine)) || x.text || ""),
      vit: scn.sim.vit,
      hr: mon.hr || mon.hrBase,
      spo2: mon.spo2 != null ? mon.spo2 : mon.spo2Base,
      rr: mon.rr || mon.rrBase,
      sys: mon.sys,
      dia: mon.dia,
      etco2Kind: (typeof window.capnoState === "function" ? window.capnoState(scn.sim) : null)
    };
    const blob = afterFf.events.concat(afterAssess.events).join(" | ");
    return { afterFf, afterAssess, blob, hasPeaLabel: /Rhythm change: PEA\b/i.test(blob), hasOrganised: /Organised rhythm/i.test(blob), hasRosc: /Pulse present: ROSC/i.test(blob) };
  }
  r.h18 = runRoscFlow("h18", ["cause:hypokalaemia", "kcl"], "sinus");
  r.h15 = runRoscFlow("h15", ["cause:thrombosis", "fibrin", "ff", "cpr", "ff"], "sinus");
  r.h16 = runRoscFlow("h16", ["cause:tamponade", "resternotomy"], "sinus");

  const help = (document.getElementById("scnGuide") || {}).innerText || "";
  r.help = {
    simplified: /Energy selection, a choice of drug dose, and an IV or IO access step are intentionally simplified/i.test(help + ((document.getElementById("scnSources") || {}).innerText || "") + document.body.innerText),
    preAF: /adenosine or verapamil in pre-excited atrial fibrillation/i.test(help)
  };

  return r;
});

if (out.s1oxygen.v === "ok" && out.s1airway.v === "ok" && out.s1oxygen.dt === 0 && out.s1airway.dt === 0) {
  pass("S1 oxygen and airway check are Correct and do not advance the clock", out.s1oxygen);
} else fail("S1 oxygen and airway check are Correct and do not advance the clock", { oxygen: out.s1oxygen, airway: out.s1airway });

const longOk = out.longPause.pause > 30 && out.longPause.v === "part" && (out.longPause.keys || []).indexOf("a_longPause") !== -1;
if (longOk) pass("a pre-shock pause over 30 s is flagged", out.longPause);
else fail("a pre-shock pause over 30 s is flagged", out.longPause);

if (out.h1insulin.v === "ok") pass("h1 insulin and glucose is Correct", out.h1insulin);
else fail("h1 insulin and glucose is Correct", out.h1insulin);

if (out.s2blood.v === "ok" && out.s2blood.did) pass("s2 blood products are the correct haemorrhage fluid", out.s2blood);
else fail("s2 blood products are the correct haemorrhage fluid", out.s2blood);

if (out.s2cryst.v === "part" && !out.s2cryst.fluidFlag) pass("s2 crystalloid is only partly right and does not replace blood", out.s2cryst);
else fail("s2 crystalloid is only partly right and does not replace blood", out.s2cryst);

if (out.h2needle.buttons.hasNeedle && out.h2needle.buttons.hasThora && !out.h2needle.buttons.hasOld && out.h2needle.v === "part" && !out.h2needle.decomp && out.h2thora.v === "ok" && out.h2thora.decomp) {
  pass("h2 splits needle and thoracostomy, and scores thoracostomy as correct", { needle: out.h2needle, thora: out.h2thora });
} else fail("h2 splits needle and thoracostomy, and scores thoracostomy as correct", { needle: out.h2needle, thora: out.h2thora });

function harmOk(row, act) {
  return row && row.done && !row.completed && row.endReason === "harm" && row.harmId === "harm_avnPreAF" && /Patient harmed: scenario ended/i.test(row.verdict || "");
}
if (harmOk(out.h21aden) && harmOk(out.h21verap)) pass("adenosine or verapamil in pre-excited AF ends the case as harm", { aden: out.h21aden, verap: out.h21verap });
else fail("adenosine or verapamil in pre-excited AF ends the case as harm", { aden: out.h21aden, verap: out.h21verap });

function roscOk(row, id) {
  const monOk = row && row.afterAssess && row.afterAssess.hr > 0 && row.afterAssess.spo2 >= 90 && row.afterAssess.rr > 0 && row.afterAssess.sys > 0;
  return row && row.afterFf.phase === "organisedCheck" && !row.afterFf.pulse && row.afterFf.gen === "sinus" && !row.hasPeaLabel && row.hasOrganised && row.hasRosc && row.afterAssess.pulse && row.afterAssess.dt === 10 && monOk;
}
["h18", "h15", "h16"].forEach((id) => {
  if (roscOk(out[id], id)) pass(id + " shows organised rhythm then a 10 s pulse check and ROSC, without a PEA label", { phase: out[id].afterFf.phase, gen: out[id].afterFf.gen, dt: out[id].afterAssess.dt, hasPeaLabel: out[id].hasPeaLabel });
  else fail(id + " shows organised rhythm then a 10 s pulse check and ROSC, without a PEA label", out[id]);
});

if (out.help.simplified && out.help.preAF) pass("help mentions simplified energy/dose/access and pre-excited AF hard fail", out.help);
else fail("help mentions simplified energy/dose/access and pre-excited AF hard fail", out.help);

await browser.close();
const failed = results.filter((x) => !x.ok);
console.log("\n" + results.filter((x) => x.ok).length + " passed,", failed.length, "failed");
process.exit(failed.length ? 1 : 0);
