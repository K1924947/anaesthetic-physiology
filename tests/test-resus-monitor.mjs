// Resus Scenarios: clinical defibrillator / patient monitor and attachment.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-resus-monitor.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8793";
const results = [];
function pass(name, extra) { results.push({ name, ok: true }); console.log("PASS", name, extra ? JSON.stringify(extra).slice(0, 280) : ""); }
function fail(name, extra) { results.push({ name, ok: false }); console.log("FAIL", name, JSON.stringify(extra, null, 1)); }
function check(name, ok, extra) { if (ok) pass(name, extra); else fail(name, extra); }
function rgbToHex(c) {
  const m = String(c || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!m) return String(c || "").toLowerCase();
  return "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console.error: " + m.text()); });
await page.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__scn && window.__scn.all, null, { timeout: 10000 });

const start = await page.evaluate(() => {
  const s = window.__scn;
  s.setHints(false);
  s.start("s1");
  const caption = (document.getElementById("scnMonCaption") || {}).textContent || "";
  const box = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const val = (el.querySelector(".stat-val") || {}).textContent || "";
    const unit = (el.querySelector(".defib-num-unit") || {}).textContent || "";
    const note = (el.querySelector(".defib-num-note, .stat-note") || {}).textContent || "";
    const lab = (el.querySelector(".defib-num-lab") || {}).textContent || "";
    const color = getComputedStyle(el).color;
    const fontPx = parseFloat(getComputedStyle(el.querySelector(".stat-val")).fontSize) || 0;
    return { val, unit, note, lab, color, fontPx, text: el.textContent };
  };
  const ecgDrawn = Array.from(document.querySelectorAll("#scnMonitor .ecg-trace")).some((el) => el.getAttribute("d"));
  return {
    errors: 0,
    attached: { ...s.sim.attached },
    dark: getComputedStyle(document.getElementById("scnDefib")).backgroundColor,
    head: getComputedStyle(document.querySelector(".mon-head")).fill,
    ecgDrawn,
    tag: (document.querySelector("#scnMonitor .mon-tag") || {}).textContent || "",
    hr: box(".defib-num-ecg"),
    spo2: box(".defib-num-spo2"),
    nibp: box(".defib-num-nibp"),
    rr: box(".defib-num-rr"),
    etco2: box(".stat-etco2"),
    labels: Array.from(document.querySelectorAll(".defib-num-lab")).map((e) => e.textContent),
    caption,
    notesInBoxes: document.querySelectorAll("#scnVitals .defib-num-note, #scnVitals .stat-note").length,
    style: document.documentElement.getAttribute("data-monitor"),
    stored: localStorage.getItem("physiolab:v1:prefs.monitorStyle")
  };
});
check("page loads without console errors", errors.length === 0, errors);
check("s1 starts with pads on and a visible ECG on the Classic light-paper monitor", start.attached.pads && start.ecgDrawn && rgbToHex(start.dark) === "#fff9f5" && rgbToHex(start.head) === "#111111" && start.style === "classic", start);

check("s1: SpO2, NIBP and ETCO2 stay off until attached, with --- and a text label",
  start.spo2 && start.spo2.val === "---" && /Probe off/i.test(start.spo2.unit + " " + start.caption)
  && start.nibp && start.nibp.val === "---" && /Cuff off/i.test(start.nibp.unit + " " + start.caption)
  && start.etco2 && start.etco2.val === "---" && /No capnography/i.test(start.caption) && /Off/i.test(start.etco2.unit), start);
check("every parameter box is labelled with text", ["HR", "NIBP", "SpO2", "RR", "ETCO2"].every((l) => start.labels.includes(l)), start.labels);
check("parameter colours are one per family (ECG black, NIBP magenta, SpO2 blue, RR grey, ETCO2 orange), dark enough for light paper",
  start.hr && rgbToHex(start.hr.color) === "#111111"
  && start.nibp && rgbToHex(start.nibp.color) === "#b01070"
  && start.spo2 && rgbToHex(start.spo2.color) === "#005a9e"
  && start.rr && rgbToHex(start.rr.color) === "#4e5968"
  && start.etco2 && rgbToHex(start.etco2.color) === "#b34700",
  { hr: start.hr, nibp: start.nibp, spo2: start.spo2, rr: start.rr, etco2: start.etco2 });

const attach = await page.evaluate(() => {
  const s = window.__scn;
  const last = () => { const l = s.sim.log.filter((x) => x.o).slice(-1)[0]; return l ? { v: l.o.v, keys: l.o.keys } : null; };
  const caption = (document.getElementById("scnMonCaption") || {}).textContent || "";
  const box = (sel) => {
    const el = document.querySelector(sel);
    return el ? { val: (el.querySelector(".stat-val") || {}).textContent || "", unit: (el.querySelector(".defib-num-unit") || {}).textContent || "", note: (el.querySelector(".defib-num-note, .stat-note") || {}).textContent || "", text: el.textContent, caption } : null;
  };
  s.start("s1"); s.act("assess"); s.act("cpr");
  s.act("spo2Probe");
  const spo2 = { last: last(), box: box(".defib-num-spo2"), pleth: (document.querySelector("#scnPleth .defib-lane-tag") || {}).textContent || "" };
  s.act("nibpCuff");
  s.act("nibp");
  const nibp = { last: last(), box: box(".defib-num-nibp") };
  return { spo2, nibp, attached: { ...s.sim.attached } };
});
check("applying the SpO2 probe in arrest is scored as correct and the reading is a poor trace",
  attach.spo2.last && attach.spo2.last.v === "ok" && attach.spo2.last.keys.includes("a_spo2Probe")
  && attach.spo2.box.val === "---" && /Poor trace|no pulsatile|Poor/i.test(attach.spo2.box.unit + " " + attach.spo2.box.caption), attach.spo2);
check("cycling NIBP in arrest after applying the cuff is unrecordable",
  attach.attached.nibp && /Unrecordable|Unrec|Cycling|Cuff on/i.test(attach.nibp.box.val + " " + attach.nibp.box.unit + " " + attach.nibp.box.caption), attach.nibp);

const noPads = await page.evaluate(() => {
  const s = window.__scn;
  const last = () => { const l = s.sim.log.filter((x) => x.o).slice(-1)[0]; return l ? { v: l.o.v, keys: l.o.keys } : null; };
  const tag = () => (document.querySelector("#scnMonitor .mon-tag") || {}).textContent || "";
  const drawn = () => Array.from(document.querySelectorAll("#scnMonitor .ecg-trace")).some((el) => el.getAttribute("d"));
  s.start("s4");
  const before = { attached: { ...s.sim.attached }, tag: tag(), drawn: drawn(), hr: (document.querySelector(".defib-num-ecg .stat-val") || {}).textContent };
  s.act("sync");
  const syncNoPads = last();
  s.act("charge");
  const chargeUnindicated = last();
  s.act("pads");
  const pads = last();
  const after = { attached: { ...s.sim.attached }, tag: tag(), drawn: drawn() };
  return { before, syncNoPads, chargeUnindicated, pads, after };
});
check("a monitored patient without pads still shows the ECG from the 3-lead",
  noPads.before.attached.leads && !noPads.before.attached.pads && noPads.before.drawn && noPads.before.hr !== "---", noPads.before);
check("synchronised shock without pads prompts for pads, while unindicated charge gives clinical feedback",
  noPads.syncNoPads.keys.includes("a_noPads") && noPads.syncNoPads.v === "part" && noPads.chargeUnindicated.keys.includes("a_chargePulse") && noPads.chargeUnindicated.v === "bad", noPads);
check("applying pads then enables the defibrillator and keeps the ECG on the monitor",
  noPads.pads.v === "ok" && noPads.after.attached.pads && noPads.after.drawn, noPads.after);

const bare = await page.evaluate(() => {
  const s = window.__scn;
  s.start("s6");
  const before = { attached: { ...s.sim.attached }, tag: (document.querySelector("#scnMonitor .mon-tag") || {}).textContent || "", drawn: Array.from(document.querySelectorAll("#scnMonitor .ecg-trace")).some((el) => el.getAttribute("d")), hr: (document.querySelector(".defib-num-ecg .stat-val") || {}).textContent, spo2: (document.querySelector(".defib-num-spo2 .defib-num-unit") || {}).textContent };
  s.act("leads");
  const afterLeads = { attached: { ...s.sim.attached }, drawn: Array.from(document.querySelectorAll("#scnMonitor .ecg-trace")).some((el) => el.getAttribute("d")), hr: (document.querySelector(".defib-num-ecg .stat-val") || {}).textContent, tag: (document.querySelector("#scnMonitor .mon-tag") || {}).textContent || "" };
  s.act("pace");
  const paceNoPads = (() => { const l = s.sim.log.filter((x) => x.o).slice(-1)[0]; return { v: l.o.v, keys: l.o.keys }; })();
  return { before, afterLeads, paceNoPads };
});
check("a case with no monitoring starts with --- and No pads, and no ECG trace",
  !bare.before.attached.pads && !bare.before.attached.leads && bare.before.hr === "---" && /No pads/i.test(bare.before.tag) && !bare.before.drawn, bare.before);
check("applying a 3-lead shows the ECG but is not enough to pace or shock without pads",
  bare.afterLeads.attached.leads && !bare.afterLeads.attached.pads && bare.afterLeads.drawn && bare.paceNoPads.keys.includes("a_noPads"), bare);

const review = await page.evaluate(() => {
  window.__scn.start("s1");
  const caption = (document.getElementById("scnMonCaption") || {}).textContent || "";
  const boxes = Array.from(document.querySelectorAll("#scnVitals .defib-num")).map((el) => el.textContent.replace(/\s+/g, " ").trim());
  const notesInBoxes = document.querySelectorAll("#scnVitals .defib-num-note, #scnVitals .stat-note").length;
  const fonts = Array.from(document.querySelectorAll("#scnVitals .defib-num-val")).map((el) => parseFloat(getComputedStyle(el).fontSize) || 0);
  const overflow = ["#scnDefib", "#scnVitals", "#scnMonCaption"].map((sel) => {
    const el = document.querySelector(sel);
    return el ? { sel, sw: el.scrollWidth, cw: el.clientWidth, overflow: el.scrollWidth > el.clientWidth + 1 } : { sel, missing: true };
  });
  const boxOverflow = Array.from(document.querySelectorAll("#scnVitals .defib-num")).map((el) => ({
    lab: (el.querySelector(".defib-num-lab") || {}).textContent,
    overflow: el.scrollWidth > el.clientWidth + 1
  }));
  return { caption, boxes, notesInBoxes, fonts, overflow, boxOverflow };
});
check("monitor numbers are flagged as illustrative and for senior colleague review",
  /senior colleague review/i.test(review.caption), review);
check("notes sit in the caption, not inside the number boxes",
  review.notesInBoxes === 0 && review.boxes.every((t) => !/From the ECG|Last measured|Sharp rise|Respiratory rate|Illustrative values/i.test(t)), review);
check("monitor numbers are large at desktop width",
  review.fonts.length === 5 && review.fonts.every((n) => n >= 26), review);
check("the monitor does not overflow at desktop width",
  review.overflow.every((r) => !r.overflow && !r.missing) && review.boxOverflow.every((r) => !r.overflow), review);

const ui = await page.evaluate(() => {
  const s = window.__scn;
  s.start("s1");
  const groups = Array.from(document.querySelectorAll(".act-group .scen-group-label")).map((e) => e.textContent.trim());
  const primary = Array.from(document.querySelectorAll(".act-primary [data-a]")).map((b) => ({ id: b.getAttribute("data-a"), label: b.textContent.trim(), disabled: b.disabled, h: b.getBoundingClientRect().height }));
  s.start("s6");
  const noPads = {
    shock: (() => { const b = document.querySelector("[data-a='shock']"); return b ? { label: b.textContent.trim(), disabled: b.disabled } : null; })(),
    charge: (() => { const b = document.querySelector("[data-a='charge']"); return b ? { label: b.textContent.trim(), disabled: b.disabled } : null; })()
  };
  s.act("pads");
  const withPads = {
    shock: (() => { const b = document.querySelector("[data-a='shock']"); return b ? { label: b.textContent.trim(), disabled: b.disabled } : null; })(),
    charge: (() => { const b = document.querySelector("[data-a='charge']"); return b ? { label: b.textContent.trim(), disabled: b.disabled } : null; })()
  };
  return { groups, primary, noPads, withPads };
});
check("action groups follow ALS order",
  JSON.stringify(ui.groups) === JSON.stringify(["Monitoring", "Airway and breathing", "Circulation and defib", "Drugs", "Checks"]), ui.groups);
// 5 Dec 2026: All clear (stop compressions) moved next to Start/Continue CPR, per tester feedback.
check("a fixed primary row holds Start CPR, All clear, Charge, Shock and Rhythm check",
  ui.primary.map((b) => b.id).join(",") === "cpr,clear,charge,shock,assess"
  && /Start CPR/i.test(ui.primary[0].label)
  && ui.primary[1].label === "All clear"
  && ui.primary[2].label === "Charge"
  && ui.primary[3].label === "Shock"
  && ui.primary[4].label === "Rhythm check"
  && ui.primary.every((b) => b.h >= 44), ui.primary);
check("disabled defibrillator actions are labelled when pads are off",
  ui.noPads.shock && ui.noPads.shock.disabled && ui.noPads.shock.label === "Shock (pads needed)"
  && ui.noPads.charge && ui.noPads.charge.disabled && ui.noPads.charge.label === "Charge (pads needed)"
  && ui.withPads.shock && !ui.withPads.shock.disabled && ui.withPads.shock.label === "Shock"
  && ui.withPads.charge && !ui.withPads.charge.disabled && ui.withPads.charge.label === "Charge", ui);

const styleSwitch = await page.evaluate(() => {
  const bg = () => getComputedStyle(document.getElementById("scnDefib")).backgroundColor;
  const border = () => getComputedStyle(document.getElementById("scnDefib")).borderTopWidth;
  const colours = () => {
    const box = (sel) => getComputedStyle(document.querySelector(sel)).color;
    return { hr: box(".defib-num-ecg"), spo2: box(".defib-num-spo2"), etco2: box(".defib-num-etco2"), nibp: box(".defib-num-nibp"), rr: box(".defib-num-rr") };
  };
  const caption = () => getComputedStyle(document.getElementById("scnMonCaption")).color;
  const start = { attr: document.documentElement.getAttribute("data-monitor"), bg: bg(), border: border(), colours: colours(), caption: caption(), tile: getComputedStyle(document.querySelector(".defib-num")).backgroundColor, val: getComputedStyle(document.querySelector(".defib-num-val")).color };
  const bedsideBtn = document.getElementById("appMonStyleBarBedside") || document.querySelector('input[value="bedside"]');
  if (bedsideBtn) { bedsideBtn.checked = true; bedsideBtn.dispatchEvent(new Event("change", { bubbles: true })); }
  const bedside = { attr: document.documentElement.getAttribute("data-monitor"), bg: bg(), border: border(), colours: colours(), stored: localStorage.getItem("physiolab:v1:prefs.monitorStyle"), val: getComputedStyle(document.querySelector(".defib-num-val")).color };
  const classicBtn = document.getElementById("appMonStyleBarClassic") || document.querySelector('input[value="classic"]');
  if (classicBtn) { classicBtn.checked = true; classicBtn.dispatchEvent(new Event("change", { bubbles: true })); }
  const classic = { attr: document.documentElement.getAttribute("data-monitor"), bg: bg(), border: border(), colours: colours(), caption: caption(), stored: localStorage.getItem("physiolab:v1:prefs.monitorStyle"), tile: getComputedStyle(document.querySelector(".defib-num")).backgroundColor, val: getComputedStyle(document.querySelector(".defib-num-val")).color };
  return { start, classic, bedside };
});
const hex = (c) => rgbToHex(c);
const paperFamilies = (c) => hex(c.hr) === "#111111" && hex(c.spo2) === "#005a9e" && hex(c.etco2) === "#b34700" && hex(c.nibp) === "#b01070" && hex(c.rr) === "#4e5968";
const blackFamilies = (c) => hex(c.hr) === "#ededed" && hex(c.spo2) === "#4c8ddb" && hex(c.etco2) === "#e07a00" && hex(c.nibp) === "#c44aa8" && hex(c.rr) === "#c8c8c8";
check("switching to Bedside black is a pure black screen with a thicker bezel, and is remembered",
  styleSwitch.bedside.attr === "bedside" && hex(styleSwitch.bedside.bg) === "#000000" && parseFloat(styleSwitch.bedside.border) >= 6 && styleSwitch.bedside.stored === '"bedside"' && blackFamilies(styleSwitch.bedside.colours), styleSwitch.bedside);
check("switching back to Classic restores light paper, a pink grid, beige tiles and dark text, same labelled families",
  styleSwitch.classic.attr === "classic" && hex(styleSwitch.classic.bg) === "#fff9f5" && parseFloat(styleSwitch.classic.border) <= 3 && styleSwitch.classic.stored === '"classic"' && paperFamilies(styleSwitch.classic.colours) && paperFamilies(styleSwitch.start.colours) && hex(styleSwitch.classic.tile) === "#f3e6dc" && hex(styleSwitch.classic.val) === "#111111" && hex(styleSwitch.start.tile) === "#f3e6dc", styleSwitch);

await page.setViewportSize({ width: 390, height: 844 });

await page.evaluate(() => { window.__scn.start("s1"); });
const phoneLayout = await page.evaluate(() => {
  const overflow = ["#scnDefib", "#scnVitals", "#scnMonCaption", "#scnActions"].map((sel) => {
    const el = document.querySelector(sel);
    return el ? { sel, sw: el.scrollWidth, cw: el.clientWidth, overflow: el.scrollWidth > el.clientWidth + 1 } : { sel, missing: true };
  });
  const boxOverflow = Array.from(document.querySelectorAll("#scnVitals .defib-num")).map((el) => ({
    lab: (el.querySelector(".defib-num-lab") || {}).textContent,
    overflow: el.scrollWidth > el.clientWidth + 1,
    font: parseFloat(getComputedStyle(el.querySelector(".stat-val")).fontSize) || 0
  }));
  const moreDock = document.querySelector(".pl-dock-more");
  if (moreDock && moreDock.getAttribute("aria-expanded") !== "true") moreDock.click();
  const primaryH = Array.from(document.querySelectorAll(".act-primary .act-btn")).map((b) => b.getBoundingClientRect().height);
  return { overflow, boxOverflow, primaryH };
});
check("the monitor and primary buttons do not overflow at phone width",
  phoneLayout.overflow.every((r) => !r.overflow && !r.missing)
  && phoneLayout.boxOverflow.every((r) => !r.overflow)
  && phoneLayout.boxOverflow.every((r) => r.font >= 24)
  && phoneLayout.primaryH.every((h) => h >= 44), phoneLayout);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
