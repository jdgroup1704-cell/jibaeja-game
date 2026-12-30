'use strict';
/* ── 71판: 오늘의 사냥 ──
   12-29 05:39 대표님 「오래 살아남을 게임. 올 이유가 있어야 하고 변화가 있어야 하고」, 04:26 「뺏는 거 몬스터도 그냥 단순 펫 같은데. 활용 가치를」.
   날마다 우두머리와 규칙이 바뀐다(여덟 날에 한 바퀴). 규칙마다 잘 듣는 힘(wear.js 여섯 갈래)이 다르다. 모은 몬스터 가운데 알맞은 친구를 태우고 간다.
   챗GPT와 정함: 누구나 깰 수 있고 알맞은 힘은 20~25% 빠르게(30%는 안 넘게) / 한 갈래에 좋은 사냥은 둘까지 / 손으로 하는 사람이 할 일은 새 조작이 아니라 빼앗기 하나 / 세기는 그날 처음 연 때로 못 박는다(세지면 그날 바로 쉬워진다) / 보상권은 하루 하나, 석 장까지, 놓친 사냥은 이틀 뒤까지 다시 / 도둑의 밤이 주던 것을 한 번에 다 준다.
   조사(조사표_오늘의사냥_1229.md): AFK 저니 꿈의 영역(보스 여덟이 날마다), 뒤틀린 왕국(차례를 미리), 섀도 오브 워(약점에 맞는 부하). 견주기 스위치 QYO = 0 이면 도둑의 밤 */
let QYO = 1, QYH = 3.6, QYC = 1.7, QYA = .235;   /* QYH 우두머리 체력, QYC 대장 몸집의 우두머리는 거기에 곱, QYA 우두머리 공격 */
const QYN = 6, QYT = 3, QYE = 5;   /* 열리는 판, 보상권 가장 많이, 인장 하나에 드는 횟수 */
/* [이름, 우두머리, 좋은 갈래, 규칙 한 줄, 좋은 까닭 한 줄, 빼앗으면, 배경(RG), 색, 상태 이름(막힘, 열림)] */
const QYD = [
  ['하늘 사냥', 'grif', 3, '날고 있을 때는 칼이 잘 안 닿아요', '멀리서 세 번 맞히면 떨어져요', '날개 힘을 빼앗으면 바로 떨어져요', 4, '#8fdcff', '날고 있어요', '떨어졌다!'],
  ['돌 껍질 사냥', 'golem', 2, '껍질 여섯 조각을 깨야 아파해요', '바위 주먹은 한 대에 한 조각을 깨요', '빼앗으면 두 조각이 한꺼번에 깨져요', 2, '#ffb45a', '껍질', '껍질이 깨졌다!'],
  ['거미 떼 사냥', 'spider', 1, '새끼가 살아 있으면 어미가 단단해요', '큰 칼바람은 새끼를 한꺼번에 쓸어요', '빼앗으면 새끼가 어미에게 덤벼요', 0, '#c9a0ff', '새끼', '지금이에요!'],
  ['방패 사냥', 'knight', 0, '열두 번을 맞아야 방패가 부서져요', '발톱은 한 번에 두세 대를 때려요', '빼앗으면 방패가 크게 금 가요', 4, '#9fd0ff', '방패', '방패가 부서졌다!'],
  ['어둠 사냥', 'reap', 4, '어둠 속에서는 잘 안 맞아요', '숨결이 닿으면 어둠이 걷혀요', '빼앗으면 어둠이 한참 걷혀요', 1, '#b98cff', '어두워요', '보인다!'],
  ['물웅덩이 사냥', 'slime', 5, '작은 것을 치면 물을 타고 번져요', '퍼지는 힘은 물을 두 배로 차오르게 해요', '빼앗으면 물이 바로 터져요', 3, '#5ac8ff', '물', '물이 터졌다!'],
  ['쌍둥이 사냥', 'garg', 1, '둘이 번갈아 보호막을 둘러요', '둘을 한 번에 베면 보호막이 깨져요', '빼앗으면 보호막이 둘 다 꺼져요', 0, '#ffd86a', '보호막', '보호막이 꺼졌다!'],
  ['독 안개 사냥', 'shroom', 3, '독주머니가 안개를 뿜어 체력을 깎아요', '멀리 쏘기는 뒤의 독주머니부터 맞혀요', '빼앗으면 독주머니가 터져요', 3, '#a8e85a', '독주머니', '안개가 걷혔다!']];
const qyDay = () => Math.floor((Date.now() + 9 * 36e5) / 864e5), qyK = d => (d * 5 + 3) % 8, qyIn = () => G.dun && G.dun.k === 'prey' ? G.qy : null;
/* 그날의 상태: d 오늘, lv 그날 처음 연 때의 가장 먼 판(세기), tk 보상권, n 보상을 받은 횟수, st 도장, gt 이틀 안에 보상을 받은 날, sl 인장 */
function qyS() { qyFix(); const d = qyDay(), s = S.qy || (S.qy = { d: d - 1, lv: S.best, tk: 0, n: 0, st: {}, gt: [], sl: 0 }); if (s.d < d) { s.tk = Math.min(QYT, s.tk + d - s.d); s.d = d; s.lv = S.best; s.gt = s.gt.filter(q => q > d - 3); if (S.nt && S.nt.al) s.al = 1; } return s; }
const qyOpen_ = () => QYO && S.best > QYN, qyLeft = () => qyOpen_() && qyS().tk > 0 && [0, 1, 2].some(i => !qyS().gt.includes(qyDay() - i)), qyDot = () => qyOpen_() && qyS().tk > 0 && !qyS().gt.includes(qyDay());
/* 세기: 보스 판(10의 배수)의 값에 그날 못 박은 판의 힘을 맞춘다 */
const qySt = lv => Math.max(10, Math.floor(lv / 10) * 10), qyGood = k => ownL().filter(id => WRF[id] === QYD[k][2]);
/* ── 들어가기 ── wr 은 이 사냥에서만 태우는 친구 */
function qyGo(d, id) {
  if (!qyOpen_()) return snd('no', .3), toast(SN_(QYN) + ' 을 깨면 열려요'); const s = qyS(), k = qyK(d), D = QYD[k]; UI.s = ''; UI.p = ''; save(); const w0 = S.qyB = [S.wr, (S.tm || []).slice()]; if (id) { if (!S.tm.includes(id)) { if (S.tm.length < 3) S.tm.push(id); else S.tm[2] = id; } S.wr = id; }
  goD({ k: 'prey', lv: s.lv, p: [3, 4, 0, 1, 5][D[6]], t: D[0] }, qySt(s.lv), 1); G.qy = { k, d, id: S.wr, w0, u: 0, c: 0, op: 0, n: 0, t: 0, hit: 0, tl: 0, cd: 2.2 }; tmSet(); G.wrT = 0; plog('py', [k, WRF[id] === D[2] ? 1 : 0]);
}
function qyWave() {
  G.wave++; const q = G.qy, k = q.k, D = QYD[k], id = D[1], cap = !BSM[id], f0 = foe(S.st), f1 = foe(G.dun.lv), up = f1.hp / f0.hp, mk = (X, dy, z) => { const m = mob(id, X, GY + 30 + dy, { boss: 1, cap: cap ? 1 : 0, ox: 380 }); m.hp = m.max = m.show = Math.round(m.hp * up * QYH * (cap ? QYC : 1) * z); m.dm = QYA * f1.at / f0.at; m.qy = 1; return m; };
  MO = k === 6 ? [mk(560, -125, .56), mk(700, 112, .56)] : [mk(id === 'grif' ? 676 : 640, 0, 1)]; q.mx = MO[0].max; if (k === 2 || k === 5) qyKids(); if (k === 7) qySacs(); if (k === 1) q.c = 6; if (k === 3) q.c = 12; if (k === 6) { MO.forEach(m => { m.h *= .8; m.z *= .8; m.y0_ = m.Y; }); MO[0].shp = 1; } snd('big', .5, .9); G.shake = 14; G.bossIn = { id, t: 0, n: D[0] }; G.dk = 2; bgm('boss'); G.sg = 1.2; G.st = 'come';
}
const qyMain = () => MO.filter(m => m.qy && m.hp > 0), qySub = () => MO.filter(m => m.pk_ && m.hp > 0);
function qyKids() { const q = G.qy, id = QYD[q.k][1]; [[400, -150], [470, 175], [860, -165], [880, 165]].forEach(([X, dy], i) => { const m = mob('slime', X, GY + dy, { ox: 300 + i * 40 }); if (id === 'spider') { m.id = 'spider'; m.h = 118; m.z = m.h / HG.spider / 1 * (HG.spider / MB.spider[4]) * 1; m.z = m.h / MB.spider[4]; m.far = 0; m.fly = 0; } else { m.h = 96; m.z = m.h / MB.slime[4]; } m.hp = m.max = m.show = Math.max(1, Math.round(q.mx * (q.k === 2 ? .055 : .04))); m.dm = .28; m.pk_ = 1; m.mini = 1; MO.push(m); }); q.kt = q.k === 2 ? 9 : 14; }
function qySacs() { const q = G.qy; [[720, -205], [815, 0], [720, 210]].forEach(([X, dy], i) => { const m = mob('shroom', X, GY + dy, { ox: 200 + i * 30 }); m.h = 168; m.z = m.h / MB.shroom[4]; m.hp = m.max = m.show = Math.max(1, Math.round(q.mx * .07)); m.pk_ = 1; m.sac = 1; m.mini = 1; m.wait = 99; MO.push(m); }); q.kt = 11; }
/* 약해지기: s 초 동안 열린다 */
function qyBrk(s, sy = 1) { const q = G.qy; if (!q) return; q.op = Math.max(q.op, s); q.n++; qyMain().forEach(m => { m.sq = 1; m.shp = 0; if (q.k !== 0) m.stun = Math.max(m.stun, .5); FX.push({ k: 'ring', X: m.X + m.kx, Y: m.Y - m.h * .5, r: 340, c: QYD[q.k][7], l: .45, m: .45 }); }); G.shake = Math.max(G.shake, 26); G.stop = Math.max(G.stop, .08); snd('boom', .5, .9); if (sy) { q.sy = 1.1; } }
/* 피해에 곱하는 값(game.js dmg) */
let QYM = { lo: [.62, .34, .36, .34, .62, .8, .4, .44], hi: [1.45, 1.6, 1.4, 1.6, 1.3, 1, 1.15, 1.35] };
const qyMul = m => { const q = qyIn(); if (!q) return 1; if (m.sac) return wrF() === 3 ? 4.5 : 1; if (m.pk_ && q.k === 2) return wrF() === 1 ? 2.2 : 1; if (!m.qy) return 1; const k = q.k; if (k === 6) return m.shp && !(q.op > 0) ? QYM.lo[6] : QYM.hi[6]; if (k === 2 || k === 7) return qySub().length ? QYM.lo[k] : QYM.hi[k]; if (k === 5) return QYM.lo[5]; return q.op > 0 ? QYM.hi[k] : QYM.lo[k]; };
/* 기사의 칼이 닿을 때마다(strike). f 태운 힘의 갈래, L 이번에 맞은 것 모두 */
function qyTap(L, big, f) {
  const q = qyIn(); if (!q || !L.length) return; const k = q.k, B = L.filter(m => m.qy), op = q.op > 0; q.hit = 1;
  if (k === 0 && B.length && !op && q.cd <= 0) { q.c += f === 3 ? 1 : .2; if (q.c >= 3) { q.c = 0; qyFall(3.2); } }
  else if (k === 1 && B.length && !op) { const o = q.c; q.c -= f === 2 ? 2 : .17; qyChip(Math.ceil(o - .01) - Math.ceil(q.c - .01)); if (q.c <= .02) { q.c = 0; qyBrk(5); } }
  else if (k === 3 && B.length && !op) { const n = f === 0 ? big ? 3 : 2 : .7; q.c = Math.max(0, q.c - n); snd('eq', .25, 1.3); if (q.c <= 0) qyBrk(5); }
  else if (k === 4 && B.length && f === 4 && !op && q.cd <= 0) qyBrk(4.6);
  else if (k === 5) { const K_ = L.filter(m => m.pk_), M_ = qyMain()[0]; if (M_) K_.forEach((o, i) => FX.push({ k: 'fly', i: 0, wat: 1, c: '#5ac8ff', X0: o.X + o.kx, Y0: o.Y - 40, X1: M_.X + M_.kx, Y1: M_.Y - M_.h * .4, h: 120, w: 150, d: i * .05, l: .3, m: .3 })); if (K_.length) qyWat(K_.length); }
  else if (k === 6 && B.length > 1 && !op && q.cd <= 0) qyBrk(3.6);
}
/* 퍼진 힘이 닿은 곳(wear.js wrHit) */
const qyArc = m => { const q = qyIn(); if (q && q.k === 5 && m.pk_) qyWat(.35); };
function qyWat(n) { const q = G.qy; q.c += n; if (q.c >= 9) { q.c = 0; qyBoom(); } }
function qyBoom(z = 1) { const q = G.qy; qyBrk(1); const M_ = qyMain()[0]; if (!M_) return; qySub().forEach((o, i) => { FX.push({ k: 'arc', X0: o.X + o.kx, Y0: o.Y - 40, X1: M_.X + M_.kx, Y1: M_.Y - M_.h * .4, l: .3, m: .3, s: 11 + i }); cel(shOk() ? 'wat' : 'ice', o.X + o.kx, o.Y + 30, 230, { l: .5 }); }); cel(shOk() ? 'wat' : 'ice', M_.X + M_.kx, M_.Y + 40, 560, { l: .7 }); later(.12, () => { if (M_.hp > 0) dmg(M_, M_.max * .055 * z, 1, 0, 1); }); }
function qyFall(s) { const q = G.qy, m = qyMain()[0]; if (!m) return; qyBrk(s); m.stun = Math.max(m.stun, .9); later(.12, () => { shImp('golem', m.X + m.kx, m.Y, 1, { s: 1.1 }); FX.push({ k: 'dcl', bk: 1, i: 4, X: m.X + m.kx, Y: m.Y + 10, w: 480, l: 1.4, m: 1.4 }); }); }
function qyChip(n) { const m = qyMain()[0]; if (!m || n < 1) return; snd('eq', .4, .7); for (let i = 0; i < n * 3; i++) FX.push({ k: 'rock', X: m.X + m.kx + rnd(-80, 60), Y: m.Y - m.h * rnd(.3, .8), vx: rnd(-420, 260), vy: rnd(-620, -260), r: rnd(16, 30), a: rnd(0, 6), l: .9, m: .9, fl: m.Y + rnd(5, 40) }); G.shake = Math.max(G.shake, 14); }
/* 빼앗기 하나로 하는 일(clash.js bxSteal). 저절로 빼앗으면 절반 */
function qyPress(m, au) {
  const q = qyIn(); if (!q) return; const k = q.k; later(.5, () => { if (qyIn() !== q || G.st !== 'fight') return;
    if (k === 0) { if (!(q.op > 0)) qyFall(au ? 1.6 : 3.2); } else if (k === 1) { if (!(q.op > 0)) { const n = au ? 1 : 2; q.c -= n; qyChip(n); if (q.c <= .02) { q.c = 0; qyBrk(6); } } }
    else if (k === 2) { const L = qySub(), n = au ? 1 : 2; L.slice(0, n).forEach((o, i) => later(i * .15, () => { if (o.hp > 0) { const M_ = qyMain()[0]; dmg(o, o.max * 2, 0, 0, 1); if (M_) { FX.push({ k: 'bxm', id: 'spider', X0: o.X, Y0: o.Y, mo: M_, d: 0, i, l: .5, m: .5 }); later(.5, () => M_.hp > 0 && dmg(M_, M_.max * .015, 0, 0, 1)); } } })); }
    else if (k === 3) { if (!(q.op > 0)) { q.c = Math.max(0, q.c - (au ? 3 : 6)); snd('eq', .5, .8); if (q.c <= 0) qyBrk(5); } } else if (k === 4) qyBrk(au ? 2.5 : 5); else if (k === 5) qyBoom(au ? .5 : 1); else if (k === 6) qyBrk(au ? 2.5 : 5);
    else qySub().slice(0, au ? 1 : 2).forEach(o => dmg(o, o.max * 2, 0, 0, 1)); });
}
/* 멀리 쏘기는 뒤의 독주머니부터, 다른 힘도 저절로 독주머니를 먼저 찾는다. 물웅덩이와 거미 떼는 작은 것부터 */
const qyNear = m => { const q = qyIn(); return q && m.pk_ && (q.k === 7 || q.k === 2) ? -900 : 0; };
function qyTick(dt) {
  const q = qyIn(); if (!q || G.st !== 'fight') return; q.t += dt; q.sy = Math.max(0, (q.sy || 0) - dt); const k = q.k, M_ = qyMain(), was = q.op > 0; q.op = Math.max(0, q.op - dt); const m = M_[0]; if (!m) return qySub().forEach(o => { o.hp = 0; o.vx = 200; o.vy = -300; });
  q.cd = Math.max(0, q.cd - dt); if (was && !q.op) { q.cd = 2.2; if (k === 1) q.c = 6; if (k === 3) q.c = 12; if (k === 6) q.tl = 5; }
  if (k === 0) { if (!(q.op > 0)) { q.tl += dt; if (q.tl > 8) { q.tl = 0; q.op = 2.6; } } else q.tl = 0; const T = q.op > 0 || m.cast && m.cast.go ? 0 : 215; m.fly = (m.fly || 0) + (T - (m.fly || 0)) * Math.min(1, dt * (T ? 3 : 12)); }
  if (k === 4 && !(q.op > 0)) { q.tl += dt; if (q.tl > 8) { q.tl = 0; q.op = 3.4; q.tr = 1; snd('fire', .3); } }
  if (k === 2 || k === 5 || k === 7) { if (!qySub().length || q.k === 5) { q.kt -= dt; } if (qySub().length < (k === 5 ? 3 : 1) && q.kt < (k === 5 ? 9 : 0)) { MO = MO.filter(o => !o.pk_ || o.hp > 0); if (k === 5) MO.filter(o => o.pk_).forEach(o => { o.gone = 1; }); if (k === 5) MO = MO.filter(o => !o.gone); k === 7 ? qySacs() : qyKids(); } }
  if (k === 6) { if (M_.length > 1) { q.tl -= dt; if (q.tl <= 0 && !(q.op > 0)) { q.tl = 5; const a = M_[0].shp ? 1 : 0; M_.forEach((o, i) => { o.shp = i === a ? 1 : 0; }); q.mv = { t: 0, a: M_[1 - a], b: M_[a] }; M_[a].shp = 0; snd('ice', .3, 1.4); } } else M_.forEach(o => { o.shp = 0; }); M_.forEach(o => { if (!o.cast && !o.act && M_.length > 1) o.Y += (o.y0_ - o.Y) * Math.min(1, dt * 4); }); if (q.mv && (q.mv.t += dt) > .55) { if (!(q.op > 0) && q.mv.b.hp > 0) { q.mv.b.shp = 1; FX.push({ k: 'ring', X: q.mv.b.X + q.mv.b.kx, Y: q.mv.b.Y - q.mv.b.h * .5, r: 210, c: '#ffd84a', l: .3, m: .3 }); } q.mv = null; } }
  if (k === 7) { const n = qySub().length; qySub().forEach(o => { o.wait = 99; o.act = 0; o.qc = 9; o.vx = 0; o.kx *= .8; }); if (n) { P.hp = Math.max(1, P.hp - C.hp * .0022 * n * dt); q.fg = Math.min(1, (q.fg || 0) + dt); } else q.fg = Math.max(0, (q.fg || 0) - dt * 2); }
}
/* ── 그리기 ── 밑(0): 물웅덩이와 어둠 / 위(1): 껍질, 방패, 보호막, 안개 */
const qySt_ = q => q.k === 0 ? [Math.min(3, Math.floor(q.c + .01)), 3] : q.k === 1 ? [Math.ceil(q.c - .02), 6] : q.k === 3 ? [q.c, 12] : q.k === 5 ? [q.c, 9] : q.k === 2 ? [qySub().length, 4] : q.k === 7 ? [qySub().length, 3] : null;
function qyDraw(top) {
  const q = qyIn(); if (!q || G.st === 'lose') return; const k = q.k, M_ = qyMain(), m = M_[0]; if (!m) return; const X = m.X + m.ox + m.kx, Y = m.Y - (m.fly || 0);
  if (!top) { if (k === 5) { const a = q.c / 9; x.globalAlpha = .75; for (const [c, z] of [[NAVY, 1.02], ['#2f9be8', 1], ['#7fd6ff', .84 + .04 * Math.sin(G.t * 3)]]) { x.fillStyle = c; x.beginPath(); x.ellipse(X - 20, m.Y + 6, 370 * z, 150 * z, 0, 0, 7); x.fill(); } x.globalAlpha = 1; x.lineWidth = 8; x.strokeStyle = '#eafcff'; for (let i = 0; i < 2; i++) { const u = (G.t * .5 + i * .5) % 1; x.globalAlpha = (1 - u) * (.35 + .5 * a); x.beginPath(); x.ellipse(X - 20, m.Y + 6, 330 * u, 130 * u, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; } return; }
  if (k === 1 && !(q.op > 0) && IM.shp_ !== null) { const n = Math.ceil(q.c - .02); for (let i = 0; i < n; i++) { const a = -2.7 + i * .95, R = m.h * .42; qyRock(X + Math.cos(a) * R, Y - m.h * .5 + Math.sin(a) * R * .95, m.h * .17, i); } }
  if (k === 3 && !(q.op > 0) && IM.x_shd) elI2(0, X - m.h * .34, Y - m.h * .46, m.h * .82, m.fl > .02 ? .08 : 0, -1, m.fl > .02 ? .5 : 0);
  if (k === 6 && q.mv) { const u = ease(cl(q.mv.t / .55)), A = q.mv.a, B_ = q.mv.b, a = A.X + A.kx + (B_.X + B_.kx - A.X - A.kx) * u, b = A.Y - A.h * .5 + (B_.Y - B_.h * .5 - A.Y + A.h * .5) * u - Math.sin(u * Math.PI) * 110; for (const [c, r] of [[NAVY, 62], ['#ffb31f', 52], ['#fff3a0', 32]]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
  if (k === 7) qySub().forEach((o, n) => { for (let i = 0; i < 4; i++) { const u = (G.t * .55 + i / 4 + n * .13) % 1, a = o.X + o.ox + o.kx - 30 - 190 * u, b = o.Y - o.h * .7 - 50 * Math.sin(u * 3.1) + Math.sin(G.t * 2 + i * 2 + n) * 12, r = 20 + 46 * u; x.globalAlpha = Math.min(1, u * 6) * Math.min(1, (1 - u) * 3) * .85; for (const [c, z] of [[NAVY, 1.14], ['#5fae2c', 1], ['#a8e85a', .72]]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, r * z, 0, 7); x.arc(a + r * .8, b + r * .3, r * .7 * z, 0, 7); x.fill(); } } x.globalAlpha = 1; });
  if (k === 6) M_.forEach(o => { if (!o.shp || q.op > 0) return; const a = o.X + o.ox + o.kx, b = o.Y - o.h * .5, r = o.h * (.62 + .02 * Math.sin(G.t * 7)); x.globalAlpha = .3; x.fillStyle = '#ffe58a'; x.beginPath(); x.ellipse(a, b, r, r, 0, 0, 7); x.fill(); x.globalAlpha = 1; for (const [c, w] of [[NAVY, 15], ['#ffd84a', 9]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(a, b, r, r, 0, 0, 7); x.stroke(); } });
}
function qyRock(X, Y, r, i) { x.save(); x.translate(X, Y); x.rotate(i * 1.3); ic('stone', 0, 0, r * 2.5); x.restore(); }
/* 화면 위: 어둠, 안개, 규칙 글과 눈금 */
function qyVeil() { const q = qyIn(); if (!q) return; const m = qyMain()[0]; if (q.k === 4) { q.dk = (q.dk === undefined ? 0 : q.dk) + ((q.op > 0 || !m ? 0 : 1) - (q.dk || 0)) * .14; if (q.dk > .02) { const X = sX(P.X), Y = BY + (P.Y - 100) * BS, g = x.createRadialGradient(X, Y, 70, X, Y, 400); g.addColorStop(0, 'rgba(12,8,52,0)'); g.addColorStop(1, 'rgba(12,8,52,' + (.84 * q.dk).toFixed(3) + ')'); x.fillStyle = g; x.fillRect(0, 0, W, H); } } if (q.k === 7 && q.fg > .02) { x.fillStyle = 'rgba(120,190,40,' + (.2 * q.fg).toFixed(3) + ')'; x.fillRect(0, 0, W, H); } }
function qyHud(T) {
  const q = qyIn(); if (!q || G.st === 'win' || UI.s || UI.p) return; const D = QYD[q.k], op = q.op > 0 || (q.k === 2 || q.k === 7) && G.st === 'fight' && !qySub().length, st = qySt_(q), Y = T + (q.k === 6 ? 432 : 418) + (G.bsay ? 46 : 0), w = 520; if (G.bossIn && G.bossIn.t < 1.4) return;
  sl('plate', W / 2 - w / 2, Y - 44, w, 88); if (op || !st) return tb(op ? D[9] : D[8], W / 2, Y, 42, op ? YE : '#fff', 'center', w - 60);
  tb(D[8], W / 2 - w / 2 + 40, Y, 36, '#fff', 'left', 130); const [v, n] = st, x0 = W / 2 - w / 2 + 186, pw = (w - 226) / n; for (let i = 0; i < n; i++) { const on = i < v; gd('oct0', x0 + i * pw, Y - 18, pw - 2, 36); if (on) gd('rgB', x0 + i * pw, Y - 18, pw - 2, 36), gd('mark', x0 + i * pw + 2, Y - 12, pw - 6, 24); }
}
/* ── 끝 ── 보상: 도둑의 밤이 하루에 주던 것(별 조각 넷, 악몽 조각 둘) */
function qyEnd(ok) {
  const q = G.qy, s = qyS(), w = { ok, k: q.k, d: q.d, sec: Math.round(G.time), id: q.id, G: [], nm: [], n0: s.n, dn: s.gt.includes(q.d) }; G.end = 1;
  if (ok && s.tk > 0 && !w.dn) { s.tk--; s.gt.push(q.d); s.n++; s.st[q.k] = (s.st[q.k] || 0) + 1; w.rw = 1; const b = QYD[q.k][1], L = [b, ...(S.tm || [])].filter((v, i, a) => a.indexOf(v) === i && MS[v]).slice(0, 4); while (L.length < 4) { const v = ownL().find(v => !L.includes(v)); if (!v) break; L.push(v); } while (L.length < 4) L.push(b); L.forEach(v => { S.dex[v] = (S.dex[v] || 0) + 1; w.G.push(v); }); S.dxN = 1; if (S.best > 50) for (let i = 0; i < 2; i++) { const v = L.find(v => (nmS()[v] || 0) < NMP) || MN.find(v => MS[v] && (nmS()[v] || 0) < NMP); if (v) { nmS()[v] = (nmS()[v] || 0) + 1; w.nm.push(v); } } if (s.n % QYE === 0) { s.sl++; w.sl = 1; } if (!s.al && QYD.every((_, i) => s.st[i])) { s.al = 1; S.dia += 200; w.al = 1; } }
  const wb = s.bt = s.bt || {}; if (ok && (!wb[q.k] || w.sec < wb[q.k])) { w.nb = wb[q.k] ? 1 : 0; wb[q.k] = w.sec; } plog('pe', [q.k, ok ? 1 : 0, w.sec]); qyBack(); calc(); unD(); save(); UI.w = w; G.st = 'win'; snd(ok ? 'win' : 'no', .5); open('preyr');
}
/* 사냥에만 태웠던 친구를 돌려놓는다. 나가는 길은 모두 unD 를 거친다 */
function qyBack() { const q = G.qy; if (!q || q.off) return; q.off = 1; S.wr = q.w0[0]; S.tm = q.w0[1]; delete S.qyB; G.qy = null; tmSet(); }
/* ── 화면 ── */
function qyScene(k, X, Y, w, h, nm) { const D = QYD[k], b = D[1]; dkAdd(X, Y, w, h); { const im = IM[RG[D[6]].bg] || IM.bg; x.save(); RR(X, Y, w, h, 18); x.clip(); if (im) { const q = Math.max(w / im.width, h / im.height); x.drawImage(im, X + (w - im.width * q) / 2, Y + (h - im.height * q) * .3, im.width * q, im.height * q); } x.restore(); } x.save(); RR(X + 5, Y + 5, w - 10, h - 10, 12); x.clip(); const s = Math.min(h * .82, w * .5), cx = X + w * .7, gy = Y + h - 18; if (k === 6) ghost(b, cx - s * .5, gy - s * .16, s * .72, -1, UI.t + 1, 1, 1, 0); if (k === 2) for (let i = 0; i < 3; i++) ghost(b, cx - s * (.62 + .2 * (i % 2)) + i * 14, gy - s * (.02 + i * .16), s * .28, -1, UI.t + i, 1, 1, 0); if (k === 7) for (let i = 0; i < 2; i++) ghost(b, cx + s * (i ? .62 : -.6), gy - s * .1, s * .36, -1, UI.t + i, 1, 1, 0); ghost(b, cx, gy - (k === 0 ? s * .16 + Math.sin(UI.t * 2) * 8 : 0), s, -1, UI.t, 1, 1, 0); if (k === 1) for (let i = 0; i < 5; i++) { const a = -2.7 + i * 1.1; qyRock(cx + Math.cos(a) * s * .42, gy - s * .5 + Math.sin(a) * s * .4, s * .12, i); } if (k === 3 && IM.x_shd) elI2(0, cx - s * .36, gy - s * .42, s * .74, 0, -1, 0); x.restore(); sl('picf', X - 6, Y - 6, w + 12, h + 12); if (k === 6) ic('mark', cx, gy - s * 1.02, 70); }
function qyOpen(d) { if (!qyOpen_()) return snd('no', .3), toast(SN_(QYN) + ' 을 깨면 열려요'); snd('tap', .4); tmMig(); nmLoad(); foeArt(); const D = d === undefined ? qyDay() : d; UI.pd = D; const g = qyGood(qyK(D)); UI.pf = g.includes(wrId()) ? wrId() : g.sort((a, b) => rank(b) - rank(a))[0] || wrId() || (S.tm || [])[0] || ''; open('prey'); }
/* 77판: 모험 지도 위의 사냥감. 76판까지는 가로 띠가 끝없는 탑을 가렸다(작은 화면에서 탑이 19%만 보임). 다른 건물과 똑같이 이름표를 달고 서 있다 */
function qyMap(ox, oy, s, y0) {
  const op = qyOpen_(), k = qyK(qyDay()), D = QYD[k], q = op ? qyS() : { tk: 0, gt: [] }, dn = q.gt.includes(qyDay()), w = 264, L = oy + 648 * s, X = Math.max(w / 2 + 14, (ox + 400 * s) / 2), top = Math.max(y0 - 10, L - 330), h = Math.min(212, L - 62 - top) * (k === 6 ? .8 : 1), gy = L - 58, z = prS('pyc', .93) * pp(.02);
  dkAdd(X - w / 2, L - 60, w, 112); shadow(X, gy + 2, h * .5, .28); if (op) { if (k === 6) ghost(D[1], X - h * .5, gy - h * .12, h * .8, 1, UI.t + 1, 1, 1, 0); ghost(D[1], X, gy - (k === 0 ? h * .1 + Math.sin(UI.t * 2) * 7 : 0), h, -1, UI.t, 1, 1, 0); if (k === 1) for (let i = 0; i < 4; i++) { const a = -2.6 + i * 1.2; qyRock(X + Math.cos(a) * h * .42, gy - h * .5 + Math.sin(a) * h * .38, h * .11, i); } } else { gd('round', X - 54, gy - 124, 108, 108); ic('lock', X, gy - 70, 82); }
  at(X, L, z, () => { sl('pill', -w / 2 - 12, -56, w + 24, 104); tb(op ? D[0] : '오늘의 사냥', 0, -24, 34, op ? '#fff' : '#aebde6', 'center', w - 44); tb(!op ? SN_(QYN) + ' 깨면 열려요' : dn ? '내일 새 사냥' : '오늘만  보상권 ' + q.tk, 0, 9, 27, !op ? '#aebde6' : dn ? '#ffe9a0' : '#a9ffb8', 'center', w - 40); }); if (qyDot()) dot(X + w / 2, L - 50, '모험');
  hit('pyc', X - w / 2, gy - h, w, L + 44 - gy + h, () => qyOpen());
}
/* 모험 쪽 맨 위 */
function qyCard(Y) {
  const op = qyOpen_(), k = qyK(qyDay()), D = QYD[k], s = op ? qyS() : { tk: 0, gt: [] }, dn = s.gt.includes(qyDay()), X = 22, w = W - 44, h = 156, z = PR === 'pyc' ? .97 : pp(.02);
  at(W / 2, Y + h / 2, z, () => { x.translate(-W / 2, -Y - h / 2); qyScene(k, X, Y, w, h); tb('오늘의 사냥', X + 34, Y + 41, 45, '#fff', 'left', 340); tb(op ? D[0] : SN_(QYN) + ' 깨면 열려요', X + 34, Y + 87, 34, op ? YE : '#aebde6', 'left', 340); if (op) tb(dn ? '내일은 ' + QYD[qyK(qyDay() + 1)][0] : '보상권 ' + s.tk + '장', X + 34, Y + 128, 29, '#fff', 'left', 340); });
  if (qyDot()) dot(X + w - 10, Y + 8, '모험'); hit('pyc', X, Y, w, h, () => qyOpen());
}
function qySheets() {
  if (UI.s === 'prey') { const d = UI.pd, t0 = qyDay(), k = qyK(d), D = QYD[k], s = qyS(), G_ = qyGood(k), dn = s.gt.includes(d), O = ownL(), L = [...G_.sort((a, b) => rank(b) - rank(a)).slice(0, 4), ...(S.tm || []).filter(v => !G_.includes(v))].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);
    sheet('오늘의 사냥', 1330, (X, Y, w) => {
      qyScene(k, X + 34, Y - 24, w - 68, 282); tb(D[0], X + 62, Y + 30, 52, '#fff', 'left', 330); tb(d === t0 ? '오늘' : d === t0 - 1 ? '어제 놓친 사냥' : '그제 놓친 사냥', X + 62, Y + 82, 32, YE, 'left', 300); if (s.bt && s.bt[k]) tb('가장 빠른 ' + s.bt[k] + '초', X + 62, Y + 222, 30, '#fff', 'left', 280);
      tl(D[3], X + 40, Y + 292, 35, '#fff', 'left', w - 80); tl(D[4], X + 40, Y + 338, 33, GRN, 'left', w - 80); tl(D[5], X + 40, Y + 382, 33, '#ffe9a0', 'left', w - 80);
      tb('누구를 태울까요?', X + 40, Y + 442, 38, '#fff', 'left', 360); if (!G_.length) tl(WRN[D[2]] + '의 친구가 아직 없어요', X + w - 40, Y + 442, 28, '#ff9a8a', 'right', 330);
      const cw = (w - 68) / 4; L.forEach((id, i) => { const cx = X + 34 + cw * (i + .5), y = Y + 568, on = UI.pf === id, g = WRF[id] === D[2]; at(cx, y, (prS('pf' + i, .95)) * pp(.05 + i * .04), () => { sl('slot', -cw / 2 + 6, -92, cw - 12, 218); if (on) sl('self', -cw / 2 - 2, -100, cw + 4, 234); ghost(id, 0, 28, 104, -1, UI.t + i, 1, 1, frAu(id)); tb(MNAME[id], 0, 56, 28, '#fff', 'center', cw - 26); tb(g ? '잘 통해요' : WRN[WRF[id]], 0, 96, 28, g ? GRN : '#c9d6f5', 'center', cw - 26); }); hit('pf' + i, cx - cw / 2, y - 92, cw, 218, () => { UI.pf = id; snd('tap', .4); }); });
      /* 여덟 사냥 도장: 오늘, 어제, 그제는 눌러서 갈 수 있다. 내일 것은 모습만 */
      { const y = Y + 786, n = QYD.filter((_, i) => s.st[i]).length; tb('여덟 사냥 ' + n + ' / 8', X + 40, y - 48, 33, '#fff', 'left', 300); if (!s.al) { dia(X + w - 132, y - 49, 20); tb('200', X + w - 106, y - 47, 31, '#fff', 'left', 80); } const q = (w - 60) / 5; [-2, -1, 0, 1, 2].forEach((o, i) => { const dd = t0 + o, kk = qyK(dd), cx = X + 30 + q * (i + .5), cy = y + 46, got = s.gt.includes(dd), on = dd === d, ok = o < 1; at(cx, cy, prS('pd' + i, .95), () => { if (on) ic('rgY', 0, 0, 126); x.save(); if (!ok) x.globalAlpha = .55; x.drawImage(icon(QYD[kk][1]), -48, -48, 96, 96); x.restore(); if (got) ic('p_ok', 34, 32, 54); tb(['그제', '어제', '오늘', '내일', '모레'][i], 0, 78, 29, on ? YE : '#fff', 'center', 110); }); hit('pd' + i, cx - 60, cy - 60, 120, 160, () => ok ? qyOpen(dd) : (snd('no', .2), toast((o === 1 ? '내일은 ' : '모레는 ') + QYD[kk][0] + '! ' + WRN[QYD[kk][2]] + jongI(WRN[QYD[kk][2]]) + ' 잘 통해요'))); }); }
      { const y = Y + 958, m = s.n % QYE; tl(dn ? '이 사냥의 보상은 받았어요. 연습은 얼마든지 돼요' : '이기면 별 조각 4개' + (S.best > 50 ? ', 악몽 조각 2개' : ''), X + 40, y, 31, dn ? '#c9d6f5' : '#ffe9a0', 'left', w - 80); tl('다섯 번마다 고유 장비 인장 1개 (' + m + ' / ' + QYE + ')', X + 40, y + 42, 30, '#dbe8ff', 'left', w - 290); tb('보상권 ' + s.tk + ' / ' + QYT, X + w - 40, y + 42, 31, s.tk ? GRN : '#ff9a8a', 'right', 230); }
    }, [['나가기', 'blue', () => { UI.s = ''; snd('tap', .3); }], ['사냥 가기', 'red', () => { snd('tap', .4); qyGo(d, UI.pf); }, 1]]); return 1; }
  if (UI.s === 'preyr') { const q = UI.w, D = QYD[q.k], s = qyS(); sheet(q.ok ? '사냥 성공!' : '사냥 실패', q.ok ? 1010 : 800, (X, Y, w) => {
      qyScene(q.k, X + 34, Y - 16, w - 68, 280); tb(D[0], X + 62, Y + 40, 48, '#fff', 'left', 330); tb(q.sec + '초', X + 62, Y + 96, 42, YE, 'left', 200); if (q.nb) tb('새 기록!', X + 62, Y + 146, 34, GRN, 'left', 200);
      if (!q.ok) { tl(D[4], X + 40, Y + 312, 34, GRN, 'left', w - 80); tl(D[5], X + 40, Y + 360, 34, '#ffe9a0', 'left', w - 80); tb('보상권은 안 썼어요. ' + s.tk + '장 남음', X + 40, Y + 412, 35, '#fff', 'left', w - 80); return; }
      if (q.rw) { tb('받은 것', X + 40, Y + 310, 36, '#fff', 'left'); const n = q.G.length + q.nm.length, cw = Math.min(140, (w - 60) / n); q.G.forEach((id, i) => at(X + 34 + cw * (i + .5), Y + 410, pp(.3 + i * .08), () => { sl('slot', -cw / 2 + 4, -70, cw - 8, 140); x.drawImage(icon(id), -48, -62, 80, 80); star(34, -34, 20, YE); tb('+1', 0, 44, 32); })); q.nm.forEach((id, i) => at(X + 34 + cw * (q.G.length + i + .5), Y + 410, pp(.6 + i * .08), () => { sl('slot', -cw / 2 + 4, -70, cw - 8, 140); x.drawImage(nmIc(id), -44, -62, 84, 84); tb('+1', 0, 44, 32, '#ffb0c0'); })); } else tl(q.dn ? '이 사냥의 보상은 이미 받았어요' : '보상권이 없어요. 내일 한 장이 와요', X + 40, Y + 340, 34, '#dbe8ff', 'left', w - 80);
      { const y = Y + 536, m = s.n % QYE || (q.sl ? QYE : 0); tb(q.sl ? '고유 장비 인장을 얻었어요!' : '고유 장비 인장까지 ' + m + ' / ' + QYE + '번', X + 40, y, 34, q.sl ? YE : '#fff', 'left', 420); for (let i = 0; i < QYE; i++) star(X + w - 270 + i * 50, y, 20, i < m ? YE : '#7f8db5'); tl('인장 ' + s.sl + '개. 모아 두면 새 대장간에서 써요', X + 40, y + 44, 29, '#dbe8ff', 'left', w - 80); if (q.al) tb('여덟 사냥을 모두 이겼어요! 다이아 200개', X + 40, y + 92, 33, GRN, 'left', w - 80); else { const n = QYD[qyK(qyDay() + 1)]; tl('내일은 ' + n[0] + '. ' + WRN[n[2]] + jongI(WRN[n[2]]) + ' 잘 통해요', X + 40, y + 92, 33, '#ffe9a0', 'left', w - 80); } }
    }, q.ok ? [['성으로', 'blue', () => { snd('tap', .3); UI.w = null; home(); }], ['연습 더 하기', 'blue', () => { const d = q.d; UI.w = null; qyOpen(d); }]] : [['성으로', 'blue', () => { snd('tap', .3); UI.w = null; home(); }], ['다시 가기', 'red', () => { const d = q.d; UI.w = null; qyOpen(d); }, 1]]); return 1; }
}
const jongI = s => jong(s) ? '이' : '가';
/* 사냥 도중에 꺼졌으면 태우던 친구를 되돌린다(화면을 처음 그릴 때 ui.js 가 아니라 qyS 를 부르는 모든 곳에서) */
function qyFix() { if (S.qyB && !G.qy) { S.wr = S.qyB[0]; S.tm = S.qyB[1]; delete S.qyB; } }
