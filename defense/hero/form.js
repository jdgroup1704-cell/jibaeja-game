'use strict';
/* ── 90판: 싸움의 대열 ──
   2027-01-01 01:59 대표님 「유닛 배치 이거 맞아? 겹치잖아. 기사가 움직일 때마다 캐릭터들을 다 겹쳐버리네」(3-7 사진).
   잰 것(kit/pix90.py, 점 단위): 뒤에 선 내 편이 기사의 망토에 20% 넘게 덮인 때 25%, 등에 태운 몬스터는 늘 63% 가려짐. 왼쪽 땅은 비어 있었다.
   고친 것: 내 편은 왼쪽 빈 땅에 한 줄로 서고, 기사가 다가오면 미리 비켜선다. 태운 몬스터는 어깨 위에 작게 앉아 온몸이 보인다. 큰 전갈의 혼은 왼쪽 위에서 쏜다.
   싸움의 셈은 안 건드린다: gPos 의 자리와 맞는 때는 그대로 두고 그리는 자리만 옮긴다. 끄는 스위치 FMO = 0 */
let FMO = 1, FMX = [[130, 0], [-8, 0], [6, 12]], FMC = 188, FMF = 150; /* 자리마다 [가로, 세로 더하기], 망토의 길이 */
const fmoOn = () => FMO && felOn() && G.st !== 'home' && !window.NSV;
/* 걸음: 비켜야 하면 바로 비키고, 비킨 뒤에는 0.8초 섰다가 거리가 벌어졌을 때만 따라온다(칼질마다 앞뒤로 출렁이지 않게). 한 걸음의 윗선은 1초에 FMV */
let FMV = 840; const fmoGo = (o, v, t, now) => { if (now) return t; const q = t - v; if (q < -2) { o.fw = felT + .8; o.fg = 0; return v + Math.max(q * felK(.3), -FMV * felD); } if (q > 44) o.fg = 1; if (q < 4) o.fg = 0; return o.fg && felT > (o.fw || 0) ? v + Math.min(q * felK(.05), 260 * felD) : v; };
const fmoW = p => { const q = MB[p.id]; return gH(p) * Math.min(1.12, q ? q[0] / q[4] * .8 : 1) / 2; };
function fmoT() {
  const on = fmoOn(), kX = P.X + KGV, d = P.dir || 1, rd = wrOn() ? 14 + 62 * (G.fmw ? G.fmw[0] : 0) : 0, kL = kX - (d > 0 ? FMC + rd : 80), kR = kX + (d > 0 ? 80 : FMC), E = CX - W / 2 / BS;
  for (const p of POW) {
    if (!p.dq) p.dq = [0, 0]; let tx = 0, ty = 0; if (on && FMX[p.s] && !p.br) {
      const [X, Y] = [GS[p.s][0], GY + GS[p.s][1]], w = fmoW(p), h = gH(p), Y1 = Y + FMX[p.s][1], hit = Y1 > P.Y - 235 && Y1 - h < P.Y + 14; let x1 = FMX[p.s][0];
      /* 기사와 일정한 간격으로 따라다닌다: 앞으로 가면 천천히 따라오고(FMF 까지) 물러나면 빨리 비킨다 */ x1 = Math.max(E + w + 8, Math.min(x1 + FMF, kL - w - (hit ? 0 : -60) - 14)); tx = x1 - X; ty = Y1 - Y;
      /* 왼쪽에 더 물러날 땅이 없으면 위아래로 비킨다 */
      if (hit && x1 + w > kL + 18 && x1 - w < kR) ty += p.s === 2 ? cl(P.Y + 14 + h - Y1, 0, 170) : -cl(Y1 - (P.Y - 235), 0, 170);
    }
    /* 비킬 때는 빠르게, 돌아올 때는 천천히: 기사를 따라 이리저리 흔들리지 않는다 */
    const back = tx < p.dq[0] || Math.abs(ty) > Math.abs(p.dq[1]) + 2, k = p.dq0 ? felK(back ? .3 : .025) : 1; p.dq0 = 1; const x0 = p.dq[0]; p.dq[0] = fmoGo(p, p.dq[0], tx, p.dq1 ? 0 : 1); p.dq1 = 1; p.dv = (p.dv || 0) * .8 + Math.abs(p.dq[0] - x0) / felD * .2; p.dq[1] += (ty - p.dq[1]) * k;
  }
}
/* 그리는 자리: 뛰어나간 재주(lp)나 이제 막 들어오는 때(in)에는 그만큼만 */
const fmoQ = p => !p || !p.dq || !fmoOn() ? 0 : ease(p.in / .55) * (p.lp ? 1 - tlK(p.lp) : 1), fmoX = p => fmoQ(p) * (p && p.dq ? p.dq[0] : 0), fmoY = p => fmoQ(p) * (p && p.dq ? p.dq[1] : 0);
/* 들어와 설 자리(돌아선 몬스터가 걸어오는 끝) */
const fmoGX = p => p && p.dq && fmoOn() ? p.dq[0] : 0, fmoGY = p => p && p.dq && fmoOn() ? p.dq[1] : 0;
{
  const r0 = render; render = function (dt) { fmoT(); r0(dt); };
  const g0 = drawG; drawG = function (p) { /* 옮겨 갈 때는 미끄러지지 않고 통통 걷는다(박자는 저마다) */ const X = fmoX(p), hop = X ? Math.min(1, (p.dv || 0) / 140) : 0, Y = fmoY(p) - hop * Math.abs(Math.sin(p.t * 11 + p.s * 1.9)) * 13; if (!X && !Y) return g0(p); x.save(); x.translate(X, Y); try { g0(p); } finally { x.restore(); } p.tx += X; p.ty += Y; };
  /* 따라다니는 꼬마 둘(거인, 세쌍머리)도 같은 대열의 빈 칸에: 전에는 내 편하고만 안 겹치게 해서 늘 기사 바로 뒤에 묻혔다(12-27 20:17 에도 같은 말씀) */
  const s0 = gtSpot; gtSpot = function (ex) {
    if (!fmoOn()) return s0(ex); const i = ex && S.gt && S.gt.n && !S.gtO ? 1 : 0, lim = (H - 640 - BY) / BS - GY - 4, at = k => { const p = POW.find(p => p.s === k && !(p.hd > 0)); return p ? [GS[k][1] + FMX[k][1], gH(p) * .9] : 0; }, a0 = at(0), a1 = at(1), a2 = at(2), L = [];
    /* 빈 칸: 둘째와 셋째 사이, 맨 위, 맨 아래. [발 자리, 크기]. 좁으면 조금 작게 선다(없애지 않는다) */
    const put = (top, bot) => { const y = Math.min(bot, lim), z = Math.min(1, (y - top) / 132); if (z >= .62) L.push([y, z]); };
    put(a1 ? a1[0] - 12 : -262, a2 ? Math.min(2, a2[0] - a2[1] - 12) : 2); put(a0 ? 1e9 : -420, a1 ? Math.min(-262, a1[0] - a1[1] + 2) : -262); put((a2 ? a2[0] : 128) - 8, 268); const c_ = L[i]; if (!c_) return null; const y = c_[0];
    const Y = GY + y, kX = P.X + 0, d = P.dir || 1, kL = kX - (d > 0 ? FMC : 80), E = CX - W / 2 / BS, near = Y > P.Y - 235 && Y - 150 < P.Y + 14, x1 = Math.max(E + 58, Math.min(-74 + FMF, kL - 62 - 20 + (near ? 0 : 60))), q = G.fmp = G.fmp || {};
    (G.fmz = G.fmz || {})[Math.round(y)] = c_[1]; if (!q[i] || Math.abs(q[i][1] - Y) > 1) q[i] = [x1, Y, felT]; else if (q[i][2] !== felT) { q[i][0] = fmoGo(q[i], q[i][0], x1); q[i][2] = felT; } return [q[i][0], Y];
  };
  const h0 = gtHide; gtHide = function (X, Y) {
    if (!fmoOn()) return h0(X, Y); const zz = (G.fmz || {})[Math.round(Y - GY)] || 1, b = [X - 48 * zz, Y - 134 * zz, X + 48 * zz, Y], hit = (a, c, w, h) => Math.max(0, Math.min(b[2], a + w) - Math.max(b[0], a - w)) * Math.max(0, Math.min(b[3], c) - Math.max(b[1], c - h)) > 1700; let k = 0;
    for (const p of POW) if (!(p.hd > 0)) { const [a, c] = gPos(p); if (hit(a + fmoX(p), c + fmoY(p), fmoW(p) * .8, gH(p) * .92)) k = 1; } for (const o of TN) if (hit(o.X, o.Y, o.h * .35, o.h)) k = 1; const d = P.dir || 1; if (hit(P.X - 40 * d, P.Y, 95, 205)) k = 1;
    const m = G.fmh = G.fmh || {}, i = Math.round(Y - GY), z = (G.fmz || {})[i] || 1, o = m[i] || (m[i] = [1, felT]); if (o[1] !== felT) { o[0] = cl(o[0] + (k ? -1 : 1) * Math.min(.05, felT - o[1]) / (k ? .12 : .3)); o[1] = felT; } return o[0] * z;
  };
  const t0 = swTop; swTop = function () { t0(); if (fmoOn() && G.st === 'fight' && !(shHide_())) wrDraw(1); };
  /* 태운 몬스터: 어깨 위에 작게, 기사 앞에. 때릴 때는 어깨에서 뛰어나가며 커진다 */
  const w0 = wrDraw; wrDraw = function (top) {
    if (!fmoOn()) return w0(top); const id = wrOn(); if (!id || G.st === 'lose' || !top) return;
    const a = wrAtk(), f = WRF[id], j = (f === 0 || f === 2) && a > .02, u = j ? Math.min(1, a * 1.25) : 0, d = P.dir || 1, up = G.wrA > 0 ? Math.sin(cl(1 - G.wrA / .7) * Math.PI) : 0, ph = f > 2 && P.act && P.an === 'slash' ? wrPh(P.f + (P.ft || 0) * 24) : 0;
    /* 내려친 그림(10, 11번)은 몸통이 발보다 뒤로 기울어 있다: 그때는 더 뒤쪽 어깨로 */
    const sw = !shGuard() && swPose(), n = sw ? sw[0] : P.an === 'slash' ? P.f | 0 : -1, lean = n === 10 || n === 11 ? 1 : 0, q = G.fmw = G.fmw || [0, felT]; if (q[1] !== felT) { q[0] += (lean - q[0]) * felK(.4); q[1] = felT; }
    const X0 = P.X - 84 * q[0] * d - (P.hurt > 0 ? P.hurt * 60 : 0) - 106 * d, Y0 = P.Y + P.jy - 122 - 34 * q[0], h = wrH(id) * FMS;
    const X = X0 + (j ? (f === 2 ? 250 : 270) * u * d : 0), Y = Y0 - 60 * up - (j ? 150 * Math.sin(Math.min(1, u * 1.18) * Math.PI) - 80 * u : 0) + Math.sin(G.t * 5) * 2;
    x.save(); x.translate(X, Y); if (ph) { x.translate(ph > 0 ? 10 * ph * d : 8 * ph * d, -6 * Math.abs(ph)); x.rotate(d * .16 * ph); } ghost(id, 0, 0, h * (1 + (f === 2 ? .75 : .6) * u + .3 * up + (ph > 0 ? .26 : .1) * Math.abs(ph)), j ? .25 + .5 * u : -1, G.t, 1, d, frAu(id)); x.restore(); x.globalAlpha = 1;
  };
}
let FMS = .7;
/* 큰 전갈의 혼이 서는 자리: 기사 바로 뒤(내 편의 자리)가 아니라 왼쪽 위 */
const fmoTail = d => fmoOn() ? [CX - W / 2 / BS + 170, GY - 318, 215] : [P.X - d * 190, P.Y + 40, 280];
