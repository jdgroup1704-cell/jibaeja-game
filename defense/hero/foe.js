'use strict';
/* ── 적의 기술과 보스 패턴(29판 · 12-24 17:17 「전투가 아직도 너무 쉽고. 몬스터들 스킬은? 보스스킬은??」) ──
   몬스터: 내 발밑에 붉은 원이 차오르고, 쏘는 적은 몸이 붉게 빛나며 머리 위에 붉은 이름표와 느낌표가 뜬 뒤 기술을 쓴다.
           맞으면 색마다 탈이 난다(얼음 느려짐 · 번개 기술 늦어짐 · 불 계속 닳음). 기를 반 넘게 모으기 전에 쓰러뜨리거나, 굳히면 끊긴다.
   보스: 저마다 기술 셋을 차례로 쓴다(체력 88 · 62 · 36% 에서는 반드시). 기를 모으는 동안 「막기!」를 직접 누르면 덜 아프고, 딱 맞추면 거의 안 아프다.
   아픈 정도는 「내 최대 체력의 몇 %」: 강화가 앞서 있어도 기술은 아프다(전에는 적 공격력만 따라가서 간지러웠다).
   재는 도구: kit/fix.py(같은 상태로 판 종류마다) · kit/real.py(정직하게 키운 상태로 이어 찍기). 값을 바꾸면 둘 다 다시 */

/* 몬스터 기술이 깎는 체력 비율: 보통, 정예, 대장, 보스의 작은 기술 */
/* FKX, BKX: 예고한 기술이 아픈 정도의 배수(잡몹의 붉은 예고, 대장과 보스의 큰 기술). 31판에서 사건 수를 24번 → 9번으로 줄였으니 한 방을 그만큼 아프게 해서 판의 어려움을 30판과 맞춘다 */
let BK1 = 1.9, FKX = 2.25, BKX = 1.3, FKP = [.068, .082, .095, .07], FKW = st => st < 10 ? 1 : .92, FKC = st => st < 10 ? .5 : .4, BKC = [5, 6.5], BTH = [.88, .62, .36], FCD = .55, FCL = .38, /* 31판부터는 붉은 예고를 준비하는 적이 더 단단하다: 뒤 구간은 강화가 앞서 적이 쏘기도 전에 쓰러져, 42판 쌍둥이의 열 판 가운데 여섯이 한 번도 안 맞고 끝났다(12-24 잼) */ FGO = .5;
/* 몬스터 기술은 색마다 다른 탈을 남긴다(4판부터). 얼음 [몇 초, 베는 속도 배] · 번개 [글씨가 떠 있는 초, 기술이 늦어지는 초] · 불 [몇 초, 반 초마다 닳는 체력 비율]
   근거(12-24 조사): Capybara Go 의 불붙음과 독은 시간에 걸쳐 닳고 기술 피해 줄임으로 못 막는다 · Archero 2 의 미라는 저주로 공격을 약하게 한다 */
let AIL = [[2.6, .6], [1.3, 1.5], [3, .016]];   /* 불붙음: 반 초마다 닳는 비율. 31판에서 예고가 줄어 불붙는 일도 줄었으니(보통 판 13% → 3%) 한 번을 더 아프게 */
const AILN = ['얼어붙었다!', '감전됐다!', '불이 붙었다!'], AILS = ['얼음: 느려짐', '감전: 기술 늦음', '불: 계속 닳음'], foeEl = m => (MS[m.id] || MS.slime)[2];
function ailSet(e, m) {
  if (!stg() || S.st < 4 || P.hp <= 0 || m && m.atd && m.atd < .99) return;   /* 55판: 들어오며 하는 공격은 탈을 안 남긴다. 닿는 수가 늘며 탈까지 늘어 보통 판이 97.1에서 95.5%, 뒤 관문이 54에서 51%로 어려워졌었다 */ G.ailN = (G.ailN || 0) + 1; const L = AIL[e][0];
  if (e === 1) SK.forEach(s => { if (s && s.id >= 0) s.t = Math.max(s.t, 0) + AIL[1][1]; });
  G.ail = { k: e, t: L, L, nt: .5, bt: 0, pc: AIL[2][1] * fkR(S.st), m }; FX = FX.filter(f => f.k !== 'frzme'); if (!e) FX.push({ k: 'frzme', l: L, m: L, d: shOk() ? .3 : 0 }); if (!(G.t < (G.ailT || 0))) { G.ailT = G.t + .7; G.ail.sy = 1; } if (!shOk()) cel(FN[e], P.X, P.Y + 12, 190, { l: .5 }); snd(['ice', 'bolt', 'boom'][e], .3, 1.2);
}
const ailK = () => G.ail && G.ail.k === 0 ? AIL[0][1] : 1;
function ailTick(dt) { const a = G.ail; if (!a) return; if ((a.t -= dt) <= 0 || G.st !== 'fight' && G.st !== 'come' && G.st !== 'run') { G.ail = null; return; } if ((a.bt -= dt) <= 0) { a.bt = a.k === 2 ? .34 : .42; if (a.k === 2) cel('fire', P.X + rnd(-34, 34), P.Y + 8, 120, { l: .42 }); else if (a.k === 1) cel('bolt', P.X + rnd(-40, 40), P.Y + 10, 150, { l: .3, hk: 1.2 }); else bits(0, P.X + rnd(-30, 30), P.Y - rnd(40, 170), 1, .3, .6); } if (a.k === 2 && (a.nt -= dt) <= 0) { a.nt = .5; if (G.st === 'fight') hurt(0, a.m, 0, a.pc); } }
/* 처음 세 판은 배우는 곳이라 덜 아프고, 뒤로 갈수록 기술이 더 아프다(뒤 구간은 강화가 앞서 체력이 안 닳았다) */
/* 권장 전투력보다 셀수록 조금 덜 아프다(강화한 보람). 두 배 세도 0.8배, 바닥은 0.75배: 강화가 앞서도 기술은 아프다 */
let F10 = .92; const KDP = { B: .68, W: .75, D: 1.7, N: 1, R: 1.1, S: 2, E: 1 },   /* 31판: 사건 수를 줄인 뒤 30판의 어려움(이긴 판의 가장 낮은 체력)에 다시 맞춘 값. 재는 도구 kit/fix.py, 어디서 맞는지는 kit/src.py */ fkR = st => cl(Math.pow(recS(st) / Math.max(1, C.pw), .3), .75, 1.15) * (st === 10 ? F10 : 1),   /* 첫 관문(1-10)은 처음 만나는 벽: 순간 피해만 낮춘다(챗GPT 12-24: 체력보다 순간 피해를) */
   fkS = st => (st < 4 ? .4 : st < 6 ? .85 : st < 21 ? 1.08 : 1 + cl((st - 20) / 90, 0, .5)) * (KDP[kd(st)] || 1.15) * (st > 10 && kd(st) === 'N' ? FKT : 1) * fkR(st);
let FKT = 1.24;   /* 34판: 친구의 재주만큼 쉬워진 것을 보통 판(11판부터)의 붉은 예고로 맞춘다. 적 체력은 안 올린다(판이 늘어지고 자란 보람이 없어짐).
   잰 값(3,240싸움): 재주가 열린 상태 33판 96.8%, 안 맞추면 97.4~97.8%, 맞춘 뒤 96.8%. 재주가 하나도 안 열린 상태(24판부터 1,620싸움) 33판 95.2%, 맞춘 뒤 95.1%.
   24판부터 1.2배에 적 체력까지 올린 첫 안은 재주가 없는 손님을 91.2%로, 뒤 관문을 21%에서 13%로 떨어뜨려 버렸다(챗GPT가 재 보라고 해서 찾음) */
let GDK = [.4, .1], GDP = .35;
/* 보스마다 기술 셋: [이름, 모양, 값, 횟수] 모양: slam 큰 한 방 · volley 잇달아 · pool 발밑 웅덩이 · sum 부하 · drain 빨아들임 · shield 방패 · rage 폭주 */
const BSK = {
  spider: [['새끼 거미 떼', 'sum', 3], ['내려찍기', 'slam', .15], ['독 웅덩이', 'pool', .026]],
  reap: [['저승 낫 춤', 'volley', .052, 3], ['혼 빨아들이기', 'drain', .028], ['그림자 부르기', 'sum', 2]],
  golem: [['땅 뒤집기', 'slam', .17], ['용암 웅덩이', 'pool', .028], ['바위 방패', 'shield', .65]],
  drag: [['수정 숨결', 'volley', .041, 4], ['수정 갑옷', 'shield', .6], ['수정 비', 'volley', .029, 6]],
  grif: [['급강하', 'slam', .18], ['깃털 폭풍', 'volley', .034, 5], ['폭주', 'rage', .55]]
}, CSK = [['힘껏 내려치기', 'slam', .11]];
const bossKit = m => m.wkk && G.wq ? wkKit(m) : m.cap ? S.st > 4 && MS[m.id] ? lfKit(m.id) : CSK : BSK[m.id];
/* 비율 피해. 막기를 올렸으면 줄어든다 */
const BKD = { B: .8 };   /* 보스 판의 큰 기술 배수: 보스 판은 큰 기술이 다섯 번이라(다른 판은 한두 번) 한 방이 같으면 모두 합쳐 52%가 됐다(30판은 32%). 12-24 잼 */
function hitP(pc, m, big) { if (bxOn(m)) { const c = m.cast && m.cast.s; hurt(0, m, 1, big || !c ? bxP('slam', m) : bxP(c[1], m, c[1] === 'volley' ? c[3] : 1)); FX.push({ k: 'ring', X: P.X, Y: P.Y - 60, r: 240, c: '#ff4a3a', l: .3, m: .3 }); return; } const g = G.grd, k = (g && g.on ? GDK[g.pf ? 1 : 0] : 1) * fkR(S.st) * BKX * (stg() && BKD[kd(S.st)] || 1) * (g && !g.on ? tlGuard(m, big) : 1); if (g && g.on && !g.sd) { g.sd = 1; snd('eq', .5, g.pf ? 1.5 : 1.1); } hurt(0, m, big && k > .2, pc * k); FX.push({ k: 'ring', X: P.X, Y: P.Y - 60, r: big ? 240 : 150, c: '#ff4a3a', l: .3, m: .3 }); }
function cutSay(m) { if ((S.cutN = (S.cutN || 0) + 1) < 4) FX.push({ k: 'txt', t: '끊었다!', X: m.X + m.kx, Y: m.Y - m.h - 10, c: '#8dff9e', l: .8, m: .8 }); G.cutN = (G.cutN || 0) + 1; snd('eq', .4, 1.4); }

/* ── 36판: 멀리서 쏘는 적 ──
   잰 값(34판, 대표님만큼 키운 상태): 붉은 예고는 1분에 11.5번인데 정말 날아온 것은 2.7번. 나머지는 붙어 서서 준비하다 기사의 칼에 굳어 끊겼고, 예고할 때 거리의 가운데 값이 106(기사 키의 반)이라 날아오는 것이 안 보였다.
   챗GPT와 정함: 싸움, 버티기, 관문 판에만(모든 판에 넣으면 판의 맛이 같아진다) 뒷줄 한둘이 200~300 떨어져 서서 붉은 구슬을 쏜다. 보통 베기로는 안 끊기고, 쏘기 전에 쓰러뜨리거나 빼앗으면 사라진다. 구슬은 배속을 켜도 진짜 시간으로 SHF 초 날아온다
   SHK: 구슬 하나의 아픔(보통 붉은 예고에 견줌). 정말 맞는 횟수가 늘어난 만큼 낮춘다 */
/* SHK: 판 종류마다 구슬의 아픔(12-26 싸움 관문으로 맞춤: 다 .42 로 두었더니 버티기는 쉬운 판이 12에서 18%로 늘고 뒤 관문은 54에서 46%로 어려워졌다) */
let SHK = { N: .5, S: .75, W: .22 }, SHF = .7, SHX = [880, 940], SHC = [4, 5.2], SHG = [10, 13];   /* SHG: 누가 쏘든 다음 구슬까지(적이 저마다 세면 버티기에서 1분에 열 번 넘게 왔다) */
function shSet(L = MO) { if (!stg() || S.st < 4 || !SHK[kd(S.st)] || MO.some(m => m.sht && m.hp > 0)) return; const Q = L.filter(m => !m.boss && !m.el && !m.gold && !m.mini && !m.sig); if (Q.length < 2) return; const n = Q.length > 5 ? 2 : 1; Q.sort((a, b) => b.X - a.X).slice(0, n).forEach((m, i) => { m.sht = 1; m.sc = rnd(.5, 1.1) + i * 1.6; m.far = 1; m.X = SHX[i]; m.Y = GY + (n > 1 ? [-215, 195][i] : pick([-215, 195])); }); }
const shD = m => Math.abs(m.X + m.kx - P.X);
function shFire(m, e) { const T = SHF * spdX(), X0 = m.X + m.kx - m.h * .42, Y0 = m.Y - m.h * .5; m.rs = 0; m.at = 0; m.sq = 1; shGo(m); G.hdT = Math.max(G.hdT || 0, T + .35); G.orbT = T; G.fkH = (G.fkH || 0) + 1; G.shN = (G.shN || 0) + 1; snd('big', .3, 1.5); FX.push({ k: 'ring', X: X0, Y: Y0, r: 110, c: '#ff4a5e', l: .25, m: .25 }); FX.push({ k: 'orb', id: m.id, X0, Y0, r: 52, h: 60, l: T, m: T });
  later(T, () => { if (G.st !== 'fight') return; if (atHit(m, 1)) return; hurt((m.atd || 1) * EKV[0], m, 0, (m.atd || 1) * FKP[m.tr ? 1 : 0] * fkS(S.st) * FKX * (SHK[kd(S.st)] || .42)); shImp(m.id, P.X, P.Y, 0); G.tint = G.tint || ['255,70,60', .22]; G.shake = Math.max(G.shake, 16); ailSet(e, m); }); }
/* ── 37판: 몬스터마다 붙박이 공격 모양(챗GPT와 정함: 생김새를 보고 무엇이 올지 알 수 있게) ──
   전에는 잡몹 열셋의 붉은 예고가 모두 「발밑 붉은 원 → 맞음」 하나였고 그림과 색만 달랐다.
   d 돌진: 뒤로 물러서며 바닥에 붉은 길이 깔리고, 그 길로 달려와 들이받는다. 달려오기 전에 쓰러뜨리거나 기술로 굳히면 멈춘다. DSH = [물러서는 거리, 달리는 초, 아픔] */
/* a 범위: 큰 붉은 원이 땅에 먼저 깔리고 그 안에 셋이 잇달아 떨어진다. 셋을 모두 맞아도 전의 한 번과 같은 아픔 */
const dak = () => { const k = kd(S.st); return k === 'N' ? DAZ[Math.min(4, (S.st - 1) / 10 | 0)] : DAK[k] || 1; };
const FKD = { wolf: 'd', skel: 'd', knight: 'd', dino: 'd', slime: 'a', gobl: 'a', bat: 'a', garg: 'a' };
/* 차례마다 모양이 돌아가게: 바로 앞과 다른 모양을 먼저 고른다(체력이 가장 많은 놈만 고르면 돌진이 1분에 0.4번뿐이었다) */
const FKS = { a: 6, d: 11 }, /* 처음 만나는 때: 범위 1-6, 돌진 2-1(그 전에는 쏘기만) */ fkK = m => { const c = FKD[m.id]; return m.sht && shD(m) > 150 ? 'o' : m.el || m.boss || !c || S.st < FKS[c] ? '' : c; };
function fkPick(L) { const O = ['o', 'd', 'a'], i = O.indexOf(G.fkL || 'a'); for (let k = 1; k < 4; k++) { const c = O[(i + k) % 3], Q = L.filter(m => fkK(m) === c); if (Q.length) { G.fkL = c; return c === 'o' ? pick(Q) : Q.sort((p, q) => q.hp - p.hp)[0]; } } return L.sort((p, q) => q.hp - p.hp)[0]; }
function areaGo(m, w, e) {
  const X = cl(P.X, HX - 60, HX + 170) + 10, Y = cl(P.Y, GY - 90, GY + 120) + 6; brace(w + .75, X - 10, Y - 6); G.orbT = Math.max(G.orbT || 0, w + .3); m.rs = 1; m.stun = 0; FX.push({ k: 'zone', X, Y, r: 235, bk: 1, l: w + .5, m: w + .5, w });
  later(w, () => { m.fc = 0; m.rs = 0; if (G.st !== 'fight' || m.sig) return; if (m.hp <= 0) { G.fkD = (G.fkD || 0) + 1; G.show = Math.min(G.show || 0, .3); FX.forEach(f => { if (f.k === 'zone') f.l = Math.min(f.l, .2); }); return; } G.fkH = (G.fkH || 0) + 1; G.arN = (G.arN || 0) + 1; m.sq = 1; foeArt(); shGo(m); G.hdT = Math.max(G.hdT || 0, .95); const M0 = [m.X + m.kx, m.Y - m.h * .8], sh_ = shOk();
    [[-120, 18], [130, -26], [6, 6]].forEach(([dx, dy], i) => { const x1 = X + dx, y1 = Y + dy; if (sh_) shRain(m, M0, x1, y1, i); else FX.push({ k: 'drop', n: IM.fx_foe ? 'foe' : 'fire', q: 0, X: x1, Y: y1, l: .3, m: .3, d: i * .17, r: 74 }); later(i * .17 + .3, () => { if (G.st === 'fight' && atHit(m, 1, i === 2)) return; if (sh_) shImp(m.id, x1, y1, 0, { s: .95, soft: i < 2, n: 3 }); else { cel(IM.fx_foe ? 'foe' : 'fire', x1, y1 + 16, 270, { l: .55 }); FX.push({ k: 'ring', X: x1, Y: y1, r: 150, c: '#ff4a3a', l: .3, m: .3 }); } G.shake = Math.max(G.shake, 14); snd('boom', .28, 1.1 + i * .1); if (G.st !== 'fight') return; hurt((m.atd || 1) * EKV[0] / 3, m, 0, (m.atd || 1) * FKP[m.tr ? 1 : 0] * fkS(S.st) * FKX * ARH * dak() / 3); if (i === 2) { G.tint = G.tint || ['255,70,60', .22]; ailSet(e, m); } }); }); });
} let DSH = [330, .24, .8], ARH = .8, DAK = { N: 1, W: .2 }, DAZ = [.35, .7, .5, 1.3, .35];   /* DAZ: 보통 판은 열 판 구간마다(1~10판과 41판 뒤는 투지에 기대는 판이 31~34%, 11~20판과 31~40판은 이김 100%였다) */   /* DAK: 돌진과 범위의 아픔을 판 종류마다(12-26 싸움 관문: 다 1 로 두었더니 보통 97.0 → 95.6%, 뒤 관문 51.7 → 42.0%) */
const clamp_ = y => cl(y + 4, GY - 90, GY + 110);
/* 맞서기: 붉은 공격이 오는 동안 기사는 쫓아가지 않고 제자리에서 칼을 들고 기다린다. 쫓아가 붙으면 달려올 거리가 없어 돌진이 안 보였다(12-26 눈 검수) */
function brace(sec, bx, by) { G.show = Math.max(G.show || 0, sec + .45); P.act = { k: 'w', t: .4, bx, by }; P.jy = 0; P.dir = 1; }
function dshGo(m, w, e) { brace(w + DSH[1] * spdX(), HX - 40, clamp_(m.Y));  m.dsh = { t: 0, w, e, X0: m.X + m.kx, b: 0, u: 0 }; G.orbT = Math.max(G.orbT || 0, w + DSH[1] * spdX() + .1); m.rs = 0; m.stun = 0; FX.push({ k: 'lane', mo: m, l: w + .1, m: w + .1 }); }
function dshEnd(m) { m.dsh = null; m.fc = 0; m.rs = 0; G.show = Math.min(G.show || 0, .3); G.orbT = Math.min(G.orbT || 0, .1); }
function dshT(dt) {
  for (const m of MO) {
    const d = m.dsh; if (!d) continue; if (G.st !== 'fight' || m.sig || m.hp <= 0) { if (m.hp <= 0 && !d.b) G.fkD = (G.fkD || 0) + 1; dshEnd(m); continue; }
    if (!d.b) { if (d.t < .4) m.stun = 0; if (m.stun > 0) { cutSay(m); dshEnd(m); continue; } const p = cl(d.t / d.w, 0, 1), B = Math.min(P.X + DSH[0], CX + (W / 2 - 134) / BSL), X = d.X0 + (Math.max(d.X0, B) - d.X0) * ease(cl(p * 1.7, 0, 1)); m.kx = X - m.X; if (Math.random() < dt * 14 && p < .6) puff(X + 20, m.Y + 6, 1, 50, .4); if ((d.t += dt) >= d.w) { d.b = 1; d.X1 = X; d.Y0 = m.Y; G.fkH = (G.fkH || 0) + 1; G.dsN = (G.dsN || 0) + 1; (G.dsL = G.dsL || []).push(X - P.X); m.sq = 1; m.p0 = -9; snd('swing', .5, .7); snd('mon', .3, .8); } continue; }
    d.u += dt; const T = DSH[1] * spdX(), q = cl(d.u / T, 0, 1), X = d.X1 + (P.X + 100 - d.X1) * q * q; m.kx = X - m.X; m.Y = d.Y0 + (P.Y + 4 - d.Y0) * q; if (Math.random() < dt * 40) puff(X + 40, m.Y + 6, 1, 80, .5); if (shOk()) FX.push({ k: 'trl', foe: 1, i: shd(m).pj, X: X + 50, Y: m.Y - m.h * .46, w: m.h * 1.5, l: .2, m: .2 });
    if (q >= 1) { m.wait = Math.max(m.wait, .9); m.Yb = d.Y0; if (atHit(m)) { dshEnd(m); continue; } hurt((m.atd || 1) * EKV[0], m, 0, (m.atd || 1) * FKP[m.tr ? 1 : 0] * fkS(S.st) * FKX * DSH[2] * dak()); shGo(m); shImp(m.id, P.X + 24, P.Y, 0, { s: 1.12 }); puff(P.X + 50, P.Y + 8, 5, 130, .7); G.tint = G.tint || ['255,70,60', .22]; G.shake = Math.max(G.shake, 24); snd('boom', .35, 1.2); ailSet(d.e, m); dshEnd(m); }
  }
  for (const m of MO) if (m.Yb !== undefined && !m.dsh) { m.Y += (m.Yb - m.Y) * Math.min(1, dt * 3); if (Math.abs(m.Y - m.Yb) < 2) { m.Y = m.Yb; m.Yb = undefined; } }
}
/* 몬스터 한 마리가 기술을 준비한다(game.js 의 foeAct 가 부름) */
function foeCast(m, w0) {
  if (!w0) m.atd = 0; atPry(m); const w = w0 || FKW(S.st) * Math.max(1, spdX() / SPS[0]), e = foeEl(m),   /* 배속을 켜도 붉은 원이 화면에 머무는 실제 시간은 1배속과 같다(12-24: 1.5배속에서 보이는 것 없이 죽는다) */
   wf = { k: 'warn', fol: 1, r: m.boss ? 170 : 140, l: w, m: w }; m.nm = w + .5; m.wait = Math.max(m.wait, w + .15, FKC(S.st) * 2 + .7); m.sq = 1; m.fc = 1; shPrep(m, w); FX.push({ k: 'gth', foe: 1, mo: m, l: w, m: w });   /* 쉬는 시간은 보이는 길이가 아니라 본디 길이(끊을 수 있는 시간의 두 배)로 셈한다: 배속에서 예고가 길어져도 적이 덜 때리지 않게 */
   G.fkN = (G.fkN || 0) + 1; G.fkT = (G.fkT || 0) + w;
  const sh = m.sht && shD(m) > 150; if (sh) { m.rs = 1; m.stun = 0; FX.push({ k: 'chg', mo: m, r: 52, l: w, m: w }); }   /* 멀리서 쏘는 적: 입 앞에 구슬을 모은다. 그동안은 굳지 않는다 */
  const kc = fkK(m); if (!sh && kc === 'd') { FX.push({ k: 'aim', mo: m, l: w, m: w }); FX.push({ k: 'mark', mo: m, l: w, m: w }); snd('warn', .22, 1.35); return dshGo(m, w, e); }
  if (!sh && kc === 'a') { FX.push({ k: 'aim', mo: m, l: w, m: w }); FX.push({ k: 'mark', mo: m, l: w, m: w }); snd('warn', .22, 1.35); return areaGo(m, w, e); }
  FX.push(wf); FX.push({ k: 'aim', mo: m, l: w, m: w }); FX.push({ k: 'mark', mo: m, l: w, m: w }); snd('warn', .22, 1.35);
  /* 기를 반 넘게 모았으면 쓰러져도 기술은 날아온다(이미 던졌다). 끊으려면 굳혀야 한다. 반이 되기 전에 쓰러뜨리면 사라진다 */
  let o = null; later(Math.min(w * FGO, FKC(S.st)), () => {   /* 끊을 수 있는 시간은 보이는 길이와 따로 둔다: 예고를 길게 보여 줘도 싸움이 쉬워지지 않게 */
     if (m.hp > 0) o = { X: m.X + m.kx, Y: m.Y, h: m.h }; });
  later(w, () => {
    m.fc = 0; if (G.st !== 'fight' || m.sig) { wf.l = 0; m.rs = 0; return; } if (sh) { if (m.hp <= 0) { G.fkD = (G.fkD || 0) + 1; return; } return shFire(m, e); } if (m.hp <= 0 && !o) { wf.l = 0; G.fkD = (G.fkD || 0) + 1; return; } if (m.hp > 0 && m.stun > 0) { wf.l = 0; return cutSay(m); }
    if (m.pry) G.pryT = G.t + .42; if (m.hp > 0) foeSkill(m, .28); else if (!shStrike(m.id, o, .28, 0)) msk(m.id === 'rival' ? 'rival' : m.id, o, [usT()[0]], () => { }, .8, 1); G.fkH = (G.fkH || 0) + 1;
    later(.28, () => { if (G.st !== 'fight') return; if (atHit(m, 1)) return; hurt((m.atd || 1) * EKV[m.boss ? m.cap ? 1 : 2 : 0], m, m.boss, (m.atd || 1) * FKP[m.boss ? m.cap ? 2 : 3 : m.tr ? 1 : 0] * fkS(S.st) * FKX); FX.push({ k: 'ring', X: P.X, Y: P.Y - 60, r: 170, c: '#ff4a3a', l: .3, m: .3 }); G.tint = G.tint || ['255,70,60', .22]; ailSet(e, m); });
  });
}

/* 보스의 기술: 예고 → 발동 */
function castStart(m, s) {
  if (m.king) return;
  const [n, k, v, c] = s, hitK = k === 'slam' || k === 'volley' || k === 'pool', first = stg() && hitK && !S.bk1, w = k === 'sum' || k === 'shield' || k === 'rage' ? .9 : k === 'drain' ? .8 : first ? BK1 : 1.35; if (first) S.bk1 = 1;   /* 처음 보는 큰 기술은 예고가 길다: 보고 배우는 시간(2판의 대장) */ m.cast = { s, t: 0, L: w, go: 0, hp0: m.hp }; m.wait = Math.max(m.wait, w + 1); m.nm = 0; m.sq = 1; shPrep(m, w); m.jm = 0; FX.push({ k: 'gth', foe: 1, mo: m, l: w, m: w });
  G.bkN = (G.bkN || 0) + 1; (G.bkS = G.bkS || {})[n] = 1; if (!G.wq && !(m.cap && bsOn(m) && !tn3('csk', 2))) G.bsay = { n, t: 0, L: w + 1.1, id: m.id }; snd('warn', .55, .75); G.shake = Math.max(G.shake, 10); FX.push({ k: 'mark', mo: m, l: w, m: w, big: 1 });
  if (k === 'slam' || k === 'volley' || k === 'pool') { FX.push({ k: 'warn', fol: 1, r: k === 'slam' ? 210 : 150, l: w, m: w, big: 1 }); G.grd = { t: 0, L: w, on: 0, pf: 0, m }; }
  else if (k === 'drain') G.grd = null; if (bxOn(m)) bxCast(m, s);
}
function castEnd(m) {
  const c = m.cast, [n, k, v, cnt] = c.s, X = m.X + m.kx, Y = m.Y;
  if (bsOn(m) && !(k in { slam: 1, volley: 1, pool: 1, sum: 1, drain: 1, shield: 1, rage: 1 })) { G.grd = null; return bsGo(m, c.s); } if (bsOn(m)) bsRest(m);
  if (k === 'slam') { shSlam(m); later(.12, () => { if (G.st !== 'fight') return; hitP(v, m, 1); G.shake = Math.max(G.shake, 30); boomAt(P.X, P.Y - 60, 150, '#ff5a3a'); G.grd = null; }); m.cast = null; }
  else if (k === 'volley') { c.go = 1; c.n = cnt; c.nt = 0; if (!shOk()) foeSkill(m); }
  else if (k === 'pool') { G.pool = { t: 3.6, nt: .3, pc: bxOn(m) ? bxP('pool', m) / fkR(S.st) : v, m }; FX.push({ k: 'pool', fol: 1, id: m.id, r: 160, l: 3.6, m: 3.6 }); foeSkill(m, .24); G.grd = null; m.cast = null; }
  else if (k === 'sum') { const p = pick(RG[RI(S.st)].pool), ys = [-180, 190, -90, 120]; for (let i = 0; i < v; i++) { const a = mob(p[i % p.length], 540 + i * 90, GY + ys[i % 4], { ox: 300 + i * 40 }); a.hp = a.max = a.show = Math.round(m.max * .022); a.dm = .6; MO.push(a); } snd('mon', .5, .6); shine('#ff7a5a', X, Y - m.h * .5, m.h, .5); m.cast = null; }
  else if (k === 'drain') { c.go = 1; c.n = 5; c.nt = 0; c.hp0 = m.hp; }
  else if (k === 'shield') { m.arm = v; m.armT = 7; FX.push({ k: 'aura', mo: m, c: '#7fd0ff', l: 7, m: 7 }); snd('eq', .6, .7); if (!m.wkk) toast('보스의 방패! 빼앗으면 깨져요'); m.cast = null; }
  else if (k === 'rage') { if (!m.rg) { m.rg = 1; FX.push({ k: 'aura', mo: m, c: '#ff4a3a', l: 99, m: 99, rg: 1 }); G.tint = ['255,60,40', .35]; snd('big', .6, .7); toast('보스가 폭주해요! 서둘러요'); } m.cast = null; }
}
function castTick(m, dt) {
  const c = m.cast; c.t += dt; m.wait = Math.max(m.wait, .8); if (!c.go) { if (c.t > .55 && wkHit(m, c.s)) return wkBreak(m); if (bsAuto(m)) return; if (c.t >= c.L) castEnd(m); return; }
  if (c.s[1] in BXD && !(c.s[1] in { slam: 1, volley: 1, pool: 1, drain: 1 })) return bsCast(m, dt);
  const [n, k, v] = c.s;
  if (k === 'volley') { if ((c.nt -= dt) <= 0) { if (c.n-- <= 0) { m.cast = null; G.grd = null; if (bsOn(m)) bsRest(m); return; } c.nt = .34; FX.push({ k: 'warn', fol: 1, r: 110, l: .26, m: .26 }); shVol(m, n, c.n); later(.26, () => { if (G.st === 'fight' && m.hp > 0) hitP(v, m, 0); }); } }
  else if (k === 'drain') {
    if (!bsOn(m) && c.hp0 - m.hp > m.max * .03) { m.cast = null; stn(m, .8); m.stun = Math.max(m.stun, .8); return cutSay(m); }
    if ((c.nt -= dt) <= 0) { if (c.n-- <= 0) { m.cast = null; return; } c.nt = .5; hitP(v, m, 0); const h = Math.round(m.max * .012); m.hp = Math.min(m.max, m.hp + h); c.hp0 += h; FX.push({ k: 'suck', mo: m, l: .45, m: .45 }); shine('#c98bff', m.X + m.kx, m.Y - m.h * .5, m.h * .6, .3); }
  }
}
/* 싸우는 동안 날마다(game.js update 가 부름) */
function foeTick(dt) {
  bsMe(dt);   if (G.orbT > 0) G.orbT -= dt; if (!stg()) return; dshT(dt); ailTick(dt); const g = G.grd; if (g) { g.t += dt; if (g.m.hp <= 0) G.grd = null; }
  if (G.bsay && (G.bsay.t += dt) > G.bsay.L) G.bsay = null;
  const pl = G.pool; if (pl) { pl.t -= dt; if ((pl.nt -= dt) <= 0) { pl.nt = .5; hurt(0, pl.m, 0, pl.pc * fkR(S.st)); } if (pl.t <= 0 || pl.m.hp <= 0) G.pool = null; }
  for (const m of MO) {
    if (m.hp <= 0 || !m.boss) continue; if (m.armT > 0 && (m.armT -= dt) <= 0) m.arm = 0;
    G.bsT = (G.bsT || 0) + dt; bxTick(m, dt); if (m.cast) { castTick(m, dt); continue; } if (m.ox) continue; if (!m.cap && (m.bn || 0) < 3 && m.hp / m.max <= BTH[m.bn || 0]) { m.bn = (m.bn || 0) + 1; m.bq = 1; }   /* 체력 고비: 다음 사건은 꼭 보스의 큰 기술(사건 감독이 차례를 앞당긴다) */
  }
}
/* ── 31판 사건 감독: 한 번에 사건 하나. 빼앗을 수 있는 준비(S, 노란 검)와 못 빼앗는 기술(R: 잡몹의 붉은 예고, 보스의 큰 기술)이 번갈아 나오고, 사이에 EVG 초 쉰다 ──
   근거: 30판을 세어 보니 보통 판 30초에 신호 10번 + 예고 14번 = 24번(1.25초마다 하나)이라 빼앗는 장면이 서로 묻혔다(대표님 「보여지는 거 없이 팍팍 죽는다」).
   12-24 챗GPT와 합의: 보통 판 10번(노란 5, 붉은 5), 보스 판 14번(노란 6, 붉은 8). 시련, 모험, 순위 싸움은 옛 박자 그대로(game.js 의 G.sg) */
let EVG = 1.05, EVB = 1.4;   /* EVB(39판): 보스의 느린 보통 공격이 없어지자 큰 기술이 8% 잦아져서, 그만큼 사이를 벌린다 */
const evOn = () => G.show > 0 || G.orbT > 0 || MO.some(m => m.hp > 0 && (m.sig || m.fc || m.cast));
function evS() { const L = alive(); if (S.st === 1 && G.evN > 0 && !L.some(m => m.boss)) return 0; /* 첫 판은 파도마다 하나씩만 빼앗는다(친구 하나씩) */ if (!L.some(m => m.boss || m.el) && !G.rv && L.filter(m => !m.gold).length < 2) return 0; /* 돌아선 몬스터가 칠 적(곁의 적이나 뒷줄)이 있을 때만 */ if (!signal()) return 0; G.evK = 'S'; G.evN = (G.evN || 0) + 1; return 1; }
function evR() {
  if (S.st < 2) return 0;                                               /* 첫 판은 빼앗기 하나만 가르친다: 붉은 예고도 막기도 없다 */
  const b = MO.find(m => m.hp > 0 && m.boss && !m.ox && bossKit(m));
  if (b) { if (b.sig || b.stun > 0 || b.act) return 2; const L = bossKit(b); if (b.bi === undefined && wkOn() && !b.cap) b.bi = Math.max(0, L.findIndex(q => wkHit(b, q) && q[1] !== 'rage')); let s = L[(b.bi = b.bi || 0) % L.length]; if (s[1] === 'rage' && (b.rg || b.hp > b.max * .5)) s = L[++b.bi % L.length]; b.bi++; b.bq = 0; castStart(b, s); G.evK = 'R'; return 1; }
  const L = alive().filter(m => !m.gold && !m.sig && !m.act && !m.stun && !m.cast && Math.abs(m.ox) < 5); if (!L.length) return 0; foeCast(fkPick(L)); G.evK = 'R'; return 1;
}
function evTick(dt) {
  if (bsTick(dt)) return;
  if (evOn()) { G.evG = EVG * (S.st > 10 && MO.some(m => m.boss && m.hp > 0) ? EVB : 1) * (G.orbT > 0 ? .45 : 1) * (MO.some(m => m.hp > 0 && m.rg) ? .7 : 1); return; }
  /* 쏘는 적은 제 박자로 쏜다. 그래도 한 번에 사건 하나라는 차례는 지킨다(빼앗을 기회, 큰 기술, 다른 예고가 없을 때만) */
  for (const m of MO) if (m.sht && m.hp > 0 && !m.ox) m.sc -= dt;
  { const m = G.evK === 'S' && !(G.t < G.shG) && MO.find(m => m.sht && m.hp > 0 && m.sc <= 0 && !m.ox && !m.sig && !m.act && !m.cast && shD(m) > 150); if (m) { m.sc = rnd(...SHC); G.shG = G.t + rnd(...SHG) * (G.srv > 0 ? 1.3 : 1); m.stun = 0; G.fkL = 'o'; foeCast(m); G.evK = 'R'; return; } }   /* 구슬은 빼앗을 기회 바로 뒤의 차례(R)만 대신한다: 끼어들었더니 빼앗을 기회가 1분에 10.9에서 9.4번으로 줄었다(12-26, 챗GPT: 빼앗기를 먼저 두고 구슬을 늦출 것) */
  if (MO.some(m => m.hp > 0 && m.ch > 0)) { if ((G.sg -= dt) <= 0) { signal(); G.sg = .35; } return; }   /* 잇달아 오는 보스 공격은 쉬지 않고 이어진다 */
  if ((G.evG = (G.evG === undefined ? 1 : G.evG) - dt) > 0) return;
  const R1 = G.evK === 'S' || MO.some(m => m.hp > 0 && bxOn(m)) || MO.some(m => m.hp > 0 && m.bq), r = R1 ? evR() || evS() : evS() || evR();
  if (r !== 1) G.evG = .15;
}
/* 막기: 보스가 예고하는 동안 누른다. 끝에 가까울수록 좋다 */
function guardNow() { const g = G.grd; if (!g || g.on || G.st !== 'fight') return 0; g.on = 1; g.pf = g.L - g.t <= GDP ? 1 : 0; G.gdN = (G.gdN || 0) + 1; G.sb = 1; FX.push({ k: 'aura', me: 1, c: g.pf ? '#ffe14a' : '#8fd0ff', l: Math.max(.5, g.L - g.t + .6), m: Math.max(.5, g.L - g.t + .6) }); snd('eq', .6, g.pf ? 1.4 : 1); buzz(g.pf ? 40 : 20); FX.push({ k: 'txt', t: g.pf ? '딱 막았다!' : '막았다!', X: P.X, Y: P.Y - 230, c: g.pf ? '#ffe14a' : '#bfe9ff', l: .9, m: .9 }); return 1; }

const RPL = {}; function redPill(X, Y, w, h) { const id = 'red_' + Math.round(w) + '_' + Math.round(h); if (!RPL[id]) { x.save(); x.globalAlpha = 0; sl('red', 0, 0, w, h); x.restore(); const src = SC[id]; RPL[id] = mk(src.width, src.height, g => { g.drawImage(src, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff4f55'; g.fillRect(0, 0, src.width, src.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0); }); } x.drawImage(RPL[id], X, Y, w, h); }
/* 그리기: 예고 원, 느낌표, 웅덩이, 기운, 빨아들이는 줄 */
function fxFoe(f, p, q) {
  if (shOk() && (f.k === 'warn' || f.k === 'pool')) return fxWarn(f, p, q);
  if (f.k === 'warn' || f.k === 'pool') {
    const X = f.fol ? P.X : f.X, Y = (f.fol ? P.Y : f.Y) + 8, r = f.r, pool = f.k === 'pool', bl = .5 + .5 * Math.sin(G.t * (pool ? 9 : 24)), a = pool ? Math.min(1, q * 6, p * 8) : Math.min(1, p * 8);
    x.save(); x.translate(X, Y); x.scale(1, .42); x.globalAlpha = a * (.4 + .14 * bl); x.fillStyle = pool ? '#b02ad0' : '#ff2a2a'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
    x.globalAlpha = a * .68; x.beginPath(); x.arc(0, 0, r * (pool ? .7 + .08 * bl : Math.min(1, p * 1.03)), 0, 7); x.fill();
    x.globalAlpha = a; x.lineWidth = (f.big ? 10 : 7) + 9; x.strokeStyle = pool ? '#4a0f6a' : '#6a0a14'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.lineWidth = f.big ? 10 : 7; x.strokeStyle = pool ? '#e07aff' : '#ff5a4a'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.beginPath(); x.arc(0, 0, r - (f.big ? 10 : 7), 0, 7); x.stroke(); x.restore(); x.globalAlpha = 1; return 1;
  }
  if (f.k === 'mark') { const m = f.mo; if (m.hp <= 0) return 1; const s = (f.big ? 104 : 84) * (1 + .12 * Math.sin(G.t * 18)) * Math.min(1, p * 9); x.globalAlpha = Math.min(1, q * 8); ic('bstG', m.X + m.kx, m.Y - m.h - (f.big ? 100 : 118), s); x.globalAlpha = 1; return 1; }
  if (f.k === 'aim') return 1;   /* 67판: 붉은 화살촉도 없앰. 알리는 것은 느낌표 방패와 몸짓 */
  if (f.k === 'aim_') {
    const m = f.mo; if (m.hp <= 0) return 1; const X0 = m.X + m.kx, Y0 = m.Y - m.h * .5, X1 = P.X + (X0 > P.X ? 64 : -64), Y1 = P.Y - 76, D = Math.hypot(X1 - X0, Y1 - Y0), an = Math.atan2(Y1 - Y0, X1 - X0), n = cl(D / 84 | 0, 2, 7), a = Math.min(1, p * 6, q * 9); x.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const t = (G.t * 1.7 + i / n) % 1, z = 15 + 10 * p; x.save(); x.translate(X0 + (X1 - X0) * t, Y0 + (Y1 - Y0) * t); x.rotate(an); x.globalAlpha = a * Math.min(1, t * 5, (1 - t) * 5) * (.6 + .4 * p); x.beginPath(); x.moveTo(-z, -z); x.lineTo(z * .6, 0); x.lineTo(-z, z); x.lineTo(-z * .4, 0); x.closePath(); x.lineWidth = 8; x.strokeStyle = '#5a0a14'; x.stroke(); x.fillStyle = '#ff4a3a'; x.fill(); x.restore(); }
    x.globalAlpha = 1; return 1;
  }
  if (f.k === 'frzme') { const w = 250, r = J.fx_ice; x.globalAlpha = Math.min(.55, q * 4, p * 12); x.drawImage(IM.fx_ice, 1281, 1, 638, r[1] - 2, P.X - w / 2, P.Y + P.jy - w * r[1] / 640 + 14, w, w * r[1] / 640); x.globalAlpha = 1; return 1; }
  if (f.k === 'aura') { const m = f.mo, X = f.me ? P.X : m.X + m.kx, Y = f.me ? P.Y - 102 : m.Y - m.h * .5, w = f.me ? 124 : m.h * .62, h = f.me ? 140 : m.h * .66; if (!f.me && (m.hp <= 0 || !f.rg && !m.arm)) { f.l = 0; return 1; } x.globalAlpha = Math.min(1, q * 6, p * 10) * (.6 + .25 * Math.sin(G.t * 9)); x.strokeStyle = f.c; x.lineWidth = f.me ? 9 : 8; x.beginPath(); x.ellipse(X, Y, w, h, 0, 0, 7); x.stroke(); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= .35; x.drawImage(glow(f.c), X - w * 1.5, Y - h * 1.4, w * 3, h * 2.8); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return 1; }
  if (f.k === 'suck') { const m = f.mo, X0 = P.X, Y0 = P.Y - 110, X1 = m.X + m.kx, Y1 = m.Y - m.h * .55; x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const t = (p + i * .2) % 1, X = X0 + (X1 - X0) * t, Y = Y0 + (Y1 - Y0) * t - Math.sin(t * Math.PI) * 50, r = 26 * (1 - t * .5); x.globalAlpha = Math.sin(t * Math.PI) * .9; x.drawImage(glow('#c98bff'), X - r, Y - r, r * 2, r * 2); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return 1; }
  return 0;
}
/* 화면 위: 보스가 지금 쓰는 기술 이름(붉은 띠)은 보스 체력 막대 바로 밑에, 터질 때까지 남은 시간 줄과 함께 */
const foeHudY = T => T + (HN() ? 244 : 206) + 92;
function foeHud(T) {
  const b = G.bsay; if (!b || UI.p || UI.s || G.cut) return; const a = Math.min(1, b.t * 6, (b.L - b.t) * 4), w = 560, Y = foeHudY(T), sd = (1 - ease(Math.min(1, b.t * 5))) * 300, X = W - 14 - w + sd;
  x.globalAlpha = a; const h = SAY ? 76 : w * .245; if (!SAY) sl('plate', X - 30, Y - h * .42, w + 40, h * .84); x.drawImage(icon(b.id), X + (SAY ? 60 : 78), Y - (SAY ? 48 : 42), SAY ? 92 : 80, SAY ? 92 : 80); tb(b.n + '!', X + w / 2 + 44, Y - 4, SAY ? 58 : 46, '#fff', 'center', w - (SAY ? 180 : 240), '#7a0f14');
  const m = MO.find(m => m.boss && m.cast && !m.cast.go); if (m) { const k = cl(1 - m.cast.t / m.cast.L); bar(X + 150, Y + h / 2 - 8, w - 230, 14, k, k, '#ffe14a', '#ff7a2a'); } x.globalAlpha = 1;
}
/* 내가 걸린 탈: 내 체력 막대 왼쪽 위에 보석 그림과 한 줄 */
function ailHud(by) { const a = G.ail; if (!a || UI.p || UI.s) return; const X = 18, Y = by - 23, w = 300, al = Math.min(1, a.t * 5, (a.L - a.t) * 8); x.globalAlpha = al; G.ailR = [X, Y - 27, w, 54]; sl('pill', X, Y - 27, w, 54); ic('gem' + a.k, X + 36, Y, 46); bar(X + 66, Y - 8, w - 92, 16, a.t / a.L, a.t / a.L, FC[a.k], FD[a.k]); x.globalAlpha = 1;   /* 32판: 목표 줄(by - 150 ~ by - 52) 밑으로 내리고 조금 낮춤. 전에는 by - 66 부터라 목표 줄의 아래 14를 덮었다(탈에 걸린 장면을 찍어 보고 찾음) */
  /* 내가 당한 순간: 우리 편이 적에게 건 반응 글씨(색 글씨에 남색 테)와 헷갈리지 않게 흰 글씨에 붉은 테로 기사 발밑에 크게(반응 글씨는 머리 위라 서로 안 겹침) */
  const e = a.L - a.t - (shOk() ? .34 : 0); if (a.sy && e > 0 && e < .9 && !(CMO && (S.aiN = S.aiN || [0, 0, 0])[a.k] > 1)) { if (CMO && !a.cn) { a.cn = 1; S.aiN[a.k]++; } x.globalAlpha = Math.min(1, e * 9, (.9 - e) * 5); at(cl(sX(P.X), 230, W - 230), BY + (P.Y + 112) * BS - 30 * ease(Math.min(1, e * 1.6)), 1 + .9 * Math.max(0, 1 - e * 7), () => tb(AILN[a.k], 0, 0, 58, '#fff', 'center', 440, '#b0121e')); x.globalAlpha = 1; } }
