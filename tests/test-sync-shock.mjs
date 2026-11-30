// Shock chooser: synchronised or unsynchronised. Energy is not selected or marked.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-sync-shock.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
import path from "node:path";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8776";
const SHOT = process.env.SYNC_SHOCK_SHOTS || "/workspace/physio-lab/shots/app-v2/sync-shock-v2";
const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra || ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra || ""); }

fs.mkdirSync(SHOT, { recursive: true });

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(20000);
await page.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "load", timeout: 30000 });
await page.waitForFunction(() => window.__scn, { timeout: 15000 });

const ui = await page.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.start("s1");
  const syncBtns = Array.from(document.querySelectorAll("[data-a='sync']"));
  const shock = document.querySelector(".act-primary [data-a='shock']");
  shock.click();
  const pop = document.getElementById("scnShockPopup");
  const panel = document.getElementById("scnShockList");
  const hint = document.getElementById("scnShockHint");
  const clock = scn.sim.clock;
  const modes = Array.from(document.querySelectorAll("input[name='scnShockMode']")).map((i) => i.value);
  const energies = Array.from(document.querySelectorAll("input[name='scnShockEnergy']"));
  const lead = (panel.querySelector(".scn-popup-lead") || {}).textContent || "";
  const suggested = /suggested|recommended|unsynchronised defibrillation is indicated/i.test((hint && hint.textContent) || "") && !hint.hidden;
  const jouleMention = /\b(energy|joule|\d+\s*J|maximum output)\b/i.test(lead + ((hint && !hint.hidden && hint.textContent) || ""));
  return {
    syncVisible: syncBtns.filter((b) => b.offsetParent !== null).length,
    shockLabel: shock ? shock.textContent.trim() : "",
    popupOpen: !!(pop && !pop.hidden),
    aria: shock ? shock.getAttribute("aria-haspopup") : "",
    clock,
    modes,
    energyCount: energies.length,
    lead,
    hintHidden: !hint || hint.hidden,
    suggested,
    jouleMention,
    shockLogged: (scn.sim.log || []).some((l) => l.act === "shock" || l.act === "sync" || /^shock:/.test(l.act || ""))
  };
});
if (ui.syncVisible === 0 && ui.shockLabel === "Shock" && ui.popupOpen && ui.aria === "dialog" && ui.clock === 0 && !ui.shockLogged
    && JSON.stringify(ui.modes) === JSON.stringify(["unsync", "sync"])
    && ui.energyCount === 0
    && /synchronised or unsynchronised/i.test(ui.lead)
    && !/energy/i.test(ui.lead)
    && !ui.jouleMention
    && ui.hintHidden && !ui.suggested) {
  pass("Shock opens a mode-only chooser, hides the separate sync button, and does not hint or advance the clock", ui);
} else fail("Shock opens a mode-only chooser, hides the separate sync button, and does not hint or advance the clock", ui);

await page.screenshot({ path: path.join(SHOT, "desktop-chooser.png"), fullPage: false });
pass("desktop chooser screenshot saved", path.join(SHOT, "desktop-chooser.png"));

const hintOn = await page.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(true);
  const hint = document.getElementById("scnShockHint");
  const text = (hint && hint.textContent) || "";
  const hasEnergy = /\b(energy|joule|\d+\s*J|maximum output)\b/i.test(text);
  return { hidden: !hint || hint.hidden, text, hasUnsync: /unsynchronised/i.test(text), hasEnergy };
});
if (!hintOn.hidden && hintOn.hasUnsync && !hintOn.hasEnergy) pass("Show solution reveals the suggested mode for VF, with no energy figure", hintOn);
else fail("Show solution reveals the suggested mode for VF, with no energy figure", hintOn);

const vf = await page.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  function lastShock() {
    const log = (scn.sim.log || []).filter((l) => l.o && (l.act === "shock" || l.act === "sync"));
    const l = log[log.length - 1];
    return l ? { act: l.act, v: l.o.v, keys: l.o.keys || [], incorrect: l.o.incorrect || null, label: l.o.label, event: l.o.event, end: !!scn.sim.done } : null;
  }
  scn.start("s1");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  scn.act("shock:unsync");
  const good = lastShock();
  scn.start("s1");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  scn.act("shock:sync");
  const wrongMode = lastShock();
  scn.start("s1");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  scn.act("shock:unsync:70");
  const leftoverEnergy = lastShock();
  scn.start("s1");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  const clockBefore = scn.sim.clock;
  scn.act("shock");
  const legacy = Object.assign({ clockDelta: scn.sim.clock - clockBefore }, lastShock());
  return { good, wrongMode, leftoverEnergy, legacy };
});
const vfOk = vf.good && (vf.good.v === "ok" || vf.good.v === "part") && !vf.good.incorrect
  && vf.wrongMode && vf.wrongMode.v === "bad" && vf.wrongMode.incorrect && /synchronised cardioversion when unsynchronised/i.test(vf.wrongMode.incorrect.text)
  && vf.leftoverEnergy && (vf.leftoverEnergy.v === "ok" || vf.leftoverEnergy.v === "part") && !vf.leftoverEnergy.incorrect && (vf.leftoverEnergy.keys || []).indexOf("a_shockEnergy") === -1
  && vf.legacy && (vf.legacy.v === "ok" || vf.legacy.v === "part") && !vf.legacy.incorrect && vf.legacy.clockDelta > 0;
if (vfOk) pass("VF: unsynchronised is accepted, wrong mode is marked, leftover energy tokens are ignored, and act(shock) is unchanged", vf);
else fail("VF: unsynchronised is accepted, wrong mode is marked, leftover energy tokens are ignored, and act(shock) is unchanged", vf);

const s5 = await page.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  function lastShock() {
    const log = (scn.sim.log || []).filter((l) => l.o && (l.act === "shock" || l.act === "sync"));
    const l = log[log.length - 1];
    return l ? { act: l.act, v: l.o.v, keys: l.o.keys || [], incorrect: l.o.incorrect || null, harm: l.o.harm && l.o.harm.id, end: !!l.o.end, pulse: !!scn.sim.pulse } : null;
  }
  scn.start("s5");
  scn.act("assess");
  scn.act("expert");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  scn.act("shock:sync");
  const good = lastShock();
  scn.start("s5");
  scn.act("assess");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  scn.act("shock:unsync");
  const unsync = lastShock();
  return { good, unsync };
});
const s5ok = s5.good && (s5.good.v === "ok" || s5.good.v === "part") && s5.good.act === "sync" && !s5.good.incorrect
  && s5.unsync && s5.unsync.v === "bad" && s5.unsync.incorrect && /unsynchronised shock when synchronised/i.test(s5.unsync.incorrect.text);
if (s5ok) pass("Unstable VT: synchronised is accepted, unsynchronised is logged as an incorrect mode", s5);
else fail("Unstable VT: synchronised is accepted, unsynchronised is logged as an incorrect mode", s5);

const review = await page.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  if (window.PhysioProgress) window.PhysioProgress.clear();
  scn.start("s5");
  scn.act("assess");
  scn.act("pads");
  scn.act("charge");
  scn.act("clear");
  scn.act("shock:unsync");
  if (!scn.sim.done) scn.finish(false);
  const rec = window.PhysioProgress ? window.PhysioProgress.attempts().slice(-1)[0] : null;
  const box = document.getElementById("scnDebrief");
  const debriefHas = !!(box && /Incorrect actions/.test(box.textContent) && /Unsynchronised shock when synchronised/.test(box.textContent));
  return {
    rec: rec ? { incorrect: rec.incorrect, ended: rec.ended, n: rec.incorrect && rec.incorrect.length } : null,
    debriefHas
  };
});
const reviewOk = review.debriefHas && review.rec && review.rec.incorrect && review.rec.incorrect.length === 1 && /Unsynchronised shock when synchronised/.test((review.rec.incorrect[0].text || review.rec.incorrect[0]));
if (reviewOk) pass("Wrong shock mode appears in the debrief and in the saved history review record", review);
else fail("Wrong shock mode appears in the debrief and in the saved history review record", review);

const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
phone.setDefaultTimeout(20000);
await phone.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "load", timeout: 30000 });
await phone.waitForFunction(() => window.__scn, { timeout: 15000 });
const phoneLayout = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.start("s1");
  window.scrollTo(0, 0);
  const y0 = window.scrollY || document.documentElement.scrollTop || 0;
  const shock = document.querySelector("[data-a='shock']");
  shock.click();
  const pop = document.getElementById("scnShockPopup");
  const panel = document.getElementById("scnShockList");
  const r = panel.getBoundingClientRect();
  const y1 = window.scrollY || document.documentElement.scrollTop || 0;
  const fb = document.getElementById("scnFeedback");
  const fbTop = fb ? fb.getBoundingClientRect().top : null;
  return {
    open: !!(pop && !pop.hidden),
    y0, y1,
    top: Math.round(r.top),
    bottom: Math.round(r.bottom),
    vh: window.innerHeight,
    jumped: Math.abs(y1 - y0) > 8,
    feedbackJumped: fb && fbTop < 200 && (fb.offsetParent !== null) && !document.getElementById("scnToast")
  };
});
if (phoneLayout.open && !phoneLayout.jumped && phoneLayout.top <= 8 && phoneLayout.bottom < phoneLayout.vh + 8) {
  pass("On a phone, the shock chooser is a top sheet and does not jump the page", phoneLayout);
} else fail("On a phone, the shock chooser is a top sheet and does not jump the page", phoneLayout);

await phone.screenshot({ path: path.join(SHOT, "phone-chooser.png"), fullPage: false });
pass("phone chooser screenshot saved", path.join(SHOT, "phone-chooser.png"));

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? "FAILED " + failed.length : "ALL PASSED", "of", results.length);
process.exit(failed.length ? 1 : 0);
