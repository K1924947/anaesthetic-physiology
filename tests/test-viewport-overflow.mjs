// No sideways overflow on phones at 360, 390 and 430 px, both themes.
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
const { chromium } = pkg;
const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8794";
const htmls = fs.readdirSync(".").filter((f) => f.endsWith(".html"));
const results = [];
function check(name, ok, extra) { results.push({ name, ok }); console.log(ok ? "PASS" : "FAIL", name, ok ? "" : JSON.stringify(extra)); }

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
for (const width of [360, 390, 430]) {
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme, isMobile: true, hasTouch: true });
    const bad = [];
    for (const f of htmls) {
      const p = await ctx.newPage();
      await p.goto(BASE + "/" + f, { waitUntil: "load" });
      await p.waitForTimeout(150);
      const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth }));
      if (r.sw > r.vw) bad.push(f + " " + r.sw + ">" + r.vw);
      await p.close();
    }
    check(width + " px " + scheme + ": no page scrolls sideways", bad.length === 0, bad);
    await ctx.close();
  }
}
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
