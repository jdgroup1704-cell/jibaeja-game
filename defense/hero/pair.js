'use strict';
/* ── 58판: 잇달아 덤비기 ──
   재 보니 필요한 힘 딱 1배인 손님에게 닿는 일반 몬스터의 공격은 1분에 3.5번뿐이었다. 적이 여럿 서 있어도 하나씩만 움직이고 나머지는 구경했다.
   이제 적이 들어오며 덤비는 파도마다, 0.4~0.6초 뒤에 다른 방식의 적이 이어서 덤빈다(동시에 때리지 않는다. 챗GPT: 숫자만 늘리면 그냥 바빠진다). 대신 한 방을 낮춰 한 판에서 잃는 체력 합은 그대로 둔다.
   처음에는 파도 가운데의 차례(evR)에 붙였는데, 그때는 이미 한 마리만 남아 이어 덤빌 적이 없었다(열 판에 한 번). 빼앗을 기회의 차례는 안 건드린다. 스위치 PRO = 0 */
let PRO = 1, PRE = 1, PRG = [.42, .6], PRD = { N: .28, R: .3, E: .4, D: .4, W: .5 };
let prOn = () => PRO && stg() && S.st > 10 && !!PRD[kd(S.st)];
const prK = () => prOn() ? PRD[kd(S.st)] : 1;
const prOk = m => m.hp > 0 && !m.boss && !m.gold && !m.mini && !m.sig && !m.act && !m.cast && !m.fc && Math.abs(m.ox) <= ATX + 260;
function prNext(a, w) {
  if (!prOn() || (G.prN = (G.prN || 0) + 1) % PRE) return; const c = fkK(a);
  later(rnd(PRG[0], PRG[1]), () => { if (G.st !== 'fight' && G.st !== 'come' || TN.some(o => !o.go) || P.act && P.act.k === 'c') return; /* 빼앗는 장면은 안 끊는다. G.show 는 보지 말 것: 첫 적의 준비도 장면으로 잡힌다 */ const Q = MO.filter(m => m !== a && prOk(m)); if (!Q.length) return; const b = Q.find(m => fkK(m) !== c) || Q.find(m => m.id !== a.id) || Q[0]; b.stun = 0; b.atd = a.atd; foeCast(b, w); b.nm = 0; b.pr2 = G.t + w + .9; /* 이름표는 앞의 적만: 글이 둘 뜨면 읽을 것만 는다 */ G.prH = (G.prH || 0) + 1; });
}
