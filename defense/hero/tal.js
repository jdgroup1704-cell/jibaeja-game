'use strict';
/* ── 34판(12-25, 챗GPT와 상의): 친구의 재주. 별 셋이 된 친구는 하는 짓이 달라진다 ──
   잰 것(33판): 별이 오르면 몸이 커지고 세지기만 하고 하는 짓은 같았다. 데리고 다니는 셋이 13초에 다 차고 끝까지 같은 싸움.
   다른 게임(영상): Survivor.io 는 첫 별에 펫마다 새 기술 하나, 세븐나이츠 리버스는 여섯 단계 가운데 둘에만 새 효과(「전투당 1회」)를 붙이고 못 얻은 것은 자물쇠와 함께 미리 보인다.
   셋 다 「제자리에서 쏘던 친구가 자리를 박차고 뛰어든다」는 한 가지 모양. 판마다 한 번, 하는 일마다 하나, 판 싸움에만.
   떼에 강함: 적이 넷 넘을 때 쓴 기술 뒤에 적 한가운데로 뛰어들어 한 번 더 / 대장에 강함: 대장에게서 빼앗아 되쏠 때 대장 앞으로 뛰어들어 같이 / 지켜 줌: 막기를 못 누르고 대장의 큰 기술을 맞는 순간 기사 앞으로 뛰어들어 절반을 막음(직접 막으면 쓰지 않고 남는다) */
const TLN = ['한 번 더', '같이 되쏘기', '대신 막기'], TLT = ['한 번 더!', '같이 되쏘기!', '대신 막았다!'], TLD = ['적이 많으면 뛰어들어 한 번 더 때려요', '대장의 힘을 빼앗으면 같이 되쏴요', '큰 기술을 못 막으면 대신 막아 줘요'], TLS = 3;
/* TLV: [떼 재주의 피해(그 기술의 몇 배), 대장 재주의 피해(대장 최대 체력의 몫), 지킴 재주가 막는 몫], 처음 안(.6, .03)은 재 보니 떼 0.4~1.1%, 대장 0.5~1.2%밖에 못 깎아 보이기만 하는 것이었다(33판 칼바람과 같은 탈). 2.4 는 빼앗은 몬스터의 반격 한 번쯤, .05 는 저절로 빼앗아 되쏠 때의 덤과 같다: 「재주 한 번은 빼앗기 한 번어치」. 재는 도구 kit/dps34.py,
   TLG: 대장에게서 빼앗을 때 데리고 있는 대장형 친구가 같이 얻는 점수(씨앗 셋: 1점이면 16~18분, 2점이면 8~12분에 재주가 열림. 목표 15~30분이라 1점),
   TLA: 알아서 고르기가 재주 있는 친구에게 더 주는 점수(잰 값: 색이 맞는 친구에게 1.4점을 줘서, 재주가 열린 친구를 두고 별 둘인 친구를 12분 넘게 데리고 다녔다. 금빛 친구의 1.5점까지 합친 것보다 커야 한다) */
let TLV = [2.4, .05, .5], TLG = 1, TLA = 3, TLQ = .95;
const tlHas = id => rank(id) >= TLS, tlP = r => G.tlU && !(G.tlk || [])[r] && (!G.tlU[r] || G.t >= ((G.tlt || [])[r] || 0)) ? POW.find(p => !p.br && !(p.hd > 0) && !p.lp && p.in > .6 && MRL[p.id] === r && tlHas(p.id) && G.tlU[r] < tlMx(p.id)) : undefined;
/* 35판: 별 넷이면 한 판에 두 번(8초 넘게 띄워), 별 다섯이면 1.5배 세게. 별이 오르는 때는 안 앞당겼다(챗GPT 12-25). 전에는 별 넷과 다섯이 되어도 몸만 커졌다 */
const tlMx = id => rank(id) > 3 ? 2 : 1, tlZ = id => rank(id) > 4 ? 1.5 : 1, TL4 = ['한 판에 두 번 써요', '1.5배 세져요'];
/* 뛰어들기: p.lp = {t 지난 초, L 모두 몇 초, u 가는 데 몇 초, X, Y 가는 곳, z 커지는 배, r 하는 일} */
const tlK = q => Math.min(ease(cl(q.t / q.u)), 1 - ease(cl((q.t - q.L + .28) / .28))), tlPos = (p, X, Y) => { const q = p.lp, k = tlK(q); return [X + (q.X - X) * k, Y + (q.Y - Y) * k - (q.h ? 0 : Math.sin(k * Math.PI) * 70)]; };
function tlLeap(p, r, X, Y, L, u, z) { G.tlU[r]++; G.tlk[r] = 0; G.tlt[r] = G.t + 8; G.tlN = (G.tlN || 0) + 1; const [X0, Y0] = gPos(p); p.lp = { t: 0, L, u, X, Y, z, r }; p.a = 0; p.tag = 0; p.pop = 0; p.cd = Math.max(p.cd, L + .6); suck2(X0, Y0 - 60, X, Y - 60, isAu(p.id) ? '#ffd24a' : '#59d0ff'); snd('swing', .5, 1.25); }
/* 뛰어드는 길에 남는 빛 */
function suck2(X0, Y0, X1, Y1, c) { for (let i = 0; i < 5; i++) FX.push({ k: 'ring', X: X0 + (X1 - X0) * i / 4, Y: Y0 + (Y1 - Y0) * i / 4, r: 60 + i * 14, c, l: .26, m: .26, d: i * .025 }); }
/* 뛰어드는 자리는 싸우는 줄보다 한 걸음 앞(화면 아래쪽): 기사와 적에 묻히지 않게(12-25 사진: 적 한가운데에 내려 놓으니 기사에게 가려 안 보였다). 그동안은 다른 친구와 저절로 기술도 쉰다(G.show) */
const tlY = y => cl(y + 88, GY + 60, GY + 150);
/* 이름이 뜨는 높이: 발밑. 탈에 걸린 글씨(「불이 붙었다!」, 기사 발밑 0.9초)가 떠 있으면 그 밑으로 비킨다(12-25 사진: 두 글씨가 겹쳤다) */
const tlLY = p => { const Y = gPos(p)[1] + 22, a = G.ail; return a && a.sy && a.L - a.t < .9 ? Math.max(Y, P.Y + 64 + 38 / BS + 30) : Y; };
/* 떼에 강함 */
/* 35판: 정예 소굴은 적이 셋일 때부터, 쓰러뜨릴 적을 기다리지 않고 뛰어든다. 잰 값(120싸움씩, 힘 1배와 1.4배): 전에는 재주가 38~51%에서만 나왔다. 떼 친구가 기술을 쓸 때 적이 넷 이상인 때가 정예는 19%뿐이라서(습격은 88%). 다른 판은 그대로 */
const tlEl = () => stg() && kd(S.st) === 'E', tlMin = () => tlEl() ? 2 : 3;
function tlMore(p, v) {
  if (tlP(0) !== p) return; G.tlk[0] = 1; later(.62, () => afterShow(() => {
    const T = foeT(); if (T.length < 2 || p.lp || !POW.includes(p)) { G.tlk[0] = 0; return; }   /* 그사이 적이 쓰러졌으면 다음 파도에 쓴다 */
    if (stg() && !isB(S.st) && !tlEl() && !T.some(q => !q.m.sig && !q.m.boss && q.m.hp < v * TLV[0] * C.a * .85 * (q.m.fc ? .5 : 1)) && (G.tlW = (G.tlW || 0) + 1) < 3) { G.tlk[0] = 0; return; }   /* 한 마리라도 쓰러뜨릴 수 있을 때 뛰어든다(두 번까지만 기다린다: 네 번까지 기다리면 발동률이 37~63%로 떨어졌다). 잰 값: 아무 때나 쓰면 한 마리라도 쓰러뜨린 판이 12~74%로 들쭉날쭉했다. 챗GPT 기준 50%. 보스와 관문은 떼로 나올 때가 서너 번뿐이라 안 기다린다 */
    const cx = T.reduce((s, t) => s + t.X, 0) / T.length, X = cl(cx + 20, 320, 700), Y = tlY(P.Y); calm(); G.show = Math.max(G.show || 0, TLQ); tlLeap(p, 0, X, Y, 1.25, .2, 1.5);
    later(.24, () => { if (G.st !== 'fight') return; const t = foeT(); p.a = .8; G.shake = Math.max(G.shake, 26); snd('big', .5, 1.1); FX.push({ k: 'ring', X, Y: Y - 10, r: 330, c: FC[MEL[p.id]], l: .4, m: .4 }); rayb(FC[MEL[p.id]], X, Y - 70, 420, .4); msk(p.id, { X, Y, h: gH(p) * 1.5 }, t, q => { if (q.m.fc) q.m.ir = Math.max(q.m.ir || 0, G.t + .05); dmg(q.m, v * TLV[0] * tlZ(p.id)); }, 1.3);   /* 붉은 예고를 준비하는 적은 움찔하지 않게(예고가 끊기면 볼 것이 준다) */ });
  }));
}
/* 대장에 강함: 검으로 되쏘는 바로 뒤 */
function tlBoss(m) {
  const p = m.boss && tlP(1); if (!p) return; G.tlk[1] = 1; G.show = Math.max(G.show || 0, 1.3); later(.3, () => {
    if (m.hp <= 0 || G.st !== 'fight' || p.lp || !POW.includes(p)) { G.tlk[1] = 0; return; } const X = m.X + m.kx - m.h * .34 - 70, Y = tlY(Math.max(m.Y, P.Y)); calm(); tlLeap(p, 1, X, Y, 1.25, .2, 1.4);
    later(.24, () => { if (m.hp <= 0 || G.st !== 'fight') return; p.a = .8; G.shake = Math.max(G.shake, 30); snd('big', .55, 1); rayb(FC[MEL[p.id]], m.X + m.kx, m.Y - m.h * .5, 420, .45); msk(p.id, { X, Y, h: gH(p) * 1.4 }, [{ X: m.X + m.kx, Y: m.Y, h: m.h, m }], q => G.trial ? dmg(q.m, SSV * .75 * TNK * C.sk * C.ct * tlZ(p.id), 1) : dmg(q.m, q.m.max * TLV[1] * tlZ(p.id), 1, 0, 1), 1.5); });   /* 시련의 대장은 체력이 끝이 없어 「최대 체력의 몫」을 못 쓴다: 저절로 빼앗아 되쏘는 한 방과 같은 셈으로 */
  });
}
/* 지켜 줌: 막을 수 있는 큰 기술(내려찍기, 잇달아 때리기)을 안 막고 맞는 순간. 잇달아 때리는 기술은 그 한 번이 끝날 때까지 */
function tlGuard(m, big) {
  const g = G.tlg; if (g && g.m === m && (g.c ? m.cast === g.c : G.t < g.u)) { FX.push({ k: 'ring', X: P.X + 60, Y: P.Y - 80, r: 170, c: '#8fe6a8', l: .3, m: .3 }); return 1 - TLV[2] * g.z; }
  const p = tlP(2); if (!p) return 1; G.tlg = { z: Math.min(1.5, tlZ(p.id)), m, c: m.cast, u: G.t + (stg() ? .3 : 1.1) }; tlLeap(p, 2, P.X + 104 * (P.dir || 1), P.Y + 26, m.cast ? Math.min(2.6, .9 + (m.cast.n || 0) * .34) : 1.1, .07, 1.4); G.stop = Math.max(G.stop, .1); snd('eq', .7, .9); buzz(30);
  FX.push({ k: 'aura', me: 1, c: '#8fe6a8', l: .9, m: .9 }); FX.push({ k: 'ring', X: P.X + 70, Y: P.Y - 80, r: 260, c: '#8fe6a8', l: .4, m: .4 }); shine('#8fe6a8', P.X + 60, P.Y - 90, 300, .5); return 1 - TLV[2] * G.tlg.z;
}
/* 35판: 던전, 탑, 시련, 결투장에도 친구 셋과 재주가 같이 간다. 거기에는 예고한 큰 기술이 없으니 「대신 막기」는 내 체력이 60% 밑일 때 맞는 대장의 공격을 1.1초 동안 절반으로 */
const sdMate = () => { if (S.tm || S.dex) tmSet(0, 0, 1); if (G.dun && G.dun.k === 'arena') POW = POW.filter(p => !p.br); rvInit(); }, tlSide = m => !stg() && m && m.boss && P.hp < C.hp * .6 ? tlGuard(m, 1) : 1;
/* ── 35판: 결투 상대도 제 친구 셋을 데려온다 ──
   잰 값(34판, 16상태 × 12번): 힘이 같은 상대에게 100%, 1.2배 센 상대에게도 96%를 이겨 겨루는 맛이 없었다. 챗GPT와 정함: 양쪽에 같은 친구 효과와 같은 셈을 쓰고, 힘이 같으면 45~55%.
   RVV: 상대 친구가 한 번 쓸 때 내가 닳는 몫 = 내 친구의 같은 기술이 상대 체력에서 깎는 몫 × (상대 전투력 / 내 전투력)의 0.6제곱(hurt 의 결투장 셈과 같은 제곱) */
const RVS = [[930, -196], [968, 24], [920, 214]];
function rvBot(i, r) { const L = MN.filter(k => !BSM[k]), n = (S.tm || []).length ? Math.round(S.tm.reduce((s, k) => s + rank(k), 0) / S.tm.length) : 1, o = []; for (let q = 0; q < 3; q++) { const P_ = L.filter(k => MRL[k] === q && !o.some(v => v[0] === k)); o.push([P_[(i * 5 + q * 3) % P_.length], cl(n + (r > 1.1 ? 1 : r < .85 ? -1 : 0), 1, 5), 0]); } return o; }
function rvInit() { G.rvm = null; G.rvu = [0, 0, 0]; G.rvg = 0; if (!G.dun || G.dun.k !== 'arena' || !(S.tm || []).length) return; const m = (G.dun.o.c.m || []).filter(q => MB[q[0]] && MRL[q[0]] !== undefined).slice(0, 3), L = m.length ? m : rvBot(G.dun.o.name.length + G.dun.o.lv, G.dun.o.pw / C.pw); G.rvm = L.map(([id, r, g], i) => ({ id, r: MRL[id], n: r, lv: LVS[Math.max(1, Math.min(5, r))], g, X: RVS[i][0], Y: GY + RVS[i][1], t: rnd(0, 2), cd: rnd(1, 2.4), a: 0 })); }
const rvBoss = () => MO.find(m => m.id === 'rival' && m.hp > 0), rvK = () => Math.pow(G.dun.o.pw / C.pw, RVP);
function rvHit(v, m, big) { if (G.st !== 'fight' || m.hp <= 0) return; hurt(v / KB_ / rvK(), m, big); }   /* hurt 의 결투장 셈이 KB_ 와 힘의 비를 다시 곱한다 */
function rvT_(dt) {
  if (!G.rvm || G.st !== 'fight') return; const m = rvBoss(); if (!m) return;
  for (const p of G.rvm) {
    p.t += dt; p.a = Math.max(0, p.a - dt); if (p.lp) { if ((p.lp.t += dt) >= p.lp.L) p.lp = null; continue; }
    /* 상대의 재주도 판마다 한 번: 대장에 강한 친구는 뛰어들어 되쏘고, 지키는 친구는 상대가 60% 밑일 때 1.1초 동안 대신 막는다 */
    if (p.n >= TLS && G.rvu[p.r] < (p.n > 3 ? 2 : 1) && G.t >= (p.nt || 0) && !(G.show > 0) && (p.r === 1 && m.hp < m.max * .75 || p.r === 2 && m.hp < m.max * .6)) { G.rvu[p.r]++; p.nt = G.t + 8; const gd = p.r === 2; p.lp = { t: 0, L: 1.25, u: .2, X: gd ? m.X + m.kx - 120 : P.X + 150, Y: tlY(P.Y), z: 1.4 }; snd('swing', .5, 1.1); if (gd) { G.rvg = G.t + 1.1; FX.push({ k: 'ring', X: p.lp.X, Y: p.lp.Y - 80, r: 240, c: '#ff7a6a', l: .4, m: .4 }); } else later(.24, () => { p.a = .8; msk(p.id, { X: p.lp ? p.lp.X : p.X, Y: p.Y, h: HG[p.id] * 1.2 }, [usT()[0]], () => { }, 1.2, 1); later(.12, () => rvHit(TLV[1] * (p.n > 4 ? 1.5 : 1) * rvK(), m, 1)); }); continue; }
    if ((p.cd -= dt) > 0 || G.show > 0) continue; p.cd = rnd(...MCD); p.a = .8; p.tag = .9;
    later(.32, () => { if (G.st !== 'fight' || m.hp <= 0) return; const v = MRV[p.r] * (1 + .45 * (p.lv - 1)) * C.sk * (p.r === 1 ? 7 : 1) * auR() * C.a * C.bd / (C.pw * kaX()); if (p.r === 2) m.hp = Math.min(m.max, m.hp + m.max * .003 * p.lv); msk(p.id, { X: p.X, Y: p.Y, h: HG[p.id] * .92 }, [usT()[0]], () => { }, .75, 1); later(.24, () => rvHit(v * rvK(), m)); });
  }
}
function drawRv(p) { const q0 = p.lp, k = q0 ? tlK(q0) : 0, X = p.X + (q0 ? (q0.X - p.X) * k : 0), Y = p.Y + (q0 ? (q0.Y - p.Y) * k - Math.sin(k * Math.PI) * 70 : 0), h = HG[p.id] * (HG[p.id] > 240 ? .62 : .92) * (1 + .16 * (p.lv - 1)) * (1 + (q0 ? .4 * k : 0)), q = p.a > 0 ? 1 - p.a / .8 : -1, fl = MFL(p.id) ? MFL(p.id) + Math.sin(p.t * 5) * 8 : 0; shadow(X, Y - 1, h * .36, .3); curseFoot(X, Y, h); ghost(p.id, X - (q >= 0 ? Math.sin(q * Math.PI) * 60 : 0), Y - fl, h, q, p.t, 1, 0, !!p.g); }
/* 대장에게서 빼앗으면 데리고 있는 대장형 친구도 같이 자란다: 대장형은 앞쪽 보스이거나 첫 지역 몬스터가 많아 다시 만날 일이 적어, 첫날 40분 동안 별 셋이 안 됐다(잰 값: 점수가 12~22점에서 멈춤) */
function tlGrow(m, id) {
  if (!HN() || !stg() || !m.boss) return; const k = (S.tm || []).find(v => MRL[v] === 1); if (!k || k === id) return; const r0 = rank(k), p = POW.find(p => p.id === k && !p.br); S.dex[k] = (S.dex[k] || 0) + TLG; if (p) later(.9, () => { p.pop = .8; });
  if (rank(k) > r0) later(1.4, () => mateGot(k, null, 2)); else if ((S.tlG = (S.tlG || 0) + 1) <= 3) later(1.4, () => { if (!UI.p && !UI.s) toast('대장의 힘을 ' + MNAME[k] + '도 나눠 받았어요!'); });
}
/* 재주가 열린 순간: 하는 일마다 평생 한 번 큰 카드(검이 자란 카드와 같은 틀). 한 판에 하나씩 */
/* 검이 자란 카드가 먼저다: 기다리던 재주 카드는 물러나 다음 판에 다시 나온다(같은 자리라 한 판에 하나. 12-25 검 관문이 찾음: 재주 카드가 기다리는 동안 검의 알림이 밀렸다) */
const tlBack = () => { if (!HQ.some(q => q[0] === 'swu' && q[1].tl)) return; HQ = HQ.filter(q => !(q[0] === 'swu' && q[1].tl)); };
const swuQ = () => !!G.swu || HQ.some(q => q[0] === 'swu');
function tlChk() {
  const s = S.tlS || (S.tlS = [0, 0, 0]); if (G.swu && G.swu.tl && !s[G.swu.r]) { s[G.swu.r] = 1; save(); }   /* 카드가 정말로 뜬 순간에 「봤다」고 적는다: 기다리는 동안 게임을 꺼도 다음에 다시 나온다(챗GPT 12-25) */
  const f = S.tl4 || (S.tl4 = [0, 0, 0]); if (G.swu && G.swu.tl && G.swu.z && f[G.swu.r] < G.swu.z) { f[G.swu.r] = G.swu.z; save(); }   /* 아래 돌아가기보다 먼저 적는다: 뒤에 두었더니 한 번도 안 적혀 카드가 판마다 다시 떴다(12-26 로봇 기록이 찾음) */
  if (!HN() || !stg() || first1() || swuQ() || !S.tm) return;
  /* 별 넷과 다섯도 하는 일마다 평생 한 번 큰 카드. S.tl4: 하는 일마다 본 별(0, 4, 5) */
  { for (let r = 0; r < 3; r++) { const id = s[r] && S.tm.find(v => MRL[v] === r && rank(v) > 3 && rank(v) > f[r]); if (!id) continue; const v = { tl: id, r, z: rank(id), t: 0 }; if (!hold('swu', v, MNAME[id] + '의 재주가 자랐어요! 별 ' + v.z)) G.swu = v; snd('open', .5); buzz(60); return; } }
  for (let r = 0; r < 3; r++) { const id = !s[r] && S.tm.find(v => MRL[v] === r && tlHas(v)); if (!id) continue; const v = { tl: id, r, t: 0 }; if (!hold('swu', v, MNAME[id] + '의 새 재주! ' + TLN[r])) G.swu = v; snd('open', .5); buzz(60); return; }
}
/* 친구 창의 재주 줄: 별 셋이 되기 전에는 자물쇠와 함께 미리 보인다 */
function tlRow(id, X, Y, w) { const r = MRL[id], on = tlHas(id); sl('row', X, Y, w, 112); if (on) star(X + 52, Y + 56, 26, YE); else ic('lock', X + 52, Y + 54, 58); tb('재주 「' + TLN[r] + '」', X + 98, Y + 36, 34, on ? YE : '#a9bdf0', 'left', w - 400); tl(TLD[r], X + 98, Y + 78, 29, on ? '#fff' : '#a9bdf0', 'left', w - 120); tb(!on ? '별 3' : rank(id) < 4 ? '별 4면 두 번' : rank(id) < 5 ? '별 5면 1.5배' : '다 자랐어요', X + w - 30, Y + 36, 30, on ? '#bfe9ff' : '#a9bdf0', 'right'); }
