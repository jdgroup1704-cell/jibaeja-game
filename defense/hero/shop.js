'use strict';
/* ── 상점(28판): 뽑기 / 오늘 / 꾸러미 / 다이아 / 꾸미기 ──
   훈장과 순위는 팔지 않는다. 진짜 결제는 SHOP.pay 가 이어질 때까지 꺼져 있고, 다이아와 금화로 사는 것만 실제로 사진다 */
const SHT = [[0, '뽑기'], [4, '오늘'], [5, '패스'], [1, '꾸러미'], [2, '다이아'], [3, '꾸미기']], shopPay = (t, k) => { snd('tap', .3); SHOP.pay ? SHOP.pay(t, k) : toast('시험판이라 아직 살 수 없어요'); };

/* ── 망토 색 ── 파란 천만 뽑은 회색 층(art/c_이름.webp)에 색을 곱해 기사 위에 덧그린다. 힘은 하나도 붙지 않는다.
   [이름, 색, 얻는 길] 얻는 길이 숫자면 다이아 값, 배열이면 [짧은 글, 긴 글, 조건] */
const CPD = [['파랑', 0, 0], ['하늘', '#3fc0ff', 500], ['풀빛', '#34c46e', 500], ['분홍', '#ff80be', 800], ['보라', '#9654f0', 800],
['진홍', '#e83048', ['3-10', '3-10 을 깨면 받아요', () => S.best > 30]], ['하양', '#ecf2ff', ['친구 12', '친구 열둘을 모으면 받아요', () => MN.filter(id => S.dex[id]).length >= 12]], ['밤빛', '#565c86', ['탑 20층', '탑 20층에 오르면 받아요', () => (S.tw || 0) >= 20]], ['황금 도둑', '#ffc020', ['이벤트', '이벤트 교환에서 받아요', () => 0]]];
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
  const c = CPD[i]; if (S.cape === i) return snd('tap', .3); if (!S.cps[i]) { if (Array.isArray(c[2])) return snd('no', .3), toast(c[2][1]); if (S.dia < c[2]) return snd('no', .3), toast('다이아가 ' + (c[2] - S.dia) + '개 모자라요'); S.dia -= c[2]; S.cps[i] = 1; UI.flash = .6; snd('win', .5); calc(); toast(c[0] + ' 망토를 얻었어요. ' + lookTx()); } else snd('up', .5, 1.1);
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
function lookGet(i) { if (S.look === i) return snd('tap', .3); if (!S.lks[i] && i === 4) return snd('no', .3), toast('대도둑 주간의 이벤트 패스 끝에서 받아요'); if (!S.lks[i]) { if (S.dia < LKP) return snd('no', .3), toast('다이아가 ' + (LKP - S.dia) + '개 모자라요'); S.dia -= LKP; S.lks[i] = 1; UI.flash = .6; snd('win', .5); calc(); toast(LOOK[i] + ' 칼빛을 얻었어요. ' + lookTx()); } else snd('up', .5, 1.1); S.look = i; save(); }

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
function dsRef() { const q = dsD(); if (q.r >= DSM) return snd('no', .3), toast('오늘은 다 바꿨어요'); if (S.dia < DSR) return snd('no', .3), toast('다이아가 모자라요'); S.dia -= DSR; q.r++; const f = q.it[0], b0 = q.b[0]; q.it = dsRoll(q.r); q.it[0] = f; q.b = [b0]; save(); snd('open', .5); UI.t = 0; }

/* ── 꾸러미(진짜 돈) ── 값의 잣대는 다이아 150개 1,500원(한 개 10원), 금화 한 시간은 다이아 15개. 띠의 「몇 배」는 그 잣대로 셈한 값이다
   [그림, 이름, 한 줄, 값, 쪽, 띠, 담긴 것, 조건] */
const PKG = [
  ['p_gift', '첫 구매 선물', '다이아 300개와 칼빛 하나', '1,500원', 0, '한 번만', [[1, '다이아 300개'], ['moon', '칼빛 하나 고르기'], ['p_sack', '금화 네 시간치']], '처음 한 번만 살 수 있어요'],
  ['p_bag', '맛보기 꾸러미', '다이아 200개와 빛가루 50', '1,100원', 0, '~가장 싸요', [[1, '다이아 200개'], [0, '빛가루 50개']], '한 번만 살 수 있어요'],
  ['p_tray', '성장 꾸러미', '다이아 1,500개와 금화 여덟 시간치', '5,500원', 0, '~3배 알차요', [[1, '다이아 1,500개'], ['p_sack', '금화 여덟 시간치']], '한 번만 살 수 있어요'],
  ['p_fund', '판 기금', '판을 깰 때마다 다이아로 돌려받아요', '11,000원', 3, '4배 알차요', [[1, '1-10 을 깨면 300개'], [1, '3-10 을 깨면 600개'], [1, '5-10 을 깨면 900개'], [1, '8-10 을 깨면 1,300개'], [1, '12-10 을 깨면 1,900개']], '모두 다이아 5,000개. 이미 깬 판은 바로 받아요'],
  ['p_noad', '광고 없애기', '세 곳의 광고를 안 보고 바로 받아요', '6,900원', 0, '쭉 편해요', [['gold', '보스와 관문을 깬 뒤 금화 두 배: 하루 세 번'], ['p_sack', '빠른 방치 한 번 더: 하루 한 번'], ['p_ref', '오늘의 상품 공짜로 바꾸기: 하루 한 번']], '광고는 이 세 곳에만 붙어요. 싸움 사이에 억지로 뜨는 광고는 없어요'],
  ['p_card', '월간 패스', '30일 동안 날마다 다이아 100개', '4,400원', 2, '가장 알차요', [[1, '사자마자 다이아 300개'], [1, '30일 동안 날마다 100개'], ['p_sack', '덤: 쉬는 금화를 열두 시간까지'], ['p_ok', '덤: 빠르게 보기를 1-10 부터']], '모두 다이아 3,300개. 30일이 지나면 다시 살 수 있어요'],
  ['p_map', '시즌 패스', '여정에 날마다 다이아 150개 더', '9,900원', 2, '~28일 동안', [[1, '날마다 다이아 150개 더'], ['p_box', '7일마다 장비 상자 열 개'], ['gift', '여정 선물은 그대로 받아요'], ['cape', '덤: 끝까지 가면 한정 망토']], '모두 다이아 4,200개와 장비 상자 마흔 개. 여정이 끝나면 다시 살 수 있어요'],
  ['p_week', '주간 패스', '7일 동안 날마다 다이아 60개', '3,300원', 2, '~주마다', [[1, '사자마자 다이아 200개'], [1, '7일 동안 날마다 60개'], ['p_sack', '날마다 금화 세 시간치']], '모두 다이아 620개. 7일이 지나면 다시 살 수 있어요'],
  ['p_gate', '관문 돌파 꾸러미', '다이아 1,000개와 장비 상자 열 개', '5,500원', 1, '깬 날에만', [[1, '다이아 1,000개'], ['p_box', '장비 상자 열 개']], '대장 관문을 깬 날에만 열려요'],
  ['gift', '주말 꾸러미', '다이아 400개와 금화 여덟 시간치', '2,200원', 1, '~주말에만', [[1, '다이아 400개'], ['p_sack', '금화 여덟 시간치']], '토요일과 일요일에만 열려요'],
  ['p_heal', '일일 패스', '다이아 100개와 금화 네 시간치', '1,100원', 2, '~날마다', [[1, '다이아 100개'], ['p_sack', '금화 네 시간치'], ['r9', '기술 책 3권']], '날마다 한 번 살 수 있어요'],
  ['p_laur', '평생 카드', '날마다 다이아 60개를 끝없이', '29,000원', 2, '끝없이', [[1, '날마다 다이아 60개, 끝없이'], ['p_noad', '광고 없애기가 함께 들어 있어요'], ['p_sack', '빠른 방치 하루 한 번 더'], ['p_ok', '1.5배속을 처음부터']], '한 번 사면 끝없이 받아요'],
  ['p_medal', '탑 기금', '탑을 오를 때마다 다이아로 돌려받아요', '5,500원', 3, '~4배 알차요', [[1, '10층에 오르면 250개'], [1, '20층에 오르면 400개'], [1, '30층에 오르면 650개'], [1, '40층에 오르면 1,200개']], '모두 다이아 2,500개. 이미 오른 층은 바로 받아요'],
  ['mates', '친구 기금', '새 친구를 빼앗을 때마다 돌려받아요', '5,500원', 3, '~우리만의 것', [[1, '친구 다섯이면 250개'], [1, '친구 여덟이면 400개'], [1, '친구 열둘이면 700개'], [1, '열일곱을 다 모으면 1,150개']], '모두 다이아 2,500개. 이미 모은 친구는 바로 받아요'],
  ['p_box', '든든한 시작', '다이아 3,500개와 장비 상자 스무 개', '11,000원', -1, '', [[1, '다이아 3,500개'], ['p_box', '장비 상자 스무 개']], '한 번만 살 수 있어요'],
  ['p_brk', '첫 보스 꾸러미', '다이아 500개와 기술 책 20권', '3,300원', -1, '', [[1, '다이아 500개'], ['r9', '기술 책 20권']], '보스를 처음 잡은 날에만 열려요'],
  ['mates', '친구 열 꾸러미', '다이아 700개와 훈련서 30장', '4,400원', 1, '~모은 날에만', [[1, '다이아 700개'], ['p_cert', '훈련서 30장']], '친구 열을 모은 날에만 열려요'],
  ['p_key', '돌아온 기사 꾸러미', '다이아 600개와 던전 열쇠 다섯', '2,200원', 1, '~돌아온 날에만', [[1, '다이아 600개'], ['p_key', '던전 열쇠 다섯 개']], '사흘 넘게 쉬다 돌아온 날에만 열려요'],
  /* 41판: 큰 꾸러미(쪽 6, skin.js scBig). 다이아만 부풀리지 않고 원하는 부위를 확률 없이 고른다. 견줄 값: 전설은 뽑기 60번(다이아 1,800개), 신화는 300번(9,000개) 안에 나오지만 부위를 못 고른다 */
  ['p_card', '월간 큰 패스', '날마다 다이아와 장비 상자', '12,000원', 2, '~30일 동안', [[1, '사자마자 다이아 1,000개'], [1, '30일 동안 날마다 100개'], ['p_box', '30일 동안 날마다 장비 상자 하나']], '모두 다이아 4,000개와 장비 상자 서른 개. 월간 패스와 함께 쓸 수 있어요'],
  ['gx7', '지역 돌파 특급', '신화 장비 셋을 골라요', '79,000원', 1, '깬 날에만', [['gx6', '고른 부위의 신화 장비 셋'], [1, '다이아 4,000개'], ['p_box', '장비 상자 스무 개']], '한 지역을 모두 깬 날에만 열려요'],
  ['gx5', '고르는 전설 상자', '원하는 부위의 전설 장비를 바로', '22,000원', 6, '확률 없이', [['gx5', '고른 부위의 전설 장비 하나'], [1, '다이아 1,500개']], '한 번만 살 수 있어요'],
  ['gx6', '고르는 신화 상자', '원하는 부위의 신화 장비를 바로', '33,000원', 6, '확률 없이', [['gx6', '고른 부위의 신화 장비 하나'], [1, '다이아 1,500개']], '한 번만 살 수 있어요'],
  ['gx7', '용사의 큰 상자', '원하는 부위 둘을 한꺼번에', '55,000원', 6, '가장 큰 상자', [['gx6', '고른 두 부위의 신화 장비'], [1, '다이아 2,500개'], ['r9', '기술 책 60권']], '한 번만 살 수 있어요'],
  /* 44판: 지배자 둘(쪽 7, lord.js) */
  ['lord0', '군단 지배자', '신화 셋과 검은 용의 군단', '119,000원', 7, '', [['gx6', '고른 부위의 신화 장비 셋'], [1, '다이아 6,000개'], ['lw0', '흑룡 지배자 모습과 용 날개'], ['lc0', '친구들이 검은 용의 군단으로'], ['lt0', '성에 흑룡 왕좌, 한꺼번에 때 거대한 용']], '한 번만 살 수 있어요. 특급을 샀으면 그 값을 빼요'],
  ['lord1', '천상의 군주', '흑룡의 것에 천상의 것을 더해요', '149,000원', 7, '', [['gx6', '고른 부위의 신화 장비 셋'], [1, '다이아 모두 8,000개'], ['lw1', '천상의 군주와 흑룡 지배자 모습 둘'], ['lc1', '빛의 군단과 검은 용의 군단 둘'], ['lt1', '왕좌 둘, 한꺼번에 때 거대한 그리핀']], '한 번만 살 수 있어요. 지배자를 샀으면 그 값을 빼요']
], PKT = ['한 번만', '때맞춰', '기간 패스', '성장 패스'], PKX = [['moon', '칼빛 셋 꾸러미', '파랑, 빨강, 노랑 칼빛을 한꺼번에', '3,300원', 2, '', [['moon', '칼빛 셋을 모두 가져요']], '낱개는 다이아 1,000개씩이에요'], ['cape', '망토 넷 꾸러미', '하늘, 풀빛, 분홍, 보라 망토를 한꺼번에', '3,300원', 2, '', [['c0', '망토 넷을 모두 가져요']], '낱개는 다이아 500개부터예요']];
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

function scShop(T) {
  scene(.5); const y0 = head('상점', T), N = H - 196; if (UI.sh === undefined) UI.sh = S.gf !== TD() ? 0 : dsD().b[0] ? 0 : 4; const tab = UI.sh; capeScan();
  SHT.forEach(([k, n], i) => { const X = 16 + i * 139; bt('sh' + k, tab === k ? 'blue' : 'tab', X, y0 - 22, 136, 104, n, () => { snd('tap', .3); UI.sh = k; UI.t = 0; }, { z: 31 }); if (k === 4 && !dsD().b[0] || k === 3 && S.cpN > 0 || !k && S.gf !== TD() || k === 5 && gpDot() || k === 1 && rdDot()) dot(X + 118, y0, 't'); });
  const Y0 = y0 + 92; if (!tab) return scPull(Y0, N); if (tab === 4) return scToday(Y0, N); if (tab === 1) return scPack(Y0, N, 0); if (tab === 5) return scPack(Y0, N, 2); if (tab === 2) return scDia(Y0, N); { const m = UI.lk || 0; ['기사 모습', '망토와 칼빛'].forEach((n, i) => bt('lk' + i, m === i ? 'red' : 'gray', 20 + i * 416, Y0 - 4, 408, 80, n, () => { snd('tap', .3); UI.lk = i; UI.t = 0; }, { z: 34 })); if (!m) return scSkin(Y0 + 88, N); } SNV = -1; try { scLook(Y0 + 88, N); } finally { SNV = null; }
}
function scToday(Y0, N) {
  const q = dsD(), A = Math.min(1240, N - Y0 - 114), g0 = A * .165, gh = A * .31, t = dsLeft(), left = DSM - q.r;
  sl('row', 20, Y0, 824, 98); ic('gift', 78, Y0 + 48, 74); tb('오늘의 상품', 128, Y0 + 32, 40, '#fff8e6', 'left'); tl((t / 3600 | 0) + '시간 ' + (t % 3600 / 60 | 0) + '분 뒤에 바뀌어요', 128, Y0 + 70, 26, SKY, 'left', 350);
  bt('dsr', left ? 'blue' : 'gray', W - 416, Y0 + 9, 384, 80, '', dsRef, { z: 30 }); ic('p_ref', W - 380, Y0 + 47, 46); tb('바꾸기', W - 350, Y0 + 48, 30, '#fff', 'left'); dia(W - 240, Y0 + 46, 16); tb(DSR, W - 221, Y0 + 48, 30, left && S.dia >= DSR ? '#fff' : '#ffd0c4', 'left'); tl(left ? left + '번 남음' : '내일 또', W - 48, Y0 + 49, 23, '#e6f0ff', 'right');
  q.it.forEach(([k, n, c, off, cu], i) => {
    const lg = !i || i === 5, got = q.b[i], w = lg ? 824 : 406, h = (i ? i === 5 ? A - g0 - gh * 2 : gh : g0) - 12, X = lg ? 20 : 20 + (i - 1) % 2 * 418, Y = Y0 + 108 + (i ? i === 5 ? g0 + gh * 2 : g0 + (i - 1 >> 1) * gh : 0), cx = X + w / 2, cy = Y + h / 2, bh = lg ? Math.min(100, h * .56) : Math.min(92, h * .27), z = lg ? h * .74 : h * .42, D = DSL[k] || [1, '다이아'], ix = lg ? -w * .36 : 0, iy = lg ? i ? 4 : 12 : -h * .22, bx = lg ? X + w - 340 : cx - 150, by = lg ? cy - bh / 2 : Y + h - bh - 12, f = () => dsBuy(i), am = fmt(n) + (k === 'box' ? '개' : k[0] === 'b' ? '권' : '');
    at(cx, cy, (PR === 'ds' + i ? .96 : 1) * pp(i * .04), () => { x.globalAlpha = got ? .45 : 1; sl('win', -w / 2, -h / 2, w, h); cIc(D[0], ix, iy + (got ? 0 : Math.sin(UI.t * 2 + i) * 4), z); if (lg) { tb(D[1], -w * .235, -h * .1, Math.min(44, h * .27), '#fff', 'left', 240); tb(am, -w * .235, h * .2, Math.min(38, h * .23), YE, 'left', 240); } else { tb(am, z * .5, iy + z * .36, Math.min(40, h * .14), YE, 'center', 150); tb(D[1], 0, h * .115, Math.min(36, h * .125), '#fff', 'center', w - 60); } if (off && !got) ribbon('~' + off + '% 싸요', -w / 2 + 4, -h / 2 + 12); if (cu === 2 && !got) ribbon('날마다 공짜', -w / 2 + 4, -h / 2 + 4); x.globalAlpha = 1; if (got) ic('p_ok', ix, iy, z * .8); });
    hit('ds' + i, X, Y, w, h, f); bt('ds' + i, got ? 'gray' : cu === 2 ? 'red' : 'yel', bx, by, 300, bh, got ? cu === 2 ? '받았어요' : '샀어요' : cu === 2 ? '받기' : '', f, { z: bh * .42, pulse: cu === 2 && !got });
    if (!got && cu < 2) { const ok = cu ? S.gold >= c : S.dia >= c, y = by + bh * .48, bc = bx + 150; x.font = bh * .42 + 'px B,G'; const tw = x.measureText(fmt(c)).width, x0 = bc - (tw + bh * .62 + 8) / 2; cu ? ic('gold', x0 + bh * .31, y, bh * .62) : dia(x0 + bh * .31, y - 2, bh * .24); tb(fmt(c), x0 + bh * .62 + 8, y, bh * .42, ok ? '#fff' : '#ffd0c4', 'left'); }
  });
}
/* 꾸러미 한 칸: 넓은 칸은 그림이 왼쪽, 좁은 칸은 그림이 위 */
function pkCell(p, k, X, Y, w, h, wide, f, lab, slim) {
  const cx = X + w / 2, cy = Y + h / 2;
  at(cx, cy, (PR === 's' + k ? .96 : 1) * pp(k * .05), () => { sl('win', -w / 2, -h / 2, w, h); const low = h < 262 || slim, ix = wide ? h < 240 ? -w * .36 : -w * .28 : 0, iy = wide ? 0 : -h * .2, z = wide ? h * .74 : h * (low ? .46 : .44); cellGlow(w, h, ix, iy, z * .95, '#ffc65a'); pkIc(p[0], ix, iy + Math.sin(UI.t * 2 + k) * 5, z); if (wide && h < 240) { tb(p[1], -w * .235, -h * .13, Math.min(44, h * .24), '#fff8e6', 'left', 270); tl(p[2], -w * .235, h * .16, 29, '#dbe8ff', 'left', 280); } else if (wide) { tb(p[1], 0, -h * .24, 54, '#fff8e6', 'left', 370); tl(p[2], 0, -h * .03, 31, '#dbe8ff', 'left', 380); } else if (low) tb(p[1], 0, h * .115, Math.min(38, h * .15), '#fff', 'center', w - 50); else { tb(p[1], 0, h * .09, Math.min(38, h * .135), '#fff', 'center', w - 50); tl(p[2], 0, h * .19, Math.min(28, h * .1), '#d3e6ff', 'center', w - 26); } ribbon(p[5], -w / 2 + 4, -h / 2 + 12); });
  hit('s' + k, X, Y, w, h, f); if (wide && h < 240) bt('s' + k, 'yel', X + w - 300, cy - Math.min(100, h * .5) / 2, 280, Math.min(100, h * .5), lab, f, { z: 40 }); else if (wide) bt('s' + k, 'yel', cx - 10, cy + h * .1, 370, Math.min(110, h * .34), lab, f, { z: 42 }); else { const bh = Math.min(100, h * .24), bw = Math.min(280, w - 28); bt('s' + k, 'yel', cx - bw / 2, Y + h - bh - 12, bw, bh, lab, f, { z: Math.min(36, bh * .42) }); }
}
function scPack(Y0, N, base) {
  if (!base) { const g = UI.pg === undefined ? 2 : UI.pg; [2, 3, 4, 0, 1].forEach((k, i) => { bt('pg' + k, g === k ? 'red' : 'gray', 20 + i * 166, Y0 - 4, 160, 84, ['한 번만', '때맞춰', '보물길', '큰 꾸러미', '지배자'][k], () => { snd('tap', .3); UI.pg = k; UI.t = 0; }, { z: 30 }); if (k === 2 && rdDot()) dot(20 + i * 166 + 146, Y0 + 8); }); if (g === 4) return scLord(Y0 + 92, N); if (g === 2) return scRoad(Y0 + 92, N); if (g === 3) return scBig(Y0 + 92, N); }
  const ky = base ? 'pp' : 'pg', pg = UI[ky] || 0, L = PKG.map((p, i) => [p, i]).filter(([p]) => p[4] === base + pg), Y1 = Y0 + 90, fund = base + pg === 3, FH = fund ? 356 : 0, big = !fund && (L.length % 2 === 1 || L.length === 6), two = L.length === 6 && !fund, B_ = N - Y1 - FH - (base ? 14 : 112), top = big ? Math.min(330, B_ * (two ? .25 : .32)) : 0, bot = two ? Math.min(240, B_ * .19) : 0, gh = Math.min(430, (B_ - top - bot) / Math.max(1, Math.ceil((L.length - (big ? 1 : 0) - (two ? 1 : 0)) / 2)));   /* 짝수 개면 큰 칸 없이 두 줄로 채워 빈 칸이 안 남게 */
  if (base) [0, 1].forEach(i => { bt('pg' + i, pg === i ? 'red' : 'gray', 20 + i * 416, Y0 - 4, 408, 84, PKT[base + i], () => { snd('tap', .3); UI[ky] = i; UI.t = 0; }, { z: 34 }); if (base && i && gpDot()) dot(20 + i * 416 + 388, Y0 + 8); });
  if (fund) return scGrow(Y1, N);
  const fh = Math.min(400, N - Y1 - FH - 112);
  L.forEach(([p, id], k) => { const last = two && k === 5, wide = !k && big || last, q = big ? k - 1 : k, f = () => { snd('tap', .3); UI.pk = id; open('pk'); }; if (fund) pkCell(p, k, 20 + k * 278, Y1, 268, fh - 12, false, f, p[3], 1); else pkCell(p, k, wide ? 20 : 20 + q % 2 * 418, last ? Y1 + top + gh * 2 : wide ? Y1 : Y1 + top + (q >> 1) * gh, wide ? 824 : 406, (last ? bot : wide ? top : gh) - 12, wide, f, p[3]); });
  if (fund) fundRow(Y1 + fh + 4, FH - 12);
  if (fund) { const n = [3, 12, 13].reduce((s, id) => s + Math.max(0, fndCan(id)), 0); tb('안 사도 공짜 줄은 받아요', 28, N - 52, 32, YE, 'left', 460); bt('fda', n ? 'yel' : 'gray', W - 336, N - 100, 316, 92, n ? '모두 받기 ' + FNF * n : '모두 받기', fndAll, { z: 32, pulse: n > 0 }); }
  else if (!base) { if (pg) tb('때가 되면 하루 동안 열려요', W / 2 - 150, N - 52, 32, SKY, 'center', 480); bt('odds', 'gray_', W - 316, N - 100, 300, 92, '장비 확률 보기', () => { snd('tap', .3); UI.odds = 1; }, { z: 30 }); }
}
/* ── 기금의 공짜 줄 ── 안 사도 단계마다 조금은 받는다. 사면 옆의 큰 칸이 같이 열린다(다른 게임의 패스가 무료 줄과 유료 줄 둘로 된 것과 같다).
   [기금 번호]: [단계들, 지금 값 세는 법, 이름] */
const FND = { 3: [[10, 30, 50, 80, 120], () => S.best - 1, '판'], 12: [[10, 20, 30, 40], () => S.tw || 0, '탑'], 13: [[5, 8, 12, 17], () => MN.filter(id => S.dex[id]).length, '친구'] }, FNF = 40;
const fndN = id => { const [L, f] = FND[id], v = f(); return L.filter(q => v >= q).length; }, fndGot = id => (S.fd || {})[id] || 0, fndCan = id => fndN(id) - fndGot(id), fndDot = () => [3, 12, 13].some(id => fndCan(id) > 0);
function fndTake(id) { const n = fndCan(id); if (n <= 0) return snd('no', .3), toast('다음 단계에 닿으면 받아요'); S.fd = S.fd || {}; S.fd[id] = fndGot(id) + n; S.dia += FNF * n; snd('coin', .6); UI.flash = .4; toast('공짜 줄에서 다이아 ' + FNF * n + '개를 받았어요'); save(); }
function fndAll() { const n = [3, 12, 13].reduce((s, id) => s + Math.max(0, fndCan(id)), 0); if (!n) return snd('no', .3), toast('다음 단계에 닿으면 받아요'); S.fd = S.fd || {}; [3, 12, 13].forEach(id => S.fd[id] = fndN(id)); S.dia += FNF * n; snd('coin', .6); UI.flash = .4; toast('공짜 줄에서 다이아 ' + FNF * n + '개를 모두 받았어요'); save(); }
function fundRow(Y, h) {
  const rh = h / 3;
  [3, 12, 13].forEach((id, k) => { const [L, f, nm] = FND[id], y = Y + k * rh, n = fndN(id), g = fndGot(id), can = n - g, nx = L[n], v = f();
    sl('row', 20, y, 824, rh - 8); pkIc(PKG[id][0], 76, y + rh / 2 - 4, rh * .66); tb(PKG[id][1] + ' 공짜 줄', 132, y + rh * .3, 32, '#fff', 'left', 330); tl(nx ? nm + ' ' + v + ' / ' + nx + '   ' + g + ' / ' + L.length + '단계 받음' : '끝까지 받았어요', 132, y + rh * .66, 26, SKY, 'left', 400);
    bt('fd' + k, can > 0 ? 'yel' : 'gray', 560, y + 8, 272, rh - 24, '', () => fndTake(id), { z: 30, pulse: can > 0 }); if (can > 0) { dia(604, y + rh / 2 - 5, 17); tb(FNF * can + ' 받기', 632, y + rh / 2 - 3, 32, '#fff', 'left', 190); } else tb(nx ? '다음 단계에' : '다 받음', 696, y + rh / 2 - 3, 30, '#e6ecff', 'center', 240); });
}
function scDia(Y0, N) {
  const gh = Math.min(430, (N - Y0 - 112) / 3);
  DMD.forEach(([n, b, more], k) => {
    const w = 406, h = gh - 12, X = 20 + k % 2 * 418, Y = Y0 + (k / 2 | 0) * gh, cx = X + w / 2, cy = Y + h / 2, bh = Math.min(100, h * .25), f = () => shopPay(2, k);
    at(cx, cy, (PR === 's' + k ? .96 : 1) * pp(k * .05), () => { sl('win', -w / 2, -h / 2, w, h); const iy = -h * .2, z = h * .44, bob = Math.sin(UI.t * 2 + k) * 5; cellGlow(w, h, 0, iy, z * .95, '#5fc8ff'); DMP[k].forEach(([a, b_, v]) => dia(a * z * .42, iy + b_ * z * .4 + bob, z * .24 * v)); tb('다이아 ' + fmt(n), 0, h * .09, Math.min(38, h * .135), '#fff', 'center', w - 50); if (k < DM2) tl('처음 살 때는 ' + fmt(n * 2) + '개', 0, h * .19, 29, YE, 'center', w - 40); ribbon(k < DM2 ? '처음 두 배' : '~' + more, -w / 2 + 4, -h / 2 + 12); });
    hit('s' + k, X, Y, w, h, f); bt('s' + k, 'yel', cx - 140, Y + h - bh - 12, 280, bh, b, f, { z: Math.min(36, bh * .42) });
  });

}
/* 지금까지 쓴 돈에 따라 받는 것(다른 게임의 누적 결제 보상). 진짜 결제가 꺼져 있어 지금은 0원에서 안 움직인다 */
const DM2 = 2;   // 처음 살 때 두 배는 아래 두 단(1,500원과 5,900원)만. 위 단까지 두 배면 110,000원에 32,000개가 되어 뽑기 천장이 무너진다(챗GPT 12-24)
function scLook(Y0, N) {
  if (UI.cv === undefined) { UI.cv = S.cape; UI.pv = S.look; UI.cz = 'c'; } if (S.cpN) { UI.cv = S.cpN; UI.cz = 'c'; S.cpN = 0; save(); } capeLoad();
  const by = N - 128, A = by - Y0, ch = Math.max(138, Math.min(196, (A - 250) / 4.6)), lh = ch * .92, ly = by - 10 - lh, cy0 = ly - 44 - ch * 2 - 8, kh = Math.min(600, cy0 - 100 - Y0), cz = UI.cz, w = 200;
  /* 미리 보기 */
  if (kh > 150) { const fy = cy0 - 44, p = UI.t * .9 % 1, z = Math.min(kh * 1.05, 430), lk = UI.pv || (S.job && jobT() ? [0, 1, 3, 2][S.job] : 0); rays(W / 2, fy - kh / 2, UI.cv ? CPD[UI.cv][1] : '#5f9bff', .09); bigK(W / 2 - 30, fy, kh, UI.cv); x.save(); x.translate(Math.min(W / 2 + kh * .34, W - z / 2 - 70) + p * 50, fy - kh * .45); x.globalAlpha = Math.sin(p * Math.PI); x.rotate(.3); x.scale(-1, 1); x.drawImage(IM.x_moon, lk * 256, 0, 256, 256, -z / 2, -z / 2, z, z); x.restore(); x.globalAlpha = 1; } { tb(lookTx(), W / 2, Y0 + 14, 34, YE, 'center', 820); const n = lookN(), q = CLS.find(k => n < k); tl('하나를 얻을 때마다 +' + LKE + '%' + (q ? ', ' + q + '개를 모으면 +1% 더' : ', 열두 개를 다 모았어요'), W / 2, Y0 + 54, 28, '#dbe8ff', 'center', 820); }
  /* 망토 여덟 */
  tb('망토', 28, cy0 - 20, 34, YE, 'left'); tl(CPD.filter((c, i) => S.cps[i]).length + ' / 8', 110, cy0 - 19, 27, '#dbe8ff', 'left'); 
  CPD.slice(0, 8).forEach((c, i) => {
    const X = 20 + i % 4 * 208, Y = cy0 + (i >> 2) * (ch + 8), on = cz === 'c' && UI.cv === i, has = S.cps[i], tw = w - 24, th = tw * .75;
    at(X + w / 2, Y + ch / 2, PR === 'cp' + i ? .94 : 1, () => { sl(on ? 'slot' : 'slot_', -w / 2, -ch / 2, w, ch); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow(c[1] || '#5f9bff'), -ch * .62, -ch * .7, ch * 1.24, ch * 1.24); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(capeTh(i), -tw / 2, -ch / 2 + 8 + Math.max(0, (ch - 52 - th) / 2), tw, th); if (on) { x.strokeStyle = YE; x.lineWidth = 7; RR(-w / 2 + 6, -ch / 2 + 6, w - 12, ch - 12, 14); x.stroke(); } const ty = ch / 2 - 24; if (has) tb(S.cape === i ? '입는 중' : c[0], 0, ty, 28, S.cape === i ? GRN : '#fff', 'center', w - 30); else if (Array.isArray(c[2])) { ic('lock', -w / 2 + 34, ty - 2, 34); tb(c[2][0], 14, ty, 26, '#ffd9c8', 'center', w - 76); } else { dia(-38, ty - 1, 13); tb(fmt(c[2]), -16, ty, 28, '#bff2ff', 'left'); } });
    hit('cp' + i, X, Y, w, ch, () => { UI.cv = i; UI.cz = 'c'; snd('swing', .4, 1 + i * .04); });
  });
  /* 칼빛 넷 */
  tb('칼빛', 28, ly - 20, 34, YE, 'left');
  LOOK.forEach((n, i) => {
    const w = 160, X = 20 + i * 166, on = cz === 'l' && UI.pv === i, has = S.lks[i], s = lh * .56;
    at(X + w / 2, ly + lh / 2, PR === 'l' + i ? .94 : 1, () => { sl(on ? 'slot' : 'slot_', -w / 2, -lh / 2, w, lh); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(glow(LC[i]), -lh * .6, -lh * .66, lh * 1.2, lh * 1.2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.save(); x.translate(4, -14); x.rotate(-.5); x.scale(-1, 1); if (i === 4) { x.scale(-1, 1); ldPic(2, 0, 0, s * 1.06); } else x.drawImage(IM.x_moon, i * 256, 0, 256, 256, -s * .6, -s * .6, s * 1.2, s * 1.2); x.restore(); if (on) { x.strokeStyle = YE; x.lineWidth = 7; RR(-w / 2 + 6, -lh / 2 + 6, w - 12, lh - 12, 14); x.stroke(); } const ty = lh / 2 - 24; if (has) tb(S.look === i ? '쓰는 중' : n, 0, ty, 28, S.look === i ? GRN : LC[i], 'center', w - 24); else if (i === 4) { ic('lock', -w / 2 + 28, ty - 2, 30); tb('이벤트', 14, ty, 27, '#ffd9c8', 'center', w - 64); } else { dia(-44, ty - 1, 13); tb(fmt(LKP), -22, ty, 28, '#bff2ff', 'left'); } });
    hit('l' + i, X, ly, w, lh, () => { UI.pv = i; UI.cz = 'l'; snd('swing', .5, 1 + i * .08); });
  });
  /* 아래 단추: 고른 것을 입거나 사기, 옆은 한꺼번에 사는 꾸러미 */
  { const i = cz === 'l' ? UI.pv : UI.cv, c = CPD[UI.cv], has = cz === 'l' ? S.lks[i] : S.cps[i], use = cz === 'l' ? S.look === i : S.cape === i, v = cz === 'l' ? LKP : c[2], lock = !has && (cz === 'l' ? i === 4 : Array.isArray(v)), nm = cz === 'l' ? LOOK[i] + ' 칼빛' : c[0] + ' 망토';
    bt('cgo', use || lock ? 'gray' : has ? 'blue' : 'red', 20, by, 520, 120, use ? nm + (cz === 'l' ? '을 쓰고 있어요' : '를 입고 있어요') : lock ? cz === 'l' ? '이벤트 패스 끝에서 받아요' : v[1] : has ? nm + (cz === 'l' ? ' 쓰기' : ' 입기') : '', () => cz === 'l' ? lookGet(i) : capeGet(i), { z: 36, pulse: !use && !lock && has });
    if (!use && !lock && !has) { tb(nm + ' 사기', 56, by + 58, 36, '#fff', 'left', 270); dia(350, by + 56, 20); tb(fmt(v), 378, by + 58, 38, S.dia >= v ? '#fff' : '#ffd0c4', 'left', 140); }
    bt('s9', 'yel', 552, by, 292, 120, '', () => { snd('tap', .3); UI.pk = cz === 'l' ? 100 : 101; open('pk'); }, { z: 30 }); tb(cz === 'l' ? '칼빛 셋' : '망토 넷', 698, by + 38, 30, '#fff', 'center', 250); tb('3,300원', 698, by + 80, 34, '#fff', 'center', 250); }
}
/* 꾸러미에 든 것을 보여 주는 창. 값 단추는 여기에만 있다 */
function shopSheets() {
  if (UI.s !== 'pk') return; const p = PKG[UI.pk] || PKX[UI.pk - 100], L = p[6], rh = L.length > 4 ? 80 : 96;
  const lo = p[4] === 7, my = p[1] === '지역 돌파 특급' || lo && !ldPaid(), gx = p[4] === 6 || my ? 330 : 0, gn = my ? 3 : p[1] === '용사의 큰 상자' ? 2 : 1; sheet(p[1], 560 + gx + L.length * rh, (X, Y, w) => {
    const iy = Y + 78; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .8; x.drawImage(glow('#ffc65a'), W / 2 - 170, iy - 170, 340, 340); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; pkIc(p[0], W / 2, iy + Math.sin(UI.t * 2) * 5, 190); tl(p[2], W / 2, Y + 196, 30, '#dbe8ff', 'center', w - 80);
    L.forEach(([i, t], k) => { const y = Y + 232 + k * rh, q = typeof i === 'string' && i.length > 3 && i !== 'gold' && i !== 'gift'; sl('row', X + 30, y, w - 60, rh - 8); pkIc(i, X + (q ? 112 : 92), y + rh / 2 - 4, i === 'cape' ? 76 : rh * .66); tb(t, X + (q ? 196 : 150), y + rh / 2 - 3, 32, '#fff', 'left', w - (q ? 280 : 230)); });
    if (gx) bigPick(X, Y + 240 + L.length * rh, w, p[0] === 'gx5' ? 'gx5' : 'gx6', gn); tl(p[7], W / 2, Y + 252 + gx + L.length * rh, 27, SKY, 'center', w - 80);
  }, [[lo ? won(ldPrice(+p[0][4])) : p[3], 'yel', () => shopPay(1, UI.pk), 1], ['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]);
}
