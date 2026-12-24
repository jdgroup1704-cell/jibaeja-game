'use strict';
/* 우리 게임의 한 가지: 적을 빼앗아 내 편으로 만든다. 빼앗은 몬스터는 푸른 혼이 되어 제 기술로 같이 싸운다 */
const MEL = { slime: 0, skel: 0, bat: 1, bow: 1, gobl: 2, knight: 2, dino: 2, spider: 1, reap: 0, golem: 2, drag: 0, grif: 1, garg: 0, wolf: 0, scorp: 2, shroom: 1, storm: 1 };
const MSK = { slime: [0, 1], skel: [2, 3], bat: [6, 7], bow: [8, 9], gobl: [12, 13], knight: [14, 15], dino: [16], spider: [10], drag: [4], reap: [5], grif: [11], golem: [17], garg: [19], wolf: [18], scorp: [22], shroom: [20], storm: [21] };
/* 빼앗아야 하는 점수. 직접 맞받기 3점, 완벽 4점, 맡기기 1점. 대장은 두 배 */
const SKN = { 1: 9, 7: 9, 13: 9, 2: 18, 8: 18, 14: 24, 3: 60, 9: 60, 15: 60, 16: 60, 10: 24, 5: 24, 17: 24, 4: 24, 11: 24, 18: 18, 19: 24, 20: 24, 21: 24, 22: 18 };
const skFrom = id => Object.keys(MSK).find(k => MSK[k].includes(id)), midOf = m => m.id === 'rival' ? 'knight' : m.id;
const mel = m => MEL[midOf(m)];
function skMig() { if (!S.av) { S.av = 1; S.auto = 1; } if (S.skh) return; S.skh = [0, 6, 12]; S.skp = {}; S.bk = 0; if (S.best > 1) for (const id of SKO) if (S.best >= SKU[id] && !S.skh.includes(id)) S.skh.push(id); }
function learn(id) { S.skh.push(id); const f = S.sks.findIndex((v, i) => i < slN() && !(v >= 0)); if (f >= 0) S.sks[f] = id; else if (S.tmA) { const o = S.sks.slice(0, slN()).filter(v => SKD[v][1] === SKD[id][1] && skL(v) < 3 && SKG(v) < SKG(id)).sort((p, q) => skL(p) - skL(q) || SKG(p) - SKG(q))[0]; if (o !== undefined) { S.sks[S.sks.indexOf(o)] = id; if (!first1()) toast('새 기술 「' + SKD[id][0] + '」' + (jong(SKD[id][0]) ? '을' : '를') + ' 끼웠어요'); } } skSync(); calc(); { const v = { id, t: 0 }; if (!hold('got', v, '기술 「' + SKD[id][0] + '」' + (jong(SKD[id][0]) ? '을' : '를') + ' 배웠어요')) G.got = v; } snd('open', .5); buzz(60); save(); }
function skFeed(m, pf, au) {
  const k = midOf(m); let n = (au ? 2 : pf ? 4 : 3) * (m.boss ? 2 : 1) * DXN(); const id = MSK[k].find(v => !S.skh.includes(v));
  if (id === undefined) { S.bk = (S.bk || 0) + n; if (S.bk >= 12) { S.bk -= 12; S.sp++; } return; }
  S.skp[id] = Math.min(SKN[id], (S.skp[id] || 0) + n); G.sf = { id, t: 2.4 }; if (S.skp[id] >= SKN[id]) later(.7, () => S.skh.includes(id) || learn(id));
}
/* 신호를 보낼 몬스터: 아직 내 편이 아닌 것, 배울 기술이 남은 것을 조금 더 자주 */
function sigPick(a) { const w = a.map(m => (POW.some(p => p.id === midOf(m)) ? .5 : 1) * (MSK[midOf(m)].some(v => !S.skh.includes(v)) ? 1.8 : 1)); let r = Math.random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < a.length; i++) if ((r -= w[i]) <= 0) return a[i]; return a[a.length - 1]; }

/* ── 몬스터마다 저만의 기술. 적이 쓸 때도, 빼앗아 내 편이 쓸 때도 똑같은 기술이 나온다 ──
   [이름, 모양, 색(0 얼음 1 번개 2 불), 칼바람 색] */
const MS = { slime: ['물방울 비', 'drop', 0], bat: ['날개 바람', 'moon', 1, 3], gobl: ['폭탄 던지기', 'drop', 2], bow: ['번개 화살', 'lance', 1], skel: ['뼈 칼바람', 'moon', 0, 1], knight: ['방패 돌진', 'quake', 2], dino: ['불 뿜기', 'row', 2], spider: ['번개 거미줄', 'arc', 1], reap: ['저승 낫', 'moon', 0, 1], golem: ['땅 뒤집기', 'quake', 2], drag: ['수정 숨결', 'row', 0], grif: ['하늘 벼락', 'bolt', 1], garg: ['돌 구르기', 'quake', 0], wolf: ['얼음 이빨', 'moon', 0, 1], scorp: ['불꽃 쏘기', 'drop', 2], shroom: ['번개 포자', 'arc', 1], storm: ['벼락 구름', 'bolt', 1], rival: ['방패 돌진', 'quake', 2] };
/* o 쓰는 이 {X, Y, h}, T 맞는 이들 {X, Y, h}, hit(t) 맞는 순간, big 크기 */
function msk(id, o, T, hit, big = 1) {
  const [, f, e, mi] = MS[id]; if (!T.length) return; const cx = T.reduce((s, t) => s + t.X, 0) / T.length, d = cx < o.X ? -1 : 1, y0 = o.Y - o.h * .55, cy = T.reduce((s, t) => s + t.Y, 0) / T.length; shine(FC[e], o.X, y0, o.h * .8, .35); snd(['ice', 'bolt', 'boom'][e], .38);
  if (f === 'drop') { const n = Math.max(T.length, big > 1 ? 8 : 4); for (let q = 0; q < n; q++) { const t = T[q % T.length], X = t.X + (q >= T.length ? rnd(-90, 90) : 0), Y = t.Y + (q >= T.length ? rnd(-30, 30) : 0), dl = q * .06; FX.push({ k: 'drop', n: FN[e], q: 0, X, Y, l: .3, m: .3, d: dl, r: 58 * big }); later(dl + .3, () => { cel(FN[e], X, Y + 14, 200 * big, { l: .5 }); G.shake = Math.max(G.shake, 8 * big); if (q < T.length) hit(t); }); } }
  else if (f === 'moon') { for (let q = 0; q < 3; q++) later(q * .1, () => FX.push({ k: 'moon', i: mi, X: o.X + d * 60, Y: y0 + (q - 1) * 60 * big, w: 330 * big, vx: d * 1900, l: .4, m: .4, a: (q - 1) * .25, f: d < 0 })); T.forEach(t => later(.06 + Math.abs(t.X - o.X) / 2000, () => { boomAt(t.X, t.Y - t.h * .5, 70 * big, FC[e]); hit(t); })); }
  else if (f === 'lance') T.slice(0, 6).forEach((t, q) => { FX.push({ k: 'lance', el: e, X0: o.X, Y0: y0, X1: t.X, Y1: t.Y - t.h * .5, l: .26, m: .26, d: q * .06 }); later(q * .06 + .24, () => { bits(e, t.X, t.Y - t.h * .5, 5, .7, .7); hit(t); }); });
  else if (f === 'quake') { for (let q = 0; q < 5; q++) later(q * .07, () => { const X = o.X + (cx - o.X) * (q + 1) / 5; IMF('x_quake', X, cy + 10, 260 * big, { l: .5 }); G.shake = Math.max(G.shake, 14 * big); if (q > 2) cel(FN[e], X, cy + 20, 180 * big, { l: .45 }); }); T.forEach(t => later(.3, () => hit(t))); }
  else if (f === 'row') { for (let q = 0; q < 6; q++) later(q * .06, () => { const X = o.X + (cx + d * 90 - o.X) * (q + 1) / 6; cel(FN[e], X, cy + 16 + (q % 2 ? 30 : -30), (150 + q * 34) * big, { l: .6 }); bits(e, X, cy - 40, 3, .7, .7); }); T.forEach(t => later(.1 + Math.abs(t.X - o.X) / 1900, () => hit(t))); }
  else if (f === 'arc') { let px = o.X, py = y0; T.slice(0, 7).forEach((t, q) => { const X0 = px, Y0 = py; later(q * .06, () => { FX.push({ k: 'arc', X0, Y0, X1: t.X, Y1: t.Y - t.h * .5, l: .4, m: .4, s: rnd(1, 99) }); bits(1, t.X, t.Y - t.h * .5, 4, .7, .7); hit(t); }); px = t.X; py = t.Y - t.h * .5; }); }
  else T.slice(0, 7).forEach((t, q) => later(q * .06, () => { cel('bolt', t.X, t.Y + 16, 260 * big, { l: .5, hk: 1.7 }); G.shake = Math.max(G.shake, 14 * big); hit(t); }));
}
const foeT = () => alive().map(m => ({ X: m.X + m.kx, Y: m.Y, h: m.h, m })), usT = () => [{ X: P.X, Y: P.Y, h: 200 }, ...[0, 1, 2].slice(0, hum()).map(i => ({ X: AP[i][0], Y: AP[i][1], h: 170 }))];
/* 적이 기술을 쓴다: 기사와 동료 쪽으로 */
function foeSkill(m) { const id = m.id === 'rival' ? 'rival' : m.id; m.nm = Math.max(1, m.nm || 0); msk(id, { X: m.X + m.kx, Y: m.Y, h: m.h }, m.boss ? usT() : [usT()[0]], () => { }, m.boss ? 1.25 : .8); }
/* ── 빼앗은 혼: 내 편이 되어 옆에서 싸운다. 셋까지, 같은 것을 또 빼앗으면 커진다 ── */
const GS = [[440, -262], [84, -128], [92, 122], [418, 178]], gH = p => HG[p.id] * (HG[p.id] > 240 ? .62 : .92) * (1 + .16 * (p.lv - 1));
function addPow(id, m, k) {
  if (HN()) return mateGot(id, m, k);
  let p = POW.find(p => p.id === id); const fresh = !p; if (p) { p.lv = Math.min(3, p.lv + 1); p.pop = 1; } else { let s = [0, 1, 2].find(i => !POW.some(q => q.s === i)); if (s === undefined) { const o = POW.shift(); s = o.s; } p = { id, lv: 1, pop: 1, s, t: rnd(0, 2), cd: 2.2, a: 0, fx: m.X + m.kx, fy: m.Y, in: 0 }; POW.push(p); }
  snd('up', .4); const n = MNAME[id]; if (fresh) { p.tag = 2.6; } if (!UI.p) toast(m.boss && !m.cap ? n + '의 힘을 빼앗았어요!' : fresh ? n + (jong(n) ? '이' : '가') + ' 내 편이 됐어요!' : n + (jong(n) ? '이' : '가') + ' 더 커졌어요! ' + p.lv + '단계');
}
const jong = s => (s.charCodeAt(s.length - 1) - 44032) % 28 > 0;
const gPos = p => { const [X, Y] = GS[p.s], q = ease(p.in / .55); return [p.fx + (X - p.fx) * q, p.fy + (GY + Y - p.fy) * q - Math.sin(Math.min(1, p.in / .55) * Math.PI) * 190]; };
function stealT(dt) {
  if (G.nc && !G.ban && (G.nc.t += dt) > 3.2) G.nc = null; if (G.nm && !G.cut && !G.ban && !G.nc && !G.got && (G.nm.t += dt * holdK(G.nm)) > 2.6) G.nm = null; if (G.got && !G.cut && (G.got.t += dt * holdK(G.got)) > 2.8) G.got = null; G.sb = Math.max(0, (G.sb || 0) - dt * 4); MO.forEach(m => { if (m.nm > 0) m.nm -= dt; });
  brT(); turnT(dt); POW.forEach(p => { if (p.hd > 0) { p.hd -= dt; p.t += dt; return; } p.t += dt; p.in += dt; p.a = Math.max(0, p.a - dt); p.wt = Math.max(0, (p.wt || 0) - dt); if (p.tag > 0) p.tag -= dt; p.lk = Math.max(0, (p.lk || 0) - dt); if (G.st !== 'fight' || p.in < .6 || (p.cd -= dt) > 0 || !alive().length || G.show > -.14 * p.s || quiet(.9)) return; p.cd = rnd(...MCD); mateAct(p); });
}
/* 같은 색 기술을 쓰면 그 색 친구 하나가 뛰어나와 같이 쓴다. 기술 하나가 친구 하나만 부르니 한 색으로 몰아도 이득이 없다 */
let MCD = [4.6, 5.8], LKC = 2.4, LKV = 1; const ENM = ['얼음', '번개', '불'];
function mateAct(p, on) { p.a = .8; p.tag = Math.max(p.tag || 0, on ? 1.2 : .9); p.wt = on ? 1.2 : 0; later(.32, () => afterShow(() => { const [X, Y] = gPos(p), r = MRL[p.id], T = foeT(), v = MRV[r] * (1 + .45 * (p.lv - 1)) * C.sk * (r === 0 && T.length > 3 ? 1.7 : 1) * (on ? LKV : 1) * (C.fr || 1); if (r === 2) { heal(.003 * p.lv); if (on) P.sh = Math.max(P.sh, Math.round(C.hp * .03 * p.lv)); } msk(p.id, { X, Y, h: gH(p) }, T, t => dmg(t.m, v * (r === 1 && t.m.boss ? 7 : 1), 0, 1), (on ? .95 : .75) + .1 * p.lv); })); }
function mateCall(el) { if (!HN()) return; const p = POW.filter(p => MEL[p.id] === el && p.in > .6 && !(p.lk > 0)).sort((a, b) => (a.lt || 0) - (b.lt || 0))[0]; if (!p) return; p.lk = LKC; p.lt = G.t; later(.2, () => afterShow(() => { const [X, Y] = gPos(p); p.pop = 1; shine(FC[el], X, Y - 60, 260, .5); bits(el, X, Y - 70, 9, .8, .9); mateAct(p, 1); if (!UI.p && !first1() && S.best > 3 && (S.lkn = (S.lkn || 0) + 1) <= 3) toast(ENM[el] + ' 기술을 쓰니 ' + MNAME[p.id] + (jong(MNAME[p.id]) ? '이' : '가') + ' 같이 싸워요!'); })); }
/* 빼앗은 순간: 그 몬스터의 큰 혼이 기사 뒤에 솟아 제 기술을 크게 쓴다 */
let SSV = 980; function soulStrike(id, pf, au) { if (G.st === 'win' || G.st === 'lose') return; const o = { X: P.X - 110 * P.dir, Y: P.Y - 10, h: 470 }; FX.push({ k: 'soul', id, X: o.X, Y: o.Y, h: o.h, d: 0, l: 1.05, m: 1.05, dr: P.dir }); snd('big', .6, .9); G.shake = 26; G.zoom = Math.max(G.zoom, .5); later(.4, () => { const T = foeT(); G.shake = 34; msk(id, o, T, t => dmg(t.m, SSV * (pf ? 1.5 : au ? .75 : 1.1) * C.sk * C.ct, 1), 1.5); }); }
/* ── 31판(12-24 챗GPT와 정한 시간표): 빼앗은 잡몹은 사라지지 않는다. 저주(검붉은 기운)가 검으로 빨려 나가고, 돌아서서 제 기술로 옛 편을 친 뒤 내 편 자리로 간다 ──
   0 칼자국 → 0.2 기운이 검으로 → 0.5 「빼앗았다!」 → 0.6 돌아섬 → 0.8 기술 준비 → 1.0 발사 → 1.3 친구 자리로
   정예, 대장, 보스는 돌아서지 않는다: 기운만 빨아들여 기사가 그 기술을 검으로 되쏜다. 쓰러뜨리면 그때 내 편이 된다
   DXN: 빼앗기 한 번이 치는 성장 점수. 한 판의 빼앗기를 절반으로 줄였으니 한 번에 둘씩 쳐서 자라는 빠르기는 그대로 */
/* 볼거리와 겹치지 않게(12-24 눈 검수: 빼앗는 순간을 친구 기술의 큰 그림과 「감전!」 글씨가 덮었다):
   빼앗는 장면 동안, 그리고 노란 준비가 끝나기 직전(QSL 초)에는 친구 기술, 저절로 나가는 기술, 색 터짐을 새로 시작하지 않고 장면 뒤로 미룬다.
   노란 준비 내내 멈추면 깨끗하지만 화력이 줄어 보스 판 승률이 93% → 86%, 뒤 관문이 46% → 31%로 떨어져(같은 상태로 견줌) 끝나기 직전만 멈춘다 */
let QSG = 1, QSL = .55; const sgLeft = () => { let v = 9; for (const m of MO) if (m.sig && m.hp > 0) v = Math.min(v, m.sig.L - m.sig.t); return v; }, quiet = (w = QSL) => G.show > 0 || QSG && stg() && sgLeft() < w, afterShow = f => { if (G.st !== 'fight') return; if (quiet()) later(Math.max(.12, G.show + .08), () => afterShow(f)); else f(); };
function calm() { if (G.rx) G.rx.t = Math.min(G.rx.t, .2); POW.forEach(p => { p.pop = Math.min(p.pop || 0, .2); }); FX.forEach(f => { if (f.k === 'beast' && f.h >= 250 && f.md !== 'hover' && f.l > .2) { f.l = .2; f.d = 0; } }); }   /* 빼앗는 순간: 색 터짐 글씨, 친구의 커진 몸, 기술의 큰 몬스터 그림(돌 주먹의 가고일은 키 460에 1.15초)을 걷는다. 피해는 따로 들어가니 그림만 걷힌다 */
let SBP = [.05, .1, .15];   /* 대장, 보스에게서 빼앗아 되쏘는 한 방이 더 깎는 몫(대장 최대 체력에 견줌): 저절로, 직접, 완벽. 12-24 재 보니 보스 판에서 여덟아홉 번을 빼앗아도 되쏘기를 다 합쳐 보스 체력의 3.6%뿐이라 빼앗아도 보스 체력 막대가 꿈쩍하지 않았다 */
let TN = [], TNK = 1.5;   /* 돌아선 몬스터의 반격과 검으로 되쏘기의 세기 배수. 12-24 같은 상태로 1, 1.5, 2배를 재니 승률과 가장 낮은 체력이 거의 같았다(보통 95/95/97%, 71/72/72%). 챗GPT 말대로 1.5배 */
const DXN = () => stg() ? 2 : 1, dexAdd = id => { const d0 = S.dex[id] || 0, r0 = rank(id); S.dex[id] = d0 + DXN(); return !d0 ? 1 : rank(id) > r0 ? 2 : 0; };
function suck(X, Y, n, h = 120) { for (let i = 0; i < n; i++) FX.push({ k: 'crs', X0: X + rnd(-46, 46), Y0: Y + rnd(-h * .45, h * .45), b: rnd(-90, 90), h: rnd(30, 150), r: rnd(20, 34), d: .12 + i * .022, l: .34, m: .34 }); }
function turnGo(m, id, pf, au, k) { const T = foeT().filter(t => t.m !== m), cx = T.length ? T.reduce((s, t) => s + t.X, 0) / T.length : 900, o = { id, X: m.X + m.kx, Y: m.Y, h: m.h, fly: m.fly || 0, t: 0, pf, au, k, gold: m.au ? 1 : 0, d: cx < m.X + m.kx - 30 ? -1 : 1 }; TN.push(o); rvGo(); calm(); m.tk = 1; if (m.hp > 0) { m.hp = 1; dmg(m, 9, 1); } m.gone = 1; suck(o.X, o.Y - o.h * .5 - o.fly, 12, o.h); if (stg()) G.show = Math.max(G.show || 0, 1.5); }
function turnJoin(o) { const pm = { X: o.X, kx: 0, Y: o.Y }, had = POW.find(p => p.id === o.id && !p.br); addPow(o.id, pm, o.k); o.j = 1; const p = POW.find(p => p.id === o.id && !p.br); o.p = p; if (p && !had) { o.fresh = 1; p.hd = Math.max(.05, (o.boss ? 1 : 1.3) - o.t); p.in = 0; p.fx = o.X; p.fy = o.Y; } }
function turnT(dt) {
  if (G.show > -1) G.show -= dt; if (G.op > 0) G.op -= dt; const over = G.st === 'win' || G.st === 'lose' || G.st === 'home';
  for (const o of TN) {
    const t0 = o.t; o.t += dt; const at = v => t0 < v && o.t >= v;
    if (over) { if (!o.j) turnJoin(o); o.end = 1; continue; }
    if (o.go) { const g = o.go; g.t += dt; if (g.t >= g.L) { if (g.p) { g.p.pop = 1; snd('up', .35, 1.4); } o.end = 1; } continue; }
    if (at(.5) && !o.boss && G.st === 'fight') say(o.pf ? '완벽!' : '빼앗았다!', .75, o.pf ? '#ffe14a' : '#fff', o.pf ? 1.15 : 1);
    if (at(.6)) { snd('up', .45, 1.25); puff(o.X, o.Y + 6, 2, 60, .5); turnJoin(o); if (!o.boss) { o.X0 = o.X; o.Y0 = o.Y; o.X1 = Math.min(o.X, P.X + 100 + o.h * .2); o.Y1 = Math.abs(o.Y - P.Y) < 100 ? P.Y + 128 : o.Y; } }   /* 기사 옆으로 넘어온다. 기사와 같은 줄이면 한 줄 아래에 서서 기사를 가리지 않는다 */
    if (o.X1 !== undefined && !o.go) { const u = ease(cl((o.t - .6) / .24)); o.X = o.X0 + (o.X1 - o.X0) * u; o.Y = o.Y0 + (o.Y1 - o.Y0) * u; }
    if (o.boss) { if (at(1)) { if (o.fresh || !o.p) o.end = 1; else o.go = { t: 0, L: .42, X: GS[o.p.s][0], Y: GY + GS[o.p.s][1], p: o.p }; } continue; }
    if (at(1)) { const T = foeT(); if (T.length && G.st === 'fight') { G.shake = Math.max(G.shake, 22); snd('big', .45, 1.15); msk(o.id, { X: o.X, Y: o.Y - o.fly, h: o.h }, T, t => dmg(t.m, SSV * (o.pf ? 1.5 : o.au ? .75 : 1.1) * TNK * C.sk * C.ct, 1), 1.3); } else { o.t = 1.24; if (o.p && o.p.hd > .06) o.p.hd = .06; } }
    if (at(1.3)) { if (o.fresh) o.end = 1; else o.go = o.p ? { t: 0, L: .42, X: GS[o.p.s][0], Y: GY + GS[o.p.s][1], p: o.p } : { t: 0, L: .5, X: o.X - 520, Y: o.Y }; }
  }
  if (over) MO.forEach(m => { if (m.pk) { const k = m.pk; m.pk = 0; if (HN()) mateGot(midOf(m), null, k); } });
  TN = TN.filter(o => !o.end);
}
/* 돌아선 몬스터: 본디 몸 그대로. 붉은 기운이 걷히고, 돌아서며 발밑에 푸른 원이 생긴다 */
function drawT(o) {
  const t = o.t, au = o.gold || isAu(o.id); let X = o.X, Y = o.Y, a = 1, h = o.h, face = 1, q = -1, ring = 0, fl = o.fly ? o.fly + Math.sin(G.t * 5) * 8 : 0;
  if (o.go) { const g = o.go, u = ease(g.t / g.L); X = o.X + (g.X - o.X) * u; Y = o.Y + (g.Y - o.Y) * u - Math.sin(u * Math.PI) * 150; a = g.p ? 1 - cl((u - .75) * 4) : 1 - u; face = -1; if (g.p) h = o.h + (gH(g.p) - o.h) * u; }
  else { const u = cl((t - .6) / .16), u2 = cl((t - .6) / .24), far = o.X1 === undefined ? 0 : Math.hypot(o.X1 - o.X0, o.Y1 - o.Y0); face = Math.cos(u * Math.PI); Y -= Math.sin(u2 * Math.PI) * (44 + Math.min(70, far * .22)); ring = u; if (t < .5) X += Math.sin(G.t * 80) * 4 * (1 - t / .5); if (!o.boss && t > .8) q = cl((t - .8) / .5); if (o.boss) { const s = ease(cl((t - .6) / .4)); h = o.h + (HG[o.id] * (HG[o.id] > 240 ? .62 : .92) - o.h) * s; } }
  if (ring > 0 && !o.go) { shadow(X, o.Y - 1, h * .36, .3); mineRing(X, o.Y, h, au, ring); } else if (!o.go) { shadow(X, o.Y - 1, h * .36, .3); curseFoot(X, o.Y, h, 1 - t / .5); }
  if (t < .5 && !o.go) { const R = h * .9; x.globalAlpha = .85 * (1 - t / .5); x.drawImage(glow('#ff2a1a'), X - R, Y - h * .5 - R, R * 2, R * 2); x.globalAlpha = 1; }
  if (t > .55 && t < 1 && !o.go) { const R = h * 1.1, k = 1 - Math.abs(t - .72) / .28; if (k > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7 * k; x.drawImage(glow(au ? '#ffc93a' : '#59d0ff'), X - R, Y - h * .5 - R, R * 2, R * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } }
  ghost(o.id, X, Y - fl, h, q, G.t, a, 0, au, face); o.tx = X; o.ty = Y - fl - h;
}
function tagT(o) { if (o.tx === undefined || o.go || o.t < .62 || o.boss) return; x.globalAlpha = Math.min(1, (o.t - .62) * 8); tx(o.t >= 1 ? MS[o.id][0] + '!' : '내 편!', inX(o.tx, 130), o.ty - 24, 46, o.t >= 1 ? '#ffe14a' : '#bdf0ff'); x.globalAlpha = 1; }
/* 적의 발밑: 저주의 검붉은 기운 */
function curseFoot(X, Y, h, a = 1) { if (a <= 0) return; const r = Math.max(60, h * .5); x.globalAlpha = .62 * a; x.drawImage(glow('#b3102e'), X - r, Y - r * .3, r * 2, r * .6); x.globalAlpha = 1; }
/* 정예, 대장, 보스에게서 빼앗으면: 기운을 빨아들인 검으로 그 기술을 되쏜다 */
function swordBack(id, pf, au, m) { if (G.st === 'win' || G.st === 'lose') return; calm(); suck(m.X + m.kx, m.Y - m.h * .5, 14, m.h); if (stg()) G.show = Math.max(G.show || 0, m.ch > 0 ? .5 : 1.1); later(.3, () => { if (G.st === 'fight') say(pf ? '완벽!' : '빼앗았다!', .75, pf ? '#ffe14a' : '#fff', pf ? 1.15 : 1); }); later(.36, () => { if (G.st !== 'fight') return; const T = foeT(); if (!T.length) return; const e = MS[id][2]; kCast(e); AY[e].nm = MS[id][0]; AY[e].nt = 1.1; P.ne = e; shine(FC[e], swX(e), swY(e), 300, .45); rayb(FC[e], swX(e), swY(e), 380, .4); G.shake = Math.max(G.shake, 30); snd('big', .6, .9); msk(id, { X: swX(e), Y: P.Y + 40, h: 250 }, T, t => { dmg(t.m, SSV * (pf ? 1.5 : au ? .75 : 1.1) * TNK * C.sk * C.ct, 1); if (t.m === m && m.boss && stg() && m.hp > 0) dmg(m, m.max * SBP[pf ? 2 : au ? 0 : 1], 1, 0, 1); }, 1.5); }); }
/* 쓰러뜨린 대장이 내 편이 되는 순간: 쓰러지지 않고 기운이 빠져나가며 작아져 친구 자리로 간다 */
function bossJoin(m) { const o = { id: midOf(m), X: m.X + m.kx, Y: m.Y, h: m.h, fly: 0, t: .15, k: m.pk, boss: 1, d: 1, gold: m.au ? 1 : 0 }; m.pk = 0; m.tk = 1; m.gone = 1; TN.push(o); suck(o.X, o.Y - o.h * .5, 16, o.h); if (stg()) G.show = Math.max(G.show || 0, 1.2); }
/* 눌러서 빼앗기 */
function stealNow() { const m = sigs()[0]; if (m && G.st === 'fight') { G.sb = 1; return counter(0, m); } if (guardNow()) return; snd('no', .2); toast('저절로 빼앗아요. 빛날 때 직접 누르면 더 세요!'); }
/* ── 그리기 ── */
/* 31판: 친구는 반투명한 혼이 아니라 본디 몸 그대로다(12-24 챗GPT: 반투명하면 혼을 부른 것처럼 보인다). 금빛 친구만 금빛 그림 */
const ghI = (id, g_ = isAu(id)) => g_ ? auI(id) : IM['m_' + id];
/* q: 공격 동작 0~1, 쉬는 때 -1 */
function ghost(id, X, Y, h, q, t, a, dr, au, kx_ = 1) { const [fw, fh, ax, ay, bh, N4] = MB[id], z = h / bh, f = q < 0 ? N4 ? (t * 1.6 | 0) % 2 : (t * 9 | 0) % 10 : N4 ? [4, 5, 5, 6, 6, 7, 7, 9, 9, 4][Math.min(9, q * 10 | 0)] : 10 + Math.min(13, q * 14 | 0), n = N4 || 8, im = ghI(id, au === undefined ? isAu(id) : !!au); x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale((dr > 0 ? -1 : 1) * kx_, 1); x.drawImage(im, f % n * fw, (f / n | 0) * fh, fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.restore(); x.globalAlpha = 1; }
const MFL = id => id === 'bat' ? 46 : id === 'storm' ? 40 : 0;
/* 우리 편 표시: 발밑 푸른 원(금빛 친구는 금빛). 적은 발밑에 검붉은 기운 */
function mineRing(X, Y, h, au, a = 1) { const r = Math.max(54, h * .42); x.globalAlpha = a; x.beginPath(); x.ellipse(X, Y - 2, r, r * .34, 0, 0, 7); x.fillStyle = au ? 'rgba(255,210,74,.24)' : 'rgba(89,208,255,.24)'; x.fill(); x.lineWidth = 12; x.strokeStyle = NAVY; x.stroke(); x.lineWidth = 6; x.strokeStyle = au ? '#ffd24a' : '#59d0ff'; x.stroke(); x.globalAlpha = 1; }
function drawG(p) { const [X, Y] = gPos(p), h = gH(p) * (1 + .35 * p.pop), q = p.a > 0 ? 1 - p.a / .8 : -1, X_ = X + (q >= 0 ? Math.sin(q * Math.PI) * 60 : 0), land = p.in >= .55, fl = MFL(p.id) ? MFL(p.id) + Math.sin(p.t * 5) * 8 : 0, au = p.br ? p.g : isAu(p.id); if (land) { shadow(X_, Y - 1, h * .36, .3); mineRing(X_, Y, h, au); } if (p.pop > .05) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(.6, p.pop); x.drawImage(glow(au ? '#ffb52a' : '#59d0ff'), X_ - h * .8, Y - h * 1.25, h * 1.6, h * 1.6); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } ghost(p.id, X_, Y - fl, h, q, p.t, 1, 1, p.br ? p.g : undefined); if (p.br && !(p.tag > 0)) tl(p.n + '의 친구', inX(X_, 100), Y - fl - h - 20, 30, YE, 'center', 240); p.tx = X_; p.ty = Y - fl - h; }
function tagG(p) { if (p.tx === undefined) return; if (p.tag > 0) { x.globalAlpha = Math.min(1, p.tag * 4); tx(p.wt > 0 ? '같이! ' + MS[p.id][0] : p.a > 0 ? MS[p.id][0] : '내 편!', inX(p.tx, p.wt > 0 ? 130 : 80), p.ty - 22, p.wt > 0 ? 42 : 34, p.wt > 0 ? '#ffe14a' : '#bdf0ff'); x.globalAlpha = 1; } }
function fxSoul(f, p, q) { const a = Math.min(1, p * 6, q * 4), h = f.h * (.7 + .3 * ease(p * 4)); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7 * a; x.drawImage(glow(isAu(f.id) ? '#ffb52a' : '#3fb0ff'), f.X - h * .9, f.Y - h * 1.35, h * 1.8, h * 1.8); x.globalCompositeOperation = 'source-over'; ghost(f.id, f.X, f.Y, h, cl((p - .1) / .6), G.t, .82 * a, f.dr); if (p > .2 && !G.msg && !G.ban) { x.globalAlpha = a; tx(MS[f.id][0] + '!', inX(f.X, 190), f.Y - h - 34, 60, '#bdf0ff'); x.globalAlpha = 1; } }
/* 적 머리 위: 쓰려는 기술 이름 */
function powM(m) { if (m.hp <= 0 || m.bx === undefined || m.gold) return; if (!m.sig && !(m.nm > 0) || S.tut < 2 && m.sig && m.sig.L - m.sig.t <= PERF) return; const X = inX(m.bx, 120), y = Math.max(m.by - (m.boss ? 40 : 58), 560); if (!m.sig && stg()) { const s = MS[m.id][0] + '!', w = Math.min(400, 110 + s.length * 36), yy = y - 22, X2 = inX(m.bx, w / 2 + 10); redPill(X2 - w / 2, yy - 32, w, 64); tb(s, X2, yy - 3, 36, '#fff', 'center', w - 56, '#5a0a14'); return; } { const z = m.boss ? 46 : 40, b = goldG3('blade'), bw = m.boss ? 104 : 84, by = y - z * .9 - bw * .62 + Math.sin(G.t * 9) * 7; x.save(); x.translate(X, by); x.rotate(2.356); x.drawImage(b, -bw / 2, -bw / 2, bw, bw * b.height / b.width); x.restore(); tx(MS[m.id][0] + '!', X, y, z, '#ffe14a', '#6a3300'); } }
function powHit() { if (G.st !== 'fight' || UI.s || UI.p) return; sigs().forEach(m => { const X = sX(m.bx), Y = BY + m.by * BS, w = Math.max(130, m.h * .8 * BS), h = m.h * BS + 90; HIT.push([X - w / 2, Y - 80, w, h, () => { if (m.sig && G.st === 'fight') { G.sb = 1; counter(0, m); } }, 91]); }); }
/* 큰 단추 하나: 빼앗기 */
function stealBtn(by) {
  const m = sigs()[0], X = W / 2, Y = by - 92, r = (m ? 92 + 5 * Math.sin(G.t * 14) : 78) * (1 - .12 * (G.sb || 0)); if (m) { const left = m.sig.L - m.sig.t, k = cl(left / m.sig.L); x.globalCompositeOperation = 'lighter'; x.drawImage(glow(left < PERF ? YE : '#ff7a5a'), X - r * 2.1, Y - r * 2.1, r * 4.2, r * 4.2); x.globalCompositeOperation = 'source-over'; x.drawImage(icon(midOf(m)), X - r, Y - r, r * 2, r * 2); x.lineWidth = 13; x.lineCap = 'round'; x.strokeStyle = NAVY; x.beginPath(); x.arc(X, Y, r + 7, 0, 7); x.stroke(); x.lineWidth = 9; x.strokeStyle = left < PERF ? YE : '#ff8a6a'; x.beginPath(); x.arc(X, Y, r + 7, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k); x.stroke(); tb('빼앗기!', X, Y + r * .72, 50, m.au ? YE : '#fff', 'center', 260, m.au ? '#8a4a00' : '#a01c1c'); }
  else if (G.grd && !G.grd.on && G.st === 'fight') { const g = G.grd, left = g.L - g.t, k = cl(left / g.L), R = 92 + 5 * Math.sin(G.t * 14), pf = left <= GDP; x.globalCompositeOperation = 'lighter'; x.drawImage(glow(pf ? YE : '#6fc0ff'), X - R * 2.1, Y - R * 2.1, R * 4.2, R * 4.2); x.globalCompositeOperation = 'source-over'; gd('round', X - R, Y - R, R * 2, R * 2); ic('hp', X, Y - 10, R * 1.25); x.lineWidth = 13; x.lineCap = 'round'; x.strokeStyle = NAVY; x.beginPath(); x.arc(X, Y, R + 7, 0, 7); x.stroke(); x.lineWidth = 9; x.strokeStyle = pf ? YE : '#8fd0ff'; x.beginPath(); x.arc(X, Y, R + 7, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k); x.stroke(); tb('막기!', X, Y + R * .72, 50, pf ? YE : '#fff', 'center', 260, '#143a8a'); }
  else { gd('round', X - r, Y - r, r * 2, r * 2); x.globalAlpha = .55; ic('blade', X, Y - 8, 84); x.globalAlpha = .8; x.strokeStyle = '#ffe14a'; x.lineWidth = 7; x.lineCap = 'round'; for (const a of [0, Math.PI]) { x.beginPath(); x.arc(X, Y, r - 15, G.t * 2 + a, G.t * 2 + a + 1.7); x.stroke(); } x.globalAlpha = 1; tb('저절로', X, Y + r * .62, 32, '#ffe88a', 'center', 150); }
  HIT.push([X - 105, Y - 105, 210, 210, stealNow, 90]);
}
/* 처음 만난 적의 카드 */
function newHud() { const c = G.nc; if (!c || G.ban || G.got || G.cut || UI.p || UI.s) return; const p = c.t, a = Math.min(1, p * 5, (3.2 - p) * 4), Y = H * .245 + (G.bsay ? 150 : 0), X = W / 2 + 500 * Math.pow(1 - Math.min(1, p * 4), 3); if (a <= 0) return; x.globalAlpha = a; sl('row_', X - 330, Y - 82, 660, 164); x.globalCompositeOperation = 'lighter'; x.drawImage(glow(FC[MEL[c.id]]), X - 340, Y - 110, 220, 220); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.drawImage(icon(c.id), X - 300, Y - 66, 132, 132); tb('새로운 적', X - 146, Y - 42, 28, YE, 'left'); tb(MNAME[c.id], X - 146, Y, 46, '#fff', 'left', 440); tl('빼앗으면 「' + MS[c.id][0] + '」', X - 146, Y + 44, 30, '#bdf0ff', 'left', 440); x.globalAlpha = 1; }
/* 기술을 빼앗은 순간 */
function gotHud() { const g = G.got; if (!g || G.cut || UI.p || UI.s) return; const p = g.t, a = Math.min(1, p * 6, (2.8 - p) * 4), Y = H * .33, z = 1 + .8 * Math.max(0, 1 - p * 5), e = SKD[g.id][1], k = skFrom(g.id); if (a <= 0) return; x.globalAlpha = a * .72; x.fillStyle = '#0a1040'; x.fillRect(0, Y - 200, W, 400); x.globalAlpha = a * .4; x.globalCompositeOperation = 'lighter'; x.save(); x.beginPath(); x.rect(0, Y - 200, W, 400); x.clip(); for (let i = 0; i < 3; i++) x.drawImage(glow(FC[e]), W / 2 - 330 - i * 90, Y - 260 - i * 30, 660 + i * 180, 520 + i * 60); x.restore(); x.globalAlpha = a; x.globalCompositeOperation = 'source-over'; const q = cl(p / .45); x.drawImage(icon(k), W / 2 - 230 * (1 - q * q) - 70, Y - 90, 140 * (1 - q * .99), 140 * (1 - q * .99)); if (q > .6) skIc(g.id, W / 2, Y - 34, 92 * z); tb('기술을 배웠어요!', W / 2, Y - 164, 48, YE); tb(SKD[g.id][0], W / 2, Y + 100, 66, '#fff'); tl(SKD[g.id][5], W / 2, Y + 158, 32, '#dbe8ff', 'center', 700); x.globalAlpha = 1; }
/* ── 어디서 만나나 ── */
const hasM = (st, k) => BSM[k] ? isB(st) && bossOf(st) === k : !isB(st) && kd(st) !== 'T' && RG[RI(st)].pool[0].concat(RG[RI(st)].pool[1]).includes(k);
function whereM(k) { let a = 0, b = 0; for (let s = 1; s <= Math.max(60, S.best); s++) if (hasM(s, k)) { if (s <= S.best) a = s; else if (!b) b = s; } return [a, b]; }
function goSteal(k) { const [a] = whereM(k); if (!a) return; UI.s = ''; go(a); toast(MNAME[k] + '에게서 힘을 빼앗아요!'); }
/* 아직 못 빼앗은 기술의 창 */
function stealSheet() { if (UI.s !== 'skl') return; const id = UI.sk, d = SKD[id], k = skFrom(id), [a, b] = whereM(k), L = MSK[k], pre = L.slice(0, L.indexOf(id)).find(v => !S.skh.includes(v)), n = S.skp[id] || 0;
  sheet(d[0], 860, (X, Y, w) => { x.globalCompositeOperation = 'lighter'; x.drawImage(glow(FC[d[1]]), W / 2 - 300, Y - 60, 600, 400); x.globalCompositeOperation = 'source-over'; x.drawImage(icon(k), W / 2 - 240, Y + 30, 190, 190); x.save(); x.translate(W / 2, Y + 125); x.rotate(Math.PI); x.translate(0, Math.sin(UI.t * 5) * 3); x.restore(); tb('▶', W / 2, Y + 125, 60, YE); skIc(id, W / 2 + 146, Y + 125, 92); tb(MNAME[k] + '의 힘', W / 2 - 145, Y + 250, 36); tl(d[5], W / 2, Y + 312, 32, '#dbe8ff', 'center', w - 80); pgauge(W / 2 - 230, Y + 356, 460, 34, n, SKN[id], '#ffe88a', '#ffb31f'); tb(n + ' / ' + SKN[id], W / 2, Y + 374, 30); tl(pre !== undefined ? SKD[pre][0] + '부터 먼저 빼앗아야 해요' : '저절로 빼앗으면 2, 직접 누르면 3, 완벽하면 4씩 차요', W / 2, Y + 432, 29, pre !== undefined ? '#ffb0a0' : SKY, 'center', w - 70); tb(a ? SN_(a) + '에서 만나요' : SN_(b) + '까지 가면 만나요', W / 2, Y + 496, 38, YE); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }], [a ? '빼앗으러 가기' : '아직 못 가요', a ? 'red' : 'gray', () => a ? goSteal(k) : snd('no', .3), !!a]]); }
