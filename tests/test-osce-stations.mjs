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

/* Static source hygiene checks */
for (const relFile of ["OSCE_Stations.html", "assets/osce.css", "assets/osce-cases.js", "assets/osce-engine.js"]) {
  const raw = fs.readFileSync(path.join(ROOT, relFile), "utf8");
  check("Hygiene " + relFile + ": zero em/en dashes", !/[\u2014\u2013]/.test(raw), relFile);
  check("Hygiene " + relFile + ": zero mcg abbreviation", !/\bmcg\b/i.test(raw), relFile);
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
      return {
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
        cards: document.querySelectorAll(".osce-station-card").length,
        pills: document.querySelectorAll(".osce-filter-pill").length,
        small
      };
    });

    check("Mobile " + scheme + " lobby: 10 stations rendered", lobbyCheck.cards === 10, lobbyCheck);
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

    check("Mobile " + scheme + " filters: counts match (3/2/3/2/10)",
      aeCount === 3 && gpCount === 2 && wardCount === 3 && anaesCount === 2 && allCount === 10,
      { aeCount, gpCount, wardCount, anaesCount, allCount });

    /* Start Station 10: Ectopic Pregnancy on mobile */
    await page.click('[data-start-station="ectopic-pregnancy"]');
    await page.waitForTimeout(180);

    const ectopicQuestions = [
      "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
      "Where is the pain and how severe is it?",
      "When was your last menstrual period, could you be pregnant, and have you had any vaginal spotting?",
      "Have you felt dizzy on standing or had any shoulder-tip pain?",
      "Have you ever had a pelvic infection, STI, coil or surgery before? Any medications or allergies?",
      "What were you worried might be causing this?",
      "Your pregnancy test is positive and we suspect an ectopic pregnancy. I am calling the senior gynaecology registrar now, keeping you nil by mouth, putting in IV drips and taking Group and Save bloods."
    ];

    for (const q of ectopicQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
    }

    const ectopicCheck = await page.evaluate(() => {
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

    check("Mobile " + scheme + " Ectopic NLU: covered >= 9 items & live domain strip updated", ectopicCheck.coveredCount >= 9 && ectopicCheck.hasStrip && ectopicCheck.touched >= 5, ectopicCheck);
    check("Mobile " + scheme + " Ectopic talk: zero horizontal overflow", ectopicCheck.sw <= ectopicCheck.vw, ectopicCheck);
    check("Mobile " + scheme + " Ectopic talk: all tap targets >= 44px", ectopicCheck.small.length === 0, ectopicCheck.small);

    /* Run Urine Pregnancy Test exam */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(120);
    await page.click('[data-run-exam="ex-upt"]');
    await page.waitForTimeout(1650);
    const uptDone = await page.evaluate(() => !!window.OSCEEngine.getState().examsDone["ex-upt"]);
    check("Mobile " + scheme + " Ectopic exam: Urine beta-hCG completed", uptDone, { uptDone });

    /* End station & check debrief + persisted lobby badge */
    await page.click('[data-end-station="1"]');
    await page.waitForTimeout(180);
    const mDebrief = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: document.querySelectorAll(".osce-check-item.is-covered").length
    }));
    check("Mobile " + scheme + " Ectopic debrief: >= 10 items covered & zero overflow", mDebrief.covered >= 10 && mDebrief.sw <= mDebrief.vw, mDebrief);

    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(150);
    const badgeVisible = await page.locator('[data-station-id="ectopic-pregnancy"] .osce-completion-badge').count();
    check("Mobile " + scheme + " lobby: completion badge persisted", badgeVisible === 1, { badgeVisible });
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
    await page.click('[data-start-station="delirium-collateral"]');
    await page.waitForTimeout(150);
    const examStripHidden = await page.evaluate(() => !document.getElementById("osceProgressStrip"));
    check("Desktop " + scheme + " Exam mode: Live Domain Progress Strip hidden", examStripHidden, { examStripHidden });

    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(120);
    await page.click('[data-set-mode="practice"]');
    await page.waitForTimeout(120);

    /* Start Station 6: Spinal Anaesthesia Consent */
    await page.click('[data-start-station="spinal-consent-cs"]');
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

    const spinalQuestions = [
      "Hello, I am the doctor from the anaesthetic team. Can you confirm your name and date of birth?",
      "What do you already know about spinal anaesthesia, and what worries you most?",
      "You sit on the edge of the bed, we numb the lower back with local anaesthetic and check the block with cold spray before starting. You will feel pressure and tugging, not sharp pain.",
      "The benefits are staying awake to meet your baby with your partner there and avoiding general anaesthetic airway risks. If the block is inadequate we can convert to a general anaesthetic.",
      "Common side effects include low blood pressure in about 1 in 5, shivering and itching. Post-dural puncture headache is about 1 in 500. Temporary nerve damage is about 1 in 1,000, permanent nerve damage is about 1 in 20,000 to 1 in 50,000, and severe paralysis is about 1 in 100,000. Spinals do not cause long-term back pain.",
      "Do you take any blood thinners or medications, have any allergies, previous anaesthetics, and understand fasting and omeprazole?",
      "Do you have any questions, and would you like an OAA written information leaflet?"
    ];

    for (const q of spinalQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(70);
    }

    const spinalCheck = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: Object.keys(window.OSCEEngine.getState().covered).length,
      touched: document.querySelectorAll(".osce-dom-pill.is-touched, .osce-dom-pill.is-complete").length
    }));
    check("Desktop " + scheme + " Spinal Consent NLU: >= 11 items covered & >= 6 domains touched",
      spinalCheck.covered >= 11 && spinalCheck.touched >= 6, spinalCheck);
    check("Desktop " + scheme + " Spinal Consent talk: zero horizontal overflow", spinalCheck.sw <= spinalCheck.vw, spinalCheck);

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
      await page.screenshot({ path: path.join(SHOTS, "osce-v2-spinal-consent.png"), fullPage: false });
    }

    /* Run Airway & Back exams */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(120);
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
    check("Desktop " + scheme + " Spinal Consent debrief: Clear Pass (>= 12 items) & zero overflow",
      dDebrief.covered >= 12 && dDebrief.band.includes("Clear Pass") && dDebrief.sw <= dDebrief.vw, dDebrief);

    /* Return to lobby and capture lobby screenshot with filter pills + persisted completion badge */
    await page.click('[data-back-lobby="1"]');
    await page.waitForTimeout(180);
    if (scheme === "light") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(SHOTS, "osce-v2-lobby-filters.png"), fullPage: false });
    }

    /* Quick smoke-check all remaining new stations load cleanly (7, 8, 9) */
    for (const sid of ["delirium-collateral", "heart-failure-spikes", "postop-dvt-pe"]) {
      await page.click('[data-start-station="' + sid + '"]');
      await page.waitForTimeout(80);
      await page.fill("#osceTextInput", "Hello, I am the FY2 doctor. Can you confirm your name?");
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
      const ok = await page.evaluate(() => window.OSCEEngine.getState().messages.length >= 3);
      check("Desktop " + scheme + " smoke " + sid + ": loads & responds", ok, { sid });
      await page.click('[data-back-lobby="1"]');
      await page.waitForTimeout(80);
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
