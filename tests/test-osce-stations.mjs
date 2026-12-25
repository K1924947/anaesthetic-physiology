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
        small
      };
    });

    check("Mobile " + scheme + " lobby: 5 stations rendered", lobbyCheck.cards === 5, lobbyCheck);
    check("Mobile " + scheme + " lobby: zero horizontal overflow", lobbyCheck.sw <= lobbyCheck.vw, lobbyCheck);
    check("Mobile " + scheme + " lobby: all tap targets >= 44px", lobbyCheck.small.length === 0, lobbyCheck.small);

    if (scheme === "light") {
      await page.screenshot({ path: path.join(SHOTS, "osce-lobby-mobile.png"), fullPage: false });
    }

    /* Start station 1 */
    await page.click('[data-start-station="chest-pain-acs"]');
    await page.waitForTimeout(200);

    const questions = [
      "Hello, I am the FY2 doctor, can you confirm your name and date of birth?",
      "What brings you in today?",
      "Where is the pain and does it spread anywhere?",
      "What are you worried about?",
      "Any allergies or regular medications?"
    ];

    for (const q of questions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(80);
    }

    const talkCheck = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("#osceApp button")).filter((b) => b.offsetParent !== null);
      const small = btns.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => ({ t: b.textContent.trim().slice(0, 30), h: b.getBoundingClientRect().height }));
      const st = window.OSCEEngine.getState();
      return {
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
        msgCount: st.messages.length,
        coveredCount: Object.keys(st.covered).length,
        small
      };
    });

    check("Mobile " + scheme + " talk: replies & NLU covered >= 5 items", talkCheck.msgCount >= 11 && talkCheck.coveredCount >= 5, talkCheck);
    check("Mobile " + scheme + " talk: zero horizontal overflow", talkCheck.sw <= talkCheck.vw, talkCheck);
    check("Mobile " + scheme + " talk: all tap targets >= 44px", talkCheck.small.length === 0, talkCheck.small);

    if (scheme === "dark") {
      await page.evaluate(() => { const el = document.querySelector('.osce-topbar'); if (el) el.scrollIntoView({ block: 'start' }); });
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(SHOTS, "osce-chat-mobile-dark.png"), fullPage: false });
    }

    /* Switch to Obs & Exam and run ECG */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(150);
    await page.click('[data-run-exam="ex-ecg"]');
    await page.waitForTimeout(1750);

    const examCheck = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      hasFinding: document.body.innerText.includes("ST-segment depression"),
      coveredEcg: !!window.OSCEEngine.getState().covered.ex_ecg
    }));
    check("Mobile " + scheme + " exam: ECG completed & marked covered", examCheck.hasFinding && examCheck.coveredEcg, examCheck);
    check("Mobile " + scheme + " exam: zero horizontal overflow", examCheck.sw <= examCheck.vw, examCheck);

    /* End station & verify debrief */
    await page.click('[data-end-station="1"]');
    await page.waitForTimeout(200);
    const debriefCheck = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      domains: document.querySelectorAll(".osce-domain-card").length,
      coveredBadges: document.querySelectorAll(".osce-check-item.is-covered").length,
      missedBadges: document.querySelectorAll(".osce-check-item.is-missed").length,
      hasPearls: document.body.innerText.includes("NICE NG185")
    }));
    check("Mobile " + scheme + " debrief: 7 domains, badges & pearls rendered", debriefCheck.domains === 7 && debriefCheck.coveredBadges >= 6 && debriefCheck.hasPearls, debriefCheck);
    check("Mobile " + scheme + " debrief: zero horizontal overflow", debriefCheck.sw <= debriefCheck.vw, debriefCheck);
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
    await page.waitForTimeout(150);

    await page.click('[data-start-station="chest-pain-acs"]');
    await page.waitForTimeout(150);
    await page.fill("#osceTextInput", "Hello, I am the FY2 doctor. Can you confirm your name and date of birth, and what brings you in today?");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(80);
    await page.fill("#osceTextInput", "Where is the pain and what are you worried about? Any allergies?");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(80);
    await page.fill("#osceTextInput", "I think this is a heart attack or NSTEMI, so we will give aspirin 300 mg, pain relief and admit you. Tell a nurse if pain gets worse.");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(80);

    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(150);
    await page.click('[data-run-exam="ex-ecg"]');
    await page.waitForTimeout(1750);

    const dExam = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth }));
    check("Desktop " + scheme + " exam: zero horizontal overflow", dExam.sw <= dExam.vw, dExam);
    if (scheme === "light") {
      await page.screenshot({ path: path.join(SHOTS, "osce-exam-desktop.png"), fullPage: false });
    }

    await page.click('[data-end-station="1"]');
    await page.waitForTimeout(200);
    const dDebrief = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: document.querySelectorAll(".osce-check-item.is-covered").length
    }));
    check("Desktop " + scheme + " debrief: multi-intent questions credited (" + dDebrief.covered + " items)", dDebrief.covered >= 8, dDebrief);
    check("Desktop " + scheme + " debrief: zero horizontal overflow", dDebrief.sw <= dDebrief.vw, dDebrief);
    check("Desktop " + scheme + ": zero console/page errors", errors.length === 0, errors);

    if (scheme === "light") {
      await page.screenshot({ path: path.join(SHOTS, "osce-debrief.png"), fullPage: false });
    }

    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log("\nSummary: " + (results.length - failed.length) + " passed, " + failed.length + " failed, " + results.length + " total");
process.exit(failed.length ? 1 : 0);
