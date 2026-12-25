/* The Physio Lab service worker.
   - Pages (HTML): network first, so updates are never stuck; the cached copy
     is only used when offline.
   - Assets (CSS, JS, images): stale-while-revalidate.
   - Heart sound MP3s and library diagrams are not precached; they are
     runtime-cached the first time they are requested, to keep the first load small.
   - Only same-origin GET requests are handled. Everything else, including the
     waitlist POST to Supabase, goes straight to the network and is never cached.
   Bump CACHE_VERSION whenever you want old caches thrown away. */
var CACHE_VERSION = "20261225-17";
var CACHE = "physiolab-" + CACHE_VERSION;

var PAGES = [
  "./", "cardiac", "respiratory", "anaesthetics", "privacy", "ECG_Basics", "ECG_Conduction", "ECG_3D",
  "ECG_Rhythm_Quiz", "Cardiac_Action_Potential", "PV_Loop", "Cardiac_Murmurs", "Heart_Sounds", "Resus_Scenarios", "A_to_E_Scenarios", "OSCE_Stations", "saved",
  "learn", "practise", "progress", "profile", "Arterial_Waveform", "HF_Notes", "MI_Timeline", "ABG_Acid_Base", "Spirometry", "VQ_Oxygen_Delivery", "Lung_Mechanics", "Control_Of_Breathing", "Inhalational_MAC", "IV_Kinetics_CSHT", "Neuromuscular_Blockade", "Airway_Ventilation", "Local_Anaesthetics", "Capnography_Monitoring", "install", "404"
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
  "manifest.webmanifest"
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

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    var jobs = PAGES.map(function (p) { return fillPage(cache, p); });
    ASSETS.forEach(function (a) {
      jobs.push(fetch(new URL(a, self.location).href, { cache: "reload" }).then(function (r) {
        if (r.ok) return cache.put(key(a), r);
      }).catch(function () {}));
    });
    return Promise.all(jobs);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf("physiolab-") === 0 && n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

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
  if (url.origin !== self.location.origin) return;

  var isPage = req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1;
  if (isPage) {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok && res.type === "basic" && !res.redirected) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(key(req.url), copy); });
      }
      return res;
    }).catch(function () {
      return cachedPage(req.url).then(function (hit) {
        return hit || caches.match(key("./")) || Response.error();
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
