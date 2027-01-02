'use strict';
/* ── 86판: 상점은 한 줄로 내려가는 시장 탑 ──
   85판까지는 위 갈래 여섯, 옆 갈래 넷, 옆으로 넘기는 상품까지 세 겹이라 장비 값을 한 번에 하나만 볼 수 있었다. 공짜로 받는 셋도 갈래 셋에 흩어져 있었다(kit/shm86.py).
   회색 시험판(kit/lay_gray86.html): 같은 일 다섯에 17번 → 12번, 장비 넷의 값이 한눈에 1 → 4. 닐슨 노먼: 옆으로 넘기는 묶음은 대개 서너 장에서 멈추고, 견줄 것은 한 장에 둔다.
   층: 공짜와 추천 / 오늘 장터 / 뽑기 / 장비 / 성장과 지배자 / 패스 / 다이아 / 꾸미기. 상품의 큰 그림은 작은 아이콘으로 줄이지 않고 아치 창 안에 그대로 건다(챗GPT 86 상의: 상품의 위엄이 줄어드는 것이 가장 크게 잃는 것).
   값과 양과 확률은 안 바꿨다. 끄는 스위치 TWR = 0 */
let TWR = 1, TWO = null; const TK = W / 1024, TW = { y: 0, v: 0, to: null, max: 0, t: 0, dn: null, sig: '', cur: 'in', F: [] };
const TWR_ = { in: 'twin', day: 'stall', pull: 'bg_cave', gear: 'twgear', grow: 'twbook', pass: 'twpass', dia: 'vault', skin: 'robes' }, TWC = { twin: '#f3efe0', twgear: '#33507e', twbook: '#58b8a8', twpass: '#e06a68' };
const TWN = [['in', '공짜', 'gift'], ['day', '장터', 'p_box'], ['pull', '뽑기', 'mm'], ['gear', '장비', 'gx'], ['grow', '성장', 'r9'], ['pass', '패스', 'p_card'], ['dia', '다이아', 'dia9'], ['skin', '꾸미기', 'cape']];
const twNow = () => TWR && UI.p === 'shop' && !(UI.sh === 1 && UI.pg === 4) && !UI.twd, twTop = T => T + 214, twBot = () => H - 196 - 112;
/* 상품 창에 걸 그림은 창 크기로 한 번 구워 두고 큰 그림은 놓아준다(휴대폰 기억 공간: 큰 그림 하나 6MB, 구운 것 0.6MB) */
const TWP = {}, TWZ = { ice: [.5, .02, 1.02], armor: [.5, .05, 1], flame: [.5, 0, 1], legend: [.5, .03, 1.02], ring: [.5, .16, 1.2], myth: [.5, .16, 1.05], prime: [.5, .1, 1], steal: [.5, 0, 1.02], book: [.5, .08, 1.05], relic: [.5, .02, 1], forge: [.5, .16, 1.05], laur: [.5, .12, 1.25], daily: [.5, .06, 1], quiet: [.5, .08, 1], pass: [.44, .1, 1], season: [.5, .1, 1.1] };
function twArt(n, X, Y, w, h) {
  const k = n + '_' + Math.round(w) + '_' + Math.round(h); let c = TWP[k];
  if (!c) { const im = poImg(n); if (!im) { twPh(Y, h, (Object.values(POA).find(q => q[0] === n) || [0, '#6b8fd0'])[1], X, w); return 0; } const [cx, cy, z] = TWZ[n] || [.5, .08, 1], sw = im.width / z, sh = Math.min(im.height * (1 - cy), sw * h / w), s2 = sh * w / h, R = Math.max(.6, Math.min(1, K || 1)); c = TWP[k] = mk(Math.round(w * R), Math.round(h * R), g => { g.imageSmoothingQuality = 'high'; g.drawImage(im, Math.max(0, Math.min(im.width - s2, im.width * cx - s2 / 2)), im.height * cy, s2, sh, 0, 0, g.canvas.width, g.canvas.height); }); if (w < W * .6 && !(UI.s === 'pk')) { IM['po_' + n] = null; POLD[n] = 0; } }
  x.drawImage(c, X, Y, w, h); return 1;
}
const twStrip = (n, y0, y1, Y) => { const im = rmImg(n); if (!im) return 0; x.drawImage(im, 0, y0, 1024, y1 - y0, 0, Y, W, (y1 - y0) * TK + .6); return 1; };
/* 그림이 오기 전: 민무늬 색 대신 방 색의 돌벽 */
const twPh = (Y, h, c, X = 0, w = W) => { x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); wallB(Y - 128, h + 140, c, .6); x.restore(); };
const twBg = (n, y0, y1, Y) => { if (!rmImg(n)) twPh(Y, (y1 - y0) * TK, TWC[n] || RMC[n] || '#8fa6d8'); };
/* 옛 방(장터, 금고, 옷방)의 물건 자리를 그대로 쓰되 층의 높이에 맞춘다 */
const twIn = (key, n, y0, y1, Y, N, f) => { twBg(n, y0, y1, Y); twStrip(n, y0, y1, Y); TWO = { X: v => v * TK, Y: v => Y + (v - y0) * TK, k: TK, N: Y + (N - y0) * TK }; try { f(); } finally { TWO = null; } };
/* 상품 칸에 걸 것: 살 수 있는 것 먼저, 자리가 남으면 곧 열리는 것 */
function twL(L, x_) { const O = L.filter(pkOpen), C_ = L.filter(k => !O.includes(k) && /깨면|부터/.test(payP(1, k).can())), B = L.filter(k => !O.includes(k) && !C_.includes(k)); if (x_ !== undefined && O.length % 2 && !C_.length) O.push(x_); const A = [...O, ...C_, ...B], n = Math.max(4, Math.ceil(O.length / 2) * 2); return A.slice(0, Math.min(n, A.length - A.length % 2)); }
const twG = () => twL(PKJ.g, 0), twM = () => twL([...PKJ.m, 4]);
const twLo = () => H < 1700, twCut = () => Math.max(0, Math.min(250, ((twLo() ? 1330 : 1500) * TK - (twBot() - 16 - twTop(Math.max(16, H * .012)))) / TK));   /* 작은 화면에서는 값 단추까지 첫 화면에 들어오게 큰 창의 곧은 옆을 줄인다 */
const TWHT = {
  in: () => ((twLo() ? 1330 : 1500) - twCut()) * TK, day: () => 1310 * TK, pull: () => 1012,
  gear: () => twG().length / 2 * 1500 / 2 * TK, grow: () => twM().length / 2 * 1500 / 2 * TK + 650, pass: () => 1430 * TK, dia: () => 1015 * TK, skin: () => 1480 * TK + 1530 * TK + 14
};
/* 값 단추 하나: 못 사는 것은 까닭을 적는다 */
function twBuy(id, k, X, Y, w, h, z) { const no = payP(1, k).can(), lk = /깨면|부터/.test(no), f = () => { snd('tap', .3); if (no) return toast(no); plog('k', ['pk' + k, 'o']); pkGo(k); }; bt(id, no ? 'gray' : 'yel', X, Y, w, h, lk ? no.split(/ 깨면|부터/)[0] + (/깨면/.test(no) ? ' 깨면' : '부터') : no ? /일 남음/.test(no) ? no.split('. ')[1] || '쓰는 중' : '가졌어요' : k === 11 ? won(laurW()) : PKG[k][3], f, { z }); return [no, f]; }
/* 1층: 공짜 셋과 추천 하나 */
function twFin(Y) {
  const d = twCut(), Q = v => Y + (v > 900 ? v - d : v) * TK, L = recL(), id = L.length ? L[0] : 5, p = PKG[id], pw = poPw(id), ax = 128 * TK, aw = 774 * TK, a0 = Q(533), a1 = Q(1257); 
  twBg('twin', 0, (twLo() ? 1330 : 1500) - d, Y); twArt(POA[id][0], ax, a0, aw, a1 - a0); twStrip('twin', 0, 900, Y); twStrip('twin', 900 + d, twLo() ? 1330 : 1500, Y + 900 * TK);
  const q = dsD(), it = q.it[0], D = DSL[it[0]] || [1, '다이아'], fr = S.gf !== TD();
  [[rdDot(), () => { DMP[2].forEach(([a, b, v]) => dia(a * 58, -44 + b * 50, 31 * v)); }, '다이아 60', '주마다', () => rdGo(0)], [!q.b[0], () => cIc(D[0], 0, -56, 124), D[1] + ' ' + fmt(it[1]), '날마다', () => dsBuy(0)], [fr, () => mimic(0, 0, 14, 138, { n: 1 }), '뽑기 한 번', '날마다', () => doPull(1, true)]].forEach(([on, dr, t, w, f], i) => {
    const cx = [202, 512, 825][i] * TK, cy = Y + 302 * TK, go = () => on ? (plog('k', ['fr' + i, 'o']), f()) : (snd('no', .3), toast(i ? '오늘은 받았어요. 내일 또 와요' : '이번 주는 받았어요. 월요일에 또 와요'));
    at(cx, cy - (on ? Math.abs(Math.sin(UI.t * 3 + i)) * 9 : 0), prS('fr' + i, .93), () => { x.globalAlpha = on ? 1 : .42; dr(); x.globalAlpha = 1; if (!on) ic('p_ok', 0, -52, 76); });
    tb(t, cx, Y + 112 * TK, 34, on ? '#fff' : '#d8e2f6', 'center', 250); if (on) { bt('fr' + i, 'blue', cx - 112, Y + 338 * TK, 224, 74, i ? '오늘 받기' : '이번 주 받기', go, { z: 36, pulse: 1 }); hit('fr' + i, cx - 124, Y + 90 * TK, 248, 290, go); } else { tb(i ? '내일 또 와요' : '월요일에 또', cx, Y + 378 * TK, 34, '#fff'); hit('fr' + i, cx - 124, Y + 90 * TK, 248, 280, go); }
  });
  /* 추천: 큰 창 하나 */
  const lo = twLo(), yn = a1 - (lo ? 258 : 236), no = payP(1, id).can(), go = () => { snd('tap', .3); if (no) return toast(no); pkGo(id); }; fgT(p[5], ax + 26, yn - 78, 33); tb(p[1], ax + 24, yn, 84, '#fff', 'left', aw - 60);
  if (pw) { x.font = '38px B,G'; const s = '전투력 ' + fmt(pw[0]), w = x.measureText(s).width; tb(s, ax + 26, yn + 68, 38, '#fff', 'left'); arI(ax + 26 + w + 38, yn + 68, 50); tb(fmt(pw[1]), ax + w + 100, yn + 68, 50, YE, 'left', 200); { x.font = '50px B,G'; const w2 = x.measureText(fmt(pw[1])).width; tb(poPick(id), ax + w + 118 + w2, yn + 70, 32, '#fff', 'left', aw - w - w2 - 130); } } else tb(p[2], ax + 26, yn + 68, 36, '#fff', 'left', aw - 60);
  const B = lo ? [] : SHN[id] || []; B.forEach(([i, t], j) => { const cx = ax + aw * (j + .5) / B.length; qfr(qfOf(i), cx, a1 - 96, 96); gxIc(id, i, cx, a1 - 98, 68); tb(t, cx, a1 - 26, 30, '#fff', 'center', aw / B.length - 12); });
  bt('tw1', no ? 'gray' : 'red', lo ? ax + 16 : 60, lo ? a1 - 134 : Q(1332), lo ? aw - 32 : W - 120, lo ? 120 : 128, no ? '쓰는 중' : p[3], go, { z: 62, pulse: !no }); hit('tw1', ax, a0, aw, a1 - a0, go);
}
const poPick = id => { const q = PKG_[id]; return !q ? '' : !q[3] && (!q[2] || q[2].length > q[1]) ? ['', '하나', '둘', '셋'][q[1]] + ' 고르면 예상' : '예상'; };
/* 3층: 뽑기 괴물의 굴 */
function twFpull(Y) {
  mmLoad(); gnLoad(); const im = bgImg('cave'), h = TWHT.pull(), free = S.gf !== TD(), lv = gLv(), nx = GLV[lv + 1], ny = Y + 640, w = Math.min(600, 560 * mmG(lv)), X = W * .57, t = UI.t % 4.6, bite = UI.mb && UI.t - UI.mb < .3 && UI.t >= UI.mb, yawn = !bite && t > 3.7 && t < 4.15, q = bite ? .16 * Math.sin((UI.t - UI.mb) / .3 * Math.PI) : .018 * Math.sin(UI.t * 2.6) + (yawn ? -.03 : 0); 
  if (im) { const k = W / im.width; x.drawImage(im, 0, 470, im.width, h / k, 0, Y, W, h); } else twPh(Y, h, '#8a5ad0');
  tb('장비 뽑기 ' + (lv + 1) + '단계', W / 2, Y + 58, 52); tb(nx ? nx - S.gn + '번 더 뽑으면 괴물이 자라고 확률이 올라요' : '가장 큰 괴물이에요. 확률도 가장 높아요', W / 2, Y + 112, 34, YE, 'center', W - 60);
  mimic(bite ? 1 : yawn ? 2 : 0, X, ny + 14, w, { q, r: yawn ? 0 : .008 * Math.sin(UI.t * 2.6) }); mmKn(Math.max(96, X - w * .5 - 90), ny + 26, Math.min(300, w * .56)); hit('mm', X - w * .46, ny - w * .8, w * .92, w * .8, () => { UI.mb = UI.t; snd('hit', .5, .8); });
  const gy = Y + 690, by = Y + 838; sl('rowL', 14, gy, W - 28, 128); mmPity(36, gy + 38, 0); bt('odds', 'gray_', W - 238, gy + 16, 210, 96, '확률 보기', () => { snd('tap', .3); UI.odds = 2; }, { z: 32 });
  bt('g1', 'blue', 20, by, 390, 138, free ? '공짜로 한 번' : '', () => doPull(1, free), { z: 44, pulse: free }); bt('g10', 'red', 426, by, 418, 138, '', () => doPull(10), { z: 44, pulse: S.dia >= GC * 10 }); const pr = (X, n) => { tb(n + '번', X - 74, by + 66, 46); dia(X + 14, by + 64, 24); tb(GC * n, X + 48, by + 66, 42, S.dia >= GC * n ? '#fff' : '#ffb0a0', 'left'); }; if (!free) pr(216, 1); pr(636, 10);
}
/* 4층과 5층: 아치 창 둘씩 */
const TWA = { twgear: [[[60, 82, 422, 464], [544, 82, 422, 464], 592, 726], [[60, 806, 422, 464], [544, 806, 422, 464], 1319, 1456]], twbook: [[[104, 144, 344, 404], [582, 144, 344, 404], 595, 728], [[104, 862, 344, 412], [582, 862, 344, 412], 1320, 1457]] };
function twWin(n, key, L, Y, pre) {
  const top = twTop(16), bot = twBot();
  for (let r = 0; r < L.length / 2; r++) { const o = r % 2, y0 = o ? 735 : 0, y1 = o ? 1500 : 735, Yr = Y + r * 750 * TK, G_ = TWA[n][o]; if (Yr > bot || Yr + 750 * TK < top - 120) continue; const V = v => Yr + (v - y0) * (750 / (y1 - y0)) * TK; if (!rmImg(n)) twPh(Yr, 750 * TK, TWC[n]);
    [0, 1].forEach(j => { const id = L[r * 2 + j], [a, b, c, d] = G_[j]; id !== undefined && twArt(POA[id][0], a * TK, V(b), c * TK, V(b + d) - V(b)); }); const im = rmImg(n); if (im) x.drawImage(im, 0, y0, 1024, y1 - y0, 0, Yr, W, 750 * TK + .6);
    [0, 1].forEach(j => { const id = L[r * 2 + j]; if (id === undefined) return; const [a, b, c, d] = G_[j], cx = (a + c / 2) * TK, w = c * TK, yb = V(b + d), pw = poPw(id), s = SH2[id] || [PKG[id][2]], pid = pre + id, py = V(G_[2]) + 5, ph = V(G_[3]) - V(G_[2]) - 10, bw = (n === 'twgear' ? 404 : 396) * TK, [no, f] = twBuy(pid, id, cx - bw / 2, py, bw, ph, 46);
      at(cx, yb, prS(pid, .97), () => { tb(PKG[id][1], 0, s[1] ? -98 : -66, 42, YE, 'center', w - 12); s.forEach((t, i) => tb(t, 0, (s[1] ? -56 : -26) + i * 34, 31, '#fff', 'center', w - 14)); if (pw && !no) { const u = Math.round((pw[1] / pw[0] - 1) * 100); if (u > 0) fgT('전투력 ' + (poPick(id) === '예상' ? '' : '최대 ') + '+' + u + '%', -w / 2 + 8, -118 - 32 + (s[1] ? 0 : 30), 29); } if (no && /깨면|부터/.test(no)) ic('lock', 0, -(V(b + d) - V(b)) * .56, 92); });
      hit(pid, a * TK, V(b), w, yb - V(b), f); });
  }
}
/* 5층 끝: 지배자의 방. 두 왕이 서 있다 */
function twKing(Y) {
  const im = rmImg('king'), h = 650; if (im) x.drawImage(im, 0, 330, 1024, h / TK, 0, Y, W, h); else twPh(Y, h, RMC.king); snLoad(1); const rdy = ldImg() && thImg(), s = ldS();
  [0, 1].forEach(q => { const cx = [228, 636][q], go = () => { snd('tap', .4); UI.sh = 1; UI.pg = 4; UI.kg = q; UI.t = 0; TW.sig = ''; }; if (rdy && capeImg(q ? 'h_big' : 'k_big')) { LGV = q; SNV = 3 + q; try { shadow(cx, Y + 466, 104, .34); bigK(cx + 6, Y + 470, 300); } finally { LGV = SNV = null; } } tb(LDN[q], cx, Y + 502, 42, q ? YE : '#f0dcff', 'center', 380); tb(s.o[q] ? '가졌어요' : won(ldPrice(q)), cx, Y + 542, 32, '#fff', 'center', 300); bt('kg' + q, 'blue', cx - 140, Y + 562, 280, 76, '구경하기', go, { z: 36 }); hit('kg' + q, cx - 190, Y + 100, 380, 420, go); });
  tb('지배자의 방', W / 2, Y + 50, 52, YE, 'center', 520);
}
/* 6층: 패스. 날마다 받는 셋은 창에, 닿으면 받는 셋은 돌 위에 */
function twFpass(Y) {
  twBg('twpass', 0, 1430, Y); [5, 6, 11].forEach((id, i) => twArt(POA[id][0], [60, 379, 702][i] * TK, Y + 100 * TK, 270 * TK, 664 * TK)); twStrip('twpass', 0, 1050, Y); twStrip('twpass', 1060, 1440, Y + 1050 * TK);
  [5, 6, 11].forEach((id, i) => { const cx = [194, 514, 836][i] * TK, w = 262 * TK, yb = Y + 760 * TK, s = { 5: ['날마다 100개', '빠르게 보기도'], 6: ['날마다 150개', '28일 동안'], 11: ['날마다 60개', '광고도 없애요'] }[id], [, f] = twBuy('tp' + id, id, cx - 134 * TK, Y + 820 * TK, 268 * TK, 122 * TK, 40); at(cx, yb, prS('tp' + id, .97), () => { tb(PKG[id][1], 0, -98, 40, YE, 'center', w); s.forEach((t, j) => tb(t, 0, -56 + j * 34, 31, '#fff', 'center', w - 8)); }); hit('tp' + id, cx - w / 2, Y + 100 * TK, w, 660 * TK, f); });
  const P_ = Y + (1050 + 1268 - 1060) * TK; tb('목표에 닿을 때마다 받는 길', W / 2, P_ - 172, 36, '#fff', 'center', 600);
  GPV().slice(0, 3).forEach((q, i) => { const cx = [191, 513, 835][i] * TK, n = gpCan(q), go = () => { snd('tap', .4); UI.twd = 'gp' + GPS.indexOf(q); UI.t = 0; UI.poT = -9; }; at(cx, P_ - 6 - (n > 0 ? Math.abs(Math.sin(UI.t * 3 + i)) * 8 : 0), prS('gw' + i, .94), () => gpArt(i, 0, -62, 158)); tb(q[1], cx, P_ + 62, 38, '#fff', 'center', 262); tb(n > 0 ? '공짜 ' + n + '칸 받기' : gpOwn(q[0]) ? '함께 받는 중' : q[3], cx, P_ + 108, 34, n > 0 ? '#8dffb4' : YE, 'center', 262); if (n > 0) dot(cx + 78, P_ - 132, 't'); hit('gw' + i, cx - 134, P_ - 150, 268, 290, go); });
}
const twDraw = {
  in: twFin, day: Y => twIn('shop.today', 'stall', 60, 1370, Y, 1215 + 124 / TK, () => scToday(Y)), pull: twFpull, gear: Y => twWin('twgear', 'shop.packs', twG(), Y, 'tg'), grow: Y => { const L = twM(), h = L.length / 2 * 750 * TK; twWin('twbook', 'shop.grow', L, Y, 'tm'); twKing(Y + h); }, pass: twFpass,
  dia: Y => twIn('shop.dia', 'vault', 330, 1345, Y, 1500, () => scDia(Y)),
  skin: Y => { const h = 1480 * TK; twIn('shop.skin', 'robes', 40, 1520, Y, 1262 + 304 / TK, () => scSkin(Y)); if (Y + h < H) { SNV = -1; try { { const q = rmImg('dress'); if (q) x.drawImage(q, 0, 1490, 1024, 40, 0, Y + h + 14 + 1476 * TK, W, 62 * TK); } twIn('shop.look', 'dress', 56, 1536, Y + h + 14, 1474 + 92 / TK, () => scLook(Y + h + 22)); sl('rail', -10, Y + h - 22, W + 20, 46); } finally { SNV = null; } } }
};
/* 층 자리 */
function twLay() { let y = 0; TW.F = TWN.map(([k]) => { const h = TWHT[k](), o = { k, y, h }; y += h + 26; return o; }); TW.max = Math.max(0, y - 8 - (twBot() - twTop(Math.max(16, H * .012)))); }
const twGo = (k, now) => { twLay(); const f = TW.F.find(q => q.k === k), y = Math.min(TW.max, f.y + (k === 'skin' && UI.lk ? 1480 * TK : k === 'pull' ? Math.max(0, 992 - (twBot() - 14 - twTop(Math.max(16, H * .012)))) : 0)); TW.v = 0; if (now) { TW.y = y; TW.to = null; } else TW.to = y; TW.cur = k; };
/* 다른 화면이 상점의 어느 칸을 열라고 했는지 */
const twSig = () => [UI.sh, UI.pg, UI.lk].join(), twWant = () => UI.sh === 0 ? 'pull' : UI.sh === 4 ? 'day' : UI.sh === 5 ? 'pass' : UI.sh === 2 ? 'dia' : UI.sh === 3 ? 'skin' : UI.pg === 6 ? 'gear' : UI.pg === 7 ? 'grow' : 'in';
const twSet = k => { [UI.sh, UI.pg] = { in: [1, 5], day: [4, 5], pull: [0, 5], gear: [1, 6], grow: [1, 7], pass: [5, 5], dia: [2, 5], skin: [3, 5] }[k]; TW.sig = twSig(); };
function scTower(T) {
  if (UI.sh === undefined) { UI.sh = 1; UI.pg = 5; } if (TW.sig !== twSig()) { twGo(twWant(), 1); TW.sig = twSig(); } capeScan(); twLay(); UI.poN = 0;
  const dt = Math.max(0, Math.min(.05, UI.t - TW.t)); TW.t = UI.t;
  if (TW.to !== null) { TW.y += (TW.to - TW.y) * Math.min(1, dt * 11); if (Math.abs(TW.to - TW.y) < 1) { TW.y = TW.to; TW.to = null; } } else if (!TW.dn && Math.abs(TW.v) > 4) { TW.y += TW.v * dt; TW.v *= Math.pow(.03, dt); }
  if (!TW.dn) { if (TW.y < 0) { TW.y += (0 - TW.y) * Math.min(1, dt * 14); TW.v = 0; if (TW.y > -1) TW.y = 0; } else if (TW.y > TW.max) { TW.y += (TW.max - TW.y) * Math.min(1, dt * 14); TW.v = 0; if (TW.y < TW.max + 1) TW.y = TW.max; } }
  const y0 = twTop(T), y1 = twBot(), Y0 = y0 - TW.y;
  /* 지금 있는 층 */
  const mid = TW.y + (y1 - y0) * .42, f = TW.F.filter(q => q.y <= mid).pop() || TW.F[0]; if (TW.to === null) { const lk = f.k === 'skin' && mid > f.y + 1480 * TK ? 1 : 0; if (TW.cur !== f.k || (UI.lk || 0) !== lk) { TW.cur = f.k; UI.lk = lk; twSet(f.k); } } const ci = TWN.findIndex(q => q[0] === TW.cur); x.save(); x.beginPath(); x.rect(0, y0 - 30, W, y1 - y0 + 60); x.clip();
  /* 지금 있는 층을 맨 나중에 그린다(짜임 관문이 그 층의 단추와 상자를 센다) */
  const FL = TW.F.map((q, i) => [q, i]).filter(([q]) => Y0 + q.y <= y1 && Y0 + q.y + q.h >= y0 - 30).sort((a, b) => (a[0].k === TW.cur) - (b[0].k === TW.cur)); FL.forEach(([q, i]) => { const Y = Y0 + q.y; if (window.__REC && q.k === TW.cur) __REC.push(['room', 'shop.tower', q.k === 'skin' && UI.lk ? 'dress' : q.k === 'grow' && mid > q.y + q.h - 650 ? 'king' : TWR_[q.k]]); x.save(); twDraw[q.k](Y); x.restore(); x.globalAlpha = 1; if (i) sl('rail', -10, Y - 36, W + 20, 46); }); x.restore(); twTrim(y0, y1);
  wallB(-60, y0 + 48, KYO ? '#d2577c' : '#4d86d6', KYO ? .34 : .3); sl('rail', -10, y0 - 22, W + 20, 40); head('상점', T); tb((ci + 1) + '층 ' + ['공짜와 추천', '오늘 장터', '뽑기 굴', '무기고', '서재', '패스의 방', '다이아 금고', '옷방'][ci], W - 40, T + 158, 46, YE, 'right', 420);
  /* 아래 선반에 올라앉은 층의 물건 여덟: 누르면 그 층으로 */
  x.save(); x.beginPath(); x.rect(0, y1 + 4, W, H - y1); x.clip(); wallB(y1 - 128, KYO ? H - y1 + 140 : 330, KYO ? '#d2577c' : '#4d86d6', KYO ? .34 : .3); x.restore(); sl('rail', -10, y1 - 14, W + 20, 36);   /* 성벽 톱니가 상품을 64만큼 가리던 것을 뺌(처음 본 눈) */ const cw = W / 8;
  TWN.forEach(([k, n, i], j) => { const on = k === TW.cur, X = cw * (j + .5), Y = y1 + (on ? 34 : 44), z = on ? 86 : 66; at(X, Y, prS('tw_' + k, .9), () => { if (on) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6; x.drawImage(glow('#fff2b0'), -z, -z, z * 2, z * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } if (i === 'mm') { mimic(0, 0, z * .5, z * 1.02, { n: 1 }); } else if (i === 'gx') ic(gic({ s: 0, e: GXE(), g: 6 }), 0, 0, z); else if (i === 'cape') x.drawImage(capeTh(S.cape || 5), -z * .72, -z * .54, z * 1.44, z * 1.08); else ic(i, 0, 0, z); }); tb(n, X, y1 + 92, 31, on ? YE : '#fff', 'center', cw - 4); if ({ in: rdDot() || !dsD().b[0] || S.gf !== TD(), pass: gpDot(), skin: S.cpN > 0 }[k]) dot(X + 34, y1 + 14, 't'); hit('tw_' + k, X - cw / 2, y1 - 6, cw, 118, () => { snd('tap', .4); UI.lk = 0; twGo(k); twSet(k); }); });
}
/* 누르는 자리를 보이는 만큼만 남긴다: 위 띠와 아래 선반 뒤에 숨은 단추가 눌리지 않게. 반 넘게 숨은 것은 뺀다 */
function twTrim(y0, y1) { HIT = HIT.filter(h => { const a = Math.max(h[1], y0), b = Math.min(h[1] + h[3], y1 - 12), v = b - a; if (v < Math.min(70, h[3] * .5)) return false; h[1] = a; h[3] = v; return true; }); }
/* 첫 화면이 뜬 뒤 탑의 방 그림을 하나씩, 상점에 들어오면 창에 걸 상품 그림을 하나씩 미리 받아 굽는다 */
{ let i = 0; setInterval(() => { if (!ready || !TWR) return; const n = Object.keys(TWC).find(k => !RMQ[k]); if (n && Object.keys(RMC).every(k => RMQ[k])) return void rmImg(n); if (UI.p !== 'shop' || !IM.rm_twin) return; const L = [...[...twG(), ...twM()].map(k => POA[k][0]), 'pass', 'season', 'laur'].filter(q => !Object.keys(TWP).some(k => k.startsWith(q + '_'))); if (L.length && !(POLD[L[0]] && !IM['po_' + L[0]])) poImg(L[0]); }, 350); }
/* 성장 패스 하나를 크게 */
function twPass(T) { poView(T + 250, [UI.twd], 9, 'shop.pass'); topBar(T); rb('back', arrow(-1), 60, T + 158, 42, () => { snd('tap', .3); UI.twd = ''; UI.t = 0; }); tb('패스', 122, T + 157, 58, '#fff', 'left', 330); }
{ const s0 = scShop; scShop = function (T) { if (!TWR) return s0(T); TW.in = 1; if (UI.twd) return twPass(T); if (UI.sh === 1 && UI.pg === 4) { TW.sig = ''; return s0(T); } scTower(T); }; const r0 = room; room = function (...a) { return TWO || r0(...a); }; }
/* 상점을 나가면 큰 패스 화면을 닫는다 */
{ const u0 = update; update = function (dt) { u0(dt); if (UI.p !== 'shop') { UI.twd = ''; if (TW.in) { TW.in = 0; TW.sig = ''; UI.sh = UI.pg = undefined; UI.lk = 0; } } }; }
/* 손가락으로 밀기: 14 넘게 움직이면 누름이 아니라 밀기로 친다 */
{
  const on = () => twNow() && !UI.s && !UI.odds, sc = () => W / cv.clientWidth;
  addEventListener('pointerdown', e => { TW.dn = on() ? { y: e.clientY, x: e.clientX, l: e.clientY, t: performance.now(), m: 0, v: 0 } : null; if (TW.dn) { TW.dn.st = Math.abs(TW.v) > 260; TW.v = 0; if (TW.to !== null) TW.to = null; } }, true);
  addEventListener('pointermove', e => { const d = TW.dn; if (!d) return; const k = sc(); if (!d.m && Math.abs(e.clientY - d.y) * k < 14 * 1.6) return; if (!d.m) { d.m = 1; d.l = e.clientY; PR = null; } const q = (d.l - e.clientY) * k, n = performance.now(), o = TW.y < 0 || TW.y > TW.max ? .35 : 1; TW.y += q * o; d.v = d.v * .5 + q / Math.max(4, n - d.t) * 500; d.l = e.clientY; d.t = n; }, true);
  addEventListener('pointerup', () => { const d = TW.dn; TW.dn = null; if (!d) return; if (d.m || d.st) { PR = null; if (performance.now() - d.t < 90) TW.v = Math.max(-5200, Math.min(5200, d.v)); } }, true); addEventListener('pointercancel', () => { TW.dn = null; }, true);
  addEventListener('wheel', e => { if (on()) { TW.to = null; TW.v = 0; TW.y = Math.max(0, Math.min(TW.max, TW.y + e.deltaY * sc())); } }, { passive: true });
}
