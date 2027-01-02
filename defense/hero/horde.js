'use strict';
/* ── 81판: 졸개 떼와 「혼 뽑기」 ──
   12-30 20:17, 21:33 대표님이 보여 주신 PC 게임의 재미의 뿌리는 규칙 하나였다: 모았다가 한꺼번에 터뜨린다. 우리는 한 화면의 적이 평균 2.5~2.9마리, 한 번에 가장 많이 5마리였다(kit/crowd80.py).
   우리 규칙으로: 졸개가 떼로 몰려와 기사를 에워싼다 → 칼이 스칠 때마다 푸른 혼이 몸 밖으로 빠져나온다(눈에 보이게 쌓임) → 가운데 단추를 누르거나 몬스터를 빼앗는 순간, 화면이 멎고 혼이 한꺼번에 뽑혀 졸개가 날아간다.
   안 눌러도 저절로 뽑히지만(나온 혼만), 직접 누르면 화면의 졸개를 모두 뽑는다.
   졸개는 싸움의 셈에 들어가지 않는다: 아프지 않고, 체력이 없고, 본 싸움의 적 목록(MO)과 난수(Math.random)를 건드리지 않는다. 그래서 이길 확률은 80판과 같다. 끄는 스위치 HDO = 0 */
let HDO = 1, HWV = [], HD = [], HR = null, HT = null, HDB = [], HDS = 7, HDW = 0, HDA = 0, HDC = 0, HDQ = 0;
const hr = (a = 0, b = 1) => { HDS = (HDS * 16807) % 2147483647; return a + HDS / 2147483647 * (b - a); };
const HDP = ['slime', 'gobl', 'bat', 'skel', 'wolf', 'scorp', 'shroom', 'garg', 'bow', 'dino', 'storm', 'knight'];
const hdOn = () => HDO && stg() && HN() && !G.dun && !G.trial && !G.wq && !window.NSV && !G.am0 && !(S.best < 2 && G.wave < 2), hdBoss = () => MO.some(m => m.boss && m.hp > 0);
/* 지금 판에 나오는 몬스터 둘을 졸개로 */
function hdPool() { const R = RG[RI(S.st)], p = [...R.pool[0], ...R.pool[Math.min(2, Math.max(0, G.wave - 1))]].filter((v, i, a) => HDP.includes(v) && IM['m_' + v] && a.indexOf(v) === i); return p.length ? p.slice(0, 3) : ['slime']; }
const hdMax = () => typeof V3 === 'number' && V3 ? Math.max(0, (S.best < 3 ? 5 : hdBoss() ? 4 : 8) - Math.max(0, MO.filter(m => m.hp > 0 && !m.boss).length - 2)) : S.best < 3 ? 10 : hdBoss() ? 11 : Math.min(24, 16 + (S.st / 4 | 0)), hdK = () => HD.filter(h => h.s === 1 && h.k > 0).length;
/* 떼로 들어온다: 다섯에서 여덟씩 한쪽에서 달려 들어와 기사 둘레에 자리를 잡는다 */
function hdSpawn(n) {
  const P_ = hdPool(), v_ = typeof V3 === 'number' && V3, id = P_[v_ ? 0 : hr() * P_.length | 0], sd = v_ ? 1 : hr() < (P.X < CX - 60 ? .85 : .6) ? 1 : -1, hw = W / 2 / BS, y0 = P.Y + hr(-150, 190);
  for (let i = 0; i < n; i++) {
    const a = (sd > 0 ? 0 : Math.PI) + (n > 1 ? (i / (n - 1) - .5) * (v_ ? 1.7 : 2.7) : 0) + hr(-.2, .2), r = hr(205, 330) + (i % 3) * 62, h = Math.max(92, HG[id] * hr(.62, .78));
    HD.push({ id, s: 0, h, X: CX + sd * (hw + 70 + i * 34 + hr(0, 40)), Y: cl(y0 + hr(-120, 120), GY - 265, GY + 330 + CMV() * .9), a, r, t: hr(0, 9), k: 0, f: 0, vx: 0, sd: sd, sp: hr(820, 1080), p: hr(1, 4), j: 0, w: hr(0, 6) });
  }
}
/* 칼이 스침: 혼이 한 뼘씩 빠져나온다 */
function hdHit(h, big, d) { if (h.s !== 1) return; h.k = Math.min(3, h.k + (big ? 2 : 1)); h.f = .1; h.vx += d * (big ? 420 : 200) * (.7 + hr() * .6); h.j = big ? .24 : .14; HDB.push({ X: h.X, Y: h.Y - h.h * .5, l: .16, m: .16, r: h.h * .5, a: hr(0, 3) }); }
function hdCut(X, Y, D, w, hy, big) { let n = 0; for (const h of HD) { if (h.s !== 1) continue; const dx = (h.X - X) * D; if (dx < w && dx > -90 && Math.abs(h.Y - Y) < hy) { hdHit(h, big, D); n++; } } return n; }
/* 혼 뽑기. v 0 저절로(나온 혼만), 1 직접, 2 한꺼번에 */
function hdRip(v, x0) {
  if (HR || !hdOn()) return 0; const hw = W / 2 / BS + 40; let L = HD.filter(h => h.s === 1 && Math.abs(h.X - CX) < hw && (v || h.k > 0)); if (!v && L.length > 9) L = L.sort((a, b) => b.k - a.k).slice(0, 9); /* 저절로는 아홉까지: 3-1 판에서 저절로 13.7, 직접 14.5마리로 누를 까닭이 없었다 */ if (L.length < (v ? 1 : 2)) return 0;
  HR = { t: 0, T: v ? .3 : .17, L, v, n: L.length + (x0 || 0) }; L.forEach((h, i) => { h.s = 2; h.dl = hr(0, .07); }); HDA = 0; HDC = 0; G.stop = Math.max(G.stop, .05); snd('steal', v ? .55 : .3, .7); return L.length;
}
/* 터지는 순간 */
function hdPop() {
  const { L, v, n } = HR, big = n >= 8 || v === 2; for (const h of L) { const dx = h.X - P.X, dy = h.Y - P.Y, q = Math.hypot(dx, dy) || 1; h.s = 3; h.k = 0; h.vx = dx / q * hr(620, 1250) + hr(-120, 120); h.vy = -hr(620, 1150); h.gz = h.Y; h.vr = hr(-14, 14); h.ro = 0; h.oy = 0; h.t3 = 0; h.sx = h.X; h.sy = h.Y - h.h * .55; }
  G.shake = Math.max(G.shake, Math.min(46, 14 + n * 1.6)); G.zoom = Math.max(G.zoom, big ? 1 : .5); G.kx = Math.max(G.kx, big ? 34 : 16); G.stop = Math.max(G.stop, big ? .09 : .045); G.tint = ['190,230,255', big ? .34 : .2];
  FX.push({ k: 'ring', X: P.X, Y: P.Y - 40, r: big ? 620 : 360, c: '#7fdcff', l: .5, m: .5 }); if (big) FX.push({ k: 'ring', X: P.X, Y: P.Y - 40, r: 880, c: '#fff', l: .62, m: .62, d: .06 });
  snd('boom', Math.min(.75, .25 + n * .035), big ? .8 : 1.1); snd('hit', .6, .8); if (big) snd('big', .45, 1.1); buzz(v ? Math.min(70, 20 + n * 4) : 12); HDQ += n;
  const bst = v && n > (S.hbm || 0) ? S.hbm || 0 : -1; if (bst >= 0) S.hbm = n; if (n >= 4) HT = { best: bst >= 8, t: 0, n, v, w: n >= 20 ? '몽땅 내 거!' : n >= 14 ? '싹쓸이!' : n >= 8 ? '한꺼번에!' : '' }; HR.done = 1;
  /* 혼의 돌진: 열넷 넘게 직접 뽑으면 뽑은 떼가 푸른 모습으로 내 편이 되어 화면을 가로질러 달린다(보이는 것만. 길에 있던 새 졸개도 함께 날아간다) */
  if (v && n >= 14) { const w = W / 2 / BS; HWV = L.slice(0, 9).map((h, i) => ({ id: h.id, h: h.h * 1.35, X: CX - w - 60 - (i % 3) * 120 - hr(0, 60), Y: P.Y - 190 + (i / 8) * 430, t: hr(0, 3), d: .3 })); }
}
function hdUp(dt) {
  if (HT && (HT.t += dt) > 1) HT = null; HDB = HDB.filter(b => (b.l -= dt) > 0);
  if (HR) { HR.t += dt; if (HR.t < HR.T) { G.stop = Math.max(G.stop, .04); return; } if (!HR.done) hdPop(); if (HR.t > HR.T + .5) HR = null; }
  if (HWV.length) { const w = W / 2 / BS; for (const o of HWV) { if ((o.d -= dt) > 0) continue; o.t += dt; o.X += 1750 * dt; for (const h of HD) if (h.s < 2 && h.k !== 9 && Math.abs(h.X - o.X) < 90 && Math.abs(h.Y - o.Y) < 90) { h.s = 3; h.k = 0; h.vx = hr(700, 1200); h.vy = -hr(500, 900); h.vr = hr(-12, 12); h.ro = 0; h.oy = 0; h.t3 = 0; h.sx = h.X; h.sy = h.Y; } } HWV = HWV.filter(o => o.X < CX + w + 160); }
  for (const h of HD) if (h.s === 3) { h.t3 += dt; h.X += h.vx * dt; h.oy += h.vy * dt; h.vy += 2300 * dt; h.ro += h.vr * dt; if (h.oy > 0) { if (h.b) h.x = 1; else { h.b = 1; h.oy = 0; h.vy = -260; h.vx *= .4; } } }
  HD = HD.filter(h => !h.x); if (!hdOn() || G.st === 'home' || G.st === 'lose' || G.st === 'win') { if (HD.length && G.st !== 'fight') HD = HD.filter(h => h.s === 3); return; }
  if (G.st !== 'fight') { if (G.st === 'clear' && !HR) { const L = HD.filter(h => h.s < 2); if (L.length) { L.forEach(h => { h.s = 1; h.k = Math.max(h.k, 1); }); hdRip(1); } } if (G.st === 'run') { for (const h of HD) if (h.s < 2) h.X -= 700 * dt; return; } if (G.st !== 'come') return; }
  if (G.stop > 0) return; if (G.slow > 0) dt *= .5;
  /* 몰려오는 박자 */
  const N = HD.filter(h => h.s < 2).length, mx = hdMax(); if ((HDW -= dt) <= 0 && N < mx - 2 && !HR) { hdSpawn(Math.min(mx - N, 5 + (hr() * 4 | 0))); HDW = N < 6 ? .35 : 1.1; }
  for (const h of HD) {
    if (h.s > 1) continue; h.t += dt; h.f = Math.max(0, h.f - dt); h.j = Math.max(0, h.j - dt); const hw = W / 2 / BS - 74, gx = cl(P.X * .62 + CX * .38 + 20 + Math.cos(h.a) * h.r * 1.2, CX - hw, CX + hw), gy = cl(P.Y + 40 + Math.sin(h.a) * h.r * .8, GY - 268, GY + 335 + CMV() * .9), dx = gx - h.X, dy = gy - h.Y, D = Math.hypot(dx, dy); h.X += h.vx * dt; h.vx *= Math.pow(.004, dt);
    if (h.j > 0) continue; const v = (h.s ? 210 : h.sp) * dt; h.mv = D > 26; if (D > 14) { h.X += dx / D * Math.min(v, D); h.Y += dy / D * Math.min(v, D) * .8; } if (!h.s && Math.abs(h.X - CX) < W / 2 / BS - 10) h.s = 1;
    if ((h.p -= dt) < 0) { h.p = hr(1.6, 4.2); h.pk = .5; } if (h.pk > 0) h.pk -= dt;
  }
  /* 서로 겹치지 않게 조금씩 민다 */
  for (let i = 0; i < HD.length; i++) { const a = HD[i]; if (a.s > 1) continue; for (let j = i + 1; j < HD.length; j++) { const b = HD[j]; if (b.s > 1) continue; const dx = b.X - a.X, dy = (b.Y - a.Y) * 1.7, d = Math.hypot(dx, dy), R = (a.h + b.h) * (typeof V3 === 'number' && V3 ? .78 : .5); if (d < R && d > .1) { const q = (R - d) / d * .34; a.X -= dx * q; b.X += dx * q; a.Y -= dy * q * .5; b.Y += dy * q * .5; } } }
  if (typeof V3 === 'number' && V3) { const w = W / 2 / BS - 66; for (const q of HD) if (q.s === 1) q.X = Math.min(q.X, CX + w); }
  /* 안 누르는 손님: 혼이 여섯 넘게 나와 2.6초가 지나면 저절로 */
  const k = hdK(); if (k >= 6) HDA += dt; if (S.auto && HDA > 2.6 && !(G.show > 0) && !sigs().length) hdRip(0);
}
/* 그리기 */
const HDI = {}, hdWh = id => HDI[id] || (HDI[id] = mk(IM['m_' + id].width, IM['m_' + id].height, g => { g.drawImage(IM['m_' + id], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 9999, 9999); }));
/* 적은 붉은 테, 내 편은 푸른 빛: 처음 본 눈이 누가 적인지 헷갈렸다(81판) */
const HDE = {}, hdRd = id => { if (HDE[id]) return HDE[id]; const m = IM['m_' + id], w = m.width, h = m.height, r = mk(w, h, g => { g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#e0123c'; g.fillRect(0, 0, w, h); }), q = Math.max(2, MB[id][4] / 30); return HDE[id] = mk(w, h, g => { for (let i = 0; i < 8; i++) g.drawImage(r, Math.cos(i * .785) * q, Math.sin(i * .785) * q); g.drawImage(m, 0, 0); }); };
function hdSpr(im, id, f, X, Y, h, fl, ro, a, sx = 1, sy = 1) { const [fw, fh, ax, ay, bh] = MB[id], z = h / bh; x.save(); x.globalAlpha = a; x.translate(X, Y); if (fl) x.scale(-1, 1); if (ro) { x.translate(0, -h * .5); x.rotate(ro); x.translate(0, h * .5); } x.scale(sx, sy); x.drawImage(im, ...MSX(id, f), fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.restore(); x.globalAlpha = 1; }
const hdF = h => { const n4 = MB[h.id][5]; if (h.s === 2 || h.j > 0) return n4 ? 10 : 11; if (h.pk > 0) { const p = 1 - h.pk / .5; return n4 ? [5, 6, 7, 9][Math.min(3, p * 4 | 0)] : 10 + Math.min(13, p * 14 | 0); } return n4 ? (h.mv ? [2, 0, 3, 0][(h.t * 9 | 0) % 4] : [0, 1][(h.t * 3 | 0) % 2]) : (h.t * (h.mv ? 16 : 9) | 0) % 10; };
function hdDraw(h) {
  if (!IM['m_' + h.id]) return; const im = IM['m_' + h.id], fl = h.X < P.X, fy = h.id === 'bat' || h.id === 'storm' ? 30 : 0, hop = h.mv && !h.j ? Math.abs(Math.sin(h.t * 11)) * 12 : 0, f = hdF(h);
  if (h.s === 3) { const a = cl(1.5 - h.t3 * 1.5); hdSpr(h.t3 < .04 ? hdWh(h.id) : im, h.id, f, h.X, h.Y + h.oy, h.h, fl, h.ro, a); return; }
  x.globalAlpha = .5; x.fillStyle = '#8a0f2e'; x.beginPath(); x.ellipse(h.X, h.Y, h.h * .34, h.h * .13, 0, 0, 7); x.fill(); x.globalAlpha = 1; const sq = h.f > 0 ? h.f * 2.2 : 0;
  if (h.s === 2) { const q = cl(HR ? HR.t / HR.T : 1), s = 1 + .16 * q; const X2 = h.X + Math.sin((HR ? HR.t : 0) * 130 + h.w) * 5 * q, qt = hdQt(); if (qt < 1) hdSpr(im, h.id, f, X2, h.Y - fy, h.h, fl, 0, 1, 1 / s, s); hdSpr(hdWh(h.id), h.id, f, X2, h.Y - fy, h.h, fl, 0, qt, 1 / s, s); return; }
  hdSpr(im, h.id, f, h.X, h.Y - fy - hop, h.h, fl, 0, 1, 1 + sq * .5, 1 - sq); if (h.f > 0) { x.globalCompositeOperation = 'lighter'; hdSpr(im, h.id, f, h.X, h.Y - fy - hop, h.h, fl, 0, .8); x.globalCompositeOperation = 'source-over'; }
}
/* 99판: 저절로 빼앗는 동안 졸개의 하얀 번쩍임이 빼앗기는 몬스터보다 먼저 눈에 들었다(처음 본 눈 2번 사진). 그때만 옅게, 직접 뽑을 때는 그대로 */
const hdQt = () => HR && !HR.v && typeof tkNow === 'function' && tkNow() ? .4 : 1;
function hdWave() { for (const o of HWV) { if (o.d > 0 || !IM['m_' + o.id]) continue; const b = blI(o.id), n4 = MB[o.id][5], f = n4 ? [2, 0, 3, 0][(o.t * 14 | 0) % 4] : (o.t * 22 | 0) % 10, hop = Math.abs(Math.sin(o.t * 15)) * 26, nr = Math.abs(o.X - P.X) < 210 && Math.abs(o.Y - P.Y + 40) < 190 ? .3 : 1; /* 기사 앞을 지날 때는 옅게 */ x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 * nr; x.drawImage(glow('#59d0ff'), o.X - o.h * 1.5, o.Y - o.h * 1.1, o.h * 2.2, o.h * 1.5); x.globalCompositeOperation = 'source-over'; for (const [q, a] of [[90, .18], [45, .34], [0, .9]]) hdSpr(b, o.id, f, o.X - q, o.Y - hop, o.h, 1, .12, a * nr); } }
/* 나온 혼: 몸 위로 푸른 제 모습이 한 뼘씩. 모든 몸보다 위에 그린다 */
function hdSoul(h) { if (h.s !== 1 || !h.k) return; const b = blI(h.id), up = h.h * (.2 + .22 * h.k) + Math.sin(G.t * 5 + h.w) * 5, fy = h.id === 'bat' || h.id === 'storm' ? 30 : 0; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(glow('#59d0ff'), h.X - h.h * .55, h.Y - fy - up - h.h, h.h * 1.1, h.h * 1.2); x.globalCompositeOperation = 'source-over'; hdSpr(b, h.id, hdF(h), h.X + Math.sin(G.t * 4 + h.w) * 4, h.Y - fy - up, h.h * (.82 + .05 * h.k), h.X < P.X, 0, .5 + .13 * h.k); }
function hdTop() {
  for (const b of HDB) { const q = b.l / b.m; x.save(); x.translate(b.X, b.Y); x.rotate(b.a); x.globalCompositeOperation = 'lighter'; x.globalAlpha = q; x.fillStyle = '#d9f4ff'; const w = b.r * (2.1 - q), t = 9 * q; x.beginPath(); x.moveTo(-w, 0); x.lineTo(0, -t); x.lineTo(w, 0); x.lineTo(0, t); x.fill(); x.restore(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  HD.forEach(hdSoul); hdWave(); if (!HR) return; const q = cl(HR.t / HR.T), gx = P.X + 30, gy = P.Y - 130;
  if (!HR.done) { /* 멎은 순간: 어둠이 깔리고 혼이 기사의 손으로 당겨진다 */
    x.fillStyle = `rgba(8,12,52,${(HR.v === 1 ? .42 : .14) * Math.min(1, q * 3)})`; camCov(); const D = [...HR.L].sort((a, b) => a.Y - b.Y); D.forEach(hdDraw);
    x.globalCompositeOperation = 'lighter'; for (const h of HR.L) { const u = ease(cl((q - .12) / .88)), X0 = h.X, Y0 = h.Y - h.h * .55, X1 = X0 + (gx - X0) * u, Y1 = Y0 + (gy - Y0) * u, mx_ = (X0 + X1) / 2, my_ = (Y0 + Y1) / 2 - 60 * u; for (const [w, c, a] of [[26, '#2f9cff', .5], [13, '#8fe6ff', .9], [5, '#fff', 1]]) { x.globalAlpha = a * hdQt(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(X0, Y0); x.quadraticCurveTo(mx_, my_, X1, Y1); x.stroke(); } x.globalAlpha = 1; x.drawImage(glow('#8fe6ff'), X1 - 60, Y1 - 60, 120, 120); }
    const R = 150 + 190 * q; x.drawImage(glow('#59d0ff'), gx - R, gy - R, R * 2, R * 2); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; drawP();
  } else { const u = cl((HR.t - HR.T) / .42); x.globalCompositeOperation = 'lighter'; for (const h of HR.L) { const v = ease(cl(u * 1.25 - h.dl)), X = h.sx + (gx - h.sx) * v, Y = h.sy + (gy - h.sy) * v - Math.sin(v * Math.PI) * 120, r = 54 * (1 - v * .6); if (v >= 1) continue; x.globalAlpha = .8 * (1 - v * v * .8); x.drawImage(glow('#59d0ff'), X - r * 1.5, Y - r * 1.5, r * 3, r * 3); x.drawImage(glow('#fff'), X - r * .3, Y - r * .3, r * .6, r * .6); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
}
/* 글씨: 화면에 붙여 크게. 한 번에 하나만 */
function hdSay() {
  if (UI.s || UI.p || G.st === 'home') return; x.setTransform(K, 0, 0, K, 0, 0);
  if (HT) { const t = HT.t, z = (1 + 1.1 * Math.max(0, 1 - t * 9)) * (1 - .06 * cl((t - 1) * 4)), a = Math.min(1, t * 14, (1 - t) * 5), bz = G.nm && G.nm.t > 0 || G.msg || G.ban && !G.cut || G.got && G.got.t > 0 || G.swu || G.nmP || G.bossIn || SAY && G.srv > 0 && H < 1560; if (bz) HT.lo = 1; const Y = H * (HT.lo ? .35 : .255); /* 다른 글이 떠 있으면 그 아래로. 새 적 카드는 이 글씨가 떠 있는 동안 접혀서 기다린다(steal.js newHud) */ x.globalAlpha = a; x.save(); x.translate(W / 2, Y); x.rotate(-.07); { const q = HT.lo ? .74 : .92; x.scale(z * q, z * q); } const c = HT.n >= 20 ? '#ffb02e' : HT.n >= 14 ? '#ffd93b' : '#8fe6ff'; if (HT.w) tx(HT.w, 0, -34, 96 + Math.min(22, HT.n), c, '#0a1a52'); if (HT.best) tx('내 최고 기록!', 0, 128, 50, '#fff', '#0a1a52'); tx(HT.n + '마리', HT.w ? 150 : 0, HT.w ? 58 : 0, HT.w ? 74 : 66, '#fff', HT.n >= 14 ? '#a01c1c' : '#0a1a52'); x.restore(); x.globalAlpha = 1; return; }
  if (!hdOn() || G.st !== 'fight' || HR || amRdy() || sigs().length || G.show > 0) return; const k = hdK(), X = W / 2, Y = hdBY() - 128;
  /* 처음 세 번만 알려 준다 */ if (!(typeof V3 === 'number' && V3) && k >= 5 && (S.hdm || 0) < 3 && S.tut > 1 && !G.nc && !G.ban && !G.msg) { sl('pill', W / 2 - 330, H * .215 - 46, 660, 92); tb('누르면 혼을 한꺼번에 뽑아요!', W / 2, H * .215, 42, '#ffe14a', 'center', 610); x.save(); x.translate(X, Y - 74 - Math.abs(Math.sin(G.t * 6)) * 22); x.rotate(Math.PI / 2); ic('arr', 0, 0, 96); x.restore(); }
}
/* 가운데 단추에 「지금 누르면 몇 마리」를 보인다: 누를 까닭이 단추에서 읽혀야 한다(처음에는 단추 위에 「혼 8」만 떠서 무엇을 얻는지 몰랐다) */
function hdBtn(X, Y, r) {
  if (!hdOn() || G.st !== 'fight' || HR || G.show > 0) { HDC = 0; return 0; } const n = hdN(); if (n < 4) return 0; if (n > HDC) { HDC = n; UI.hk = UI.t; }
  const p = Math.max(0, 1 - (UI.t - (UI.hk || 0)) * 7), g = n >= 14; x.globalCompositeOperation = 'lighter'; x.globalAlpha = (g ? .75 : .4) + .2 * Math.sin(G.t * 9); x.drawImage(glow(g ? YE : '#59d0ff'), X - r * 2, Y - r * 2, r * 4, r * 4); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  x.save(); x.translate(X, Y + r * .56); x.scale(1 + .3 * p, 1 + .3 * p); tx(n + '마리', 0, 0, 48, g ? '#ffd93b' : '#fff', '#0a1a52'); x.restore(); return 1;
}
/* 빼앗기와 한꺼번에 단추에도: 같이 뽑힐 졸개 수를 어깨에 */
const hdN = () => HD.filter(h => h.s === 1 && Math.abs(h.X - CX) < W / 2 / BS + 40).length;
function hdBdg(X, Y, r) { if (!hdOn() || G.st !== 'fight' || HR) return; const n = hdN(); if (n > 3 && !(S.am && S.am.c < 3 && amRdy())) tx(n + '마리', X, Y - r * .86, 44, n >= 14 ? '#ffd93b' : '#fff', '#0a1a52'); }
let HDY = 0; const hdBY = () => HDY || H * .66;
/* 이어 붙이기 */
{
  const u0 = update; update = function (dt) { u0(dt); if (!G.pause) hdUp(dt); };
  const w0 = wave; wave = function () { w0(); if (hdOn()) { HDW = .5; const n = hdMax() - HD.filter(h => h.s < 2).length; if (n > 3) { hdSpawn(Math.ceil(n * .6)); hdSpawn(n >> 2); } } };
  const s0 = strike; strike = function () { const b = (P.cb + 1) % 3 === 0; s0(); if (hdOn()) hdCut(P.X, P.Y, P.dir || 1, b ? 430 : 310, b ? 230 : 150, b); };
  const m0 = swWind; swWind = function (K_, X, Y, D, L) { m0(K_, X, Y, D, L); if (hdOn()) hdCut(X, Y, D, 900, 210, 0); };
  const c0 = counter; counter = function (i, m, au) { const on = !!(m && m.sig); c0(i, m, au); if (on && hdOn()) hdRip(au ? 0 : 1, 1); };
  const a0 = amGo; amGo = function (au) { const n = amN(), r = a0(au); if (r && hdOn()) hdRip(2, Math.min(n, 4)); return r; };
  const k0 = cast; cast = function (i, k, v) { const r = k0(i, k, v); if (hdOn()) for (const h of HD) if (h.s === 1 && hr() < .5) hdHit(h, 0, h.X < P.X ? -1 : 1); return r; };
  const n0 = stealNow; stealNow = function () { if (hdOn() && G.st === 'fight' && !sigs().length && !amRdy() && !(G.grd && !G.grd.on) && !bsDuel() && HD.filter(h => h.s === 1).length > 2 && !HR) { G.sb = 1; if (hdRip(1)) { S.hdm = Math.min(9, (S.hdm || 0) + 1); return; } } return n0(); };
  const st0 = start; start = function (s) { HD = []; HWV = []; HR = null; HT = null; HDW = .4; HDA = 0; HDS = 7 + (s || S.st) * 131; return st0(s); };
}
