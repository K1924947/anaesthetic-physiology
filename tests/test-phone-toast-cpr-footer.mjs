// Phone toast after Resus actions (no jump to feedback), prominent
// Complete 2 min CPR cycle control, split airway/oxygen actions, and
// footer feedback wording with a nowrap link.
// Run from the worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-phone-toast-cpr-footer.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8802";
const results = [];
function check(name, ok, extra) { results.push({ name, ok }); console.log(ok ? "PASS" : "FAIL", name, ok ? "" : JSON.stringify(extra, null, 1)); }

const form = "https://docs.google.com/forms/d/e/1FAIpQLSf4l2wWHzyrh2k_BOJ1YFn13PWgKmvEzHXuxePAqpYLk6wyxA/viewform?usp=publish-editor";

const htmls = fs.readdirSync(".").filter((f) => f.endsWith(".html"));
const footerPages = [];
for (const f of htmls) {
  const s = fs.readFileSync(f, "utf8");
  if (/footer-feedback|about-note|ds-row__title">Give feedback/.test(s)) footerPages.push({ f, s });
}
const dangling = footerPages.filter(({ s }) => /2 minute feedback form|2 minute form/.test(s) && !/2&nbsp;minute/.test(s));
check("no page still uses a wrapping '2 minute feedback form' phrase", dangling.length === 0, dangling.map((d) => d.f));

const index = fs.readFileSync("index.html", "utf8");
check("home about-note invites usefulness feedback and uses a Give feedback link",
  /I really appreciate feedback: spotted an error, have an idea, or just want to say how useful you found it\?/.test(index)
  && /about-note[\s\S]*?>Give feedback<\/a>/.test(index)
  && !/em dash|—/.test(index.match(/about-note[\s\S]{0,600}/)[0]),
  { snippet: (index.match(/class="about-note"[\s\S]{0,500}/) || [""])[0].slice(0, 400) });

const profile = fs.readFileSync("profile.html", "utf8");
check("profile feedback row invites usefulness feedback",
  /I really appreciate feedback: spotted an error, have an idea, or just want to say how useful you found it\?/.test(profile));

const resusHtml = fs.readFileSync("Resus_Scenarios.html", "utf8");
check("Resus footer-disc invites usefulness feedback and names the case number",
  /I really appreciate feedback:/.test(resusHtml)
  && /how useful you found it\?/.test(resusHtml)
  && /name the case number/.test(resusHtml));

const site = fs.readFileSync("assets/site.css", "utf8");
const layout = fs.readFileSync("assets/layout.css", "utf8");
check("Give feedback and about-note links are set not to wrap",
  /\.footer-feedback[\s\S]{0,200}white-space:\s*nowrap/.test(site)
  && /\.about-note a[\s\S]{0,200}white-space:\s*nowrap/.test(layout));

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const errors = [];
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

await page.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__scn && window.__scn.all, null, { timeout: 10000 });
check("page loads without console errors", errors.length === 0, errors);

const split = await page.evaluate(() => {
  const acts = window.__scn.ACTIONS || (typeof ACTIONS !== "undefined" ? ACTIONS : []);
  // ACTIONS may not be on __scn; read buttons after starting a case
  window.__scn.setHints(false);
  window.__scn.start("s1");
  const labs = Array.from(document.querySelectorAll("#scnActions .act-btn")).map((b) => ({ id: b.getAttribute("data-a"), lab: b.textContent.trim(), disabled: b.disabled }));
  const ox = labs.find((a) => a.id === "oxygen");
  const air = labs.find((a) => a.id === "airwayCheck");
  const bundled = labs.filter((a) => /100% oxygen and check/i.test(a.lab));
  return { ox, air, bundled, n: labs.length };
});
check("Give 100% oxygen and Check the airway are separate actions",
  split.ox && /Give 100% oxygen/.test(split.ox.lab)
  && split.air && /Check the airway/.test(split.air.lab)
  && split.bundled.length === 0, split);

const cprOff = await page.evaluate(() => {
  const group = document.querySelector(".act-btn[data-a='ff']");
  const primary = document.querySelector(".act-primary .act-btn[data-a='ff']");
  return {
    inPrimary: !!primary,
    group: group ? { lab: group.textContent.trim(), disabled: group.disabled, h: group.getBoundingClientRect().height, aria: group.getAttribute("aria-label") } : null
  };
});
check("Complete 2 min CPR cycle is disabled and not in the primary bar when CPR is not running",
  !cprOff.inPrimary && cprOff.group && cprOff.group.disabled && /Complete 2 min CPR cycle/.test(cprOff.group.lab), cprOff);

const afterCpr = await page.evaluate(() => {
  const y0 = window.scrollY;
  window.__scn.act("cpr");
  const y1 = window.scrollY;
  const toast = document.getElementById("scnToast");
  const tr = toast && !toast.hidden ? toast.getBoundingClientRect() : null;
  const icon = toast && toast.querySelector(".scn-toast__icon");
  const verdict = toast && (toast.querySelector(".scn-toast__verdict") || {}).textContent;
  const text = toast && (toast.querySelector(".scn-toast__text") || {}).textContent;
  const live = toast && toast.getAttribute("aria-live");
  const ff = document.querySelector(".act-primary .act-btn[data-a='ff']");
  const fr = ff && ff.getBoundingClientRect();
  const bar = document.querySelector(".app-tabbar");
  const barTop = bar ? bar.getBoundingClientRect().top : innerHeight;
  const topbar = document.querySelector(".app-topbar");
  const topBottom = topbar ? topbar.getBoundingClientRect().bottom : 0;
  return {
    y0, y1,
    toast: toast ? { hidden: toast.hidden, live, role: toast.getAttribute("role"), verdict, text, hasIcon: !!(icon && icon.querySelector("svg, .icon, .verdict-glyph")), top: tr && tr.top, bottom: tr && tr.bottom, left: tr && tr.left } : null,
    ff: ff ? { lab: ff.textContent.trim(), aria: ff.getAttribute("aria-label"), disabled: ff.disabled, h: fr.height, top: fr.top, bottom: fr.bottom, w: fr.width, hasIcon: !!ff.querySelector(".act-ff-icon") } : null,
    barTop, topBottom, vh: innerHeight, safe: getComputedStyle(document.documentElement).getPropertyValue("--ds-topbar-h")
  };
});
check("on a 390 px viewport, doing an action does not change the page scroll position",
  afterCpr.y0 === afterCpr.y1, afterCpr);
check("a compact toast appears above the tab bar with an icon and a verdict label, aria-live polite, and does not cover the ECG",
  afterCpr.toast && !afterCpr.toast.hidden
  && afterCpr.toast.live === "polite"
  && afterCpr.toast.hasIcon
  && afterCpr.toast.verdict
  && afterCpr.toast.bottom <= afterCpr.barTop + 1
  && afterCpr.toast.top > afterCpr.vh * 0.5, afterCpr);

check("Complete 2 min CPR cycle is a large primary control while CPR is running, with an icon and the cycle time",
  afterCpr.ff && !afterCpr.ff.disabled
  && afterCpr.ff.h >= 44
  && afterCpr.ff.w >= 200
  && afterCpr.ff.hasIcon
  && /Complete 2 min CPR cycle/.test(afterCpr.ff.lab)
  && /\d:\d\d left|cycle complete/.test(afterCpr.ff.lab)
  && afterCpr.ff.top >= 0
  && afterCpr.ff.bottom <= afterCpr.barTop + 0.5, afterCpr.ff);

// toast tap-to-dismiss
await page.evaluate(() => document.getElementById("scnToast").click());
const dismissed = await page.evaluate(() => {
  const t = document.getElementById("scnToast");
  return !t || t.hidden;
});
check("tapping the toast dismisses it", dismissed, { dismissed });

// keyboard: ff button can be focused
const kb = await page.evaluate(() => {
  const ff = document.querySelector(".act-primary .act-btn[data-a='ff']");
  if (!ff) return { missing: true };
  ff.focus();
  return { focus: document.activeElement === ff, disabled: ff.disabled };
});
check("the CPR cycle button is keyboard-focusable while CPR is running", kb.focus && !kb.disabled, kb);

// desktop: no toast, no scroll-into-feedback, but ff still in primary when CPR on
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => { window.__scn.start("s1"); window.__scn.act("cpr"); });
await page.locator(".scn-card-main").scrollIntoViewIfNeeded();
await page.waitForTimeout(100);
const desk = await page.evaluate(() => {
  const toast = document.getElementById("scnToast");
  const cs = toast ? getComputedStyle(toast) : null;
  const ff = document.querySelector("#scnFfHost .act-btn[data-a='ff'], .scn-clock-row .act-btn[data-a='ff']");
  const fr = ff && ff.getBoundingClientRect();
  const four = Array.from(document.querySelectorAll(".act-primary .act-btn")).filter((b) => b.getAttribute("data-a") !== "ff");
  const clock = document.querySelector(".scn-clock-row").getBoundingClientRect();
  return {
    toastDisplay: cs && cs.display,
    ff: ff ? { lab: ff.textContent.trim(), h: fr.height, top: fr.top, visible: fr.height > 0 && getComputedStyle(ff).display !== "none" } : null,
    four: four.map((b) => b.getAttribute("data-a")),
    inPrimary: !!document.querySelector(".act-primary .act-btn[data-a='ff']"),
    clockTop: clock.top
  };
});
check("desktop keeps the five primary actions and shows the CPR cycle button beside the cycle timer when CPR is running, with no toast",
  // 5 Dec 2026: All clear moved next to CPR; on wide screens the clock row sits under the monitor in the
  // monitor column, so the button only has to be on screen (800 px tall viewport), not in the top 400 px.
  JSON.stringify(desk.four) === JSON.stringify(["cpr", "clear", "charge", "shock", "assess"])
  && !desk.inPrimary
  && desk.ff && desk.ff.visible && desk.ff.h >= 44 && desk.ff.top >= 0 && desk.ff.top + desk.ff.h <= 800
  && /Complete 2 min CPR cycle/.test(desk.ff.lab)
  && desk.toastDisplay === "none", desk);

// nowrap measured on home at a narrow width
await page.setViewportSize({ width: 360, height: 800 });
await page.goto(BASE + "/index.html", { waitUntil: "load" });
const wrap = await page.evaluate(() => {
  const a = document.querySelector(".about-note a");
  if (!a) return { missing: true };
  const r = a.getBoundingClientRect();
  const cs = getComputedStyle(a);
  return { text: a.textContent, nowrap: cs.whiteSpace === "nowrap", h: r.height, line: parseFloat(cs.lineHeight) || 0 };
});
check("home Give feedback link stays on one line at 360 px",
  wrap.text === "Give feedback" && wrap.nowrap && (wrap.line === 0 || wrap.h <= wrap.line * 1.6 + 4), wrap);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
