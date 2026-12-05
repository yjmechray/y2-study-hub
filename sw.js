// Offline-First Service Worker for Y2 2nd Semester Study Hub
const CACHE_NAME = "y2-study-hub-20261205014425";
const CACHE_PREFIX = "y2-study-hub-";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./favicon.ico",
  "./icons/favicon-64.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./vendor/tailwind-3.4.17.js",
  "./engines/mechatronics-main.html",
  "./data/Mechatronics/Mechatronics_Midterms.json",
  "./data/Mechatronics/Mechatronics_Finals.json",
  "./data/Mechatronics/Mechatronics_Glossary.json",
  "./engines/org-behavior-main.html",
  "./data/Organizational_Behavior/Org_Behavior_Midterms.json",
  "./data/Organizational_Behavior/Org_Behavior_Finals.json",
  "./engines/cnc-quiz.html",
  "./data/CNC-Programming/CNC_Prog_Quiz.json",
  "./data/CNC-Programming/CNC_Prog_Finals.json",
  "./engines/cnc-code-analyzer.html",
  "./data/CNC-Programming/CNC_Programming_Sample_Codeblocks.json",
  "./engines/precision-main.html",
  "./data/Precision_Measurement/Precision_Measurement_Midterms.json",
  "./data/Precision_Measurement/Precision_Measurement_Finals.json",
  "./engines/topik2-master.html",
  "./data/topik2_Y2_2nd/topik2_study_notes.json",
  "./data/topik2_Y2_2nd/tab1_quiz_ox.json",
  "./data/topik2_Y2_2nd/tab2_quiz_vocab.json",
  "./data/topik2_Y2_2nd/tab3_lesson_vocab.json",
  "./data/topik2_Y2_2nd/tab4_lesson_questions.json",
  "./data/topik2_Y2_2nd/tab5_writing_cards.json",
  "./engines/korean-conv.html",
  "./data/korean_conv_data/korean_conv_data.json",
  "./engines/adv-korean-main.html",
  "./data/Advanced_Korean_2nd_sem/Advance_Korean_Midterms.json",
  "./data/Advanced_Korean_2nd_sem/Advance_Korean_Finals.json",
  "./data/maia_inbox.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache live GitHub raw sync requests in SW (Hub stores those in IndexedDB)
  if (url.hostname === "raw.githubusercontent.com") {
    return;
  }

  // Same-origin assets: cache-first with clean query-string fallback (handles engines/foo.html?v=...)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return resp;
        }).catch(() => {
          if (req.mode === "navigate") {
            return caches.match("./index.html");
          }
          return new Response("Offline", { status: 503, statusText: "Offline" });
        });
      })
    );
  }
});
