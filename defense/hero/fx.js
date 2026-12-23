'use strict';
const bossPic = id => J.boss[id] ? [IM.boss, ...J.boss[id]] : [IM['m_' + id], 0, 384 * (id === 'drag' ? 1 : 1), 552, 384];
/* 모든 효과의 공통 규칙: 흰 심지 → 밝은 색 → 진한 색 → 남색 테. 큰 것은 불기둥과 완벽 맞받기 때만 */
const FN = ['ice', 'bolt', 'fire'], FC = ['#6fdcff', '#ffe14a', '#ff8a2c'], FD = ['#1f8fe8', '#f0a000', '#e0321c'];
let GLOW = {}; const glow = c => GLOW[c] || (GLOW[c] = mk(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.22, c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
/* 칼바람 넷(하양 · 파랑 · 빨강 · 노랑): 네 겹 초승달 */
const slashArt = () => mk(1024, 256, g => { [['#b9cdf5', '#eef4ff'], ['#1f8fe8', '#7fdcff'], ['#e0321c', '#ff9a3c'], ['#f0a000', '#ffe14a']].forEach(([d, l], i) => { for (const [col, out, sh, pad] of [[d, 0, 36, 0], [l, -5, 26, 0], ['#fff', -11, 13, 0]]) { const c = mk(256, 256, q => { q.fillStyle = col; q.beginPath(); q.arc(132, 128, 112 + out, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(132 + sh, 128, 112 + out - pad * .6 + sh * .12, 0, 7); q.fill(); }); g.save(); g.beginPath(); g.rect(i * 256, 0, 256, 256); g.clip(); g.shadowColor = d; g.shadowBlur = 16; g.globalAlpha = col === d ? .75 : 1; g.drawImage(c, i * 256, 0); g.restore(); } }); });
const cel = (n, X, Y, w, o = {}) => FX.push(Object.assign({ k: 'cel', n, X, Y, w, l: .6, m: o.l || .6, d: 0, s: 1 }, o));
const bits = (i, X, Y, n, v = 1, s = 1) => { const n0 = FN[i]; for (let q = 0; q < n; q++) { const l = rnd(.5, .95); FX.push({ k: 'bitp', n: n0, q: Math.random() * J.bits[n0].length | 0, X: X + rnd(-40, 40), Y: Y + rnd(-40, 20), vx: rnd(-520, 620) * v, vy: rnd(-980, -240) * v, a: rnd(0, 6), va: rnd(-11, 11), s: rnd(.22, .62) * s, l, m: l, g: i === 2 ? 700 : 2000 }); } };
const shine = (c, X, Y, r, l = .4, d = 0) => FX.push({ k: 'glow', c, X, Y, r, l, m: l, d }), rayb = (c, X, Y, r, l = .5, d = 0) => FX.push({ k: 'rays', c, X, Y, r, l, m: l, d, a: rnd(0, 6), bk: 1 });
const boomAt = (X, Y, r, c = YE, l = .22) => { FX.push({ k: 'hit', X, Y, r, a: rnd(-.5, .5), l, m: l }); shine(c, X, Y, r * 1.5, l * 1.3); };
/* 솟는 시간: 가장 큰 순간을 길게 보여 준다 */
const FT = [.07, .15, .27, .66, .85, 1];
const FB_ = { fire: .885, ice: .93, bolt: .9 };
function fxCel(f, p, q) {
  const im = IM['fx_' + f.n], [cw, ch] = J['fx_' + f.n], i = FT.findIndex(v => p < v), e = i < 0 ? 5 : i, t0 = e ? FT[e - 1] : 0, u = (p - t0) / (FT[e] - t0), s = f.s * (e < 3 ? 1 + .12 * (1 - u) : 1 + .03 * Math.sin(p * 46)), w = f.w * 1.18 * s, h = w * ch / cw * (f.hk || 1), c = FC[FN.indexOf(f.n)], gy = f.Y - h * FB_[f.n], fr = (k, a) => { if (a <= .02) return; x.globalAlpha = a; x.drawImage(im, k % 3 * cw + 1, (k / 3 | 0) * ch + 1, cw - 2, ch - 2, f.X - w / 2, gy, w, h); };
  /* 바닥에 비치는 빛 */
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 * Math.min(1, q * 2.5) * Math.min(1, p * 8); x.drawImage(glow(c), f.X - w * .62, f.Y - w * .15, w * 1.24, w * .3); x.globalAlpha *= f.n === 'ice' ? .22 : .38; x.drawImage(glow(c), f.X - w * .6, f.Y - h * .62 - w * .5, w * 1.2, w * 1.2); x.globalCompositeOperation = 'source-over';
  const v = Math.min(1, q * 5), n = e < 5 ? Math.max(0, (u - .45) / .55) : 0; fr(e, v * (e === 3 || e === 4 ? 1 - n * .6 : 1 - n * .35) * (e === 5 ? 1 - u * .7 : 1)); fr(Math.min(5, e + 1), e < 5 ? v * n : 0); if (f.n !== 'ice') { x.globalCompositeOperation = 'lighter'; fr(e, v * .3); x.globalCompositeOperation = 'source-over'; }
}
function fxNew(f, p, q) {
  if (f.k === 'cel') fxCel(f, p, q);
  else if (f.k === 'bitp') { const i = FN.indexOf(f.n), a = Math.atan2(f.vy, f.vx), r = 13 + f.s * 30; x.save(); x.translate(f.X, f.Y); x.rotate(a); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, q * 2); x.drawImage(glow(FC[i]), -r * 1.7, -r * .5, r * 3.4, r); x.drawImage(glow('#fff'), -r * .5, -r * .22, r, r * .44); x.restore(); x.globalCompositeOperation = 'source-over'; }
  else if (f.k === 'glow') { const r = f.r * (.7 + .5 * p); x.globalCompositeOperation = 'lighter'; x.globalAlpha = q; x.drawImage(glow(f.c), f.X - r, f.Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; }
  else if (f.k === 'rays') { const r = f.r * ease(p * 3), n = 14; x.save(); x.translate(f.X, f.Y); x.rotate(f.a + p * .5); for (const [c, k, w] of [[f.c, 1, .13], ['#fff', .72, .06]]) { x.fillStyle = c; x.globalAlpha = q * .85; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n, R = r * k * (i % 2 ? .72 : 1); x.beginPath(); x.moveTo(Math.cos(a) * R, Math.sin(a) * R); x.lineTo(Math.cos(a + w) * r * .12, Math.sin(a + w) * r * .12); x.lineTo(Math.cos(a - w) * r * .12, Math.sin(a - w) * r * .12); x.fill(); } } x.restore(); }
  else if (f.k === 'moon') { const w = f.w * (.8 + p * .3); x.save(); x.translate(f.X, f.Y); x.rotate(f.a); x.scale(-1, 1); x.globalCompositeOperation = 'lighter'; x.globalAlpha = q * .5 * (f.al || 1); x.drawImage(glow(['#cfe0ff', FC[0], FC[2], FC[1]][f.i]), -w * .55, -w * .55, w * 1.1, w * 1.1); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, q * 2.4) * (f.al || 1); x.drawImage(IM.x_moon, f.i * 256, 0, 256, 256, -w * .5 * (.75 + .25 * ease(p * 4)), -w / 2, w, w); x.restore(); }
  else return false; x.globalAlpha = 1; return true;
}
/* 화면을 가르는 얼굴 띠 */
function cutIn(i, t) { G.cut = { i, t: 0, n: t }; }
function drawCut(dt) {
  const c = G.cut; if (!c) return; c.t += dt; const L = .78, t = c.t; if (t > L) { G.cut = null; return; } const a = ease(t / .1) * ease((L - t) / .13), Y = H * .335, h = 330 * a, k = -.09, [sx, sy, sw, sh] = J.cut[c.i], slide = (1 - ease(t / .16)) * -520 + t * 46 + ease((t - L + .14) / .14) * 700; x.save(); x.translate(W / 2, Y); x.transform(1, k, 0, 1, 0, 0);
  x.fillStyle = NAVY; x.fillRect(-W, -h / 2 - 15, W * 2, h + 30); x.fillStyle = '#fff'; x.fillRect(-W, -h / 2 - 7, W * 2, h + 14); x.beginPath(); x.rect(-W, -h / 2, W * 2, h); x.clip(); x.fillStyle = FD[c.i]; x.fillRect(-W, -h / 2, W * 2, h); x.fillStyle = FC[c.i];
  for (let q = 0; q < 15; q++) { const y = -165 + q * 23 + (q * 37 % 13), X = W * 1.2 - ((t * 3400 + q * 379) % (W * 2.6)), w = 260 + q * 71 % 340, z = 5 + q % 4 * 4; x.globalAlpha = q % 3 ? .75 : 1; x.fillStyle = q % 4 ? FC[c.i] : '#fff'; x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y - z / 2); x.lineTo(X + w * 1.15, y); x.lineTo(X + w, y + z / 2); x.fill(); } x.globalAlpha = 1;
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7; x.drawImage(glow(FC[c.i]), -W * .62 + slide, -330, 660, 660); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; const z = [1.08, 1.12, 1.02][c.i]; x.drawImage(IM.cut, sx, sy, sw, sh, -W * .56 + slide, [-250, -230, -200][c.i], sw * z, sh * z); x.restore();
  x.save(); x.translate(W * .7 + (1 - ease((t - .06) / .16)) * 420, Y + 74); x.transform(1, k, -.12, 1, 0, 0); x.globalAlpha = a; tb(c.n, 0, 0, 92, '#fff', 'center', 440); x.restore(); x.globalAlpha = 1;
}
/* 보스 등장: 붉은 띠와 큰 얼굴 */
function drawBossIn(dt) {
  const c = G.bossIn; if (!c || G.pause) return; c.t += dt; const L = 1.35, t = c.t; if (t > L) { G.bossIn = null; return; } const a = ease(t / .12) * ease((L - t) / .16), Y = H * .36, h = 400 * a, k = .08, [bi, sx, sy, sw, sh] = bossPic(c.id), sl_ = (1 - ease(t / .2)) * 620 - t * 40; x.save(); x.translate(W / 2, Y); x.transform(1, k, 0, 1, 0, 0); x.fillStyle = NAVY; x.fillRect(-W, -h / 2 - 16, W * 2, h + 32); x.fillStyle = '#fff'; x.fillRect(-W, -h / 2 - 7, W * 2, h + 14); x.beginPath(); x.rect(-W, -h / 2, W * 2, h); x.clip(); x.fillStyle = '#a80f2e'; x.fillRect(-W, -h / 2, W * 2, h);
  for (let i = 0; i < 13; i++) { const y = -200 + i * 32, X = -W * 1.6 + ((t * 2600 + i * 431) % (W * 3)), w = 300 + i * 83 % 320, z = 6 + i % 3 * 6; x.fillStyle = i % 4 ? '#e8304a' : '#ff8a7a'; x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y - z / 2); x.lineTo(X + w * 1.15, y); x.lineTo(X + w, y + z / 2); x.fill(); } const z = 1 + .06 * Math.sin(t * 9); x.drawImage(bi, sx, sy, sw, sh, 180 - sw * z / 2 + sl_, -sh * z / 2 + 14, sw * z, sh * z); x.restore();
  x.save(); x.translate(W * .27 - (1 - ease((t - .08) / .2)) * 460, Y + 40); x.transform(1, k, -.1, 1, 0, 0); x.globalAlpha = a; tb('보스 등장', 0, -62, 46, YE); tb(c.n, 0, 14, 88, '#fff', 'center', 400); x.restore(); x.globalAlpha = 1;
}
