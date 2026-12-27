'use strict';
/* ── 55판: 일반 몬스터가 진짜로 덤빈다 ──
   12-27 19:27 대표님 「일반 몬스터들은 물론 … 너무 밋밋한데」. 재 보니 필요한 힘의 4배인 손님에게 일반 몬스터는 1분에 두세 번만 공격했다. 파도가 다가온 지 0.5초 만에 둘이 날아가고, 남은 하나는 빼앗기 차례가 되어 공격할 차례가 안 왔다.
   ① 들어오면서 바로 덤빈다: 붉은 차례의 파도에서 맨 앞 한 마리가 다가오는 동안 준비를 시작한다(ATW 초). 죽으면 공격도 없어진다. 체력 1로 버티게 하지 않는다(챗GPT: 세졌는데 안 죽으면 보람이 없다)
   ② 쳐 내기: 필요한 힘의 1.6배를 넘으면 기사가 그 공격을 칼로 쳐 내고 몬스터가 크게 날아간다. 셀수록 자주. 세져서 달라지는 것이 눈에 보이게
   견주기 스위치 ATO = 0 */
let ATO = 1, ATW = .62, ATX = 210, PRK = [1.6, .2, .25, .75], ATD = { N: .95, S: 2, E: .98, R: .75, D: 1.1, B: 1, W: .85 };   /* ATD: 들어오며 하는 공격의 아픔(다른 공격에 견줌). 닿는 수가 늘어난 만큼 낮춰 판의 어려움은 54판과 같게 */
const atR = () => C.pw / Math.max(1, recS(S.st)), atOn = () => ATO && stg() && S.st > 3 && !G.trial && !G.dun;
/* 파도가 들어올 때 부른다. 첫 파도는 빼앗을 기회부터(판을 열자마자 우리 놀이가 먼저 보이게), 보스가 있는 파도는 그대로 */
function atSet() { if (!atOn() || G.wave === 1 && ATO < 2 || MO.some(m => m.boss)) return; const L = MO.filter(m => !m.gold && !m.sht && !m.mini && !m.sig); if (!L.length) return; const D = L.filter(m => fkK(m) === 'd'), m = (D.length && Math.random() < .5 ? D : L).sort((a, b) => a.ox - b.ox)[0]; m.opn = 1; }
function atT() { if (G.st !== 'come' && G.st !== 'fight') return; const m = MO.find(m => m.opn); if (!m || Math.abs(m.ox) > ATX || G.show > 0) return; /* 57판: 앞 장면이 끝난 뒤에 덤빈다 */ m.opn = 0; if (m.hp <= 0 || m.sig || m.act || m.cast) return; m.stun = 0; m.atd = ATD[kd(S.st)] || .6; foeCast(m, ATW * Math.max(1, spdX() / SPS[0])); G.evK = 'R'; G.opN = (G.opN || 0) + 1; }
/* 이 공격을 쳐 낼지는 준비할 때 정한다. 뽑기가 아니라 쌓아서 센다: 어쩌다 몰리지 않게 */
function atPry(m) { m.pry = 0; if (!atOn() || m.boss) return; const r = atR(), k = r < PRK[0] ? 0 : Math.min(PRK[3], PRK[1] + PRK[2] * (r - PRK[0])); if (!k) return; if (kd(S.st) === 'S') m.atd = Math.min(1.9, 1 / (1 - k));   /* 버티기는 파도가 하나라 들어오며 덤비는 것이 없다. 쳐 내는 만큼 나머지가 더 아파야 54판과 같다(잰 값: 이긴 판의 바닥 체력 67% → 82% 로 쉬워졌었다) */ G.prA = (G.prA === undefined ? .5 : G.prA) + k; if (G.prA >= 1) { G.prA--; m.pry = 1; } }
/* 맞을 때 부른다. 쳐 냈으면 1. far: 날아온 것을 되받아쳐 주인에게, last: 잇달아 떨어지는 것의 마지막 */
function atHit(m, far = 0, last = 1) {
  if (!m.pry) return 0; const d = m.X + m.kx >= P.X ? 1 : -1, X = P.X + 104 * d, Y = P.Y - 146; if (last) G.pyN = (G.pyN || 0) + 1; P.dir = d; P.act = { k: 'w', t: 0, bx: P.X, by: P.Y }; P.jy = 0; G.show = Math.max(G.show || 0, last ? .95 : .6); G.hdT = Math.max(G.hdT || 0, last ? .7 : .3);
  FX.push({ k: 'pry', foe: 1, X, Y, dr: d, l: .36, m: .36 }); snd('eq', .5, 1.25 + Math.random() * .2); snd('swing', .35, 1.3); G.shake = Math.max(G.shake, 12); G.stop = Math.max(G.stop || 0, last ? .09 : .04); if (last) { m.pry = 0; if (far) { const T = .2; FX.push({ k: 'pyb', foe: 1, i: shd(m).pj, X0: X, Y0: Y, mo: m, l: T, m: T }); later(T, () => atFling(m)); } else atFling(m); } return 1;
}
/* 크게 날아간다. 정예는 밀려나 휘청인다 */
function atFling(m) { if (m.hp <= 0 || G.st !== 'fight' || m.sig) return; const X = m.X + m.kx, Y = m.Y; FX.push({ k: 'ring', foe: 1, X, Y: Y - m.h * .5, r: 190, c: '#fff', l: .24, m: .24 }); snd('big', .4, 1.3); G.shake = Math.max(G.shake, 22); G.kx = 24; buzz(20); if (m.el) { dmg(m, m.max * .22, 1, 0, 1); m.vx = 420; m.stun = Math.max(m.stun, .7); m.fc = 0; } else { dmg(m, m.max * 3, 1, 0, 1); m.vx = 1250; m.vy = -900; } puff(X, Y + 6, 4, 110, .8); FX.push({ k: 'flg', foe: 1, mo: m, P: [], l: .7, m: .7 }); }
/* 그리기: 칼이 막아 낸 순간(먹선 별과 튀는 쇳조각)과 되돌아가는 것 */
function fxRush(f, p, q) {
  if (f.k === 'pry') { const u = ease(cl(p * 2.6)), z = 1 - cl((p - .45) / .55); x.save(); x.translate(f.X, f.Y); { const w = ease(cl(p * 3)), k = 1 - cl((p - .3) / .55), A0 = -2.3 + 1.1 * (1 - k), A1 = -2.3 + 3.5 * w; if (k > 0 && A1 > A0) { x.save(); x.translate(-104 * f.dr, 44); x.scale(f.dr, 1); for (const [g, c] of [[9, NAVY], [0, '#fff']]) { x.fillStyle = c; x.beginPath(); const n = 18, T = v => (6 + 40 * Math.sin(v * Math.PI)) * k; for (let i = 0; i <= n; i++) { const v = i / n, a = A0 + (A1 - A0) * v; x.lineTo(Math.cos(a) * (180 + g), Math.sin(a) * (180 + g)); } for (let i = n; i >= 0; i--) { const v = i / n, a = A0 + (A1 - A0) * v, R = 180 - T(v) - g * Math.min(1, 6 * Math.sin(v * Math.PI)) + (i === 0 || i === n ? 6 : 0); x.lineTo(Math.cos(a) * R, Math.sin(a) * R); } x.closePath(); x.fill(); } x.restore(); } } for (const [R, c] of [[168, NAVY], [146, '#fff'], [84, '#ffe14a']]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .2, r = (i % 2 ? .34 : 1 - (i % 4 ? .24 : 0)) * R * u * z; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); } for (let i = 0; i < 6; i++) { const a = (f.dr > 0 ? 0 : Math.PI) + (i - 2.5) * .42, D = 60 + 210 * ease(p), L = 34 * (1 - p); x.lineCap = 'round'; for (const [w, c] of [[17, NAVY], [8, '#fff']]) { x.lineWidth = w * (1 - p * .6); x.strokeStyle = c; x.beginPath(); x.moveTo(Math.cos(a) * D, Math.sin(a) * D); x.lineTo(Math.cos(a) * (D + L), Math.sin(a) * (D + L)); x.stroke(); } } x.restore(); return 1; }
  if (f.k === 'flg') { const m = f.mo; if (!m.gone) f.P.push([m.X + m.kx, m.Y - m.h * .5 + m.oy]); while (f.P.length > 11) f.P.shift(); const L = f.P; if (L.length > 2) for (const [w, c] of [[1, NAVY], [.72, '#fff']]) for (const o of [-.26, 0, .26]) { x.fillStyle = c; x.globalAlpha = Math.min(1, q * 4); x.beginPath(); const T = L.map(([X, Y], i) => { const [a, b] = L[Math.max(0, i - 1)], [e, g] = L[Math.min(L.length - 1, i + 1)], D = Math.hypot(e - a, g - b) || 1, r = i / (L.length - 1) * 15 * w, nx = -(g - b) / D, ny = (e - a) / D; return [X + nx * o * m.h, Y + ny * o * m.h, nx * r, ny * r]; }); T.forEach(([X, Y, a, b]) => x.lineTo(X + a, Y + b)); T.reverse().forEach(([X, Y, a, b]) => x.lineTo(X - a, Y - b)); x.closePath(); x.fill(); } x.globalAlpha = 1; return 1; }
  if (f.k === 'pyb') { const m = f.mo, X = f.X0 + (m.X + m.kx - f.X0) * p, Y = f.Y0 + (m.Y - m.h * .5 - f.Y0) * p - Math.sin(p * Math.PI) * 40; for (let i = 3; i >= 0; i--) { const u = Math.max(0, p - i * .09); x.globalAlpha = i ? .22 : 1; shPj(f.i, f.X0 + (m.X + m.kx - f.X0) * u, f.Y0 + (m.Y - m.h * .5 - f.Y0) * u - Math.sin(u * Math.PI) * 40, 170, G.t * 20); } x.globalAlpha = 1; return 1; }
  return 0;
}

/* ── 되쏠 때 기술마다 제 그림(54판에서 약속한 것) ──
   54판에는 새끼 거미 떼만 제 그림이고 나머지는 모두 기사의 칼이었다. 챗GPT: 칼은 그대로 두고, 빼앗은 힘이 공격의 주인공이 되게.
   내려찍기 = 빼앗은 그 보스의 푸른 혼이 위에서 제 머리로 / 잇달아 = 빼앗은 것 넷이 방향을 틀어 줄지어 / 웅덩이 = 보스 발밑에 펼쳐짐 / 빨아들이기 = 보스의 혼이 기사에게.
   때는 되쏜 피해 넷(0.75초부터 0.12초마다)에 맞춘다. 보이는 것뿐 */
let BKG = 1;
function bxArt(m, s) {
  if (!BKG || !shOk()) return; const k = s[1], d = shd(m), X = () => m.X + m.kx + (MB[m.id] ? (MB[m.id][0] / 2 - MB[m.id][2]) * m.z : 0), ok = f => () => { if (G.st === 'fight' && m.hp > 0) f(); };
  if (k === 'slam') { FX.push({ k: 'bxg', foe: 1, id: m.id, mo: m, l: .8, m: .8 }); later(.72, ok(() => { shImp(m.id, X(), m.Y, 2, { soft: 1, n: 12 }); FX.push({ k: 'imp', foe: 1, i: 5, X: X(), Y: m.Y + 26, w: 560, c: d.c, l: .5, m: .5 }); FX.push({ k: 'dcl', foe: 1, bk: 1, i: 4, X: X(), Y: m.Y + 12, w: 600, l: 1.5, m: 1.5 }); G.shake = Math.max(G.shake, 34); snd('boom', .6, .7); })); }
  else if (k === 'volley') for (let i = 0; i < 4; i++) later(.35 + i * .12, ok(() => { FX.push({ k: 'bxv', foe: 1, i: d.pj, n: i, X0: P.X + 60, Y0: P.Y - 120, mo: m, w: 260, l: .4, m: .4 }); snd('swing', .3, 1.1 + i * .08); later(.4, ok(() => shImp(m.id, X() - 30 + i * 24, m.Y - 10, 1, { soft: 1, s: .85, a: (i % 3 - 1) * .4, n: 3 }))); }));
  else if (k === 'pool') { FX.push({ k: 'bxv', foe: 1, i: d.pj, n: 1, X0: P.X + 40, Y0: P.Y - 40, mo: m, lo: 1, w: 200, l: .5, m: .5 }); later(.5, ok(() => { FX.push({ k: 'pool', foe: 1, id: m.id, X: X(), Y: m.Y, r: 250, l: 2.6, m: 2.6 }); for (let i = 0; i < 3; i++) later(.25 + i * .2, ok(() => shImp(m.id, X() + [-90, 80, 0][i], m.Y + 6, 1, { soft: 1, s: .7, n: 3 }))); })); }
  else if (k === 'drain') for (let i = 0; i < 4; i++) later(.3 + i * .2, ok(() => { suck(X(), m.Y - m.h * .5, 7, m.h); snd('mon', .2, 1.5); }));
}
function fxBk(f, p) {
  if (f.k === 'bxg') { const m = f.mo, X1 = m.X + m.kx, h1 = m.h, top = m.Y - h1 - 300, r = ease(cl(p / .46)), u = cl((p - .56) / .36), e = u * u, X0 = P.X + 96, Y0 = P.Y - 150, bez = v => [X0 + (X1 - X0) * v, Y0 + (top + h1 * .5 - Y0) * v - Math.sin(v * Math.PI) * 150];
    if (!u) { for (let i = 4; i >= 0; i--) { const v = Math.max(0, r - i * .1), [X, Y] = bez(v), h = h1 * (.14 + .9 * v); ghost(f.id, X, Y + h * .5, h, .3, G.t, i ? .13 : .95, -1, 2); } }
    else { const Y = top + h1 * .5 + (m.Y - h1 * .5 - top - h1 * .5) * e, a = p > .93 ? (1 - p) * 14 : 1; for (let i = 3; i >= 0; i--) ghost(f.id, X1, Y + h1 * .5 - i * 88, h1 * 1.04, .5 + .4 * u, G.t, (i ? .16 : .95) * a, -1, 2); }
    x.globalAlpha = 1; return 1; }
  if (f.k === 'bxv') { const m = f.mo, X1 = m.X + m.kx, Y1 = f.lo ? m.Y : m.Y - m.h * (.35 + .12 * (f.n % 3)), s = f.lo ? 30 : [-230, 150, -110, 210][f.n % 4], g = u => [f.X0 + (X1 - f.X0) * u - Math.sin(u * Math.PI) * (f.lo ? 0 : 60), f.Y0 + (Y1 - f.Y0) * u + Math.sin(u * Math.PI) * s], a = p * p * .5 + p * .5; for (let i = 3; i >= 0; i--) { const u = Math.max(0, a - i * .07), [X, Y] = g(u), [X2, Y2] = g(Math.min(1, u + .03)); x.globalAlpha = i ? .22 : 1; shPj(f.i, X, Y, f.w, Math.atan2(Y2 - Y, X2 - X) + Math.PI); } x.globalAlpha = 1; return 1; }
  return 0;
}
/* 꼬마 거인이 비키기: 친구가 뛰어나가거나 돌아오는 길에 겹치면 잠깐 숨었다가 다시 나온다(54판에서 약속한 것) */
function gtHide(X, Y) { const b = [X - 50, Y - 140, 100, 140]; let hit_ = 0; for (const p of POW) { if (p.hd > 0) continue; const [a, c] = gPos(p), h = gH(p) * (p.lp ? p.lp.z || 1 : 1), w = h * .8, B = [a - w / 2, c - h, w, h], ov = Math.max(0, Math.min(b[0] + b[2], B[0] + B[2]) - Math.max(b[0], B[0])) * Math.max(0, Math.min(b[1] + b[3], B[1] + B[3]) - Math.max(b[1], B[1])); if (ov > 1400) hit_ = 1; } for (const o of TN) { const w = o.h * .7; if (Math.abs(o.X - X) < w / 2 + 40 && o.Y > Y - 130 && o.Y - o.h < Y) hit_ = 1; } const t = G.t - (G.ptT === undefined ? G.t : G.ptT); G.ptT = G.t; G.ptA = cl((G.ptA === undefined ? 1 : G.ptA) + (hit_ ? -1 : 1) * Math.max(0, Math.min(.05, t)) / (hit_ ? .1 : .25)); return G.ptA; }
