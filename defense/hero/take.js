'use strict';
/* ── 99판: 빼앗는 순간은 싸움 위에 얹힌 효과가 아니라, 싸움이 잠깐 자리를 내주는 한 장면 ──
   잰 것(kit/hop99.py, take99.py, 98판): ① 빼앗는 그 순간 몬스터가 위로 순간이동했다(38번 가운데 82%가 20점 넘게, 가장 큰 것 103점). 95판에서 싸움터를 넓게 펼칠 때 돌아선 몬스터만 빠뜨린 탓(wide.js 에서 고침)
   ② 돌아서는 동안 몸의 22%가 가려졌고 나쁠 때는 77% ③ 처음 본 눈: 「힘을 빼앗는 장면보다 광역 공격으로 쓰러뜨리는 장면처럼 보인다」. 여섯 장 가운데 셋에서 눈이 「한꺼번에!」 글씨로 갔다.
   고친 것: 빼앗기는 몬스터를 모든 그림보다 앞에 그리고, 그 몸에 걸치는 숫자와 이름표와 글씨가 비켜선다. 발톱이 닫히며 붉은 그림자(저주)를 몸에서 뜯어 칼로 끌고 가고, 몸은 어두워지지 않고 제 빛깔로 남고, 그 위에 푸른 깃발이 내려와 꽂힌다.
   챗GPT(99판): 「효과를 더하는 것보다 순간이동과 가림을 없애는 것이 먼저」. 사슬과 느낌표는 그래서 넣지 않았다.
   그리는 것뿐이다. 싸움의 셈, 빠르기, 난수는 그대로. 끄는 스위치 TKO = 0 */
let TKO = 1, TKN = null, TKS = null, TKL = [], TKB = []; /* 지금 그리는 숫자, 바꿔 둔 숫자 묶음, 이미 놓은 글, 비켜야 할 몸 */
const tkOn = () => TKO && typeof v3 === 'function' && v3() && felOn() && G.st !== 'home' && !window.NSV && !shHide_();
/* 주인공: 돌아서는 중인 몬스터(친구 자리로 가기 전까지), 그리고 곧 빼앗을 적(0.6초 앞부터) */
const tkTurn = o => !o.go && !o.boss && o.t < (hgOn(o) ? hgE(o) : 1.36), tkNow = () => tkOn() && TN.some(tkTurn), tkSig = m => m.hp > 0 && m.sig && m.sig.L - m.sig.t < .6;
const tkPx = (X, Y) => { const p = new DOMPoint(X, Y).matrixTransform(x.getTransform()); return [p.x, p.y]; }, tkW = id => { const q = MB[id]; return q ? q[0] / q[4] * .36 : .4; };
function tkBoxes() {
  const B = [], add = (id, X, top, h) => { const w = h * tkW(id), [a, b] = tkPx(X - w, top), [c, d] = tkPx(X + w, top + h); B.push([a, b, c, d]); };
  for (const o of TN) if (tkTurn(o) && o.tx !== undefined) add(o.id, o.tx, o.ty, o.h * hgZ(o)); for (const m of MO) if (tkSig(m) && m.bx !== undefined) add(m.id, m.bx, m.by, m.h); return B;
}
const tkHit = (a, b, k = 0) => a[0] < b[2] - k && a[2] > b[0] + k && a[1] < b[3] - k && a[3] > b[1] + k;
/* 숫자는 없애지 않고 비켜 세운다(챗GPT: 숨기면 강해진 맛이 사라진다). 위, 오른쪽, 왼쪽, 더 위 차례로 빈자리. 한 번 정한 쪽은 그 숫자가 사라질 때까지 지킨다 */
{
  const t0 = tx; tx = function (s, X, Y, z, ...r) {
    const n = TKN; if (!n || !TKB.length) return t0(s, X, Y, z, ...r); const T = x.getTransform(), k = Math.hypot(T.a, T.b), [px, py] = tkPx(X, Y); x.font = z + 'px B,G'; const w = x.measureText(s).width * k / 2 + 3, h = z * k * .46, at = (a, b) => [a - w, b - h, a + w, b + h], R = at(px, py), b = TKB.find(b => tkHit(R, b, 3)); if (!b && n.tk === undefined) { TKL.push(R); return t0(s, X, Y, z, ...r); }
    const q = b || n.tkb; if (!q) return t0(s, X, Y, z, ...r); n.tkb = q; const cx = cl(px, w + 4, cv.width - w - 4), my = cl(py, q[1] + h, q[3] - h), C = [[cx, q[1] - h - 3], [q[2] + w + 4, my], [q[0] - w - 4, my], [cx, q[1] - h * 3 - 8]], ok = c => { const a = at(...c); return a[0] > 0 && a[2] < cv.width && !TKB.some(b => tkHit(a, b, 3)) && !TKL.some(b => tkHit(a, b, 2)); };
    let i = n.tk !== undefined && ok(C[n.tk]) ? n.tk : C.findIndex(ok); if (i < 0) { if (!n.me) return; i = 1; } n.tk = i; TKL.push(at(...C[i])); x.setTransform(T.a, T.b, T.c, T.d, T.e + C[i][0] - px, T.f + C[i][1] - py); t0(s, X, Y, z, ...r); x.setTransform(T);
  };
  /* openSay 는 숫자를 그리기 바로 앞에 불린다. 여기서만 숫자 묶음에 「지금 이 숫자」를 알려 주는 것을 끼우고, 다 그리면 되돌린다 */
  const o0 = openSay; openSay = function () { o0(); if (!TKO || TKS || !v3() || !felOn()) return; const am = G.am && !G.cut; if (!am) { if (!tkOn()) return; TKB = tkBoxes(); TKL = []; if (!TKB.length) return; } const L = NUM, A = L.slice(); /* 뜯어내는 동안은 가장 큰 숫자 하나만: 옆의 적 위에 노란 숫자 셋이 쌓여 눈을 빼앗았다 */ const one = TN.some(o => tkTurn(o) && o.t < .8) ? L.reduce((a, n) => n.me || a && a.v >= n.v ? a : n, null) : 0; A[Symbol.iterator] = function* () { for (const n of L) { if (one && n !== one && !n.me || am && n.m && n.m.gone) continue; /* 「모두 빼앗기」로 잡힌 적의 얼굴에 뜬 뜻 없는 숫자(167, 148)도 뺀다 */ TKN = n; yield n; } TKN = null; }; TKS = L; NUM = A; };
  const w0 = world, w1 = function () { try { w0(); } finally { if (TKS) { NUM = TKS; TKS = null; } TKN = null; TKB = []; } }; w1.wd = w0.wd; world = w1;
  /* 다른 적의 막대와 이름표는 주인공의 몸 위에 얹지 않는다 */
  const b0 = barM; barM = function (m) { if (tkOn() && m.bx !== undefined && !m.boss) for (const o of TN) if (tkTurn(o) && o.tx !== undefined) { const h = o.h * hgZ(o), w = h * tkW(o.id) + (m.el ? 76 : 48); if (Math.abs(m.bx - o.tx) < w && m.by > o.ty - 26 && m.by - (m.el ? 60 : 22) < o.ty + h) return; } return b0(m); };
}
/* ── 몸을 가장 앞에 ── 돌아선 몬스터를 그릴 때의 자세를 적어 두었다가 효과와 기사를 모두 그린 뒤 그대로 한 번 더 */
{
  const d0 = drawT; drawT = function (o) {
    if (!tkOn() || !tkTurn(o)) return d0(o); const g0 = ghost; ghost = function (...a) { o.tkg = [x.getTransform(), a]; return g0(...a); }; try { return d0(o); } finally { ghost = g0; }
  };
}
/* ── 뜯어내기 ── 화면 시계(felT)로: 싸움이 멈칫하는 동안에도 발톱은 움직인다 */
const tkRipT = o => { if (o.tks === undefined) o.tks = felT; const s = felT - o.tks; return [s, cl(Math.max((s - .14) / .8, (o.t - .08) / .34))]; };
function tkClaw(X, Y, h, q, rot, a) { const im = owImg(); if (!im || a <= 0) return; const k = h / 234; x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(-q * k, k); x.rotate(rot); x.drawImage(im, ...OWR.hand, -236, -128, 258, 234); x.restore(); x.globalAlpha = 1; }
function tkRip(o) {
  const g = o.tkg; if (!g) return; const [s, u] = tkRipT(o), h = o.h, d = P.dir || 1, hand = !o.au, e = ease(cl(u)), Y = o.Y - (o.fly || 0), mid = Y - h * .45, H0 = Math.min(210, Math.max(150, h * .72)) * (hand ? 1.15 : 1), bite = cl(s / .1), pull = Math.sin(cl(u * 1.6) * Math.PI) * Math.min(26, h * .14), X = o.X - pull * d;
  /* 밝은 테를 두른 제 빛깔의 몸. 물릴 때 살짝 눌리고, 뜯길 때 기사 쪽으로 끌렸다 돌아온다 */
  const w = 6 * cl(s / .08) * (1 - cl((o.t - .42) / .16)), q = 1 - .12 * Math.sin(cl(s / .16) * Math.PI), put = (c, k, a, x_, y_, z = h, sq = q) => trPut(o.id, c, k, x_, y_, z, a, sq); for (let i = 0; i < 8 && w > .5; i++) put('#e9fbff', 1, 1, X + Math.cos(i * .785) * w, Y + Math.sin(i * .785) * w); put('#ffffff', .5 * Math.round(2 * (1 - cl(s / .09))) / 2, 1, X, Y);
  /* 붉은 그림자가 칼로 끌려간다. 몸에서 한 뼘 떨어질 때부터 보인다 */
  if (u < 1) { const X1 = P.X + 92 * d, Y1 = P.Y - 92, v = u <= 0 ? 0 : .2 * ease(cl(u * 7)) + .8 * Math.pow(cl(u), 1.3), at = k => { const t = cl(v - k); return [o.X + (X1 - o.X) * t, mid + (Y1 - mid) * t - Math.sin(t * Math.PI) * 70 - h * .34 * ease(cl(u * 5)) * (1 - t), 1 + .1 * Math.sin(t * Math.PI) - .62 * t * t]; }, A = cl(u * 5) * (1 - cl((u - .86) / .14)); for (const [k, a] of [[.16, .22], [.08, .4], [0, .95]]) { const [a1, b1, z] = at(k); put('#e0143c', .64, A * a, a1, b1 + h * .45 * z, h * z, 1 - .25 * v); }
    /* 기사 쪽 발톱이 그림자를 쥐고 끌고, 먼 쪽 발톱은 물었다가 놓는다 */
    const [cx, cy, z] = at(0), W_ = Math.min(150, Math.max(54, h * .32)); tkClaw(cx - d * W_ * z * .72, cy - 4, H0 * (.55 + .5 * z), -d, .12 + .1 * bite, 1 - cl((u - .62) / .22)); tkClaw(o.X + d * (W_ + h * .1 + 8) * (1.06 - .24 * bite + .7 * cl(u * 2)), mid, H0, d, .12 + .1 * bite - .3 * cl(u * 2), 1 - cl(u * 2.4)); }
  /* 깃발이 꽂히는 순간 푸르게 한 번 */
  if (o.t > .5) put('#59d0ff', .6, .55 * (1 - cl((o.t - .5) / .1)), X, Y);
}
/* 「모두 빼앗기」도 같은 말로: 잡힌 적마다 붉은 그림자가 몸에서 빠져나와 칼로 모인다. 여럿이라 발톱은 없이 */
{ const a0 = drawAr; drawAr = function (o) { a0(o); if (!TKO || o.soul || !(felOn() && v3()) || o.t < .04 || o.t > .52) return; const d = P.dir || 1, u = (o.t - .04) / .46, v = Math.pow(cl(u), 1.5), h = o.h, mid = o.Y - (o.fly || 0) - h * .5, X1 = P.X + 60 * d, Y1 = P.Y - 120; for (const [k, a] of [[.14, .3], [0, .95]]) { const t = cl(v - k), z = 1 + .12 * Math.sin(t * Math.PI) - .6 * t * t; trPut(o.id, '#e0143c', .64, o.X + (X1 - o.X) * t, mid + (Y1 - mid) * t - Math.sin(t * Math.PI) * 90 + h * .5 * z, h * z, a * cl(u * 6) * (1 - cl((u - .85) / .15))); } }; }
/* 군대의 몸도 효과 위에 한 번 더. 기사보다는 뒤에 */
{ const a1 = drawAr; drawAr = function (o) { if (!TKO || o.soul || !felOn() || !v3()) return a1(o); const g0 = ghost; ghost = function (...a) { o.tkg = [x.getTransform(), a]; return g0(...a); }; try { return a1(o); } finally { ghost = g0; } };
  const t1 = swTop; swTop = function () { if (TKO && G.am && !G.cut && !G.am.fin && v3() && felOn()) [...AR].sort((a, b) => a.Y - b.Y).forEach(o => { if (o.soul || !o.tkg || o.t < .5) return; x.save(); x.setTransform(o.tkg[0]); ghost(...o.tkg[1]); x.restore(); x.globalAlpha = 1; }); return t1(); }; }
/* 군대가 설 자리: 기사의 위아래 빈 땅. 전에는 등 뒤에 줄을 서서 기사의 몸과 망토에 내내 가렸다(대표님 2027-01-01 01:59 「기사가 움직일 때마다 캐릭터들을 다 겹쳐버리네」) */
const TKA = [[-44, 152], [64, -222], [140, 176], [196, -236], [-150, 196], [-140, -240]];
function tkArmy(o) { if (!TKO || !v3() || !felOn()) return 0; const q = TKA[o.i % 6], d = P.dir || 1, e = W / 2 / BS - 70; return [cl(P.X + KGV + q[0] * d, CX - e, CX + e), P.Y + q[1]]; }
/* 깃발이 내려와 꽂힌다: 돌아서는 바로 그 박자(0.6초). 그리는 것은 home.js, 여기는 내려오는 몫 [1 = 꽂힘, 올라간 높이, 진하기]. 돌아서기 전에 띄우면 아직 적인데 내 편 표시가 보인다(home_gate) */
const tkFall = t => { const u = cl((t - .6) / .13); return [u, 84 * (1 - u * u), cl(.3 + u * 4)]; };
/* 빛나는 적을 조여 오는 발톱: 기사 쪽 발톱이 기사의 몸을 덮지 않게 그쪽은 덜 벌어진다 */
function tkGrips(L) {
  const im = owImg(); if (!im || G.st !== 'fight') return; for (const [X, Y, h, d, pf, t] of L) for (const q of [-1, 1]) { let D = d; const gap = (X - P.X) * -q; if (gap > 0) D = Math.min(d, Math.max(d * .55, gap - 118)); const k = h / 234 * (pf ? 1.12 : 1); D += h * .07 + 8; tkClaw(X + q * D, Y, 234 * k, q, pf ? .1 : -.06 + .05 * Math.sin(t * 16), Math.min(1, t * 8)); }
}
{
  const t0 = swTop; swTop = function () {
    if (!tkOn()) return t0(); const L = OWG; OWG = []; t0(); x.globalAlpha = 1;
    for (const m of MO) { const v = m.dv; if (!v || !tkSig(m)) continue; x.save(); x.setTransform(v[0]); x.drawImage(v[1], ...v.slice(2)); x.restore(); } tkGrips(L);
    for (const o of TN) { if (!tkTurn(o) || !o.tkg) continue; if (o.t < .6) { TRGD = !!o.gold; try { tkRip(o); } finally { TRGD = undefined; } continue; } const [T, a] = o.tkg; x.save(); x.setTransform(T); ghost(...a); x.restore(); x.globalAlpha = 1; }
  };
}
/* ── 글씨가 비켜선다 ── */
{
  /* 「녹임!」 「감전!」: 주인공이 있는 동안은 쉰다 */
  const g0 = growHud; growHud = function () { if (!tkNow() || !G.rx) return g0(); const r = G.rx; G.rx = null; try { g0(); } finally { G.rx = r; } };
  /* 졸개 수: 저절로일 때는 작게 위로. 직접일 때는 크게 하되 주인공과 기사의 얼굴이 없는 높이로 */
  const h0 = hdSay; hdSay = function () {
    const o = tkOn() && HT && TN.find(o => !o.boss && (o.go || tkTurn(o))); if (!o) { if (!(HT && HT.tk)) return h0(); } else if (HT.tk === undefined) HT.tk = o.au ? 1 : 2;
    if (!HT || UI.s || UI.p) return h0(); const t = HT.t, a = Math.min(1, t * 14, (1 - t) * 5), z = 1 + .5 * Math.max(0, 1 - t * 9); x.setTransform(K, 0, 0, K, 0, 0);
    const u = o && o.tx !== undefined ? flY_(o.ty) : H * .5, kY = flY_(P.Y - 300), top = Math.min(u, kY), big = HT.tk === 2 && HT.w, Y = cl(top - (big ? 92 : 46), H * .168, H * .3); x.globalAlpha = a; x.save(); x.translate(W / 2, Y); x.scale(z, z); if (big) tx(HT.w + ' ' + HT.n + '마리', 0, 0, 66, HT.n >= 14 ? '#ffd93b' : '#8fe6ff', '#0a1a52'); else tx(HT.n + '마리', 0, 0, 46, '#fff', '#0a1a52'); if (HT.best) tx('내 최고 기록!', 0, 62, 44, YE, '#0a1a52'); x.restore(); x.globalAlpha = 1;
  };
}
/* 펼친 싸움터에서의 세계 높이 → 화면 높이. drawT 가 적은 ty 는 이미 펼친 자리라 그대로 쓴다 */
const flY_ = Y => BY + Y * BS - (typeof wdUp === 'function' ? wdUp() : 0);
/* ── 자리 바꾸기 ── 빼앗아 친구가 세지면 데리고 다닐 셋이 그 자리에서 바뀌는데(tmSet), 전에는 가고일과 거미가 뚝 사라지고 해골이 뚝 나타났다(처음 본 눈: 「기존 아군까지 갑자기 바뀌거나 사라져 혼란스럽다」).
   물러나는 친구는 왼쪽으로 걸어 나가고, 새 친구는 왼쪽에서 걸어 들어온다. 싸움은 이미 바뀐 셋으로 하고 모습만 */
let TKW = null, TKX = []; const TKWT = .7;
{
  const r0 = render; render = function (dt) {
    r0(dt); const on = TKO && felOn() && v3() && !window.NSV && (G.st === 'fight' || G.st === 'come' || G.st === 'run') && !UI.p && !UI.s; if (!on) { TKW = null; TKX = []; return; }
    const now = POW.filter(p => !p.br); if (TKW && TKW.g === G.dun && TKW.s === S.st) { for (const p of now) if (p.in > 5 && p.tkn === undefined && !TKW.L.some(q => q.id === p.id)) p.tkn = felT + .65; for (const q of TKW.L) if (q.at && !now.some(p => p.id === q.id)) TKX.push({ id: q.id, at: q.at, t0: felT + .65 }); /* 주인공이 돌아선 다음에: 같이 움직이면 눈이 흩어진다 */ }
    for (const p of now) { const [X, Y] = gPos(p); p.tkl = [X + (fmoX(p) || 0), Y + (fmoY(p) || 0), gH(p)]; } TKW = { g: G.dun, s: S.st, L: now.map(p => ({ id: p.id, at: p.hd > 0 ? 0 : p.tkl })) }; TKX = TKX.filter(o => felT - o.t0 < TKWT);
  };
  const E_ = () => CX - W / 2 / BS;
  const g0 = drawG; drawG = function (p) { const u = p.tkn === undefined ? 1 : (felT - p.tkn) / TKWT; if (u >= 1) return g0(p); const X = gPos(p)[0] + (fmoX(p) || 0), d = (X - E_() + 110) * (1 - ease(cl(u))); x.save(); x.translate(-d, -Math.abs(Math.sin(u * 14)) * 14); try { g0(p); } finally { x.restore(); } p.tx -= d; };
  const p0 = drawP; drawP = function () { for (const o of TKX) { const u = cl((felT - o.t0) / TKWT), [X, Y0, h] = o.at, Y = wdF_(Y0), X1 = X - (X - E_() + 130) * u * u, hop = Math.abs(Math.sin(u * 14)) * 14, go = felT >= o.t0 ? 1 : 0; shadow(X1, Y - 1, h * .36, .26); mineRing(X1, Y, h, frAu(o.id)); /* 깃발은 지금 데리고 다니는 친구만 든다: 물러나는 친구는 발밑의 내 편 고리로 알아본다 */ ghost(o.id, X1, Y - MFL(o.id) - hop, h, -1, G.t, 1, go ? 0 : 1, frAu(o.id)); } return p0(); };
}
const wdF_ = Y => typeof wdF === 'function' && WDA ? wdF(Y) : Y;
