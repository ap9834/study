// Offline: the page and KaTeX are kept on the device. The page and config.js are fetched fresh when online (so
// updates arrive) and come from the cache when offline; the rest comes from the cache. Bump VERSION to refresh it all.
const VERSION = "study-1";
const FILES = [
 "./",
 "index.html",
 "config.js",
 "manifest.webmanifest",
 "icon.svg",
 "icon-192.png",
 "icon-512.png",
 "katex/katex.min.js",
 "katex/katex.min.css",
 "katex/fonts/KaTeX_AMS-Regular.woff2",
 "katex/fonts/KaTeX_Caligraphic-Bold.woff2",
 "katex/fonts/KaTeX_Caligraphic-Regular.woff2",
 "katex/fonts/KaTeX_Fraktur-Bold.woff2",
 "katex/fonts/KaTeX_Fraktur-Regular.woff2",
 "katex/fonts/KaTeX_Main-Bold.woff2",
 "katex/fonts/KaTeX_Main-BoldItalic.woff2",
 "katex/fonts/KaTeX_Main-Italic.woff2",
 "katex/fonts/KaTeX_Main-Regular.woff2",
 "katex/fonts/KaTeX_Math-BoldItalic.woff2",
 "katex/fonts/KaTeX_Math-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Bold.woff2",
 "katex/fonts/KaTeX_SansSerif-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Regular.woff2",
 "katex/fonts/KaTeX_Script-Regular.woff2",
 "katex/fonts/KaTeX_Size1-Regular.woff2",
 "katex/fonts/KaTeX_Size2-Regular.woff2",
 "katex/fonts/KaTeX_Size3-Regular.woff2",
 "katex/fonts/KaTeX_Size4-Regular.woff2",
 "katex/fonts/KaTeX_Typewriter-Regular.woff2"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("study-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;      // the sync server: always the network
  const fresh = /\/(index\.html|config\.js)?$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
  }
});
