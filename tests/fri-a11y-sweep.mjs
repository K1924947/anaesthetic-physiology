// Friday run a11y/mobile sweep for study tool pages.
// Usage: node tests/fri-a11y-sweep.mjs [page ...]   env: PHYSIO_BASE, OUT
import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import fs from "node:fs";
const { chromium } = pkg;
const BASE = process.env.PHYSIO_BASE || "http://127.0.0.1:8893";
const OUT = process.env.OUT || "/workspace/shots-2027-01-01/a11y/sweep.json";
const PAGES = process.argv.slice(2).length ? process.argv.slice(2) : [
  "ABG_Acid_Base.html","Airway_Ventilation.html","Arterial_Waveform.html","Capnography_Monitoring.html",
  "Cardiac_Action_Potential.html","Cardiac_Murmurs.html","Control_Of_Breathing.html","ECG_3D.html",
  "ECG_Basics.html","ECG_Conduction.html","ECG_Rhythm_Quiz.html","HF_Notes.html","IV_Kinetics_CSHT.html",
  "Inhalational_MAC.html","Local_Anaesthetics.html","Lung_Mechanics.html","MI_Timeline.html",
  "Neuromuscular_Blockade.html","PV_Loop.html","Spirometry.html","VQ_Oxygen_Delivery.html"];
const VPS = [
  { n: "360x740", w: 360, h: 740, phone: true },
  { n: "390x844", w: 390, h: 844, phone: true },
  { n: "740x360", w: 740, h: 360, phone: true },
  { n: "1280x800", w: 1280, h: 800, phone: false }];
const THEMES = [
  { n: "light", scheme: "light", cb: false },
  { n: "dark", scheme: "dark", cb: false },
  { n: "cb", scheme: "light", cb: true }];

function audit(opts) {
  const phone = opts.phone;
  const res = { overflow: null, overflowEls: [], clipped: [], overlap: [], smallText: [], smallTap: [], noName: [], svgNoLabel: [], contrast: [], anim: [], tabindex: [], focus: [] };
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; };
  const desc = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += "#" + el.id; const c = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).join("."); if (c) s += "." + c; const t = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 30); if (t) s += ' "' + t + '"'; return s; };
  const inScroller = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
  const vw = innerWidth;
  const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (sw > vw + 1) {
    res.overflow = sw + ">" + vw;
    for (const el of document.body.querySelectorAll("*")) {
      if (!vis(el)) continue; const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && r.left < vw && !inScroller(el)) res.overflowEls.push(desc(el) + " right=" + Math.round(r.right));
      if (res.overflowEls.length > 6) break;
    }
  }
  // clipped text
  for (const el of document.body.querySelectorAll("button, a, span, label, p, h1, h2, h3, h4, td, th, li, div, summary, legend")) {
    if (!vis(el) || el.closest("svg")) continue;
    const cs = getComputedStyle(el);
    if (!/(hidden|clip)/.test(cs.overflowX + cs.overflowY)) continue;
    if (el.classList.contains("sr-only") || el.classList.contains("visually-hidden") || cs.clip !== "auto" || cs.clipPath !== "none") continue;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) res.clipped.push(desc(el) + " " + el.scrollWidth + ">" + el.clientWidth);
    else if (el.scrollHeight > el.clientHeight + 3 && el.clientHeight > 0 && cs.overflowY !== "auto") res.clipped.push(desc(el) + " h " + el.scrollHeight + ">" + el.clientHeight);
  }
  // svg text
  const svgTexts = [...document.querySelectorAll("svg text")].filter((t) => vis(t) && (t.textContent || "").trim());
  for (const t of svgTexts) {
    const svg = t.ownerSVGElement; const sr = svg.getBoundingClientRect();
    const r = t.getBoundingClientRect();
    const m = t.getScreenCTM(); const scale = m ? Math.hypot(m.a, m.b) : 1;
    const fs = parseFloat(getComputedStyle(t).fontSize) * scale;
    if (phone && fs < 8.9) res.smallText.push(desc(t) + " " + fs.toFixed(1) + "px");
    const clip = svg.closest("*") && getComputedStyle(svg).overflow;
    if ((r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) && clip !== "visible") res.clipped.push("svg " + desc(t));
  }
  for (let i = 0; i < svgTexts.length; i++) for (let j = i + 1; j < svgTexts.length; j++) {
    const a = svgTexts[i], b = svgTexts[j]; if (a.ownerSVGElement !== b.ownerSVGElement) continue;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (ox > 2 && oy > 2 && ox * oy > 0.2 * Math.min(ra.width * ra.height, rb.width * rb.height)) res.overlap.push('"' + a.textContent.trim().slice(0, 20) + '" / "' + b.textContent.trim().slice(0, 20) + '"');
  }
  // tap targets
  if (phone) {
    for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch], [role=checkbox], [tabindex="0"]')) {
      if (!vis(el) || el.closest("[hidden]")) continue;
      const cs = getComputedStyle(el);
      if (el.tagName === "A" && cs.display === "inline" && el.closest("p, li, td, .prose")) continue;
      let r = el.getBoundingClientRect();
      if ((el.type === "checkbox" || el.type === "radio") && el.closest("label")) r = el.closest("label").getBoundingClientRect();
      if (el.tagName === "INPUT" && el.id) { const l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l && el.type !== "range") { const lr = l.getBoundingClientRect(); if (lr.height >= r.height) r = { width: Math.max(r.width, lr.width), height: lr.height }; } }
      if (r.height < 43.5 || r.width < 24) res.smallTap.push(desc(el) + " " + Math.round(r.width) + "x" + Math.round(r.height));
    }
  }
  // names
  const name = (el) => (el.getAttribute("aria-label") || "").trim() || (el.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => (document.getElementById(id) || {}).textContent || "").join(" ").trim() || (el.getAttribute("title") || "").trim() || (el.textContent || "").trim() || [...el.querySelectorAll("img[alt], svg title")].map((x) => x.getAttribute("alt") || x.textContent).join("").trim();
  for (const el of document.querySelectorAll('button, a[href], [role=button], [role=tab]')) { if (!vis(el)) continue; if (!name(el)) res.noName.push(desc(el)); }
  for (const el of document.querySelectorAll('input:not([type=hidden]), select, textarea')) {
    if (!vis(el)) continue;
    const lab = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) || el.closest("label") || el.getAttribute("title");
    if (!lab) res.noName.push(desc(el));
  }
  for (const svg of document.querySelectorAll("svg")) {
    if (!vis(svg)) continue; const r = svg.getBoundingClientRect(); if (r.width < 120 || r.height < 60) continue;
    if (svg.getAttribute("aria-hidden") === "true") continue;
    const lab = svg.getAttribute("aria-label") || svg.getAttribute("aria-labelledby") || (svg.querySelector(":scope > title") || {}).textContent;
    if (!lab) res.svgNoLabel.push(desc(svg) + " " + Math.round(r.width) + "x" + Math.round(r.height));
  }
  // contrast
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const bgOf = (el) => {
    let acc = null; let grad = false;
    for (let p = el; p; p = p.parentElement) {
      const cs = getComputedStyle(p); if (cs.backgroundImage !== "none") grad = true;
      const c = parse(cs.backgroundColor); if (c && c.a > 0) { acc = acc ? over(acc, c) : c; if (acc.a >= 0.999 && c.a >= 0.999) break; if (c.a >= 0.999) break; }
    }
    const base = parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
    if (!acc) acc = base.a ? base : { r: 255, g: 255, b: 255, a: 1 };
    else if (acc.a < 0.999) acc = over(acc, base);
    return grad ? null : acc;
  };
  const seen = new Set();
  const textEls = [...document.body.querySelectorAll("*")].filter((el) => vis(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0));
  for (const el of textEls) {
    if (el.closest("[disabled], [aria-disabled=true]")) continue;
    if (el.closest(".sr-only, .visually-hidden")) continue;
    const cs = getComputedStyle(el);
    let fg;
    if (el.namespaceURI === "http://www.w3.org/2000/svg") fg = parse(cs.fill); else fg = parse(cs.color);
    if (!fg) continue;
    let op = 1; for (let p = el; p && p !== document.documentElement; p = p.parentElement) op *= +getComputedStyle(p).opacity;
    fg = { ...fg, a: fg.a * op };
    let bg;
    if (el.namespaceURI === "http://www.w3.org/2000/svg") {
      // background: try a rect behind, else nearest HTML bg
      bg = bgOf(el.ownerSVGElement.parentElement || el.ownerSVGElement);
    } else bg = bgOf(el);
    if (!bg) continue;
    const f2 = over(fg, bg);
    const L1 = lum(f2), L2 = lum(bg); const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const fsz = parseFloat(cs.fontSize) * (el.namespaceURI === "http://www.w3.org/2000/svg" && el.getScreenCTM() ? Math.hypot(el.getScreenCTM().a, el.getScreenCTM().b) : 1);
    const large = fsz >= 24 || (fsz >= 18.66 && +cs.fontWeight >= 700);
    const need = large ? 3 : 4.5;
    if (cr < need) { const k = desc(el) + " " + cr.toFixed(2); if (!seen.has(k)) { seen.add(k); res.contrast.push(k + " need " + need + " fg=" + cs.color + (el.namespaceURI === "http://www.w3.org/2000/svg" ? "/" + cs.fill : "")); } }
  }
  // animations
  if (opts.reduced) {
    for (const el of document.body.querySelectorAll("*")) {
      if (!vis(el)) continue; const cs = getComputedStyle(el);
      const durs = cs.animationDuration.split(",").map((s) => parseFloat(s) * (s.includes("ms") ? 1 : 1000));
      if (cs.animationName !== "none" && durs.some((d) => d > 20) && cs.animationPlayState !== "paused" && (cs.animationIterationCount.includes("infinite") || durs.some((d) => d > 300))) res.anim.push(desc(el) + " " + cs.animationName + " " + cs.animationDuration + " x" + cs.animationIterationCount);
      for (const ps of el.getAnimations ? el.getAnimations() : []) { if (ps.playState === "running" && ps.constructor.name !== "CSSTransition") { const tm = ps.effect && ps.effect.getTiming(); if (tm && (tm.iterations === Infinity || tm.duration > 300)) res.anim.push("anim " + desc(el) + " " + (ps.animationName || ps.constructor.name)); } }
    }
    for (const a of document.querySelectorAll("animate, animateTransform, animateMotion")) { if (a.getAttribute("repeatCount") === "indefinite") res.anim.push("smil " + desc(a.parentElement)); }
  }
  for (const el of document.querySelectorAll("[tabindex]")) { if (+el.getAttribute("tabindex") > 0) res.tabindex.push(desc(el)); }
  for (const k of Object.keys(res)) if (Array.isArray(res[k])) res[k] = [...new Set(res[k])];
  return res;
}

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-gpu"] });
const report = [];
const jobs = [];
for (const pg of PAGES) for (const vp of VPS) for (const th of THEMES) jobs.push({ pg, vp, th });
const CONC = 4;
async function run(job) {
  const { pg, vp, th } = job;
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.phone, hasTouch: vp.phone, reducedMotion: "reduce", serviceWorkers: "block" });
  await ctx.addInitScript(([scheme, cb]) => { try { localStorage.setItem("physiolab:v1:prefs.theme", JSON.stringify(scheme)); localStorage.setItem("anaesthetic-physiology-colour-blind", cb ? "1" : "0"); } catch (e) {} }, [th.scheme, th.cb]);
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
  p.on("pageerror", (e) => errors.push("pageerror: " + String(e.message).slice(0, 160)));
  const rec = { page: pg, vp: vp.n, theme: th.n };
  try {
    await p.goto(BASE + "/" + pg, { waitUntil: "load", timeout: 20000 });
    await p.waitForTimeout(700);
    rec.attrs = await p.evaluate(() => document.documentElement.getAttribute("data-scheme") + "/" + document.documentElement.getAttribute("data-theme"));
    Object.assign(rec, await p.evaluate(audit, { phone: vp.phone, reduced: true }));
    // focus visibility: tab through up to 40 stops
    const focusBad = []; let order = [];
    await p.evaluate(() => { document.body.setAttribute("tabindex", "-1"); document.body.focus(); });
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press("Tab");
      const f = await p.evaluate(() => {
        const el = document.activeElement; if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== "transparent" && !/rgba\(0, 0, 0, 0\)/.test(cs.outlineColor);
        const shadow = cs.boxShadow && cs.boxShadow !== "none";
        const fv = el.matches(":focus-visible");
        let d = el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + " " + ((el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24));
        const r = el.getBoundingClientRect();
        return { d, ok: outline || shadow, fv, y: Math.round(r.top + scrollY), offscreen: r.width === 0 && r.height === 0 };
      });
      if (!f) break;
      order.push(f.y);
      if (!f.ok && !f.offscreen) focusBad.push(f.d + (f.fv ? "" : " (not :focus-visible)"));
    }
    rec.focus = [...new Set(focusBad)];
    rec.errors = [...new Set(errors)];
  } catch (e) { rec.fail = String(e.message).slice(0, 200); }
  report.push(rec);
  await ctx.close();
}
let idx = 0;
await Promise.all(Array.from({ length: CONC }, async () => { while (idx < jobs.length) { const j = jobs[idx++]; await run(j); } }));
await browser.close();
fs.mkdirSync(OUT.replace(/\/[^/]+$/, ""), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
// summary per page
const cats = ["overflow", "clipped", "overlap", "smallText", "smallTap", "noName", "svgNoLabel", "contrast", "anim", "tabindex", "focus", "errors", "fail"];
const tot = {};
for (const pg of PAGES) {
  const rs = report.filter((r) => r.page === pg);
  const line = [];
  for (const c of cats) {
    const set = new Set();
    for (const r of rs) { const v = r[c]; if (c === "overflow") { if (v) set.add(r.vp + ":" + v); } else if (c === "fail") { if (v) set.add(v); } else (v || []).forEach((x) => set.add(x)); }
    if (set.size) { line.push(c + "=" + set.size); tot[c] = (tot[c] || 0) + set.size; }
  }
  console.log(pg.padEnd(32), line.join(" "));
}
console.log("TOTAL", JSON.stringify(tot));
