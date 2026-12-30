'use strict';
/* ── 69판: 보스와 대장이 제 박자로 덤빈다 ──
   12-29 04:57 대표님 「특히 보스들 공격을 너무 천천히 하는 것 같아. 공격의 횟수 자체가 많이 없는 것 같고」, 04:26 「맞으면 밀리고 애들이 밀리느라 때리지도 않고 그 전에 다 죽어버리고」.
   잰 까닭(kit/boss69.py, 68판): 짧은 공격까지 세면 1분에 30번을 치는데, 싸움의 43%를 서서 기만 모으고 22%를 굳어 있었다. 짧은 공격은 한 번에 체력의 0.5%라 맞아도 티가 안 났다.
   규칙 하나: 짧은 공격 몇 번 → 큰 기술(빛날 때 빼앗기) → 숨 고르기. 우리가 아무리 때려도 안 끊기고, 빼앗았을 때만 비틀거린다. 대장의 「노란 준비」와 「막기!」도 이 규칙 하나로 합쳤다.
   체력 70%에서 새 기술, 35%에서 화가 나 새 기술과 더 빠른 박자. 챗GPT와 정함: 새 기술은 덧붙이지 않고 있던 것을 바꾼다 / 저절로 싸우면 큰 기술 둘에 하나를 빼앗는다 / 연타로는 못 빼앗는다. 견주기 스위치 BSO = 0 */
let BSO = 1, BSN = [2, 3, 3], BSG = [[.16, .36], [.1, .28], [.05, .18]], BSW = [1.3, 1.2, 1.1], BSR = [.6, .45, .3], BSH = [.7, .35], BST = { B: 16, W: 16, c: 8 }, BSK2 = [1.5, 1], BSX = [.045, .05, .07], BSU = [.8, .9, 1.25], BSC = .44, BSQ = { N: 2.1, R: 2.2, E: 2.3, D: 1.45, B: 1.75, W: 1.3 }, BSLK = .7;
/* BSN 큰 기술 앞의 짧은 공격 수 / BSG 그 사이 / BSW 큰 기술 예고 / BSR 뒤의 숨 고르기 / BST 아무리 세도 이만큼은 선다(빼앗을 때마다 BSK2 초 줄어듦) / BSX 되쏜 피해(저절로, 직접, 딱 맞춤) / BSU 비틀거리는 초 / BSC 대장의 큰 기술은 보스의 몇 배 / BSQ 짧은 공격의 아픔 배수 / BSLK 연타하면 잠기는 초 */
const bsOn = m => BSO && stg() && HN() && S.st > 1 && !!m && m.boss && !m.gold && m.id !== 'rival' && !m.wkk && !G.wq && !m.king;
const bsP = m => m.bph || 0;
/* 체력 70%, 35%에서 새로 쓰는 기술. 모양: web 거미줄 · dive 뛰어 덮치기 · swing 낫 휘두르기 · quake 다가오는 지진 · fan 세 갈래 · sweep 훑는 숨결 · gust 날갯짓 */
const BSS = {
  spider: [['거미줄 던지기', 'web', 0], ['연달아 덮치기', 'dive', 0, 2]], reap: [['되돌아오는 낫', 'swing', 0, 2], ['회전 낫', 'swing', 0, 3]],
  golem: [['두 번 찍기', 'dive', 0, 2], ['다가오는 지진', 'quake', 0, 4]], drag: [['세 갈래 수정', 'fan', 0, 3], ['쓸어 가는 숨결', 'sweep', 0, 5]], grif: [['날개 폭풍', 'gust', 0], ['두 번 급강하', 'dive', 0, 2]]
};
Object.assign(BXD, { web: .15, dive: .27, swing: .27, quake: .27, fan: .24, sweep: .27, gust: .19 });
function bsKit(m) { const K = bossKit(m), N = !m.cap && BSS[m.id], p = bsP(m); if (!N || !p) return K; const w = WKN[m.id] && K.find(s => s[0] === WKN[m.id][1]) || K[0]; return p < 2 ? [N[0], ...K.filter(s => s === w || s !== K[K[2] === w ? 1 : 2])] : [N[1], N[0], w]; }
/* 사건 감독이 부른다(foe.js evTick). 1이면 보스가 차례를 쥐고 있다 */
function bsTick(dt) {
  const L = MO.filter(m => m.hp > 0 && bsOn(m) && !m.ox); if (!L.length) return 0; if (evOn()) return 1;
  const m = L.sort((a, b) => (a.bc || 0) - (b.bc || 0)).find(m => !m.qm && !(m.stun > 0) && !m.act && !(m.bxg > G.t) && !(G.t < (m.brt || 0)) && ((m.qs || 0) >= BSN[bsP(m)] || m.bf)); if (!m) return 1;
  const K = bsKit(m); if (m.bi === undefined) m.bi = wkOn() && !m.cap ? Math.max(0, K.findIndex(q => wkHit(m, q) && q[1] !== 'rage')) : 0; let s = m.bf || K[m.bi % K.length]; if (s[1] === 'rage' && (m.rg || m.hp > m.max * .5)) s = K[++m.bi % K.length]; if (!m.bf) m.bi++; m.bf = null; m.bq = 0; m.qs = 0; m.bc = (m.bc || 0) + 1; m.db = m.db === 1 ? 2 : 0; castStart(m, s); return 1;
}
/* 35% 아래에서는 직접 빼앗아도 안심할 수 없다: 비틀거림이 끝나자마자 다른 큰 기술을 한 번 더, 더 짧은 예고로(직접 하는 손님의 최저 체력이 87%라 너무 편했다) */
function bsMore(m, au) { if (au || bsP(m) < 2 || S.st < 8 || m.db) { m.db = 0; return; } const K = bsKit(m), L = K.filter(s => s[1] !== 'rage' && s[1] !== 'shield' && s[1] !== 'sum'); m.db = 1; m.bf = L[(m.bi || 0) % L.length] || null; m.bi = (m.bi || 0) + 1; }
/* 큰 기술이 끝난 뒤의 숨 고르기 */
const bsRest = m => { m.brt = G.t + BSR[bsP(m)]; m.qc = Math.max(m.qc || 0, BSR[bsP(m)]); };
/* 체력 고비. 1이면 지금 달라졌다 */
function bsPhase(m) {
  const p = bsP(m), h = m.hp / m.max; if (p > 1 || h > BSH[p] + .004 || m.cast || m.sig || m.bxg > G.t) return; m.bph = p + 1; const N = !m.cap && BSS[m.id]; if (N) { m.bf = N[p]; m.bi = 1; } m.stun = 0; m.sq = 1; m.brt = 0; if (m.qm) lfQend(m); G.shake = Math.max(G.shake, p ? 30 : 20); snd('mon', .7, p ? .5 : .65); for (let i = 0; i < 2 + p; i++) FX.push({ k: 'ring', X: m.X + m.kx, Y: m.Y - m.h * .5, r: 220 + i * 110, c: '#ff4a3a', l: .4 + i * .12, m: .4 + i * .12 });
  if (p) { m.bxr = 1; G.show = Math.max(G.show || 0, .7); snd('big', .6, .6); buzz(60); G.dk = 1; shine('#ff4a3a', m.X + m.kx, m.Y - m.h * .5, m.h * 1.5, .8); FX.push({ k: 'aura', mo: m, c: '#ff4a3a', l: 99, m: 99, rg: 1 }); if (!m.cap) G.ban = { t: 1.2, n: '화가 났다!' }; }
}
/* 연타 막기: 빛나지 않을 때 누르면 잠깐 잠긴다. 잠긴 동안 또 누르면 다시 잠긴다 */
const bsDuel = () => G.st === 'fight' && MO.some(m => m.hp > 0 && bsOn(m) && !m.ox);
function bsEarly() { if (!bsDuel()) return 0; const n = !(G.lk > G.t); G.lk = G.t + BSLK; snd('no', n ? .3 : .12); if (n && (S.lkN = (S.lkN || 0) + 1) < 6) FX.push({ k: 'txt', t: '빛날 때 한 번!', X: P.X + 40, Y: P.Y - 240, c: '#fff', l: .8, m: .8 }); return 1; }
/* 저절로 싸울 때: 큰 기술 둘에 하나를 끝에 가서 빼앗는다 */
function bsAuto(m) { const g = G.grd; if (!S.auto || !g || !g.bx || g.m !== m || g.on || (m.bc || 0) % 2 === 0 || g.L - g.t > .06) return 0; return bxSteal(1); }
/* ── 새 기술: 발동 ── */
function bsGo(m, s) {
  const [n, k, , c = 1] = s, d = shd(m), hit = () => { if (G.st === 'fight' && m.hp > 0) hitP(0, m, k === 'web' || k === 'gust' ? 1 : 0); }, C_ = m.cast; C_.go = 1; C_.n = c; C_.i = 0; C_.nt = 0; C_.x0 = m.kx; C_.y0 = m.Y; shGo(m); for (const f of FX) if (!f.foe && (f.k === 'moon' || f.k === 'arc') && f.l > .05) f.l = .05;   /* 기사의 칼바람이 보스의 공격과 겹치지 않게 */ snd('swing', .5, .7); brace((BSP[k] ? BSP[k] * c : { web: .9, gust: 1.1, fan: .95, quake: 1.15, sweep: 1.25 }[k]) - .4, HX - 70, cl(m.Y, GY - 90, GY + 110)); C_.bx = HX - 70;
  if (k === 'web') { FX.push({ k: 'fly', foe: 1, i: 9, c: d.c, X0: m.X + m.kx - m.h * .55, Y0: m.Y - m.h * .45, X1: P.X, Y1: P.Y - 92, h: 0, w: 330, l: .44, m: .44 }); C_.end = .9; later(.44, () => { hit(); if (G.st !== 'fight') return; G.wb = 3.2; G.wbA = G.t; shHurt(90); G.shake = Math.max(G.shake, 22); snd('ice', .4, .7); }); }
  else if (k === 'gust') { C_.end = 1.1; snd('swing', .7, .5); for (let i = 0; i < 14; i++) FX.push({ k: 'bsg', foe: 1, i, Y: P.Y - 210 + i * 24, d: i % 5 * .06, l: .8, m: .8 }); for (let i = 0; i < 4; i++) FX.push({ k: 'fly', foe: 1, i: 11, c: d.c, X0: m.X + m.kx - 60, Y0: m.Y - m.h * .6 + i * 40, X1: P.X - 60, Y1: P.Y - 150 + i * 45, h: 20, w: 200, d: i * .08, l: .34, m: .34 }); later(.34, () => { hit(); if (G.st === 'fight') { G.psh = { t: 0, x: P.X }; G.shake = Math.max(G.shake, 26); } }); }
  else if (k === 'fan') { C_.end = .95; for (let i = 0; i < 3; i++) { FX.push({ k: 'fly', foe: 1, i: 10, c: d.c, X0: m.X + m.kx - m.h * .35, Y0: m.Y - m.h * .55, X1: P.X + [30, 0, -20][i], Y1: P.Y - 92 + [-120, 0, 110][i], h: 10, w: 230, d: i * .1, l: .34, m: .34 }); later(.34 + i * .12, () => { hit(); shImp(m.id, P.X, P.Y + [-40, 0, 36][i], 1, { soft: 1, s: .85, n: 3 }); }); } }
  else if (k === 'quake') { C_.end = 1.15; const X0 = m.X + m.kx - m.h * .3; G.shake = Math.max(G.shake, 24); snd('boom', .5, .6); for (let i = 0; i < c; i++) later(.12 + i * .2, () => { if (G.st !== 'fight') return; const X = X0 + (P.X - X0) * (i + 1) / c, Y = m.Y + (P.Y - m.Y) * (i + 1) / c; FX.push({ k: 'imp', foe: 1, i: 5, X, Y: Y + 28, w: 330 + i * 40, c: d.c, l: .5, m: .5 }); FX.push({ k: 'dcl', foe: 1, bk: 1, i: 4, X, Y: Y + 10, w: 360, l: 1.3, m: 1.3 }); G.shake = Math.max(G.shake, 18 + i * 5); snd('boom', .4, .7 + i * .08); hit(); }); }
  else if (k === 'sweep') { C_.end = 1.25; FX.push({ k: 'bsw', foe: 1, mo: m, c: d.c, l: 1.05, m: 1.05 }); snd('big', .5, .8); for (let i = 0; i < c; i++) later(.2 + i * .15, () => { hit(); if (G.st === 'fight' && i % 2 === 0) shBits(10, P.X, P.Y, 4, .9); }); }
}
/* 여러 번 치는 것(덮치기, 낫)은 몸이 직접 움직인다 */
const BSP = { dive: .66, swing: .5 };
function bsCast(m, dt) {
  const c = m.cast, k = c.s[1], T = BSP[k]; c.u = (c.u || 0) + dt;
  if (!T) { m.kx += (Math.min(130, Math.max(15, CX + (W / 2 - 134) / BSL - m.X)) - m.kx) * Math.min(1, dt * 7); m.vx = 0; if (k === 'sweep') m.brr = .2 - .42 * cl(c.u / 1.05); if (c.u >= c.end) { m.brr = 0; m.cast = null; G.grd = null; bsRest(m); } return; }
  const i = Math.min(c.n - 1, c.u / T | 0), u = c.u / T - i, H_ = k === 'dive' ? .62 : .5, near = c.bx + lfNear(m) - m.X, back = Math.max(c.x0, 0) + (k === 'dive' ? 150 : 90), p = cl(u / H_), a = i ? near : c.x0;
  if (k === 'dive') { m.kx = u < .22 ? a + (back - a) * ease(u / .22) : back + (near + (i % 2 ? 26 : 0) - back) * ease(cl((u - .22) / (H_ - .22))); m.bh = u > .22 && u < H_ ? Math.sin(cl((u - .22) / (H_ - .22)) * Math.PI) * (i ? 420 : 340) : 0; m.bsf = u < .22 ? 4 : u < H_ ? 5 : 7; }
  else { m.kx = a + (near - a) * Math.pow(p, 1.5); m.bsf = u < .3 ? 4 : 6; m.bh = 0; } m.vx = 0;
  if (c.i <= i && u >= H_) { c.i = i + 1; if (G.st === 'fight') { hitP(0, m, 0); m.sq = 1; if (k === 'dive') { shImp(m.id, P.X, P.Y, 1, { s: .95 }); FX.push({ k: 'dcl', foe: 1, bk: 1, i: 4, X: m.X + m.kx - 40, Y: m.Y + 10, w: 460, l: 1.3, m: 1.3 }); snd('boom', .55, .75 + i * .1); G.shake = Math.max(G.shake, 30); } else { FX.push({ k: 'imp', foe: 1, i: 2, X: P.X + 20, Y: P.Y - 96, w: c.n > 2 ? 520 : 460, c: '#35e0c0', a: i % 2 ? 2.2 : -.35 + i * .3, l: .3, m: .3 }); shHurt(100); snd('swing', .6, .8 + i * .12); G.shake = Math.max(G.shake, 22); } } }
  if (c.u >= T * c.n + .12) { m.cast = null; G.grd = null; m.bh = 0; m.bsf = 0; bsRest(m); }
}
/* 기사 쪽: 거미줄에 묶임, 날갯짓에 밀림 */
function bsMe(dt) { if (G.wb > 0) G.wb -= dt; const q = G.psh; if (q) { q.t += dt; P.X = Math.max(HX - 150, P.X - 900 * dt * Math.max(0, 1 - q.t / .4)); if (q.t > .5) G.psh = null; } }
const wbK = () => G.wb > 0 ? .6 : 1;
function fxBoss(f, p, q) {
  if (f.k === 'bsg') { const X = P.X + 420 - 900 * ease(p), L = 170 + f.i % 4 * 60; x.globalAlpha = Math.min(1, p * 6, q * 3); x.lineCap = 'round'; for (const [w, c] of [[15, NAVY], [7, '#fff']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(X, f.Y); x.quadraticCurveTo(X + L * .5, f.Y - 22, X + L, f.Y + 6); x.stroke(); } x.globalAlpha = 1; return 1; }
  if (f.k === 'bsw') { const m = f.mo; if (m.hp <= 0) return 1; const X0 = m.X + m.kx - m.h * .62, Y0 = m.Y - m.h * .6, u = cl((p - .12) / .8), Y1 = P.Y - 640 + 830 * u, X1 = P.X - 620, a = Math.min(1, p * 9, q * 8), w = 62 + 10 * Math.sin(G.t * 40); for (const [z, c] of [[1.45, NAVY], [1.1, '#8a2fd8'], [.72, '#e07aff'], [.32, '#fff']]) { const r = w * z * a; x.fillStyle = c; x.beginPath(); x.moveTo(X0, Y0 - r * .3); x.lineTo(X1, Y1 - r); x.lineTo(X1, Y1 + r); x.lineTo(X0, Y0 + r * .3); x.closePath(); x.fill(); } if (Math.random() < .5) shBits(10, P.X + rnd(-40, 40), Y1 + 60, 1, .7); return 1; }
  return 0;
}
/* 거미줄에 묶인 기사 위에 겹치는 줄(world 에서 부름) */
function wbDraw() { if (!(G.wb > 0) || !shOk()) return; const a = Math.min(1, G.wb * 4), u = Math.min(1, (G.t - G.wbA) * 8); x.globalAlpha = .92 * a; shPj(9, P.X + 4, P.Y - 92 + P.jy, 250 * (1.5 - .5 * u), .2 + .04 * Math.sin(G.t * 9)); x.globalAlpha = 1; }
