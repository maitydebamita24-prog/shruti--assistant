const CACHE_NAME = "shruti-cache-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icons/shruti-icon.svg",
  "./src/styles/tokens.css",
  "./src/styles/base.css",
  "./src/styles/components.css",
  "./src/js/config.js",
  "./src/js/i18n.js",
  "./src/js/storage.js",
  "./src/js/speech.js",
  "./src/js/assistant.js",
  "./src/js/sos.js",
  "./src/js/medicines.js",
  "./src/js/weather-news.js",
  "./src/js/smart-home.js",
  "./src/js/phone-apps.js",
  "./src/js/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
