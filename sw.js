// 离线缓存：页面和加密数据存一份，断网也能打开（有码才解的开）
// v2：改成网络优先——先拿新的，断网才用存的旧的那份
const C = 'xixi-home-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    fetch(req).then(r => {
      const copy = r.clone();
      caches.open(C).then(c => c.put(req, copy));
      return r;
    }).catch(() => caches.match(req))
  );
});
