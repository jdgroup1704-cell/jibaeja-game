'use strict';
/* ── 93판: 창마다 하는 일이 다르면 물건도 다르다 ──
   잰 것: 창 서른여섯 개가 모두 같은 은빛 용 테두리에 속 색만 달랐고, 장비와 친구와 기술과 유물이 모두 같은 보석 네모에 담겼다.
   고친 것: 싸움 = 깃발, 친구 = 숲 울타리, 기술 = 마법책, 장비 = 대장간 화덕, 받는 것 = 보물 상자, 사는 것 = 가게 차양, 설정 = 돌 문루.
   카드 = 장비는 강철 받침, 친구는 귀 달린 메달, 기술은 룬 돌, 유물은 유리 종. 여는 움직임도 물건마다 다르다(0.18초, 누르는 것은 바로 된다).
   그림 드리미나 여덟 장. 글과 단추의 자리, 누르는 자리, 싸움의 셈은 그대로. 끄는 스위치 WNK = 0 */
let WNK = 1;
const WNF = .62; /* 그림을 줄여 담은 배율. 아래 숫자는 모두 처음 그림(가로 1568)의 점 */
/* o 잘라 담은 왼쪽 위 / c 그림의 세로줄 넷 / d 그 줄이 놓일 화면 자리 / T [위, 아래, 맞출 줄, 제목에서 떨어진 만큼, 배율] / M 늘이는 곳 / B [위, 아래, 맞출 줄, 창 아래에서 떨어진 만큼, 배율] / n 단추 없는 창의 [떨어진 만큼, 배율] */
const WNG = {
  R: { f: 'w_war', o: [60, 205], c: [60, 259, 1309, 1505], d: [-122, 26, 838, 986], T: [206, 560, 330, -58, .7], M: [560, 1480], B: [1560, 2266, 1925, -2, .6] },
  G: { f: 'w_wild', o: [60, 170], c: [62, 255, 1315, 1506], d: [-22, 68, 796, 886], T: [172, 900, 492, -44, .6], M: [900, 1540], B: [1560, 1948, 1780, -12, .62] },
  V: { f: 'w_book', o: [84, 195], c: [85, 250, 1350, 1483], d: [-10, 66, 800, 874], T: [198, 760, 436, -46, .62], M: [690, 760], B: [1600, 2130, 1870, -6, .52] },
  T: { f: 'w_forge', o: [56, 135], c: [58, 228, 1345, 1512], d: [-14, 66, 798, 878], T: [138, 860, 725, 46, .56], M: [900, 1760], B: [1780, 2094, 1835, -4, .5] },
  A: { f: 'w_chest', o: [96, 165], c: [98, 260, 1308, 1472], d: [-6, 64, 800, 870], T: [167, 760, 600, 64, .66], M: [700, 760], B: [1595, 2194, 1777, -228, .69], n: [-28, .46] },
  P: { f: 'w_shop', o: [46, 370], c: [48, 228, 1348, 1514], d: [-14, 64, 800, 878], T: [372, 1060, 770, 46, .62], M: [1205, 1560], B: [1560, 1900, 1770, 30, .62] },
  N: { f: 'w_gate', o: [54, 148], c: [56, 245, 1325, 1511], d: [-10, 68, 796, 874], T: [150, 1130, 490, -40, .6], M: [1135, 1590], B: [1600, 2170, 1955, 8, .58] }
};
Object.assign(WNC, { R: [223, 79, 101], G: [42, 142, 91], V: [146, 97, 215], T: [36, 130, 147], A: [214, 117, 47], P: [104, 48, 126], N: [84, 72, 122] });
Object.assign(WNS, { set: 'N', acct: 'N', paid: 'N', age: 'N', ag: 'N', acdel: 'N', steal: 'R', skl: 'R', evg: 'A', claim: 'A' });
/* 그림은 창을 처음 열 때나 게임이 다 켜진 뒤 한가할 때 받는다. 오기 전에는 전의 틀을 그대로 쓴다 */
const WNI_ = {}; const wnImg = k => { if (!k) return null; let q = WNI_[k]; if (!q) { q = WNI_[k] = new Image(); q.src = 'art/' + k + '.webp' + AQ(k + '.webp'); } return q.complete && q.naturalWidth ? q : null; };
(function pre() { if (typeof S === 'undefined' || !ready || !S2D || !ALLD && S.best <= 3) return setTimeout(pre, 400); const L = ['slot', 'town1', 'townp', ...Object.values(WNG).map(q => q.f)]; const go = i => { if (i >= L.length) return; wnImg(L[i]); setTimeout(() => go(i + 1), 120); }; go(0); })();
const WNQ = []; /* 그려 둔 창은 셋까지만 */
function wnMake(k, im, Y, h, bt_) {
  const g = WNG[k], id = k + '|' + Math.round(Y) + '|' + Math.round(h) + '|' + (bt_ ? 1 : 0) + '|' + CW + '|' + CH; let q = WNQ.find(v => v.id === id); if (q) return q;
  const [y0, y1, ya, ta] = g.T, [b0, b1, ba] = g.B, kt = Math.max(.42, Math.min(g.T[4], (Y + ta - 6) / (ya - y0))), [bo, kb] = !bt_ && g.n || [g.B[3], g.B[4]], F = WNF;
  const top = Y + ta - (ya - y0) * kt, tEnd = top + (y1 - y0) * kt, bs = Y + h + bo - (ba - b0) * kb, be = bs + (b1 - b0) * kb, c0 = Math.max(0, Math.floor(top)), c1 = Math.min(H, Math.ceil(be));
  const fd = 16, X = g.d.map(v => v * K), S_ = g.c.map(v => (v - g.o[0]) * F);
  const row = (G_, sy, sh, dy, dh) => { for (let i = 0; i < 3; i++) G_.drawImage(im, S_[i], (sy - g.o[1]) * F, S_[i + 1] - S_[i], sh * F, X[i], dy * K, X[i + 1] - X[i] + .6, dh * K); };
  /* 이어 붙이는 자리는 위쪽 16점을 스르르 겹친다 */
  const soft = (G, sy, sh, dy, dh) => { const t = mk(CW, Math.max(2, Math.ceil(dh * K)), u => { u.imageSmoothingQuality = 'high'; row(u, sy, sh, 0, dh); const e = u.createLinearGradient(0, 0, 0, fd * K); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); u.globalCompositeOperation = 'destination-out'; u.fillStyle = e; u.fillRect(0, 0, CW, fd * K); }); G.drawImage(t, 0, dy * K); };
  q = { id, y: c0, h: c1 - c0, c: mk(CW, Math.max(2, Math.round((c1 - c0) * K)), G => { G.imageSmoothingQuality = 'high'; G.translate(0, -c0 * K); const te = Math.min(tEnd, bs + fd); row(G, y0, (te - top) / kt, top, te - top);
    let y = te - fd; const [m0, m1] = g.M, km = Math.max(.5, kt), mh = (m1 - m0) * km, need = bs + fd - y; if (need > fd + 1) { const n = Math.max(1, Math.round(need / mh)), one = (need + fd * (n - 1)) / n, sh = n === 1 && need < mh ? need / km : m1 - m0; for (let i = 0; i < n; i++) { soft(G, m1 - sh, sh, y, one); y += one - fd; } }
    soft(G, b0, b1 - b0, bs, be - bs); }) };
  WNQ.push(q); if (WNQ.length > 3) WNQ.shift(); return q;
}
addEventListener('resize', () => { WNQ.length = 0; });
/* 창 하나의 물건을 그린다. 그렸으면 1. Y 와 h 는 sheet() 의 것 */
function wnDraw(k, Y, h, bt_) { const g = WNK && WNG[k], im = g && wnImg(g.f); if (!im) return 0; INW = k; const q = wnMake(k, im, Y, h, bt_); if (window.__REC) __REC.push(['sl', g.f, g.d[0], q.y, g.d[3] - g.d[0], q.h, tfP(g.d[0], q.y), tfP(g.d[3], q.y + q.h)]); x.drawImage(q.c, 0, q.y, W, q.h); return 1; }
/* 여는 움직임: 깃발은 펼쳐지고, 울타리는 자라고, 책은 펴지고, 화덕은 쿵 떨어지고, 상자와 문루는 솟고, 차양은 내려온다. u 0에서 1까지(0.18초) */
function wnIn(k, u, Y, h, f) {
  if (!WNK || !WNG[k] || !wnImg(WNG[k].f)) return at(W / 2, H / 2, .95 + .05 * u, () => { x.translate(-W / 2, -H / 2); f(); });
  if (u >= 1) return f(); const bk = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2), z = (ax, ay, sx, sy, dy = 0) => { x.save(); x.translate(ax, ay + dy); x.scale(sx, sy); x.translate(-ax, -ay); f(); x.restore(); };
  if (k === 'R') z(W / 2, Y - 100, 1, .35 + .65 * bk); else if (k === 'G') z(W / 2, Y + h + 60, .86 + .14 * bk, .6 + .4 * bk); else if (k === 'V') z(W / 2, Y, .3 + .7 * bk, 1); else if (k === 'T') z(W / 2, Y + h, 1, 1, -150 * (1 - u) * (1 - u)); else if (k === 'A') z(W / 2, Y + h + 50, .94 + .06 * u, .5 + .5 * bk); else if (k === 'P') z(W / 2, Y - 190, 1, .55 + .45 * bk); else z(W / 2, Y + h, 1, 1, 170 * (1 - u) * (1 - u));
}
/* ── 카드 틀 넷 ── 0 장비(강철 받침) 1 친구(메달) 2 기술(룬 돌) 3 유물(유리 종). 파란 속을 등급 색으로 물들인다 */
const SLR = [[0, 0, 282, 283], [286, 0, 218, 275], [508, 0, 180, 309], [692, 0, 195, 314]], SLD = [[1.08, 1.08, -.55], [1.04, 1.3, -.78], [1.06, 1.36, -.72], [.98, 1.2, -.7]]; /* 너비, 높이, 위 끝(칸 크기의 배) */
const SLC = [[104, 112, 134], [44, 158, 74], [34, 92, 208], [142, 62, 204], [240, 120, 34], [204, 40, 56], [240, 96, 172], [26, 164, 164], [206, 214, 236], 9], SLQ = {};
const slK = () => UI.s ? /^(mate|mswap|brw|wear|mail|way)$/.test(UI.s) ? 1 : UI.s === 'skd' || UI.s === 'skl' ? 2 : 0 : UI.p === 'skill' ? 2 : UI.p === 'relic' ? 3 : UI.p === 'dex' || UI.p === 'ally' ? 1 : 0;
function slotG(g, X, Y, s, kd) {
  const im = WNK && wnImg('slot'); if (!im) return 0; const r = SLR[kd], [a, b, t] = SLD[kd], w = s * a, h = s * b, q = Math.max(16, Math.pow(2, Math.ceil(Math.log2(w * K) * 4) / 4)) | 0, id = kd + '|' + g + '|' + q;
  const c = SLQ[id] || (SLQ[id] = mk(q, Math.ceil(q * h / w), G => { const u = mk(r[2], r[3], p => { p.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); const d = p.getImageData(0, 0, r[2], r[3]), D = d.data, T = SLC[g]; for (let i = 0; i < D.length; i += 4) { const R = D[i], B = D[i + 2], sat = B - R; if (kd === 1 && T !== 9 && D[i + 3] > 8 && sat < 45 && R > 96) { const l = (R + B) / 420; for (let e = 0; e < 3; e++) D[i + e] = Math.min(255, D[i + e] * .42 + (T[e] + 46) * l * .74); continue; } if (D[i + 3] < 8 || sat < 45 || B < 96) continue; const m = Math.min(1, (sat - 45) / 40), L = (R * .2 + D[i + 1] * .5 + B * .3) / 110; let C = T; if (T === 9) { const n = i / 4, hx = ((n % r[2]) / r[2] + (n / r[2] | 0) / r[3]) * 1.5, j = hx * 2 % 6 | 0, fr = hx * 2 % 1, V = [[232, 60, 72], [244, 150, 40], [238, 206, 60], [60, 186, 96], [48, 130, 232], [158, 72, 216]], A = V[j % 6], Z = V[(j + 1) % 6]; C = A.map((v, e) => v + (Z[e] - v) * fr); } for (let e = 0; e < 3; e++) { const v = L > 1 ? C[e] + (255 - C[e]) * Math.min(1, (L - 1) * .75) : C[e] * (.25 + .75 * L); D[i + e] = D[i + e] * (1 - m) + v * m; } } p.putImageData(d, 0, 0); }); G.imageSmoothingQuality = 'high'; G.drawImage(u, 0, 0, G.canvas.width, G.canvas.height); }));
  if (window.__REC) __REC.push(['slot', kd, g, X, Y, s]); x.drawImage(c, X - w / 2, Y + s * t, w, h); return 1;
}

/* 제목 판: 보랏빛 하나이던 것을 물건에 맞는 빛깔로 물들인다(그림은 그대로) */
const WNT = { R: [132, 22, 52], G: [18, 92, 62], V: [66, 40, 150], T: [20, 78, 104], A: [30, 92, 176], P: [176, 46, 128], N: [52, 58, 104] }, WNP = {};
function wnPlate(k, X, Y, w, h) {
  const t = WNK && WNT[k]; if (!t) return sl('plate', X, Y, w, h); if (typeof owPlate === 'function' && OWN && (KYO || k !== 'P') && owPlate(k, X, Y, w, h)) return; const b = 'plate_' + Math.round(w) + '_' + Math.round(h), o = SC[b], q = WNP[k + b];
  if (q && o && q.o === o) { if (window.__REC) __REC.push(['sl', 'plate', X, Y, w, h, tfP(X, Y), tfP(X + w, Y + h)]); dkAdd(X, Y, w, h); return x.drawImage(q.c, X, Y, w, h); }
  sl('plate', X, Y, w, h); const s = SC[b]; if (!s) return; const c = mk(s.width, s.height, g => { g.drawImage(s, 0, 0); const d = g.getImageData(0, 0, s.width, s.height), D = d.data; for (let i = 0; i < D.length; i += 4) { const R = D[i], G_ = D[i + 1], B = D[i + 2], q = Math.min(R, B) - G_; if (D[i + 3] < 8 || q < 26) continue; const u = Math.min(1, (q - 26) / 24), l = (R * .35 + G_ * .35 + B * .3) / 92; for (let e = 0; e < 3; e++) { const v = l > 1 ? t[e] + (255 - t[e]) * Math.min(1, (l - 1) * .6) : t[e] * (.3 + .7 * l); D[i + e] = D[i + e] * (1 - u) + v * u; } } g.putImageData(d, 0, 0); });
  WNP[k + b] = { o: s, c }; x.drawImage(c, X, Y, w, h);
}
/* ── 장면이 바뀔 때 ── 들어가면 앞 화면이 커지며 스러지고(방으로 걸어 들어감), 나오면 작아지며 스러진다. 0.16초, 누르는 것은 바로 된다 */
const PGT = { c: null, p: '', t: 0, on: 0, d: 1 };
function pgSnap() { const p = UI.p || (G.st === 'home' ? 'castle' : ''); if (p === PGT.p || !WNK) return; const was = PGT.p; PGT.p = p; if (UI.s || GN || GT || document.hidden) return; try { const w = CW >> 1, h = CH >> 1; if (!PGT.c || PGT.c.width !== w || PGT.c.height !== h) PGT.c = mk(w, h, () => { }); const g = PGT.c.getContext('2d'); g.drawImage(cv, 0, 0, w, h); PGT.on = 1; PGT.t = nowT(); PGT.d = p && !(p === 'castle' && was) ? 1 : -1; } catch (e) { PGT.on = 0; } }
function pgDraw() { if (!PGT.on) return; const u = (nowT() - PGT.t) / .16; if (u >= 1) { PGT.on = 0; return; } const z = 1 + (PGT.d > 0 ? .1 : -.06) * u; x.setTransform(K, 0, 0, K, 0, 0); x.globalAlpha = 1 - u * u; x.drawImage(PGT.c, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); x.globalAlpha = 1; }
/* ── 기다리는 글 ── 일곱 초가 지나도 안 오면 까닭을 말하고 다시 부르는 단추를 낸다. 끝없이 「불러오는 중」만 보이던 곳 다섯(순위, 길드 둘, 모닥불, 다른 기사) */
const LDW_ = {}; function ldTx(k, X, Y, z, ok, re, f = tb, c = '#fff') { const q = LDW_[k] || (LDW_[k] = { t: 0, l: 0 }), n = nowT(); if (n - q.l > 1.5) q.t = n; q.l = n; const w = n - q.t; if (ok === false || w > 7) { f(ok === false ? '지금은 연결이 안 돼요' : '연결이 느려요', X, Y - 30, z, c, 'center', 560); bt('ldre', 'blue', X - 130, Y + 8, 260, 96, '다시 하기', () => { snd('tap', .4); q.t = nowT(); NET.ok = undefined; re(); }, { z: 36 }); return 1; } f('불러오는 중' + '.'.repeat(1 + UI.t * 2 % 3), X, Y, z, c, 'center', 560); ic('p_star', X, Y - 78, 62 + 8 * Math.sin(UI.t * 5)); return 0; }
const cpRe = () => { CP.busy = 0; CP.key = ''; cpLoad(1); };

/* ── 메뉴는 성 아랫마을 ── 짙은 막 위에 그림 열몇 개를 줄 세운 표였다. 이제 마을 그림 한 장에서 집을 누른다: 마법탑, 경기장, 대장간, 갑옷집, 오두막, 가게, 항구, 보물 상자.
   그림 자리는 가로 1020 그림의 점. [차례, 이름표 가운데 x, y, 누르는 자리 x, y, 너비, 높이] */
const TWMP = { v_sk: [312, 516, 148, 70, 326, 480], v_co: [694, 496, 536, 312, 320, 220], v_up: [304, 768, 120, 545, 350, 258], v_ge: [716, 790, 532, 538, 370, 290], v_de: [284, 1066, 92, 815, 384, 288], v_sh: [728, 1072, 536, 845, 384, 264], v_ad: [292, 1366, 92, 1112, 392, 290], v_da: [728, 1372, 536, 1118, 384, 290] };
function townMenu(A) {
  const gr_ = OWN && wnImg('townp') && wnImg('town1'), im = WNK && (gr_ || wnImg('town')); if (!im) return 0; const nx_ = gr_ ? otNext() : '', tv_ = UI.t - V3L; if (UI.t < V3L) V3L = UI.t; const u = ease(cl((UI.t - V3L) / .18)), k = Math.max(W / 1020, Math.min(1.03, (H - 420) / 1320)), lo = H < 1700, ox = Math.max(W - 1020 * k, Math.min(0, W / 2 - 506 * k)), ky = lo ? Math.max(.72, Math.min(k, (H - 224 - 84 - 104) / 1323)) : k, oy = (lo ? 104 : 176) - 75 * ky, X = v => ox + v * k, Y = v => oy + v * ky, yE = Y(1398), g1 = S.best <= 3;
  HIT = []; HIT.push([0, 0, W, H, () => { }, 'v3x', 1]); if (window.__REC) __REC.push(['room', 'menu', 'town']); x.save(); x.globalAlpha = u; at(W / 2, H * .5, .94 + .06 * u, () => { x.translate(-W / 2, -H * .5); x.fillStyle = '#1f9cf0'; x.fillRect(-40, -60, W + 80, oy + 62); x.drawImage(im, 0, 0, im.width, 2, ox, -60, 1020 * k, oy + 62); x.drawImage(im, 0, im.height - 3, im.width, 2, ox, Y(1526), 1020 * k, H + 60 - Y(1526)); x.drawImage(im, ox, oy, 1020 * k, 1530 * ky); if (gr_) otDraw(ox, oy, k, ky, tv_); }); x.restore();
  ic('gold', 60, 70, 62); tb(fmt(S.gold), 100, 72, 46, '#fff', 'left', 240); ic('dia9', 384, 70, 56); tb(fmt(S.dia), 422, 72, 46, '#fff', 'left', 200); tb(nick(), X(716), lo ? 132 : 168, 36, '#fff', 'center', 320); tb('전투력 ' + fmt(C.pw), X(716), lo ? 180 : 222, 50, YE, 'center', 380);
  /* 길 위의 기사 */ bigK(X(512), Y(1040), 150 * k);
  /* 오두막 앞에는 내 편이 놀고 있다: 집만 보면 숙소로 보인다는 말(챗GPT)에 */ kyTown(X, Y, k); (S.tm || []).slice(0, 3).forEach((m, i) => ghost(m, X([168, 330, 418][i]), Y([1032, 1062, 1000][i]), Math.min(92, 44 + HG[m] * .17), i ? -1 : 1, UI.t + i * .7, 1, 1, frAu(m)));
  A.filter(q => TWMP[q[0]]).forEach(([id, ic_, t, d, f], i) => { const [a, b, hx, hy, hw, hh] = TWMP[id], lk = g1 && (id === 'v_ad' || id === 'v_co'), cx = X(a), cy = Y(b); x.font = '42px B,G'; const w = x.measureText(t).width + 128, pi = id === 'v_de' ? 'dex' : ic_; at(cx, cy, prS(id, .88) * (.6 + .4 * u), () => { sl('pill', -w / 2, -38, w, 76); if (lk) ic('lock', -w / 2 + 44, 0, 42); else if (pi === 'dex') x.drawImage(icon((S.tm || [])[0] || 'slime'), -w / 2 + 8, -36, 70, 70); else ic(pi, -w / 2 + 44, -4, 66); tb(t, 28, 0, 42, lk ? '#a9b8e0' : '#fff', 'center', w - 60); }); if (gr_ && !lk) otTag(id, cx, cy, tv_); if (d) dot(cx + w / 2 - 8, cy - 34, 'n'); hit(id, X(hx), Y(hy), hw * k, hh * ky, () => { snd('tap', .4); if (!lk) V3H = 0; f(); }); });
  const L0 = A.filter(q => !TWMP[q[0]] && !(g1 && /^v_(ti|of|sp|wy)$/.test(q[0]))), LB = KYO && L0.length > 6 ? L0.filter(q => /^v_(of|jo|ev)$/.test(q[0])) : [], L = L0.filter(q => !LB.includes(q)), w2 = Math.min(170, W / L.length), y2 = Math.min(yE + 76, H - (lo ? 224 : 268)); L.forEach(([id, i, t, d, f], q) => { const cx = W / 2 + (q - (L.length - 1) / 2) * w2; at(cx, y2, prS(id, .88) * (.7 + .3 * u), () => { ic(i, 0, 0, 84); tb(t, 0, 62, 34, '#fff', 'center', w2 - 6); }); if (d) dot(cx + 36, y2 - 34, 'n'); hit(id, cx - w2 / 2, y2 - 50, w2, 130, () => { snd('tap', .4); V3H = 0; f(); }); });
  /* 97판: 여덟 이름이 서로 붙어 안 읽혀(처음 본 눈) 셋은 아래 빈 풀밭으로 */ LB.forEach(([id, i, t, d, f], q) => { const cx = W - 62 - 122 * (LB.length - 1 - q), cy = H - (lo ? 112 : 134); at(cx, cy, prS(id, .88) * (.7 + .3 * u), () => { ic(i, 0, 0, 80); tb(t, 0, 60, 32, '#fff', 'center', 116); }); if (d) dot(cx + 34, cy - 32, 'n'); hit(id, cx - 60, cy - 48, 120, 128, () => { snd('tap', .4); V3H = 0; f(); }); });
  if (gr_ && nx_) otGoal(g1 ? A.filter(q => q[0] !== 'v_ad' && q[0] !== 'v_co') : A, nx_, lo);
  v3Rd('v3c', 'tri', '싸움으로', W / 2, lo ? H - 104 : H - 126, lo ? 52 : 62, 0, () => { V3H = 0; snd('tap', .3); }, 1); return 1;
}
/* 친구 창 안의 들판: 초록 바탕이 넓고 허전하다는 말(처음 본 눈)에. 「내 편」 방의 그림에서 단 언저리만 오려 쇠테 액자에 담는다 */
function wnMeadow(X, Y, w, h) { const im = WNK && bgImg('wild'); if (!im) return 0; const sw = im.width * .86, sh = sw * h / w, sx = im.width * .07, sy = im.height * .5 - sh * .62; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.drawImage(im, sx, sy, sw, sh, X, Y, w, h); x.restore(); sl('picf', X - 8, Y - 8, w + 16, h + 16); dkAdd(X, Y, w, h); return 1; }
