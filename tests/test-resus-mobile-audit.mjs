// Mobile stress & 28-scenario audit for Resus_Scenarios.html
// Run from worktree root: PHYSIO_BASE=http://127.0.0.1:<port> node tests/test-resus-mobile-audit.mjs
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
const { chromium } = pkg;

const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:18768";
const results = [];
function pass(name, extra) { results.push({ name, ok: true }); console.log("PASS", name, extra ? JSON.stringify(extra).slice(0, 220) : ""); }
function fail(name, extra) { results.push({ name, ok: false }); console.log("FAIL", name, JSON.stringify(extra, null, 1).slice(0, 600)); }
function check(name, ok, extra) { if (ok) pass(name, extra); else fail(name, extra); }

const ALL_28 = [
  "s1", "h3", "h13", "h4", "h14", "h9", "h18",
  "s2", "h1", "h2", "h15", "h16", "h17",
  "s3", "h8", "h11", "h12",
  "s4", "h5", "h22",
  "s5", "h7", "h19", "h20",
  "h6", "h21", "s6", "h10"
];

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

const MATRIX = [
  { name: "360x800-light", width: 360, height: 800, theme: "light" },
  { name: "360x800-dark",  width: 360, height: 800, theme: "dark" },
  { name: "390x844-light", width: 390, height: 844, theme: "light" },
  { name: "390x844-dark",  width: 390, height: 844, theme: "dark" },
];

for (const cfg of MATRIX) {
  const ctx = await browser.newContext({ viewport: { width: cfg.width, height: cfg.height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console.error: " + m.text()); });

  await page.addInitScript((t) => {
    try { localStorage.setItem("pl-theme", t); localStorage.setItem("theme", t); } catch {}
  }, cfg.theme);

  await page.goto(BASE + "/Resus_Scenarios.html", { waitUntil: "domcontentloaded", timeout: 15000 });
  await page.waitForFunction(() => !!window.__scn && typeof window.__scn.start === "function", null, { timeout: 15000 });
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), cfg.theme);
  await page.waitForTimeout(100);

  // 1. Initial load: zero overflow & all interactive button/select/tab controls >= 44px
  const initial = await page.evaluate(() => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    const small = [];
    for (const el of document.querySelectorAll("#scnWrap button, #scnWrap select, #scnWrap input, #scnWrap [role='button'], #scnWrap [role='tab']")) {
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || r.right < 0 || r.left > iw + 20) continue;
      if (r.height < 43.5 || r.width < 43.5) {
        small.push({ id: el.id || "", cls: String(el.className || "").slice(0, 40), text: (el.textContent || "").trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
      }
    }
    return { overflow: sw > iw + 1, sw, iw, small };
  });
  check(`[${cfg.name}] zero horizontal overflow on chooser`, !initial.overflow, { sw: initial.sw, iw: initial.iw });
  check(`[${cfg.name}] chooser controls >= 44px`, initial.small.length === 0, initial.small.slice(0, 10));

  // 2. All 28 scenarios render in case menu
  const picker = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("[data-scn], [data-id], #scnList button, #scnPicker button"));
    const ids = btns.map(b => b.getAttribute("data-scn") || b.getAttribute("data-id")).filter(Boolean);
    return [...new Set(ids)];
  });
  const missing28 = ALL_28.filter(id => !picker.includes(id));
  check(`[${cfg.name}] all 28 scenarios render in case menu`, missing28.length === 0, { found: picker.length, missing: missing28 });

  // 3. On 360x800-light, launch all 28 scenarios and verify zero overflow + h18 HCO3-/Mg2+ ABG parsing
  if (cfg.name === "360x800-light") {
    const launchIssues = [];
    for (const id of ALL_28) {
      const r = await page.evaluate((sid) => {
        window.__scn.start(sid);
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        return { sid, overflow: sw > iw + 1, sw, iw, active: window.__scn.sim?.scn?.id === sid };
      }, id);
      if (!r.active || r.overflow) launchIssues.push(r);
    }
    check(`[${cfg.name}] all 28 scenarios launch cleanly with zero overflow`, launchIssues.length === 0, launchIssues);

    // Verify h18 blood gas displays HCO3- and Mg2+
    const h18Gas = await page.evaluate(() => {
      const s = window.__scn;
      s.useFakeTimers(true);
      s.start("h18");
      s.ask("gas");
      s.advanceTimers(11000);
      const text = (document.querySelector("#scnInfoList, .scn-info-list") || document.body).textContent || "";
      const hasHco3 = /HCO3-/.test(text) && /30\s*mmol\/L/.test(text);
      const hasMg = /Mg2\+/.test(text) && /0\.6\s*mmol\/L/.test(text);
      s.useFakeTimers(false);
      return { hasHco3, hasMg };
    });
    check(`[${cfg.name}] h18 blood gas renders HCO3- and Mg2+`, h18Gas.hasHco3 && h18Gas.hasMg, h18Gas);
  }

  // 4. Test #random and #challenge
  await page.evaluate(() => { location.hash = "#random"; });
  await page.waitForFunction(() => !!window.__scn.sim && !!window.__scn.sim.scn && !!window.__scn.sim.random, null, { timeout: 5000 });
  const randRes = await page.evaluate(() => ({
    id: window.__scn.sim.scn.id,
    random: !!window.__scn.sim.random,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1
  }));
  check(`[${cfg.name}] #random launches a random scenario`, !!randRes.id && randRes.random && !randRes.overflow, randRes);

  await page.evaluate(() => { location.hash = "#challenge"; });
  await page.waitForFunction(() => !!window.__scn.sim && window.__scn.challenge().on === true, null, { timeout: 5000 });
  const chalRes = await page.evaluate(() => ({
    id: window.__scn.sim.scn.id,
    challengeOn: window.__scn.challenge().on,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1
  }));
  check(`[${cfg.name}] #challenge launches Challenge mode`, !!chalRes.id && chalRes.challengeOn && !chalRes.overflow, chalRes);

  // 5. Stress test docked phone actions + slide-up sheet on s1 (VF), h1 (hyperK arrest), s4 (SVT)
  const s1Res = await page.evaluate(() => {
    const s = window.__scn;
    s.start("s1");
    const moreDock = document.querySelector(".pl-dock-more");
    if (moreDock) moreDock.click();
    const primBtns = Array.from(document.querySelectorAll(".pl-dock .act-primary .act-btn")).filter(b => b.getBoundingClientRect().height > 0);
    const tabBtns = Array.from(document.querySelectorAll(".pl-dock .pl-act-tab")).filter(b => b.getBoundingClientRect().height > 0);
    const minPrimH = primBtns.length ? Math.min(...primBtns.map(b => Math.round(b.getBoundingClientRect().height))) : 0;
    const minTabH = tabBtns.length ? Math.min(...tabBtns.map(b => Math.round(b.getBoundingClientRect().height))) : 0;
    if (tabBtns[0]) tabBtns[0].click();
    const sheetOpen = !!document.querySelector(".pl-dock.pl-sheet-open");
    const sheetBtns = Array.from(document.querySelectorAll(".pl-dock.pl-sheet-open .act-group.pl-on .act-btn")).filter(b => b.getBoundingClientRect().height > 0);
    const minSheetH = sheetBtns.length ? Math.min(...sheetBtns.map(b => Math.round(b.getBoundingClientRect().height))) : 0;
    const closeBtn = document.querySelector(".pl-dock .pl-sheet-close");
    if (closeBtn) closeBtn.click();
    s.act("charge");
    s.act("clear");
    s.act("shock");
    s.act("cpr");
    s.act("ff");
    s.act("assess");
    return { primCount: primBtns.length, minPrimH, tabCount: tabBtns.length, minTabH, sheetOpen, minSheetH, shocks: s.sim.shocks, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  check(`[${cfg.name}] s1 (VF) docked actions + slide-up sheet + shock/CPR >= 44px`,
    s1Res.primCount >= 4 && s1Res.minPrimH >= 44 && s1Res.tabCount === 5 && s1Res.minTabH >= 44 && s1Res.sheetOpen && s1Res.minSheetH >= 44 && s1Res.shocks >= 1 && !s1Res.overflow, s1Res);

  const h1Res = await page.evaluate(() => {
    const s = window.__scn;
    s.start("h1");
    s.act("cpr");
    s.act("adr");
    s.act("calcium:arrest");
    s.act("bicarb");
    s.act("insulin");
    return { didAdr: !!s.sim.did.adr, didCa: !!s.sim.did.calcium, didBicarb: !!s.sim.did.bicarb, didIns: !!s.sim.did.insulin, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  check(`[${cfg.name}] h1 (HyperK arrest) drug sequence works`, h1Res.didAdr && h1Res.didCa && h1Res.didBicarb && h1Res.didIns && !h1Res.overflow, h1Res);

  const s4Res = await page.evaluate(() => {
    const s = window.__scn;
    s.start("s4");
    s.act("vagal");
    s.act("aden:6");
    s.act("aden:12");
    return { done: !!s.sim.done, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  check(`[${cfg.name}] s4 (SVT) vagal + adenosine sequence works`, s4Res.done && !s4Res.overflow, s4Res);

  check(`[${cfg.name}] zero console/page errors`, errors.length === 0, errors);
  await ctx.close();
}

await browser.close();
const passed = results.filter(r => r.ok).length;
const failed = results.filter(r => !r.ok).length;
console.log(`\n${passed} passed, ${failed} failed, ${results.length} total`);
process.exit(failed ? 1 : 0);
