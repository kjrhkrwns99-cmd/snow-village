// Network-first entry. Do not cache game files, save data, or Firebase requests.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  const entry = new URL(self.registration.scope);
  const url = new URL(req.url);
  if (url.origin !== entry.origin ||
      (url.pathname !== entry.pathname && url.pathname !== entry.pathname + 'index.html')) return;
  event.respondWith(fetch(req, {cache:'no-cache'}).catch(() => new Response(
    '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>스노우 빌리지</title><style>body{max-width:32rem;padding:2rem;margin:8vh auto;background:#131d36;color:#fff2df;font:1rem/1.6 system-ui,sans-serif}button{padding:.75rem 1rem}</style><h1>스노우 빌리지</h1><p>인터넷에 연결한 뒤 다시 시도해 주세요.</p><button onclick="location.reload()">다시 시도</button></html>',
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
