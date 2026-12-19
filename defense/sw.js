// [12-20 R63 앱 포장 준비] 하나뿐인 일꾼: ① 설치형 앱 조건(가져오기 처리 · 오프라인 첫 화면) ② 알림(파이어베이스 메시징) — 일꾼이 둘이면 서로 범위를 다툼 → 하나로 합침
const CACHE = 'lastwall-v1', CORE = ['./', './index.html', './manifest.json', './art/icon_192.png', './art/font_jua.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 그림 · 소리 = 저장본 먼저 + 뒤에서 새로 받기 · 화면 파일 = 새것 먼저(안 되면 저장본) · 서버 요청은 건드리지 않음
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(art|sfx|i18n)\//.test(u.pathname)) { e.respondWith(caches.match(e.request).then(r => { const f = fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return res; }).catch(() => r); return r || f; })); return; }   // 저장본을 바로 주고 뒤에서 새것으로 바꿈(그림을 고쳐도 다음 열 때 새 그림)
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return res; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))); });
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyAXDSOHHL9nAtvJ3Uuo-3U5VefthsI1m_E', authDomain: 'bangchi-defense-jd.firebaseapp.com', projectId: 'bangchi-defense-jd', messagingSenderId: '690947144970', appId: '1:690947144970:web:d04c57a7573f0601d8cef3' });
  firebase.messaging().onBackgroundMessage(p => { const n = (p && p.notification) || {}; if (n.title) return; const d = (p && p.data) || {}; if (d.title) self.registration.showNotification(d.title, { body: d.body || '', icon: 'art/icon_192.png', badge: 'art/icon_192.png', tag: d.tag || 'def' }); });
} catch (e) {}
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { for (const c of L) if ('focus' in c) return c.focus(); return clients.openWindow('./index.html'); })); });
