/* EngLine PWA service worker: caches the app shell so lessons and book pages open offline.
   YouTube embeds and thumbnails are left to the network on purpose.

   كل نشرة جديدة لازم تزوّد رقم الكاش (v32 -> v33 -> v34 ...). الرقم الجديد
   هو اللي بيخلّي الـSW الجديد يتنصّب، والقديم يمسح كاشه القديم. من غيره
   الموبايل اللي مضيف التطبيق على الشاشة الرئيسية يفضل يفتح النسخة القديمة. */
var CACHE = 'engline-v52';
var ASSETS = [
  './index.html',
  './app.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon-180.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* صفحات مفاتيح الإجابة (keys/) بتتفتح من QR مطبوع، فلازم تروح للشبكة
     على طول. من غير السطر ده الـSW بيرجّع index.html لأي تنقّل جوه النطاق. */
  if (url.pathname.indexOf('/keys/') !== -1 || url.pathname.indexOf('/preview/') !== -1) return;

  /* الفيديوهات (media/) بتتسيب للشبكة: الـSW بيخزّن الردود كاملة، ومشروع
     فيديو محتاج طلبات Range، فالكاش بيقطع التشغيل والتنقّل جواه. */
  if (url.pathname.indexOf('/media/') !== -1) return;

  if (req.mode === 'navigate') {
    /* الصفحة الرئيسية (الغلاف) تتقدّم من الكاش. أي صفحة تانية جوه النطاق
       (app.html المصري، sections، chapters، lesson) تروح للشبكة الأول
       وترجع للكاش بس لو الشبكة وقعت. */
    if (/\/app\.html$/.test(url.pathname)) {
      e.respondWith(
        fetch(req).then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put('./app.html', copy); });
          }
          return res;
        }).catch(function () { return caches.match('./app.html'); })
      );
      return;
    }
    if (!/\/$|\/index\.html$/.test(url.pathname)) {
      e.respondWith(
        fetch(req).catch(function () { return caches.match('./index.html'); })
      );
      return;
    }
    e.respondWith(
      caches.match('./index.html').then(function (hit) {
        return hit || fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
          return res;
        });
      }).catch(function () { return caches.match('./index.html'); })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
