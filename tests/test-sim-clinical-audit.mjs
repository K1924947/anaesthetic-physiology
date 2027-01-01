/* Clinical accuracy, NEWS2 arithmetic, blood-gas coherence, and Playwright smoke audit
   for all 13 A to E Scenarios (assets/a2e-cases.js) and all 15 OSCE Stations (assets/osce-cases.js). */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import http from "node:http";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

function check(cond, msg) {
  if (cond) {
    passed++;
    console.log("PASS " + msg);
  } else {
    failed++;
    console.error("FAIL " + msg);
  }
}

function rcpNews2(obs) {
  let rr = 0;
  if (obs.rr <= 8 || obs.rr >= 25) rr = 3;
  else if (obs.rr >= 21) rr = 2;
  else if (obs.rr <= 11) rr = 1;

  let spo2 = 0;
  if (obs.spo2Scale === 2) {
    if (obs.spo2 <= 83) spo2 = 3;
    else if (obs.spo2 <= 85) spo2 = 2;
    else if (obs.spo2 <= 87) spo2 = 1;
    else if (obs.spo2 <= 92) spo2 = 0;
    else if (!obs.onOxygen) spo2 = 0;
    else if (obs.spo2 <= 94) spo2 = 1;
    else if (obs.spo2 <= 96) spo2 = 2;
    else spo2 = 3;
  } else {
    if (obs.spo2 <= 91) spo2 = 3;
    else if (obs.spo2 <= 93) spo2 = 2;
    else if (obs.spo2 <= 95) spo2 = 1;
    else spo2 = 0;
  }

  const o2 = obs.onOxygen ? 2 : 0;

  let sbp = 0;
  if (obs.sbp <= 90 || obs.sbp >= 220) sbp = 3;
  else if (obs.sbp <= 100) sbp = 2;
  else if (obs.sbp <= 110) sbp = 1;

  let hr = 0;
  if (obs.hr <= 40 || obs.hr >= 131) hr = 3;
  else if (obs.hr >= 111) hr = 2;
  else if (obs.hr <= 50 || obs.hr >= 91) hr = 1;

  const acvpu = obs.acvpu === "A" ? 0 : 3;

  let temp = 0;
  if (obs.temp <= 35.0) temp = 3;
  else if (obs.temp >= 39.1) temp = 2;
  else if (obs.temp <= 36.0 || obs.temp >= 38.1) temp = 1;

  return { total: rr + spo2 + o2 + sbp + hr + acvpu + temp, rr, spo2, o2, sbp, hr, acvpu, temp };
}

// 1. Load and audit assets/a2e-cases.js
const a2eSrc = fs.readFileSync(path.join(ROOT, "assets/a2e-cases.js"), "utf8");
const a2eBox = { window: {}, console };
vm.runInNewContext(a2eSrc, a2eBox);
const A2E = a2eBox.window.A2E_CASES;

check(Array.isArray(A2E) && A2E.length === 13, "A2E: 13 cases loaded");
check(!/\u2014|\u2013/.test(a2eSrc), "A2E: zero em dashes and zero en dashes");
check(!/\bmcg\b/i.test(a2eSrc), "A2E: zero mcg abbreviations");
check(!/IV cannula flushed and retained/i.test(a2eSrc), "A2E Case 4: no unsafe allergen cannula flush");

for (let i = 0; i < A2E.length; i++) {
  const c = A2E[i];
  check(c.number === i + 1, `A2E #${i + 1} [${c.id}]: sequential case number`);
  const n = rcpNews2(c.initialObs);
  check(Number.isInteger(n.total) && n.total >= 0 && n.total <= 20, `A2E #${c.number} [${c.id}]: valid RCP NEWS2 (${n.total})`);
  if (/V4/.test(c.initialObs.gcs || "")) {
    check(c.initialObs.acvpu !== "A", `A2E #${c.number} [${c.id}]: GCS V4 matches non-Alert ACVPU (${c.initialObs.acvpu})`);
  }
  const surname = (c.patientMeta?.name || "").split(/\s+/).pop();
  check(surname && c.handover.includes(surname), `A2E #${c.number} [${c.id}]: patientMeta (${c.patientMeta?.name}) matches handover`);
  check(c.actions.some(a => a.isSbar === true), `A2E #${c.number} [${c.id}]: has isSbar action`);
}

// Case 13: Acute Kidney Injury with Hyperkalaemia (UKKA 2023, NICE NG148)
const aki = A2E.find(c => c.id === "aki-hyperkalaemia");
check(!!aki && aki.number === 13, "A2E Case 13: aki-hyperkalaemia present as case 13");
if (aki) {
  const ids = aki.actions.map(a => a.id);
  for (const need of ["ecg_aki", "vbg_aki", "fluid_assess_aki", "iv_calcium_aki", "iv_insulin_glucose_aki", "neb_salbutamol_aki", "stop_drugs_aki", "fluid_challenge_aki", "catheter_aki", "stage_aki", "escalate_aki"]) {
    const a = aki.actions.find(x => x.id === need);
    check(!!a && a.essential === true, `A2E Case 13: essential action ${need}`);
  }
  const txt = JSON.stringify(aki);
  check(/30 mL over 10 min/.test(txt) && /10 mL over 5 min/.test(txt), "A2E Case 13: UKKA 2023 IV calcium doses");
  check(/10 units in 25 g glucose/.test(txt), "A2E Case 13: UKKA 2023 insulin-glucose dose");
  check(/salbutamol 10 to 20 mg/.test(txt), "A2E Case 13: UKKA 2023 salbutamol adjunct dose");
  check(/0\.5 mL\/kg\/hour/.test(txt) && /26 micromol\/L/.test(txt), "A2E Case 13: NICE NG148 AKI detection criteria");
  check(/July 2026/.test(aki.debrief.references.join(" ")) && /senior/.test(aki.debrief.references.join(" ")), "A2E Case 13: source line notes UKKA 2026 update and senior dose check");
  check(/NICE NG148/.test(aki.debrief.references.join(" ")), "A2E Case 13: cites NICE NG148");
  check(aki.actions.some(a => a.harmful), "A2E Case 13: has a harmful option");
  check(!!aki.examZones && aki.examZones.length === 7 && !!aki.patientMeta, "A2E Case 13: CPX profile and 7 exam zones");
}

// Blood gas Henderson-Hasselbalch coherence checks
const hhPairs = [
  { name: "Case 2 Asthma ABG", pH: 7.34, pco2: 5.9, hco3: 23.0 },
  { name: "Case 3 COPD ABG", pH: 7.28, pco2: 8.9, hco3: 31.0 },
  { name: "Case 8 Opioid ABG", pH: 7.21, pco2: 8.6, hco3: 25.0 }
];
for (const g of hhPairs) {
  const calcPh = 6.10 + Math.log10(g.hco3 / (0.225 * g.pco2));
  check(Math.abs(calcPh - g.pH) <= 0.015, `A2E HH coherence ${g.name}: stated=${g.pH}, calc=${calcPh.toFixed(3)}`);
}

// 2. Load and audit assets/osce-cases.js
const osceSrc = fs.readFileSync(path.join(ROOT, "assets/osce-cases.js"), "utf8");
const osceBox = { window: {}, console };
osceBox.global = osceBox.window;
vm.runInNewContext(osceSrc, osceBox);
const OSCE = osceBox.window.OSCE_CASES.STATIONS;

check(Array.isArray(OSCE) && OSCE.length === 15, "OSCE: 15 stations loaded");
check(!/\u2014|\u2013/.test(osceSrc), "OSCE: zero em dashes and zero en dashes");
check(!/\bmcg\b/i.test(osceSrc), "OSCE: zero mcg abbreviations");
check(!/NICE NG103/.test(osceSrc) && /NICE CG103/.test(osceSrc), "OSCE #7: uses NICE CG103 (not NG103)");
check(!/STOP-BANG[^\n]*6\/8/.test(osceSrc) && /STOP-BANG score 8\/8/.test(osceSrc), "OSCE #11: STOP-BANG score is 8/8");

for (let i = 0; i < OSCE.length; i++) {
  const s = OSCE[i];
  const o = s.observations;
  if (/PEWS/i.test(o.news2Band)) {
    check(true, `OSCE #${i + 1} [${s.id}]: uses paediatric PEWS`);
    continue;
  }
  const rr = parseInt(o.rr.val, 10);
  const spo2 = parseInt(o.spo2.val, 10);
  const onOxygen = !/on air/i.test(o.spo2.val);
  const spo2Scale = /Scale 2/i.test(o.news2Band) ? 2 : 1;
  const sbp = parseInt(o.bp.val.split("/")[0], 10);
  const hr = parseInt(o.hr.val, 10);
  const temp = parseFloat(o.temp.val);
  const acvpu = /Alert/i.test(o.acvpu.val) ? "A" : (/Confusion/i.test(o.acvpu.val) ? "C" : "V");
  const calc = rcpNews2({ rr, spo2, spo2Scale, onOxygen, sbp, hr, temp, acvpu });
  check(calc.total === o.news2, `OSCE #${i + 1} [${s.id}]: RCP NEWS2 matches (${o.news2} == ${calc.total})`);
}

// 3. Playwright smoke check on A_to_E_Scenarios.html and OSCE_Stations.html at 390x844 and 1280x800
const pwMod = await import("/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js");
const chromium = pwMod.chromium || pwMod.default?.chromium;

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const filePath = path.join(ROOT, urlPath === "/" ? "index.html" : urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

try {
  for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1280x800", width: 1280, height: 800 }]) {
    for (const pageFile of ["A_to_E_Scenarios.html", "OSCE_Stations.html"]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", e => errors.push("pageerror: " + e.message));
      page.on("console", m => { if (m.type() === "error") errors.push("console.error: " + m.text()); });

      await page.goto(`${baseUrl}/${pageFile}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(300);

      if (pageFile === "A_to_E_Scenarios.html") {
        const cardCount = await page.locator(".a2e-case-card, [data-case-id]").count();
        check(cardCount >= 12, `Playwright ${pageFile} (${vp.name}): >= 12 cases rendered (${cardCount})`);
      } else {
        const stCount = await page.locator(".osce-station-card, [data-station-id]").count();
        check(stCount >= 15, `Playwright ${pageFile} (${vp.name}): >= 15 stations rendered (${stCount})`);
      }
      check(errors.length === 0, `Playwright ${pageFile} (${vp.name}): zero console/page errors${errors.length ? " (" + errors.join("; ") + ")" : ""}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
