'use strict';
/* ── 상점(28판): 뽑기 / 오늘 / 꾸러미 / 다이아 / 꾸미기 ──
   훈장과 순위는 팔지 않는다. 진짜 결제는 SHOP.pay 가 이어질 때까지 꺼져 있고, 다이아와 금화로 사는 것만 실제로 사진다 */
const SHT = [[1, '추천'], [0, '뽑기'], [4, '오늘'], [5, '패스'], [2, '다이아'], [3, '꾸미기']], shopPay = (t, k) => payAsk(t, k);
/* 65판(12-28 19:32 「상점 뭐이리 유료템들 구성도그렇고」, 19:39 「유료도 좀 이쁘면좋겠어 퀄리티있게 너무허접하고」): 현금 상품 41 → 22, 상점 화면 12 → 9.
   겹치던 「날마다 다이아」 여섯은 기사증 셋으로, 때맞춤 다섯과 보물길 유료 셋은 뺌. 안 파는 상품도 표와 주는 코드는 남긴다(산 기록과 되찾기). 상품 그림은 art/pkart.webp 여섯 칸 */
/* 상품 그림: 앞의 하나는 몇째 장인지(pkart, pkart2, pkart3), 뒤는 칸 */
const PKA = { 5: [0, 1], 6: [0, 2], 11: [0, 3], 25: [0, 4], 4: [0, 5], 26: [1, 1], 27: [1, 2], 28: [1, 3], 31: [1, 4], 32: [1, 5], 29: [2, 0], 30: [2, 1], 33: [2, 2], 34: [3, 0], 21: [2, 3], 22: [2, 4], 0: [2, 5] }, pkaImg = (n = 0) => { const k = 'pkart' + (n ? n + 1 : ''); if (IM[k]) return IM[k]; if (!LDN_[k]) { LDN_[k] = 1; load(k, 'art/' + k + '.webp').catch(() => { LDN_[k] = 0; }); } return null; };
/* 상품 그림: s 는 높이. 없으면 옛 작은 그림 */
function pkArt(i, X, Y, s) { const q = PKA[i], im = q && pkaImg(q[0]), k = q && q[1]; if (im) return x.drawImage(im, k % 3 * 400, (k / 3 | 0) * 400, 400, 400, X - s / 2, Y - s / 2, s, s); pkIc(PKG[i][0], X, Y, s * .8); }
/* 부위를 고르는 상품: 등급, 몇 곳, 고를 수 있는 부위(없으면 여덟 모두), 정해진 부위 */
const PKG_ = { 0: [4, 1, null, [0]], 26: [4, 2, [1, 4, 5, 6]], 27: [5, 1, null, [0]], 28: [5, 1], 29: [4, 1, [2, 3]], 20: [5, 1], 21: [6, 1], 22: [6, 2], 34: [7, 1], 19: [6, 3], 23: [6, 3], 24: [6, 3] };
const PKJ = { r: [], g: [26, 27, 29, 28, 21, 22, 34], m: [25, 31, 32, 30, 33] }, pkOpen = k => !payP(1, k).can();
/* 사기 전과 산 뒤의 전투력: 지금 낀 것과 견줘 실제로 셈한다(같은 장비를 받는다는 약속은 아니라 낮춰 적는다) */
function pkPw(g, L) { const E = S.eq, B = S.bag, m = S.mxg, a = C.pw, R0 = Math.random; let v = 0; try { S.eq = E.slice(); S.bag = []; Math.random = () => .2; L.forEach(i => { const q = mkG(g, S.best); q.s = i; q.e = GXE(); take1(q); }); calc(); v = C.pw; } finally { Math.random = R0; S.eq = E; S.bag = B; S.mxg = m; calc(); } return [a, v]; }
/* 성장 패스 그림 셋 */
function gpArt(i, X, Y, s) { const im = IM.gpart; if (!im) { if (!LDN_.gpart) { LDN_.gpart = 1; load('gpart', 'art/gpart.webp').catch(() => { LDN_.gpart = 0; }); } return 0; } x.drawImage(im, i * 400, 0, 400, 400, X - s / 2, Y - s / 2, s, s); return 1; }
/* 평생 기사증: 광고 없애기를 이미 샀으면 그 값을 뺀다 */
const laurW = () => 29000 - (payS().o.noad ? 6900 : 0);
/* 빼앗기 꾸러미로 키울 수 있는 친구: 데리고 있는 친구부터 */
const stlL = () => { const T = (S.tm || []).filter(Boolean); return [...T, ...MN.filter(id => !T.includes(id))].filter(id => owned(id) && rank(id) < 4);   /* 별 넷까지만: 마지막 별은 놀아서 */ };
/* 추천 셋: 그 손님이 지금 살 수 있고 쓸모 있는 것만. 산 것과 때가 안 된 것은 안 나온다 */
function recL() {
  const b = S.best, L = b <= 10 ? [0, 26, 5] : b <= 30 ? [0, 27, 26, 25, 29, 28, 31, 5] : [0, 27, 28, 21, 34, 25, 32, 26, 22, 30, 31, 11, 33], n = b <= 10 ? 2 : 3;
  return L.filter(k => !payP(1, k).can() && !(k === 24 && !ldS().o[0])).slice(0, n);
}

/* ── 망토 색 ── 파란 천만 뽑은 회색 층(art/c_이름.webp)에 색을 곱해 기사 위에 덧그린다. 힘은 하나도 붙지 않는다.
   [이름, 색, 얻는 길] 얻는 길이 숫자면 다이아 값, 배열이면 [짧은 글, 긴 글, 조건] */
const CPD = [['파랑', 0, 0], ['하늘', '#3fc0ff', 500], ['풀빛', '#34c46e', 500], ['분홍', '#ff80be', 800], ['보라', '#9654f0', 800],
['진홍', '#e83048', ['3-10', '3-10 을 깨면 받아요', () => S.best > 30]], ['하양', '#ecf2ff', ['친구 12', '친구 열둘을 모으면 받아요', () => MN.filter(id => S.dex[id]).length >= 12]], ['밤빛', '#565c86', ['탑 20층', '탑 20층에 오르면 받아요', () => (S.tw || 0) >= 20]], ['황금 도둑', '#ffc020', ['이벤트', '이벤트 교환에서 받아요', () => 0]], ['새벽빛', '#ff8f7a', ['여정', '시즌 패스로 여정을 끝까지 가면 받아요', () => 0]]];
let CPL = {}, CPB = null, CPQ = 0, CPC = new Map(), CPA = 0, CTH = {};
function capeImg(s) { let q = CPL[s]; if (!q) { q = CPL[s] = new Image(); q.src = 'art/' + (s[1] === '_' ? '' : 'c_') + s + '.webp' + VER; } if (q.hf) return q.hf; if (!(q.complete && q.naturalWidth)) return null; if (s === 'big' || s === 'k_big' || s === 'h_big') return q;   /* 싸움에서 쓰는 층은 절반 크기로 담는다: 화면에 그려지는 크기보다 여전히 촘촘하고, 기억 공간은 40MB에서 10MB로 준다(36판) */ q.hf = mk(q.naturalWidth >> 1, q.naturalHeight >> 1, g => { g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, q.naturalWidth >> 1, q.naturalHeight >> 1); }); q.src = ''; return q.hf; }
function capeLoad(all) { if (!CPB && !CPQ) { CPQ = 1; fetch('art/c.json' + VER).then(r => r.json()).then(j => { CPB = j; CPC.clear(); CPA = 0; }).catch(() => { CPQ = 0; }); } ['big', ...(all || S.cape ? ['idle', 'run', 'slash'] : [])].forEach(capeImg); }
/* 칸마다 색칠한 천을 한 번 만들어 두고 다시 쓴다(장면마다 다시 칠하면 느리다). c.json 은 칸 안에서 천이 있는 자리. 담아 둔 넓이가 560만 점(22MB)을 넘으면 오래된 것부터 버린다 */
function cape(s, sx, sy, sw, sh, dx, dy, dw, dh, ci = S.cape, g_ = x) {
  const c = typeof ci === 'string' ? ci : CPD[ci] && CPD[ci][1], L = c && capeImg(s); if (!L) return; const b = CPB && CPB[s] && CPB[s][sx + '_' + sy] || [0, 0, sw, sh]; if (!b[2]) return;
  const ky = s + sx + '_' + sy + '_' + sw + '_' + ci; let q = CPC.get(ky);
  if (!q) { while (CPA > 5.6e6 && CPC.size) { const k0 = CPC.keys().next().value, o = CPC.get(k0); CPA -= o.width * o.height; CPC.delete(k0); } const k = s === 'big' ? 1 : .5, w_ = Math.ceil(b[2] * k), h_ = Math.ceil(b[3] * k), D = g => g.drawImage(L, (sx + b[0]) * k, (sy + b[1]) * k, b[2] * k, b[3] * k, 0, 0, w_, h_); q = mk(w_, h_, g => { D(g); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, 0, w_, h_); g.globalCompositeOperation = 'destination-in'; D(g); }); CPC.set(ky, q); CPA += w_ * h_; }
  const kx = dw / sw, kz = dh / sh; g_.drawImage(q, dx + b[0] * kx, dy + b[1] * kz, b[2] * kx, b[3] * kz);
}
/* 꾸미기 칸에 넣는 작은 기사: 색마다 한 번만 만든다 */
function capeTh(i) { if (CTH[i]) return CTH[i]; if (i && !capeImg('big')) return capeTh(0); return CTH[i] = mk(320, 240, g => { g.drawImage(IM.big, 150, 10, 600, 450, 0, 0, 320, 240); if (i) cape('big', 150, 10, 600, 450, 0, 0, 320, 240, i, g); }); }
/* 조건을 채운 망토는 저절로 열린다 */
function capeScan() { let n = 0; CPD.forEach((c, i) => { if (!S.cps[i] && Array.isArray(c[2]) && c[2][2]()) { S.cps[i] = 1; S.cpN = i; n++; } }); if (n) { calc(); save(); toast('새 망토를 얻었어요. 상점 꾸미기에서 입어 봐요'); } return n; }
function capeGet(i) {
  const c = CPD[i]; if (S.cape === i) return snd('tap', .3); if (!S.cps[i]) { if (Array.isArray(c[2])) return snd('no', .3), toast(c[2][1]); if (S.dia < c[2]) return snd('no', .3), toast('다이아가 ' + (c[2] - S.dia) + '개 모자라요'); S.dia -= c[2]; S.cps[i] = 1; calc(); capeLoad(1); gnCape(i, S.cape); } else snd('up', .5, 1.1);
  S.cape = i; capeLoad(1); save();
}
/* ── 보유 효과(30판 · 12-24 17:17 「아바타 사면 뭐가 쎄지고 이런거」) ── 끼지 않아도 가지고만 있으면 붙는다. 예쁜 것과 센 것 사이에서 고르지 않게.
   근거(12-24 조사): 버섯커 키우기는 겉모습마다 「전체 효과」가 붙고 끼지 않아도 더해진다 · Hero Wars 도 가진 스킨의 덤이 모두 더해진다 · AION 2 는 모은 점수마다 0.1%.
   버섯커는 하나에 10% 라 과금 말이 많았다. 우리는 하나에 1~5%, 다 모아도 전투력 12% 안팎. 공짜로 얻는 것에도 똑같이 붙는다.
   [갈래, %] 갈래: a 공격 · h 체력 · s 기술 피해 · c 치명타 피해 · g 금화 */
const LKE = .5, CLS = [4, 8, 12], LKX = 9;
const lookN = () => (S.cps || []).filter(Boolean).length + (S.lks || []).filter(Boolean).length + (S.sn ? S.sn.o.filter(Boolean).length : 0), lookV = (n = lookN()) => Math.min(LKX, n * LKE + CLS.filter(k => n >= k).length), lookOff = () => !!(G.trial || G.dun && G.dun.k === 'arena'), lkFx = () => '공격과 체력 +' + LKE + '%';
function lookSum() { const v = lookOff() ? 0 : lookV(); return { a: v, h: v, s: 0, c: 0, g: 0 }; }
const lookTx = () => '꾸미기 ' + lookN() + '개: 공격과 체력 +' + lookV() + '%';
/* ── 칼빛 ── 기본은 전직한 기사단 색을 따른다 */
const LOOK = ['기본', '파랑', '빨강', '노랑', '황금 도둑'], LC = ['#fff', '#4fc3ff', '#ff6a4a', '#ffd93b', '#ffc93a'], LKP = 1000;
function lookGet(i) { if (S.look === i) return snd('tap', .3); if (!S.lks[i] && i === 4) return snd('no', .3), toast('대도둑 주간의 이벤트 패스 끝에서 받아요'); if (!S.lks[i]) { if (S.dia < LKP) return snd('no', .3), toast('다이아가 ' + (LKP - S.dia) + '개 모자라요'); S.dia -= LKP; S.lks[i] = 1; calc(); gnBlade(i); } else snd('up', .5, 1.1); S.look = i; save(); }

/* ── 오늘의 상품 ── 첫 칸은 언제나 공짜, 나머지 다섯은 날마다 바뀐다.
   값의 잣대: 금화 한 시간 = 다이아 15(빠른 방치 두 시간이 30), 던전 재화 한 판치 = 다이아 동굴 한 판치(같은 열쇠 한 개 값), 장비 상자 = 뽑기 한 번(30)
   [그림, 이름, 양, 정가(다이아), 나오는 때, 금화로 사는 칸] */
const dsOn = k => S.best > DN.find(d => d.k === k).o, dsV = k => Math.round(Math.min(120, 24 + 4 * dLv(k)) * (1 + rl(6)));
const DSL = {
  g3: ['gold', '금화 더미', () => idleG(180), () => 45, () => 1], g8: ['p_sack', '금화 자루', () => idleG(480), () => 120, () => 1], box: ['p_box', '장비 상자', () => 3, () => 90, () => 1], book: ['r9', '기술 책', () => 12, () => 60, () => 1],
  dust: [0, '빛가루', () => dRw('dust', dLv('dust')), () => dsV('dust'), () => dsOn('dust')], cert: ['p_cert', '훈련서', () => dRw('ally', dLv('ally')), () => dsV('ally'), () => dsOn('ally')], shard: ['r2', '유물 조각', () => dRw('relic', dLv('relic')), () => dsV('relic'), () => dsOn('relic')],
  bookG: ['r9', '기술 책', () => 6, () => 30, () => 1, 1], dustG: [0, '빛가루', () => Math.round(dRw('dust', dLv('dust')) / 2), () => Math.round(dsV('dust') / 2), () => 1, 1]
}, DSR = 20, DSM = 3;
function dsRoll(r) {
  let s = [...(TD() + '/' + r)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) rn();
  const K = Object.keys(DSL).filter(k => DSL[k][4]()); for (let i = K.length - 1; i > 0; i--) { const j = rn() * (i + 1) | 0;[K[i], K[j]] = [K[j], K[i]]; }
  const dun = k => 'dcs'.includes(k[0]), U = K.filter((k, i) => K.findIndex(q => DSL[q][1] === DSL[k][1] || dun(q) && dun(k)) === i);
  const F = [['dia', 40], ['dia', 40], ['dia', 40], ['g3', idleG(120)], ['book', 5], ['box', 1]][rn() * 6 | 0];
  return [[F[0], F[1], 0, 0, 2], ...U.slice(0, 5).map(k => { const D = DSL[k], v = D[3](), off = D[5] ? 0 : k === 'box' ? [20, 30][rn() * 2 | 0] : [20, 20, 20, 20, 30, 30, 30, 40, 40, 50][rn() * 10 | 0]; return [k, D[2](), D[5] ? idleG(v * 4) : Math.max(5, Math.round(v * (1 - off / 100) / 5) * 5), off, D[5] ? 1 : 0]; })];
}
function dsD() { if (!S.ds || S.ds.d !== TD()) S.ds = { d: TD(), r: 0, b: [], it: dsRoll(0) }; return S.ds; }
const dsLeft = () => 86400 - Math.floor((Date.now() + 9 * 36e5) / 1000) % 86400, shopDot = () => !dsD().b[0] || capeScan() || S.cpN > 0 || rdDot();
function dsGive(k, n) {
  if (k === 'box') { const d0 = C.pw, b = S.dust, L = pull(n); UI.w = { L, n, d: C.pw - d0, b: S.dust - b, k: -1 }; open('pull'); return snd('open', .6); }
  if (k === 'dia') S.dia += n; else if (k[0] === 'g') S.gold += n; else if (k[0] === 'b') S.sp += n; else if (k[0] === 'd') S.dust += n; else if (k === 'cert') S.cert += n; else S.shard += n;
  snd(k === 'dia' ? 'win' : 'coin', .6); UI.flash = .5; toast((k === 'dia' ? '다이아' : k[0] === 'g' ? '금화' : DSL[k][1]) + ' ' + fmt(n) + ' 받았어요');
}
function dsBuy(i) {
  const q = dsD(), it = q.it[i]; if (!it || q.b[i]) return snd('no', .3); const [k, n, c, , cu] = it;
  if (cu === 1 && S.gold < c) return snd('no', .3), toast('금화가 모자라요'); if (!cu && S.dia < c) return snd('no', .3), toast('다이아가 ' + (c - S.dia) + '개 모자라요');
  if (cu === 1) S.gold -= c; else if (!cu) S.dia -= c; q.b[i] = 1; dsGive(k, n); save();
}
/* 광고 없애기를 산 손님은 하루 한 번 공짜로 바꾼다 */
const dsRC = () => payNa() && !dsD().r ? 0 : DSR;
function dsRef() { const q = dsD(); if (q.r >= DSM) return snd('no', .3), toast('오늘은 다 바꿨어요'); const DSR = dsRC(); if (S.dia < DSR) return snd('no', .3), toast('다이아가 모자라요'); S.dia -= DSR; q.r++; const f = q.it[0], b0 = q.b[0]; q.it = dsRoll(q.r); q.it[0] = f; q.b = [b0]; save(); snd('open', .5); UI.t = 0; }

/* ── 꾸러미(진짜 돈) ── 값의 잣대는 다이아 150개 1,500원(한 개 10원), 금화 한 시간은 다이아 15개. 띠의 「몇 배」는 그 잣대로 셈한 값이다
   [그림, 이름, 한 줄, 값, 쪽, 띠, 담긴 것, 조건] */
const PKG = [
  ['gx4', '영웅의 칼', '바로 끼고 싸우는 영웅 칼과 선물', '1,500원', 0, '한 번만', [['gx4', '영웅 칼 하나, 꼭 나와요'], [1, '다이아 300개'], ['moon', '칼빛 하나 고르기']], '처음 한 번만 살 수 있어요'],
  ['p_bag', '맛보기 꾸러미', '다이아 200개와 빛가루 50', '1,100원', -1, '~가장 싸요', [[1, '다이아 200개'], [0, '빛가루 50개']], '한 번만 살 수 있어요'],
  ['p_tray', '성장 꾸러미', '다이아 1,500개와 금화 여덟 시간치', '5,500원', -1, '~3배 알차요', [[1, '다이아 1,500개'], ['p_sack', '금화 여덟 시간치']], '한 번만 살 수 있어요'],
  ['p_fund', '판 기금', '판을 깰 때마다 다이아로 돌려받아요', '11,000원', 3, '4배 알차요', [[1, '1-10 을 깨면 300개'], [1, '3-10 을 깨면 600개'], [1, '5-10 을 깨면 900개'], [1, '8-10 을 깨면 1,300개'], [1, '12-10 을 깨면 1,900개']], '모두 다이아 5,000개. 이미 깬 판은 바로 받아요'],
  ['p_noad', '광고 없애기', '세 곳의 광고를 안 보고 바로 받아요', '6,900원', 0, '쭉 편해요', [['gold', '보스와 관문을 깬 뒤 금화 두 배: 하루 세 번'], ['p_sack', '빠른 방치 한 번 더: 하루 한 번'], ['p_ref', '오늘의 상품 공짜로 바꾸기: 하루 한 번']], '광고는 이 세 곳에만 붙어요. 싸움 사이에 억지로 뜨는 광고는 없어요'],
  ['p_card', '월간 기사증', '날마다 다이아 100개, 빠르고 오래', '4,400원', 2, '추천', [[1, '사자마자 다이아 300개'], [1, '30일 동안 날마다 100개'], ['p_sack', '쉬는 금화를 열두 시간까지'], ['p_ok', '빠르게 보기를 1-10 부터']], '모두 다이아 3,300개. 30일이 지나면 다시 살 수 있어요'],
  ['p_map', '시즌 패스', '여정에 날마다 다이아 150개 더', '9,900원', 2, '~28일 동안', [[1, '날마다 다이아 150개 더'], ['p_box', '7일마다 장비 상자 열 개'], ['gift', '여정 선물은 그대로 받아요'], ['cape', '덤: 끝까지 가면 한정 망토']], '모두 다이아 4,200개와 장비 상자 마흔 개. 여정이 끝나면 다시 살 수 있어요'],
  ['p_week', '주간 패스', '7일 동안 날마다 다이아 60개', '3,300원', -1, '~주마다', [[1, '사자마자 다이아 200개'], [1, '7일 동안 날마다 60개'], ['p_sack', '날마다 금화 세 시간치']], '모두 다이아 620개. 7일이 지나면 다시 살 수 있어요'],
  ['p_gate', '관문 돌파 꾸러미', '다이아 1,000개와 장비 상자 열 개', '5,500원', -1, '깬 날에만', [[1, '다이아 1,000개'], ['p_box', '장비 상자 열 개']], '대장 관문을 깬 날에만 열려요'],
  ['gift', '주말 꾸러미', '다이아 400개와 금화 여덟 시간치', '2,200원', -1, '~주말에만', [[1, '다이아 400개'], ['p_sack', '금화 여덟 시간치']], '토요일과 일요일에만 열려요'],
  ['p_heal', '일일 패스', '다이아 100개와 금화 네 시간치', '1,100원', -1, '~날마다', [[1, '다이아 100개'], ['p_sack', '금화 네 시간치'], ['r9', '기술 책 3권']], '날마다 한 번 살 수 있어요'],
  ['p_laur', '평생 기사증', '한 번 사면 끝까지 기사 대접', '29,000원', 2, '끝없이', [[1, '날마다 다이아 60개, 끝없이'], ['p_noad', '광고 없애기가 함께'], ['p_sack', '빠른 방치 하루 한 번 더'], ['p_ok', '1.5배속을 처음부터']], '한 번 사면 끝없이 받아요'],
  ['p_medal', '탑 기금', '탑을 오를 때마다 다이아로 돌려받아요', '5,500원', 3, '~4배 알차요', [[1, '10층에 오르면 250개'], [1, '20층에 오르면 400개'], [1, '30층에 오르면 650개'], [1, '40층에 오르면 1,200개']], '모두 다이아 2,500개. 이미 오른 층은 바로 받아요'],
  ['mates', '친구 기금', '새 친구를 빼앗을 때마다 돌려받아요', '5,500원', 3, '~우리만의 것', [[1, '친구 다섯이면 250개'], [1, '친구 여덟이면 400개'], [1, '친구 열둘이면 700개'], [1, '열일곱을 다 모으면 1,150개']], '모두 다이아 2,500개. 이미 모은 친구는 바로 받아요'],
  ['p_box', '든든한 시작', '다이아 3,500개와 장비 상자 스무 개', '11,000원', -1, '', [[1, '다이아 3,500개'], ['p_box', '장비 상자 스무 개']], '한 번만 살 수 있어요'],
  ['p_brk', '첫 보스 꾸러미', '다이아 500개와 기술 책 20권', '3,300원', -1, '', [[1, '다이아 500개'], ['r9', '기술 책 20권']], '보스를 처음 잡은 날에만 열려요'],
  ['mates', '친구 열 꾸러미', '다이아 700개와 훈련서 30장', '4,400원', -1, '~모은 날에만', [[1, '다이아 700개'], ['p_cert', '훈련서 30장']], '친구 열을 모은 날에만 열려요'],
  ['p_key', '돌아온 기사 꾸러미', '다이아 600개와 던전 열쇠 다섯', '2,200원', -1, '~돌아온 날에만', [[1, '다이아 600개'], ['p_key', '던전 열쇠 다섯 개']], '사흘 넘게 쉬다 돌아온 날에만 열려요'],
  /* 41판: 큰 꾸러미(쪽 6, skin.js scBig). 다이아만 부풀리지 않고 원하는 부위를 확률 없이 고른다. 견줄 값: 전설은 뽑기 60번(다이아 1,800개), 신화는 300번(9,000개) 안에 나오지만 부위를 못 고른다 */
  ['p_card', '월간 큰 패스', '날마다 다이아와 장비 상자', '12,000원', -1, '~30일 동안', [[1, '사자마자 다이아 1,000개'], [1, '30일 동안 날마다 100개'], ['p_box', '30일 동안 날마다 장비 상자 하나']], '모두 다이아 4,000개와 장비 상자 서른 개. 월간 패스와 함께 쓸 수 있어요'],
  ['gx7', '지역 돌파 특급', '신화 장비 셋을 골라요', '79,000원', -1, '깬 날에만', [['gx6', '고른 부위의 신화 장비 셋'], [1, '다이아 4,000개'], ['p_box', '장비 상자 스무 개']], '한 지역을 모두 깬 날에만 열려요'],
  ['gx5', '고르는 전설 상자', '원하는 부위의 전설 장비를 바로', '22,000원', -1, '확률 없이', [['gx5', '고른 부위의 전설 장비 하나'], [1, '다이아 1,500개']], '한 번만 살 수 있어요'],
  ['gx6', '고르는 신화 상자', '원하는 부위의 신화 장비를 바로', '33,000원', 6, '한 번만', [['gx6', '고른 부위의 신화 장비 하나'], [1, '다이아 1,500개']], '5-10 을 깨면 열려요. 한 번만 살 수 있어요'],
  ['gx7', '용사의 큰 상자', '원하는 부위 둘을 한꺼번에', '55,000원', 6, '한 번만', [['gx6', '고른 두 부위의 신화 장비'], [1, '다이아 2,500개'], ['r9', '기술 책 60권']], '10-10 을 깨면 열려요. 한 번만 살 수 있어요'],
  /* 44판: 지배자 둘(쪽 7, lord.js) */
  ['lord0', '군단 지배자', '신화 셋과 검은 용의 군단', '119,000원', 7, '', [['gx6', '고른 부위의 신화 장비 셋'], [1, '다이아 6,000개'], ['lw0', '흑룡 지배자 모습과 용 날개'], ['lc0', '친구들이 검은 용의 군단으로'], ['lt0', '성에 흑룡 왕좌, 한꺼번에 때 거대한 용']], '한 번만 살 수 있어요. 특급을 샀으면 그 값을 빼요'],
  ['lord1', '천상의 군주', '흑룡의 것에 천상의 것을 더해요', '149,000원', 7, '', [['gx6', '고른 부위의 신화 장비 셋'], [1, '다이아 모두 8,000개'], ['lw1', '천상의 군주와 흑룡 지배자 모습 둘'], ['lc1', '빛의 군단과 검은 용의 군단 둘'], ['lt1', '왕좌 둘, 한꺼번에 때 거대한 그리핀']], '한 번만 살 수 있어요. 지배자를 샀으면 그 값을 빼요'],
  /* 65판: 우리만의 상품. 금빛 친구를 바로 주면 만나는 재미가 줄어(챗GPT), 고른 친구를 키우는 것으로 */
  ['mates', '빼앗기 꾸러미', '고른 친구의 별이 하나 올라요 (별 넷까지)', '5,500원', 0, '주마다 한 번', [['mates', '고른 친구 별 하나'], ['r9', '기술 책 30권'], [1, '다이아 400개']], '주마다 한 번 살 수 있어요'],
  /* 65판(12-28 22:05 대표님 「템도 주고 뭐 이런 것들도 없냐」): 다른 게임은 1,500원에 무기부터 판다(메이플 키우기 1,500원 유니크 무기, 버섯커 키우기 첫 이틀의 장비와 기술과 동료 꾸러미). 우리도 템이 든 상품을 값 단계마다. 모두 꼭 나오는 것이고 태초는 팔지 않는다 */
  ['gx4', '영웅 방어구', '갑옷, 투구, 장갑, 신발 가운데 둘', '3,300원', 6, '한 번만', [['gx4', '고른 두 부위의 영웅 장비'], ['p_box', '장비 상자 다섯 개']], '1-7 을 깨면 열려요. 한 번만 살 수 있어요'],
  ['gx5', '전설의 칼', '한 번에 세지는 전설 칼', '5,500원', 0, '한 번만', [['gx5', '전설 칼 하나, 꼭 나와요'], ['p_box', '장비 상자 열 개']], '1-10 을 깨면 열려요. 한 번만 살 수 있어요'],
  ['gx5', '고르는 전설', '원하는 부위를 전설로', '11,000원', 6, '한 번만', [['gx5', '고른 부위의 전설 장비 하나'], ['p_box', '장비 상자 스무 개'], [0, '빛가루 100개']], '2-5 를 깨면 열려요. 한 번만 살 수 있어요'],
  ['gx4', '영웅 장신구', '반지와 목걸이 가운데 하나', '3,300원', 6, '한 번만', [['gx4', '고른 영웅 장신구 하나'], [0, '빛가루 60개'], ['p_box', '장비 상자 다섯 개']], '2-1 부터 열려요. 한 번만 살 수 있어요'],
  ['p_brk', '장비 강화 꾸러미', '얻은 장비를 더 세게', '5,500원', 0, '주마다 한 번', [[0, '빛가루 200개'], ['p_sack', '금화 열두 시간치'], [1, '다이아 200개']], '주마다 한 번 살 수 있어요'],
  ['r9', '기술 꾸러미', '기술과 친구를 한꺼번에 키워요', '3,300원', 0, '주마다 한 번', [['r9', '기술 책 60권'], ['p_cert', '훈련서 10장']], '주마다 한 번 살 수 있어요'],
  ['p_key', '유물 꾸러미', '유물 여러 단계를 한꺼번에', '5,500원', 0, '주마다 한 번', [['r2', '유물 조각 200개'], ['p_key', '던전 열쇠 다섯 개']], '2-10 을 깨면 열려요. 주마다 한 번 살 수 있어요'],
  ['p_box', '하루 꾸러미', '일곱 번째마다 전설 장비 하나', '1,500원', 0, '하루 한 번', [['p_box', '장비 상자 다섯 개'], ['r9', '기술 책 다섯 권'], ['p_key', '던전 열쇠 하나']], '하루 한 번 살 수 있어요. 이어서 안 사도 셈은 남아요'],
  /* 23:05 대표님 「전설 신화 그이상 없나?」: 태초까지만 판다. 초월, 영원, 천상은 뽑기와 합치기로 얻는 목표로 남긴다 */
  ['gx7a', '고르는 태초', '신화를 넘은 장비를 원하는 부위에', '79,000원', 6, '한 번만', [['gx7a', '고른 부위의 태초 장비 하나'], [1, '다이아 4,000개'], ['p_box', '장비 상자 서른 개']], '15-10 을 깨면 열려요. 한 번만 살 수 있어요']
], PKT = ['한 번만', '때맞춰', '기간 패스', '성장 패스'], PKX = [['moon', '칼빛 셋 꾸러미', '파랑, 빨강, 노랑 칼빛을 한꺼번에', '3,300원', 2, '', [['moon', '칼빛 셋을 모두 가져요']], '낱개는 다이아 1,000개씩이에요'], ['cape', '망토 넷 꾸러미', '하늘, 풀빛, 분홍, 보라 망토를 한꺼번에', '3,300원', 2, '', [['c0', '망토 넷을 모두 가져요']], '낱개는 다이아 500개부터예요'], ['cape', '망토와 칼빛 모두', '망토 넷과 칼빛 셋을 한꺼번에', '5,500원', 2, '', [['c0', '망토 넷'], ['moon', '칼빛 셋']], '낱개로 모으면 다이아 5,000개가 넘어요']];
/* 다이아: [개수, 값, 덤] 덤은 첫 칸(한 개 10원)보다 얼마나 더 담았는지. 잰 값: 공짜로 버는 다이아가 하루 600개쯤이라 가장 큰 묶음이 한 달치쯤 되게 */
const DMD = [[150, '1,500원', ''], [650, '5,900원', '10% 더'], [1400, '12,000원', '17% 더'], [4200, '33,000원', '27% 더'], [7500, '55,000원', '36% 더'], [16000, '110,000원', '45% 더']];
const DMP = [[[0, 0, 1]], [[0, -.2, 1], [-.5, .2, .8], [.5, .2, .8]], [[-.32, -.15, .9], [.36, -.1, .9], [-.7, .3, .75], [.7, .3, .75], [0, .25, 1]], [[0, -.4, .9], [-.55, -.1, .85], [.55, -.1, .85], [-.9, .35, .7], [.9, .35, .7], [-.3, .3, 1], [.34, .3, 1]],
[[0, -.62, .74], [-.34, -.28, .78], [.34, -.28, .78], [-.66, .08, .8], [0, .08, .84], [.66, .08, .8], [-.98, .46, .76], [-.33, .46, .86], [.33, .46, .86], [.98, .46, .76]],
[[-.2, -.72, .62], [.24, -.7, .62], [-.5, -.4, .66], [0, -.4, .7], [.5, -.4, .66], [-.78, -.06, .68], [-.26, -.06, .72], [.26, -.06, .72], [.78, -.06, .68], [-1.04, .3, .66], [-.52, .3, .74], [0, .3, .8], [.52, .3, .74], [1.04, .3, .66]]];
/* 상품 그림: 숫자는 다이아(1)와 빛가루(0), moon 은 칼빛, cape 는 망토를 두른 기사, 나머지는 그림 이름 */
function pkIc(k, X, Y, s) {
  if (k === 'mates') { [['gobl', -.3, .06, .62], ['bat', .3, .06, .62], ['slime', 0, -.04, .8]].forEach(([id, a, b_, z]) => x.drawImage(icon(id), X + a * s - s * z / 2, Y + b_ * s - s * z / 2, s * z, s * z)); return; }
  if (snIcon(k, X, Y, s)) return;
  if (k === 'moon') { for (let i = 1; i < 4; i++) { x.save(); x.translate(X + (i - 2) * s * .2, Y + (i - 2) * s * .1); x.rotate(-.5); x.scale(-1, 1); x.drawImage(IM.x_moon, i * 256, 0, 256, 256, -s * .56, -s * .56, s * 1.12, s * 1.12); x.restore(); } return; }
  if (k === 'cape') { for (const [i, o] of [[1, -1.5], [2, -.5], [3, .5], [4, 1.5]]) x.drawImage(capeTh(i), X + o * s * .5 - s * .34, Y - s * .26, s * .68, s * .51); return; }
  cIc(k, X, Y, s);
}
const ribbon = (t, X, Y, w = 216) => { if (!t) return; if (t[0] === '~') { const v = t.slice(1); x.font = '30px G'; const tw = Math.min(236, x.measureText(v).width + 50); sl('pill', X + 4, Y - 8, tw, 48); return tl(v, X + 4 + tw / 2, Y + 17, 30, '#dbe8ff', 'center', tw - 26); } x.font = '31px B,G'; const q = Math.min(w, x.measureText(t).width + 86); sl('redf', X - 14, Y - 18, q, 62); tb(t, X + 8, Y + 13, 31, '#fff', 'left', w - 80); };
/* 44판: 칸 안에서 도는 빛살과 번진 빛을 뺐다 */
function cellGlow() { }

/* 꾸러미 한 칸: 넓은 칸은 그림이 왼쪽, 좁은 칸은 그림이 위 */
/* ── 기금의 공짜 줄 ── 안 사도 단계마다 조금은 받는다. 사면 옆의 큰 칸이 같이 열린다(다른 게임의 패스가 무료 줄과 유료 줄 둘로 된 것과 같다).
   [기금 번호]: [단계들, 지금 값 세는 법, 이름] */
const FND = { 3: [[10, 30, 50, 80, 120], () => S.best - 1, '판'], 12: [[10, 20, 30, 40], () => S.tw || 0, '탑'], 13: [[5, 8, 12, 17], () => MN.filter(id => S.dex[id]).length, '친구'] }, FNF = 40;
const fndN = id => { const [L, f] = FND[id], v = f(); return L.filter(q => v >= q).length; }, fndGot = id => (S.fd || {})[id] || 0, fndCan = id => fndN(id) - fndGot(id), fndDot = () => [3, 12, 13].some(id => fndCan(id) > 0);
function fndTake(id) { const n = fndCan(id); if (n <= 0) return snd('no', .3), toast('다음 단계에 닿으면 받아요'); S.fd = S.fd || {}; S.fd[id] = fndGot(id) + n; S.dia += FNF * n; snd('coin', .6); UI.flash = .4; toast('공짜 줄에서 다이아 ' + FNF * n + '개를 받았어요'); save(); }
function fndAll() { const n = [3, 12, 13].reduce((s, id) => s + Math.max(0, fndCan(id)), 0); if (!n) return snd('no', .3), toast('다음 단계에 닿으면 받아요'); S.fd = S.fd || {}; [3, 12, 13].forEach(id => S.fd[id] = fndN(id)); S.dia += FNF * n; snd('coin', .6); UI.flash = .4; toast('공짜 줄에서 다이아 ' + FNF * n + '개를 모두 받았어요'); save(); }
/* 지금까지 쓴 돈에 따라 받는 것(다른 게임의 누적 결제 보상). 진짜 결제가 꺼져 있어 지금은 0원에서 안 움직인다 */
const DM2 = 2;   // 처음 살 때 두 배는 아래 두 단(1,500원과 5,900원)만. 위 단까지 두 배면 110,000원에 32,000개가 되어 뽑기 천장이 무너진다(챗GPT 12-24)
/* 꾸러미에 든 것을 보여 주는 창. 값 단추는 여기에만 있다 */
function shopSheets() {
  if (UI.s !== 'pk') return; const p = PKG[UI.pk] || PKX[UI.pk - 100], L = p[6], rh = L.length > 4 ? 80 : 96;
  const lo = p[4] === 7, q_ = PKG_[UI.pk], my = lo && !ldPaid(), pick = q_ && !q_[3] && (!lo || my), gn = q_ ? q_[1] : 1, gx = pick ? (q_[2] ? 208 : 330) : 0, pw = q_ && !lo ? 92 : 0; sheet(p[1], 560 + (PKA[UI.pk] !== undefined ? 110 : 0) + gx + pw + (UI.pk === 0 ? 110 : 0) + L.length * rh, (X, Y, w) => {
    const big = PKA[UI.pk] !== undefined, iy = Y + (big ? 118 : 78); if (big) Y += 110; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .8; x.drawImage(glow('#ffc65a'), W / 2 - 170, iy - 170, 340, 340); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (UI.pk === 25) stlPick(X, iy, w); else if (big) pkArt(UI.pk, W / 2, iy + Math.sin(UI.t * 2) * 5, 330); else pkIc(p[0], W / 2, iy + Math.sin(UI.t * 2) * 5, 190); tl(p[2], W / 2, Y + 196, 30, '#dbe8ff', 'center', w - 80);
    L.forEach(([i, t], k) => { const y = Y + 232 + k * rh, q = typeof i === 'string' && i.length > 3 && i !== 'gold' && i !== 'gift'; sl('row', X + 30, y, w - 60, rh - 8); pkIc(i, X + (q ? 112 : 92), y + rh / 2 - 4, i === 'cape' ? 76 : rh * .66); tb(t, X + (q ? 196 : 150), y + rh / 2 - 3, 32, '#fff', 'left', w - (q ? 280 : 230) - (i === 'p_box' ? 120 : 0)); if (i === 'p_box') bt('odds', 'gray_', X + w - 200, y + 6, 160, rh - 20, '확률', () => { snd('tap', .3); UI.s = ''; UI.odds = 2; }, { z: 32 }); });   /* 상자가 든 상품은 살 창에서 바로 확률을 볼 수 있게 */
    if (UI.pk === 0) [1, 2, 3].forEach(i => { const cx_ = X + w * .5 + (i - 2) * 210, y_ = Y + 246 + L.length * rh, on = (UI.bl || 1) === i; bt('bl' + i, on ? 'red' : 'blue', cx_ - 98, y_, 196, 84, LOOK[i], () => { UI.bl = i; snd('swing', .5, 1 + i * .1); }, { z: 38 }); }); if (gx) bigPick(X, Y + 240 + L.length * rh, w, q_[0], gn, q_[2]); if (pw) pwRow(X, Y + 236 + gx + (UI.pk === 0 ? 108 : 0) + L.length * rh, w, q_); tl(passTx(payP(1, UI.pk).ky) || p[7], W / 2, Y + 252 + gx + pw + (UI.pk === 0 ? 110 : 0) + L.length * rh, 27, SKY, 'center', w - 80);
  }, [(q => q ? [q.length > 9 ? q.includes('일 남음') ? q.split('. ')[1] : '오늘은 닫혔어요' : q, 'gray', () => { snd('no', .3); toast(q); }] : [lo ? won(ldPrice(+p[0][4])) : UI.pk === 11 ? won(laurW()) : p[3], 'yel', () => shopPay(1, UI.pk), 1])(payP(1, UI.pk).can()), ['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]);
}
/* 꾸러미 창 열기: 고르는 상품이면 가장 세지는 부위를 먼저 골라 둔다 */
function pkGo(id) { const q = PKG_[id]; if (q && !q[3]) { const A = q[2] || [0, 1, 2, 3, 4, 5, 6, 7]; GXL = A.map(i => [i, pkPw(q[0], [i])[1]]).sort((a, b) => a[1] - b[1]).slice(-q[1]).map(v => v[0]); } UI.pk = id; open('pk'); }
/* 사면 얼마나 세지나: 지금 낀 것과 견줘 셈한 가장 낮은 쪽 값. 셈은 고른 것이 바뀔 때만 */
let PWC = ['', 0, 0];
function pwRow(X, Y, w, q) {
  const L = q[3] || gxList(q[1], q[2]), k = UI.pk + ':' + L + ':' + Math.round(C.pw); if (PWC[0] !== k) PWC = [k, ...pkPw(q[0], L)]; const [, a, b] = PWC, up = Math.round((b / a - 1) * 100);
  sl('row', X + 30, Y, w - 60, 80); if (up < 1) return tk('지금 낀 것이 더 좋아요', W / 2, Y + 40, 34, RDK, 'center', w - 100);
  tk('전투력', X + 60, Y + 40, 32, INK, 'left'); tk(fmt(a), X + w * .335, Y + 40, 36, INK, 'center', 150); x.fillStyle = GNK; x.beginPath(); x.moveTo(X + w * .45, Y + 22); x.lineTo(X + w * .49, Y + 40); x.lineTo(X + w * .45, Y + 58); x.fill(); tk(fmt(b), X + w * .605, Y + 40, 44, GNK, 'center', 170); tk(up > 199 ? (b / a).toFixed(1) + '배' : '+' + up + '%', X + w - 60, Y + 40, 38, RDK, 'right');
}
/* 빼앗기 꾸러미의 위: 고른 친구가 싸우는 모습과 별이 오르는 것 */
function stlPick(X, y, w) {
  const L = stlL(); if (!L.length) return pkArt(25, W / 2, y, 330); let i = Math.max(0, L.indexOf(UI.mp)); UI.mp = L[i]; const id = L[i], r = rank(id), t = UI.t % 2.2, cx = X + 212;
  gtRing(cx, y + 6, 142, '#3aa0ff', 14); shadow(cx, y + 118, 96, .3); ghost(id, cx, y + 120, HG[id] > 240 ? 250 : 226, t < .8 ? t / .8 : -1, UI.t, 1, 1, isAu(id)); tk(MNAME[id], X + 570, y - 96, 46, INK, 'center', 270);
  for (let k = 0; k < 5; k++) star(X + 570 + (k - 2) * 52, y - 14, k === r ? 29 + 5 * Math.sin(UI.t * 6) : 25, k < r ? YE : k === r ? '#7ff0a0' : '#aab4d8'); tk('별 ' + r, X + 474, y + 74, 46, INK, 'center'); x.fillStyle = GNK; x.beginPath(); x.moveTo(X + 540, y + 54); x.lineTo(X + 574, y + 74); x.lineTo(X + 540, y + 94); x.fill(); tk('별 ' + (r + 1), X + 640, y + 74, 58, GNK, 'center');
  if (L.length > 1) for (const d of [-1, 1]) rb('mp' + d, arrow(d), cx + d * 172, y + 10, 38, () => { snd('swing', .4, 1.1); UI.mp = L[(i + d + L.length) % L.length]; });
}
