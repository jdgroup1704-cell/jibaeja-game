'use strict';
/* 싸움 밖 화면: 모두 그림 부품으로 그린다. 누리집 글상자와 단추는 쓰지 않는다 */
const UI = { s: '', p: '', t: 0, w: null, pv: 0, cd: 0, ask: 0, ts: null, odds: 0, up: {}, sure: 0 }; let J = null, SC = {}, PH = null;
const YE = '#ffe14a', SKY = '#8fe3ff', GRN = '#8dff9e';
const gd = (n, X, Y, w, h) => { const r = J.gui[n]; x.drawImage(IM.gui, r[0], r[1], r[2], r[3], X, Y, w, h === undefined ? w * r[3] / r[2] : h); };
const ic = (n, X, Y, s) => { const r = J.gui[n], k = s / Math.max(r[2], r[3]); gd(n, X - r[2] * k / 2, Y - r[3] * k / 2, r[2] * k, r[3] * k); };
/* 늘여도 테와 보석이 찌그러지지 않는 부품: [옆 끝, 가운데 보석, 위, 아래, 크기] (위가 0 이면 높이에 맞춤) */
const SP_ = { red: [96, 84, 0], blue: [96, 84, 0], yel: [96, 84, 0], gray: [96, 84, 0], plate: [150, 100, 0], pill: [53, 0, 0], win: [70, 84, 100, 66, .62], card: [44, 84, 72, 44, .62], slot: [44, 0, 44, 44, .55], row: [44, 0, 44, 44, .55] };
function sl(n, X, Y, w, h) {
  const id = n + '_' + Math.round(w) + '_' + Math.round(h); if (!SC[id]) SC[id] = mk(Math.max(2, Math.round(w * K)), Math.max(2, Math.round(h * K)), g => {
    const [sx, sy, sw, sh] = J.gui[n], [l, m, t, b, z] = SP_[n], cw = g.canvas.width, ch = g.canvas.height, k = Math.min(t ? z * K : ch / sh, cw / (2 * l + m), t ? ch / (t + b) : 9), L = Math.round(l * k), M_ = Math.round(m * k), T = Math.round(t * k), B = Math.round((b || 0) * k), md = Math.round((cw - M_) / 2);
    const xs = m ? [[0, l, 0, L], [l, (sw - m) / 2 - l, L, md - L], [(sw - m) / 2, m, md, M_], [(sw + m) / 2, (sw - m) / 2 - l, md + M_, cw - L - md - M_], [sw - l, l, cw - L, L]] : [[0, l, 0, L], [l, sw - 2 * l, L, cw - 2 * L], [sw - l, l, cw - L, L]], ys = t ? [[0, t, 0, T], [t, sh - t - b, T, ch - T - B], [sh - b, b, ch - B, B]] : [[0, sh, 0, ch]];
    for (const [a, aw, dx, dw] of xs) for (const [c, chh, dy, dh] of ys) if (dw > 0 && dh > 0) g.drawImage(IM.gui, sx + a, sy + c, aw, chh, dx, dy, dw, dh); });
  x.drawImage(SC[id], X, Y, w, h);
}
addEventListener('resize', () => { SC = {}; });
function tb(s, X, Y, z, c = '#fff', al = 'center', mw = 0, st = NAVY) { s = String(s); x.font = z + 'px B,G'; if (mw) { const w = x.measureText(s).width; if (w > mw) { z *= mw / w; x.font = z + 'px B,G'; } } x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = st; x.lineWidth = z * .26; x.strokeText(s, X, Y + z * .07); x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); return x.measureText(s).width; }
const tl = (s, X, Y, z, c = '#d3e6ff', al = 'left', mw = 0) => { x.font = z + 'px G'; if (mw) { const w = x.measureText(s).width; if (w > mw) x.font = z * mw / w + 'px G'; } x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); };
const pp = (d = 0, l = .26) => { const p = cl((UI.t - d) / l); return p <= 0 ? 0 : 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2); };
const at = (X, Y, s, f) => { if (s <= 0) return; x.save(); x.translate(X, Y); x.scale(s, s); f(); x.restore(); };
const hit = (id, X, Y, w, h, f) => HIT.push([X, Y, w, h, f, id, 1]);
const dot = (X, Y) => { const r = 17 + 2 * Math.sin(UI.t * 6); x.fillStyle = NAVY; x.beginPath(); x.arc(X, Y, r + 5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r + 1, 0, 7); x.fill(); x.fillStyle = '#ff3b4f'; x.beginPath(); x.arc(X, Y, r - 3, 0, 7); x.fill(); };
function bt(id, n, X, Y, w, h, s, f, o = {}) {
  at(X + w / 2, Y + h / 2, (PR === id ? .93 : 1 + (o.pulse ? .022 * Math.sin(UI.t * 5.5) : 0)) * (o.d === undefined ? 1 : pp(o.d)), () => {
    sl(n, -w / 2, -h / 2, w, h); const cy = h * .083, z = o.z || h * .36; if (o.ic) { x.font = z + 'px B,G'; const tw = Math.min(x.measureText(s).width, w * .56), s2 = z * 1.35; ic(o.ic, -tw / 2 - s2 * .12, cy, s2); tb(s, s2 * .52, cy, z, o.c || '#fff', 'center', w * .56); } else tb(s, 0, cy, z, o.c || '#fff', 'center', w * .78);
    if (PR === id) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .2; sl(n, -w / 2, -h / 2, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } if (o.dot) dot(w / 2 - 26, -h / 2 + 30); });
  hit(id, X, Y, w, h, f);
}
function rb(id, i, X, Y, r, f, o = {}) { at(X, Y, PR === id ? .9 : 1, () => { gd('round', -r, -r, r * 2, r * 2); if (typeof i === 'string') ic(i, 0, 0, r * 1.2); else i(r); }); hit(id, X - r - 8, Y - r - 8, r * 2 + 16, r * 2 + 16, f); }
const arrow = d => r => { x.fillStyle = YE; x.strokeStyle = NAVY; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-d * r * .25, -r * .42); x.lineTo(d * r * .42, 0); x.lineTo(-d * r * .25, r * .42); x.closePath(); x.stroke(); x.fill(); };
const cross = r => { x.lineCap = 'round'; for (const [c, w] of [[NAVY, r * .42], ['#fff', r * .22]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(-r * .3, -r * .3); x.lineTo(r * .3, r * .3); x.moveTo(r * .3, -r * .3); x.lineTo(-r * .3, r * .3); x.stroke(); } };
/* 동료 한 장면: 0~3 서기 · 4~7 모으고 쏘기 · 8~10 돌아오기 · 11 달리기 */
const AN = ['ice', 'bolt', 'fire'], ANAME = ['얼음 법사', '번개 궁수', '불 마법사'];
const af_ = (i, f, X, Y, z, sx = 1, sy = 1) => { const q = J[AN[i]][f]; x.drawImage(IM['a_' + AN[i]], q[0], q[1], q[2], q[3], X - q[4] * z * sx, Y - q[5] * z * sy, q[2] * z * sx, q[3] * z * sy); };
let SIL = {}; const sil = i => SIL[i] || (SIL[i] = mk(IM['a_' + AN[i]].width, IM['a_' + AN[i]].height, g => { g.drawImage(IM['a_' + AN[i]], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#23367c'; g.fillRect(0, 0, 9999, 9999); }));
const bigK = (X, Y, h) => { const f = (UI.t * 9 | 0) % 10, k = h / 695; shadow(X, Y - 2, h * .32, .3); x.drawImage(IM.big, f % 5 * 794, (f / 5 | 0) * 730, 794, 730, X - 446 * k, Y - 710 * k, 794 * k, 730 * k); };
const bigA = (i, X, Y, h, lock) => { const z = h / 285, t = UI.t * 1.7 + i * 1.9, b = Math.sin(t) * .012, f = [0, 1, 2, 3, 2, 1][(UI.t * 4 + i * 2 | 0) % 6]; shadow(X, Y - 2, h * .3, .28); if (lock) { const q = J[AN[i]][0]; x.drawImage(sil(i), q[0], q[1], q[2], q[3], X - q[4] * z, Y - q[5] * z, q[2] * z, q[3] * z); ic('lock', X, Y - h * .45, h * .3); } else af_(i, f, X, Y, z, 1 - b, 1 + b); };
/* 첫 화면 배경. 받침대 자리에 기사가 선다 */
let HB = { y: .665 }; function scene(dim = 0) { const im = IM.home || IM.bg, s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s, oy = (H - h) * .62; x.drawImage(im, (W - w) / 2, oy, w, h); const fy = oy + h * HB.y; if (!dim) for (let i = 0; i < 16; i++) { const p = (UI.t * .05 + i * .137) % 1, X = (i * 211 % W) + Math.sin(UI.t + i) * 24, Y = H * .92 - p * H * .7, r = 3 + i % 4 * 1.6; x.globalAlpha = Math.sin(p * Math.PI) * .9; x.fillStyle = i % 3 ? '#fff' : YE; x.beginPath(); x.moveTo(X, Y - r * 2); x.lineTo(X + r, Y); x.lineTo(X, Y + r * 2); x.lineTo(X - r, Y); x.fill(); } x.globalAlpha = 1; if (dim) { x.fillStyle = `rgba(9,20,84,${dim})`; x.fillRect(0, 0, W, H); } return fy; }
function rays(X, Y, c, a) { x.save(); x.translate(X, Y); x.rotate(UI.t * .13); x.fillStyle = c; x.globalAlpha = a; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, H, i * .4488, i * .4488 + .2); x.fill(); } x.restore(); x.globalAlpha = 1; }
function veil(c0, c1) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, W, H); }

/* ── 여닫기 ── */
function toast(t) { UI.ts = { t, l: 1.9 }; }
const open = s => { UI.s = s; UI.t = 0; UI.sure = 0; }, day = () => new Date().toDateString();
function ui0() { UI.s = UI.p = ''; UI.cd = 0; G.end = 0; G.full = 0; }
const canUp = () => Object.keys(UP).some(k => S.gold >= cost(k) && !(UP[k].max && S.up[k] >= UP[k].max));
function go(st) { snd('tap', .4); start(st); }
function home(p = '') { ui0(); G.st = 'home'; MO = []; FX = []; NUM = []; LT = []; POW = []; G.pause = 0; G.stop = 0; G.msg = G.ban = null; Object.assign(P, { X: HX, Y: GY, act: null, trail: [], hurt: 0, sh: 0 }); AY.forEach(a => a.c = 0); calc(); bgm('lobby'); UI.p = p; UI.t = 0; }
function showWin(st, first, it, o, up, jn, dp) { UI.w = { st, first, it, o, up, jn, dp, x2: 0 }; UI.cd = S.auto ? (jn >= 0 ? 5 : 3.5) : 0; snd(jn >= 0 ? 'join' : 'open', .5); open('win'); }
function showLose() { UI.w = { tip: canUp() ? '금화가 모였어요. 강화하면 이길 수 있어요!' : G.steal < 3 ? '적이 빛날 때 기술을 누르면 힘을 빼앗아요!' : '앞 판에서 금화를 더 모아 볼까요?' }; open('lose'); }
function showPause() { if (UI.s || !['run', 'come', 'fight', 'clear'].includes(G.st)) return; G.pause = 1; snd('tap', .3); open('pause'); }
function showIdle(m, g) { S.gold += g; save(); UI.w = { m, g }; open('idle'); }
/* 광고와 결제가 붙을 자리. 지금은 둘 다 꺼져 있다 */
const SHOP = { ad: null, pay: null };
const pwUp = f => { const p = C.pw; f(); calc(); save(); return C.pw - p; };
function buyUp(k) { const c = cost(k), mx = UP[k].max && S.up[k] >= UP[k].max; if (mx) return; if (S.gold < c) { snd('no', .3); return toast('금화가 ' + fmt(c - S.gold) + ' 모자라요'); } const d = pwUp(() => { S.gold -= c; S.up[k]++; }); snd('up', .5, rnd(1, 1.12)); UI.up[k] = .45; UI.flash = .4; toast('전투력 ▲ ' + fmt(d)); }
function maxUp() { let n = 0; const d = pwUp(() => { for (; n < 500; n++) { const k = Object.keys(UP).filter(k => !(UP[k].max && S.up[k] >= UP[k].max)).sort((p, q) => cost(p) - cost(q))[0]; if (S.gold < cost(k)) break; S.gold -= cost(k); S.up[k]++; UI.up[k] = .5; } }); if (!n) { snd('no', .3); return toast('금화가 모자라요'); } snd('up', .5); UI.flash = .5; toast(n + '번 강화 · 전투력 ▲ ' + fmt(d)); }
function wear(i) { const d = pwUp(() => { const g = S.bag.splice(i, 1)[0], o = S.eq[g.s]; S.eq[g.s] = g; if (o) S.bag.push(o); }); snd('eq', .5); UI.flash = .3; toast('전투력 ' + (d >= 0 ? '▲ ' : '▼ ') + fmt(Math.abs(d))); }
function sellAll() { let g = 0; S.bag = S.bag.filter(i => { const o = S.eq[i.s]; if (o && o.p >= i.p) { g += gsell(i); return false; } return true; }); S.gold += g; save(); snd(g ? 'coin' : 'no', .5); toast(g ? '금화 ' + fmt(g) + '을 받았어요' : '팔 것이 없어요'); }
function gift() { if (S.gift === day()) return snd('no', .3), toast('내일 또 받을 수 있어요'); S.gift = day(); const g = Math.round(60 * foe(S.best).g); S.gold += g; save(); snd('open', .5); UI.flash = .4; toast('금화 ' + fmt(g) + '을 받았어요'); }
function twice() { const w = UI.w; if (w.x2) return; const f = () => { w.x2 = 1; S.gold += G.earn; save(); snd('coin', .5); UI.flash = .3; }; UI.cd = 0; SHOP.ad ? SHOP.ad(f) : f(); }

/* ── 화면 그리기 ── */
const box = (g, X, Y, s) => { sl('slot', X, Y, s, s); if (!g) return; x.lineWidth = s * .05; x.strokeStyle = GR[g.g].c; RR(X + s * .085, Y + s * .085, s * .83, s * .83, s * .1); x.stroke(); ic('g' + g.e + g.s, X + s / 2, Y + s / 2, s * .68); };
function topBar(T) { sl('pill', 20, T, 280, 84); tl('전투력', 48, T + 43, 32, SKY); tb(fmt(C.pw), 274, T + 42, 40, '#fff', 'right', 140); sl('pill', 312, T, 270, 84); ic('gold', 358, T + 41, 62); tb(fmt(S.gold), 556, T + 42, 40, YE, 'right', 160); rb('set', 'set', W - 66, T + 42, 46, () => { snd('tap', .3); open('set'); }); }
function nav() { const Y = H - 196, w = (W - 40) / 4; [['up', '강화', canUp()], ['gear', '장비', 0], ['dex', '도감', 0], ['shop', '상점', S.gift !== day()]].forEach(([k, n, d], i) => { const X = 20 + i * w, on = UI.p === k; at(X + w / 2, Y + 92, PR === 'n' + k ? .93 : on ? 1.05 : 1, () => { sl('slot', -w / 2 + 6, -88, w - 12, 176); if (on) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35; sl('slot', -w / 2 + 6, -88, w - 12, 176); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } ic(k, 0, -20 + (on ? -3 * Math.abs(Math.sin(UI.t * 4)) : 0), 104); tb(n, 0, 58, 38, on ? YE : '#fff'); if (d) dot(w / 2 - 28, -70); }); hit('n' + k, X, Y, w, 190, () => { snd('tap', .4); UI.p = on ? '' : k; UI.t = 0; UI.odds = 0; }); }); return Y; }
function scHome(T) {
  const fy0 = scene(), N = H - 196, go_ = N - 176, st = go_ - 112, fy = Math.min(fy0, st - 14), lh = Math.min(440, H * .27), lw = lh * 763 / 713, ly = T + 92, hh = Math.min(560, fy - ly - lh + 34), a = allies(), sh = hh * .8;
  at(W / 2, ly + lh / 2 + Math.sin(UI.t * 1.6) * 6, pp(0, .4), () => { gd('logo', -lw / 2, -lh / 2, lw, lh); });
  bigA(0, 150, fy - 62, sh, a < 1); bigA(2, W - 128, fy - 62, sh, a < 3); bigA(1, 262, fy - 6, sh, a < 2); bigK(W / 2 + 52, fy + 14, hh);
  sl('plate', W / 2 - 250, st - 18, 500, 122); const w1 = 60; tb(SN_(S.st), W / 2 - 96, st + 54, 56, YE); tb(RG[RI(S.st)].n, W / 2 + 62, st + 55, 40, '#fff', 'center', 190);
  if (S.st > 1) rb('prev', arrow(-1), W / 2 - 316, st + 52, 48, () => { S.st--; snd('tap', .4); save(); }); if (S.st < S.best) rb('next', arrow(1), W / 2 + 316, st + 52, 48, () => { S.st++; snd('tap', .4); save(); });
  bt('go', 'red', W / 2 - 300, go_ - 4, 600, 176, '전투 시작', () => go(S.st), { pulse: 1, z: 76 });
}
function head(t, T) { topBar(T); rb('back', arrow(-1), 66, T + 156, 46, () => { snd('tap', .3); UI.p = ''; UI.t = 0; }); at(W / 2, T + 158, pp(), () => { sl('plate', -230, -62, 460, 122); tb(t, 0, 11, 56, '#fff'); }); return T + 230; }
const flash = (X, Y, r) => { if (UI.flash > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = UI.flash * 1.6; const w = r * 3 * (1.5 - UI.flash); x.drawImage(glow(YE), X - w / 2, Y - w / 2, w, w); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } };
function scUp(T) {
  scene(.38); const y0 = head('강화', T), N = H - 196, ch = Math.min(330, (N - y0) * .285), cy = N - 118 - ch * 2 - 8, fy = cy - 6, hh = Math.min(620, fy - y0 + 10); rays(W / 2, fy - hh * .5, '#bfe6ff', .13); bigK(W / 2 - 20, fy, hh); flash(W / 2, fy - hh * .5, hh * .6);
  Object.entries(UP).forEach(([k, u], i) => { const w = 408, X = 20 + i % 2 * 416, Y = cy + (i >> 1) * (ch + 2), mx = u.max && S.up[k] >= u.max, c = cost(k), ok = !mx && S.gold >= c, q = UI.up[k] || 0; at(X + w / 2, Y + ch / 2, (PR === 'u' + k ? .96 : 1 + q * .12) * pp(i * .04), () => { x.translate(-w / 2, -ch / 2); sl('card', 0, 0, w, ch); if (q) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = q; sl('card', 0, 0, w, ch); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } const m = 24 + (ch - 24) * .27; ic(k, 88, m, 118); tb(u.n, 158, m - 24, 48, '#fff', 'left', 150); tb(S.up[k] + '단계', 158, m + 28, 34, YE, 'left'); const v = 24 + (ch - 24) * .565; mx ? tb(u.v(S.up[k]) + ' 끝까지 올림', w / 2, v, 32, GRN) : (tb(u.v(S.up[k]), w / 2 - 34, v, 34, '#d3e6ff', 'right'), tb('▶', w / 2, v, 26, SKY), tb(u.v(S.up[k] + 1), w / 2 + 34, v, 38, GRN, 'left')); if (!mx) { const bh = (ch - 24) * .37, by = ch - bh - 16; sl(ok ? 'yel' : 'gray', 54, by, w - 108, bh); ic('gold', 146, by + bh * .58, bh * .56); tb(fmt(c), 230, by + bh * .585, bh * .42, '#fff', 'center', 130); } }); hit('u' + k, X, Y, w, ch, () => buyUp(k)); });
  bt('max', canUp() ? 'red' : 'gray', 150, N - 114, W - 300, 108, '한꺼번에 강화', maxUp, { z: 42 });
}
function scGear(T) {
  scene(.45); const y0 = head('장비', T), N = H - 196, bs = 134, bagY = N - 112 - bs * 2 - 14, setY = bagY - 112, fy = setY - 6, hh = Math.min(600, fy - y0 + 6), es = Math.min(176, (fy - y0 - 60) / 2); rays(W / 2, fy - hh * .5, '#bfe6ff', .13); bigK(W / 2 - 14, fy, hh); flash(W / 2, fy - hh * .5, hh * .6);
  GSL.forEach((n, s) => { const g = S.eq[s], X = s % 2 ? W - 28 - es : 28, Y = y0 + (s >> 1) * (es + 44); at(X + es / 2, Y + es / 2, pp(s * .04), () => { box(g, -es / 2, -es / 2, es); if (!g) tb(n, 0, 0, 38, '#6f86d6'); tb(g ? GST[s] + ' +' + g.p + '%' : '비었어요', 0, es / 2 + 14, 28, g ? '#fff' : SKY, 'center', es + 30); }); });
  EL.forEach((e, i) => { const X = 20 + i * 276, n = setN(i); sl('pill', X, setY, 268, 92); ic('gem' + i, X + 48, setY + 45, 74); tb(n + '개', X + 92, setY + 46, 36, n >= 2 ? YE : '#fff', 'left'); tb(n >= 4 ? '+70%' : n >= 2 ? '+30%' : '둘 +30%', X + 246, setY + 46, n >= 2 ? 36 : 28, n >= 2 ? GRN : '#8ea6ea', 'right', 96); });
  for (let i = 0; i < 12; i++) { const g = S.bag[i], X = 24 + i % 6 * 136, Y = bagY + (i / 6 | 0) * (bs + 2), o = g && S.eq[g.s]; at(X + bs / 2, Y + bs / 2, PR === 'b' + i ? .92 : 1, () => { box(g, -bs / 2, -bs / 2, bs); if (g) { tb('+' + g.p + '%', 0, bs * .31, 28, '#fff', 'center', bs - 22); if (!o || g.p > o.p) tb('▲', bs * .3, -bs * .28, 32, GRN); } }); if (g) hit('b' + i, X, Y, bs, bs, () => wear(i)); }
  if (!S.bag.length) tb('대장과 보스를 잡으면 장비가 나와요', W / 2, bagY + bs, 38, '#fff'); bt('sell', S.bag.length ? 'blue' : 'gray', 170, N - 108, W - 340, 102, '약한 것 모두 팔기', sellAll, { z: 38 });
}
function scDex(T) {
  scene(.5); const y0 = head('힘 도감', T), N = H - 196, h = Math.min(236, (N - y0 - 84) / 5 - 4); tb('모든 피해 +' + ranks() * 3 + '%', W / 2 - 190, y0 + 34, 42, GRN); tb('모은 단계 ' + ranks() + ' / 50', W / 2 + 190, y0 + 34, 42, '#fff');
  MN.forEach((id, i) => { const w = 408, X = 20 + i % 2 * 416, Y = y0 + 78 + (i >> 1) * (h + 4), n = S.dex[id] || 0, r = rank(id), nx = RK[r], im = icon(id), q = Math.min(132, h * .62); at(X + w / 2, Y + h / 2, pp(i * .02), () => { x.translate(-w / 2, -h / 2); sl('row', 0, 0, w, h); const cx = 26 + q / 2, cy = h * .42; if (n) x.drawImage(im, cx - q / 2, cy - q / 2, q, q); else { gd('round', cx - q / 2, cy - q / 2, q, q); ic('lock', cx, cy, q * .55); } const L = cx + q / 2 + 14; tb(n ? PW[id].n : '아직 몰라요', L, h * .25, 36, n ? '#fff' : '#a9bdf0', 'left', w - L - 24); tl(n ? PW[id].d : MNAME[id] + ' 맞받기', L, h * .51, 28, '#d3e6ff', 'left', w - L - 22); tb(r + '단계', 26 + q / 2, h * .8, 28, YE); bar(L, h * .74, w - L - 34, 24, nx ? n / nx : 1, nx ? n / nx : 1, '#ffe88a', '#ffb31f'); tb(nx ? n + ' / ' + nx : '다 모음', L + (w - L - 34) / 2, h * .74 + 12, 26); }); });
}
const LOOK = ['하양', '파랑', '빨강', '노랑'], LC = ['#fff', '#4fc3ff', '#ff6a4a', '#ffd93b'];
function scShop(T) {
  scene(.5); const y0 = head('상점', T), N = H - 196, h = Math.min(190, (N - y0 - 300) / 4), t = S.gift !== day(); tb('힘과 맞받기는 절대 팔지 않아요', W / 2, y0 + 26, 36, YE);
  [['gift', '오늘의 선물', '금화 ' + fmt(60 * foe(S.best).g), t ? '받기' : '내일 또', t ? 'red' : 'gray', gift], ['gold', '광고 없애기', '금화 두 배를 바로 받아요', '6,900원'], ['dex', '기사단 한 달', '날마다 선물 세 배 · 30일', '4,400원'], ['atk', '칼빛 꾸러미', '칼빛 셋 · 세지지 않아요', '3,300원']].forEach(([i, n, d, b, c, f], k) => { const Y = y0 + 58 + k * (h + 2); at(W / 2, Y + h / 2, pp(k * .04), () => { sl('row', -412, -h / 2, 824, h); ic(i, -326, 0, Math.min(128, h * .74)); tb(n, -244, -h * .15, 44, '#fff', 'left', 320); tl(d, -244, h * .19, 32, '#d3e6ff', 'left', 330); }); const bh = Math.min(118, h * .68); bt('s' + k, c || 'yel', W - 298, Y + h / 2 - bh / 2 - 4, 256, bh, b, f || (() => { snd('tap', .3); if (k === 3) UI.pvt = 4; SHOP.pay ? SHOP.pay(k) : toast('시험판이라 아직 살 수 없어요'); }), { z: 38 }); });
  const Y = y0 + 70 + 4 * (h + 2), rh = N - Y - 8; tb('칼빛 미리 보기', 34, Y + 22, 34, '#fff', 'left'); bt('odds', 'blue', W - 330, Y - 26, 310, 92, '장비 확률 보기', () => { snd('tap', .3); UI.odds = 1; }, { z: 30 });
  LOOK.forEach((n, i) => { const w = 200, X = 20 + i * 208, q = rh - 74, cy = Y + 72 + q / 2; at(X + w / 2, cy, PR === 'l' + i ? .94 : 1, () => { sl('slot', -w / 2, -q / 2, w, q); const p = (UI.t * .8 + i * .2) % 1, s = Math.min(q, 170) * (UI.pv === i ? .8 + .25 * Math.sin(p * Math.PI) : .72); x.save(); x.scale(-1, 1); x.drawImage(IM.x_moon, i * 256, 0, 256, 256, -s / 2, -s / 2 - 8, s, s); x.restore(); tb(n, 0, q / 2 - 30, 32, LC[i]); if (UI.pv === i) { x.strokeStyle = YE; x.lineWidth = 7; RR(-w / 2 + 6, -q / 2 + 6, w - 12, q - 12, 14); x.stroke(); } if (i) ic('lock', w / 2 - 36, -q / 2 + 40, 48); }); hit('l' + i, X, cy - q / 2, w, q, () => { UI.pv = i; snd('swing', .5, 1 + i * .08); if (i) toast('꾸러미를 사면 쓸 수 있어요'); }); });
}
/* 가운데 창 */
function sheet(t, h, f, bs) { x.fillStyle = 'rgba(8,14,60,.66)'; x.fillRect(0, 0, W, H); HIT = []; const w = 720, X = (W - w) / 2, Y = (H - h) / 2 + 20; at(W / 2, H / 2, UI.odds ? 1 : pp(0, .24), () => { x.translate(-W / 2, -H / 2); sl('win', X, Y, w, h); sl('plate', W / 2 - 250, Y - 62, 500, 132); tb(t, W / 2, Y + 13, 58, YE); f(X, Y + 116, w); }); const n = bs.length, bw = n > 1 ? 316 : 400; bs.forEach(([s, c, fn, k], i) => bt('k' + i, c, W / 2 - (n * bw + (n - 1) * 14) / 2 + i * (bw + 14), Y + h - 156, bw, 124, s, fn, { z: 44, pulse: k })); }
const coins = (Y, g, z = 76) => { x.font = z + 'px B,G'; const s = '+' + fmt(g), w = x.measureText(s).width; ic('gold', W / 2 - w / 2 - 20, Y, z * 1.5); tb(s, W / 2 + z * .75, Y, z, YE); };
const sndT = () => '소리 ' + (S.snd ? '끄기' : '켜기'), sndF = () => { S.snd ^= 1; save(); bgm(bgk); };
function scWin(T) {
  const w = UI.w; veil('rgba(20,60,190,.93)', 'rgba(6,12,66,.97)'); rays(W / 2, H * .2, '#6fc0ff', .16); HIT = []; const sh = Math.min(400, H * .245), sw = sh * 761 / 421, B = H - 34, go_ = B - 168, ad = go_ - 126; let Y = T + 6;
  at(W / 2, Y + sh / 2, pp(0, .34), () => gd('vic', -sw / 2, -sh / 2, sw, sh)); Y += sh + 8; const ch = Math.min(330, (ad - Y - 84) * .5), gy = ad - 76 - ch, mh = gy - Y - 8;
  if (w.jn >= 0) { sl('win', 40, Y, W - 80, mh); at(210, Y + mh - 34, pp(.12, .3), () => bigA(w.jn, 0, 0, Math.min(mh - 70, 330))); tb('새 동료!', 370, Y + mh * .26, 42, YE, 'left'); tb(ANAME[w.jn], 370, Y + mh * .46, 66, '#fff', 'left', 410); [['세 번째에 누르면', '적을 모두 얼려요'], ['세 번째에 누르면', '번개가 이어져요'], ['세 번째에 누르면', '가장 센 적을 태워요']][w.jn].forEach((s, i) => tl(s, 370, Y + mh * .66 + i * 42, 34, '#d3e6ff')); }
  else [['빼앗은 힘', G.steal, 0], ['완벽', G.perf, 1], ['최고 연속', G.best, 2]].forEach(([n, v, i]) => at(W / 2 + (i - 1) * 262, Y + mh * .5, pp(.12 + i * .1, .3), () => { const s = Math.min(mh * .56, 210); ic('gem' + i, 0, -mh * .13 + Math.sin(UI.t * 2.4 + i) * 5, s); tb(n, 0, mh * .24, 36); tb(v, 0, mh * .39, 54, YE); }));
  const g = w.it; at(W * .26, gy + ch / 2, pp(.4), () => { sl('card', -196, -ch / 2, 392, ch); ic('gold', 0, -ch * .08, ch * .52); tb('+' + fmt(G.earn * (w.x2 ? 2 : 1)), 0, ch * .32, 52, YE); });
  at(W * .74, gy + ch / 2, pp(.5), () => { sl('card', -196, -ch / 2, 392, ch); const s = ch * .44; box(g, -s / 2, -ch * .39, s); tb(GR[g.g].n + ' ' + EL[g.e].n + ' ' + GSL[g.s], 0, ch * .145, 34, GR[g.g].c, 'center', 330); tb(GST[g.s] + ' +' + g.p + '%', 0, ch * .27, 34); tl(w.up ? (w.o ? '더 좋아서 바꿔 끼었어요' : '바로 끼었어요') : '가방에 넣었어요', 0, ch * .385, 28, GRN, 'center', 330); });
  if (w.dp > 0) tb('전투력 ▲ ' + fmt(w.dp), W / 2, ad - 40, 48, GRN); bt('x2', w.x2 ? 'gray' : 'yel', 132, ad - 2, W - 264, 122, w.x2 ? '두 배로 받았어요' : SHOP.ad ? '광고 보고 금화 두 배' : '시험판 선물 · 금화 두 배', twice, { z: 38, d: .55 });
  const hot = w.first && w.st === 3; bt('hm', hot ? 'red' : 'blue', 24, go_, 326, 164, hot ? '강화하러' : '집으로', () => { snd('tap', .4); home(hot ? 'up' : ''); }, { z: 50, d: .6, dot: canUp(), pulse: hot }); bt('nx', hot ? 'blue' : 'red', 362, go_, W - 386, 164, UI.cd > 0 ? '다음 판 ' + Math.ceil(UI.cd) : '다음 판', () => go(S.st), { z: 62, d: .6, pulse: !hot });
}
function scLose(T) {
  const w = UI.w; veil('rgba(74,44,160,.92)', 'rgba(8,12,60,.97)'); rays(W / 2, H * .24, '#b79cff', .13); HIT = []; const sw = 700, sh = sw * 482 / 793, Y = T + H * .03; at(W / 2, Y + sh / 2, pp(0, .34), () => gd('retry', -sw / 2, -sh / 2, sw, sh)); const y1 = Y + sh + 30, y2 = H - 240; bigK(W / 2 - 20, y2 - 180, Math.min(520, y2 - 230 - y1)); sl('row', 40, y2 - 176, W - 80, 160); tb(w.tip, W / 2, y2 - 118, 38, '#fff', 'center', W - 150); tb('빼앗은 힘 ' + G.steal + '번    금화 +' + fmt(G.earn), W / 2, y2 - 62, 38, YE, 'center', W - 150);
  const u = canUp(); bt('ag', u ? 'blue' : 'red', 24, H - 206, 400, 164, '다시 하기', () => go(S.st), { z: 54, d: .2 }); bt('up', u ? 'red' : 'blue', 440, H - 206, 400, 164, '강화하기', () => { snd('tap', .4); home('up'); }, { z: 54, d: .25, pulse: u, dot: u });
}
const odds = () => sheet('장비 확률', 620, (X, Y, w) => { GR.forEach((g, i) => { tb(g.n, X + 90, Y + 20 + i * 62, 42, g.c, 'left'); tb(g.p + '%', X + w - 90, Y + 20 + i * 62, 42, '#fff', 'right'); }); tl('싸워서 얻는 장비예요. 뽑기는 팔지 않아요.', W / 2, Y + 340, 32, SKY, 'center', w - 90); }, [['닫기', 'blue', () => { UI.odds = 0; snd('tap', .3); }]]);
function menu(dt) {
  UI.t += dt; for (const k in UI.up) UI.up[k] = Math.max(0, UI.up[k] - dt * 1.6); UI.flash = Math.max(0, (UI.flash || 0) - dt); x.setTransform(K, 0, 0, K, 0, 0); const T = Math.max(18, H * .012);
  if (G.st === 'home') { ({ up: scUp, gear: scGear, dex: scDex, shop: scShop }[UI.p] || scHome)(T); if (!UI.p) topBar(T); nav(); if (UI.odds) odds(); }
  if (UI.s === 'win') { if (UI.cd > 0 && (UI.cd -= dt) <= 0) { UI.cd = 0; return go(S.st); } scWin(T); } else if (UI.s === 'lose') scLose(T);
  else if (UI.s === 'pause') sheet('멈춤', 540, (X, Y, w) => { tb('적이 빛나면 기술로 맞받아요', W / 2, Y + 30, 38); tb('세 번째에 누른 기술이 크게 터져요', W / 2, Y + 88, 38, YE); const n = POW.map(p => PW[p.id].n).join(' · '); tl(n ? '지금 칼의 힘: ' + n : '빼앗은 힘이 아직 없어요', W / 2, Y + 146, 32, SKY, 'center', w - 90); bt('sn', 'gray', W / 2 - 170, Y + 180, 340, 96, sndT(), sndF, { z: 36 }); }, [['집으로', 'blue', () => { snd('tap', .4); home(); }], ['계속하기', 'red', () => { UI.s = ''; G.pause = 0; snd('tap', .4); }, 1]]);
  else if (UI.s === 'set') sheet('설정', 560, (X, Y) => { bt('sn', 'yel', W / 2 - 230, Y - 6, 460, 120, sndT(), sndF, { z: 44 }); bt('rs', UI.sure ? 'red' : 'gray', W / 2 - 230, Y + 130, 460, 120, UI.sure ? '한 번 더 누르면 지워져요' : '처음부터 다시 하기', () => { if (!UI.sure) return UI.sure = 1, snd('no', .3); S = S0(); save(); start(1); }, { z: 36 }); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]);
  else if (UI.s === 'idle') sheet('어서 와요!', 640, (X, Y) => { const m = UI.w.m; ic('gift', W / 2, Y + 66, 190); tb('쉬는 ' + (m >= 60 ? Math.floor(m / 60) + '시간 ' : '') + m % 60 + '분 동안 모았어요', W / 2, Y + 196, 38); coins(Y + 284, UI.w.g); }, [['받기', 'red', () => { UI.s = ''; snd('coin', .5); }, 1]]);
  if (UI.ts) { UI.ts.l -= dt; const l = UI.ts.l; if (l <= 0) UI.ts = null; else { x.font = '40px B,G'; const w = Math.min(W - 40, x.measureText(UI.ts.t).width + 90); x.globalAlpha = Math.min(1, l * 5); at(W / 2, H * .2 - 20 * cl(1 - (1.9 - l) * 8), 1, () => { sl('pill', -w / 2, -46, w, 92); tb(UI.ts.t, 0, 0, 40, '#fff', 'center', W - 120); }); x.globalAlpha = 1; } }
}
