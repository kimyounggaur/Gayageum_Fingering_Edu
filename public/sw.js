const CACHE_PREFIX = "gayageum-v";
const CACHE = `${CACHE_PREFIX}20261222-1`;
const PRECACHE = ["/", "/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png"];
// 3D 손 모델(약 2.2 MB)은 셸 설치를 막지 않도록 실패해도 무시하는 선택 캐시로 둔다.
// 3D 손용 three.js 청크는 서비스 워커가 페이지를 제어하는 방문부터 fetch 핸들러가 저장한다.
const OPTIONAL_PRECACHE = ["/models/gayageum_hands_web.glb"];
// 온라인 매뉴얼 본문 청크(Rulebook-<해시>.js)는 HTML에 나오지 않는다. 앱 본체 청크가
// import("./Rulebook-….js")로 부르므로, 설치 때 앱 본체 청크를 읽어 이 참조를 찾아 함께 저장한다.
// 그래서 첫 방문 직후에도 오프라인에서 매뉴얼이 열린다.
const LAZY_CHUNK = /\.\/(Rulebook-[\w-]+\.js)/g;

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

  const lazy = new Set();
  await Promise.all(
    [...assets, ...OPTIONAL_PRECACHE].map(async (path) => {
      try {
        const asset = await fetch(path);
        if (!asset.ok) return;
        if (path.endsWith(".js")) {
          const text = await asset.clone().text();
          for (const match of text.matchAll(LAZY_CHUNK)) {
            lazy.add(new URL(match[1], new URL(path, self.location.origin)).pathname);
          }
        }
        await cache.put(path, asset);
      } catch {
        // 선택 청크 하나의 실패가 핵심 셸 설치를 막지 않게 한다.
      }
    }),
  );

  // 매뉴얼 본문 청크. 실패해도 앱은 그대로 쓸 수 있고, 매뉴얼은 다음 기회에 다시 받는다.
  await Promise.all(
    [...lazy].map(async (path) => {
      try {
        const asset = await fetch(path);
        if (asset.ok) await cache.put(path, asset);
      } catch {
        // 네트워크가 끊긴 설치라면 다음 방문의 한가할 때 받기가 다시 시도한다.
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
