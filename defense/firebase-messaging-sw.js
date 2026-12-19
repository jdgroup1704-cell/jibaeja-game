// [12-19 22시 R27 알림] 앱이 꺼져 있어도 알림을 받는 일꾼(파이어베이스 메시징) — 알림을 누르면 게임을 엶
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({ apiKey: 'AIzaSyAXDSOHHL9nAtvJ3Uuo-3U5VefthsI1m_E', authDomain: 'bangchi-defense-jd.firebaseapp.com', projectId: 'bangchi-defense-jd', messagingSenderId: '690947144970', appId: '1:690947144970:web:d04c57a7573f0601d8cef3' });
const messaging = firebase.messaging();
messaging.onBackgroundMessage(p => { const n = (p && p.notification) || {}; if (n.title) return; const d = (p && p.data) || {}; if (d.title) self.registration.showNotification(d.title, { body: d.body || '', icon: 'art/icon_192.png', badge: 'art/icon_192.png', tag: d.tag || 'def' }); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { for (const c of L) if ('focus' in c) return c.focus(); return clients.openWindow('./index.html'); })); });
