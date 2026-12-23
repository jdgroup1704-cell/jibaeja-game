// 기사 게임 전용 일꾼: 아무것도 가로채지 않는다. 위 폴더(디펜스)의 일꾼이 기사 파일을 대신 받다 멈추는 것을 막으려고 둔다
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
