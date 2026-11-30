// Resus toasts clear when a case ends or the next one loads.
// Blood gas results appear as a toast (phone and desktop) with View full ABG.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-abg-toast.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
import path from "node:path";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8811";
const SHOT = process.env.ABG_TOAST_SHOTS || "/workspace/physio-lab/shots/app-v2/abg-toast";
const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra || ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra || ""); }

fs.mkdirSync(SHOT, { recursive: true });

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
phone.setDefaultTimeout(20000);
await phone.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "load", timeout: 30000 });
await phone.waitForFunction(() => window.__scn, { timeout: 15000 });

const cleared = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.start("s1");
  const guide = document.getElementById("scnGuide");
  if (guide && guide.open) guide.open = false;
  scn.act("cpr");
  const toastAfter = document.getElementById("scnToast");
  const midOpen = !!(toastAfter && !toastAfter.hidden);
  const shock = document.querySelector("[data-a='shock']");
  if (shock) shock.click();
  const shockOpen = !!(document.getElementById("scnShockPopup") && !document.getElementById("scnShockPopup").hidden);
  scn.start("s2");
  const toast = document.getElementById("scnToast");
  return {
    midOpen,
    shockOpen,
    toastHidden: !toast || toast.hidden,
    toastEmpty: !toast || !toast.innerHTML.trim(),
    shockClosed: !document.getElementById("scnShockPopup") || document.getElementById("scnShockPopup").hidden,
    logClosed: !document.getElementById("scnLogPopup") || document.getElementById("scnLogPopup").hidden,
    abgClosed: !document.getElementById("scnAbgPopup") || document.getElementById("scnAbgPopup").hidden,
    done: !!scn.sim.done,
    id: scn.sim.scn && scn.sim.scn.id
  };
});
if (cleared.midOpen && cleared.shockOpen && cleared.toastHidden && cleared.toastEmpty
    && cleared.shockClosed && cleared.logClosed && cleared.abgClosed && !cleared.done && cleared.id === "s2") {
  pass("Normal mode: toasts, the shock chooser and the live log close when the next case loads", cleared);
} else fail("Normal mode: toasts, the shock chooser and the live log close when the next case loads", cleared);

const endedThenNext = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.start("s1");
  scn.act("cpr");
  scn.finish(false);
  const endedToast = document.getElementById("scnToast");
  const afterEnd = !!(endedToast && !endedToast.hidden);
  scn.start("s2");
  const toast = document.getElementById("scnToast");
  return {
    afterEnd,
    hidden: !toast || toast.hidden,
    done: !!scn.sim.done,
    id: scn.sim.scn && scn.sim.scn.id
  };
});
if (!endedThenNext.afterEnd && endedThenNext.hidden && !endedThenNext.done && endedThenNext.id === "s2") {
  pass("Ending a case does not leave a floating toast, and none carries into the next scenario", endedThenNext);
} else fail("Ending a case does not leave a floating toast, and none carries into the next scenario", endedThenNext);

const challenge = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.startChallenge();
  scn.start("s1", true);
  const firstId = scn.sim && scn.sim.scn && scn.sim.scn.id;
  scn.act("cpr");
  const toastMid = !!(document.getElementById("scnToast") && !document.getElementById("scnToast").hidden);
  if (typeof scn.openLog === "function") scn.openLog();
  const logOpen = !!(document.getElementById("scnLogPopup") && !document.getElementById("scnLogPopup").hidden);
  scn.start("s2", true);
  const toast = document.getElementById("scnToast");
  const secondId = scn.sim && scn.sim.scn && scn.sim.scn.id;
  return {
    firstId,
    secondId,
    challengeOn: !!(scn.challenge && scn.challenge().on),
    toastMid,
    logOpen,
    hidden: !toast || toast.hidden,
    logClosed: !document.getElementById("scnLogPopup") || document.getElementById("scnLogPopup").hidden,
    shockClosed: !document.getElementById("scnShockPopup") || document.getElementById("scnShockPopup").hidden,
    done: !!scn.sim.done
  };
});
if (challenge.challengeOn && challenge.toastMid && challenge.logOpen
    && challenge.hidden && challenge.logClosed && challenge.shockClosed
    && !challenge.done && challenge.secondId && challenge.secondId !== challenge.firstId) {
  pass("Challenge mode: toasts and open sheets close when the next case loads", challenge);
} else fail("Challenge mode: toasts and open sheets close when the next case loads", challenge);

function gasChecks(g) {
  const text = g.text || "";
  const hasInterp = /reversible cause|acidosis|alkalosis|interpret/i.test(text);
  const expected = {
    ph: /pH\s+7\.18/.test(text),
    pco2: /PaCO2\s+5\.8/.test(text),
    po2: /PaO2\s+9\.5/.test(text),
    lactate: /lactate\s+8\.4/i.test(text),
    k: /K\+\s+4\.2/.test(text),
    hb: /Hb\s+78/.test(text)
  };
  const flags = {
    phLow: /pH[\s\S]{0,40}↓\s*low|pH[\s\S]{0,40}low/i.test(text),
    po2Low: /PaO2[\s\S]{0,40}↓\s*low|PaO2[\s\S]{0,40}low/i.test(text),
    lacHigh: /lactate[\s\S]{0,40}↑\s*high|lactate[\s\S]{0,40}high/i.test(text),
    hbLow: /Hb[\s\S]{0,40}↓\s*low|Hb[\s\S]{0,40}low/i.test(text),
    kFlag: /K\+[\s\S]{0,20}(4\.2)[\s\S]{0,20}(low|high|↑|↓)/i.test(text)
  };
  const invented = /Mg|magnesium|7\.19|8\.5 mmol|79 g/i.test(text);
  return { ...g, hasInterp, expected, flags, invented };
}

const phoneGas = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.useFakeTimers(true);
  scn.start("s2");
  const guide = document.getElementById("scnGuide");
  if (guide && guide.open) guide.open = false;
  scn.act("ask:gas");
  const before = !!(document.getElementById("scnToast") && !document.getElementById("scnToast").hidden && /Blood gas result/i.test(document.getElementById("scnToast").textContent || ""));
  scn.advanceTimers(10000);
  const toast = document.getElementById("scnToast");
  const btn = toast && toast.querySelector("[data-toast-act='abg']");
  const flags = Array.from((toast && toast.querySelectorAll(".scn-abg-flag")) || []).map((el) => ({
    text: el.textContent.trim(),
    color: getComputedStyle(el).color,
    parent: getComputedStyle(el.parentElement).color
  }));
  return {
    before,
    open: !!(toast && !toast.hidden),
    text: (toast && toast.textContent) || "",
    btn: btn ? btn.textContent.trim() : "",
    done: !!scn.sim.done,
    display: toast ? getComputedStyle(toast).display : "",
    flags
  };
});
const phoneOk = gasChecks(phoneGas);
if (phoneGas.open && phoneGas.btn === "View full ABG" && !phoneGas.before && !phoneGas.done
    && Object.values(phoneOk.expected).every(Boolean) && !phoneOk.hasInterp && !phoneOk.invented
    && phoneOk.flags.phLow && phoneOk.flags.po2Low && phoneOk.flags.lacHigh && phoneOk.flags.hbLow && !phoneOk.flags.kFlag
    && phoneGas.flags.length && phoneGas.flags.every((f) => /↑\s*high|↓\s*low/.test(f.text))) {
  pass("Phone: the blood gas toast shows the case values with high/low labels, no interpretation, and View full ABG", phoneOk);
} else fail("Phone: the blood gas toast shows the case values with high/low labels, no interpretation, and View full ABG", phoneOk);

await phone.screenshot({ path: path.join(SHOT, "phone-abg-toast.png"), fullPage: false });
pass("phone ABG toast screenshot saved", path.join(SHOT, "phone-abg-toast.png"));

const sheet = await phone.evaluate(() => {
  const scn = window.__scn;
  const y0 = window.scrollY || document.documentElement.scrollTop || 0;
  const btn = document.querySelector("#scnToast [data-toast-act='abg']");
  if (btn) btn.click();
  const pop = document.getElementById("scnAbgPopup");
  const panel = document.getElementById("scnAbgList");
  const note = document.getElementById("scnAbgNote");
  const debrief = document.getElementById("scnDebrief");
  const r = panel ? panel.getBoundingClientRect() : null;
  const y1 = window.scrollY || document.documentElement.scrollTop || 0;
  const text = ((panel && panel.textContent) || "");
  return {
    open: !!(pop && !pop.hidden),
    toastHidden: !document.getElementById("scnToast") || document.getElementById("scnToast").hidden,
    done: !!scn.sim.done,
    debriefHidden: !!(debrief && debrief.classList.contains("hidden")),
    jumped: Math.abs(y1 - y0) > 8,
    top: r ? Math.round(r.top) : null,
    hasPh: /pH/.test(text) && /7\.18/.test(text),
    noteHidden: !note || note.hidden || !note.textContent,
    hint: (note && note.textContent) || "",
    running: /still running/i.test(text)
  };
});
if (sheet.open && sheet.toastHidden && !sheet.done && sheet.debriefHidden && !sheet.jumped
    && sheet.top != null && sheet.top <= 8 && sheet.hasPh && sheet.noteHidden && sheet.running) {
  pass("View full ABG opens a sheet over the running case, with no interpretation while Show solution is off", sheet);
} else fail("View full ABG opens a sheet over the running case, with no interpretation while Show solution is off", sheet);

const hinted = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(true);
  const note = document.getElementById("scnAbgNote");
  const text = (note && !note.hidden && note.textContent) || "";
  const toast = document.getElementById("scnToast");
  const toastText = (toast && !toast.hidden && toast.textContent) || "";
  return { text, toastHasHint: /reversible cause|acidosis/i.test(toastText) };
});
if (/reversible cause/i.test(hinted.text) && !hinted.toastHasHint) {
  pass("Show solution reveals the reversible-cause note on the full ABG sheet only", hinted);
} else fail("Show solution reveals the reversible-cause note on the full ABG sheet only", hinted);

const closed = await phone.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  const close = document.getElementById("scnAbgClose");
  if (close) close.click();
  return {
    hidden: !document.getElementById("scnAbgPopup") || document.getElementById("scnAbgPopup").hidden,
    done: !!scn.sim.done,
    stage: !document.getElementById("scnStage").classList.contains("hidden")
  };
});
if (closed.hidden && !closed.done && closed.stage) {
  pass("Closing the ABG sheet returns to the running case", closed);
} else fail("Closing the ABG sheet returns to the running case", closed);

const desk = await browser.newPage({ viewport: { width: 1280, height: 800 } });
desk.setDefaultTimeout(20000);
await desk.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "load", timeout: 30000 });
await desk.waitForFunction(() => window.__scn, { timeout: 15000 });
const deskGas = await desk.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.useFakeTimers(true);
  scn.start("s2");
  const guide = document.getElementById("scnGuide");
  if (guide && guide.open) guide.open = false;
  const src = document.getElementById("scnSourceBox");
  if (src && src.tagName === "DETAILS") src.open = false;
  const title = document.getElementById("scnTitle");
  if (title && title.scrollIntoView) title.scrollIntoView({ block: "start" });
  scn.act("cpr");
  const afterCpr = document.getElementById("scnToast");
  const cprShown = afterCpr && !afterCpr.hidden && getComputedStyle(afterCpr).display !== "none";
  scn.act("ask:gas");
  scn.advanceTimers(10000);
  const toast = document.getElementById("scnToast");
  const cs = toast ? getComputedStyle(toast) : null;
  const btn = toast && toast.querySelector("[data-toast-act='abg']");
  return {
    cprShown,
    open: !!(toast && !toast.hidden && cs && cs.display !== "none"),
    display: cs && cs.display,
    text: (toast && toast.textContent) || "",
    btn: btn ? btn.textContent.trim() : "",
    done: !!scn.sim.done
  };
});
const deskOk = gasChecks(deskGas);
if (!deskGas.cprShown && deskGas.open && deskGas.btn === "View full ABG" && !deskGas.done
    && Object.values(deskOk.expected).every(Boolean) && !deskOk.hasInterp && !deskOk.invented
    && deskOk.flags.phLow && deskOk.flags.lacHigh && deskOk.flags.hbLow) {
  pass("Desktop: a blood gas toast appears with the case values and View full ABG, but ordinary action toasts stay hidden", deskOk);
} else fail("Desktop: a blood gas toast appears with the case values and View full ABG, but ordinary action toasts stay hidden", deskOk);

await desk.screenshot({ path: path.join(SHOT, "desktop-abg-toast.png"), fullPage: false });
pass("desktop ABG toast screenshot saved", path.join(SHOT, "desktop-abg-toast.png"));

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? "FAILED " + failed.length : "ALL PASSED", "of", results.length);
process.exit(failed.length ? 1 : 0);
