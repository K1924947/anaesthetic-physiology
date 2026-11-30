// Phone: the action toast opens the live event log as a sheet, without ending the case.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-phone-live-log.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
import path from "node:path";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8811";
const SHOT = process.env.LIVE_LOG_SHOTS || "/workspace/physio-lab/shots/app-v2/live-log";
const results = [];
function pass(name, extra) { results.push({ name, ok: true, extra }); console.log("PASS", name, extra || ""); }
function fail(name, extra) { results.push({ name, ok: false, extra }); console.log("FAIL", name, extra || ""); }

fs.mkdirSync(SHOT, { recursive: true });

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
page.setDefaultTimeout(20000);
await page.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "load", timeout: 30000 });
await page.waitForFunction(() => window.__scn, { timeout: 15000 });

const toastUi = await page.evaluate(() => {
  const scn = window.__scn;
  scn.setHints(false);
  scn.start("s1");
  const guide = document.getElementById("scnGuide");
  if (guide && guide.open) guide.open = false;
  window.scrollTo(0, 0);
  scn.act("cpr");
  const toast = document.getElementById("scnToast");
  const logBtn = toast && toast.querySelector("[data-toast-act='log']");
  const debriefBtn = toast && toast.querySelector("[data-toast-act='debrief']");
  return {
    toastOpen: !!(toast && !toast.hidden),
    logLabel: logBtn ? logBtn.textContent.trim() : "",
    hasDebrief: !!debriefBtn,
    done: !!scn.sim.done,
    clock: scn.sim.clock
  };
});
if (toastUi.toastOpen && toastUi.logLabel === "View event log" && !toastUi.hasDebrief && !toastUi.done) {
  pass("Mid-case toast offers View event log, not Open the debrief, and the case is still running", toastUi);
} else fail("Mid-case toast offers View event log, not Open the debrief, and the case is still running", toastUi);

const opened = await page.evaluate(() => {
  const scn = window.__scn;
  const y0 = window.scrollY || document.documentElement.scrollTop || 0;
  const btn = document.querySelector("#scnToast [data-toast-act='log']");
  if (btn) btn.click();
  const pop = document.getElementById("scnLogPopup");
  const panel = document.getElementById("scnLogList");
  const debrief = document.getElementById("scnDebrief");
  const r = panel ? panel.getBoundingClientRect() : null;
  const y1 = window.scrollY || document.documentElement.scrollTop || 0;
  const live = document.getElementById("scnLiveLog");
  const text = (live && live.textContent) || "";
  const lead = (panel && panel.querySelector(".scn-popup-lead") || {}).textContent || "";
  return {
    open: !!(pop && !pop.hidden),
    done: !!scn.sim.done,
    resultSent: !!scn.sim.resultSent,
    debriefHidden: !!(debrief && debrief.classList.contains("hidden")),
    panelsHidden: !!(document.getElementById("scnPanels") && document.getElementById("scnPanels").classList.contains("hidden")),
    y0, y1,
    jumped: Math.abs(y1 - y0) > 8,
    top: r ? Math.round(r.top) : null,
    bottom: r ? Math.round(r.bottom) : null,
    vh: window.innerHeight,
    hasCpr: /Start CPR|CPR 30:2/i.test(text),
    lead,
    endedCopy: /scenario ended|debrief|decisions/i.test(text + " " + ((document.getElementById("scnLogTitle") || {}).textContent || ""))
  };
});
if (opened.open && !opened.done && !opened.resultSent && opened.debriefHidden && !opened.panelsHidden
    && !opened.jumped && opened.top !== null && opened.top <= 8 && opened.bottom < opened.vh + 8
    && opened.hasCpr && /still running/i.test(opened.lead) && !opened.endedCopy) {
  pass("View event log opens a phone top sheet over the running case, without ending it or opening the debrief", opened);
} else fail("View event log opens a phone top sheet over the running case, without ending it or opening the debrief", opened);

const clockKept = await page.evaluate(() => {
  const scn = window.__scn;
  const t0 = scn.sim.clock;
  scn.setClock(t0 + 7);
  return {
    t0,
    t1: scn.sim.clock,
    done: !!scn.sim.done,
    open: !!(document.getElementById("scnLogPopup") && !document.getElementById("scnLogPopup").hidden),
    debriefHidden: document.getElementById("scnDebrief").classList.contains("hidden")
  };
});
if (clockKept.t1 === clockKept.t0 + 7 && !clockKept.done && clockKept.open && clockKept.debriefHidden) {
  pass("The case clock can still advance while the event log sheet is open", clockKept);
} else fail("The case clock can still advance while the event log sheet is open", clockKept);

await page.screenshot({ path: path.join(SHOT, "phone-log-sheet.png"), fullPage: false });
pass("phone log sheet screenshot saved", path.join(SHOT, "phone-log-sheet.png"));

const closed = await page.evaluate(() => {
  const scn = window.__scn;
  const close = document.getElementById("scnLogClose");
  if (close) close.click();
  const pop = document.getElementById("scnLogPopup");
  const stage = document.getElementById("scnStage");
  return {
    hidden: !pop || pop.hidden,
    done: !!scn.sim.done,
    resultSent: !!scn.sim.resultSent,
    debriefHidden: document.getElementById("scnDebrief").classList.contains("hidden"),
    stageVisible: !!(stage && !stage.classList.contains("hidden")),
    clock: scn.sim.clock
  };
});
if (closed.hidden && !closed.done && !closed.resultSent && closed.debriefHidden && closed.stageVisible) {
  pass("Closing the event log sheet returns to the running case", closed);
} else fail("Closing the event log sheet returns to the running case", closed);

const ended = await page.evaluate(() => {
  const scn = window.__scn;
  scn.finish(false);
  return {
    done: !!scn.sim.done,
    debriefVisible: !document.getElementById("scnDebrief").classList.contains("hidden") || !!document.getElementById("scnDebriefBtn"),
    logOpen: !!(document.getElementById("scnLogPopup") && !document.getElementById("scnLogPopup").hidden)
  };
});
if (ended.done && ended.debriefVisible && !ended.logOpen) {
  pass("End scenario still ends the case and offers the debrief, without leaving the live log open", ended);
} else fail("End scenario still ends the case and offers the debrief, without leaving the live log open", ended);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? "FAILED " + failed.length : "ALL PASSED", "of", results.length);
process.exit(failed.length ? 1 : 0);
