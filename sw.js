/* The Physio Lab service worker.
   - Pages (HTML): network first, so updates are never stuck; the cached copy
     is only used when offline.
   - Assets (CSS, JS, images): stale-while-revalidate.
   - Heart sound MP3s and library diagrams are not precached; they are
     runtime-cached the first time they are requested, to keep the first load small.
   - Only same-origin GET requests are handled. Everything else, including the
     waitlist POST to Supabase, goes straight to the network and is never cached.
   Bump CACHE_VERSION whenever you want old caches thrown away. */
var CACHE_VERSION = "20270101-52";
var CACHE = "physiolab-" + CACHE_VERSION;

var PAGES = [
  "./", "cardiac", "respiratory", "anaesthetics", "assets/nephron-tool.css", "assets/nephron-tool.js", "Nephron_Transport", "assets/gfr-tool.css", "assets/gfr-tool.js", "Glomerular_Filtration", "renal", "privacy", "ECG_Basics", "ECG_Conduction", "ECG_3D",
  "ECG_Rhythm_Quiz", "Cardiac_Action_Potential", "PV_Loop", "Cardiac_Murmurs", "Heart_Sounds", "Resus_Scenarios", "A_to_E_Scenarios", "OSCE_Stations", "saved",
  "learn", "practise", "progress", "profile", "offline", "Arterial_Waveform", "HF_Notes", "MI_Timeline", "ABG_Acid_Base", "Spirometry", "VQ_Oxygen_Delivery", "Lung_Mechanics", "Control_Of_Breathing", "Inhalational_MAC", "IV_Kinetics_CSHT", "Neuromuscular_Blockade", "Airway_Ventilation", "Local_Anaesthetics", "Capnography_Monitoring", "install", "404"
];
var ASSETS = [
  "assets/site.css", "assets/layout.css", "assets/theme.js", "assets/pwa.js", "assets/waitlist.js",
  "assets/boot.js", "assets/store.js", "assets/ds.css", "assets/app.js", "assets/resus-index.js",
  "assets/logo.svg", "assets/favicon.svg", "assets/favicon-32.png", "assets/apple-touch-icon.png",
  "assets/icon-192.png", "assets/icon-512.png", "assets/icon-maskable-512.png", "assets/og-image.png",
  "assets/ecg-app.js", "assets/ecg-basics.css", "assets/ecg-basics.js",
  "assets/ecg-conduction.css", "assets/ecg-conduction.js",
  "assets/ecg3d.css", "assets/ecg3d-revamp.css", "assets/ecg3d.js",
  "assets/graph-tween.js", "assets/murmurs.css", "assets/murmurs.js",
  "assets/heart-sounds.css", "assets/heart-sounds.js", "assets/heart-sounds-sync.js",
  "assets/pv-core.css", "assets/pv-tool.css", "assets/pv-tool.js",
  "assets/a2e.css", "assets/osce.css", "assets/osce-cases.js", "assets/osce-engine.js", "assets/a2e-cases.js", "assets/a2e-engine.js",
  "assets/physio-tool.css", "assets/physio-tool.js", "assets/arterial-waveform.js",
  "assets/mi-timeline.js", "assets/hf-tool.js", "assets/abg-tool.js",
  "assets/spirometry-tool.js", "assets/vq-o2-tool.js",
  "assets/lung-mechanics-tool.js", "assets/breathing-control-tool.js",
  "assets/inhalational-mac-tool.js", "assets/iv-csht-tool.js", "assets/nmb-tool.js",
  "assets/airway-vent-tool.js", "assets/local-anaesthetics-tool.js", "assets/capnography-tool.js",
  "assets/vendor/three/three.module.min.js", "assets/vendor/three/LICENSE.txt",
  "manifest.webmanifest",
  "assets/fonts.css",
  "assets/fonts/source-sans-3.woff2", "assets/fonts/source-serif-4.woff2",
  "assets/fonts/source-sans-3-italic.woff2", "assets/fonts/source-serif-4-italic.woff2",
  "assets/fonts/source-sans-3-greek.woff2", "assets/fonts/source-serif-4-greek.woff2",
  "assets/fonts/source-sans-3-italic-greek.woff2", "assets/fonts/source-serif-4-italic-greek.woff2"
];

function key(url) { var u = new URL(url, self.location); u.search = ""; u.hash = ""; return u.href; }

/* A redirected response cannot be used to answer a navigation, so store a plain copy. */
function plain(res) {
  if (!res.redirected) return Promise.resolve(res);
  return res.blob().then(function (b) {
    return new Response(b, { status: 200, statusText: "OK", headers: res.headers });
  });
}

function fillPage(cache, name) {
  function grab(n) {
    var url = new URL(n, self.location).href;
    return fetch(url, { cache: "reload" }).then(function (res) {
      if (!res.ok) throw new Error("skip " + n);
      return plain(res).then(function (p) { return cache.put(key(url), p); });
    });
  }
  /* Hosts that serve clean URLs answer the first; plain file servers need .html. */
  return grab(name).catch(function () {
    if (name === "./") return;
    return grab(name + ".html");
  }).catch(function () { /* page missing: skip, runtime caching will fill it later */ });
}

/* Fonts come from Google Fonts. Keep the same files for offline use. */
var FONT_CSS = "https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap";
var FONT_FILES = [
  "https://fonts.gstatic.com/s/sourcesans3/v20/nwpStKy2OAdR1K-IwhWudF-R3w8aZQ.woff2",
  "https://fonts.gstatic.com/s/sourceserif4/v15/vEFI2_tTDB4M7-auWDN0ahZJW1gb8tc.woff2"
];
function saveFont(cache, url) {
  return cache.match(url).then(function (hit) {
    return hit || fetch(url, { mode: "cors", credentials: "omit" }).then(function (res) {
      if (res.ok) return cache.put(url, res.clone()).then(function () { return res; });
      return res;
    });
  });
}

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    var jobs = PAGES.map(function (p) { return fillPage(cache, p); });
    ASSETS.forEach(function (a) {
      jobs.push(fetch(new URL(a, self.location).href, { cache: "reload" }).then(function (r) {
        if (r.ok) return cache.put(key(a), r);
      }).catch(function () {}));
    });
    jobs.push(saveFont(cache, FONT_CSS).then(function (res) {
      return res && res.ok ? res.text() : "";
    }).then(function (css) {
      /* Use the Latin roman files named by the current stylesheet, if it can be read. */
      var files = [];
      css.split("/*").forEach(function (part) {
        part = part.trim();
        if (part.indexOf("latin") !== 0 || part.indexOf("latin-ext") === 0) return;
        if (!/font-style:\s*normal/.test(part)) return;
        var m = part.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/);
        if (m && files.indexOf(m[1]) === -1) files.push(m[1]);
      });
      if (!files.length) files = FONT_FILES;
      return Promise.all(files.map(function (f) { return saveFont(cache, f).catch(function () {}); }));
    }).catch(function () {}));
    return Promise.all(jobs);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf("physiolab-") === 0 && n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

function offlinePage() {
  return cachedPage(key("offline")).then(function (hit) {
    if (!hit) return caches.match(key("./")).then(function (home) { return home || Response.error(); });
    return hit.text().then(function (html) {
      var root = new URL("./", self.location).pathname;
      return new Response(html.replace('<base href="./">', '<base href="' + root + '">'), {
        status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    });
  });
}

function cachedPage(url) {
  var k = key(url);
  var alts = [k];
  if (/\.html$/.test(k)) alts.push(k.replace(/\.html$/, ""));
  else if (!/\/$/.test(k)) alts.push(k + ".html");
  return alts.reduce(function (p, a) {
    return p.then(function (hit) { return hit || caches.match(a); });
  }, Promise.resolve(null));
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
      e.respondWith(caches.open(CACHE).then(function (cache) { return saveFont(cache, req.url); }).catch(function () { return Response.error(); }));
    }
    return;
  }

  var isPage = req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1;
  if (isPage) {
    var saved = Promise.resolve();
    var network = fetch(req).then(function (res) {
      if (res.ok && res.type === "basic" && !res.redirected) {
        var copy = res.clone();
        saved = caches.open(CACHE).then(function (c) { return c.put(key(req.url), copy); }).catch(function () {});
      }
      return res;
    });
    /* On a very slow connection, open the saved copy if the network has not
       answered after four seconds. Uncached pages still wait for the network. */
    e.waitUntil(network.then(function () { return saved; }).catch(function () {}));
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      function finish(res) { if (!done) { done = true; clearTimeout(timer); resolve(res); } }
      var timer = setTimeout(function () {
        cachedPage(req.url).then(function (hit) { if (hit) finish(hit); }).catch(function () {});
      }, 4000);
      network.then(finish).catch(function () {
        cachedPage(req.url).then(function (hit) { return hit || offlinePage(); }).then(finish).catch(function () { finish(Response.error()); });
      });
    }));
    return;
  }

  /* Assets are cached without the ?v= query, so the precache is used on the
     first request and updates still arrive in the background. */
  e.respondWith(caches.open(CACHE).then(function (cache) {
    var k = key(req.url);
    return cache.match(k).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res.ok && res.type === "basic") cache.put(k, res.clone());
        return res;
      });
      if (hit) { net.catch(function () {}); return hit; }
      return net.catch(function () {
        return cache.match(k, { ignoreSearch: true }).then(function (h) { return h || Response.error(); });
      });
    });
  }));
});
