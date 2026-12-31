'use strict';
/* ── 57판: 보물 판의 「황금 대왕」 ──
   재 보니 보물 판의 마지막은 「20초 동안 두들겨요!」라고 쓰고 1.5초 만에 끝났고, 이름은 그냥 「슬라임」이었고, 보통 보스 공격까지 했다.
   이제 쓰러진 황금 슬라임들의 방울이 모여 왕관 쓴 대왕이 된다. 싸우지 않고 도망만 다닌다. 맞을 때마다 금화가 튀고 몸이 줄고, 빛날 때 빼앗으면 삼킨 금화를 토하고, 끝에 터진다.
   보상은 그대로다: 여기서 새로 튀는 금화는 모두 보이기만 하는 것(nc). 진짜 금화는 전처럼 쓰러질 때 열네 닢. 체력도 그대로(챗GPT: 길게 하려고 체력을 늘리지 말 것). 스위치 KGO = 0 */
let KGO = 1, KGH = 430, KGZ = [.66, .75, .84, .92, 1], KGI = .5;
/* 대왕이 토하거나 터지는 동안 다른 기술 그림(불꽃, 얼음, 흰 별)은 안 그린다: 금화가 주인공 */
const KGK = { coin: 1, kgb: 1, kgs: 1, puff: 1, bit: 1, hit: 1, ring: 1, arc: 1 };
let kgM = null; const kgHide = f => { if (!kgM || KGK[f.k]) return 0; if (!MO.includes(kgM) && G.t - kgM.dt0 > .9) { kgM = null; return 0; } return kgM.hp <= 0 ? kgM.dead > .05 || !MO.includes(kgM) : kgM.kpt > 0; };
function kgMake() {
  const m = mob('slime', 670, GY + 60, { boss: 1, cap: 1, ox: 1 }); m.king = 1; m.gold = 20; m.hp = m.max = m.show = Math.round(m.hp * .3 * hdT()); m.kt = 0; m.kz = .12; m.ks = 5; m.kp = m.kpt = m.khop = 0; m.h = KGH * .5; G.kgV = 0;
  for (let i = 0; i < 16; i++) { const p = SP[i % 6], b = i % 2 ? 1 : -1; FX.push({ k: 'kgb', foe: 1, X0: p[0] + rnd(-90, 90) + 120, Y0: GY + p[1] + rnd(-40, 20), mo: m, r: rnd(15, 34), hh: rnd(90, 260), l: .34 + i * .022, m: .34 + i * .022 }); }
  snd('up', .4, .8); kgM = m; m.dt0 = 0; return m;
}
/* 보이기만 하는 금화 */
let kgCoin = (X, Y, n, vx, vy, r) => { for (let i = 0; i < n; i++) { const l = rnd(.7, 1.15); FX.push({ k: 'coin', nc: 1, foe: 1, X: X + rnd(-24, 24), Y: Y + rnd(-20, 20), vx: rnd(vx[0], vx[1]), vy: rnd(vy[0], vy[1]), r, l, m: l, gy: GY + rnd(20, 190) }); } };
/* 맞을 때마다: 금화가 튀고, 다섯 고비마다 몸이 줄며 화들짝 뒤로 뛴다. 센 공격이면 고비를 건너뛴다 */
function kgHit(m, v) {
  const X = m.X + m.ox + m.kx, Y = m.Y - m.h * .55, s = Math.max(1, Math.ceil(m.hp / m.max * 5)); if (m.hp <= 0) return;
  if (G.t - (m.kc || 0) > .05) { m.kc = G.t; kgCoin(X, Y, Math.min(5, 1 + Math.round(v / m.max * 24)), [-260, 300], [-760, -380]); snd('coin', .14, rnd(1, 1.3)); }
  if (s < m.ks) { kgCoin(X, Y, 7 * (m.ks - s), [-420, 420], [-980, -520]); m.ks = s; if (!m.kpt) { m.kp = 1; m.khop = .42; } m.sq = 1; puff(X, m.Y + 4, 4, 160, .8); }
}
/* 대왕의 시계: 차오르기, 몸집, 도망, 빛나기 */
function kgT(m, dt) {
  m.kt += dt; const in_ = m.kt < KGI, z = KGZ[m.ks - 1]; m.kz += ((in_ ? ease(m.kt / KGI) * 1.08 : z) - m.kz) * (1 - Math.exp(-dt * (in_ ? 40 : 13))); m.h = KGH * cl(m.kz, .3, 1) * .86;
  if (m.kpt > 0 && (m.kpt -= dt) <= 0) { m.kpt = 0; m.kp = m.hp < m.max * .25 ? 1 : 0; } if (m.khop > 0 && (m.khop -= dt) <= 0) { m.khop = 0; if (!m.kpt) m.kp = m.hp < m.max * .25 ? 1 : 0; puff(m.X + m.kx, m.Y + 6, 3, 120, .7); }
  if (m.gold <= .06) return; const R = CX + (W / 2 - 16) / BSL - m.h * .62 - m.X; m.kx += ((m.khop > 0 ? 120 : Math.sin(m.kt * 2.6) * 34) - m.kx) * (1 - Math.exp(-dt * 6)); m.kx = Math.min(m.kx, R);
  if (!in_ && !m.kg1 && G.st === 'fight') { m.kg1 = 1; m.sig = { t: 0, L: 1.15, au: S.auto ? 1 : 0 }; snd('warn', .4, 1.2); }
  const s = m.sig; if (s) { s.t += dt; if (s.au && s.t > s.L - .04) kgSpit(m, 1); else if (s.t >= s.L) m.sig = null; }
}
/* 빼앗기: 삼킨 금화를 토한다. 직접 누르면 훨씬 많이(보이기만), 완벽하면 더 */
function kgSpit(m, au) {
  const s = m.sig; if (!s) return; const pf = !au && s.L - s.t <= PERF; m.sig = null; S[au ? 'stA' : 'stM'] = (S[au ? 'stA' : 'stM'] || 0) + 1; if (!au) { PLR += s.t; PLRN++; } G.steal++; amGain(au); if (pf) { G.perf++; S.pfN = (S.pfN || 0) + 1; }
  const n = au ? 12 : pf ? 44 : 30; m.kp = 2; m.kpt = au ? .4 : .55; m.khop = 0; G.cx = G.t + 1; P.dir = 1; P.act = { k: 'c', tg: m, ph: 'cut', hit: 1 }; P.an = 'slash'; P.f = felOn() ? 15 : 14; P.ft = felOn() ? -SD[14] : 0; if (felOn()) felMoon(0); P.jy = 0; /* 벌린 입이 보이게 한 걸음 떨어져 벤다 */ P.X = Math.max(190, m.X + m.kx - 186 * KGH * m.kz / 351 - 170); P.Y = m.Y + 5;
  say(pf ? '완벽!' : '빼앗았다!', .75, pf ? '#ffe14a' : '#fff', pf ? 1.15 : 1); G.shake = Math.max(G.shake, au ? 12 : pf ? 34 : 24); G.stop = Math.max(G.stop || 0, au ? .04 : .1); snd('big', .5, 1.2); buzz(au ? 10 : 35);
  for (let i = 0; i < 6; i++) later(.03 + i * .06, () => { if (m.hp > 0 || i < 2) kgCoin(m.X + m.kx - m.h * .42, m.Y - m.h * .34, Math.round(n / 6), [-820, -240], [-620, 60], 25); snd('coin', .2, 1 + i * .06); });
  dmg(m, m.max * (au ? .06 : pf ? .3 : .2), 1, 0, 1);
}
/* 터짐: 부풀었다가 금화 분수. 진짜 금화 열네 닢은 원래 자리(dmg)에서 나온다 */
function kgPop(m) {
  const X = m.X + m.kx, Y = m.Y - m.h * .5; m.vx = 0; m.vy = 0; m.kp = 2; m.dt0 = G.t; for (let i = 0; i < 5; i++) later(.1 + i * .07, () => { kgCoin(X, Y, 15, [-620, 620], [-1350, -620], rnd(22, 34)); snd('coin', .24, .95 + i * .08); });
  later(.1, () => { for (let i = 0; i < 12; i++) FX.push({ k: 'kgs', foe: 1, X, Y, ux: Math.cos(i * .524) * rnd(420, 700), uy: Math.sin(i * .524) * rnd(300, 520) - 160, r: rnd(16, 40), l: .42, m: .42 }); });
}
/* 그리기: 세 자세(0 배부름, 1 도망, 2 토함). 찌그러짐과 출렁임은 코드로 */
function drawKg(m) {
  const X = m.X + m.ox + m.kx, dead = m.hp <= 0, u = dead ? m.dead : 0; m.bx = X; m.by = m.Y - m.h - 10; m.bp = 0; m.ff = 0; if (dead && u > .1) return;
  const S_ = KGH * m.kz / 351 * (dead ? 1 + u * 3.2 : 1), hop = m.khop > 0 ? Math.sin((1 - m.khop / .42) * Math.PI) * 90 : 0, br = Math.sin(m.kt * 7) * .025, sq = m.sq * .1 + (m.khop > 0 ? -.05 : 0) + br, A = m.kp === 1 ? 331 : 371;
  shadow(X, m.Y - 1, 176 * S_ * (1 - hop / 260), .3); if (m.sig) footRing(m, X);
  x.save(); x.translate(X, m.Y + 6 - hop); x.scale(S_ * (1 + sq), S_ * (1 - sq)); if (m.kp === 1) x.rotate(.08); const d = () => x.drawImage(IM.x_king, m.kp * 440, 0, 440, 440, -220, -436, 440, 440); d(); if (m.fl > .02 || dead) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = dead ? .5 : .22; d(); } x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
}
/* 금빛 방울: 납작한 노랑과 남색 먹선(번진 빛 없음) */
function kgDrop(X, Y, r) { x.beginPath(); x.ellipse(X, Y, r, r * .92, 0, 0, 7); x.fillStyle = '#ffd91a'; x.fill(); x.lineWidth = Math.min(6, r * .3); x.strokeStyle = NAVY; x.stroke(); x.beginPath(); x.ellipse(X - r * .3, Y - r * .34, r * .24, r * .16, -.6, 0, 7); x.fillStyle = '#fff6b8'; x.fill(); }
function fxKg(f, p, q) {
  if (f.k === 'kgb') { const mx = f.mo.X + f.mo.kx, my = f.mo.Y - 90; const at_ = v => { const k = v * v * v; return [f.X0 + (mx - f.X0) * k, f.Y0 + (my - f.Y0) * k - Math.sin(v * Math.PI) * f.hh * .5]; }, [ax, ay] = at_(p), [bx, by] = at_(Math.max(0, p - .16)); /* 꼬리: 빨려 드는 쪽이 보이게(금화와 헷갈리지 않게) */ x.lineCap = 'round'; for (const [w, c] of [[f.r * 1.5 + 10, NAVY], [f.r * 1.5, '#ffb800']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(bx, by); x.lineTo(ax, ay); x.stroke(); } kgDrop(ax, ay, f.r * 1.15); return 1; }
  if (f.k === 'kgs') { const t = f.m - f.l; kgDrop(f.X + f.ux * t, f.Y + f.uy * t + 900 * t * t, f.r * Math.min(1, q * 3)); return 1; } return 0;
}
