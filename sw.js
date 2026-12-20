// CACHE_NAME을 배포할 때마다 바꿔주면(v1→v2→...) 예전 캐시가 자동 폐기되고
// 브라우저가 새 index.html을 다시 받아옵니다. 코드 수정 후에도 화면이 안
// 바뀌어 보이면 이 버전을 한 칸 올려서 다시 배포하세요.
const CACHE_NAME = 'kukeo-wang-v217-close-final-videos';
const URLS_TO_CACHE = [
  '/lecture/ops.html',
  '/lecture/ops.js',
  '/lecture/ops.css',
  '/lecture/ops-manifest.json',
  '/lecture/sms-approval.js?v=20261118',
  '/lecture/sms-approval.css?v=20261118',
  '/lecture/clinic-practice.js?v=20261105-similar',
  '/lecture/grammar-ox-data-kimhayan.js?v=2',
  '/lecture/grammar-review.js?v=3',
  '/lecture/grammar-ox-data.js?v=2',
  '/lecture/grammar-ox.js?v=9',
  '/lecture/ildong-ox-data.js?v=1',
  '/lecture/yeonhaeng-ox-data.js?v=1',
  '/lecture/classical-quiz.js?v=1',
  '/lecture/ildong-ox.js?v=2',
  '/lecture/grammar-ox.css?v=2',
  '/lecture/consultation.js?v=20261105-homework-popup',
  '/lecture/literature.js?v=4',
  '/lecture/literature-study.js?v=1',
  '/lecture/literature.css?v=2',
  '/lecture/clinic-check.js?v=2',
  '/lecture/clinic-wrong-cert.js?v=2',
  '/lecture/dongheong-cert.js?v=1',
  '/lecture/clinic-check.css?v=2',
  '/lecture/index.html',
  '/lecture/app-navigation.js?v=3',
  '/lecture/video-chapters.js?v=20261119',
  '/lecture/classical-vocab.js?v=2',
  '/lecture/reopened-review-popup.js?v=20261116',
  '/lecture/student-sections.js?v=20261105-homework-popup',
  '/lecture/personal-review.js?v=1',
  '/lecture/student-ui.css?v=3',
  '/lecture/weekly-homework.js?v=5',
  '/lecture/weekly-homework.css?v=2',
  '/lecture/assets/fonts/NotoSansOldHangul-Regular.woff2',
  '/lecture/assets/fonts/NotoSansOldHangul-Bold.woff2',
  '/lecture/class-attendance.js',
  '/lecture/class-attendance-ui.js?v=20260923-telegram',
  '/lecture/classical-course.js',
  '/lecture/classical-translations.js',
  '/lecture/manifest.json'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(URLS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k) {
        return k !== CACHE_NAME;
      }).map(function(k) {
        return caches.delete(k);
      }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(e) {
  // Supabase API 요청은 캐시 안 함
  if(e.request.url.includes('supabase.co') ||
     e.request.url.includes('anthropic.com') ||
     e.request.url.includes('api.')) {
    return;
  }
  // 문서(HTML) 요청은 브라우저 자체 HTTP 캐시까지 건너뛰고 항상 새로
  // 받아온다 — 그래야 코드를 고쳐 배포한 즉시 반영된다. 오프라인일 때만
  // 서비스워커 캐시로 대체.
  var isDocument = e.request.mode === 'navigate' || e.request.destination === 'document';
  e.respondWith(
    fetch(e.request, (isDocument || e.request.destination === 'script') ? {cache:'no-store'} : {}).catch(function() {
      return caches.match(e.request);
    })
  );
});

// ── 웹 푸시 알림: 서버(GitHub Actions)가 보낸 푸시를 받아 알림으로 띄움 ──
self.addEventListener('push', function(e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {}
  var title = data.title || '국어왕 김까까';
  var body = data.body || '';
  e.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      requireInteraction: true,
      silent: false,
      vibrate: [200, 100, 200],
      icon: '/lecture/icon-192.png',
      badge: '/lecture/icon-192.png',
      data: { url: data.url || '/lecture/index.html' }
    })
  );
});

self.addEventListener('notificationclick', function(e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/lecture/index.html';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf('/lecture/') >= 0 && 'focus' in list[i]) {
          if(url.indexOf('#homework')>=0)list[i].postMessage({type:'OPEN_HOMEWORK'});
          return list[i].focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});

