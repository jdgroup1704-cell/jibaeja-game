'use strict';
/* ── 41판: 사고 싶은 것 (12-26 11:47 대표님 「유료들이 왜 이리 없어. 뭐 이리 싸. 유료도 현질의 그 재미들이 있어야 되는 거 아니야」) ──
   잰 까닭: 꾸러미가 1,100~11,000원이고 거의 다이아를 묶어 파는 것이었다. 사도 싸움이 달라 보이는 것이 없었다.
   챗GPT와 정한 것: 비싼 것을 늘리기보다 사고 싶은 것을 늘린다. 모습은 사기 전에 세 판을 입어 본다. 보물길은 여섯 칸(모두 15,300원)이고 전체 값과 든 것을 처음부터 다 보인다. 큰 꾸러미는 원하는 장비를 고른다.
   안 따른 것: 「모습에 힘을 붙이지 마라」 → 망토와 똑같이 하나에 0.5%(12-24 대표님 「아바타 사면 뭐가 쎄지고」). 진짜 결제는 꺼져 있다(SHOP.pay).
   갑옷 층은 art/k_*.webp(kit/armor.py 가 기사 그림에서 갑옷과 칼날만 뽑음). 새 그림을 사지 않았다 */
const SNK = [
  { n: '불꽃 기사', w: 0, p: '12,000원', c: '#ff7a3a', c2: '#ffd27a', cape: '#4b4570', d: '칼끝마다 불꽃이 따라붙어요', d2: '질주하면 불길이 남아요', m: 2, h: [[0, 60, 6, 40], [.45, 170, 24, 30], [.7, 255, 92, 30], [.88, 255, 176, 60], [1, 255, 244, 190]], r: [[0, 24, 16, 78], [.3, 128, 18, 62], [.5, 222, 38, 48], [.68, 255, 98, 56], [.86, 255, 190, 104], [1, 255, 246, 222]] },
  { n: '황금 용 기사', w: 1, p: '29,000원', c: '#ffc93a', c2: '#fff3b0', cape: '#e02f50', d: '빼앗을 때 황금 용이 솟아요', d2: '변신하면 언제나 큰 황금 용', m: 3, r: [[0, 40, 24, 90], [.3, 170, 74, 60], [.45, 232, 134, 24], [.62, 255, 190, 40], [.82, 255, 228, 96], [1, 255, 252, 220]] },
  { n: '별빛 기사', w: 2, p: '12,000원', c: '#b8a0ff', c2: '#e8e0ff', cape: '#e264ff', d: '벨 때마다 별이 흩어져요', d2: '협공하면 별똥별이 떨어져요', m: 1, h: [[0, 60, 30, 90], [.45, 190, 110, 60], [.7, 255, 204, 90], [.88, 255, 238, 150], [1, 255, 255, 236]], r: [[0, 22, 10, 80], [.3, 62, 22, 150], [.5, 104, 52, 222], [.68, 150, 92, 255], [.86, 214, 178, 255], [1, 255, 250, 255]] },
  /* 44판: 지배자 둘(lord.js). 꾸미기 쪽에는 안 보이고 꾸러미의 「지배자」에서만 */
  { n: '흑룡 지배자', w: 1, p: '', c: '#8a4cff', c2: '#d8c0ff', cape: '#3a1a8a', d: '', d2: '', m: 5, h: [[0, 20, 10, 60], [.45, 60, 34, 140], [.7, 122, 78, 224], [.88, 190, 160, 255], [1, 246, 240, 255]], r: [[0, 8, 6, 26], [.42, 20, 16, 48], [.7, 48, 40, 100], [.86, 84, 72, 164], [.95, 150, 138, 214], [1, 236, 230, 255]] },
  { n: '천상의 군주', w: 1, p: '', c: '#ffe08a', c2: '#fff6d8', cape: '#f4f6ff', d: '', d2: '', m: 3, h: [[0, 120, 84, 30], [.45, 226, 176, 70], [.7, 255, 224, 130], [.88, 255, 244, 196], [1, 255, 255, 246]], r: [[0, 60, 52, 110], [.3, 196, 140, 52], [.55, 240, 176, 60], [.74, 255, 214, 110], [.88, 255, 244, 214], [1, 255, 255, 255]] }];
let SNV = null;   /* 미리 보기에서 잠깐 입혀 보는 모습 */
const snS = () => S.sn || (S.sn = { o: [0, 0, 0], on: -1, t: null, d: '' }), snOn = () => SNV !== null ? SNV : !S.sn ? -1 : S.sn.t ? S.sn.t.i : S.sn.on, snC = (i, c) => snOn() === i ? SNK[i].c : c, snM = d => { const n = snOn(); return n < 0 ? d : SNK[n].m; };
/* 갑옷 색: 회색 층의 밝기를 색 띠로 바꾼다. 칸마다 한 번 만들어 망토와 같은 곳(CPC)에 담는다 */
const SNRp = R => { if (!R) return 0; const o = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { const v = i / 255, k = Math.max(1, R.findIndex(a => a[0] >= v)), a = R[k - 1], b = R[k], f = (v - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c++) o[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; } return o; }, SNR = SNK.map(q => SNRp(q.r)), SNH = SNK.map(q => SNRp(q.h));
function cpPut(ky, q) { while (CPA > 7.5e6 && CPC.size) { const k0 = CPC.keys().next().value, o = CPC.get(k0); CPA -= o.width * o.height; CPC.delete(k0); } CPC.set(ky, q); CPA += q.width * q.height; return q; }
function armor(s, sx, sy, sw, sh, dx, dy, dw, dh, n, g_ = x, w_ = 'k_') {   /* w_: k_ 갑옷과 칼, h_ 머리카락 */
  const L = capeImg(w_ + s); if (!L) return; const ky = w_ + s + sx + '_' + sy + '_' + n; let q = CPC.get(ky);
  if (!q) { const z = s === 'big' ? 1 : .5, k = s === 'big' ? .62 : .5, w = Math.ceil(sw * k), h = Math.ceil(sh * k), T = (w_ === 'h_' ? SNH : SNR)[n]; q = cpPut(ky, mk(w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(L, sx * z, sy * z, sw * z, sh * z, 0, 0, w, h); const D = g.getImageData(0, 0, w, h), d = D.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const v = d[i] * 3; d[i] = T[v]; d[i + 1] = T[v + 1]; d[i + 2] = T[v + 2]; } g.putImageData(D, 0, 0); })); }
  g_.drawImage(q, dx, dy, dw, dh);
}
/* 기사 위에 갑옷과 망토를 덧그린다(ui.js kn, menu.js bigK 가 부른다) */
function snDress(s, a, ci, g_ = x) { const n = snOn(); if (n >= 0) { armor(s, ...a, n, g_); if (SNH[n]) armor(s, ...a, n, g_, 'h_'); } const c = n >= 0 ? SNK[n].cape : ci; if (c) cape(s, ...a, c, g_); }
/* 그림자 기사: 그 모습의 색으로 물든 그림자 */
function knT(s, f, c, al) { const r = M[s][Math.min(f | 0, M[s].length - 1)], ky = 't' + s + r[0] + '_' + r[1] + c; let q = CPC.get(ky); if (!q) q = cpPut(ky, mk(Math.ceil(r[2] / 2), Math.ceil(r[3] / 2), g => { g.drawImage(IM[s], r[0], r[1], r[2], r[3], 0, 0, r[2] / 2, r[3] / 2); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, r[2], r[3]); })); x.globalAlpha = al; x.drawImage(q, (r[4] - 265) * KS, (r[5] - M.ay) * KS, r[2] * KS, r[3] * KS); }
/* 입은 모습의 층 여덟을 미리 받는다(입기 전에는 받지 않는다) */
function snLoad(big) { capeLoad(1); (big ? ['big'] : ['big', 'idle', 'run', 'slash']).forEach(s => { capeImg('k_' + s); capeImg('h_' + s); }); }
const knS = (s, f, al) => { const n = snOn(); n < 0 ? kn(s, f, WH[s], al) : knT(s, f, SNK[n].c, al); };
/* ── 싸움에서 보이는 것 ── */
/* 몸을 감싸는 기운: 서 있기만 해도 누구인지 보이게(챗GPT 채점: 불꽃 7점, 별빛 6점 「색만 바꾼 것처럼 보인다」). 기사보다 먼저 그린다 */
function snAura(X, Y, k, t) {
  const n = snOn(); if (n < 0 || shNow() || !capeImg('k_idle') && !capeImg('k_big')) return; const c = SNK[n].c; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 + .1 * Math.sin(t * 5); x.drawImage(glow(c), X - 190 * k, Y - 270 * k, 380 * k, 340 * k); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  if (!n) { for (const [dx, w, o] of [[-62, 150, 0], [54, 130, .5], [-8, 190, .27]]) { const p = .29 + .36 * ((t * 1.15 + o) % 1); fxCel({ n: 'fire', X: X + dx * k, Y: Y + 6 * k, w: w * k, s: 1 }, p, 1 - p); } }
  else if (n === 1) for (let i = 0; i < 6; i++) { const u = (t * .7 + i / 6) % 1; fxSns({ X: X + Math.sin(i * 2.4 + t) * 96 * k, Y: Y - 10 * k - u * 250 * k, r: 15 * k, c: '#ffe36a' }, u, Math.sin(u * Math.PI)); }
  else if (n > 2) ldAura(n, X, Y, k, t);
  else for (let i = 0; i < 4; i++) { const a = t * 1.7 + i * 1.571; fxSns({ X: X + Math.cos(a) * 122 * k, Y: Y - 104 * k + Math.sin(a) * 46 * k, r: (19 + 7 * Math.sin(a)) * k, c: i % 2 ? '#ffe98a' : '#d0a0ff' }, .2, 1); }
  x.globalAlpha = 1;
}
/* 금빛이 몸을 따라 흐르는 띠: 비스듬한 띠 안에서만 한 번 더 밝게 그린다 */
function snSheen(id, X, Y, h, q, t, al, dr) { const u = (t * .55) % 1.35, bx = X - h * .9 + u * h * 1.8; x.save(); x.beginPath(); x.moveTo(bx - h * .1, Y + 40); x.lineTo(bx + h * .1, Y + 40); x.lineTo(bx + h * .42, Y - h * 1.5); x.lineTo(bx + h * .22, Y - h * 1.5); x.closePath(); x.clip(); x.globalCompositeOperation = 'lighter'; ghost(id, X, Y, h, q, t, .42 * al, dr, 1); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
function snCut(X, Y, D, L) {   /* 큰 베기마다 */
  if (S.look === 4) gdCut(X, Y, D); const n = snOn(); if (n < 0) return; const m = L[0], mx = m ? m.X + m.kx : X + 190 * D, my = m ? m.Y : Y;
  if (n > 2) return ldCut(n, X, Y, D, mx, my); if (n === 0) { cel('fire', mx, my + 12, 210, { l: .46 }); for (let i = 0; i < 6; i++) FX.push({ k: 'sne', X: X + D * (60 + i * 34), Y: Y - 40 - i * 22, vx: D * rnd(120, 420), vy: rnd(-420, -120), r: rnd(9, 18), c: i % 2 ? '#ffd27a' : '#ff6a3a', l: rnd(.3, .55), m: .55 }); }
  else if (n === 1) { rayb('#ffd84a', mx, my - 70, 240, .3); for (let i = 0; i < 5; i++) FX.push({ k: 'sns', X: mx + rnd(-90, 90), Y: my - rnd(20, 170), r: rnd(12, 22), c: '#ffe36a', l: .4, m: .4, d: i * .03 }); }
  else for (let i = 0; i < 7; i++) FX.push({ k: 'sns', X: mx + rnd(-50, 50), Y: my - 90 + rnd(-50, 50), vx: rnd(-380, 380), vy: rnd(-420, 160), r: rnd(18, 32), c: i % 2 ? '#fff0a8' : '#c89aff', l: .5, m: .5 });
}
function snSteal(m) {   /* 빼앗는 순간(빼앗는 장면이 끝난 뒤) */
  if (snOn() !== 1 || wyL(1)) return; FX.push({ k: 'soul', id: 'drag', au: 1, X: P.X - 120 * P.dir, Y: P.Y - 6, h: 520, d: 0, l: 1.05, m: 1.05, dr: P.dir }); snd('mon', .5, .55); G.shake = Math.max(G.shake, 20); shine('#ffc93a', P.X, P.Y - 120, 460, .5);
}
const snFire = (X, Y, w, l) => FX.push({ k: 'snb', n: 'fire', X, Y, w, s: 1, l, m: l, bk: 1 }), fxSnb = (f, p, q) => { if (!shNow()) fxCel(f, p, q); x.globalAlpha = 1; };
function snStar(X, Y, n = 3) { for (let i = 0; i < n; i++) { const X1 = X + (i - (n - 1) / 2) * 90, Y1 = Y - 20 + (i % 2) * 34; FX.push({ k: 'snf', X: X1, Y: Y1, r: 66, l: .34, m: .34, d: i * .06 }); later(.34 + i * .06, () => { boomAt(X1, Y1 - 30, 150, '#c080ff', .3); FX.push({ k: 'ring', X: X1, Y: Y1 - 20, r: 190, c: '#c080ff', l: .3, m: .3 }); for (let j = 0; j < 4; j++) FX.push({ k: 'sns', X: X1, Y: Y1 - 40, vx: rnd(-320, 320), vy: rnd(-380, -60), r: rnd(20, 34), c: '#e8e0ff', l: .45, m: .45 }); G.shake = Math.max(G.shake, 14); }); } }
function star5(X, Y, r, a) { x.beginPath(); for (let i = 0; i < 10; i++) { const g = a + i * Math.PI / 5 - Math.PI / 2, R = i % 2 ? r * .46 : r; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(g) * R, Y + Math.sin(g) * R); } x.closePath(); }
function fxSns(f, p, q) { const r = f.r * (q > .8 ? (1 - q) * 5 : 1); x.globalAlpha = Math.min(1, q * 2.4); x.fillStyle = NAVY; star5(f.X, f.Y, r + 5, G.t * 3 + f.r); x.fill(); x.fillStyle = f.c; star5(f.X, f.Y, r, G.t * 3 + f.r); x.fill(); x.globalAlpha = 1; }
function fxSne(f, p, q) { const r = f.r * q; x.globalCompositeOperation = 'lighter'; x.globalAlpha = q; x.drawImage(glow(f.c), f.X - r * 2, f.Y - r * 2, r * 4, r * 4); x.globalCompositeOperation = 'source-over'; x.fillStyle = f.c; x.beginPath(); x.arc(f.X, f.Y, r * .6, 0, 7); x.fill(); x.globalAlpha = 1; }
function fxSnf(f, p, q) { const u = p * p, X = f.X - (1 - u) * 260, Y = f.Y - (1 - u) * 760; x.globalCompositeOperation = 'lighter'; for (let i = 1; i < 7; i++) { x.globalAlpha = .8 * (1 - i / 7); const r = f.r * (2.1 - i * .2); x.drawImage(glow('#b060ff'), X - i * 26 - r, Y - i * 76 - r, r * 2, r * 2); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = NAVY; star5(X, Y, f.r + 8, p * 9); x.fill(); x.fillStyle = '#fff3b0'; star5(X, Y, f.r, p * 9); x.fill(); x.fillStyle = '#fff'; star5(X, Y, f.r * .5, p * 9); x.fill(); }
/* ── 입어 보기: 하루 한 번, 세 판. 사지 않아도 진짜 싸움에서 본다 ── */
const SNT_ = 3; function snTry(i) {
  const s = snS(); if (s.o[i]) { s.on = s.on === i ? -1 : i; snd('up', .5); snLoad(); save(); return; } if (s.t) return snd('no', .3), toast(s.t.i === i ? '지금 입고 있어요. ' + s.t.l + '판 남았어요' : '입어 보는 것이 끝나면 골라요'); if (s.d === TD()) return snd('no', .3), toast('입어 보기는 하루에 한 번이에요. 내일 또 입어요');
  s.t = { i, l: SNT_ }; s.d = TD(); snLoad(); save(); snd('win', .5, 1.1); UI.flash = .6; UI.p = ''; UI.s = ''; plog('k', [i, 't']); const w = SNK[i].w; toast(SNK[i].n + '! 세 판 동안 입어요' + (S.wy && S.wy.on !== w && S.wy.l[w] ? '. ' + WYN[w] + '일 때 가장 멋져요' : ''));
}
function snEnd() { const s = S.sn; if (!s || !s.t || !stg()) return; if (--s.t.l <= 0) { const n = SNK[s.t.i].n; s.t = null; later(.5, () => toast('입어 보기가 끝났어요. ' + n + '는 상점 꾸미기에 있어요')); } save(); }
/* 상점 꾸미기의 첫 쪽: 기사 모습 셋. 그림 칸은 그 모습으로 싸우는 장면이 돈다 */
function scSkin(Y0, N) {
  snLoad(); const s = snS(), gh = Math.min(400, (N - Y0 - 74) / 3);
  SNK.slice(0, 3).forEach((q, i) => {
    const X = 20, Y = Y0 + i * gh, w = 824, h = gh - 12, sw = Math.min(400, h * 1.5), tx0 = -w / 2 + 38 + sw, tw = w / 2 - tx0 - 26, own = s.o[i], tr = s.t && s.t.i === i, on = own && s.on === i, big = i === 1;
    at(X + w / 2, Y + h / 2, pp(i * .06), () => { if (big) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 + .15 * Math.sin(UI.t * 4); x.drawImage(glow('#ffc93a'), -w / 2 - 40, -h / 2 - 50, w + 80, h + 100); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } sl('win', -w / 2, -h / 2, w, h); SNV = i; try { wyScene(q.w, 3, -w / 2 + 20, -h / 2 + 20, sw, h - 42); } finally { SNV = null; }
      if (big) ribbon('가장 화려해요', -w / 2 + 8, -h / 2 + 16, 280); tb(q.n, tx0, -h / 2 + 54, 46, q.c2, 'left', tw); tl(q.d, tx0, -h / 2 + 102, 29, '#fff', 'left', tw); tl(q.d2, tx0, -h / 2 + 140, 29, '#dbe8ff', 'left', tw); if (h > 262) tl(WYN[q.w] + '와 잘 어울려요', tx0, -h / 2 + 177, 29, WYC[q.w], 'left', tw); });
    const bw = (tw - 12) / 2, by = Y + h - 96, bx = X + w / 2 + tx0; bt('sn' + i, tr ? 'gray' : own ? 'blue' : s.d === TD() ? 'gray' : 'blue', bx, by, bw, 78, tr ? s.t.l + '판 남음' : own ? on ? '벗기' : '입기' : s.d === TD() ? '내일 또' : '입어 보기', () => snTry(i), { z: 31, pulse: !own && !s.t && s.d !== TD() && big }); bt('sp' + i, own ? 'gray' : 'yel', bx + bw + 12, by, bw, 78, own ? '가짐' : q.p, () => own ? 0 : shopPay(6, i), { z: 31 });
  });
  tb('입어 보기는 하루 한 번, 세 판 동안 공짜예요', W / 2, N - 44, 32, YE, 'center', 820);
}
/* ── 보물길: 여섯 칸이 이어진 길. 하나를 열면 다음이 열린다. 전체 값과 든 것을 처음부터 다 보인다(챗GPT: 이어서 사게 하는 부담을 줄일 것). 월요일마다 새로 ──
   든 것: d 다이아, b 장비 상자, k 기술 책, h 금화 시간. 값의 잣대는 다이아 한 개 10원, 상자 하나 다이아 30, 책 한 권 다이아 5 */
const RDL = [['', [['d', 60]]], ['1,500원', [['d', 300], ['k', 10]]], ['', [['b', 3], ['h', 2]]], ['3,900원', [['d', 800], ['b', 10]]], ['', [['d', 150], ['k', 10]]], ['9,900원', [['d', 2200], ['b', 30]]]], RDI = { d: 1, b: 'p_box', k: 'r9', h: 'p_sack' }, RDN = { d: n => fmt(n), b: n => n + '개', k: n => n + '권', h: n => n + '시간치' };
const rdW = () => Math.floor((Date.now() / 864e5 + 9 / 24 + 3) / 7), rdS = () => { if (!S.rd || S.rd.w !== rdW()) S.rd = { w: rdW(), n: 0 }; return S.rd; }, rdDot = () => HN() && !RDL[Math.min(5, rdS().n)][0] && rdS().n < 6;
function rdGo(i) {
  const r = rdS(), q = RDL[i]; if (i < r.n) return snd('tap', .3), toast('이미 열었어요'); if (i > r.n) return snd('no', .3), toast('앞 칸을 먼저 열어야 해요'); if (q[0]) return shopPay(7, i);
  r.n++; let bx = 0; for (const [k, n] of q[1]) { if (k === 'd') S.dia += n; else if (k === 'k') S.sp += n; else if (k === 'h') S.gold += idleG(n * 60); else bx = n; } snd('win', .5); UI.flash = .5; save(); if (bx) dsGive('box', bx); else toast(q[1].map(([k, n]) => (k === 'd' ? '다이아 ' : k === 'k' ? '기술 책 ' : '금화 ') + RDN[k](n)).join(', ') + ' 받았어요');
}
function scRoad(Y0, N) {
  const r = rdS(), h0 = 96, Y1 = Y0 + h0 + 8, gh = (N - Y1 - 8) / 3, P_ = i => [W / 2 + ((i >> 1) % 2 ? -1 : 1) * (i % 2 ? 1 : -1) * 208, Y1 + ((i >> 1) + .5) * gh];
  x.save(); RR(16, Y0, W - 32, N - Y0, 24); x.clip(); { const im = IM.map, k = Math.max((W - 32) / im.width, (N - Y0) / im.height * 1.02); x.drawImage(im, (W - im.width * k) / 2, Y0 - (im.height * k - (N - Y0)) * .5, im.width * k, im.height * k); x.fillStyle = 'rgba(10,16,70,.5)'; x.fillRect(16, Y0, W - 32, N - Y0); }
  /* 길: 지나온 데까지 금빛 */
  for (const [c, lw, m] of [[NAVY, 40, 5], ['#5a74c8', 26, 5], [YE, 26, r.n]]) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.setLineDash(c === NAVY ? [] : [6, 40]); x.beginPath(); for (let i = 0; i <= Math.min(5, m); i++) { const [X, Y] = P_(i); x[i ? 'lineTo' : 'moveTo'](X, Y); } if (m) x.stroke(); } x.setLineDash([]); x.restore();
  sl('row', 24, Y0 + 6, W - 48, h0 - 8); ic('gift', 82, Y0 + h0 / 2, 66); tb('보물길', 130, Y0 + 32, 40, YE, 'left'); const dl = 7 - Math.floor((Date.now() / 864e5 + 9 / 24 + 3) % 7); tl('하나를 열면 다음이 열려요. ' + dl + '일 뒤 새 길', 130, Y0 + 70, 29, SKY, 'left', 480); tl('모두 열면', W - 48, Y0 + 32, 29, '#dbe8ff', 'right'); tb('15,300원', W - 48, Y0 + 68, 34, '#fff', 'right');
  const AR = () => { for (let i = 0; i < 5; i++) { const [a, b] = P_(i), [c, d] = P_(i + 1), k = i < r.n, z = i === r.n - 1 ? 1 + .15 * Math.sin(UI.t * 7) : 1; x.save(); x.translate((a + c) / 2, (b + d) / 2 - (b === d ? 0 : 3)); x.rotate(Math.atan2(d - b, c - a)); x.scale(z, z); for (const [s, col] of [[1.32, NAVY], [1, k ? YE : '#9fb8ff']]) { x.fillStyle = col; x.beginPath(); x.moveTo(-17 * s, -21 * s); x.lineTo(21 * s, 0); x.lineTo(-17 * s, 21 * s); x.closePath(); x.fill(); } x.restore(); } };
  RDL.forEach(([p, L], i) => { const [X, Y] = P_(i), w = 380, h = Math.min(330, gh - 34), done = i < r.n, now = i === r.n, last = i === 5; at(X, Y, (PR === 'rd' + i ? .95 : 1) * (now ? 1 + .015 * Math.sin(UI.t * 5) : 1) * pp(i * .05), () => {
      if (now || last) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow(last ? '#ffc93a' : '#7fd8ff'), -w * .62, -h * .7, w * 1.24, h * 1.4); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } x.globalAlpha = done ? .6 : 1; sl('win', -w / 2, -h / 2, w, h); cellGlow(w, h, 0, -h * .14, h * .5, last ? '#ffc65a' : p ? '#ff9ad0' : '#5fc8ff'); const n = L.length, z = h * (last ? .4 : .36); L.forEach(([k, v], j) => { const ix = (j - (n - 1) / 2) * w * .42; cIc(RDI[k], ix, -h * .15 + (done ? 0 : Math.sin(UI.t * 2 + i + j) * 4), z); tb(RDN[k](v), ix, h * .1, 33, YE, 'center', w * .42); });
      sl('pill', -w / 2 + 12, -h / 2 + 12, 58, 46); tb(i + 1, -w / 2 + 41, -h / 2 + 34, 30, '#fff'); x.globalAlpha = 1; const bh = Math.min(84, h * .27); sl(done ? 'gray' : now ? p ? 'yel' : 'red' : 'gray', -130, h / 2 - bh - 12, 260, bh); if (done) { ic('p_ok', -46, h / 2 - bh / 2 - 13, bh * .56); tb('받음', 22, h / 2 - bh / 2 - 13, 34); } else { if (!now) ic('lock', -88, h / 2 - bh / 2 - 14, bh * .5); tb(p || '공짜', now ? 0 : 14, h / 2 - bh / 2 - 13, 36, now ? '#fff' : '#d6e0ff', 'center', 190); }
    }); hit('rd' + i, X - w / 2, Y - h / 2, w, h, () => rdGo(i)); }); AR();
}
/* ── 큰 꾸러미: 다이아만 부풀리지 않고, 원하는 부위를 확률 없이 고른다 ── */
let GXS = 0; const GXE = () => S.job ? (S.job - 1) % 3 : 1;
function gxBox(g, X, Y, s, k = GXS) { const c = GR[g].c, r = s * .62; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7; x.drawImage(glow(c), X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; box({ s: k, e: GXE(), g, p: 0 }, X - s * .42, Y - s * .42, s * .84); }
function snIcon(k, X, Y, s) { if (typeof k === 'string' && /^(lord|lw|lc|lt)\d$/.test(k)) return ldIcon(k, X, Y, s);   /* 상품 그림(pkIc 가 부른다): gx5 전설, gx6 신화, gx7 신화 둘과 기사, skin 기사 모습 셋 */
  if (k === 'gx5' || k === 'gx6') { gxBox(+k[2], X, Y, s); return 1; } if (k === "gx7") { gxBox(6, X - s * .36, Y - s * .06, s * .8); gxBox(6, X + s * .36, Y + s * .1, s * .8, (GXS + 1) % 8); return 1; } if (k === 'skin') { snKn(0, X - s * .5, Y + s * .46, s * .84); snKn(2, X + s * .5, Y + s * .46, s * .84); snKn(1, X, Y + s * .5, s); return 1; } return 0;
}
function snKn(i, X, Y, h) { snLoad(1); SNV = i; try { bigK(X - h * .06, Y, h, 0); } finally { SNV = null; } }
function scBig(Y0, N) {
  const L = PKG.map((p, i) => [p, i]).filter(([p]) => p[4] === 6), gh = Math.min(400, (N - Y0 - 74) / 3);
  L.forEach(([p, id], i) => { const X = 20, Y = Y0 + i * gh, w = 824, h = gh - 12, g = i ? 6 : 5, f = () => { snd('tap', .3); UI.pk = id; open('pk'); }, bh = Math.min(88, h * .27);
    at(X + w / 2, Y + h / 2, (PR === 'bg' + i ? .97 : 1) * pp(i * .06), () => { sl('win', -w / 2, -h / 2, w, h); cellGlow(w, h, -w * .27, 0, h * .62, GR[g].c); pkIc(p[0], -w * .27, Math.sin(UI.t * 2 + i) * 5, h * (i > 1 ? .62 : .66)); ribbon(p[5], -w / 2 + 4, -h / 2 + 12, 262); tb(p[1], -8, -h * .3, 46, GR[g].c, 'left', 390); tl(p[2], -8, -h * .3 + 48, 29, '#fff', 'left', 400); tl(p[6].slice(1).map(q => q[1]).join(', '), -8, -h * .3 + 88, 29, SKY, 'left', 400); });
    hit('bg' + i, X, Y, w, h, f); bt('bg' + i, 'yel', X + w / 2 - 14, Y + h - bh - 18, 400, bh, p[3], f, { z: 40 }); });

}
/* 꾸러미 창 안: 받을 부위를 눌러 고른다 */
function bigPick(X, Y, w, k, n = 1) { const g = k === 'gx5' ? 5 : 6, z = Math.min(168, (w - 80) / 4); GXL = GXL.slice(-n); for (let i = 0; GXL.length < n; i++) if (!GXL.includes(i)) GXL.push(i); GXS = GXL[GXL.length - 1]; tb('부위 ' + (n > 1 ? n + '곳 ' : '') + '고르기: ' + GXL.map(i => GSL[i]).join(', '), W / 2, Y + 12, 34, GR[g].c, 'center', w - 60); for (let i = 0; i < 8; i++) { const bx = W / 2 + (i % 4 - 1.5) * z, by = Y + 100 + (i >> 2) * 140, on = GXL.includes(i); x.globalAlpha = on ? 1 : .62; box({ s: i, e: GXE(), g: on ? g : 2, p: 0 }, bx - 60, by - 62, 120); x.globalAlpha = 1; if (on) ic('p_ok', bx + 48, by - 48, 40); hit('gx' + i, bx - z / 2, by - 68, z, 134, () => { gxPick(i, n); snd('eq', .4); }); } }
/* ── 뽑기 떨림: 닫힌 칸이 하나씩 열린다. 좋은 것은 색이 먼저 새어 나오고, 멈칫했다가 터진다. 누르면 한꺼번에 열린다 ── */
function plPlan(w) { let t = .55, big = 0; w.tt = w.L.map(g => { const h = g.g > 5 ? 1.15 : g.g > 4 ? .95 : g.g > 3 ? .5 : 0, o = big && h ? h * .55 : h; if (h > .5) big++; t += .13; const s = t; t += o; return [s, t]; }); w.end = t + .25; }
function plBack(i, X, Y, s, w, col) {   /* 아직 안 열린 칸 */
  const [a, b] = w.tt[i], u = b > a ? cl((UI.t - a) / (b - a)) : 0, on = UI.t >= a && u > 0, sh = on ? Math.sin(UI.t * 70) * (3 + 7 * u) : 0, z = 1 + (on ? .16 * u : 0);
  if (on) burst(X + sh, Y, s * (.5 + .3 * u), col, i, 10);
  at(X + sh, Y, z, () => { sl('slot_', -s / 2, -s / 2, s, s); if (on) { x.strokeStyle = col; x.lineWidth = 6 + 8 * u; RR(-s * .42, -s * .42, s * .84, s * .84, s * .1); x.stroke(); } tb('?', 0, 2, s * .5, on ? col : '#8fb0ff'); });
  if (on && w.dr !== i) { w.dr = i; snd('swing', .4, .6); } return on;
}
/* ── 첫날, 사흘째, 이레째: 그날에 맞는 것 하나만, 목표 줄 자리를 잠깐 빌려 알린다. 한 번씩만, 안 누르면 40초 뒤 사라진다 ── */
let OFT = 0; const OFQ = () => { const s = snS(); if (s.vd !== TD()) { s.vd = TD(); s.vn = (s.vn || 0) + 1; } const g = s.g || (s.g = {}), w = wyS().on; if (S.best < 11 || !HN() || first1()) return null;
  if (!g.a && !s.t && s.d !== TD() && !s.o.some(Boolean)) return ['a', '기사 모습', '공짜로 입어 봐요', () => { UI.p = 'shop'; UI.sh = 3; UI.lk = 0; UI.t = 0; }, 1]; if (s.vn >= 3 && !g.b) return ['b', '월간 패스', '날마다 100개', () => { UI.pk = 5; open('pk'); }, -1]; if (S.best > 34 && amS().c > 2 && !g.d && !ldS().o[0]) return ['d', LDN[0], '구경해 봐요', () => { UI.p = 'shop'; UI.sh = 1; UI.pg = 4; UI.t = 0; }, 3]; if (S.best > 50 && S.ev && S.ev.bs > 4 && !g.e && !ldS().o[1]) return ['e', LDN[1], '구경해 봐요', () => { UI.p = 'shop'; UI.sh = 1; UI.pg = 4; UI.t = 0; }, 4]; if (s.vn >= 7 && !g.c) { const i = Math.max(0, SNK.findIndex(q => q.w === w)); return ['c', SNK[i].n, '구경해 봐요', () => { UI.p = 'shop'; UI.sh = 3; UI.lk = 0; UI.t = 0; }, i]; } return null; };
function ofRow(q, X, Y, w, h, al, busy, dt) {
  if (!busy && gqOk(gqCur())) { const d = gqD(); d.w = (d.w || 0) + dt; if (d.w > GQW) gqGet(1); } if (!busy && (OFT += dt) > 40) { S.sn.g[q[0]] = 1; OFT = 0; save(); } x.globalAlpha = al;
  at(X + w / 2, Y + h / 2, PR === 'gq' ? .94 : busy ? 1 : 1 + .025 * Math.sin(UI.t * 6), () => { x.translate(-w / 2, -h / 2); sl('blue', 0, 0, w, h); if (q[4] < 0) ic('p_card', 50, h / 2 - 2, 70); else snKn(q[4], 54, h - 14, 78); x.globalAlpha = al; tb(q[1], 102, 31, 31, YE, 'left', w - 112); tb(q[2], 102, 69, 30, '#fff', 'left', w - 112); }); x.globalAlpha = 1; HIT.push([X, Y - 6, w, h + 12, () => { snd('tap', .4); S.sn.g[q[0]] = 1; OFT = 0; plog('k', [q[0], 'o']); save(); q[3](); }, 'gq', 1]);
}
