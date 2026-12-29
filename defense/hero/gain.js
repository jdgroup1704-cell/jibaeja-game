'use strict';
/* ── 51판: 좋은 것이 나오는 순간. 상자가 빛나며 열리는 대신 「빼앗는다」 ──
   12-27 16:44 대표님 「장비 좋은 거 나오거나 스킨 엄청 좋은 거 나오면 임팩트 효과」. 보물을 쥔 거인의 손을 기사가 쳐서 놓치게 한다.
   전설은 한 번에(1.5초), 신화 위는 두 번 버티다 세 번째에(3초). 망토는 화면을 덮고 지나가며, 칼빛은 화면을 가르고 나온다. 결과는 이미 정해진 뒤라 누르면 건너뛸 뿐 등급은 그대로다. */
let GN = null; const gnLoad = () => { if (!IM.gnh && !LDN_.gnh) { LDN_.gnh = 1; load('gnh', 'art/gnh.webp').catch(() => { LDN_.gnh = 0; }); } return !!IM.gnh; };
const gnBase = (o) => { GN = Object.assign({ t: 0, sl: 1, sh: 0, fl: 0, hi: 0, fx: [], end: 0 }, o); UI.flash = 0; return 1; };
/* 뽑기와 합성의 결과에서 가장 좋은 것 하나만. 나머지 좋은 것은 끝 장면 아래에 줄로 */
function gnPull(w) { const L = w.L.filter(g => g.g > 4 && !g.gnx).sort((a, b) => b.g - a.g || b.p - a.p); if (!L.length || !gnLoad()) return 0; const g = L[0], my = g.g > 5, c = S.gnn || (S.gnn = [0, 0]); c[+my]++; const sh = !my && c[0] > 3; snd('warn', .4, .7); return gnBase({ k: 'gear', mm: !w.mg && !w.gift && mmLoad(), g, my, t: sh ? .24 : 0, sho: sh, more: L.slice(1, 5), d: w.d, hs: my ? [.62, 1.2, 2.05] : [sh ? .42 : .6], done: () => { UI.t = (w.end || 0) + .5; w.k = w.L.length; w.bs = 0; } }); }
/* 산 꾸미기: 돈 쓴 물건은 감추지 않고 바로 변신으로 */
const gnCape = (i, from) => gnBase({ k: 'cape', i, from, c: CPD[i][1], n: CPD[i][0] + ' 망토' }), gnBlade = i => gnBase({ k: 'blade', i, c: LC[i], n: LOOK[i] + ' 칼빛' }), gnSkin = (i, from) => gnBase({ k: 'skin', i, from, c: '#3f63e0', n: SNK[i].n });
/* 산 것: 손을 한 번 쳐서 약속한 물건이 하나씩 쏟아지고, 받은 것 목록으로 끝난다. 상자가 있으면 이어서 상자를 연다 */
const gnBuy = (R, n) => { if (!R.length) return 0; const B = R.box; gnLoad(); return gnBase({ k: 'buy', R: R.slice(0, 7), n, c: '#965fff', d: R.d || 0, hs: [.5], done: () => { if (B && B.length) { const L = [...B].sort((a, b) => b.g - a.g || b.p - a.p).slice(0, 10); UI.w = { L, n: L.length, d: 0, b: 0, k: -1 }; open('pull'); snd('open', .6); } } }); };
const gnE = g => g.k === 'buy' ? .95 + g.R.length * .16 : g.k === 'gear' ? g.hs[g.hs.length - 1] + (g.my ? 1.25 : g.sho ? .5 : .75) : g.k === 'blade' ? 1.25 : 1.35;
function gnTap() { const g = GN, e = gnE(g); if (g.t < e) { g.t = e; g.hi = 9; g.sh = 0; g.cut = null; g.fx = []; if (!g.won) { g.won = 1; snd('win', .6); } } else gnClose(); }
function gnClose() { const f = GN.done; GN = null; snd('tap', .3); if (f) f(); }
/* 늘 같은 수정 동굴에서: 땅마다 다르면 불타는 땅에서 하늘이 갈색으로 보인다 */
const gnBg = tint => { const bg = IM[RG[3].bg] || IM.bg, bh = Math.max(H * 1.08, (W + 90) * 1821 / 864), bw = 864 * bh / 1821; x.fillStyle = '#7fd0f0'; x.fillRect(0, 0, W, H); x.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh); x.fillStyle = tint; x.fillRect(-60, -60, W + 120, H + 120); };
/* 처음에는 늘 보라 돌(영웅 빛)이라 덜 좋은 것인 줄 알다가, 한 번 버틸 때마다 그 등급의 빛으로 바뀐다: 신화 붉은 돌, 태초 청록 돌, 그 위는 등급 색. 그림의 초록 자리만 바꾼다(금빛 고리와 먹선은 그대로) */
let GNI = {}; const gnC = g => g < 6 ? [150, 96, 255] : g < 7 ? [240, 62, 88] : [1, 3, 5].map(i => parseInt(GR[g].c.slice(i, i + 2), 16)), gnIm = g => { if (g === 7) return IM.gnh; const k = Math.max(5, g); return GNI[k] || (GNI[k] = mk(IM.gnh.width, IM.gnh.height, q => { q.drawImage(IM.gnh, 0, 0); const d = q.getImageData(0, 0, IM.gnh.width, IM.gnh.height), a = d.data, c = gnC(k); for (let i = 0; i < a.length; i += 4) if (a[i + 1] > a[i] + 34 && a[i + 1] > a[i + 2] - 6 && a[i + 1] > 66) { const v = a[i + 1] / 222; a[i] = c[0] * v; a[i + 1] = c[1] * v; a[i + 2] = c[2] * v; } q.putImageData(d, 0, 0); })); }, gnG = () => { const g = GN.g.g, n = GN.hi; return g < 6 || !n ? 5 : g > 6 && n < 2 ? 6 : g; };
/* 67판: 뽑기에서는 거인의 손 대신 궤짝 괴물이 뛰어내린다. 눈빛은 한 번 맞은 뒤(전설은 처음부터) 실제 등급의 색 */
const gnHand = (p, X, Y, s, r = 0) => { if (GN.mm) { const g = GN.g.g; return mimic([0, 1, 2, 1][p], X, Y + s * .86, s * .7, { n: 1, r: r * 2.4, q: p === 1 ? .14 : 0, g: g < 6 || GN.hi ? g : 0 }); } x.save(); x.translate(X, Y); x.rotate(r); x.drawImage(gnIm(gnG()), p * 640, 0, 640, 600, -s / 2, 0, s, s * 600 / 640); x.restore(); };
const gnFx = f => GN.fx.push(Object.assign({ t: 0, l: .3 }, f));
function gnHit(n, last, X, Y) { const g = GN; g.sh = last ? 60 : 26; g.fl = last ? .8 : .25; g.sl = last ? .3 : .6; snd('hit', .8, .8 + n * .12); snd('boom', last ? 1 : .6, last ? .7 : 1); buzz(last ? 140 : 50); gnFx({ k: 'star', X, Y, r: last ? 260 : 130, l: .24 }); for (let i = 0; i < (last ? 16 : 6); i++) { const a = rnd(0, 6.28), v = rnd(300, last ? 1100 : 600); gnFx({ k: 'bit', X, Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, r: rnd(12, last ? 34 : 22), c: i % 3 ? g.g ? 'rgb(' + gnC(gnG()) + ')' : '#965fff' : g.k === 'gear' ? GR[g.g.g].c : g.c, l: rnd(.5, .9) }); } }
/* 펄럭이며 지나가는 큰 천: 먹선에 단색 둘 */
function gnCloth(u, c) { const X = -W * 1.75 + u * W * 3.5, w = W * 1.75, h = H + 260; x.save(); x.translate(X, H / 2); x.rotate(-.1); x.scale(1, 1); gd(c && /^#(e|f|c|d)/i.test(c) ? 'boss' : 'top', -w / 2, -h / 2, w, h); x.restore(); }
function gnName(n, c, Y, sub, z = 84) { const q = cl((GN.t - gnE(GN) + .12) / .16), s = 1 + .35 * (1 - q); if (q <= 0) return; x.globalAlpha = q; at(W / 2, Y, s, () => tb(n, 0, 0, z, c, 'center', (W - 60) / 1.35)); if (sub) tb(sub, W / 2, Y + 78, 42, '#fff', 'center', W - 80); x.globalAlpha = 1; }
function gnDraw(dt0) {
  const g = GN; g.fl = Math.max(0, g.fl - dt0 * 2.4); g.sh *= Math.pow(.004, dt0); g.sl += (1 - g.sl) * Math.min(1, dt0 * 3); const dt = dt0 * g.sl; g.t += dt; const e = gnE(g), t = g.t; if (t > e + 7) return gnClose(); if (t > e && !g.won) { g.won = 1; snd('win', .7); }
  g.fx = g.fx.filter(f => { f.t += dt; if (f.vx !== undefined) { f.X += f.vx * dt; f.Y += f.vy * dt; f.vy += 2200 * dt; } return f.t < f.l; });
  HIT = []; x.setTransform(K, 0, 0, K, 0, 0); x.globalAlpha = 1; x.save(); x.translate(rnd(-.5, .5) * g.sh, rnd(-.5, .5) * g.sh); ({ buy: gnPour, gear: gnGear, cape: gnWear, skin: gnWear, blade: gnCut }[g.k])(t, e, dt);
  for (const f of g.fx) { const u = f.t / f.l; if (f.k === 'star') burst(f.X, f.Y, f.r * (.6 + .6 * u), '#ffe14a', f.X, 10); else { x.globalAlpha = Math.min(1, (1 - u) * 3); x.save(); x.translate(f.X, f.Y); x.rotate(f.t * 9 + f.r); ic('shard', 0, 0, f.r * 3); x.restore(); x.globalAlpha = 1; } }
  x.restore(); if (g.fl > 0) { x.globalAlpha = Math.min(1, g.fl); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  if (t > e + .7) { x.globalAlpha = .65 + .35 * Math.sin(t * 5); tb('눌러서 계속', W / 2, H - 62, 38, '#fff'); x.globalAlpha = 1; } hit('gn', 0, 0, W, H, gnTap);
}
/* 신화 위만의 왕관: 물건 뒤에 선다 */
function gnCrown(X, Y, w, c, q) { ic('p_king', X, Y, w * q); }
/* 장비: 손이 내려온다 → 기사가 뛰어올라 친다 → 손이 놓친다 → 물건이 떨어진다. 신화 위는 버티고, 땅이 붉어지고, 끝에 기사가 그 물건을 가진 모습 */
function gnGear(t, e) {
  const g = GN, my = g.my, hs = g.hs, L = hs[hs.length - 1], c = GR[g.g.g].c, r = t - L, s = Math.min(W * .98, H * .5), gy = Math.min(H * .86, H - 290), k = H * .00118, hx = W / 2 + 30, open_ = r > 0; gnBg(g.g.g > 6 && t > hs[1] ? 'rgba(16,150,190,.5)' : my && t > hs[0] ? 'rgba(214,48,120,.42)' : 'rgba(60,96,200,.42)');
  while (g.hi < hs.length && t >= hs[g.hi]) { g.hi++; gnHit(g.hi, g.hi === hs.length, hx - 40, s * .74); }
  const n = hs.findIndex(h => t < h + .26 && t > h - .24), u = n < 0 ? 0 : (t - hs[n] + .24) / .5, near = n < 0 ? 0 : u < .48 ? ease(u / .48) : 1 - ease((u - .48) / .52), last = hs.filter(h => t >= h).pop() || -9;
  /* 물건 뒤의 별은 놓친 뒤에만 */
  const iu = cl(r / .4), cy = my && r > .75 ? H * .345 : H * .42, fall = 1 - Math.pow(1 - iu, 3), bounce = Math.sin(iu * Math.PI) * -70, Y1 = open_ ? s * .52 + (cy - s * .52) * fall + bounce : s * .56, z0 = my ? Math.min(470, H * .25) : 370, z = open_ ? 180 + (z0 - 180) * fall : 170, big = my && r > .75, bu = cl((r - .75) / .3);
  if (open_ && g.g.g > 6) burst(W / 2, Y1, 455 * (.3 + .7 * cl(r / .45)), '#ffd21a', 0, 22); if (open_) burst(W / 2, Y1, (my ? 380 : 270) * (.35 + .65 * cl(r / .3)), c, .2, my ? 18 : 11); 
  if (!open_) { const hy = -s * (1 - ease(cl(t / .3))), w = my && t > hs[1] ? Math.sin(t * 70) * (4 + 12 * cl((t - hs[1]) / (L - hs[1]))) : Math.sin(t * 40) * 2, p = t - last < .2 ? 1 : 0; ic(gic(g.g), hx - 30 + w, hy + s * .6, 180); gnHand(p, hx + w, hy, s, t - last < .2 ? .05 : 0); }
  else if (r < .9) gnHand(r < .4 ? 2 : 3, hx + (r < .4 ? rnd(-6, 6) : 0), -s * 1.1 * Math.pow(cl((r - .3) / .6), 2), s, r < .4 ? -.08 : .06);
  if (!big) { const X = W * .24 + near * W * .13, Y = gy - near * H * .2; shadow(X, gy + 6, 88 * k, .34); x.save(); x.translate(X, Y); x.scale(k, k); n < 0 ? kn('idle', t * 17 % 20) : kn('slash', 11 + Math.min(12, u * 17)); x.restore(); }
  else { const kh = H * (H < 1660 ? .235 : .27) * (.8 + .2 * bu); poseK(5, W / 2 - 16, gy - Math.abs(Math.sin(t * 4)) * 8, kh * .92); }
  if (open_) { ic(gic(g.g), W / 2, Y1, z); if (big) gnCrown(W / 2, Y1 - z * .6, z * .42, c, Math.min(1, pp_(r, .78))); for (let i = 0; i < (g.g.star || 0); i++) star(W / 2 + (i - (g.g.star - 1) / 2) * 54, Y1 + z * .5, 26, YE); }
  const ny = my ? H * .105 : H * .17; gnName(GR[g.g.g].n + ' ' + GSL[g.g.s], c, ny, '', my ? 100 : 88);
  if (t > e) { const y = gy + 74; tb(GST[g.g.s] + ' +' + fmt(g.g.p) + '%', W / 2, y, 52, '#fff', 'center', W - 80); if (g.d > 0) tb('전투력 ▲ ' + fmt(g.d), W / 2, y + 62, 46, GRN, 'center', W - 80); else if (g.g.st_) tb('별이 하나 늘었어요', W / 2, y + 62, 42, YE, 'center', W - 80); if (!my && g.more.length) { const q = 128, y2 = gy - H * .1; g.more.forEach((m, i) => { const X = W / 2 + 130 + (i - (g.more.length - 1) / 2) * (q + 8); burst(X, y2, q * .52, GR[m.g].c, i, 10); ic(gic(m), X, y2, q * .74); }); } if (my && g.more.length) g.more.forEach((m, i) => { const X = i % 2 ? W - 92 : 92, y2 = H * (.52 + .13 * (i >> 1)); burst(X, y2, 74, GR[m.g].c, i, 10); ic(gic(m), X, y2, 104); }); }
}
function gnPour(t, e) {
  const g = GN, n = g.R.length, L = g.hs[0], r = t - L, s = Math.min(W * .8, H * .4), gy = Math.min(H * .9, H - 190), k = H * .0009, hx = W / 2 + 20; gnBg('rgba(44,84,176,.5)'); while (g.hi < 1 && t >= L) { g.hi++; gnHit(1, 1, hx - 30, s * .72); }
  if (IM.gnh && r < .8) { const im = IM.gnh; GN.g = GN.g || { g: 5 }; gnHand(r < 0 ? 0 : r < .35 ? 2 : 3, hx, r < 0 ? -s * (1 - ease(cl(t / .28))) : -s * 1.1 * Math.pow(cl((r - .25) / .5), 2), s, r > 0 ? -.06 : 0); }
  const u = cl((t - L + .24) / .5), near = u < .48 ? ease(u / .48) : 1 - ease((u - .48) / .52), won = t > e; shadow(W * .2, gy + 6, 88 * k, .34); if (won) poseK(5, W * .24, gy, H * .24); else { x.save(); x.translate(W * .2 + near * W * .2, gy - near * H * .3); x.scale(k, k); u > 0 && u < 1 ? kn('slash', 11 + Math.min(12, u * 17)) : kn('idle', t * 17 % 20); x.restore(); }
  const y0 = H * .2, rh = Math.min(128, (gy - H * .27 - y0) / n); g.R.forEach(([i, tx], q) => { const v = cl((t - L - .22 - q * .16) / .26); if (v <= 0) return; if (!(g.sn_ > q)) { g.sn_ = q + 1; snd('coin', .5, 1 + q * .08); } const Y = y0 + rh * (q + .5), w_ = ease(v), IX = W / 2 + (120 - W / 2) * w_, IY = s * .6 + (Y - s * .6) * w_ - Math.sin(v * Math.PI) * 90; if (v >= 1) { sl('pill', 70, Y - rh * .43, W - 120, rh * .86); tb(tx, 196, Y - 2, Math.min(42, rh * .36), '#fff', 'left', W - 270); } burst(IX, IY, rh * .5, '#ffd21a', q, 10); pkIc(i, IX, IY, rh * .72); });
  gnName(g.n, YE, H * .115, '', 76); if (won && g.d > 0) tb('전투력 ▲ ' + fmt(g.d), W * .66, gy - H * .09, 48, GRN, 'center', W * .56); if (won) tb('모두 받았어요', W * .66, gy - H * .09 + 62, 40, '#fff', 'center', W * .5);
}
/* 망토와 모습: 큰 천이 화면을 덮고 지나가면 새 모습 */
function gnWear(t, e) {
  const g = GN, u = cl((t - .3) / .95), nw = u > .5, kh = H * .5, Y = H * .8; gnBg('rgba(44,84,176,.4)'); if (!g.s1 && t > .3) { g.s1 = 1; snd('swing', .8, .55); } if (nw && !g.s2) { g.s2 = 1; snd('open', .8); buzz(80); g.sh = 26; }
  const q = nw ? cl((u - .5) / .3) : 0, z = 1 + .12 * Math.sin(q * Math.PI); if (nw) burst(W / 2, H * .52, H * .29 * (.6 + .4 * q), g.k === 'skin' ? '#ffd21a' : g.c, .15, 16); const one = i => { if (g.k === 'skin') { if (i < 0) bigK(W / 2, Y, kh * z); else snKn(i, W / 2, Y, kh * z); } else { SNV = -1; try { bigK(W / 2, Y, kh * z, i); } finally { SNV = null; } } }; one(nw ? g.i : g.from); if (u > 0 && u < 1) gnCloth(u, g.c); gnName(g.n, '#fff', H * .14, '', 92); if (t > e) { tb(g.k === 'cape' && snOn() >= 0 ? '입고 있는 모습을 벗으면 보여요' : '이제 이 모습으로 싸워요', W / 2, H * .855, 44, YE, 'center', W - 80); tb(lookTx(), W / 2, H * .855 + 60, 40, '#fff', 'center', W - 60); }
}
/* 칼빛: 큰 한 번에 화면이 갈라지고, 그 사이로 새 칼빛 */
function gnArc(X, Y, r, u, c) { if (u <= 0 || u >= 1) return; const a0 = -2.2, a1 = a0 + 3.3 * Math.min(1, u * 1.9), w = r * .3 * (1 - u * .7); for (const [d, q] of [[12, NAVY], [0, c], [-w * .62, '#fff']]) { x.fillStyle = q; x.beginPath(); x.arc(X, Y, r + d, a0 - d * .001, a1); x.arc(X + r * .1, Y + r * .06, Math.max(10, r - w - d), a1, a0, true); x.closePath(); x.fill(); } }
function gnCut(t, e) {
  const g = GN, C0 = .5, u = cl((t - C0) / .6), Y = H * .76, k = H * .00165, sc = (q, m = 1) => { const f = q < 0 ? 0 : q; x.save(); x.translate(W * (m < 1 ? .27 : .42), Y); x.scale(k * m, k * m); q < 0 ? kn('idle', t * 17 % 20) : kn('slash', 11 + Math.min(18, f * 26)); x.restore(); };
  if (t < C0) { gnBg('rgba(44,84,176,.4)'); shadow(W * .42, Y + 6, 90 * k, .34); sc(t < .22 ? -1 : (t - .22) * 1.2); return; }
  if (!g.cut) { if (t < e - .05) { gnBg('rgba(44,84,176,.4)'); sc(.35); g.cut = mk(Math.round(W * .7), Math.round(H * .7), q => q.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, W * .7, H * .7)); g.sh = 50; g.fl = .5; snd('swing', 1, .7); snd('boom', .8, 1.3); buzz(120); } else g.cut = 1; }
  gnBg('rgba(44,84,176,.5)'); burst(W * .5, H * .5, H * .27, g.c, .1, 16); shadow(W * .27, Y + 6, 56 * k, .34); const w_ = (t - C0) % 1.7, v = w_ < .3 ? w_ / .75 : w_ < 1.15 ? .4 : w_ < 1.4 ? .4 + (w_ - 1.15) * 2.2 : 1.2; sc(v < 1 ? v : -1, .6); gnArc(W * .53, H * .57, H * .22, (v - .12) / .88, g.c);
  if (u < 1 && g.cut && g.cut !== 1) for (const s of [-1, 1]) { x.save(); const o = ease(u) * H * .62; x.translate(0, s * o); x.beginPath(); if (s < 0) { x.moveTo(-20, -20); x.lineTo(W + 20, -20); x.lineTo(W + 20, H * .34); x.lineTo(-20, H * .66); } else { x.moveTo(-20, H + 20); x.lineTo(W + 20, H + 20); x.lineTo(W + 20, H * .34); x.lineTo(-20, H * .66); } x.closePath(); x.save(); x.clip(); x.drawImage(g.cut, 0, 0, W, H); x.restore(); x.beginPath(); x.moveTo(W + 20, H * .34); x.lineTo(-20, H * .66); x.lineWidth = 34; x.strokeStyle = NAVY; x.stroke(); x.lineWidth = 16; x.strokeStyle = g.c; x.stroke(); x.restore(); }
  gnName(g.n, '#fff', H * .14, '', 92); if (t > e) { tb('이제 이 칼빛으로 베어요', W / 2, H * .845, 44, YE, 'center', W - 80); tb(lookTx(), W / 2, H * .845 + 60, 40, '#fff', 'center', W - 60); }
}
