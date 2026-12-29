'use strict';
/* 72판(12-29 12:22 대표님 「도대체 뭐가 변한 거야?」): 상점의 짜임을 새로. 진열장 칸 여섯에 나눠 담던 것을 한 상품이 화면을 통째로 쓰는 큰 그림으로.
   옆으로 넘기면 다음 상품. 이름과 얻는 것 셋과 값 하나만 남긴다. 그림은 드리미나 */
/* 상품 → [그림, 아래 어둠 색, 이름 색] */
const POA = { 0: ['ice', '#7a68cc', '#d9b8ff'], 26: ['armor', '#a8527e', '#ffc4cf'], 27: ['flame', '#9a5c94', '#ffc070'], 28: ['legend', '#4a8ad8', '#ffd98a'], 29: ['ring', '#23806a', '#9dffd8'], 21: ['myth', '#b03c66', '#ffb0bc'], 22: ['myth', '#b03c66', '#ffb6e6'], 34: ['prime', '#6470c4', '#b9f0ff'], 25: ['steal', '#2f8f52', '#a8f4ff'], 31: ['book', '#2f7ccc', '#ffe88a'], 32: ['relic', '#148c88', '#a6fff0'], 30: ['forge', '#3f7ec8', '#ffc07a'], 33: ['legend', '#4a8ad8', '#c8ecff'], 4: ['laur', '#7088d2', '#ffe49a'], 5: ['pass', '#3a6fc8', '#bff0ff'], 11: ['laur', '#7088d2', '#ffe49a'], 6: ['season', '#ac5c9e', '#ffd0f0'], gp0: ['road', '#3a82dc', '#cfe4ff'], gp4: ['road', '#3a82dc', '#cfe4ff'], gp5: ['road', '#3a82dc', '#cfe4ff'] };
const POLD = {}, poImg = n => { if (IM['po_' + n]) return IM['po_' + n]; if (!POLD[n]) { POLD[n] = 1; load('po_' + n, `art/po_${n}.webp`).catch(() => { POLD[n] = 0; }); } return null; };
/* 화면에 꽉 차게. 천천히 다가간다. 그림의 주인공은 위쪽 2/3 에 있다 */
function poBack(id, h, dx = 0, a = 1) {
  const [n, c] = POA[id], im = poImg(n); x.fillStyle = c; x.fillRect(dx, 0, W, h); if (!im) { x.save(); x.translate(dx, 0); pkArt(id, W / 2, h * .36, 460); x.restore(); return; }
  const w0 = im.width, h0 = im.height, z = 1 + .035 * (1 + Math.sin(UI.t * .5 - 1.57)) / 2, tall = h0 > w0 * 1.2, hN = H - 196, k0 = Math.max(W / w0, (tall ? hN * .97 : hN * .66) / h0), k = k0 * z, y0 = tall ? 0 : 60, yb = y0 + h0 * k0;
  x.globalAlpha = a; x.drawImage(im, dx + W / 2 - w0 * k / 2, y0 - (h0 * k - h0 * k0) * .5, w0 * k, h0 * k); x.globalAlpha = 1; if (yb < H) { const q = Math.min(h0 * .4, (H - yb) / k0 + 2); x.save(); x.translate(dx + W / 2 - w0 * k / 2, yb - 1); x.scale(1, -1); x.drawImage(im, 0, h0 - q, w0, q, 0, -q * k0, w0 * k, q * k0); x.restore(); }
}
/* 등급 테: 장비 그림은 그 등급의 테, 나머지는 쓰임새 색 */
const QF = [0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9], qfOf = ic_ => /^gx/.test(ic_) ? QF[parseInt(ic_[2])] : ic_ === 1 ? 2 : ic_ === 0 ? 3 : 1;
/* 테 그림은 날개와 뿔이 밖으로 나온 크기가 달라, 안쪽 칸의 크기를 기준으로 맞춘다 */
const qfr = (g, X, Y, s) => { const r = J.g8['q' + g], w = s * r[2] / 180, h = s * r[3] / 180; gd('q' + g, X - w / 2, Y + s * .636 - h, w, h); };
const gxIc = (id, ic_, X, Y, s) => ic_ === 'cape' ? x.drawImage(capeTh(1), X - s * .62, Y - s * .46, s * 1.24, s * .93) : /^gx/.test(ic_) ? ic(gic({ s: (PKG_[id] || [])[3] ? 0 : (PKG_[id] || [])[2] ? PKG_[id][2][0] : 0, e: GXE(), g: 6 }), X, Y, s) : pkIc(ic_, X, Y, s);
/* 사기 전과 산 뒤의 전투력(장비 상품만). 자주 세지 않게 적어 둔다 */
const POWC = {}; function poPw(id) { const q = PKG_[id]; if (!q || !SHN[id]) return 0; const k = id + '_' + Math.round(C.pw); if (POWC[k] === undefined) { const A = q[3] || (q[2] || [0, 1, 2, 3, 4, 5, 6, 7]).map(i => [i, pkPw(q[0], [i])[1]]).sort((a, b) => a[1] - b[1]).slice(-q[1]).map(v => v[0]); const [a, b] = pkPw(q[0], A); POWC[k] = b > a * 1.01 ? [a, b] : 0; } return POWC[k]; }
const poL = all => { const L = (all ? PKJ[all].filter(pkOpen).slice(-6) : recL().concat(payNa() || S.best <= 10 ? [] : 4)).slice(0, 6); if (L.length < 3) L.push(...(all ? PKJ[all] : [0, 26, 27, 25, 28]).filter(k => !L.includes(k) && /깨면/.test(payP(1, k).can())).slice(0, 3 - L.length)); return L; };
const poGo = d => { const n = UI.poN || 1; UI.po = (UI.po + d + n) % n; UI.poT = UI.t; UI.poD = d; snd('swing', .35, 1.1); };
/* 위아래 어둠: 글이 앉을 자리만 */
const poDk = () => { };
let POY = 340; function scShelf(Y0, all) { poView(Y0, poL(all), all ? all === 'g' ? 6 : 7 : 5, all ? 'shop.packs' : 'shop.rec'); }
/* 상품 하나의 글과 물건과 값 */
function poItem(id, g, N, q) {
  const p = PKG[id], no = payP(1, id).can(), lk = /깨면/.test(no), B = SHN[id], pr = id === 11 ? won(laurW()) : p[3], A = POA[id];
  /* 글: 왼쪽에 크게 */
  const yB = N - 296, yR = yB - 140, yT = yR - 214, pw = poPw(id); x.save(); x.translate(UI.poD * 90 * (1 - q), 0); x.globalAlpha = q;
  fgT(lk ? '~곧 열려요' : p[5], 40, yT - 92, 34); tb(p[1], 34, yT - 12, 92, '#fff', 'left', W - 190); if (pw && !lk) { x.font = '40px B,G'; const a = '전투력 ' + fmt(pw[0]); const w = x.measureText(a).width; tb(a, 38, yT + 66, 40, '#fff', 'left'); arI(38 + w + 44, yT + 66, 56); tb(fmt(pw[1]), 38 + w + 84, yT + 66, 52, YE, 'left', W - w - 280); /* 73판: 무엇으로 잰 값인지 적는다(가장 많이 오르는 것을 골랐을 때) */ { x.font = '58px B,G'; const w2 = Math.min(x.measureText(fmt(pw[1])).width, W - w - 280), X3 = 38 + w + 84 + w2 + 22; tb((q => !q[3] && (!q[2] || q[2].length > q[1]) ? ['', '하나', '둘', '셋'][q[1]] + ' 고르면 예상' : '예상')(PKG_[id]), X3, yT + 68, 32, '#fff', 'left', W - X3 - 24); } } else tb(p[2], 38, yT + 66, 38, '#fff', 'left', W - 200);
  x.globalAlpha = 1; x.restore();
  /* 얻는 것: 등급 테 안의 큰 물건 */
  const s = 176, gp = (W - 72) / 3; B.forEach(([ic_, t], i) => { const cx = B.length === 3 ? 36 + gp * (i + .5) : W / 2 + (i - (B.length - 1) / 2) * gp * 1.15, d = Math.max(0, Math.min(1, (UI.t - (UI.poT || -9) - .08 * i) / .22)), z = .6 + .4 * d; at(cx, yR + 10, z, () => { qfr(qfOf(ic_), 0, -14, s); gxIc(id, ic_, 0, -16, 128); }); lines(t, cx, yR + 118, 33, 36, gp - 14, '#fff', 1, 1); });
  /* 값 하나 */
  const key = 's' + g, f = () => { snd('tap', .3); if (no) return toast(no); pkGo(id); }; bt(key, no ? 'gray' : 'red', 36, yB + 6, W - 72, 138, lk ? no.split(' 깨면')[0] + ' 깨면 열려요' : no ? /일 남음/.test(no) ? no.split('. ')[1] || '쓰는 중' : '이미 샀어요' : pr, f, { z: 66, pulse: !no });
  if (!no) { const h0 = Math.max(yT - 130, POY + 116); hit(key, 36, h0, W - 200, yB + 144 - h0, f); }
}
function poView(Y0, L, pg, ky) {
  POY = Y0; const N = H - 196; if (window.__REC) __REC.push(['room', ky, 'po_' + (L.length ? POA[L[Math.min(UI.po || 0, L.length - 1)]][0] : 'ice')]);
  if (UI.poP !== pg) { UI.poP = pg; UI.po = 0; UI.poT = -9; UI.poD = 1; } const n = UI.poN = L.length; UI.po = Math.min(UI.po || 0, Math.max(0, n - 1));
  if (!n) { poBack(0, H); poDk(POA[0][1], N); tb(S.best <= 7 ? '1-7 을 깨면 열려요' : '살 것을 모두 갖췄어요!', W / 2, N - 330, 54, '#fff', 'center', W - 80); if (pg < 9) poRail(pg); return; }
  const g = UI.po, id = L[g], e = Math.min(1, (UI.t - (UI.poT || -9)) / .28), q = 1 - (1 - e) ** 3, A = POA[id], rd = typeof id === 'string';
  if (q < 1) { const o = L[(g - UI.poD + n) % n]; poBack(o, H, -UI.poD * W * q); } rd ? poRoad(id, N, UI.poD * W * (1 - q)) : (poBack(id, H, UI.poD * W * (1 - q)), poDk(A[1], N)); L.forEach((k, i) => Math.abs(i - g) < 2 && poImg(POA[k][0]));
  /* 불티 */
  for (let i = 0; i < 16; i++) { const t = (UI.t * .22 + i * .137) % 1, X = (i * 211 + Math.sin(UI.t + i * 2) * 40) % W, s = 5 + i % 4 * 3; x.globalAlpha = Math.sin(t * 3.14) * .9; x.save(); x.translate(X, N * .86 - t * N * .7); x.rotate(t * 3); ic('shard', 0, 0, s * 2.4); x.restore(); } x.globalAlpha = 1;
  rd ? poStep(id, N) : poItem(id, g, N, q);
  /* 다음 상품: 아래에 줄지어 */
  const tw = Math.min(136, (W - 40) / n), x0 = W / 2 - tw * n / 2; L.forEach((k, i) => { const on = i === g, cx = x0 + tw * (i + .5), cy = N - 70, r = on ? 58 : 46, im = poImg(POA[k][0]); at(cx, cy, PR === 'th' + i ? .9 : 1, () => { x.save(); x.beginPath(); for (let a = 0; a < 6; a++) x.lineTo(Math.cos(a * 1.047) * r, Math.sin(a * 1.047) * r); x.closePath(); x.save(); x.clip(); gd('round', -r * 1.4, -r * 1.4, r * 2.8, r * 2.8); if (im) { const c = im.width * .72; x.drawImage(im, im.width * .14, im.height * .14, c, c, -r, -r, r * 2, r * 2); } else if (typeof k === 'string') evIc(GPS[+k[2]][2], 0, 0, r * 1.5); else pkArt(k, 0, 0, r * 1.8); if (typeof k === 'string' && im) gpArt(GPV().indexOf(GPS[+k[2]]), 0, 4, r * 1.5); x.restore(); gd('hexf', -r * 1.24, -r * 1.24 * 218 / 251, r * 2.48); x.restore(); if (on) ic('mark', 0, -r - 14, 52); }); if (typeof k === 'string' ? gpCan(GPS[+k[2]]) > 0 : !on && PKG[k][5] === '하루 한 번' && !payP(1, k).can()) dot(cx + 34, cy - 40, 't'); hit('th' + i, cx - tw / 2, cy - 64, tw, 128, () => { if (i !== g) poGo((i > g ? 1 : -1) * Math.abs(i - g)); }); });
  if (pg < 9) poRail(pg);
}
/* 상점 안의 가게 넷: 오른쪽에 매단 문장. 글 단추를 줄 세우지 않는다 */
const PORL = [[5, '추천', 'p_crown'], [6, '장비', 'gx5'], [7, '성장', 'r9'], [4, '지배자', 'lw0']];
function poRail(pg) {
  const y0 = POY + 10; PORL.forEach(([k, n, i], j) => { const on = k === pg, sm = H < 1640 ? .84 : 1, cx = W - 72 * sm, cy = y0 + (66 + j * 146) * (sm < 1 ? .79 : 1); at(cx, cy, (PR === 'pg' + k ? .9 : on ? 1.08 : .92) * sm, () => { sl('plate', -58, -52, 116, 104); if (i === 'p_crown') ic('crown', 0, -2, 96); else if (i === 'gx5') ic(gic({ s: 0, e: GXE(), g: 6 }), 0, -4, 84); else if (i === 'lw0') ldPic(3, 0, -4, 84); else ic(i, 0, -4, 84); }); tb(n, cx, cy + 58 * sm, 33, on ? YE : '#fff'); if (k === 5 && rdDot()) dot(cx + 44, cy - 50, 't'); hit('pg' + k, W - 144 * sm, cy - 68 * sm, 144 * sm, 140 * sm, () => { snd('tap', .3); UI.pg = k; UI.t = 0; UI.poT = -9; }); });
  if (pg === 5 && rdDot()) { const y1 = y0 + 4; bt('rd0', 'blue', 30, y1, 300, 92, '', () => rdGo(0), { pulse: 1 }); tb('이번 주 공짜', 52, y1 + 46, 34, '#fff', 'left', 170); dia(244, y1 + 44, 20); tb('60', 268, y1 + 46, 38, '#fff', 'left', 60); }
}
/* 손가락으로 옆으로 밀기 */
{ let a = null; const on = () => UI.p === 'shop' && !UI.s && (UI.sh === 5 || UI.sh === 1 && UI.pg !== 4) && UI.poN > 1; addEventListener('pointerdown', e => { a = on() ? [e.clientX, e.clientY] : null; }, true); addEventListener('pointerup', e => { if (!a || !on()) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) { PR = null; poGo(dx < 0 ? 1 : -1); } }, true); }
/* ── 패스: 하늘로 오르는 돌계단. 닿은 단에 내 기사가 서 있고, 단마다 받을 것이 놓여 있다. 표가 아니라 길이라 어디까지 왔고 다음이 무엇인지 한눈에 ── */
const ROP = [[518, 1302, 240], [518, 992, 200], [512, 728, 162], [517, 602, 112], [515, 490, 84]];
let ROM = null; function poRoad(id, N, dx) { const im = poImg('road'), kx = Math.max(W / 1024, .9), ky = Math.min(1.12, Math.max(.6, (N - 470) / 1302)), ox = W / 2 - 516 * kx, oy = N - 470 - 1302 * ky; ROM = { X: v => ox + v * kx, Y: v => oy + v * ky, k: Math.min(kx, ky) }; x.fillStyle = '#3a82dc'; x.fillRect(dx, 0, W, H); if (im) { x.fillStyle = '#1f62cc'; x.fillRect(dx, 0, W, Math.max(0, oy) + 2); x.drawImage(im, dx + ox, oy, 1024 * kx, 1530 * ky); } }
function poStep(id, N) {
  const q = GPS[+id[2]], L = q[4](), st = gpSt(q), can = gpCan(q), own = gpOwn(q[0]), M = ROM, n = L.length, v = q[5](); let sum = 0;
  tb(q[1], 30, POY + 44, 64, '#fff', 'left', 250); tb('지금 ' + fmt(v) + q[6], 32, POY + 102, 40, YE, 'left', 230);
  for (let i = n - 1; i >= 0; i--) { const [gx, gy, gr] = ROP[i], X = M.X(gx), Y = M.Y(gy), r = gr * M.k, got = i < fndGot(q[0]), on = i < st, R = q[8](i), F = q[7](i), s = Math.max(92, r * .92), pd = own && payS().gp[q[0]] > i, d = pp(i * .05); sum += R[1];
    /* 단의 이름표: 왼쪽 */ const lx = X - r * 1.02 - 20; tb(fmt(L[i]) + q[6], lx, Y - 6, Math.max(38, 56 * M.k * gr / 200), on ? YE : '#fff', 'right', 190);
    at(X + (i === st - 1 ? r * .34 : 0), Y - s * .3 + Math.sin(UI.t * 2 + i) * 5, d, () => { x.globalAlpha = pd ? .4 : 1; const m = Math.min(4, i); DMP[m].forEach(([a, b, z]) => dia(a * s * .42, b * s * .42, s * .24 * z)); x.globalAlpha = 1; if (pd) ic('p_ok', 0, 0, s * .6); else if (!own) ic('lock', s * .46, s * .3, s * .36); });
    const rx = X + r * 1.02 + 16; tb(fmt(R[1]), rx, Y - 26, Math.max(40, 58 * M.k * gr / 200), '#fff', 'left', W - rx - 8); tb(got ? '공짜 받음' : '공짜 ' + F[1], rx, Y + 14, 32, got ? '#bcd0ee' : on ? '#7dffb0' : '#e4f0ff', 'left', W - rx - 8);
    if (i === st - 1) { shadow(X - r * .42, Y + r * .1, r * .3, .3); bigK(X - r * .42, Y + r * .1, Math.max(120, r * 1.05)); } }
  if (!st) { bigK(110, N - 356, 170); }
  const y = N - 290; tb(own ? '유료 줄도 함께 받아요' : '사면 다이아 ' + fmt(sum) + '개를 모두 받아요', W / 2, y - 34, 40, own ? '#cfe4ff' : YE, 'center', W - 60);
  const w = (W - 84) / 2; bt('gt', can > 0 ? 'blue' : 'gray', 36, y + 6, own ? W - 72 : w, 132, can > 0 ? own ? can + '칸 받기' : '공짜 ' + can + '칸' : L[st] ? '다음 ' + fmt(L[st]) + q[6] : '끝까지 했어요', () => gpTake(q), { z: 46, pulse: can > 0 }); if (!own) bt('gb', 'red', 48 + w, y + 6, w, 132, q[3], () => { snd('tap', .3); UI.gp = +id[2]; UI.gpl = undefined; open('gpass'); }, { z: 56, pulse: can <= 0 });
}
function scPass(Y0) { poView(Y0, [5, 6, 11, ...GPV().map(q => 'gp' + GPS.indexOf(q))], 9, 'shop.pass'); }
/* 갈래 이름: 판을 깔지 않고 글자만. 고른 것은 크게, 아래에 빛나는 못 */
function tabT(pre, L, on, Y, f, o = {}) { const w = o.x !== undefined ? o.w : Math.min(236, (W - 20) / L.length), x0 = o.x !== undefined ? o.x : (W - w * L.length) / 2, zq = o.x !== undefined ? .84 : 1; L.forEach(([k, n, d], i) => { const X = x0 + w * (i + .5), a = k === on, id = pre + k; at(X, Y + 42, PR === id ? .92 : 1, () => { tb(n, 0, 0, (a ? 50 : 40) * zq, a ? YE : '#fff', 'center', w - 6); if (a) ic('mark', 0, 41, 74); }); if (d) dot(X + w / 2 - 16, Y + 10, 't'); hit(id, X - w / 2, Y - 8, w, 100, () => { snd('tap', .3); f(k); UI.t = 0; UI.poT = -9; }); }); }
/* 사는 창의 위: 그 상품의 큰 그림을 창 너비로 깔고, 얻는 것은 줄 세운 표 대신 등급 테에 담는다 */
function pkTop(X, Y, w, p, L) {
  const A = POA[UI.pk], im = poImg(A[0]), x0 = X + 24, y0 = Y - 34, pw = w - 48, ph = 350; dkAdd(x0, y0, pw, ph); x.save(); x.beginPath(); x.rect(x0, y0, pw, ph); x.save(); x.clip(); if (!im) gd('round', x0 - 60, y0 - 200, pw + 120, pw + 120);
  if (im) { const k = pw / im.width * (1.03 + .03 * Math.sin(UI.t * .6)), sh = im.height * k, c = im.height > im.width * 1.2 ? .4 : .5; x.drawImage(im, x0 + pw / 2 - im.width * k / 2, y0 + ph / 2 - sh * c, im.width * k, sh); } else pkArt(UI.pk, W / 2, y0 + ph / 2, 320);
  x.restore(); x.restore(); sl('picf', x0 - 8, y0 - 8, pw + 16, ph + 16);
  tb(p[2], W / 2, y0 + ph - 38, 38, '#fff', 'center', pw - 50);
  const n = L.length, gp = (w - 60) / n, s = Math.min(150, gp * .8), cy = y0 + ph + 104; L.forEach(([i, t], k) => { const cx = X + 30 + gp * (k + .5); dkAdd(cx - s * .6, cy - s * .8, s * 1.2, s * 1.5); qfr(qfOf(i), cx, cy - 8, s); gxIc(UI.pk, i, cx, cy - 12, s * .7); lines(t, cx, cy + s * .72 + 12, 29, 32, gp - 8, INK, 2); });
  if (L.some(q => q[0] === 'p_box')) bt('odds', 'gray_', x0 + pw - 152, y0 + 14, 138, 62, '확률', () => { snd('tap', .3); UI.s = ''; UI.odds = 2; }, { z: 32 });
}
