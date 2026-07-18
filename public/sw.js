const CACHE_PREFIX = "gayageum-v";
const CACHE = `${CACHE_PREFIX}20260718-1`;
const PRECACHE = ["/", "/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png"];

async function installOfflineShell() {
  const cache = await caches.open(CACHE);
  await cache.addAll(PRECACHE);

  // Vinext는 HTML 밖의 해시 JS/CSS 청크를 사용한다. 설치 시 현재 HTML을
  // 다시 읽어 실제 참조 청크까지 함께 저장하면 첫 방문 다음부터 완전 오프라인이다.
  const response = await fetch(new Request("/", { cache: "reload" }));
  if (!response.ok) return;
  const html = await response.clone().text();
  await cache.put("/", response);
  const assets = new Set();
  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
    const url = new URL(match[1], self.location.origin);
    if (url.origin === self.location.origin && url.pathname !== "/") assets.add(url.pathname + url.search);
  }
  await Promise.all(
    [...assets].map(async (path) => {
      try {
        const asset = await fetch(path);
        if (asset.ok) await cache.put(path, asset);
      } catch {
        // 선택 청크 하나의 실패가 핵심 셸 설치를 막지 않게 한다.
      }
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(installOfflineShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key))),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(caches.match("/").then((cached) => cached || fetch(request)));
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
