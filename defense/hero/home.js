'use strict';
/* ── 98판: 마을은 메뉴가 아니라 빼앗은 몬스터가 사는 내 영지 ──
   잰 것(kit/town98.py): 몬스터를 종류마다 더 빼앗아도 마을 그림이 한 점도 안 달라졌고, 주민의 키는 22~32px(싸움에서는 50~110px), 이름판 여덟이 똑같은 남색 알약.
   싸움은 처음 본 눈이 같은 종류끼리 섞이면 편을 64점 자신으로만 갈랐다(kit/side98.py). 세 판째 같은 지적.
   고친 것: ① 내 편은 모두 기사의 푸른 깃발을 멘다. 싸움에서도 마을에서도 ② 집마다 주인이 있다. 그 몬스터를 빼앗으면 주인이 되어 저마다 다른 일을 한다 ③ 다음 주인은 그림자로 서 있고 어디서 빼앗는지 말해 준다
   ④ 방금 빼앗은 몬스터가 아랫길로 걸어 들어와 길을 거닌다 ⑤ 이름판은 집마다 제 간판. 지도는 길가의 표지판, 설정은 다른 방처럼 오른쪽 위
   힘, 보상, 난이도는 하나도 안 바꾼다. 그림 드리미나 한 장(kit/cut98.py). 끄는 스위치 HMO = 0 */
let HMO = 1, HMQ = [];
const HMR = { rod: [0, 0, 173, 190], flag: [176, 0, 148, 170], swd: [327, 0, 94, 160], ham: [424, 0, 123, 150], helm: [0, 193, 119, 140], coins: [122, 193, 158, 118], book: [283, 193, 164, 110], pot: [450, 193, 74, 104], cush: [0, 336, 153, 104], coin: [156, 336, 56, 56] };
const hmOn = () => HMO && wnImg('hm');
/* 물건 하나: 가운데(또는 잡는 자리 ax, ay)에 맞춰 그린다 */
function hmIt(k, X, Y, h, rot = 0, ax = .5, ay = .5) { const im = hmOn(); if (!im) return; const r = HMR[k], z = h / r[3]; x.save(); x.translate(X, Y); x.rotate(rot); x.drawImage(im, r[0], r[1], r[2], r[3], -r[2] * ax * z, -r[3] * ay * z, r[2] * z, r[3] * z); x.restore(); }
/* ── ① 기사의 푸른 깃발 ── 깃대의 밑을 (X, Y)에. 천은 여섯 조각으로 잘라 물결친다 */
function hmFlag(X, Y, z, t, a = 1) {
  const im = hmOn(); if (!im || a <= 0) return 0; const r = HMR.flag, px = 128, n = 6, cw = 112 / n; x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(z, z);
  for (let i = 0; i < n; i++) { const f = 1 - i / n, dy = Math.sin(t * 5.2 + f * 3.4) * 7 * f; x.drawImage(im, r[0] + i * cw, r[1], cw + .8, r[3], i * cw - px, dy - r[3], cw + .8, r[3]); }
  x.drawImage(im, r[0] + 112, r[1], r[2] - 112, r[3], 112 - px, -r[3], r[2] - 112, r[3]); x.restore(); return 1;
}
const hmFz = h => Math.max(.56, Math.min(.96, .4 + h * .0021)), hmFb = h => Math.max(.78, Math.min(1.2, .58 + h * .0022)); /* 마을 / 싸움 */
/* ── ② 집의 주인 ── 앞에서부터 차례로 바뀐다. 열일곱 마리가 모두 한 집의 주인감이다 */
const HMC = { up: ['gobl', 'dino', 'golem'], sh: ['slime', 'spider'], sk: ['bat', 'reap'], ge: ['skel', 'knight'], co: ['bow', 'grif'], ad: ['garg', 'drag'], da: ['wolf', 'scorp', 'shroom', 'storm'] };
const HMN = { up: '대장간', sh: '가게', sk: '마법탑', ge: '무기고', co: '경기장', ad: '항구', da: '보물' }, HMH = {}; for (const q in HMC) for (const id of HMC[q]) HMH[id] = q;
const hmOwn = q => { const L = HMC[q]; for (let i = L.length - 1; i >= 0; i--) if (owned(L[i])) return L[i]; return ''; };
/* 다음에 올 주인 하나: 가장 먼저 만날 수 있는 몬스터. 지금 주인보다 앞 차례인 것은 건너뛴다 */
let HMK = '', HMX = null;
function hmNext() {
  const k = S.best + '|' + ownL().length + '|' + (S.nm ? Object.values(S.nm).reduce((a, b) => a + b, 0) : 0); if (k === HMK) return HMX; HMK = k; let b = null; for (const q in HMC) { const L = HMC[q], o = L.indexOf(hmOwn(q)); L.forEach((id, i) => { if (i <= o) return; const [a, c] = whereM(id), v = a || c; if (v && (!b || v < b.v)) b = { q, id, a, v }; }); }
  /* 99판: 새 주인이 다 온 뒤(악몽 땅부터)에는 지금 주인의 「악몽 모습」이 다음 기대다. 조각이 가장 많이 모인 집 하나. 악몽 모습은 51판에서 이미 있던 것이라 새 보상이 아니다 */
  if (!b && S.best > 50) for (const q in HMC) { const id = hmOwn(q), n = id ? (S.nm || {})[id] || 0 : 99; if (n >= NMP) continue; let v = 0; for (let s = S.best + 3; s > 50 && !v; s--) if (hasM(s, id)) v = s; if (v && (!b || n > b.n)) b = { q, id, a: v, v, nm: 1, n }; }
  return HMX = b;
}
/* 하는 일 여덟. 발이 (0, 0), 오른쪽을 본다. h 키, t 때. 돌려주는 것은 공격 몸짓의 정도(-1이면 쉼) */
const HMJ = {
  /* 망치질: 천천히 들고 빠르게 내리친다 */
  up(h, t) { const u = t % 1.15 / 1.15, up = u < .5 ? ease(u / .5) : u < .6 ? 1 - (u - .5) / .1 : 0; return [u < .62 ? u * .9 : -1, () => { hmIt('ham', h * .34, -h * .34, h * .78, 1.05 - up * 1.75, .74, .92); if (u > .58 && u < .86) { const v = (u - .58) / .28; x.globalAlpha = 1 - v; for (let i = 0; i < 3; i++) ic('spark', h * (.86 + (i - 1) * .26 * v), -h * (.16 + v * (.5 + i * .12)), 34); x.globalAlpha = 1; } }]; },
  /* 투구 닦기: 투구가 좌우로 돌고 이따금 반짝 */
  ge(h, t) { const s = Math.sin(t * 7), w = t % 2.6; return [-1, () => { hmIt('helm', h * .62 + s * 5, -h * .26, h * .62, s * .12); if (w > 2) { x.globalAlpha = Math.sin((w - 2) / .6 * Math.PI); ic('p_star', h * .84, -h * .56, 44); x.globalAlpha = 1; } }, s * 4]; },
  /* 물약 셋을 던져 보인다 */
  sh(h, t) { return [-1, () => { for (let i = 0; i < 3; i++) { const u = (t * .62 + i / 3) % 1; hmIt('pot', (u - .5) * h * 1.16, -h * .5 - Math.sin(u * Math.PI) * h * .82, h * .4, Math.sin(u * 6.28) * .5); } }]; },
  /* 낚시: 찌가 까딱이다 가끔 확 챈다 */
  ad(h, t) { const w = t % 3.6, p = w > 3 ? Math.sin((w - 3) / .6 * Math.PI) : 0; return [p > .3 ? p * .6 : -1, () => { hmIt('rod', h * .3, -h * .2, h * 1.04, .1 - p * .55 + Math.sin(t * 2.2) * .03, .08, .95); }]; },
  /* 금화를 세며 하나씩 던진다 */
  da(h, t) { const u = t % .9 / .9; return [-1, () => { hmIt('coins', h * .66, 0, h * .56, 0, .5, 1); hmIt('coin', h * .66, -h * .6 - Math.sin(u * Math.PI) * h * .5, h * .27, u * 6.28); }]; },
  /* 책이 둘레를 돌고 몸은 떠 있다 */
  sk(h, t) { const B = i => { const a = t * 1.3 + i * Math.PI; return [Math.cos(a) * h * .74, -h * .56 + Math.sin(a) * h * .2, Math.sin(a)]; }; return [-1, () => { for (const i of [0, 1]) { const [X, Y, s] = B(i); if (s >= 0) hmIt('book', X, Y, h * .34, Math.sin(t * 2 + i) * .12); } }, 0, 10 + Math.sin(t * 2.4) * 8, () => { for (const i of [0, 1]) { const [X, Y, s] = B(i); if (s < 0) hmIt('book', X, Y, h * .28, Math.sin(t * 2 + i) * .12); } }]; },
  /* 칼 연습 */
  co(h, t) { const u = t % 1.5 / 1.5, v = u < .3 ? -ease(u / .3) * .9 : u < .42 ? -.9 + (u - .3) / .12 * 2.1 : 1.2 * (1 - ease((u - .42) / .58)); return [u < .6 ? u * 1.3 : -1, () => hmIt('swd', h * .36, -h * .36, h * .74, v + .2, .28, .9)]; },
};
/* 일하는 주인 하나 */
function hmWork(q, id, X, Y, h, d, t, hop = 0) {
  const [qa, f, sx = 0, fy = 0, bk] = HMJ[q](h, t); shadow(X, Y, h * .4, .28);
  x.save(); x.translate(X, Y - hop); x.scale(d, 1); if (bk) bk(); ghost(id, sx, -MFL(id) * .3 - fy, h, qa, t, 1, 1, frAu(id)); f(); x.restore(); x.globalAlpha = 1;
}
/* ── ④ 방금 빼앗은 몬스터가 걷는 길 ── */
const HMP = [[512, 1500], [516, 1400], [606, 1262], [586, 1120], [540, 985], [540, 905], [548, 830], [512, 745], [490, 660], [486, 575]], HML = []; { let s = 0; HML.push(0); for (let i = 1; i < HMP.length; i++) HML.push(s += Math.hypot(HMP[i][0] - HMP[i - 1][0], HMP[i][1] - HMP[i - 1][1])); }
function hmAt(d) { let i = 1; while (i < HML.length - 1 && HML[i] < d) i++; const u = cl((d - HML[i - 1]) / (HML[i] - HML[i - 1])), a = HMP[i - 1], b = HMP[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, b[0] - a[0]]; }
const hmZ = id => tpFit(id, Math.min(162, 94 + HG[id] * .19), 168); /* 너비가 168 을 넘지 않게: 거미와 그리핀이 집과 길을 가렸다(챗GPT) */
let HMV = { L: -1, W: [], n: 0, nw: [], t0: 0 };
/* 지금까지 빼앗은 횟수. 친구의 조각(S.dex)은 한 번에 둘씩 오르니 그대로 더하면 두 배로 부푼다. 횟수를 안 적던 옛 저장은 조각의 절반 */
const hmCnt = () => (S.stM || 0) + (S.stA || 0) || Math.round(Object.values(S.dex).reduce((a, b) => a + b, 0) / 2);
/* 마을을 새로 연 때: 지난번에 본 뒤로 빼앗은 만큼과 새로 온 주인을 셈한다 */
function hmVisit() {
  const D = S.dex, o = S.hmD, cn = hmCnt(), L = Object.keys(D).filter(id => MB[id]), gain = o ? L.map(id => [id, D[id] - (o[id] || 0)]).filter(v => v[1] > 0).sort((a, b) => b[1] - a[1]) : [], W0 = (S.hmW || []).filter(id => owned(id));
  let W = []; if (gain.length) { for (let r = 0; W.length < 3 && r < 3; r++) gain.forEach(([id, n]) => { if (W.length < 3 && n > r * 6) W.push(id); }); S.hmW = W.slice(); } else W = (W0.length ? W0 : L.slice(-2)).slice(0, 2);
  const now = {}, p = S.hmO, nw = []; for (const q in HMC) { now[q] = hmOwn(q); if (p && now[q] && now[q] !== p[q]) nw.push(q); }
  HMV = { L: V3L, W, n: gain.length ? Math.max(W.length, cn - (S.hmC || 0)) : 0, nw: nw.slice(0, 3), old: p || {}, tot: cn, go: gain.length ? 1 : 0 }; S.hmD = { ...D }; S.hmC = cn; S.hmO = now; if (gain.length || nw.length || !p) save(); if (nw.length) snd('up', .5, 1.1);
}
/* 걷는 이 하나: 들어오는 중이면 아래에서, 아니면 제자리 둘레를 천천히 오간다 */
function hmWalk(i, t) { const base = 560 + i * 205; t = HMV.go ? t - .25 - (HMV.nw.length ? HMV.nw.length * .5 + .5 : 0) : t; const e = HMV.go ? cl((t - i * .32) / (base / 300)) : 1, s = e < 1 ? base * e : base + Math.sin((t - base / 300) * .42 + (HMV.go ? 0 : i * 1.9)) * 52, v = e < 1 ? 1 : Math.cos((t - base / 300) * .42 + (HMV.go ? 0 : i * 1.9)), q = hmAt(s); return [q[0] + (i % 2 ? 14 : -14) * (e < 1 ? e : 1), q[1], (q[2] >= 0 ? 1 : -1) * (v >= 0 ? 1 : -1), e, Math.abs(v)]; }
/* ── 간판 ── 집마다 제 물건 */
const HMS = { v_sk: 'V', v_co: 'R', v_up: 'T', v_ge: '', v_de: 'G', v_sh: 'P', v_ad: 'N', v_da: 'A' };
function hmSign(id, t, w, h, lk) { const k = HMS[id]; if (!(k && typeof owPlate === 'function' && OWN && owPlate(k, -w / 2, -h / 2, w, h))) { sl('blue', -w / 2, -h / 2, w, h); if (!lk) hmIt('helm', -w / 2 + 4, -12, 76, -.12); } if (lk) ic('lock', -w / 2 + 40, 0, 42); tb(t, lk ? 20 : 0, 0, 44, lk ? '#b9c6ea' : '#fff', 'center', w - 50); }
const HMT = { v_sk: [312, 522], v_co: [700, 500], v_up: [304, 782], v_ge: [716, 800], v_de: [284, 1074], v_sh: [728, 1080], v_ad: [292, 1372], v_da: [728, 1378] };
/* 주인이 서는 자리(발)와 보는 쪽 */
const HMF = { sk: [330, 478, 1], co: [694, 452, -1], up: [276, 738, 1], ge: [742, 756, -1], sh: [742, 1036, -1], ad: [352, 1322, -1], da: [700, 1334, -1] };
/* 다음 주인의 그림자는 늘 바깥쪽에: 안쪽은 길과 표지판과 기사의 자리 */
const HMG = { sk: [120, 484], co: [902, 470], up: [112, 752], ge: [916, 770], sh: [914, 1046], ad: [124, 1336], da: [902, 1346] };
function hmTown(A) {
  if (!HMO || !OWN || !WNK || !hmOn()) return 0; const im = wnImg('town1'); if (!im || !wnImg('townp')) return 0;
  if (UI.t < V3L) V3L = UI.t; const tv = UI.t - V3L; if (HMV.L !== V3L) hmVisit(); const u = ease(cl(tv / .18)), k = Math.max(W / 1020, Math.min(1.03, (H - 420) / 1320)), lo = H < 1700, ox = Math.max(W - 1020 * k, Math.min(0, W / 2 - 506 * k)), ky = lo ? Math.max(.72, Math.min(k, (H - 224 - 84 - 104) / 1323)) : k, oy = (lo ? 104 : 176) - 75 * ky, X = v => ox + v * k, Y = v => oy + v * ky, yE = Y(1398), g1 = S.best <= 3, mz = Math.max(.74, ky / k), t = UI.t, nx = hmNext(), nxG = otNext();
  HIT = []; HIT.push([0, 0, W, H, () => { }, 'v3x', 1]); if (window.__REC) __REC.push(['room', 'menu', 'town']); x.save(); x.globalAlpha = u; at(W / 2, H * .5, .94 + .06 * u, () => { x.translate(-W / 2, -H * .5); x.fillStyle = '#1f9cf0'; x.fillRect(-40, -60, W + 80, oy + 62); x.drawImage(im, 0, 0, im.width, 2, ox, -60, 1020 * k, oy + 62); x.drawImage(im, 0, im.height - 3, im.width, 2, ox, Y(1526), 1020 * k, H + 60 - Y(1526)); x.drawImage(im, ox, oy, 1020 * k, 1530 * ky); otDraw(ox, oy, k, ky, tv); }); x.restore();
  /* 사는 이들을 발 자리 차례로 */
  const D = []; for (const q in HMC) { if (g1 && (q === 'ad' || q === 'co')) continue; const [fx_, fy_, d] = HMF[q], ni = HMV.nw.indexOf(q); let id = hmOwn(q); if (ni >= 0) { const e = cl((tv - .3 - ni * .5) / 1.7); if (e < 1) { /* 새 주인이 아랫길로 걸어와 제 집으로 */ const nid = id; id = HMV.old[q]; if (e > 0) { const tot = Math.min(HML[9], [0, 0, 250, 420, 600, 760, 900, 1000][Math.max(2, Math.min(7, Math.round((1400 - fy_) / 130)))]), a = hmAt(tot * Math.min(1, e / .72)), b = ease(cl((e - .72) / .28)), wx = a[0] + (fx_ - a[0]) * b, wy = a[1] + (fy_ - a[1]) * b, h = hmZ(nid) * mz * 1.1; D.push([wy, () => hmGhost(nid, X(wx), Y(wy), h, fx_ < 512 && b > 0 ? -1 : 1, t, Math.abs(Math.sin(t * 12)) * 12, 1)]); } } }
    if (id) { const h = lo && q === 'co' ? Math.min(104, hmZ(id) * mz) : hmZ(id) * mz; D.push([fy_, () => hmWork(q, id, X(fx_), Y(fy_), h, d, t + fx_ * .013, PR === 'v_' + q ? 16 : 0)]); }
    if (nx && nx.q === q) { const [sx, sy] = HMG[q], h = Math.min(hmZ(nx.id), 150) * mz, mb = MB[nx.id], z = h / mb[4]; D.push([sy, () => { const cx = Math.max(74, Math.min(W - 74, X(sx))), cy = Y(sy); x.globalAlpha = .78 + .12 * Math.sin(t * 3); x.save(); x.translate(cx, cy - MFL(nx.id) * .3); x.scale(d, 1); x.drawImage(hmSil(nx.id, nx.nm), 0, 0, mb[0], mb[1], -mb[2] * z, -mb[3] * z, mb[0] * z, mb[1] * z); x.restore(); x.globalAlpha = 1; if (nx.nm) tb(nx.n + ' / ' + NMP, cx, cy - h * .5, 40, '#ffb0e0'); else tb('?', cx, cy - h * .56 + Math.sin(t * 3) * 5, 62, YE); }]); } }
  /* 셋 가운데 가장 작은 친구가 방석에서 잔다 */ [...(S.tm || []).slice(0, 3)].sort((a, b) => HG[b] - HG[a]).map((v, i, L) => L[[1, 2, 0][i]]).forEach((id, i) => { if (id) ((id, i) => { const [a, b] = [[164, 1034], [296, 1022], [432, 1054]][i], h = hmZ(id) * mz; D.push([b, () => { const sl_ = i === 1, hop = sl_ ? 0 : Math.max(0, Math.sin(t * 2.6 + i * 1.7)) * 12, cx = X(a), cy = Y(b); if (sl_) hmIt('cush', cx, cy - 6, 84 * mz, 0, .5, .5); hmGhost(id, cx, cy - (sl_ ? 22 : 0), h * (sl_ ? .94 : 1), i === 2 ? -1 : 1, sl_ ? t * .3 : t + i, hop); }]); })(id, i); });
  HMV.W.forEach((id, i) => { const [a, b, d, e, v] = hmWalk(i, tv), h = hmZ(id) * mz * .9; if (e <= 0) return; const cx = X(a), cy = Y(b), p = t - (KYH['w' + i] || -9), j = p >= 0 && p < .6 ? Math.sin(p / .6 * Math.PI) * 46 : Math.abs(Math.sin(t * (e < 1 ? 11 : 6.5) + i)) * (e < 1 ? 12 : 7 * v); D.push([b, () => hmGhost(id, cx, cy, h, d, t + i * .7, j, 1)]); hit('tr' + i, cx - 46, cy - h, 92, h + 8, () => { KYH['w' + i] = UI.t; snd('mon', .3, 1.3); setTimeout(() => { if (V3H) { V3H = 0; UI.md = id; UI.p = 'dex'; UI.t = 0; open('mate'); } }, 380); }); });
  D.push([1225, () => bigK(X(536), Y(1225), 168 * k * mz)]); x.save(); x.globalAlpha = u; D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]()); x.restore(); x.globalAlpha = 1;
  /* 간판 여덟 */
  const C_ = HIT.splice(1).filter(h => h); A.filter(q => HMT[q[0]]).forEach(([id, , nm, d, f]) => { const [a, b] = HMT[id], [, , hx, hy, hw, hh] = TWMP[id], q = id.slice(2), lk = g1 && (q === 'ad' || q === 'co'), cx = X(a), cy = Y(b); x.font = '44px B,G'; const w = Math.max(212, x.measureText(nm).width + 128), h = 72, l = lk ? 3 : otLv(q); at(cx, cy, prS(id, .9) * (.6 + .4 * u), () => { hmSign(id, nm, w, h, lk); }); if (l < 3) bar(cx - 66, cy + h / 2 + 5, 132, 11, otFr(q), otFr(q), '#9ff0ff', '#25a8ee');
    const i = (OTG || []).indexOf(q), ni = HMV.nw.indexOf(q); if (i >= 0 && tv < 3.4 && tv > .3 + i * .18) tx(OTL[q][0] + OTL[q][1] + ' 커졌어요!', inX2(cx), cy + (q === 'ad' || q === 'da' ? -62 : 66), 40, YE); else if (ni >= 0 && tv > 1.9 + ni * .5 && tv < 5.4 + ni * .5) tx('새 ' + HMN[q] + ' 주인!', inX2(cx), cy + (q === 'ad' || q === 'da' ? -62 : 66), 42, YE); if (d) dot(cx + w / 2 - 6, cy - 32, 'n'); hit(id, X(hx), Y(hy), (q === 'ad' ? 274 : hw) * k, hh * ky + 10, /* 항구의 누르는 자리는 길가의 지도 표지판 앞까지만 */ () => { snd('tap', .4); if (!lk) V3H = 0; f(); }); }); HIT.push(...C_);
  /* 윗줄: 금화, 다이아, 모은 친구, 설정 */
  ic('gold', 54, 70, 60); tb(fmt(S.gold), 90, 72, 44, '#fff', 'left', 200); ic('dia9', 276, 70, 54); tb(fmt(S.dia), 310, 72, 44, '#fff', 'left', 170); { const n = HMV.tot, n0 = n - HMV.n, v = HMV.go ? Math.round(n0 + HMV.n * cl((tv - .6) / 1.6)) : n, pz = HMV.go && tv > .6 && tv < 2.3 ? 1.12 : 1; hmFlag(526, 104, .5, t); at(542, 72, pz, () => tb(fmt(v) + '마리', 0, 0, 44, pz > 1 ? YE : '#fff', 'left', 190)); if (HMV.go && tv > .5 && tv < 3 && !UI.ts) { x.globalAlpha = Math.min(1, (3 - tv) * 3); tx('새로 데려온 ' + HMV.n + '마리', inX(W * .56, 230), lo ? 120 : 138, 42, YE); x.globalAlpha = 1; } }
  const S_ = A.find(q => q[0] === 'v_se'); if (S_) { at(W - 58, 72, prS('v_se', .88), () => ic('set', 0, 0, 80)); hit('v_se', W - 118, 6, 118, 128, () => { snd('tap', .4); V3H = 0; S_[4](); }); }
  tb(nick(), X(720), lo ? 156 : 206, lo ? 32 : 36, '#fff', 'center', 320); tb('전투력 ' + fmt(C.pw), X(720), lo ? 198 : 258, lo ? 42 : 48, YE, 'center', 380);
  const M_ = A.find(q => q[0] === 'v_ho'); if (M_) { const cx = X(424), cy = Y(1236); tb('지도', cx, cy + 16, 38, PR === 'v_ho' ? YE : '#fff', 'center', 130); hit('v_ho', cx - 56, Y(1092), 112, cy + 40 - Y(1092), () => { snd('tap', .4); V3H = 0; M_[4](); }); }
  const L0 = A.filter(q => !HMT[q[0]] && !/^v_(se|ho)$/.test(q[0]) && !(g1 && /^v_(ti|of|sp|wy)$/.test(q[0]))), L = L0, w2 = Math.min(190, W / Math.max(1, L.length)), y2 = Math.min(yE + 84, H - (lo ? 242 : 268)); L.forEach(([id, i, nm, d, f], q) => { const cx = W / 2 + (q - (L.length - 1) / 2) * w2; at(cx, y2, prS(id, .88) * (.7 + .3 * u), () => { ic(i, 0, 0, 84); tb(nm, 0, 62, 34, '#fff', 'center', w2 - 6); }); if (d) dot(cx + 36, y2 - 34, 'n'); hit(id, cx - w2 / 2, y2 - 50, w2, 130, () => { snd('tap', .4); V3H = 0; f(); }); });
  if (nx) hmGoal(nx, lo); if (nxG) otGoal(g1 ? A.filter(q => q[0] !== 'v_ad' && q[0] !== 'v_co') : A, nxG, lo, nx ? 1 : 0);
  v3Rd('v3c', 'tri', '싸움으로', W / 2, lo ? H - 104 : H - 126, lo ? 52 : 62, 0, () => { V3H = 0; snd('tap', .3); }, 1); return 1;
}
/* 일하지 않는 이 하나. 마을에서는 막 돌아온 이만 깃발을 든다: 열넷이 모두 펄럭이니 정신없었다 */
function hmGhost(id, X, Y, h, d, t, hop, fl) { shadow(X, Y, h * .38, .26); if (fl) hmFlag(X - d * h * .18, Y - h * .62 - MFL(id) * .3 - hop, hmFz(h) * .94, t + X * .01); ghost(id, X, Y - MFL(id) * .3 - hop, h, -1, t, 1, d > 0 ? 1 : 0, frAu(id)); }
/* 강화 방과 시련의 아랫단: 똑같은 성벽(wallB)을 걷고 그 방의 돌바닥을 앞으로 이어 깐다. 넓은 마당 그림의 맨바닥을 그 방의 빛으로 물들인다 */
const HMQF = {};
function hmFloor(Y, c, fade = 46) {
  const im = HMO && KYO && bgImg('view'); if (!im) return 0; const k = c + '|' + CW; let q = HMQF[k]; if (!q) { for (const o in HMQF) if (!o.endsWith('|' + CW)) delete HMQF[o]; q = HMQF[k] = mk(Math.round(W * K), Math.round(620 * K), g => { g.imageSmoothingQuality = 'high'; g.drawImage(im, 60, 1262, 900, 559, 0, 0, W * K, 620 * K); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, 0, 9999, 9999); /* 그림 아래쪽의 그늘을 걷어 낸다(대표님 「너무 다크해」) */ g.globalCompositeOperation = 'screen'; { const q = g.createLinearGradient(0, 0, 0, 620 * K); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, c); g.globalAlpha = .42; g.fillStyle = q; g.fillRect(0, 0, 9999, 9999); g.globalAlpha = 1; } g.globalCompositeOperation = 'destination-out'; const e = g.createLinearGradient(0, 0, 0, fade * K); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, 9999, fade * K); }); }
  x.drawImage(q, 0, Y, W, Math.max(620, H - Y + 20)); return 1;
}
const HMB = {}, hmSil = (id, nm) => HMB[id + (nm ? '*' : '')] || (HMB[id + (nm ? '*' : '')] = mk(MB[id][0], MB[id][1], g => { g.drawImage(IM['m_' + id], 0, 0, MB[id][0], MB[id][1], 0, 0, MB[id][0], MB[id][1]); g.globalCompositeOperation = 'source-in'; g.fillStyle = nm ? '#6a1f8e' : '#1d3a78'; g.fillRect(0, 0, 9999, 9999); }));
/* ③ 다음 주인: 어디서 빼앗는지 아래 왼쪽 단추로. 누르면 그 몬스터의 창(빼앗으러 가기) */
function hmGoal(n, lo) {
  const w = 372, h = lo ? 104 : 120, X = 20, Y = H - (lo ? 104 : 128), mb = MB[n.id], z = Math.min(78 / mb[4], 104 / mb[0]); at(X + w / 2, Y, prS('hmg', .94), () => { sl('blue', -w / 2, -h / 2, w, h); x.globalAlpha = .9; x.drawImage(hmSil(n.id, n.nm), 0, 0, mb[0], mb[1], -w / 2 + 62 - mb[2] * z, 38 - mb[3] * z, mb[0] * z, mb[1] * z); x.globalAlpha = 1; if (!n.nm) tb('?', -w / 2 + 62, 0, 46, YE); tb(n.nm ? '조각 ' + (NMP - n.n) + '개 더 빼앗기' : SN_(n.v) + '에서 빼앗기', 44, -21, 32, '#fff', 'center', w - 128); tb(n.nm ? '악몽 ' + HMN[n.q] + ' 주인' : '새 ' + HMN[n.q] + ' 주인', 44, 21, 38, n.nm ? '#ffb0e0' : YE, 'center', w - 128); });
  hit('hmg', X, Y - h / 2, w, h, () => { snd('tap', .4); V3H = 0; UI.md = n.id; UI.p = 'dex'; UI.t = 0; open('mate'); });
}
{
  const m0 = townMenu; townMenu = function (A) { return hmTown(A) || m0(A); };
  /* 싸움: 데리고 다니는 셋은 제 몸 뒤에, 적 사이에서 돌아선 몬스터와 군대는 모든 몸 위에 */
  const g0 = drawG; drawG = function (p) { if (hmOn() && p.in >= .55) { const [X, Y] = gPos(p), h = gH(p), a = cl((p.in - .55) * 6); /* 등 뒤 옆에 세운다. 제 키를 넘지 않아 위아래에 선 친구를 안 덮는다 */ const mb = MB[p.id], w = mb[0] * h / mb[4] * .43; hmFlag(X - Math.max(h * .26, Math.min(h * .56, w * .62)) + fmoX(p), Y + fmoY(p) - 4, Math.min(1, h * .98 / 170), p.t + p.s, a); } return g0(p); };
  const t0 = drawT; drawT = function (o) { t0(o); const n = typeof tkOn === 'function' && tkOn(); if (!hmOn() || o.go || o.t < (n ? .6 : .62)) return; const f = n ? tkFall(o.t) : 0, u = n ? 1 : cl((o.t - .62) / .2), z = hmFb(o.h * .9) * (n ? 1 + .15 * (1 - f[0]) : (u < 1 ? 1 + 1.3 * (1 - u) * u * 2 : 1) * (.3 + .7 * u)), X = o.tx, Y = o.ty - (n ? f[1] : 0); HMQ.push(() => hmFlag(X - 6, Y + 14, z, G.t + X * .01, n ? f[2] : 1)); };
  const a0 = drawAr; drawAr = function (o) { /* 99판: 군대도 데리고 다니는 셋처럼 등 뒤 옆에 멘다. 머리 위로 솟으면 위에 선 기사의 다리를 덮는다 */ if (typeof tkArmy === 'function' && TKO && hmOn() && !o.soul && o.t >= .4) { const h = o.h * 1.45, q = MB[o.id], w = q[0] * h / q[4] * .43, a = cl((o.t - .4) * 6) * (G.am && G.am.fin ? 1 - cl(G.am.ft / .4) : 1); hmFlag(o.X - Math.max(h * .26, Math.min(h * .56, w * .62)), o.Y - o.fly - (o.jp || 0) - 4, Math.min(1, h * .98 / 170), G.t + o.i, a); return a0(o); } a0(o); if (!hmOn() || o.soul || o.t < .4 || G.am && G.am.fin) return; const h = o.h * 1.45, u = cl((o.t - .4) / .2), X = o.X, Y = o.Y - h - o.fly - (o.jp || 0); HMQ.push(() => hmFlag(X - 6, Y + 14, hmFb(h) * (.4 + .6 * u), G.t + X * .01)); };
  /* 적의 몸을 한 번 더 비추는 것(foeTop)보다 뒤에 꽂는다. 먼저 꽂으면 큰 적에 가려졌다 */
  const h0 = hdTop; hdTop = function () { const L = HMQ; HMQ = []; if (!shHide_() || G.am && !G.cut) L.forEach(f => f()); /* 99판: 「모두 빼앗기」 동안에는 shHide_ 가 켜져 군대의 깃발이 한 번도 안 그려지고 있었다 */ return h0.apply(this, arguments); };
  /* 꼬마 둘: 전에는 내 편이라는 표시가 아예 없었다(처음 본 눈). 깃발은 머리 위가 아니라 옆구리에: 위로 솟으면 바로 위에 선 내 편을 덮는다(form_gate 가 막음) */
  const k0 = gtMini; gtMini = function (i, X, Y, h, ...r) { if (hmOn() && G.st !== 'home' && !UI.p && !V3H && r[1] === -1) hmFlag(X - h * .3, Y - h * .04, h * .0038, G.t + 1); return k0(i, X, Y, h, ...r); };
  const y0 = hyMini; hyMini = function (i, X, Y, h, ...r) { if (hmOn() && G.st !== 'home' && !UI.p && !V3H && r[0] === 1) hmFlag(X - h * .3, Y - h * .04, h * .0033, G.t + 2); return y0(i, X, Y, h, ...r); };
}
wnImg('hm');
