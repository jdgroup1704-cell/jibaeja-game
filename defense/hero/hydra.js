'use strict';
/* ── 65판: 두 번째 거인 「세쌍머리」 ── 빼앗은 머리가 돌아서서 남은 머리를 물어뜯는다 ──
   잰 까닭(로봇 45분): 34분(5-8)부터 45분까지 새 친구, 새 기술, 새 장비 등급이 하나도 없었고 거인은 5분에 한 번 나온 뒤 끝이었다. 5-9 보스에서 5분 막힘.
   챗GPT와 정함: 우르그는 힘을 빼앗아 내가 커지는 놀이, 세쌍머리는 힘을 빼앗아 적끼리 싸우게 하는 놀이. 빼앗은 머리는 눈빛이 아니라 목의 굵은 파란 고리와 돌아선 방향으로 보인다.
   싸움의 틀(GT, 흔들림, 연기, 고리)은 giant.js 의 것을 같이 쓴다. 누구나 같은 힘으로 겨룬다 */
const HYN = '세쌍머리', HYB = 48, HYE = [
  { n: '불', c: '#ff6a2a', w: '불길 뿜기', say: '불 머리를 빼앗았다!', b: ['#ff5a1a', '#ffb21a', '#fff3a0'] },
  { n: '얼음', c: '#4fd4ff', w: '눈보라 뿜기', say: '얼음 머리를 빼앗았다!', b: ['#2f9bff', '#8fe6ff', '#ffffff'] },
  { n: '번개', c: '#ffd21a', w: '벼락 뿜기', say: '번개 머리를 빼앗았다!', b: ['#7a3cff', '#ffd21a', '#fffbe0'] }];
const hyS = () => S.hy || (S.hy = { n: 0, s: 0, d: '', l: 0, k: 0 });
/* 자리(몸통 가운데와 땅에서 잰 것): 적일 때 왼쪽을 보고, 내 편일 때는 왼쪽으로 돌아 나와 오른쪽을 본다 */
const HYP = [[-215, -585], [15, -745], [205, -590]], HYM = [[-400, -500], [-300, -845]], HYR = [[195, 39], [325, 39], [459, 39]], HYO = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]];
const hyZ = () => cl((gtGY() - 420) / 870, .6, 1), hyX = () => 552;
function hyLoad() { for (const k of ['hy0', 'hy1', 'hy2']) if (!IM[k] && !LDN_[k]) { LDN_[k] = 1; load(k, 'art/' + k + '.webp').catch(() => { LDN_[k] = 0; }); } return ['hy0', 'hy1', 'hy2'].every(k => IM[k]) && gtLoad(); }
function hyGo(first) {
  if (!hyLoad()) return toast('세쌍머리가 오고 있어요. 잠깐만요'); UI.s = UI.p = ''; const s = hyS(), o = HYO[s.n ? 1 + (parseInt(String(TD()).replace(/\D/g, '')) || 0) % 5 : 0];
  GT = { hy: 1, t: 0, T: 0, ph: 'in', p: 0, q: o[0], o, hp: 5, tap: 0, gs: 1, ks: .92, kx: 118, ky: 0, an: 'idle', f: 0, gx: hyX(), gy: 0, rot: 0, sq: 1, got: [], my: [], fx: [], sh: 0, fl: 0, slow: 1, try: 0, msg: null, first, hit: 0, mash: 0, up: 0,
    hd: [0, 1, 2].map(i => ({ i, x: 0, y: 0, f: 0, d: 1, hu: 0, bt: 0, tg: -1 })) }; GT.hd.forEach(h => { const p = hyHome(h); h.x = p[0]; h.y = p[1]; }); bgm('boss'); snd('warn', .8); plog('hy', [s.n, first ? 1 : 0]);
}
/* 머리 하나가 쉬는 자리 */
function hyHome(h) { const g = GT, z = hyZ(), k = g.my.indexOf(h.i), p = k >= 0 && k < 2 ? HYM[k] : k === 2 ? [-20, -760] : HYP[h.i], a = g.T * 1.9 + h.i * 2.1; return [hyX() + p[0] * z + Math.sin(a) * 12, gtGY() + p[1] * z + Math.cos(a * 1.3) * 12]; }
const hyMouth = h => { const z = hyZ(); return [h.x - h.d * 178 * z * .74, h.y - 24 * z]; };
function hyTap() { const g = GT; if (g.ph === 'wind' && g.t > .25) { g.tap++; return hyTake(1); } if (g.ph === 'mash') { g.tapd = 1; return hyHit(1); } if (g.ph === 'fight') snd('no', .15); }
function hyTake(me) { const g = GT; g.me = me; g.slow = .4; g.fl = .45; snd('join', .7); snd('big', .5, 1.25); buzz(me ? 120 : 60); gtShake(20); if (g.p === 2) { gtPh('hold'); gtSay('두 머리가 물고 늘어졌다!', 1.5, '#8fd8ff'); return; } gtPh('steal'); g.hd[g.q].f = 1; }
function hyHurt() { const g = GT; g.hp--; g.try = 1; g.hit = .5; gtShake(38); snd('body', .8); snd('boom', .7, .8); buzz(90); gtPuff(g.kx, gtGY(), 6, 60); }
function hyHit(me) { const g = GT; if (g.cd > 0) return; const n = ++g.mash, h = g.hd[g.q]; g.cd = n < 3 ? .7 : 9; g.sl = .5; g.la = g.t; g.me = me; snd('swing', .8, 1.1 - n * .1); later_(.17, () => { gtShake(26 + n * 14); g.slow = n < 3 ? .5 : .25; g.fl = n < 3 ? .18 : .6; h.hu = .55; snd('boom', .8, 1.15 - n * .12); snd('hit', .8, .85); buzz(me ? 60 + n * 40 : 40); const [X, Y] = hyMouth(h); gtFx({ k: 'star', X, Y, r: 120 + n * 50, l: .3 }); g.fx = g.fx.filter(f => f.k !== 'num'); gtFx({ k: 'num', X: X + 40, Y: Y - 90, n, l: .8 }); if (n >= 3) gtPh('last'); }); }
const later_ = (d, f) => GT.q_ = (GT.q_ || []).concat([[d, f]]);
/* 내 머리가 문다: 0.16초 뻗고 0.2초 물고 0.3초 돌아온다 */
function hyBite(i, tg) { const h = GT.hd[i]; h.bt = .001; h.tg = tg; h.bk = 0; }
function hyT(dt0) {
  const g = GT; g.fl = Math.max(0, g.fl - dt0 * 1.8); g.sh *= Math.pow(.004, dt0); g.slow += (1 - g.slow) * Math.min(1, dt0 * 1.9); const dt = dt0 * g.slow, gy = gtGY(), z = hyZ(), home = 118; g.t += dt; g.T += dt; g.cd = Math.max(0, (g.cd || 0) - dt0); g.hit = Math.max(0, g.hit - dt); if (g.msg && (g.msg.l -= dt0) <= 0) g.msg = null;
  if (g.q_) { const L = g.q_; g.q_ = null; L.forEach(q => { if ((q[0] -= dt) <= 0) q[1](); else (g.q_ = g.q_ || []).push(q); }); }
  g.fx = g.fx.filter(f => { f.t += dt; if (f.vx) f.X += f.vx * dt; return f.t - (f.d || 0) < f.l; });
  const an = (s, v) => { if (g.an !== s) { g.an = s; g.f = 0; } g.f = (g.f + dt * v) % GHD[s].length; };
  /* 머리 움직임 */
  g.hd.forEach(h => { const [X, Y] = hyHome(h), my = g.my.includes(h.i); let tx_ = X, ty = Y, sp = 5; h.hu = Math.max(0, h.hu - dt); h.d += ((my ? -1 : 1) - h.d) * Math.min(1, dt * 7);
    if (h.bt > 0) { h.bt += dt; const t = g.hd[h.tg]; if (h.bt < .5) { tx_ = t.x - 335 * z; ty = t.y + (h.y > t.y ? 120 : -120) * z; sp = 17; h.f = 2; } if (h.bt > .2 && !h.bk) { h.bk = 1; t.hu = .45; gtShake(22); snd('hit', .7, .8 + h.i * .12); snd('mon', .4, 1.2); gtFx({ k: 'star', X: t.x - 120 * z, Y: t.y - 20, r: 105, l: .22 }); gtFx({ k: 'el', i: h.i, X: t.x - 110 * z, Y: t.y - 20, l: .5 }); gtFx({ k: 'say', s: '덥석!', c: HYE[h.i].c, X: t.x - 60, Y: t.y - 130, l: .6 }); } if (h.bt > .85) { h.bt = 0; h.f = 0; } }
    if (['hold', 'mash', 'last'].includes(g.ph)) if (!my) { tx_ += 40 * z; ty -= 30 * z; } else { const t = g.hd[g.q], k = g.my.indexOf(h.i); tx_ = t.x - (k ? 285 : 372) * z; ty = t.y + (k ? -250 : 165) * z; sp = 9; h.f = 2; }
    if (h.hu > 0) { const b = g.ph === 'mash' || g.ph === 'last' ? 2.6 : 1; tx_ += rnd(-20, 34) + (b > 1 ? 150 * z * Math.min(1, h.hu * 2.4) : 0); ty += rnd(-16, 16) * b - (b > 1 ? 70 * z * Math.min(1, h.hu * 2.4) : 0); if (b > 1) sp = 22; } h.x += (tx_ - h.x) * Math.min(1, dt * sp); h.y += (ty - h.y) * Math.min(1, dt * sp); });
  const q = g.hd[g.q];
  if (g.ph === 'in') { const p = cl((g.t - .5) / 1.6); g.up = p; if ((p * 6 | 0) !== g.k && p < 1 && p > 0) { g.k = p * 6 | 0; gtShake(30); snd('boom', .6, .7); buzz(50); gtPuff(hyX(), gy + 10, 6, 300); } an('idle', 17); if (g.t > 1.2 && !g.bn) { g.bn = 1; snd('big', .8, .6); snd('mon', .8, .6); } if (g.t > 4.2) { g.up = 1; gtPh('fight'); } }
  else if (g.ph === 'fight') { const D = g.p ? 1.9 : 1.75, n = g.t / .8 | 0, u = g.t % .8 / .8, X1 = hyX() - 285 * z; if (!g.p) { if (n < 2) { if (u < .32) { an('run', 46); g.kx = home + (X1 - home) * ease(u / .32); } else if (u < .7) { g.kx = X1; g.an = 'slash'; g.f = 12 + Math.min(8, (u - .32) / .38 * 9); if (g.k !== n + 1) { g.k = n + 1; snd('hit', .55, .9 + n * .1); gtShake(12); gtFx({ k: 'star', X: X1 + 120, Y: gy - 150, r: 80, l: .18 }); } } else { an('run', 40); g.kx = X1 + (home - X1) * ease((u - .7) / .3); } } }
    else { an('idle', 17); g.kx += (home - g.kx) * dt * 7; const L = g.my.slice(0, 2); L.forEach((i, k) => { if (g.t > .25 + k * .6 && (g.bz || 0) <= k) { g.bz = k + 1; const E = [0, 1, 2].filter(v => !g.my.includes(v)); hyBite(i, E[(k + g.p) % E.length]); } }); }
    if (g.t > D) { g.bz = 0; g.kx = home; gtPh('wind'); snd('warn', .7); gtFx({ k: 'zone', l: 1.5 }); } }
  else if (g.ph === 'wind') { an('idle', 17); g.kx += (home - g.kx) * dt * 8; const L = gtL(), u = cl(g.t / L); q.f = g.t > 0 ? 1 : 0; q.y -= 46 * z * dt * u * 5; q.x += 40 * z * dt * u * 5; if (g.try && g.t > L * .62) return hyTake(0); if (g.t > L) { gtPh('atk'); snd('swing', .7, .6); snd('mon', .7, .9); q.f = 2; gtFx({ k: 'breath', i: g.q, l: .6 }); } }
  else if (g.ph === 'atk') { if (!g.k && g.t > .28) { g.k = 1; hyHurt(); } if (g.t > .28 && g.t < .8) g.kx = home - 90 * Math.sin(cl((g.t - .28) / .5) * Math.PI); an('idle', 17); if (g.t > 1.05) { q.f = 0; gtPh('wind'); g.t = -.5; snd('warn', .6); gtFx({ k: 'zone', l: 1.4 }); } }
  else if (g.ph === 'steal') { an('idle', 17); if (!g.k && g.t > .62) { g.k = 1; g.my.push(g.q); q.f = 0; q.hu = .25; g.fl = .4; gtSay(HYE[g.q].say, 1.4, HYE[g.q].c); snd('open', .8); gtShake(26); gtFx({ k: 'ring', X: q.x + 40 * z, Y: q.y, r: 230, c: '#3aa0ff', l: .45 }); } if (g.t > 1.9) { g.p++; g.q = g.o[g.p]; g.try = 0; gtPh('fight'); } }
  else if (g.ph === 'hold') { an('idle', 17); q.f = 2; if (g.t > .3 && !g.k) { g.k = 1; q.hu = .5; gtShake(34); snd('hit', .8, .7); } if (g.t > 1.1) { gtPh('mash'); g.la = 0; } }
  else if (g.ph === 'mash' || g.ph === 'last') { q.f = q.hu > 0 ? 2 : 0; if (g.sl > 0) { g.sl -= dt; const u = 1 - Math.max(0, g.sl) / .5, a = Math.sin(cl(u) * Math.PI); g.an = 'slash'; g.f = 12 + Math.min(8, u * 12); g.kx = home + (q.x - 330 * z - home) * Math.min(1, a * 1.35); g.ky = (q.y + 110 * z - gy) * Math.min(1, a * 1.35); } else { an('idle', 17); g.kx += (home - g.kx) * dt * 9; g.ky += (0 - g.ky) * dt * 9; }
    if (g.ph === 'mash' && g.t - (g.la || 0) > (g.tapd ? 3 : 1.5)) hyHit(0);
    if (g.ph === 'last' && g.t > .75) { g.my.push(g.q); g.ky = 0; g.hd.forEach(h => { h.f = 0; h.bt = 0; }); gtPh('calm'); gtSay('세 머리가 모두 내 편!', 1.6, '#8dffb0'); snd('win', .7); gtFx({ k: 'ring', X: q.x, Y: q.y, r: 300, c: '#3aa0ff', l: .5 }); } }
  else if (g.ph === 'calm') { an('idle', 17); g.ky = 0; g.kx += (home - g.kx) * dt * 6; if (g.t > 1.7) { g.sm = ease(cl((g.t - 1.7) / .42)); if (!g.k) { g.k = 1; snd('open', .8, .7); } if (g.t > 2.08 && g.k < 2) { g.k = 2; gtPuff(hyX(), gy + 14, 4, 130); g.fl = .3; gtShake(14); } } if (g.t > 2.14) { g.sm = 1; gtPh('flag'); gtSay('꼬마 ' + HYN + '가 내 편이 됐다!', 2, '#8dffb0'); snd('join', .8); } }
  else if (g.ph === 'flag') { an('idle', 15); if (g.t > 2) { gtPh('end'); hyEnd(); } }
  else if (g.ph === 'end') { an('idle', 15); if (g.t > 9) return gtClose(); g.msg = null; }
}
function hyEnd() { const g = GT, s = hyS(), st = g.hp >= 5 ? 3 : g.hp >= 3 ? 2 : 1, d = s.n ? s.d === TD() ? 0 : 20 + st * 10 : 100; g.st = st; g.dia = d; g.gold = d ? idleG(60) : 0; s.n++; s.s = Math.max(s.s, st); s.d = TD(); S.dia += d; S.gold += g.gold; plog('hw', st); save(); snd('win', .7); }
/* ── 그리기 ── */
function hyNeck(h, z) {
  const g = GT, [rx, ry] = HYR[h.i], bz = .9 * z, Sx = hyX() + (rx - 322) * bz, Sy = gtGY() + 20 - (591 - ry) * bz, d = h.d, A = [h.x, h.y], P = [[Sx, Sy], [Sx, Sy - 190 * z], [A[0] + d * 150 * z, A[1] + 40 * z], A], n = 9, im = IM.hy2, pt = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]); };
  for (let i = 0; i < n; i++) { const u = (i + .15) / n, a = pt(u), b = pt(u + .04), r = Math.atan2(b[1] - a[1], b[0] - a[0]), s = (138 - 34 * u) * z; x.save(); x.translate(a[0], a[1]); x.rotate(r + Math.PI); if (b[0] > a[0] + 1) x.scale(1, -1); x.drawImage(im, h.i * 260, 0, 260, 290, -s * .56, -s * .66, s * 1.12, s * 1.25); x.restore(); }
  h.rg = () => { const a = pt(.68), b = pt(.72), r = Math.atan2(b[1] - a[1], b[0] - a[0]); x.save(); x.translate(a[0], a[1]); x.rotate(r); for (const [w, c] of [[60, NAVY], [44, '#1f7bff'], [8, '#c9e6ff']]) { x.strokeStyle = c; x.lineWidth = w * z; x.beginPath(); x.ellipse(0, 0, 9 * z, 58 * z, 0, 0, 7); x.stroke(); } x.restore(); };
}
function hyHead(h, z) { const k = .74 * z * (1 + (g_ => g_ === 'mash' || g_ === 'last' ? .34 * Math.min(.5, h.hu) : 0)(GT.ph)), fx_ = Math.abs(h.d) < .12 ? .12 * Math.sign(h.d || 1) : h.d, sh_ = h.f === 1 ? rnd(-3, 3) : 0; x.save(); x.translate(h.x + sh_, h.y); x.scale(fx_ * k, k); x.rotate((h.f === 1 ? .13 : 0) + (h.hu > 0 ? Math.sin(h.hu * 40) * .1 : 0)); x.drawImage(IM.hy0, h.f * 430, h.i * 345, 430, 345, -345, -264, 430, 345); if (h.hu > .2) { x.globalAlpha = .4; x.globalCompositeOperation = 'lighter'; x.drawImage(IM.hy0, h.f * 430, h.i * 345, 430, 345, -345, -264, 430, 345); } x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
function hyMini(f, X, Y, h, d = 1) { const im = IM.hy2; if (!im) return; const k = h / 460; x.save(); x.translate(X, Y); x.scale(-d * k, k); x.drawImage(im, f * 420, 290, 420, 465, -210, -460, 420, 465); x.restore(); }
function hyFxD(f) {
  const u = cl((f.t - (f.d || 0)) / f.l), g = GT, gy = gtGY(); if (f.t < (f.d || 0)) return;
  if (f.k === 'breath') { const [X0, Y0] = hyMouth(g.hd[f.i]), C = HYE[f.i].b; for (let i = 0; i < 9; i++) { const q = u * 1.75 - i * .09; if (q <= 0 || q >= 1) continue; const X = X0 + (g.kx - X0) * q, Y = Y0 + (gy - 120 - Y0) * q + Math.sin(i * 2.1 + u * 9) * 24, r = (30 + q * 34); if (f.i === 2) { x.strokeStyle = NAVY; x.lineWidth = 30; x.lineJoin = 'round'; const Z = () => { x.beginPath(); x.moveTo(X - 40, Y - 46); x.lineTo(X + 14, Y - 10); x.lineTo(X - 14, Y + 8); x.lineTo(X + 40, Y + 46); x.stroke(); }; Z(); x.strokeStyle = C[0]; x.lineWidth = 20; Z(); x.strokeStyle = C[1]; x.lineWidth = 10; Z(); } else for (const [k, c] of [[1.2, NAVY], [1, C[0]], [.66, C[1]], [.34, C[2]]]) { x.fillStyle = c; x.beginPath(); if (f.i === 1) for (let a = 0; a < 6; a++) x[a ? 'lineTo' : 'moveTo'](X + Math.cos(a * 1.047 + i) * r * k, Y + Math.sin(a * 1.047 + i) * r * k); else x.arc(X + r * (1 - k) * -.4, Y, r * k, 0, 7); x.closePath(); x.fill(); } } }
  else if (f.k === 'el') { const C = HYE[f.i].b; for (let i = 0; i < 8; i++) { const a = i * .785 + f.X, R = 40 + 130 * ease(u), r = 20 * (1 - u); for (const [k, c] of [[1.35, NAVY], [1, C[0]], [.55, C[1]]]) { x.fillStyle = c; x.beginPath(); x.arc(f.X + Math.cos(a) * R, f.Y + Math.sin(a) * R, r * k, 0, 7); x.fill(); } } }
  else if (f.k === 'say') { x.globalAlpha = 1 - Math.max(0, u - .6) * 2.5; tb(f.s, f.X, f.Y - u * 50, 58, f.c); x.globalAlpha = 1; }
  else gtFxD(f);
}
function hyDraw() {
  const g = GT, gy = gtGY(), z = hyZ(), T = Math.max(16, H * .012), sx = rnd(-.5, .5) * g.sh, sy = rnd(-.5, .5) * g.sh, bg = nmBg(CUR(), IM[RG[RI(CUR())].bg] || IM.bg); HIT = []; x.setTransform(K, 0, 0, K, 0, 0); x.fillStyle = '#7fd0f0'; x.fillRect(0, 0, W, H); x.save(); x.translate(sx, sy); { const bh = Math.max(1821 * 1.06, (gy - 190) / .506 + 40, (H - gy + 190) / .494), bw = 864 * bh / 1821, by = gy - 190 - bh * .506; x.drawImage(bg, (W - bw) / 2, by, bw, bh); }
  g.fx.forEach(f => (f.k === 'zone' || f.k === 'puff') && gtFxD(f)); const mini = g.ph === 'flag' || g.ph === 'end';
  if (mini) { const b = Math.abs(Math.sin(g.T * 5)) * 16; shadow(560, gy + 22, 120, .3); hyMini(g.ph === 'flag' && g.t < .5 ? 1 : 0, 560, gy + 24 - b, 300, -1); }
  else { const up = g.ph === 'in' ? ease(g.up) : 1, s = up * (1 - .72 * (g.sm || 0)), bz = .9 * z, br = 1 + .012 * Math.sin(g.T * 2.4); if (up > .02) { x.save(); x.translate(hyX(), gy + 20); x.scale(s, s); x.translate(-hyX(), -gy - 20); shadow(hyX(), gy + 14, 290 * z, .32); x.drawImage(IM.hy1, hyX() - 322 * bz * (2 - br), gy + 20 - 591 * bz * br, 644 * bz * (2 - br), 591 * bz * br); const O = g.hd.slice().sort((a, b) => (g.my.includes(a.i) ? 2 : a.i === g.q ? 1 : 0) - (g.my.includes(b.i) ? 2 : b.i === g.q ? 1 : 0)); O.forEach(h => { hyNeck(h, z); hyHead(h, z); }); /* 파란 고리는 맨 위에: 누가 내 편인지 늘 보이게 */ O.forEach(h => g.my.includes(h.i) && h.rg()); x.restore(); } }
  gtKnight(g.kx, gy + g.ky, g.ks);
  /* 빼앗는 고리가 기사에게서 날아가 목에 채워진다 */
  if (g.ph === 'steal' && !g.k) { const h = g.hd[g.q], u = ease(cl((g.t - .12) / .5)), X = g.kx + 40 + (h.x + 30 * z - g.kx - 40) * u, Y = gy - 170 + (h.y - gy + 170) * u - Math.sin(u * Math.PI) * 130, r = 70 + 40 * (1 - u); for (const [w, c] of [[40, NAVY], [26, '#2f8bff'], [9, '#d6f0ff']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(X, Y, r * Math.max(.25, Math.abs(Math.cos(g.t * 16))), r, 0, 0, 7); x.stroke(); } }
  g.fx.forEach(f => f.k !== 'zone' && f.k !== 'puff' && hyFxD(f));
  if (g.ph === 'wind' && g.t > 0) { const u = cl(g.t / gtL()), [X, Y] = hyMouth(g.hd[g.q]); gtRing(X, Y, 74 * z + 190 * (1 - u), u > .6 ? '#ff4a5e' : YE); gtRing(X, Y, 74 * z, '#fff', 8); } x.restore();
  if (g.fl > 0) { x.globalAlpha = Math.min(.75, g.fl); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  if (g.ph !== 'end') { const Y = T + 62; sl('pill', 24, Y - 46, W - 48, 92); tb(HYN, 60, Y - 1, 44, '#fff', 'left', 260); [0, 1, 2].forEach(i => { const X = 470 + i * 128, on = g.my.includes(i), s = (i === g.q && !on && g.ph !== 'in' ? 118 + 8 * Math.sin(g.T * 8) : 104); x.globalAlpha = on ? .4 : 1; x.drawImage(IM.hy0, 0, i * 345, 430, 345, X - s * .56, Y - s * .46, s, s * .8); x.globalAlpha = 1; if (on) ic('p_ok', X + 10, Y + 6, 50); }); for (let i = 0; i < 5; i++) { x.globalAlpha = i < g.hp ? 1 : .35; icSh('hp', 62 + i * 76, Y + 98, 74); } x.globalAlpha = 1; }
  const by = H - 200;
  if (g.ph === 'in' && g.t > 1.3) { const u = ease(cl((g.t - 1.3) / .3)), Y = H - 300; x.save(); x.beginPath(); x.rect(0, 0, W * u, H); x.clip(); if (!SAY) sl('pill', 70, Y - 96, W - 140, 192); tb(HYN + '!', W / 2, Y - 34, 82, YE); tb('머리를 빼앗아 서로 싸우게 해요', W / 2, Y + 46, 38, '#fff', 'center', W - 200); x.restore(); if (!GT.bk) bt('hyl', 'gray', W / 2 - 150, H - 176, 300, 104, '나중에', () => { hyS().l = S.best; hyS().k++; save(); gtClose(); }, { z: 42 }); }
  if (g.ph === 'wind' && g.t > 0) { const Y = T + 236; if (!SAY) sl('pill', W / 2 - 250, Y - 46, 500, 92); SAY ? tb(HYE[g.q].w + '!', W / 2, Y - 1, 62, '#fff', 'center', 560, '#7a0f14') : tb(HYE[g.q].w + '!', W / 2, Y - 1, 46, '#ff8a94', 'center', 440); }
  if (g.ph === 'fight' && g.p) { const Y = T + 236; if (!SAY) sl('pill', W / 2 - 300, Y - 42, 600, 84); tb(g.p === 1 ? '돌아선 머리가 물어뜯어요!' : '이제 둘이서 하나를 물어요!', W / 2, Y - 1, 40, '#8fd8ff', 'center', 550); }
  if (g.msg) { const m = g.msg, p = m.d - m.l, k = 1 + .28 * Math.max(0, 1 - p * 7); x.globalAlpha = Math.min(1, m.l * 4); at(W / 2, g.ph === 'flag' ? H - 230 : T + 236, k, () => tb(m.t, 0, 0, 72, m.c, 'center', (W - 40) / 1.28)); x.globalAlpha = 1; }
  if (g.ph === 'wind' && g.t > 0) { at(W / 2, by, 1 + .05 * Math.sin(g.T * 16), () => { sl('red', -230, -92, 460, 184); x.drawImage(IM.hy0, 430, g.q * 345, 430, 345, -222, -74, 170, 136); tb('빼앗기!', 72, -6, 68, '#fff', 'center', 260); }); hit('gtk', 0, H * .22, W, H * .78, hyTap); HIT[HIT.length - 1].length = 6; }
  else if (g.ph === 'mash') { at(W / 2, by, 1 - .08 * (g.sl > .2 ? 1 : 0), () => { sl('red', -230, -92, 460, 184); ic(gic({ s: 0, e: 2 }), -140, -6, 130); tb('한 방!', 62, -6, 74); }); for (let i = 0; i < 3; i++) { x.globalAlpha = i < g.mash ? .3 : 1; ic(gic({ s: 0, e: 2 }), W / 2 - 90 + i * 90, by + 134, 74); } x.globalAlpha = 1; hit('gtk', 0, H * .22, W, H * .78, hyTap); HIT[HIT.length - 1].length = 6; }
  else if (g.ph === 'end') { const Y = H * .1; tb(HYN + '를 빼앗았다!', W / 2, Y + 40, 64, YE, 'center', W - 50); for (let i = 0; i < 3; i++) { const p = cl((g.t - .3 - i * .22) / .25); if (p > 0) star(W / 2 + (i - 1) * 150, Y + 150 - (i === 1 ? 16 : 0), 58 * (1 + .6 * (1 - p)), i < g.st ? YE : '#7d88b8'); } if (g.dia) { dia(W / 2 - 180, Y + 262, 30); tb('+' + g.dia, W / 2 - 134, Y + 264, 48, '#bff2ff', 'left'); ic('gold', W / 2 + 40, Y + 262, 70); tb('+' + fmt(g.gold), W / 2 + 88, Y + 264, 48, YE, 'left'); } else tb('오늘 보상은 받았어요', W / 2, Y + 262, 40); tb(S.best < 51 ? '5-10 을 깰 때까지 옆에서 같이 싸워요' : g.hp >= 5 ? '한 번도 안 맞았어요!' : '빛나는 순간에 누르면 안 맞아요', W / 2, Y + 334, 36, '#fff', 'center', W - 60); bt('gte', 'red', W / 2 - 230, by - 70, 460, 150, '받기', gtClose, { z: 62 }); }
}
/* ── 싸움터의 꼬마: 5-10 을 처음 깰 때까지는 세 원소로 같이 싸우고, 그 뒤에는 따라만 다닌다 ── */
let HYV = 560, HYC = 2.2; const hyHelp = () => !!(S.hy && S.hy.n && S.best < 51 && stg() && HN());
function hyPet(dt) {
  if (!S.hy || !S.hy.n) return; if (!IM.hy2) return void hyLoad(); const at_ = gtSpot(1); if (!at_) return; const [X, Y] = at_, run = G.st === 'run' || G.st === 'come', b = Math.abs(Math.sin(G.t * (run ? 13 : 3) + 1)) * (run ? 16 : 5), a_ = gtHide(X, Y), at2 = G.hyA > 0; if (a_ < .03) return; shadow(X, Y, 60 * a_, .26); hyMini(at2 ? 1 : 0, X + (at2 ? 14 : 0), Y - b, 190 * a_, 1); G.hyP = [X, Y];
}
function hyFight(dt) {
  if (G.hyA > 0) G.hyA -= dt; if (!hyHelp() || G.st !== 'fight') return; if ((G.hyT = (G.hyT === undefined ? 1.2 : G.hyT) - dt) > 0) return; const L = alive().filter(m => !m.gold); if (!L.length || G.cut) { G.hyT = .3; return; } G.hyT = HYC; G.hyA = .55; const [X, Y] = G.hyP || [P.X - 90, P.Y + 60]; snd('mon', .3, 1.3);
  [0, 1, 2].forEach(i => { const m = L[i % L.length]; later(.1 + i * .1, () => FX.push({ k: 'hyb', i, X0: X + 50, Y0: Y - 110 + i * 10, mo: m, X: m.X, Y: m.Y - 70, l: .3, m: .3 })); later(.4 + i * .1, () => { if (m.hp > 0) dmg(m, HYV); }); });
}
function fxHyb(f, p) { const m = f.mo, X1 = m && m.hp > 0 ? m.X + m.kx : f.X, Y1 = m && m.hp > 0 ? m.Y - 70 : f.Y, X = f.X0 + (X1 - f.X0) * p, Y = f.Y0 + (Y1 - f.Y0) * p - Math.sin(p * Math.PI) * 60, C = HYE[f.i].b; for (let j = 2; j >= 0; j--) { const q = j * .07, X_ = X - (X1 - f.X0) * q, Y_ = Y - (Y1 - f.Y0) * q, r = 24 - j * 6; for (const [k, c] of [[1.3, NAVY], [1, C[0]], [.55, C[1]]]) { x.fillStyle = c; x.beginPath(); x.arc(X_, Y_, r * k, 0, 7); x.fill(); } } }
/* 처음 만나는 때: 5-7 을 깨고 사냥하는 동안. 「나중에」를 누르면 다음 판에서 다시 묻는다(세 번까지. 그 뒤에는 모험 지도에서) */
function hyChk() { const s = S.hy; if (GT || S.best < HYB || !HN() || s && (s.n || s.l === S.best || s.k > 2) || UI.s || UI.p || G.dun || G.trial || G.wq || window.NSV || G.st !== 'run' || G.cut || G.swu || G.nm || G.got) return; if (hyLoad()) hyGo(1); }
/* 모험 지도의 거인 자리: 세쌍머리를 만난 뒤로는 우르그와 하루씩 번갈아 선다 */
const hyDay = () => S.best >= HYB && (!(S.hy && S.hy.n) || (parseInt(String(TD()).replace(/\D/g, '')) || 0) % 2 === 1), hyNew = () => !(S.hy && S.hy.d === TD());
