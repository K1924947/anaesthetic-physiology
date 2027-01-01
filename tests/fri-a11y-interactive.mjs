// Interactive-state pass: opens tabs, controls sheets and quiz starts, then rechecks.
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
const { chromium } = pkg;
const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8893";
const PAGES = ["ABG_Acid_Base.html","Airway_Ventilation.html","Arterial_Waveform.html","Capnography_Monitoring.html",
  "Cardiac_Action_Potential.html","Cardiac_Murmurs.html","Control_Of_Breathing.html","ECG_3D.html",
  "ECG_Basics.html","ECG_Conduction.html","ECG_Rhythm_Quiz.html","HF_Notes.html","IV_Kinetics_CSHT.html",
  "Inhalational_MAC.html","Local_Anaesthetics.html","Lung_Mechanics.html","MI_Timeline.html",
  "Neuromuscular_Blockade.html","PV_Loop.html","Spirometry.html","VQ_Oxygen_Delivery.html"];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
for (const pg of PAGES) {
  for (const [w, h, scheme] of [[360, 740, "light"], [390, 844, "dark"], [740, 360, "light"]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await ctx.addInitScript((s) => { try { localStorage.setItem("physiolab:v1:prefs.theme", JSON.stringify(s)); } catch (e) {} }, scheme);
    const p = await ctx.newPage(); p.setDefaultTimeout(4000);
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)));
    p.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 120)); });
    const issues = new Set();
    const snap = async (tag) => {
      const r = await p.evaluate(() => {
        const out = [];
        const vw = innerWidth;
        if (document.documentElement.scrollWidth > vw + 1) out.push("overflow " + document.documentElement.scrollWidth);
        const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
        for (const el of document.querySelectorAll('button, a[href], select, summary, [role=tab], input:not([type=hidden])')) {
          if (!vis(el)) continue;
          let r = el.getBoundingClientRect();
          if (el.tagName === "A" && getComputedStyle(el).display === "inline") continue;
          if ((el.type === "checkbox" || el.type === "radio") && el.closest("label")) r = el.closest("label").getBoundingClientRect();
          if (r.height < 43.5 && r.height > 0) out.push("tap " + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + (el.className && el.className.baseVal === undefined ? String(el.className).split(" ")[0] : "") + ' "' + (el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 22) + '" ' + Math.round(r.width) + "x" + Math.round(r.height));
        }
        for (const el of document.querySelectorAll('button, [role=tab]')) {
          if (!vis(el)) continue;
          const n = (el.getAttribute("aria-label") || el.textContent || "").trim() || (el.getAttribute("title") || "");
          if (!n) out.push("noname " + el.outerHTML.slice(0, 80));
        }
        return out;
      });
      r.forEach((x) => issues.add(tag + ": " + x));
    };
    try {
      await p.goto(BASE + "/" + pg, { waitUntil: "load", timeout: 20000 });
      await p.waitForTimeout(600);
      // open controls sheet if present
      const cb = p.locator("#appCtrlBtn");
      if (await cb.count() && await cb.isVisible()) { await cb.click(); await p.waitForTimeout(300); await snap("sheet"); await p.keyboard.press("Escape"); await p.waitForTimeout(200); }
      // click each tab
      const tabs = p.locator('[role=tab]');
      const n = await tabs.count();
      for (let i = 0; i < Math.min(n, 8); i++) {
        const t = tabs.nth(i);
        if (!(await t.isVisible())) continue;
        const label = (await t.textContent() || "").trim().slice(0, 18);
        try { await t.click({ timeout: 3000 }); } catch (e) { continue; }
        await p.waitForTimeout(350);
        await snap("tab " + label);
      }
      // start quiz if a Start button exists
      const st = p.locator('button:visible', { hasText: /^\s*Start\s*$/ });
      if (await st.count()) { try { await st.first().click({ timeout: 3000 }); await p.waitForTimeout(500); await snap("start"); } catch (e) {} }
      // open all details
      await p.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
      await p.waitForTimeout(200);
      await snap("details");
    } catch (e) { issues.add("FAIL " + e.message.slice(0, 100)); }
    if (errs.length) issues.add("errors: " + [...new Set(errs)].join(" | "));
    if (issues.size) { console.log("##", pg, w + "x" + h, scheme); [...issues].slice(0, 40).forEach((x) => console.log("   ", x)); }
    await ctx.close();
  }
}
await b.close();
