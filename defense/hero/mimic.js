'use strict';
/* ── 67판: 뽑기 방은 「보물을 삼킨 궤짝 괴물의 굴」. 기사가 때리면 입을 벌리고 삼킨 장비를 토한다 ──
   대표님 12-28 19:39 「나머지부분도 게임하면서 너네들이 해서 바꾸란말야」. 66판까지는 흐린 궤짝을 누르면 색이 다른 궤짝이 열렸다.
   등급은 누른 순간 이미 정해져 있고(game.js pull1) 여기서는 보이기만 한다. 눈빛은 실제로 나온 가장 좋은 등급의 색이고, 영웅부터만 바뀐다.
   그림 art/mimic.webp: 가로 자라는 세 모습, 세로 다문 입 / 맞은 얼굴 / 벌린 입. 한 칸 360x480, 발은 472(80판에 다시 그림: 비늘 뚜껑, 발톱, 짐승 자물쇠) */
const MMW = 360, MMH = 480, MMI = {}, mmF = (l = gLv()) => l < 3 ? 0 : l < 6 ? 1 : 2, mmG = (l = gLv()) => [.84, .9, .96, .9, .95, 1, .94, .98, 1.02, 1.06][l];
const mmLoad = () => { for (const n of ['mimic']) if (!IM[n] && !MMI[n]) { MMI[n] = 1; load(n, `art/${n}.webp`).catch(() => { MMI[n] = 0; }); } return !!IM.mimic; };
/* 흰자만 등급 색으로 */
const mmEye = (f, p, g) => { const k = 'e' + f + p + g; if (MMI[k]) return MMI[k]; return MMI[k] = mk(MMW, MMH, q => { q.drawImage(IM.mimic, f * MMW, p * MMH, MMW, MMH, 0, 0, MMW, MMH); if (p === 1) return; const [X, w_, Y, h] = p ? [[96, 114, 116, 50], [86, 116, 116, 50], [88, 110, 116, 50]][f] : [[74, 130, 194, 66], [70, 132, 194, 66], [64, 128, 194, 66]][f], d = q.getImageData(X, Y, w_, h), a = d.data, c = [1, 3, 5].map(i => parseInt(GR[g].c.slice(i, i + 2), 16)); for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200 && a[i + 2] > 185 && a[i + 1] > 185) { const v = Math.min(1, a[i + 1] / 240); a[i] = c[0] * v; a[i + 1] = c[1] * v; a[i + 2] = c[2] * v; } q.putImageData(d, X, Y); }); };
/* X 가운데, Y 발, w 몸 너비, p 자세(0 다묾 1 맞음 2 벌림), o: g 눈빛 등급, q 눌린 정도, r 기울기 */
function mimic(p, X, Y, w, o = {}) { if (!mmLoad()) return; const f = o.f === undefined ? mmF() : o.f, k = w / 320, q = o.q || 0, e = o.g > 3 && p !== 1; if (!o.n) shadow(X + 8 * k, Y - 4 * k, w * .5, .34); x.save(); x.translate(X, Y); x.rotate(o.r || 0); x.scale(k * (1 + q * .5), k * (1 - q)); e ? x.drawImage(mmEye(f, p, o.g), -MMW / 2, -472) : x.drawImage(IM.mimic, f * MMW, p * MMH, MMW, MMH, -MMW / 2, -472, MMW, MMH); x.restore(); }
/* 굴을 깐다. 그림의 금화 둥지(y 1062)가 화면의 ny 에 오게 */
function mawRm(key, ny) { bgRm(key, 'cave', 1300, ny); bgDk('cave', ny, H, 'b0'); bgTp('cave', 260); }
const mmKn = (X, Y, h, s = 'idle', f = UI.t * 17 % 20) => { const z = h / 275; shadow(X, Y - 2, h * .3, .3); x.save(); x.translate(X, Y); x.scale(z, z); kn(s, f); x.restore(); x.globalAlpha = 1; };

/* ── 뽑기 방 ── */
function scPull(Y0) {
  mmLoad(); gnLoad(); const N = H - 196, free = S.gf !== TD(), lv = gLv(), nx = GLV[lv + 1], by = N - 150, gy = by - 142, ny = gy - 34, av = ny - Y0 - 120, w = Math.min(700, av * 1.02) * mmG(lv), X = W * .57, t = UI.t % 4.6, bite = UI.mb && UI.t - UI.mb < .3 && UI.t >= UI.mb;
  { bgRm('shop.pull', 'cave', 1290, ny + 10); bgTp('cave', 420); bgDk('cave', ny + 30, N - 40); motes('#d9b0ff', Y0 + 100, ny); } const yawn = !bite && t > 3.7 && t < 4.15, q = bite ? .16 * Math.sin((UI.t - UI.mb) / .3 * Math.PI) : .018 * Math.sin(UI.t * 2.6) + (yawn ? -.03 : 0);
  mimic(bite ? 1 : yawn ? 2 : 0, X, ny + 14, w, { q, r: yawn ? 0 : .008 * Math.sin(UI.t * 2.6) }); mmKn(Math.max(96, X - w * .5 - 104), ny + 26, Math.min(340, w * .56)); hit('mm', X - w * .46, ny - w * .8, w * .92, w * .8, () => { UI.mb = UI.t; snd('hit', .5, .8); });
  tb('장비 뽑기 ' + (lv + 1) + '단계', W / 2, Y0 + 36, 50); tb(nx ? nx - S.gn + '번 더 뽑으면 괴물이 자라고 확률이 올라요' : '가장 큰 괴물이에요. 확률도 가장 높아요', W / 2, Y0 + 84, 33, YE, 'center', W - 60);
  sl('rowL', 14, gy, W - 28, 128); mmPity(36, gy + 38, 0); bt('odds', 'gray_', W - 238, gy + 16, 210, 96, '확률 보기', () => { snd('tap', .3); UI.odds = 2; }, { z: 32 });
  bt('g1', 'blue', 20, by, 390, 138, free ? '공짜로 한 번' : '', () => doPull(1, free), { z: 44, pulse: free }); bt('g10', 'red', 426, by, 418, 138, '', () => doPull(10), { z: 44, pulse: S.dia >= GC * 10 }); const pr = (X, n) => { tb(n + '번', X - 74, by + 66, 46); dia(X + 14, by + 64, 24); tb(GC * n, X + 48, by + 66, 42, S.dia >= GC * n ? '#fff' : '#ffb0a0', 'left'); }; if (!free) pr(216, 1); pr(636, 10);
}
/* 확정까지 남은 횟수. m 0 방 안의 밝은 판, 1 결과 화면(두 칸 나란히) */
const mmPT = () => [['전설 확정', S.gp, GP3, '#ffc93a', '#ff9a1a'], ['신화 확정', S.gq, GP4, '#ff7a90', '#e0304f']];
function mmPity(X, Y, m) { mmPT().forEach(([n, v, mx, a, b], i) => { if (!m) { const y = Y + i * 52; tk(n, X, y, 34, INK, 'left'); pgauge(X + 160, y - 18, 400, 36, v, mx, a, b); tb(v + ' / ' + mx, X + 360, y, 30); } else { const x0 = 24 + i * 416, w = 400; pgauge(x0, Y, w, 44, v, mx, a, b); tb(n + '까지 ' + (mx - v) + '번', x0 + w / 2, Y + 22, 33, '#fff', 'center', w - 30); } }); }

/* ── 뽑는 순간과 결과 ── t 는 누른 뒤의 초: 0.2 기사가 때림, 영웅이 들었으면 눈빛이 바뀌고 0.3초 버팀, 그 뒤 하나씩 토해 천 위에 떨어짐(열 개에 1.7초) */
const MMT = { hit: .2, go: .4, hold: .3, fly: .26, gap: .085 };
/* 이번 뽑기 전에 끼고 있던 것(열 번 안에서 두 번 갈아 꼈으면 맨 처음 것까지 거슬러 간다) */
const mmOld = (g, L) => { let e = OLDG.get(g), n = 0; while (e && L.includes(e.r) && OLDG.has(e.r) && n++ < 40) e = OLDG.get(e.r); return e; };
function plPlan(w) { const L = w.L; w.al = L; if (L.length > 10) { w.xn = L.length - 10; w.L = [...L].sort((a, b) => (b.g - a.g) || (b.p - a.p)).slice(0, 10); } w.bg = Math.max(...w.L.map(g => g.g)); w.on = w.L.map(g => g.st_ ? !!(S.eq[g.s] && S.eq[g.s].g === g.g && S.eq[g.s].e === g.e) : S.eq.includes(g)); let t = w.mg ? .1 : MMT.go + (w.bg > 3 ? MMT.hold : 0); w.t0 = t; if (w.mg) L.forEach(g => { g.mg_ = 1; }); w.tt = w.L.map(g => { const a = t; t += w.L.length > 1 ? MMT.gap + (g.g > 3 ? .12 : 0) : 0; return [a, a + MMT.fly]; }); w.end = w.tt[w.tt.length - 1][1] + .3; }
const mmRows = (n, lo) => n < 5 ? [n] : lo ? n < 6 ? [n] : [Math.ceil(n / 2), n >> 1] : n > 9 ? [3, 4, 3] : n > 8 ? [3, 3, 3] : [Math.ceil(n / 2), n >> 1];
/* 77판: 숫자는 작은데 갈아 낀 때의 까닭(같은 속성을 모으면 덤이 붙는다) */
const mmWhy = (o, n) => { const e = n.e, k = setN(e); return o.e !== e && k > 1 ? ['얼음', '번개', '불'][e] + ' 장비 ' + k + '개가 모여 더 세요' : '옵션까지 보면 더 세서 꼈어요'; };
/* 77판: 같은 장비라 별이 붙은 것. 76판까지는 「이전 +70%, 새 +63%」로 줄어든 것처럼 보였다(1,000번 가운데 별 66번, 줄어 보인 것 24번) */
function mmStar(a, b, X, Y, s, z) {
  at(X, Y, z, () => clothIt({ ...b, star: 0 }, s)); const n = b.star || 0, d = Math.min(64, s * .23); for (let i = 0; i < 5; i++) { const nw = i === n - 1, q = nw ? 1 + .9 * Math.max(0, 1 - (UI.t - UI.w.end) * 3.2) : 1; at(X + (i - 2) * d, Y + s * .5 + 14, q, () => i < n || !INW ? ic(i < n ? 'star' : 'star0', 0, 0, d) : star(0, 0, d / 2.7, 0)); }
  tb(GR[b.g].n + ' ' + GSL[b.s], X, Y - s * .5 - 66, 48, GR[b.g].c, 'center', 500); const y = Y + s * .5 + 88; tb(GST[b.s] + ' +' + a.p + '%', X - 34, y, 40, '#fff', 'right', 300); at(X, y, .5, () => arrow(1)(52)); tb('+' + b.p + '%', X + 34, y, 54, GRN, 'left', 260);
}
/* 물건 하나: 등급 색 깔개 위의 그림, 그 아래에 등급과 힘. 글은 그림과 겹치지 않는다 */
function mmIt(g, X, Y, s, t, on, done) {
  const tp_ = g.g > 1 && UI.w && g.g >= (UI.w.bg || 9), land = Math.max(0, 1 - t * 7), a = done && !on && !tp_ ? Math.max(.5, 1 - (UI.t - done) * 2.5) : 1, z = (1 + .22 * land) * (done && !on && !tp_ ? .9 : 1); 
  x.globalAlpha = a; x.save(); x.translate(X, Y); x.scale(z * (1 + .1 * land), z * (1 - .12 * land)); clothIt(g, s); x.restore(); x.globalAlpha = 1;
  tb(GR[g.g].n, X, Y + s * .5 + 20, s > 220 ? 46 : 33, GR[g.g].c); const lg_ = s > 220; tb(done && g.st_ && !lg_ ? '별 +1' : !done || on || lg_ ? (lg_ ? GST[g.s] + ' ' : on ? '▲ ' : '') + '+' + g.p + '%' : g.mg_ || g.bg_ ? '가방에' : '빛가루 +' + DST[g.g], X, Y + s * .5 + (lg_ ? 66 : 53), lg_ ? 38 : 33, on || done && g.st_ ? GRN : !done || lg_ ? '#fff' : g.mg_ || g.bg_ ? SKY : '#d3e6ff', 'center', lg_ ? 380 : s * 1.08);
  if (on && done) { const u = cl((UI.t - done) / .22), q = u < 1 ? 1.5 - .5 * u : 1 + .05 * Math.sin(UI.t * 6); at(X + s * .38, Y - s * .36, u > 0 ? q : 0, () => ic('p_ok', 0, 0, Math.min(84, s * .4))); }
}
function scPulled(T, dt) {
  const w = UI.w; if (!w.tt) { plPlan(w); if (gnPull(w)) return; } mmLoad(); if (!w.on) w.on = w.L.map(() => false); const L = w.L, n = L.length, end = w.end, t = UI.t, lo = H < 1660, mg = w.mg, done = t > end ? end : 0; HIT = [];
  const bh = 140, by = H - 170, mz = Math.max(190, Math.min(lo ? 250 : 370, H * .2)), ct = T + mz + 6, sz = lo ? 178 : 306, cb = by - 14 - sz, X0 = 8, cw = W - 16; mawRm('pulled', ct - 8);
  /* 굴의 두 배우 */
  const last = w.tt[n - 1][0], hx = W * .64, hw = mz * (1.12 - (done ? .12 : 0)) * mmG(), fy = ct + 10; let p = 0, q = 0, sh = 0;
  if (!mg) {
    if (t > MMT.hit && !w.ht) { w.ht = 1; w.hs = t; snd('hit', .8, .8); snd('boom', .5, 1.2); buzz(30); } if (t >= MMT.hit && t < MMT.hit + .16) { p = 1; q = .16 * (1 - (t - MMT.hit) / .16); } else if (t >= w.t0 - .04 && t < last + .16) { p = 2; const i = w.tt.findIndex(v => t < v[0] + .06 && t >= v[0] - .03); q = i < 0 ? 0 : -.07; } else if (t > MMT.hit && t < w.t0) { sh = Math.sin(t * 75) * (4 + 14 * cl((t - MMT.hit) / MMT.hold)); q = -.04; } else q = .018 * Math.sin(t * 2.6);
    mimic(p, hx + sh, fy, hw, { q, g: t > MMT.hit && t < last + .5 ? w.bg : 0 }); if (t >= MMT.hit && t < MMT.hit + .16) burst(hx - hw * .42, fy - hw * .42, hw * .3 * (.6 + 3 * (t - MMT.hit)), '#ffe14a', .3, 10);
    const u = cl(t / .42), nr = u < .48 ? ease(u / .48) : 1 - ease((u - .48) / .52), kx = W * .17 + nr * (hx - hw * .5 - 90 - W * .17), kh = mz * .74; u < 1 ? mmKn(kx, fy + 8 - nr * 26, kh, 'slash', 11 + Math.min(12, u * 17)) : mmKn(W * .17, fy + 8, kh);
  } else { flagT('합성 결과', T + 76); mmKn(W * .64, fy + 8, mz * .78); }
  { const e = done ? by - (mg ? 14 : 78) : cb; frmW(X0 - 4, ct - 14, cw + 8, e - ct + 14); } /* 끝난 뒤에는 판을 아래로 늘여 결과 글까지 한 판에 담는다(금화 더미 위의 글이 안 읽혔다) */
  /* 가진 다이아: 다시 뽑을지 여기서 바로 정할 수 있게 */
  if (!mg && !w.gift) { sl('pill', 12, T + 2, 236, 62); dia(50, T + 32, 21); tb(fmt(S.dia), 82, T + 33, 38, '#fff', 'left', 150); }
  /* 천 위의 자리 */ NITE = 1;
  const ca = ct + (cb - ct) * .06, cc = cb - (cb - ct) * .115 - (w.xn ? 38 : 0), one = n === 1, g0 = L[0], ov = one && !mg ? OLDG.get(g0) : 0, sr = ov && g0.st_ ? S.eq[g0.s] : 0, od = sr ? 0 : ov, R = mmRows(n, lo), rh = (cc - ca) / R.length, mr = Math.max(...R), s = one ? Math.min(300, (cc - ca) * .5, od ? 260 : sr ? lo ? 280 : 360 : 300) : Math.min(212, (cw - 120) / mr - 14, rh - 88), st = one ? 0 : (cw - 120) / mr;
  const P = one ? [[od ? W * .71 : W / 2, (ca + cc) / 2 - (od ? lo ? 40 : 90 : 30)]] : []; if (!one) R.forEach((c, r) => { for (let i = 0; i < c; i++) P.push([W / 2 + (i - (c - 1) / 2) * st, ca + rh * (r + .5) - 32]); });
  if (od) { const Y = P[0][1], z = s * .78; x.globalAlpha = done && w.on[0] ? .55 : 1; at(W * .26, Y + s * .06, 1, () => clothIt(od, z)); x.globalAlpha = 1; tb(GR[od.g].n, W * .26, Y + s * .5 + 20, 38, GR[od.g].c); tb(GST[od.s] + ' +' + od.p + '%', W * .26, Y + s * .5 + 60, 33); tb((done && w.on[0] ? '이전 ' : '지금 낀 ') + GSL[g0.s], W * .26, Y - s * .5 - 58, 38, '#fff'); tb('새 ' + GSL[g0.s], W * .71, Y - s * .5 - 58, 38, '#fff'); if (!lo) [[od, W * .26], [g0, W * .71]].forEach(([g, X]) => (g === od || t > w.tt[0][1]) && (g.o || []).slice(0, 3).forEach((q, i) => tb(opT(q), X, Y + s * .5 + 124 + i * 42, 33, '#cfe0ff', 'center', 340))); if (done) at(W * .49, Y + s * .06, pp(end, .2), () => arrow(1)(104)); }
  if (sr && done) { mmStar(ov, sr, P[0][0], P[0][1], s, pp(end, .24)); } else
  L.forEach((g, i) => { const u = t - w.tt[i][1]; if (u > 0 && g.g > 3) burst(P[i][0], P[i][1] - s * .08, s * (g.g > 4 ? .56 : .5) * (.5 + .5 * cl(u * 6)), GR[g.g].c, .2 + g.g, g.g > 4 ? 14 : 10); });
  L.forEach((g, i) => { const [a, b] = w.tt[i], [X, Y] = P[i]; if (t < a) return; if (t < b) { const u = (t - a) / (b - a), sx = mg ? X : hx - hw * .1, sy = mg ? ct - 60 : fy - hw * .42; at(sx + (X - sx) * u, sy + (Y - sy) * u - Math.sin(u * Math.PI) * (mg ? 0 : 130), .35 + .65 * u, () => { x.rotate((1 - u) * -2.2); ic(gic(g), 0, 0, s * .82); }); return; }
    if (w.k < i) { w.k = i; snd(g.g > 4 ? 'win' : g.g > 2 ? 'join' : 'tap', g.g > 4 ? .6 : .35, 1 + g.g * .1); if (g.g > 3) buzz(30); } if (!(sr && done)) mmIt(g, X, Y, s, t - b, w.on[i], done); });
  if (!done) { hit('pskip', 0, 0, W, H, () => { UI.t = Math.max(UI.t, end + .4); w.k = n; if (L.some(g => g.g > 4)) snd('win', .6); }); NITE = 0; return; }
  /* 결과: 힘이 얼마나 올랐는지 가장 크게, 새로 낀 것, 확정까지 남은 횟수 */
  const y = cb + 14, up = w.d > 0, nb = Object.values(w.al.filter(g => S.eq[g.s] === g || g.st_ && S.eq[g.s] && S.eq[g.s].g === g.g && S.eq[g.s].e === g.e).reduce((a, g) => { if (!a[g.s] || S.eq[g.s] === g) a[g.s] = g; return a; }, {})), u = cl((t - end) / .5), dx = w.b > 0;
  if (one && !mg) tb(w.on[0] ? g0.st_ ? '같은 것이라 별이 붙었어요' : od && g0.p <= od.p ? mmWhy(od, g0) : '더 세서 바로 꼈어요' : (od && g0.p > od.p ? '옵션까지 보면 ' : '') + (g0.bg_ ? '지금 것이 더 세서 가방에 넣었어요' : '지금 것이 더 세서 빛가루로 바꿨어요'), W / 2, cc - 6, 38, w.on[0] ? GRN : '#fff', 'center', cw - 140); else if (w.xn) tb('그 밖에 ' + w.xn + '개도 받았어요', W / 2, cc + 22, 33, '#fff', 'center', cw - 140);
  const py = y + (lo ? 16 : one && !mg ? 108 : 18); if (up) tb('전투력 ▲ ' + fmt(Math.round(w.d * (1 - Math.pow(1 - u, 3)))), dx ? W * .38 : W / 2, py, lo ? 54 : 70, GRN, 'center', dx ? 500 : W - 130); else tb(mg ? '합쳤어요' : nb.some(g => GST[g.s] === '금화') ? '금화를 더 많이 벌어요' : '이번에는 더 센 것이 없어요', dx ? W * .37 : W / 2, py, 44, '#fff', 'center', dx ? 480 : W - 130);
  if (dx) { dia(W - 262, py, 22, DUC); tb('빛가루 +' + fmt(w.b), W - 232, py, 35, '#d3e6ff', 'left', 176); }
  if (!lo) { const m = nb.length, B = nb.slice().sort((a, b) => b.g - a.g || b.p - a.p).slice(0, 3), Y = y + 112; if (!one && m) { B.forEach((g, i) => { const X = W / 2 + (i - (B.length - 1) / 2) * 250, o = mmOld(g, w.al); at(X, Y, pp(end + .12 + i * .1, .24), () => { if (o) { x.globalAlpha = .6; ic(gic(o), -88, 6, 54); x.globalAlpha = 1; at(-48, 4, 1, () => arrow(1)(26)); } const a = o ? 46 : 20; ic(gic(g), a - 52, 0, 92); tb(GSL[g.s], a, -19, 33, '#fff', 'left', 84); tb(g.st_ ? '별 +1' : o && g.p > o.p ? '+' + (g.p - o.p) + '%' : o ? '옵션' : '새로', a, 21, 33, GRN, 'left', 84); }); }); if (m > 3) tb('새로 낀 장비 ' + m + '개', W / 2, y + 178, 33, YE); } else if (!one && dx) tb('안 낀 장비는 빛가루가 됐어요', W / 2, Y, 33, SKY, 'center', W - 60); }
  if (!mg) mmPity(0, by - (lo ? 66 : 64), 1);
  const cl_ = () => { UI.s = ''; UI.t = 0; snd('tap', .3); }; if (mg || w.gift) return bt('p0', 'gray', W / 2 - 200, by, 400, bh, '닫기', cl_, { z: 46 });
  bt('p0', 'gray', 20, by, 212, bh, '닫기', cl_, { z: 46 }); for (const [id, c, X, bw, k] of [['p2', 'blue', 246, 268, 1], ['p1', 'red', 528, 316, 10]]) { const ok = S.dia >= GC * k; bt(id, c, X, by, bw, bh, '', () => doPull(k), { z: 46 }); tb(k + '번 더', X + bw / 2, by + 44, 46); dia(X + bw / 2 - 38, by + 97, 22); tb(GC * k, X + bw / 2 - 6, by + 98, 38, ok ? '#fff' : '#ffb0a0', 'left'); }
}
