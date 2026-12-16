/* NEXUS production service worker.
 * The build script replaces the two placeholders below with the generated
 * asset manifest and a build-specific cache name.
 */
const CACHE_PREFIX = "nexus-static";
const CACHE_VERSION = "__CACHE_VERSION__";
const CACHE_NAME = `${CACHE_PREFIX}-${CACHE_VERSION}`;
const PRECACHE_ASSETS = __PRECACHE_ASSETS__;

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="theme-color" content="#78A8D6" />
    <title>Nexus — offline</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; background: #FFFFFF; color: #174D78; display: grid; min-height: 100vh; place-items: center; text-align: center; padding: 24px; }
      .card { max-width: 420px; border: 1.5px solid #174D78; border-radius: 24px; padding: 28px; }
      h1 { margin: 0 0 12px; font-size: 26px; }
      p { line-height: 1.5; margin: 0 0 16px; color: #111111; }
      a { display: inline-block; background: #20666D; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 24px; font-weight: 700; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Nexus is offline</h1>
      <p>This page has not been cached yet. Reconnect once so Nexus can finish installing, then it will work offline.</p>
      <a href="/">Try again</a>
    </div>
  </body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE_ASSETS);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function putInCache(request, response) {
  if (!response || !response.ok) {
    return;
  }
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response.clone());
}

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          await putInCache("/index.html", response);
          return response;
        } catch {
          const cached = await caches.match("/index.html");
          return (
            cached ||
            new Response(OFFLINE_HTML, {
              headers: { "Content-Type": "text/html; charset=utf-8" },
            })
          );
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) {
        return cached;
      }

      try {
        const response = await fetch(request);
        await putInCache(request, response);
        return response;
      } catch {
        return new Response("", {
          status: 503,
          statusText: "Offline",
        });
      }
    })()
  );
});
