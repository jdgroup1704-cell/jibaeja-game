'use strict';
/* ── 52판: 돈 낸 사람과의 약속. 주문 → 결제 → 지급 → 기록 ──
   12-27 16:44 대표님 「돈이면 돈 쓴 거 확실하게 효과 있게」. 51판까지는 상품 46개 가운데 셋만 물건을 주는 코드가 있었다.
   · 진짜 결제는 꺼져 있다(SHOP 의 pay 가 비어 있음). 켜려면 바깥에서 SHOP 에 셋을 이어야 한다:
     pay(주문) 결제 창을 연다. 끝나면 payOk(주문 번호, 가게의 거래 번호) 나 payNo(주문 번호) 를 부른다. 「대기」면 아무것도 부르지 않는다
     fin(거래 번호) 물건을 다 줬다고 가게에 알린다(구글은 사흘 안에 알려야 환불되지 않는다)
     open(함수) 아직 fin 을 못 받은 거래들을 [{id: 주문 번호, tx: 거래 번호, t, k}] 로 돌려준다. back(함수) 산 적 있는 것들(구매 복원)
   · 두 번 안 주는 잣대는 우리 번호가 아니라 가게의 거래 번호다. 지급과 기록은 한 번에 저장한다(그 사이에 save 를 막는다). 주다가 틀리면 주기 전으로 되돌린다.
   · 게임 계정(서버)의 기록은 규칙을 바꿔야 해서 아직 없다: 진짜 결제를 켜기 전에 꼭(PYSV 자리). */
const payS = () => S.py || (S.py = { w: {}, d: [], l: [], c: {}, ps: {}, gp: {}, o: {}, na: 0, n: 0 }), dayN = () => Math.floor(Date.now() / 864e5 + 9 / 24), payOwn = k => !!payS().o[k], payOn = k => { const p = payS().ps[k]; return p && p.g < p.e ? p : 0; }, wonN = s => +String(s).replace(/[^0-9]/g, '');
const payNa = () => payS().na || payOwn('laur'), fqFree = () => 1 + (payS().na ? 1 : 0) + (payOwn('laur') ? 1 : 0), idleCap = () => payOn('m') ? 720 : 480;
let PYH = 0;   /* 지급하는 동안 1: save() 가 기다린다 */
/* 물건을 주면서 「받은 것」 줄을 같이 적는다. 줄의 글과 실제로 는 것이 어긋날 수 없게 */
const payG = R => ({ dia: (n, w = '') => { S.dia += n; R.push([1, w + '다이아 ' + n.toLocaleString() + '개']); }, gold: h => { const v = Math.round(idleG(60) * h); S.gold += v; R.push(['p_sack', '금화 ' + h + '시간치 ' + fmt(v)]); }, dust: n => { S.dust += n; R.push([0, '빛가루 ' + n + '개']); }, book: n => { S.sp += n; R.push(['r9', '기술 책 ' + n + '권']); }, shard: n => { S.shard = (S.shard || 0) + n; R.push(['r2', '유물 조각 ' + n + '개']); }, cert: n => { S.cert += n; R.push(['p_cert', '훈련서 ' + n + '장']); },
  box: n => { const L = pull(n); R.box = (R.box || []).concat(L); R.push(['p_box', '장비 상자 ' + n + '개']); }, key: n => { S.kx = (S.kx || 0) + n; R.push(['p_key', '던전 열쇠 ' + n + '개']); }, gear: (I, g_) => { I.forEach(i => { const g = mkG(g_, S.best); g.s = i; g.e = GXE(); take1(g); (R.gear = R.gear || []).push(g); R.push([g_ > 6 ? 'gx7a' : 'gx' + Math.max(4, g_), GR[g_].n + ' ' + GSL[i]]); }); },
  blade: L => { L.forEach(i => { S.lks[i] = 1; }); S.look = L[0]; R.bl = L[0]; R.push(['moon', L.length > 1 ? '칼빛 ' + L.length + '개' : LOOK[L[0]] + ' 칼빛']); }, cape: L => { R.cf = S.cape; L.forEach(i => { S.cps[i] = 1; }); S.cape = L[0]; R.cp = L[0]; R.push(['c0', '망토 ' + L.length + '벌']); }, say: (i, t) => R.push([i, t]) });
/* 고른 장비는 더 세면 바로 끼고, 아니면 가방에(gxGive 와 같은 규칙) */
const take1 = g => { const o = S.eq[g.s]; S.mxg = Math.max(S.mxg || 0, g.g); if (!o || g.p > o.p) { S.eq[g.s] = g; if (o) S.bag.push(o); } else S.bag.push(g); };
/* 기간 패스: s 산 날, e 끝나는 날(그날은 뺌), g 어디까지 줬나. 빠진 날도 돌아왔을 때 모아서 준다. 날짜가 뒤로 가면 안 준다 */
const PSD = { m: ['월간 기사증', 30, (G_, d) => G_.dia(100 * d)], b: ['월간 큰 패스', 30, (G_, d) => { G_.dia(100 * d); G_.box(d); }], w: ['주간 패스', 7, (G_, d) => { G_.dia(60 * d); G_.gold(3 * d); }], l: ['평생 기사증', 1e6, (G_, d) => G_.dia(60 * d)] };
const passOn = (k, G_) => { const d = dayN(); payS().ps[k] = { s: d, e: d + PSD[k][1], g: d }; if (G_) { PSD[k][2](G_, 1); payS().ps[k].g = d + 1; } };   /* 첫날 몫은 산 자리에서 */
/* 오늘 몫(산 날 것도 그날 바로). 하루에 한 번만 돈다 */
function passDay(quiet) { if (!S.py || typeof G === 'undefined' || window.NSV) return 0; const d = dayN(), P = S.py.ps, R = []; const snap = JSON.stringify(S); let n = 0; PYH = 1; try { for (const k in P) { const p = P[k], to = Math.min(d + 1, p.e), q = to - p.g; if (q > 0) { PSD[k][2](payG(R), q); p.g = to; n++; } } } catch (e) { S = JSON.parse(snap); n = 0; } PYH = 0; if (n) { calc(); save(); if (!quiet) gnBuy(R, '오늘의 패스 선물'); } return n; }
/* 때맞춘 꾸러미가 열리는 날 */
const payC = k => payS().c[k] === TD(), wkend = () => [0, 6].includes(new Date(Date.now() + 324e5).getUTCDay());
function payTick() { if (!S.py && S.best < 5) return; const c = payS().c, n = MN.filter(id => S.dex[id]).length; if (n >= 10 && !c.f1) { c.f1 = 1; c.fr = TD(); } if (c.sd && dayN() - c.sd > 3) c.bk = TD(); c.sd = dayN(); }
const payWin = st => { const c = payS().c; if (st % 10 === 0) { c.gt = TD(); c.rg = TD(); } };   /* 관문은 땅의 열 번째 판 */
/* 상품표: PKG 의 차례 그대로. [열쇠, 살 수 있나(못 사면 까닭), 주는 것]. once 는 한 번만 */
const once = k => () => payOwn(k) ? '이미 샀어요' : '', onceF = (k, b, n) => () => payOwn(k) ? '이미 샀어요' : S.best <= b ? n + ' 을 깨면 열려요' : '', weekF = (k, b, n) => () => S.best <= b ? n + ' 을 깨면 열려요' : payS().c[k] === rdW() ? '다음 주에 또 살 수 있어요' : '';
/* 여덟 부위 가운데 가장 약한 곳: 하루 꾸러미 일곱 번째의 전설이 여기로 온다 */
const weakS = () => { let i = 0, v = 1e99; for (let s = 0; s < 8; s++) { const g = S.eq[s], p = g ? g.p : 0; if (p < v) { v = p; i = s; } } return i; }, PTB = {
  0: ['first', once('first'), (G_, o) => { G_.gear([0], 4); G_.dia(300); G_.blade([o.b || 1]); }],
  1: ['taste', once('taste'), G_ => { G_.dia(200); G_.dust(50); }],
  2: ['grow', once('grow'), G_ => { G_.dia(1500); G_.gold(8); }],
  3: ['gp3', () => gpOwn(3) ? '이미 샀어요' : '', G_ => gpBuy(3, G_)],
  4: ['noad', () => payNa() ? '이미 샀어요' : '', G_ => { payS().na = 1; G_.say('p_noad', '광고 세 곳을 바로 받기'); }],
  5: ['m', () => payOn('m') ? '지금 쓰고 있어요. ' + (payOn('m').e - dayN()) + '일 남음' : '', G_ => { G_.dia(300, '바로 '); passOn('m', G_); S.spP = 1; G_.say('p_ok', '빠르게 보기와 열두 시간 금화'); }],
  6: ['jr', () => jrD().pass ? '이미 샀어요' : jrD().n >= 28 ? '새 여정에서 살 수 있어요' : '', G_ => { const j = jrD(), n = j.n; j.pass = 1; G_.say('p_map', '여정마다 다이아 ' + JRP + '개 더'); if (n) G_.dia(JRP * n, '지난 ' + n + '일치 '); if (n > 6) G_.box(10 * (n / 7 | 0)); }],
  7: ['w', () => payOn('w') ? '지금 쓰고 있어요. ' + (payOn('w').e - dayN()) + '일 남음' : '', G_ => { G_.dia(200, '바로 '); passOn('w', G_); }],
  8: ['gate', () => !payC('gt') ? '대장 관문을 깬 날에만 열려요' : payS().c.gtB === TD() ? '오늘은 샀어요' : '', G_ => { payS().c.gtB = TD(); G_.dia(1000); G_.box(10); }],
  9: ['wkd', () => !wkend() ? '토요일과 일요일에만 열려요' : payS().c.wkB === rdW() ? '이번 주말은 샀어요' : '', G_ => { payS().c.wkB = rdW(); G_.dia(400); G_.gold(8); }],
  10: ['day', () => payS().c.dyB === TD() ? '내일 다시 살 수 있어요' : '', G_ => { payS().c.dyB = TD(); G_.dia(100); G_.gold(4); G_.book(3); }],
  11: ['laur', once('laur'), G_ => { passOn('l', G_); G_.say('p_noad', '광고 세 곳을 바로 받기'); G_.say('p_sack', '빠른 방치 하루 한 번 더'); G_.say('p_ok', '빠르게 보기를 처음부터'); }],
  12: ['gp12', () => gpOwn(12) ? '이미 샀어요' : '', G_ => gpBuy(12, G_)], 13: ['gp13', () => gpOwn(13) ? '이미 샀어요' : '', G_ => gpBuy(13, G_)],
  14: ['start', once('start'), G_ => { G_.dia(3500); G_.box(20); }],
  15: ['boss', once('boss'), G_ => { G_.dia(500); G_.book(20); }],
  16: ['fr', () => payOwn('fr') ? '이미 샀어요' : !payC('fr') ? '친구 열을 모은 날에만 열려요' : '', G_ => { G_.dia(700); G_.cert(30); }],
  17: ['bk', () => !payC('bk') ? '사흘 넘게 쉬다 돌아온 날에만 열려요' : payS().c.bkB === TD() ? '오늘은 샀어요' : '', G_ => { payS().c.bkB = TD(); G_.dia(600); G_.key(5); }],
  18: ['b', () => payOn('b') ? '지금 쓰고 있어요. ' + (payOn('b').e - dayN()) + '일 남음' : '', G_ => { G_.dia(1000, '바로 '); passOn('b', G_); }],
  19: ['sp', () => ldS().sp || ldS().o[0] || ldS().o[1] ? '이미 샀어요' : !payC('rg') ? '한 지역을 모두 깬 날에만 열려요' : '', (G_, o) => { ldS().sp = 1; G_.gear(o.g, 6); G_.dia(4000); G_.box(20); }, 3],
  20: ['gx5', once('gx5'), (G_, o) => { G_.gear(o.g, 5); G_.dia(1500); }, 1], 21: ['gx6', onceF('gx6', 50, '5-10'), (G_, o) => { G_.gear(o.g, 6); G_.dia(1500); }, 1], 22: ['gx7', onceF('gx7', 100, '10-10'), (G_, o) => { G_.gear(o.g, 6); G_.dia(2500); G_.book(60); }, 2],
  23: ['ld0', () => ldS().o[0] || ldS().o[1] ? '이미 샀어요' : '', (G_, o) => payLd(0, G_, o), 3], 24: ['ld1', () => ldS().o[1] ? '이미 샀어요' : '', (G_, o) => payLd(1, G_, o), 3],
  25: ['stl', () => payS().c.stB === rdW() ? '다음 주에 또 살 수 있어요' : !stlL().length ? '친구가 모두 별 넷이 넘어요' : '', (G_, o) => { payS().c.stB = rdW(); const id = o.m && owned(o.m) && rank(o.m) < 4 ? o.m : stlL()[0]; S.dex[id] = Math.max(S.dex[id] || 0, RK[rank(id)]); G_.say('mates', MNAME[id] + ' 별 ' + rank(id)); G_.book(30); G_.dia(400); }],
  26: ['harm', onceF('harm', 7, '1-7'), (G_, o) => { G_.gear(o.g, 4); G_.box(5); }, 2], 27: ['lswd', onceF('lswd', 10, '1-10'), G_ => { G_.gear([0], 5); G_.box(10); }], 28: ['lpk2', onceF('lpk2', 15, '2-5'), (G_, o) => { G_.gear(o.g, 5); G_.box(20); G_.dust(100); }, 1], 29: ['hacc', onceF('hacc', 10, '1-10'), (G_, o) => { G_.gear(o.g, 4); G_.dust(60); G_.box(5); }, 1],
  30: ['wup', weekF('wup', 7, '1-7'), G_ => { payS().c.wup = rdW(); G_.dust(200); G_.gold(12); G_.dia(200); }], 31: ['wsk', weekF('wsk', 7, '1-7'), G_ => { payS().c.wsk = rdW(); G_.book(60); G_.cert(10); }], 32: ['wrl', weekF('wrl', 20, '2-10'), G_ => { payS().c.wrl = rdW(); G_.shard(200); G_.key(5); }],
  33: ['dpk', () => S.best <= 7 ? '1-7 을 깨면 열려요' : payS().c.dpB === TD() ? '내일 다시 살 수 있어요' : '', G_ => { const c = payS().c; c.dpB = TD(); c.dpN = (c.dpN || 0) + 1; G_.box(5); G_.book(5); G_.key(1); if (c.dpN % 7 === 0) G_.gear([weakS()], 5); }],
  34: ['gx8', onceF('gx8', 150, '15-10'), (G_, o) => { G_.gear(o.g, 7); G_.dia(4000); G_.box(30); }, 1],
  102: ['lkall', () => [1, 2, 3].every(i => S.lks[i]) && [1, 2, 3, 4].every(i => S.cps[i]) ? '이미 다 가졌어요' : payOwn('lkall') ? '이미 샀어요' : '', G_ => { G_.blade([1, 2, 3]); G_.cape([1, 2, 3, 4]); }],
  100: ['bl3', () => payOwn('bl3') || S.lks[1] && S.lks[2] && S.lks[3] ? '이미 다 가졌어요' : '', G_ => G_.blade([1, 2, 3])], 101: ['cp4', () => payOwn('cp4') || [1, 2, 3, 4].every(i => S.cps[i]) ? '이미 다 가졌어요' : '', G_ => G_.cape([1, 2, 3, 4])] };
/* 지배자: 낸 만큼 뺀 값이라 신화 셋은 처음 한 번만, 다이아는 모자란 만큼만(ldGive 와 같은 규칙) */
function payLd(k, G_, o) { const s = ldS(), my = s.sp || s.o[0], d0 = s.o[0] ? LDD[0] : s.sp ? 4000 : 0, sn = snS(); if (!my) G_.gear(o.g, 6); G_.dia(LDD[k] - d0); for (let i = 0; i <= k; i++) { s.o[i] = 1; sn.o[3 + i] = 1; } sn.on = 3 + k; sn.t = null; s.lg = s.th = k; LGI = {}; G_.say('lw' + k, LDN[k] + '의 모습과 군단과 왕좌'); }
/* 성장 패스와 이벤트 패스의 유료 줄: 사는 순간 이미 닿은 칸을 다 주고, 뒤로는 공짜 줄과 같이 */
const gpOwn = id => payS().gp[id] !== undefined, gpPay = q => gpOwn(q[0]) ? gpSt(q) - payS().gp[q[0]] : 0;
const give2 = ([k, n], G_, s) => k === 1 ? s.d += n : k === 'r9' ? s.k += n : k === 'p_sack' ? s.h += n : k === 'p_box' ? s.b += n : k === 'gx5' ? s.g = 1 : k === 'evb' ? s.e = 1 : 0, give2E = (G_, s) => { if (s.d) G_.dia(s.d); if (s.h) G_.gold(s.h); if (s.k) G_.book(s.k); if (s.b) G_.box(s.b); if (s.g) G_.gear([GXS], 5); if (s.e) G_.blade([4]); }, give2S = () => ({ d: 0, k: 0, h: 0, b: 0, g: 0, e: 0 });
function gpPaid(q, G_) { const n = gpSt(q), g = payS().gp[q[0]], s = give2S(); for (let i = g; i < n; i++) give2(q[8](i), G_, s); give2E(G_, s); payS().gp[q[0]] = n; return n - g; }
function gpBuy(id, G_) { const q = GPS.find(q => q[0] === id); payS().gp[id] = 0; const n = gpPaid(q, G_); G_.say('p_ok', '유료 줄 ' + n + '칸, 앞으로도 같이 받아요'); }
const evOwn = () => evwS().pd, evPay = () => evOwn() ? evwStep() - (evwS().pg || 0) : 0;
function evPaid(G_) { const e = evwS(), n = evwStep(), s = give2S(); for (let i = e.pg || 0; i < n; i++) give2(evP(i), G_, s); give2E(G_, s); const c = n - (e.pg || 0); e.pg = n; return c; }
/* 갈래마다: 이름, 값(원), 살 수 있나, 주는 것 */
function payP(t, k) {
  if (t === 1) { const p = PKG[k] || PKX[k - 100], q = PTB[k]; return { ky: q[0], n: p[1], w: p[4] === 7 ? ldPrice(+p[0][4]) : t === 1 && k === 11 ? laurW() : wonN(p[3]), can: q[1], give: q[2], pick: q[3] || 0 }; }
  if (t === 2) return { ky: 'd' + k, n: '다이아 ' + DMD[k][0].toLocaleString() + '개', w: wonN(DMD[k][1]), can: () => '', give: G_ => { G_.dia(DMD[k][0]); if (k < DM2 && !payOwn('d' + k)) G_.dia(DMD[k][0], '처음 덤 '); } };
  if (t === 6) return { ky: 'sn' + k, n: SNK[k].n, w: wonN(SNK[k].p), can: () => snS().o[k] ? '이미 가졌어요' : '', give: (G_, o, R) => { const s = snS(); R.sf = s.on; s.o[k] = 1; s.on = k; s.t = null; R.sn = k; G_.say('skin', SNK[k].n); } };
  if (t === 7) return { ky: 'rd' + k, n: '보물길 ' + (k + 1) + '칸', w: wonN(RDL[k][0]), can: () => rdS().n > k ? '이미 열었어요' : rdS().n < k ? '앞 칸을 먼저 열어야 해요' : '', give: G_ => { const s = give2S(); for (const [a, n] of RDL[k][1]) give2([{ d: 1, k: 'r9', h: 'p_sack', b: 'p_box' }[a], n], G_, s); if (rdS().n === k) rdS().n++; give2E(G_, s); } };
  if (t === 8) return { ky: 'ev', n: '이벤트 패스', w: 5900, can: () => evOwn() ? '이번 주는 샀어요' : '', give: G_ => { evwS().pd = 1; const n = evPaid(G_); G_.say('evm', '유료 길 ' + n + '칸, 앞으로도 같이 받아요'); } };
  const q = GPS.find(q => q[0] === k); return { ky: 'gp' + k, n: q[1], w: wonN(q[3]), can: () => gpOwn(k) ? '이미 샀어요' : '', give: G_ => gpBuy(k, G_) };
}
/* 사기: 살 수 없으면 결제 창을 열기 전에 막는다. 고른 것(부위, 칼빛)은 주문에 적어 둔다 */
function payAsk(t, k) {
  const p = payP(t, k), no = p.can(); snd('tap', .3); if (no) return snd('no', .3), toast(no); if (!SHOP.pay) return toast('시험판이라 아직 살 수 없어요');
  const s = payS(), id = Date.now().toString(36) + (s.n++).toString(36) + Math.random().toString(36).slice(2, 6), o = {}; if (p.pick) o.g = gxList(p.pick, t === 1 && PKG_[k] ? PKG_[k][2] : null); if (p.ky === 'first') o.b = UI.bl || 1; if (p.ky === 'stl') o.m = UI.mp || stlL()[0];
  s.w[id] = { t, k, o, at: Date.now(), w: p.w }; save(); SHOP.pay({ id, t, k, won: p.w, name: p.n }); return id;
}
const payNo = id => { if (S.py && S.py.w[id]) { delete S.py.w[id]; save(); } };
/* 결제가 됐다: 거래 번호로 한 번만. 돌려주는 값 1 줌, 0 이미 줬음, -1 못 줌(주문은 남아 다음에 다시) */
function payOk(id, tx, inf) {
  const s = payS(); if (!tx) return -1; if (s.d.includes(tx)) { if (SHOP.fin) SHOP.fin(tx); return 0; }
  const w = s.w[id] || inf; if (!w) return -1; const p = payP(w.t, w.k), R = [], snap = JSON.stringify(S), pw = C.pw; PYH = 1;
  try { const o = w.o || {}; if (p.pick && !o.g) o.g = Array.from({ length: p.pick }, (_, i) => i); p.give(payG(R), o, R); const q = payS(); q.o[p.ky] = 1; q.d.push(tx); delete q.w[id]; q.l.unshift([Date.now(), p.n, w.w === undefined ? p.w : w.w, R.map(r => r[1]).join(', '), tx, 0, w.t, w.k]); if (q.l.length > 200) q.l.length = 200; calc(); } catch (e) { S = JSON.parse(snap); calc(); PYH = 0; console.error('지급 되돌림', e); return -1; }
  PYH = 0; save(); if (SHOP.fin) SHOP.fin(tx); plog('b', [p.ky, w.w || p.w]); payShow(p, w, R, C.pw - pw); return 1;
}
/* 산 순간의 장면: 저장이 끝난 뒤에만. 건너뛰거나 꺼도 물건은 그대로 */
function payShow(p, w, R, d) {
  UI.s = ''; if (R.box) R.d = d; const list = () => gnBuy(R, p.n);
  if (w.t === 1 && w.k > 22 && w.k < 25) { ldImg(); thImg(); snLoad(); if (HN()) tmSet(); UI.ldG = { k: w.k - 23, t: 0 }; UI.s = 'lord'; UI.t = 0; UI.pyL = R; snd('win', .7); buzz(160); return; }
  if (R.sn !== undefined) { snLoad(); gnSkin(R.sn, R.sf); GN.done = 0; return; } if (R.cp) { capeLoad(1); gnCape(R.cp, R.cf); GN.done = list; return; } if (R.gear && gnLoad()) { const L = [...R.gear].sort((a, b) => b.g - a.g || b.p - a.p); gnBase({ k: 'gear', g: L[0], my: L[0].g > 5, more: L.slice(1), d, hs: L[0].g > 5 ? [.62, 1.2, 2.05] : [.6], done: list }); return; }
  if (R.bl && R.length === 1) { gnBlade(R.bl); return; } list();
}
/* 다시 켰을 때: 결제는 됐는데 못 준 주문을 찾아 준다 */
function payBoot() { if (!SHOP.open) return; SHOP.open(L => { (L || []).forEach(q => payOk(q.id, q.tx, q)); }); }
/* 구매 복원(기기를 바꿨을 때): 두고두고 쓰는 것만 돌려준다. 다이아와 상자는 이미 쓴 것이라 다시 안 준다 */
const PAYF = { 4: 1, 11: 1, 100: 1, 101: 1, 102: 1, 23: 1, 24: 1 };
function payBack() { if (!SHOP.back) return toast('시험판이라 되찾을 것이 없어요'); SHOP.back(L => { let n = 0; (L || []).forEach(q => { const s = payS(); if (s.d.includes(q.tx)) return; const p = payP(q.t, q.k); if (q.t === 6) snS().o[q.k] = 1; else if (q.t === 1 && PAYF[q.k]) { if (q.k === 4) s.na = 1; else if (q.k === 11) passOn('l'); else if (q.k === 102) { [1, 2, 3].forEach(i => { S.lks[i] = 1; }); [1, 2, 3, 4].forEach(i => { S.cps[i] = 1; }); } else if (q.k === 100) [1, 2, 3].forEach(i => { S.lks[i] = 1; }); else if (q.k === 101) [1, 2, 3, 4].forEach(i => { S.cps[i] = 1; }); else for (let i = 0; i <= q.k - 23; i++) { ldS().o[i] = 1; snS().o[3 + i] = 1; } } else return; s.o[p.ky] = 1; s.d.push(q.tx); s.l.unshift([Date.now(), p.n, p.w, '되찾음', q.tx, 0, q.t, q.k]); n++; }); if (n) { calc(); save(); } toast(n ? '산 것 ' + n + '개를 되찾았어요' : '되찾을 것이 없어요'); }); }
/* 환불: 두고두고 쓰는 것과 남은 기간만 거둔다. 이미 쓴 다이아와 장비는 빼앗지 않고 따로 적어 둔다. 같은 알림이 또 와도 한 번만 */
function payUndo(tx) { const s = payS(), r = s.l.find(l => l[4] === tx); if (!r || r[5]) return 0; r[5] = 1; const [, , , , , , t, k] = r, p = payP(t, k); if (t === 6) { snS().o[k] = 0; if (snS().on === k) snS().on = -1; } else if (t === 9 || k === 3 && t === 1 || t === 1 && (k === 12 || k === 13)) delete s.gp[t === 9 ? k : k]; else if (t === 8) evwS().pd = 0; else if (t === 1) { if (k === 4) s.na = 0; else if (PSD[p.ky]) { delete s.ps[p.ky]; if (k === 5) S.spP = 0; } else if (k === 11) delete s.ps.l; else if (k === 6) jrD().pass = 0; else if (k === 23 || k === 24) { const i = k - 23; ldS().o[i] = 0; snS().o[3 + i] = 0; if (snS().on === 3 + i) snS().on = -1; if (ldS().lg === i) ldS().lg = -1; if (ldS().th === i) ldS().th = -1; } else if (k === 102) { [1, 2, 3].forEach(i => { S.lks[i] = 0; }); [1, 2, 3, 4].forEach(i => { S.cps[i] = 0; }); if (S.look < 4) S.look = 0; if (S.cape < 5) S.cape = 0; } else if (k === 100) { [1, 2, 3].forEach(i => { S.lks[i] = 0; }); if (S.look < 4) S.look = 0; } else if (k === 101) { [1, 2, 3, 4].forEach(i => { S.cps[i] = 0; }); if (S.cape < 5) S.cape = 0; } } delete s.o[p.ky]; (s.owe = s.owe || []).push([tx, p.n, r[3]]); calc(); save(); return 1; }
/* 처음부터 다시 해도 산 기록과 두고두고 쓰는 것은 남는다 */
function payKeep(o) { if (!o || !o.py) return; const n = o.py; S.py = n; if (o.sn) S.sn = { ...o.sn, t: null }; if (o.ld) S.ld = o.ld; if (o.spP) S.spP = o.spP; if (n.o.bl3 || n.o.first || n.o.lkall) S.lks = o.lks.slice(); if (n.o.cp4 || n.o.lkall) S.cps = o.cps.slice(); }
const wrapL = (s, mw) => { x.font = '30px G'; const L = []; let q = ''; for (const w of s.split(' ')) { const t = q ? q + ' ' + w : w; if (q && x.measureText(t).width > mw) { L.push(q); q = w; } else q = t; } L.push(q); return L.slice(0, 3); };
/* 산 기록 창: 받은 것을 빠짐없이, 줬는지 기다리는지 돌려받았는지 */
function paySheet() { if (UI.s !== 'paid') return; const q = S.py, L = q ? [...Object.values(q.w).map(w => [w.at, payP(w.t, w.k).n, w.w, '결제를 기다리고 있어요', '', 2]), ...q.l] : [], pg = Math.min(UI.pyp || 0, Math.max(0, Math.ceil(L.length / 3) - 1)), V = L.slice(pg * 3, pg * 3 + 3); sheet('산 기록', 980, (X, Y, w) => { if (!V.length) tb('아직 산 것이 없어요', W / 2, Y + 230, 42); V.forEach((l, i) => { const y = Y + i * 208, t = new Date(l[0] + 324e5), st = l[5] === 2 ? ['기다리는 중', '#c46a00'] : l[5] ? ['환불했어요', '#c02040'] : ['다 받았어요', '#1c7a3c']; sl('row', X + 24, y, w - 48, 198); tk(l[1], X + 50, y + 36, 38, INK, 'left', w - 330); tk((t.getUTCMonth() + 1) + '월 ' + t.getUTCDate() + '일', X + w - 50, y + 36, 32, DIK, 'right'); wrapL(l[3], w - 320).forEach((c, i) => tk(c, X + 50, y + 86 + i * 37, 30, INK, 'left', w - 320)); tk((l[2] || 0).toLocaleString() + '원', X + w - 50, y + 92, 36, RDK, 'right'); tk(st[0], X + w - 50, y + 150, 31, st[1], 'right'); }); if (pg) rb('pyu', arrow(-1), W / 2 - 90, Y + 672, 40, () => { UI.pyp = pg - 1; snd('tap', .3); }); if (L.length > pg * 3 + 3) rb('pyd', arrow(1), W / 2 + 90, Y + 672, 40, () => { UI.pyp = pg + 1; snd('tap', .3); }); }, [['구매 복원', 'yel', payBack], ['닫기', 'blue', () => { UI.s = 'set'; UI.t = 0; snd('tap', .3); }]]); }
/* 쓰고 있는 기간 패스: 얼마나 받았고 얼마가 남았나 */
const PSN = { m: [300, 100], b: [1000, 100], w: [200, 60] }, passTx = k => { const p = PSN[k] && payOn(k); if (!p) return ''; const [a, b] = PSN[k], g = a + b * (p.g - p.s), l = b * (p.e - p.g); return '받은 다이아 ' + g.toLocaleString() + '개, 남은 다이아 ' + l.toLocaleString() + '개. 내일 또 받아요'; };
let PYT = 0; function payT(dt) { if ((PYT -= dt) > 0 || !ready || G.st === undefined || GN || GT) return; PYT = 20; payTick(); gpHid(); if (S.py && Object.keys(S.py.ps).length && !UI.s && G.st === 'run' && !G.dun && !G.trial) passDay(); }
