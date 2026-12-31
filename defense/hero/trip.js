'use strict';
/* ── 44판: 밤사이 원정대 (12-26 23:42 대표님 「다시 돌아왔을 때가 뭐가 변화가 있고 볼거리가 뭔지」) ──
   잰 것: 43판은 30분, 8시간, 사흘 뒤에 돌아와도 「쉬는 동안 모았어요」 창 하나로 똑같았고, 다른 앱에 갔다 오면(페이지가 안 꺼진 채) 쉬는 금화조차 안 줬다.
   챗GPT와 정한 것: 한 화면에서 끝낸다, 5분은 한 줄로 받고 1시간부터 장면, 원정지는 한 번 고르면 그대로, 붙잡아 온 몬스터는 하루 두 번 별 점수 4점까지, 금빛은 같은 천장을 나눠 씀,
   오래 쉰 사람이 더 유리하지 않게(금화는 8시간까지 그대로, 하루 넘게 쉬면 반기는 식구만 는다). 우리만의 것: 빼앗아서 내 편이 된 그 친구들이 다녀온다. 돌아온 손님의 첫 손짓이 「빼앗기」다 */
const TPI = [['옛 기사단의 방패', '이 성을 지키던 기사들의 방패예요'], ['금빛 성문 종', '울리면 멀리 간 친구도 돌아온대요'], ['기사단 깃발', '비바람에도 색이 바래지 않았어요'], ['금 간 투구', '누군가를 끝까지 지킨 자국이에요'],
  ['얼음 장미', '손에 쥐어도 녹지 않아요'], ['목도리 두른 눈사람', '늑대들이 만들었나 봐요'], ['얼어붙은 시계', '눈보라가 멈춘 때를 가리켜요'], ['늑대 이빨 목걸이', '대장 늑대가 두르던 거래요'],
  ['용암 등불', '불을 붙이지 않아도 따뜻해요'], ['불꽃 알', '가끔 안에서 톡톡 두드려요'], ['대장장이 망치', '별도 두드려 펴던 망치래요'], ['붉은 용 가면', '쓰면 목소리가 커져요'],
  ['푸른 별 수정', '밤이면 저 혼자 빛나요'], ['버섯 등불', '동굴 친구들이 길을 찾을 때 써요'], ['별자리 지도', '아직 아무도 못 가 본 곳이 있어요'], ['수정 피리', '불면 박쥐들이 춤을 춰요'],
  ['구름 항아리', '뚜껑을 열면 비 냄새가 나요'], ['금빛 바람개비', '바람이 없어도 돌아요'], ['날개 달린 열쇠', '하늘성 어딘가의 문을 연대요'], ['흰 그리핀 깃털', '떨어뜨리면 위로 올라가요']];
/* 다녀온 친구가 들려주는 말: 그 몬스터의 성격대로 */
const TPT = { slime: ['통통 튀다 보니 멀리까지 갔어요', '길이 미끄러워서 신났어요'], gobl: ['값나가는 건 제가 다 찾았죠!', '몰래 숨어서 보고 왔어요'], skel: ['밤길은 제가 전문이에요', '뼈가 시릴 만큼 추웠어요'], bow: ['높은 데서 망을 봤어요', '한 발도 안 빗나갔어요'], bat: ['깜깜해도 다 들려요', '거꾸로 매달려 쉬었어요'], dino: ['불 좀 뿜고 왔어요!', '다들 저를 보고 도망쳤어요'], knight: ['주인님께 보고드립니다', '길목은 모두 살폈습니다'], golem: ['조금 밟았어요. 미안해요', '무거운 짐은 제가 들었어요'], reap: ['아무도 안 데려왔어요. 이번엔', '낫으로 풀도 베었어요'], spider: ['거미줄에 이것저것 걸렸어요', '여덟 발이면 금방이에요'], drag: ['하늘에서 다 내려다봤어요', '수정이 많은 곳을 알아요'], grif: ['바람이 좋은 날이었어요', '구름 위는 조용했어요'], garg: ['돌인 척했더니 안 들켰어요', '성벽이 그리웠어요'], wolf: ['냄새를 따라갔어요!', '달리기는 제가 일등이에요'], scorp: ['꼬리로 콕 집어 왔어요', '모래가 따끈했어요'], shroom: ['비가 와서 키가 컸어요', '번개가 번쩍해서 놀랐어요'], storm: ['심술 안 부렸어요. 진짜로', '비 좀 뿌리고 왔어요'] };
let TPIM = null, TPTH = null, HIDT = 0, TRQ = null;   /* HIDT: 화면이 가려진 때. 가려진 동안의 저장이 「마지막으로 본 때」를 밀어내지 않게 한다 */
const tpImg = () => { if (!TPIM) { TPIM = new Image(); TPIM.src = 'art/keep.webp' + AQ('keep.webp'); } return TPIM.complete && TPIM.naturalWidth ? TPIM : null; }, thImg = () => { if (!TPTH) { TPTH = new Image(); TPTH.src = 'art/throne.webp' + AQ('throne.webp'); } return TPTH.complete && TPTH.naturalWidth ? TPTH : null; };
const tpS = () => { const s = S.tp || (S.tp = { g: {}, n: 0, d: '', k: 0, to: 1, c: [], w: -1 }); if (s.d !== TD()) { s.d = TD(); s.n = 0; } return s; };
const tpLand = () => Math.min(4, Math.floor((S.best - 1) / 10)), tpHas = i => (tpS().g[i] || 0) > 0, tpN = () => TPI.filter((_, i) => tpHas(i)).length, tpSet = l => [0, 1, 2, 3].every(i => tpHas(l * 4 + i)), tpSets = () => S.tp ? [0, 1, 2, 3, 4].filter(tpSet).length : 0;
/* 물건 그림 한 개. dim: 아직 못 찾은 것은 그림자로 */
let TPD = {}; function tpDraw(i, X, Y, s, dim) { const im = tpImg(); if (!im) return; const c = 168, q = dim ? TPD[i] || (TPD[i] = mk(c, c, g => { g.drawImage(im, i % 5 * c, (i / 5 | 0) * c, c, c, 0, 0, c, c); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c1a5c'; g.fillRect(0, 0, c, c); })) : null; q ? x.drawImage(q, X - s / 2, Y - s / 2, s, s) : x.drawImage(im, i % 5 * c, (i / 5 | 0) * c, c, c, X - s / 2, Y - s / 2, s, s); }
const thDraw = (i, X, Y, w, a = 1) => { const im = thImg(); if (!im) return; x.globalAlpha = a; x.drawImage(im, i % 4 * 300, (i >> 2) * 400, 300, 400, X - w / 2, Y - w * 4 / 3, w, w * 4 / 3); x.globalAlpha = 1; };
/* 붙잡아 올 수 있는 몬스터: 지나온 땅에 사는 것만(보스는 뺀다) */
const tpWild = () => { const L = new Set(); for (let l = 0; l <= tpLand(); l++) RG[l].pool.flat().forEach(k => { if (!BSM[k]) L.add(k); }); return [...L]; };
function tpCatch() {
  const L = tpWild(), sh = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]), nx = id => rank(id) > 4 ? 999 : RK[rank(id)] - (S.dex[id] || 0), out = [], add = id => { if (id && !out.includes(id)) out.push(id); };
  add(sh(L.filter(id => !owned(id)))[0]); if (tpS().to === 2) add((S.tm || []).filter(id => L.includes(id) && rank(id) < 5).sort((a, b) => nx(a) - nx(b))[0]); add(L.filter(id => owned(id) && rank(id) < 5).sort((a, b) => nx(a) - nx(b))[0]); sh(L).forEach(id => { if (out.length < 3) add(id); });
  const T = sh(out.slice(0, 3)).map(id => [id, 0]), a = T.find(t => !isAu(t[0])); if (a && Math.random() < auP()) a[1] = 1; return T;
}
/* 다녀온 것을 한 번에 셈하고 바로 저장한다. 고르지 않은 몬스터는 S.tp.c 에 남아 다음에 켜도 그대로 있다(잃지도, 두 번 받지도 않는다) */
function tpCount(m) {
  const s = tpS(), g = Math.round(idleG(Math.min(idleCap(), m)) * (s.to === 0 ? 1.2 : 1)), it = [], P = Array.from({ length: (tpLand() + 1) * 4 }, (_, i) => i); let dust = 0, set = -1; S.gold += g; s.k++;
  for (let n = m >= 60 ? s.to === 1 && m >= 240 ? 2 : 1 : 0; n > 0; n--) { const N = P.filter(i => !tpHas(i)), i = N.length && Math.random() < .8 ? pick(N) : pick(P), fr = !tpHas(i), l = i >> 2; s.g[i] = (s.g[i] || 0) + 1; if (fr) { if (tpSet(l)) { set = l; S.dia += 100; } } else dust += 12 + l * 4; it.push([i, fr]); }
  S.dust += dust; if (m >= 240 && s.n < 2 && !s.c.length) { s.n++; s.c = tpCatch(); } HIDT = 0; save(); return { m, g, it, dust, set };
}
/* 돌아왔을 때 한 곳에서: 처음 켰을 때(ui.js)와 다른 앱에서 돌아왔을 때 */
function tpBack(m) { if (window.NSV) home();
  if (m < 5) { HIDT = 0; if (S.tp && S.tp.c.length && !UI.s) tpOpen({ m: 0, g: 0, it: [], dust: 0, set: -1 }); return; } const F = ownL().length;
  if (m < 60 || S.best < 4 || !F) { const g = Math.round(idleG(m)); S.gold += g; HIDT = 0; save(); plog('r', [Math.round(m), 0, 0]); if (UI.s === 'pause') { UI.s = ''; G.pause = 0; } if (m >= 60) { UI.w = { m: Math.min(idleCap(), m), g }; return open('idle'); } return toast((F ? pick(['다녀왔어요!', '어서 와요!']) : '어서 와요!') + ' 금화 +' + fmt(g)); }
  const w = tpCount(m); plog('r', [Math.round(m), w.it.length, tpS().c.length]); tpOpen(w);
}
function tpOpen(w) { const L = (S.tm || []).filter(owned), M = L.concat(ownL().filter(id => !L.includes(id))).slice(0, 3); G.pause = 1; UI.s = 'trip'; UI.t = 0; UI.tr = { ...w, f: M, big: w.m >= 1440, pk: -1, pt: 0, C: tpS().c.slice(), nw: tpNews(), sn: {} }; tpImg(); thImg(); }
/* 그동안 정말로 달라진 것 하나 */
function tpNews() { const s = tpS(), w = rdW(); let r = ''; if (evwOn() && s.w !== w) r = '이번 주는 ' + EWN[evwId()] + ' 도둑이 나타났대요!'; else if (S.fm) { const p = Math.min(99, Math.floor(C.pw / recU(S.best) * 100)); r = C.pw >= recU(S.best) ? '막혔던 ' + SN_(S.best) + ', 이제 이길 수 있어요!' : '막힌 ' + SN_(S.best) + '까지 전투력 ' + p + '% 모였어요'; } else if (S.gf !== TD()) r = '오늘의 공짜 뽑기가 준비됐어요'; s.w = w; return r; }
function tpEnd() { const s = tpS(); UI.s = ''; UI.tr = null; G.pause = 0; snd('tap', .4); save(); if (S.dxN) mateHud(); }
function tpPick(i) {
  const q = UI.tr, c = q && q.C[i]; if (!c || q.pk >= 0) return; q.pk = i; q.pt = 0; const [id, au] = c, k = dexAdd(id); tpS().c = []; if (au) { S.gd = S.gd || {}; S.gd[id] = 1; S.gdn = 0; S.dia += 100; } else S.gdn = (S.gdn || 0) + DXN(); q.k = k; tmMig(); if (S.tmA) tmAuto(); else if (S.tm.length < 3 && !S.tm.includes(id)) S.tm.push(id); if (HN()) tmSet(); calc(); snd('steal', .5, .9); buzz(50); plog('rp', [id, k]); save();
}
/* 너비가 mw 를 넘지 않는 키 */
const tpFit = (id, h, mw) => { const [fw, , , , bh] = MB[id]; return Math.min(h, mw * bh / (fw * .86)); };
const TPG = ['금화 더', '보물 더', '몬스터'], TPGD = ['쉬는 금화를 1.2배로 모아 와요', '네 시간 넘게 쉬면 보물을 둘 찾아와요', '별이 곧 오를 친구를 꼭 붙잡아 와요'];
const ho = (t, a, l) => cl((t - a) / l), hop = (t, a, l, h) => { const u = ho(t, a, l); return u > 0 && u < 1 ? Math.sin(u * Math.PI) * h : 0; };
function tpScene(T, dt) {
  const q = UI.tr; if (!q) { UI.s = ''; G.pause = 0; return; } HIT = []; const t = UI.t, fy = scene(), s = tpS(), one = (k, v, f) => { if (t >= v && !q.sn[k]) { q.sn[k] = 1; f(); } }, h = Math.min(330, H * .19), kx = W * .235, C_ = q.C.length, tc = q.m ? 2.2 : .4, done = !C_ || q.pk >= 0 && q.pt > 1.9; if (q.pk >= 0) q.pt += dt;
  const Y0 = fy - 30, hours = Math.floor(q.m / 60);
  /* 하루 넘게 쉰 뒤에는 온 식구가 나와 반긴다 */
  /* 78판(대표님 「대기실에 이렇게 되어 있는 건 난 처음 봐」: 뒤줄이 공중에 뜨고 말풍선이 거미를 덮고 오른쪽 친구가 잘렸다). 반기는 식구는 짐 앞의 너른 마당에 같은 간격으로 한 줄, 다 땅을 딛는다 */
  const front = () => { if (!q.big || C_ && t > tc && !done || Y0 + 254 > H - 372) return; const L = ownL().filter(id => !q.f.includes(id) && !BSM[id]).slice(0, 6), n = L.length; L.forEach((id, i) => { const X = W / 2 + (i - (n - 1) / 2) * Math.min(150, (W - 90) / n), Y = Y0 + 254, u = ease(ho(t, .3 + i * .07, .4)), fh = tpFit(id, 118, 132); shadow(X, Y, fh * .34, .26 * u); ghost(id, X, Y - Math.abs(Math.sin(UI.t * 5 + i * 1.3)) * 12 * u, fh, -1, UI.t + i, u, 0); }); };
  bigK(kx, fy + 6, h);
  /* 친구 셋이 짐을 지고 들어온다 */
  const FX_ = [W * .47, W * .68, W * .885], sz = q.m >= 480 ? 2 : q.m >= 240 ? 1 : 0, lw = [128, 158, 196][sz], dr = 1.15; if (q.m) q.f.forEach((id, i) => {
    const u = ease(ho(t, .05 + i * .16, .85)), X = W + 190 + (FX_[i] - W - 190) * u, fh = tpFit(id, HG[id] > 240 ? 200 : 165, 176), Y = Y0 - 34, w = u < 1 ? Math.abs(Math.sin(t * 13 + i)) * 12 : Math.abs(Math.sin(UI.t * 2.6 + i * 1.4)) * 5; shadow(X, Y, fh * .34, .28); if (i === 0 && t < dr) { thDraw(sz, X + 8, Y - w - fh * .52, lw * .7); } ghost(id, X, Y - w, fh, -1, UI.t + i * .7, 1, 0, lgAu()); });
  if (q.m) { one('in', .1, () => snd('up', .3, .9)); one('dr', dr + .24, () => { snd('body', .5, .7); snd('coin', .5); buzz(30); }); const u = ho(t, dr, .24), X = W * .47 + (W * .5 - W * .47) * u, Y = Y0 - 96 * (1 - u) + 116 * u - Math.sin(u * Math.PI) * 90; if (t >= dr) { const p = ho(t, dr + .24, .22), tp_ = q.tz ? (UI.t - q.tz) / .7 : 9, z = 1 + .22 * Math.sin(p * Math.PI) + (tp_ < .35 ? .16 * Math.sin(tp_ / .35 * Math.PI) : 0); shadow(W * .5, Y0 + 114, lw * .36, .3 * u); thDraw(sz, X, Y + 4, lw * .84 * z); if (p > 0 && t < dr + 1.2) for (let i = 0; i < 9; i++) { const a = i * .7 + .3, v = ho(t, dr + .22 + i * .02, .7); if (v > 0 && v < 1) ic('gold', X + Math.cos(a) * 190 * v, Y - 70 - Math.sin(v * Math.PI) * (90 + i % 3 * 46), 44 * (1 - v * .4)); }
    /* 누르면 짐이 들썩이고 금화가 튀며 무엇을 받았는지 알려 준다(전에는 눌러도 아무 일이 없었다) */
    if (tp_ < 1) for (let i = 0; i < 10; i++) { const a = -Math.PI * (.12 + i * .084), v = cl(tp_ * 1.15 - i * .015); if (v > 0 && v < 1) ic('gold', X + Math.cos(a) * 210 * v, Y - 80 + Math.sin(a) * 170 * v + 220 * v * v, 50 * (1 - v * .35)); }
    if (done && t > dr + .6) hit('tpz', X - 105, Y0 - 60, 210, 210, () => { q.tz = UI.t; snd('coin', .6, 1.1); buzz(20); }); } }
  front();
  if (q.tz && UI.t - q.tz < 2) { const e = UI.t - q.tz, p = Math.min(1, e * 8, (2 - e) * 7), L = '벌써 다 받았어요!'; at(W * .5, Y0 - 104, p, () => { talkB(-168, -44, 336, 104, 0); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '34px G'; x.fillText(L, 0, -4); }); }
  /* 위: 얼마나 쉬었는지와 번 것 */
  topBar(T); const ty = T + 150, a0 = ho(t, .15, .25); if (q.m) at(W / 2, ty, pp(.1), () => { sl('plate', -W / 2 + 14, -52, 420, 100); tb(q.big ? '기다렸어요!' : '다녀왔어요!', -W / 2 + 224, -3, 54, '#fff8e6', 'center', 350); sl('pill', W / 2 - 372, -36, 358, 68); tb(q.m >= 1440 ? Math.floor(q.m / 1440) + '일 만이에요' : hours + '시간' + (Math.round(q.m % 60) ? ' ' + Math.round(q.m % 60) + '분' : '') + ' 동안의 원정', W / 2 - 193, -1, 30, '#fff', 'center', 300); });
  if (q.m && t > dr + .2) { const v = q.g * ease(ho(t, dr + .2, .5)), y = ty + 130, sc = 1 + .12 * hop(t, dr + .6, .25, 1); x.font = '66px B,G'; const S_ = '+' + fmt(Math.round(v)), w = x.measureText(S_).width; at(W / 2, y, sc, () => { ic('gold', -w / 2 - 16, 0, 92); tb(S_, 52, 0, 66, YE); }); if (q.m >= 1440) tb('금화는 8시간까지 모여요', W / 2, y + 62, 30, '#fff', 'center', 500); }
  /* 찾아온 보물 */
  const iy = ty + (q.m >= 1440 ? 300 : 268); q.it.forEach(([i, fr], n) => { const N = q.it.length, a = 1.62 + n * .22, u = pp(a), X = W / 2 + (n - (N - 1) / 2) * 340; one('it' + n, a, () => { snd('open', .4, 1.1 + n * .1); buzz(25); }); if (u <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = fr ? .85 : .4; x.drawImage(glow(fr ? '#ffd24a' : '#59d0ff'), X - 170, iy - 170, 340, 340); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; at(X, iy, u, () => tpDraw(i, 0, 0, 170)); tb(TPI[i][0], X, iy + 108, 36, fr ? YE : '#fff', 'center', N > 1 ? 330 : 520); tb(fr ? '처음 찾았어요!' : '빛가루가 됐어요 +' + (12 + (i >> 2) * 4), X, iy + 148, 29, fr ? '#fff' : SKY, 'center', 330); hit('tpi' + n, X - 130, iy - 100, 260, 270, () => { snd('tap', .3); toast(TPI[i][1]); }); });
  if (q.set >= 0 && t > 2.1) { one('set', 2.15, () => { snd('win', .5); buzz(80); }); at(W / 2, iy + 206, pp(2.1), () => { sl('pill', -320, -32, 640, 64); tb(RG[q.set].n + ' 보물 완성! 다이아 100, 방치 금화 +5%', 0, 2, 31, YE, 'center', 600); }); }
  /* 친구가 하는 말: 하나씩 돌아가며 */
  if (q.m && t > 1.5 && (!C_ || t < tc || done)) { const n = Math.floor((t - 1.5) / 3.2), e = (t - 1.5) % 3.2, w = n % q.f.length, id = q.f[w], L = q.nw && n % 3 === 1 ? q.nw : q.big && !n ? '보고 싶었어요!' : TPT[id][(s.k + n) % TPT[id].length], p = Math.min(1, e * 7, (3.2 - e) * 7); x.font = '31px G'; const bw = Math.max(210, x.measureText(L).width + 74), X = FX_[w], C0 = cl(X, bw / 2 + 16, W - bw / 2 - 16), Y = Y0 - 34 - tpFit(id, HG[id] > 240 ? 200 : 165, 176) - 72; if (p > 0 && !(q.it.length && Y - 48 < ty + (q.m >= 1440 ? 300 : 268) + 168 && Math.abs(C0 - W / 2) < bw / 2 + 330)) at(C0, Y, p, () => { talkB(-bw / 2, -44, bw, 104, X - C0); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '31px G'; x.fillText(L, 0, -4); }); }
  /* 붙잡아 온 몬스터 셋: 하나를 직접 빼앗는다 */
  const cy = fy + 258, gone = q.pk >= 0 ? ease(ho(q.pt, 1.5, .45)) : 0; if (C_ && t > tc) {
    one('c', tc, () => { snd('mon', .5); }); x.globalAlpha = 1 - gone; { const u = ease(ho(t, tc, .3)); sl('win', 14, fy + 20 + (1 - u) * 500, W - 28, cy + 178 - fy - 20); } x.globalAlpha = 1; if (q.pk < 0) at(W / 2, fy + 66, pp(tc), () => tb('하나를 골라 힘을 빼앗아요!', 0, 0, 46, YE, 'center', W - 80));
    q.C.forEach(([id, au], i) => {
      const X = W * [.19, .5, .81][i], me = q.pk === i, u = ease(ho(t, tc + .05 + i * .1, .4)), out = q.pk >= 0 && !me ? ease(ho(q.pt, .1, .4)) : 0, fh = Math.min(158, HG[id] * 1.05), X_ = X + (W + 200 - X) * (1 - u) + out * (i > q.pk ? 500 : -500), JX = W * .77, JY = Y0 + 132, /* 82판(12-31 00:36 대표님 「뒤에 보물이 가려지는데」): 고른 몬스터는 짐 앞이 아니라 옆에 */ Y = cy - hop(t, tc + .05 + i * .1, .4, 70), k = me ? ho(q.pt, .35, .3) : 0;
      if (q.pk < 0) { const r = 104 + 6 * Math.sin(UI.t * 5 + i * 2); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7 * u; x.drawImage(glow(au ? '#ffc93a' : '#ffe14a'), X_ - r * 1.5, Y - fh * .5 - r * 1.5, r * 3, r * 3); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } if (!me) shadow(X_, cy, fh * .34, .3); const gx = me ? X_ + (W / 2 - X_) * ease(ho(q.pt, .7, .3)) : X_, GX = gx + (JX - gx) * gone, GY_ = Y + (me ? (JY - Y) * gone : 0); if (me) mineRing(GX, GY_, fh, au, k);
      ghost(id, GX + (me && q.pt < .35 ? Math.sin(q.pt * 90) * 6 : 0), GY_ - (me ? hop(q.pt, .35, .4, 60) + hop(q.pt, 1.5, .45, 130) : 0), fh * (me ? 1 + .15 * k * (1 - gone) : 1), -1, UI.t + i, 1 - out, me && q.pt > .5 ? 1 : 0, au || isAu(id) ? 1 : 0);
      if (!me && q.pk < 0 && u >= 1) { thDraw(3, X_ + 62, cy + 20, 62); tb((au ? '금빛 ' : '') + MNAME[id], X_, cy + 66, 35, au ? YE : '#fff', 'center', 260); const r = rank(id); tl(!owned(id) ? '새 친구!' : r > 4 ? '별 다섯' : '별 ' + (r + 1) + '까지 ' + Math.max(1, Math.ceil((RK[r] - S.dex[id]) / 2)) + '번', X_, cy + 104, 29, !owned(id) ? YE : '#d3e6ff', 'center', 250); hit('tpc' + i, X - 134, cy - 190, 268, 320, () => tpPick(i)); }
      if (me) { for (let n = 0; n < 16; n++) { const v = ho(q.pt, .05 + n * .03, .5); if (v <= 0 || v >= 1) continue; const e = v * v, sx = X + Math.cos(n * 2.4) * 60, sy = cy - fh * .5 + Math.sin(n * 2.4) * 60, tx_ = kx + 60, ty_ = fy - h * .4, px = sx + (tx_ - sx) * e + Math.sin(v * Math.PI) * (n % 2 ? 90 : -90), py = sy + (ty_ - sy) * e, r = 30 * (1 - v * .4); x.globalCompositeOperation = 'lighter'; x.drawImage(glow(au ? '#ffc93a' : '#59d0ff'), px - r, py - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; } if (q.pt > .5 && gone < 1) { one('pk', 0, () => { snd('up', .5, 1.2); }); x.globalAlpha = 1 - gone; at(W / 2, fy + 66, cl((q.pt - .5) * 6) * (1 + .15 * hop(q.pt, .5, .3, 1)), () => tb('빼앗았다!', 0, 0, 62, YE)); tb((au ? '금빛 ' : '') + MNAME[id] + (q.k === 1 ? ': 새 친구가 됐어요!' : q.k === 2 ? ': 별 ' + rank(id) + '개가 됐어요!' : ' 힘이 자랐어요'), W / 2, cy + 72, 38, '#fff', 'center', W - 60); mStars(W / 2, cy + 120, 15, rank(id)); x.globalAlpha = 1; } }
    });
  }
  /* 아래: 다음 원정지(한 번 고르면 그대로)와 단추 하나 */
  if (t > tc || !C_ && t > 1.9) { if (q.m && done) { const y = H - 300; tb('다음에는 무엇을 더 가져올까요?', W / 2, y - 36, 32, '#fff'); TPG.forEach((n, i) => bt('tpg' + i, s.to === i ? 'blue' : 'gray', W / 2 - 396 + i * 268, y, 256, 92, n, () => { s.to = i; snd('tap', .4); toast(TPGD[i]); save(); }, { z: 36 })); }
    if (!done) { if (q.pk < 0) bt('tpa', 'gray', W / 2 - 170, Math.min(H - 98, Math.max(H - 180, cy + 134)), 340, 88, '알아서 고르기', () => { const L = q.C, k = L.findIndex(c => c[1]), n = L.findIndex(c => !owned(c[0])); tpPick(k >= 0 ? k : n >= 0 ? n : 0); }, { z: 36 }); } else bt('tpk', 'red', W / 2 - 250, H - 190, 500, 140, '전투로!', tpEnd, { z: 58, pulse: 1 }); }
  else hit('tps', 0, 0, W, H, () => { UI.t = Math.max(UI.t, tc + .02); });
}
/* ── 성에 놓인 보물: 찾은 것이 진짜로 서 있고, 누르면 보물 방으로 ── */
const TPP = [[826, -52], [44, -46], [822, 34], [42, 40], [820, -140], [46, -134]];
function tpHall(fy) { if (!S.tp) return; const L = TPI.map((_, i) => i).filter(tpHas); if (!L.length) return; L.slice(-6).forEach((i, n) => { const [X, y] = TPP[n], X_ = X, Y = fy + y; shadow(X_, Y + 40, 34, .3); tpDraw(i, X_, Y, 88); }); hit('tph', 0, fy - 180, 96, 270, () => { snd('tap', .4); UI.p = 'keep'; UI.t = 0; }); hit('tph2', W - 96, fy - 180, 96, 270, () => { snd('tap', .4); UI.p = 'keep'; UI.t = 0; }); }
/* 보물 방: 땅 다섯, 넷씩. 못 찾은 것은 그림자로 */
/* ── 성의 때: 돌아온 때에 따라 아침, 낮, 저녁, 밤이 다르다(기기의 시계) ── */
let HRF = -1; const hrNow = () => HRF >= 0 ? HRF : new Date().getHours(), hrK = () => { const h = hrNow(); return h >= 5 && h < 9 ? 1 : h >= 17 && h < 20 ? 2 : h >= 20 || h < 5 ? 3 : 0; };
/* 44판: 색을 하나 곱하고, 밤에는 창밖에 달과 별을 그린다(번진 빛 없음). 창의 자리는 그림 속 353~728, 610~1090 */
function hrTint(g) { const k = hrK(); if (!k) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = ['', '#fff0e2', '#eab6dc', '#6672bc'][k]; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; if (k < 3) return; const s = W / 1080 * 1.1, X = (W - 1080 * s) / 2, oy = Math.min(0, Math.round(H * .655) - 1920 * s * .885), P_ = (a, b) => [X + a * s, oy + b * s]; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(...P_(646, 868), 40 * s, 0, 7); g.fill(); g.fillStyle = '#4f7cc8'; g.beginPath(); g.arc(...P_(628, 856), 36 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; [[420, 690, 7], [505, 640, 5], [560, 760, 6], [470, 860, 5], [560, 905, 5], [400, 800, 4], [600, 890, 4]].forEach(([a, b, r]) => { const [x_, y_] = P_(a, b), q = r * s * 1.3; g.beginPath(); for (let i = 0; i < 8; i++) { const A = i * Math.PI / 4, z = i % 2 ? q * .35 : q; g.lineTo(x_ + Math.cos(A) * z, y_ + Math.sin(A) * z); } g.fill(); }); }
