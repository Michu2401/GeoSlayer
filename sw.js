const CACHE_NAME = "geoslayer-v1.01";

const ASSETS = [
  "./",
  "index.html",
  "style.css",
  "manifest.webmanifest",
  "config.js",
  "state.js",
  "calc.js",
  "ui.js",
  "effects.js",
  "dev.js",
  "game.js",
  "save.js",
  "drone.js",
  "balance.js",
  "main.js",
  "vendor/gsap.min.js",
  "fonts/fonts.css",
  "fonts/red-hat-display-latin-wght-normal.woff2",
  "fonts/red-hat-display-latin-ext-wght-normal.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }
  if (new URL(request.url).origin !== self.location.origin) {
    return;
  }
  event.respondWith(networkFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) {
      return cached;
    }
    if (request.mode === "navigate") {
      const page = await cache.match("index.html");
      if (page) {
        return page;
      }
    }
    return Response.error();
  }
}
