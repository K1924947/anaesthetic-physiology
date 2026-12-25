import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const { chromium } = pkg;
const ROOT = process.cwd();
const SHOTS = "/workspace/shots-2026-12-25";
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json"
};

const server = http.createServer((req, res) => {
  const clean = (req.url || "/").split("?")[0].split("#")[0];
  let rel = clean === "/" ? "index.html" : clean.replace(/^\//, "");
  let fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp) && !path.extname(fp) && fs.existsSync(fp + ".html")) fp += ".html";
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(fp);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const BASE = "http://127.0.0.1:" + port;

const results = [];
function check(name, ok, extra) {
  results.push({ name, ok });
  console.log((ok ? "PASS" : "FAIL") + " " + name + (ok ? "" : " :: " + JSON.stringify(extra)));
}

/* Static source hygiene & schema checks */
for (const relFile of ["OSCE_Stations.html", "assets/osce.css", "assets/osce-cases.js", "assets/osce-engine.js"]) {
  const raw = fs.readFileSync(path.join(ROOT, relFile), "utf8");
  check("Hygiene " + relFile + ": zero em/en dashes", !/[\u2014\u2013]/.test(raw), relFile);
  check("Hygiene " + relFile + ": zero mcg abbreviation", !/\bmcg\b/i.test(raw), relFile);
}

/* Static 100% checklist-to-intent/exam coverage check across all 15 stations */
{
  const casesSrc = fs.readFileSync(path.join(ROOT, "assets/osce-cases.js"), "utf8");
  const fakeWin = {};
  new Function("window", casesSrc)(fakeWin);
  const stations = fakeWin.OSCE_CASES.STATIONS;
  check("Schema: 15 stations defined in osce-cases.js", stations.length === 15, { count: stations.length });
  const gaps = [];
  for (const s of stations) {
    const coveredIds = new Set([
      ...s.intents.map((i) => i.checklistId),
      ...s.exams.map((e) => e.checklistId)
    ]);
    const missing = s.checklist.filter((c) => !coveredIds.has(c.id)).map((c) => c.id);
    if (missing.length) gaps.push({ id: s.id, missing });
  }
  check("Schema: 100% checklist-to-intent/exam coverage for all 15 stations", gaps.length === 0, gaps);
}

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

try {
  /* 1. Mobile 390x844 Light + Dark */
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      colorScheme: scheme,
      isMobile: true,
      hasTouch: true
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

    await page.goto(BASE + "/OSCE_Stations.html", { waitUntil: "networkidle" });
    await page.evaluate((s) => document.documentElement.setAttribute("data-scheme", s), scheme);
    await page.waitForTimeout(200);

    const lobbyCheck = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("#osceApp button")).filter((b) => b.offsetParent !== null);
      const small = btns.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => ({ t: b.textContent.trim().slice(0, 30), h: b.getBoundingClientRect().height }));
      const pillTexts = Array.from(document.querySelectorAll(".osce-filter-pill")).map((p) => p.textContent.replace(/\s+/g, " ").trim());
      return {
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
        cards: document.querySelectorAll(".osce-station-card").length,
        pills: pillTexts.length,
        pillTexts,
        small
      };
    });

    check("Mobile " + scheme + " lobby: 15 stations rendered", lobbyCheck.cards === 15, lobbyCheck);
    check("Mobile " + scheme + " lobby: 5 filter pills rendered", lobbyCheck.pills === 5, lobbyCheck);
    check("Mobile " + scheme + " lobby: zero horizontal overflow", lobbyCheck.sw <= lobbyCheck.vw, lobbyCheck);
    check("Mobile " + scheme + " lobby: all tap targets >= 44px", lobbyCheck.small.length === 0, lobbyCheck.small);

    /* Test filter pills */
    await page.click('[data-filter-cat="ae"]');
    const aeCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="gp"]');
    const gpCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="ward"]');
    const wardCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="anaesthetics"]');
    const anaesCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="all"]');
    const allCount = await page.locator(".osce-station-card").count();

    check("Mobile " + scheme + " filters: counts match (5/2/5/3/15)",
      aeCount === 5 && gpCount === 2 && wardCount === 5 && anaesCount === 3 && allCount === 15,
      { aeCount, gpCount, wardCount, anaesCount, allCount });

    /* Start Station 12: Cauda Equina on mobile */
    await page.click('[data-start-station="cauda-equina"]');
    await page.waitForTimeout(180);

    const cesQuestions = [
      "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
      "Tell me about your back pain: when did it start, where does it go, and how severe is it?",
      "Have you noticed any numbness around your bottom or groin when wiping after the toilet?",
      "Have you had any trouble passing urine, feeling your bladder fill, or dribbling?",
      "Have you had any loss of bowel control or weakness in your legs?",
      "Have you had any fever, weight loss, history of cancer or recent spinal injections? Any medical conditions, medications or allergies?",
      "What were you worried might be causing this?",
      "Your symptoms suggest suspected Cauda Equina Syndrome. I am arranging an emergency MRI spine, calling the neurosurgery team now, keeping you nil by mouth and giving you pain relief."
    ];

    for (const q of cesQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
    }

    const cesCheck = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("#osceApp button")).filter((b) => b.offsetParent !== null);
      const small = btns.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => ({ t: b.textContent.trim().slice(0, 30), h: b.getBoundingClientRect().height }));
      const st = window.OSCEEngine.getState();
      const strip = document.getElementById("osceProgressStrip");
      const touched = document.querySelectorAll(".osce-dom-pill.is-touched, .osce-dom-pill.is-complete").length;
      return {
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
        msgCount: st.messages.length,
        coveredCount: Object.keys(st.covered).length,
        hasStrip: !!strip,
        touched,
        small
      };
    });

    check("Mobile " + scheme + " Cauda Equina NLU: covered >= 9 items & live domain strip updated", cesCheck.coveredCount >= 9 && cesCheck.hasStrip && cesCheck.touched >= 5, cesCheck);
    check("Mobile " + scheme + " Cauda Equina talk: zero horizontal overflow", cesCheck.sw <= cesCheck.vw, cesCheck);
    check("Mobile " + scheme + " Cauda Equina talk: all tap targets >= 44px", cesCheck.small.length === 0, cesCheck.small);

    /* Run Post-Void Bladder Scan exam */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(120);
    await page.click('[data-run-exam="ex-bladder-scan"]');
    await page.waitForTimeout(1650);
    const scanDone = await page.evaluate(() => !!window.OSCEEngine.getState().examsDone["ex-bladder-scan"]);
    check("Mobile " + scheme + " Cauda Equina exam: Post-void bladder scan completed", scanDone, { scanDone });

    /* End station & check debrief + persisted lobby badge */
    await page.click('[data-end-station="1"]');
    await page.waitForTimeout(180);
    const mDebrief = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: document.querySelectorAll(".osce-check-item.is-covered").length
    }));
    check("Mobile " + scheme + " Cauda Equina debrief: >= 10 items covered & zero overflow", mDebrief.covered >= 10 && mDebrief.sw <= mDebrief.vw, mDebrief);

    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(150);
    const badgeVisible = await page.locator('[data-station-id="cauda-equina"] .osce-completion-badge').count();
    check("Mobile " + scheme + " lobby: completion badge persisted", badgeVisible === 1, { badgeVisible });

    /* Test Station 15: Duty of Candour NLU on mobile */
    await page.click('[data-start-station="duty-of-candour"]');
    await page.waitForTimeout(150);
    const candourQuestions = [
      "Hello Mrs Clarke, I am the ward doctor. Can you confirm your full name and date of birth?",
      "Are you having any chest pain, shortness of breath, dizziness or did you fall?",
      "I want to be completely honest: you were accidentally given a double morning dose of ramipril and amlodipine two hours ago.",
      "I am truly sorry this mistake happened to you. We take full responsibility as a team.",
      "Please stay in bed and use the call bell. We have fixed your drug chart, will hold the next doses, monitor your blood pressure, give fluids if needed and check your kidney blood test.",
      "We will submit a Datix incident report to prevent this happening to anyone else, give you a written summary, update your husband if you wish and share PALS details. What questions or worries do you have?"
    ];
    for (const q of candourQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
    }
    const candourCov = await page.evaluate(() => Object.keys(window.OSCEEngine.getState().covered).length);
    check("Mobile " + scheme + " Duty of Candour NLU: >= 8 checklist items covered", candourCov >= 8, { candourCov });

    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(100);
    check("Mobile " + scheme + ": zero console/page errors", errors.length === 0, errors);

    await ctx.close();
  }

  /* 2. Desktop 1280x800 Light + Dark */
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      colorScheme: scheme
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

    await page.goto(BASE + "/OSCE_Stations.html", { waitUntil: "networkidle" });
    await page.evaluate((s) => document.documentElement.setAttribute("data-scheme", s), scheme);
    await page.waitForTimeout(200);

    /* Verify Exam mode hides Live Domain Progress Strip */
    await page.click('[data-set-mode="exam"]');
    await page.waitForTimeout(100);
    await page.click('[data-start-station="respect-dnacpr"]');
    await page.waitForTimeout(150);
    const examStripHidden = await page.evaluate(() => !document.getElementById("osceProgressStrip"));
    check("Desktop " + scheme + " Exam mode: Live Domain Progress Strip hidden", examStripHidden, { examStripHidden });

    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(120);
    await page.click('[data-set-mode="practice"]');
    await page.waitForTimeout(120);

    /* Start Station 11: Difficult Airway Pre-Op Plan */
    await page.click('[data-start-station="difficult-airway-preop"]');
    await page.waitForTimeout(180);

    /* Test Speech Speed toggle (1.0x -> 1.15x -> 0.9x -> 1.0x) */
    const sp0 = await page.locator('[data-cycle-speed="1"]').textContent();
    await page.click('[data-cycle-speed="1"]');
    const sp1 = await page.locator('[data-cycle-speed="1"]').textContent();
    await page.click('[data-cycle-speed="1"]');
    const sp2 = await page.locator('[data-cycle-speed="1"]').textContent();
    await page.click('[data-cycle-speed="1"]');
    const sp3 = await page.locator('[data-cycle-speed="1"]').textContent();
    check("Desktop " + scheme + " Speech Speed toggle cycles 1.0x -> 1.15x -> 0.9x -> 1.0x",
      sp0.includes("1.0x") && sp1.includes("1.15x") && sp2.includes("0.9x") && sp3.includes("1.0x"),
      { sp0, sp1, sp2, sp3 });

    const airwayQuestions = [
      "Hello, I am the anaesthetics doctor. Can you confirm your full name and date of birth?",
      "Tell me about your previous appendicectomy and what happened with your airway and the alert card.",
      "Do you snore loudly, stop breathing in your sleep or feel sleepy during the day? Any acid reflux, neck stiffness or loose teeth?",
      "What medical conditions do you have, what medications do you take, and do you have any allergies?",
      "What are you most worried about with the anaesthetic?",
      "Because of your alert card and airway exam, the safest plan is awake tracheal intubation using a flexible camera, with videolaryngoscopy as backup.",
      "We spray local anaesthetic numbing spray into your throat and give gentle calming sedation while you keep breathing oxygen on your own so you will not choke.",
      "Common side effects are a sore throat or hoarse voice; rarer risks include dental damage, failed intubation or very rarely an emergency front of the neck airway. Please fast 6 hours for food and milky drinks, and 2 hours for clear water."
    ];

    for (const q of airwayQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(70);
    }

    const airwayCheck = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: Object.keys(window.OSCEEngine.getState().covered).length,
      touched: document.querySelectorAll(".osce-dom-pill.is-touched, .osce-dom-pill.is-complete").length
    }));
    check("Desktop " + scheme + " Difficult Airway NLU: >= 10 items covered & >= 5 domains touched",
      airwayCheck.covered >= 10 && airwayCheck.touched >= 5, airwayCheck);
    check("Desktop " + scheme + " Difficult Airway talk: zero horizontal overflow", airwayCheck.sw <= airwayCheck.vw, airwayCheck);

    if (scheme === "light") {
      await page.evaluate(() => {
        const toast = document.getElementById("osceToast");
        if (toast) toast.hidden = true;
        const el = document.querySelector(".osce-topbar");
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo(0, Math.max(0, top));
        }
      });
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(SHOTS, "osce-v3-difficult-airway.png"), fullPage: false });
    }

    /* Run Airway Alert Card & Bedside Airway Exam */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(120);
    await page.click('[data-run-exam="ex-alert-card"]');
    await page.waitForTimeout(1650);
    await page.click('[data-run-exam="ex-airway"]');
    await page.waitForTimeout(1650);

    await page.click('[data-end-station="1"]');
    await page.waitForTimeout(180);
    const dDebrief = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: document.querySelectorAll(".osce-check-item.is-covered").length,
      band: document.querySelector(".osce-band-title")?.textContent || ""
    }));
    check("Desktop " + scheme + " Difficult Airway debrief: Clear Pass (>= 12 items) & zero overflow",
      dDebrief.covered >= 12 && dDebrief.band.includes("Clear Pass") && dDebrief.sw <= dDebrief.vw, dDebrief);

    /* Return to lobby and capture lobby screenshot with 15 stations + filter pills + persisted badge */
    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(180);
    if (scheme === "light") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(SHOTS, "osce-v3-lobby-15.png"), fullPage: false });
    }

    /* Quick smoke-check remaining new stations load & respond cleanly (13 & 14) */
    for (const sid of ["paeds-fever-rash", "respect-dnacpr"]) {
      await page.click('[data-start-station="' + sid + '"]');
      await page.waitForTimeout(80);
      await page.fill("#osceTextInput", "Hello, I am the doctor. Can you confirm your name and date of birth?");
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
      const ok = await page.evaluate(() => window.OSCEEngine.getState().messages.length >= 3);
      check("Desktop " + scheme + " smoke " + sid + ": loads & responds", ok, { sid });
      await page.click('[data-back-lobby="1"]');
      await page.waitForTimeout(80);
    }

    /* Phase 2 polish: natural spoken NLU stress-test across all 15 stations + Example phrasing + Copy debrief */
    const nluSamples = [
      ["chest-pain-acs", "open_id", "hi I'm Ed one of the junior doctors can I check your name and date of birth"],
      ["chest-pain-acs", "open_q", "what's brought you in today"],
      ["chest-pain-acs", "hpc_char_sev", "how bad is it out of ten"],
      ["chest-pain-acs", "ice_concerns", "anything you're particularly worried about"],
      ["chest-pain-acs", "bg_dhx_allergy", "do you take any regular pills or have any allergies"],
      ["asthma-review", "open_q", "what's brought you in to see me today"],
      ["asthma-review", "plan_dx", "your asthma isn't well controlled at the moment"],
      ["thunderclap-headache", "open_q", "what's brought you into A&E today"],
      ["thunderclap-headache", "hpc_meningism", "have you been throwing up"],
      ["preop-assessment", "hpc_prev_anaes", "have you been put under before"],
      ["preop-assessment", "ice_exp", "anything specific you wanted to ask me today"],
      ["palpitations-thyroid", "open_q", "what's brought you in to see me today"],
      ["spinal-consent-cs", "bg_prev_fasting", "no food for six hours and sips of water up to two hours before"],
      ["delirium-collateral", "open_id", "hi I'm Ed one of the doctors can I check your name"],
      ["delirium-collateral", "hpc_meds_pinch", "any new prescriptions or chemist medicines"],
      ["heart-failure-spikes", "hpc_perception", "what have the doctors told you so far about why we did the heart scan"],
      ["heart-failure-spikes", "rf_safetynet", "let us know if your weight jumps up quickly or your breathing gets worse"],
      ["postop-dvt-pe", "hpc_vte_risk", "were you given blood thinning jabs after the op"],
      ["ectopic-pregnancy", "rf_ddx", "does it sting when you pee"],
      ["difficult-airway-preop", "ice_concerns", "what worries you most about the anaesthetic"],
      ["cauda-equina", "rf_bladder", "are you having trouble having a wee"],
      ["paeds-fever-rash", "rf_rash_perfusion", "did you do the tumbler test on the spots"],
      ["respect-dnacpr", "plan_cpr_honest", "pushing on the chest can break ribs and rarely works in severe lung disease"],
      ["duty-of-candour", "plan_datix", "we will fill in an incident form to learn from this"]
    ];
    const nluMisses = [];
    for (const [sid, expectedId, utterance] of nluSamples) {
      await page.click('[data-start-station="' + sid + '"]');
      await page.waitForTimeout(30);
      await page.fill("#osceTextInput", utterance);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(30);
      const cov = await page.evaluate((id) => !!window.OSCEEngine.getState().covered[id], expectedId);
      if (!cov) nluMisses.push({ sid, expectedId, utterance });
      await page.click('[data-back-lobby="1"]');
      await page.waitForTimeout(30);
    }
    check("Desktop " + scheme + " NLU spoken stress-test: 24/24 natural phrasings across all 15 stations",
      nluMisses.length === 0, nluMisses);

    /* Verify Example phrasing on missed items + Copy debrief summary button */
    await page.click('[data-start-station="chest-pain-acs"]');
    await page.waitForTimeout(60);
    await page.fill("#osceTextInput", "hi I'm Ed one of the junior doctors can I check your name and date of birth");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(40);
    await page.fill("#osceTextInput", "what's brought you in today and how bad is it out of ten");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(40);
    await page.click('[data-end-station="1"]');
    await page.waitForTimeout(140);

    const debriefPolish = await page.evaluate(() => {
      const missed = document.querySelectorAll(".osce-check-item.is-missed").length;
      const examples = document.querySelectorAll(".osce-check-item.is-missed .osce-check-example").length;
      const copyBtn = document.querySelector('[data-copy-debrief="1"]');
      const rect = copyBtn ? copyBtn.getBoundingClientRect() : null;
      return { missed, examples, hasCopy: !!copyBtn, h: rect ? rect.height : 0, sw: document.documentElement.scrollWidth, vw: window.innerWidth };
    });
    check("Desktop " + scheme + " Debrief: every missed item has Example phrasing & Copy button >= 44px",
      debriefPolish.missed > 0 && debriefPolish.examples === debriefPolish.missed && debriefPolish.hasCopy && debriefPolish.h >= 44 && debriefPolish.sw <= debriefPolish.vw,
      debriefPolish);

    await page.click('[data-copy-debrief="1"]');
    await page.waitForTimeout(80);
    const copiedLabel = await page.locator('[data-copy-debrief="1"]').textContent();
    check("Desktop " + scheme + " Debrief: Copy button shows ✓ Copied feedback",
      (copiedLabel || "").includes("Copied"), { copiedLabel });

    if (scheme === "light") {
      await page.evaluate(() => {
        const toast = document.getElementById("osceToast");
        if (toast) toast.hidden = true;
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(SHOTS, "sim-polish-osce-debrief.png"), fullPage: false });
    }

    check("Desktop " + scheme + ": zero console/page errors", errors.length === 0, errors);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log("\nSummary: " + (results.length - failed.length) + " passed, " + failed.length + " failed, " + results.length + " total");
process.exit(failed.length ? 1 : 0);
