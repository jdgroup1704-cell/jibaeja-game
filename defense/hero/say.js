'use strict';
/* ── 92판: 판에 담긴 것은 누르는 것, 알려 주기만 하는 것은 글씨로만 ──
   자료 규칙 10 「눌러야 하는 것과 비슷하게 생긴 장식을 두지 않는다」.
   잰 것(kit/pb92.py): 같은 남색 쇠테 판이 누르는 것 32곳, 안 눌리는 것 42곳에 쓰였다. 처음 본 눈(2027-01-01)은 눌러도 소용없는 「싸워서 1-3 이기기」를 90점, 보스의 기술 이름을 85점으로 누를 수 있다고 봤고, 화살표가 단추가 아니라 설명판을 가리킨다고 했다.
   고친 것은 그리는 것뿐이다. 싸움의 셈과 누르는 자리는 그대로. 끄는 스위치 SAY = 0 */
let SAY = 1;
/* 「모두 빼앗기」를 가르치는 글: 세 번 눌러 봤거나, 안 누르고 여섯 번 지나가면 그만 보인다 */
const sayAm = () => amS().c < 3 && amS().a < 6;
/* 싸우면 저절로 되는 일: 그림과 글씨와 모은 만큼만 */
function sayNow(o, Y) {
  const z = 46; x.font = z + 'px B,G'; const a = x.measureText(o.t).width, s = o.s || '', b = s ? x.measureText(s).width + 26 : 0, w = 78 + a + b, X = W / 2 - w / 2;
  tb('지금 할 일', W / 2, Y - 50, 32, YE); ic(o.i, X + 32, Y, 72); tb(o.t, X + 78, Y, z, '#fff', 'left', W - 120 - b); if (s) tb(s, X + w, Y, z, YE, 'right', 300);
  HIT.push([X - 10, Y - 52, w + 20, 104, () => { plog('p', (S.goal || {}).i || 0); snd('tap', .4); o.f(); }, 'now', 1]);
}
function saySrv(Y) { if (!(G.srv > 0) || UI.ts && !UI.ts.b && !UI.p && !UI.s) return; /* 99판: 같은 자리에 뜨는 알림(「강화 150번! 선물…」)과 글자가 겹쳤다. 알림이 먼저 */ const n = Math.ceil(G.srv), l = G.srv < 6; tb(n + '초 버티기', W / 2, Y, l ? 64 : 56, l ? YE : '#fff', 'center', 420); }
/* 힘 모으는 중인 둥근 단추: 빈 곳은 가라앉고, 모은 칸만큼 아래부터 푸른빛이 차오른다(처음 본 눈이 모으는 중에도 65점으로 눌린다고 봤다. 챗GPT: 그대로 두는 데 반대). 그림은 발톱 단추 그림 하나를 짙게 물들여 쓴다 */
let SAYC = null, SAYF = 0; const SAYR = 113, SAYX = 251, SAYY = 187; /* 그림 안 유리알의 한가운데와 반지름을 재서 */
function sayOrb(X, Y, R) {
  if (owOn() || !SAY || !amOn() || amRdy() || sigs().length || G.grd || G.am) { SAYF = amS().g / AMK.n; return; }
  const k = R / 150, [im, r] = PT('claw'), f = amS().g / AMK.n; SAYF += (f - SAYF) * .12;
  if (!SAYC || SAYC.im !== im) SAYC = { im, c: mk(r[2], r[3], g => { const z = r[2] / 500; g.beginPath(); g.arc(SAYX * z, SAYY * z, SAYR * z, 0, 7); g.clip(); g.drawImage(im, ...r, 0, 0, r[2], r[3]); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .78; g.fillStyle = '#1a2f7c'; g.fillRect(0, 0, r[2], r[3]); }) };
  const y0 = Y + (SAYY - 176 - SAYR) * k, h = SAYR * 2 * k * (1 - SAYF), w = Math.sin(G.t * 2.4) * 3; if (h < 2) return; x.save(); x.beginPath(); x.moveTo(X - R, y0 - 4); x.lineTo(X + R, y0 - 4); x.lineTo(X + R, y0 + h - w); x.quadraticCurveTo(X, y0 + h + w * 3, X - R, y0 + h + w); x.closePath(); x.clip(); x.drawImage(SAYC.c, X - 249 * k, Y - 176 * k, 500 * k, 381 * k); x.restore();
}
