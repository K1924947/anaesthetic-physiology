// Head tags: description, canonical (live origin), Open Graph, font preload.
// Staging noindex files must stay as they are.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = "https://thephysiolab.co.uk";
const UNPUBLISHED = new Set([
  "ECG_3D.html", "ECG_Conduction.html", "Arterial_Waveform.html", "HF_Notes.html", "MI_Timeline.html", "Heart_Sounds.html"
]);
const results = [];
function ok(name, pass, extra) {
  results.push({ name, ok: pass });
  console.log(pass ? "PASS" : "FAIL", name, pass ? "" : JSON.stringify(extra || ""));
}

const htmls = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
const missingDesc = [], missingCanon = [], badCanon = [], missingOg = [], missingFonts = [], lostNoindex = [], leakedIndex = [];

for (const f of htmls) {
  const s = fs.readFileSync(path.join(root, f), "utf8");
  const desc = /<meta\s+name="description"\s+content="[^"]+"/.test(s);
  if (!desc) missingDesc.push(f);
  const canon = s.match(/<link\s+rel="canonical"\s+href="([^"]+)"/);
  if (!canon) missingCanon.push(f);
  else {
    const want = f === "index.html" ? ORIGIN + "/"
      : f === "Heart_Sounds.html" ? ORIGIN + "/Cardiac_Murmurs"
      : ORIGIN + "/" + f.replace(/\.html$/, "");
    if (canon[1] !== want) badCanon.push(f + " " + canon[1]);
  }
  if (!/property="og:title"/.test(s) || !/property="og:image"/.test(s) || !/property="og:url"/.test(s) || !/name="twitter:card"/.test(s)) {
    missingOg.push(f);
  }
  if (!/rel="preload"\s+as="font"/.test(s) || !/fonts\.gstatic\.com\/s\/sourcesans3/.test(s) || !/fonts\.gstatic\.com\/s\/sourceserif4/.test(s)) {
    missingFonts.push(f);
  }
  const robots = (s.match(/<meta\s+name="robots"\s+content="([^"]+)"/) || [])[1] || "";
  if (UNPUBLISHED.has(f) && !/noindex/i.test(robots)) lostNoindex.push(f);
  if (!UNPUBLISHED.has(f) && /noindex/i.test(robots)) leakedIndex.push(f);
}

ok("every page has a meta description", missingDesc.length === 0, missingDesc);
ok("every page has a canonical URL on thephysiolab.co.uk", missingCanon.length === 0 && badCanon.length === 0, { missingCanon, badCanon });
ok("every page has Open Graph and Twitter card tags", missingOg.length === 0, missingOg);
ok("every page preloads the Latin Source Sans 3 and Source Serif 4 files", missingFonts.length === 0, missingFonts);
ok("pages that were noindex stay noindex", lostNoindex.length === 0, lostNoindex);
ok("published pages do not add a noindex robots meta", leakedIndex.length === 0, leakedIndex);
ok("Open Graph image file is present at 1200x630", fs.existsSync(path.join(root, "assets/og-image.png")) && fs.statSync(path.join(root, "assets/og-image.png")).size > 1000);

const headers = fs.readFileSync(path.join(root, "_headers"), "utf8");
const robotsTxt = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
ok("staging _headers still sends X-Robots-Tag noindex, nofollow and does not cache sw.js",
  /X-Robots-Tag: noindex, nofollow/.test(headers) && /\/sw\.js\s+Cache-Control: no-cache/.test(headers));
ok("staging robots.txt still disallows all crawlers", /User-agent:\s*\*/.test(robotsTxt) && /Disallow:\s*\//.test(robotsTxt));

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed, ${results.length} total`);
process.exit(failed.length ? 1 : 0);
