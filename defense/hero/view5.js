'use strict';
/* ── 85판: 던전, 탑, 결투, 시련, 오늘의 사냥도 새 싸움 틀로 ──
   84판까지는 본편만 새 틀이고 이 모드들은 파란 벽과 기술 줄이 화면 아래 26%를 덮었다(kit/slot85.py). 던전에서 무엇을 받는지도, 시련의 내 최고 점수도 싸우는 동안 안 보였다.
   늘 같은 자리: 왼쪽 위 내 얼굴과 체력, 오른쪽 위 나가기, 그 밑 오른쪽에 겨루는 상대의 얼굴과 체력, 아래 가운데 빼앗기. 모드마다 다른 것: 위 가운데에 이 싸움에 걸린 것(받을 것, 점수, 남은 시간).
   기술은 벽만 없애고 발톱 양옆에 남긴다: 손으로 누르면 1.3배(MNB)라 빼면 힘이 12% 센 상대와의 결투 승률이 24/24 에서 13/24 로 떨어진다(kit/hand85.py, 챗GPT가 짚음).
   싸움의 셈은 안 건드린다. 끄는 스위치 V5 = 0 */
let V5 = 1; const v5 = () => V5 && V3 && !HN() && !window.NSV && G.st !== 'home';
/* 이기면 받는 것: [그림, 글] 둘까지 */
function v5Rw() {
  const D = G.dun; if (!D) return []; const r = G.v5r; if (r && r.D === D) return r.L; let L = [];
  if (D.k === 'arena') L = D.fr ? [] : [['p_medal', '+' + arGain(D.o.ar) + '점'], ['dia9', '+5']];
  else if (D.k === 'ev') L = [['evm', '+' + fmt(evwRw(D.lv))], ['dia9', '+30']];
  else if (D.k === 'prey') { const s = qyS(); L = s.tk > 0 && !s.gt.includes(G.qy ? G.qy.d : 0) ? [['star', '별 조각 4']] : []; }
  else if (D.k === 'tower') { const q = tRw(D.lv); L = [q.dia && ['dia9', '+' + q.dia], q.shard && ['r2', '+' + fmt(q.shard)], q.cert && ['p_cert', '+' + fmt(q.cert)]].filter(Boolean).slice(0, 2); }
  else { const d = DN.find(d => d.k === D.k); if (d) L = [[d.i, '+' + fmt(dRw(D.k, D.lv))]]; }
  G.v5r = { D, L }; return L;
}
const v5Nm = () => G.trial ? '주간 시련' : !G.dun ? '' : G.dun.k === 'arena' ? G.dun.fr ? '친선 결투' : '결투장 ' + tier(S.ar)[1] : G.dun.t;
function v5Top(T) {
  const p = cl(P.hp / C.hp), q = cl(P.show / C.hp), lo = p < .35, sh = P.hurt > 0 ? Math.sin(G.t * 90) * 7 * Math.min(1, P.hurt * 6) : 0, Y = T + 60;
  const [mx] = bigBar('bhp', 86 + sh, Y, 452, p, q, lo ? '#ff8a7a' : '#7df08a', lo ? '#d62b3c' : '#23a848'); tb(fmt(P.show) + ' / ' + fmt(C.hp), mx, Y + 2, 34, '#fff', 'center', 320);
  face(72 + sh, Y, 58); if (P.hurt > .02) { x.globalAlpha = Math.min(.5, P.hurt * 3); for (const r of [92, 74]) x.drawImage(glow('#ff2a3c'), 72 + sh - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; }
  /* 둘째 줄: 어디인가, 몇 번째 떼인가 */
  const y2 = Y + 78, nm = v5Nm(), pq = qyIn(), wv = !G.trial && G.nw > 1 && G.dun && !['dia', 'ally', 'arena', 'prey', 'ev'].includes(G.dun.k); tb(nm, 34, y2, 36, YE, 'left', wv ? 330 : 500); if (wv) { x.font = '36px B,G'; const w0 = 34 + Math.min(330, x.measureText(nm).width) + 20; const n = ['relic', 'tower'].includes(G.dun.k) ? 2 : 3, v = cl(G.wave - 4 + n, 0, n); bar(w0, y2 - 10, 540 - w0 - 74, 20, v / n, v / n, '#7fe9ff', '#1fa8e8'); tb(v + '/' + n, 476, y2, 32, '#fff', 'left', 70); }
  /* 오늘의 사냥: 그 사냥의 규칙 눈금을 이름 바로 옆 한 줄에(전에는 보스 막대, 보스 말, 눈금이 세 줄로 쌓였다) */
  if (pq) { x.font = '36px B,G'; const D = QYD[pq.k], x0 = 34 + x.measureText(nm).width + 22, w = 540 - x0, st = qySt_(pq), op = pq.op > 0 || (pq.k === 2 || pq.k === 7) && G.st === 'fight' && !qySub().length; if (op || !st) tb(op ? D[9] : D[8], x0, y2, 36, op ? '#fff' : '#ffd9c8', 'left', w); else { const [v, n] = st, bw = w - 96, up = pq.k === 5; bar(x0, y2 - 10, bw, 20, v / n, v / n, up ? '#7fe9ff' : '#ffd36a', up ? '#1fa8e8' : '#ff8a2a'); tb(Math.round(v) + '/' + n, x0 + bw + 12, y2, 32, '#fff', 'left', 90); } }
  /* 나가기: 어느 모드에서나 오른쪽 위 */
  at(W - 60, T + 56, prS('v5x', .9), () => { gd('round', -46, -46, 92, 92); ic('xx', 0, 0, 46); }); hit('v5x', W - 126, T - 4, 126, 126, () => showPause());
  /* 이 싸움에 걸린 것 */
  if (G.trial) { const l = Math.max(0, Math.ceil(TRL - G.time)), hot = l < 10; tb(l + '', 650, Y - 4 , hot ? 92 + 8 * Math.abs(Math.sin(G.t * 6)) : 84, hot ? '#ff9a8a' : '#fff'); tb('초 남음', 650, Y + 54, 32, '#fff'); return; }
  const L = v5Rw(); if (!L.length) return; tb('이기면', 570, T + 26, 32, YE, 'left'); L.forEach(([i, n], k) => { const y = T + 70 + k * 48; cIc(i, 590, y, 46); tb(n, 620, y + 1, 36, '#fff', 'left', 130); });
}
/* 겨루는 상대: 내 막대와 같은 크기로 오른쪽에서 마주 본다. 둘이 나오면 작은 막대 둘(옛 것) */
function v5Foe(T) {
  const L = MO.filter(m => m.boss && m.hp > 0); if (G.trial || G.st === 'win' || !L.length) return; if (L.length > 1) return bossBar(T + 30);
  const m = L[0], rv = m.id === 'rival', Y = T + 246, p = m.hp / m.max, q = m.show / m.max, X1 = W - 86, w = 480, sh = m.fl > .02 ? Math.sin(G.t * 80) * 4 : 0; const [mx] = bigBar('bboss', X1 - w + sh, Y, w, p, q, '#ff8a6a', '#c8142e'); tb((rv ? G.dun.o.name : MNAME[m.id]) + '  ' + Math.ceil(p * 100) + '%', mx - 10, Y + 2, 32, '#fff', 'center', w - 90);
  face(W - 72 + sh, Y, 58, 0, rv ? rvFace(G.dun.o.name, rvKd(G.dun.o)) || icon('knight') : icon(midOf(m), 60)); if (rv) { tb('전투력 ' + fmt(G.dun.o.pw), X1 - 60, Y + 54, 32, '#ffd9c8', 'right', 400); }
}
/* 시련의 점수: 내 최고가 어디쯤인지 보이고, 넘는 순간을 알린다 */
function v5Tr(T) {
  if (!G.trial || G.st === 'win') return; const s = ptsOf(G.dealt || 0), b = S.trW === WK() ? S.trB || 0 : 0, top = b ? b * 1.06 : 3000, lo = b ? b * .7 : 0, u = v => cl((v - lo) / (top - lo)), X = 120, w = W - 240, Y = T + 268, up = b && s > b; if (up && !G.trUp) { G.trUp = G.t; snd('win', .5); buzz(40); }
  tb(fmt(s) + '점', W / 2, Y - 58, 64 + (G.trUp ? 24 * Math.max(0, 1 - (G.t - G.trUp) * 3) : 0), up ? YE : '#fff'); bar(X, Y, w, 24, u(s), u(s), up ? '#ffe45a' : '#7fe9ff', up ? '#f5a200' : '#1fa8e8'); if (b) { const bx = X + w * u(b); ic('crown', bx, Y - 14, 50); tb(up ? '내 최고를 넘었어요!' : '내 최고 ' + fmt(b), Math.min(bx, W - 170), Y + 54, 34, YE, 'center', 320); } else tb('첫 점수를 남겨요', W / 2, Y + 54, 34, '#fff');
}
/* 발톱 양옆의 기술: 싸움을 보는 눈에서 가장 가까운 자리. 비었거나 잠긴 칸은 안 보인다 */
const V5S = [[-254, -142], [254, -142], [-334, -28], [334, -28], [-362, 98], [362, 98]];
function v5Sk(X0, Y0) {
  const L = [0, 1, 2, 3, 4, 5].filter(i => SK[i] && SK[i].id >= 0 && !skLock(i)); L.forEach((i, k) => {
    const s = SK[i], X = X0 + V5S[k][0], Y = Y0 + V5S[k][1], web = G.web[i] > 0, on = !web && s.t <= 0 && G.st === 'fight', r = 58 * (PR === i ? .87 : 1); if (on) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 + .2 * Math.sin(G.t * 6 + i); x.drawImage(glow(s.c), X - r * 1.6, Y - r * 1.6, r * 3.2, r * 3.2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } skIc(s.id, X, Y, r, 0);
    if (s.t > 0) { x.globalAlpha = .56; wdg(X, Y, r * 1.2, -Math.PI / 2, -Math.PI / 2 + 6.2832 * Math.min(1, s.t / s.cd), () => ic('oct0', X, Y, r * 1.78)); x.globalAlpha = 1; tb(Math.ceil(s.t) + '', X, Y + 2, 44, '#fff'); } if (web) tb('거미줄', X, Y, 34, '#fff', 'center', 120); HIT.push([X - 62, Y - 62, 124, 124, () => skill(i), i]);
  });
}
{
  const h0 = hud; hud = function () {
    if (!v5()) return h0(); x.setTransform(K, 0, 0, K, 0, 0); HIT = []; const T = Math.max(16, H * .012), Y0 = H - 176; if (G.st === 'win' || UI.s === 'win') return; qyVeil(); powHit(); v5Top(T); v5Foe(T); v5Tr(T);
    clawB(W / 2, Y0, 116); stealBtn(Y0 + 114); v5Sk(W / 2, Y0); gotHud(); swuHud(); mateHud(); foeHud(T + 60);
    if (G.dun && G.dun.k === 'ally' && G.time < 4 && G.st !== 'lose') { sl('plate', W / 2 - 300, H * .3 - 48, 600, 96); tb('빛날 때 빼앗아야 크게 아파해요', W / 2, H * .3 - 2, 38, YE, 'center', 540); }
  };
  const p0 = v3Hp; v3Hp = function () {
    if (!v5()) return p0(); if (G.st === 'win' || G.st === 'lose' || !(P.hp > 0)) return; const X = P.X + KGV, Y = P.Y + (P.jy || 0) * .4 - 346, w = 164, h = 22, p = cl(P.hp / C.hp), q = cl(P.show / C.hp); bar(X - w / 2, Y, w, h, p, q, p < .35 ? '#ff8a7a' : '#7df08a', p < .35 ? '#d62b3c' : '#23a848');
  };
  /* 본편과 같은 만큼만 띄운다: 겹친 고리와 흔들리는 글씨를 줄인다 */
  const u0 = update; update = function (dt) { u0(dt); if (!v5()) return; G.msg = null; if (G.nc) G.nc = null; FX = FX.filter(f => f.k !== 'ring' && f.k !== 'txt'); G.shake = Math.min(G.shake, 9); G.kx = Math.min(G.kx, 10); if (NUM.length > 2) { const me = NUM.filter(n => n.me), o = NUM.filter(n => !n.me).sort((a, b) => a.t - b.t).slice(0, 2); NUM = [...o, ...me]; } };
  const s0 = trial; trial = function () { G.trUp = 0; s0(); };
}
