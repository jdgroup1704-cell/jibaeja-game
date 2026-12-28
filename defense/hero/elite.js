'use strict';
/* ── 53판: 정예의 힘을 빼앗아 되갚기 ──
   진 싸움의 33%가 정예 때문이었다(49판에 잼). 그런데 정예를 빼앗아도 방패만 깨지고 끝이라, 다른 적처럼 돌아서지도 않아 가장 센 적에게서 가장 덜 얻었다.
   이제 정예의 빛나는 순간을 빼앗으면 그 정예는 그 힘을 잃고, 그 힘을 기사가 잠깐 쓴다. 단단한 → 방패, 재빠른 → 빠른 칼, 터지는 → 적 한가운데로 던짐, 나뉘는 → 분신.
   59판: 넷을 한꺼번에 켜 보니 힘이 딱 맞는 손님의 정예 판 승률이 49%에서 69%로 뛰었고, 방패가 작아 빼앗은 줄도 몰랐다. 단단한 정예 하나부터 켠다(ELA).
   ① 단단한 정예가 처음부터 큰 방패를 들고 있다 ② 빼앗으면 그 방패가 뽑혀 날아와 기사 팔에 꽂힌다 ③ 몬스터의 예고한 공격을 통째로 막는다(저절로 둘, 직접 셋. 보스의 공격은 못 막는다. 챗GPT) ④ 다 막거나 시간이 되면 던져서 적 셋을 튕기며 치고 깨진다. 겹쳐 쌓이지 않는다. 견주기 스위치 ELO = 0 */
let ELO = 1, ELA = { hard: 1, fast: 1, split: 1 }; const ELD = { hard: ['단단한 힘', '#a8d8ff', 9], fast: ['재빠른 힘', '#ffe14a', 7], boom: ['터지는 힘', '#ffb070', 1.2], split: ['나뉘는 힘', '#dcb0ff', 8] }, ELK = { sp: .4, bm: .16, bb: .025, cl: .5 };
/* 방패: n 막는 수(저절로, 직접) · t 적이 있는 동안 들고 있는 초 · d 던져서 치는 세기 · h 기사가 든 크기 · f 뽑혀 날아오는 초 · g 한 번 튕기는 초 */
let ELS = { n: [2, 3], t: 6, d: 2, h: 176, f: .56, g: .21, v: 330 };
const elS = () => G.eg && G.eg.k === 'hard' ? G.eg : null, elUp = () => { const e = ELO && elS(); return e && !e.th && e.n > 0 && e.u >= ELS.f ? e : null; }, elF = e => e.N - e.n <= 0 ? 0 : e.n >= 2 ? 1 : 2;
/* 정예가 든 방패의 자리(몸 앞쪽) */
const elAt = m => [m.X + m.ox + m.kx - (m.side || 1) * m.h * .33, m.Y + m.h * .03, m.h * .84], elHas = m => ELO && m.tr === 'hard' && m.el && !m.brk && !m.trs && m.hp > 0;
function elTake(m, au) {
  if (!ELO || !m.el || !m.tr || m.trs || !stg() || !ELA[m.tr]) return; const k = m.tr, D = ELD[k], q = au ? .7 : 1; m.trs = k; G.egN = (G.egN || 0) + 1;
  if (k === 'fast') return ezTake(m, au);
  if (k === 'split') return ecTake(m, au);
  if (k === 'hard') { const [X, Y, h] = elAt(m), n = ELS.n[au ? 0 : 1]; G.eg = { k, n, N: n, u: 0, t: Math.max(2, ELS.t / Math.max(1, atR())) /* 셀수록 싸움이 빨리 끝나니 들고 있는 초도 그만큼 짧게: 6초로 두니 2.5배 손님은 한 번도 못 던지고 이겼다 */, X, Y: Y - h * .5, h, hit: 0, m, sd: m.side || 1 }; snd('swing', .5, .7);
    later(ELS.f, () => { const e = elS(); if (!e || e.u < ELS.f - .1 || e.th) return; e.hit = 1; snd('eq', .6, .8); snd('big', .4, 1.1); G.shake = Math.max(G.shake, 18); buzz(35); const [x_, y_] = elH(e); FX.push({ k: 'ring', foe: 1, X: x_, Y: y_, r: 170, c: '#d8fff4', l: .26, m: .26 }); }); return; }
  m.tr = ''; G.eg = { k, t: D[2] * q, L: D[2] * q, X: m.X + m.kx, Y: m.Y - m.h * .6, u: 0 };
  later(.42, () => { if (!G.eg || G.eg.k !== k) return; say(D[0] + '을 빼앗았다!', 1.1, D[1]); snd('up', .6, .9); buzz(40); if (k === 'boom') elBomb(q); });
}
/* 막기: 예고한 공격이 닿는 순간 부른다(atHit). 막았으면 1. last: 잇달아 떨어지는 것의 마지막에만 센다 */
function elBlk(m, last) {
  if (P.act && P.act.k === 'e' && !m.boss && stg()) { m.pry = 0; return 1; }   /* 번개처럼 오가는 동안은 못 맞힌다 */
  const e = elUp(); if (!e || m.boss || !stg()) return 0; e.hit = 1; e.gA = 0; e.gB = Math.max(e.gB || 0, G.t + .34); const [X, Y] = elH(e), d = P.dir || 1; FX.push({ k: 'elk', foe: 1, bk: 1, X: X + 14 * d, Y, z: last ? 1.55 : 1.2, l: .26, m: .26 }); FX.push({ k: 'ring', foe: 1, X: X + 20 * d, Y, r: last ? 240 : 150, c: '#d8fff4', l: .24, m: .24 }); snd('eq', .6, .95 + Math.random() * .15); snd('hit', .4, .6); G.shake = Math.max(G.shake, last ? 16 : 8); G.stop = Math.max(G.stop || 0, last ? .06 : .02); buzz(18);
  if (last) { m.pry = 0; e.n--; G.elB = (G.elB || 0) + 1; for (let i = 0; i < 6; i++) FX.push({ k: 'bit', foe: 1, X: X + 20 * d, Y, vx: rnd(60, 420) * d, vy: rnd(-460, 60), r: rnd(6, 13), a: rnd(0, 6), c: i % 2 ? '#1f8f8a' : '#e6f4f7', l: .45, m: .45 }); if (e.n <= 0) e.t = Math.min(e.t, .22); } return 1;
}
/* 던지기: 가까운 적부터 셋. 적이 모자라면 있는 만큼 */
function elThrow(e) {
  const L = alive().filter(o => !o.sig && !o.gold && Math.abs(o.ox) < 40); if (!L.length) return; const T = []; let [x0, y0] = elH(e); const s = [x0, y0]; while (T.length < 3 && L.length) { L.sort((a, b) => Math.hypot(a.X + a.kx - x0, a.Y - y0) - Math.hypot(b.X + b.kx - x0, b.Y - y0)); const m = L.shift(); T.push(m); x0 = m.X + m.kx; y0 = m.Y; }
  e.th = { T, w: .2, /* 뒤로 크게 젖혔다가 던진다 */ i: 0, p: 0, x0: s[0], y0: s[1], x: s[0], y: s[1], r: 0, z: e.hh || ELS.h }; G.elW = (G.elW || 0) + 1; P.act = { k: 'w', t: 0, bx: P.X, by: P.Y }; P.dir = T[0].X + T[0].kx >= P.X ? 1 : -1; G.show = Math.max(G.show || 0, .75 + ELS.g * T.length); /* 나는 동안 기사는 칼을 멈추고 지켜본다 */ snd('swing', .6, .7);
}
function elThT(e, dt) {
  const h = e.th, m = h.T[h.i]; if (!m) { elBreak(e); return; } const X = m.X + m.ox + m.kx, Y = m.Y - m.h * .5; if (h.w > 0) { h.w -= dt; h.x = h.x0 = P.X - 30 * (P.dir || 1); h.y = h.y0 = P.Y - 150; h.r -= dt * 9; return; } h.p = Math.min(1, h.p + dt / ELS.g); h.r += dt * 26; const u = h.p; h.x = h.x0 + (X - h.x0) * u; h.y = h.y0 + (Y - h.y0) * u - Math.sin(u * Math.PI) * (h.i ? 70 : 34); NUM = NUM.filter(n => n.me || n.sh || n.t > .4); /* 잔 숫자는 거둔다: 날아가는 방패를 덮는다 */ (h.q = h.q || []).push([h.x, h.y]); if (h.q.length > 13) h.q.shift(); if (u < 1) return;
  if (m.hp > 0) { const l = h.i === h.T.length - 1; FX.push({ k: 'elk', foe: 1, X, Y, dr: h.x0 < X ? 1 : -1, z: 1.25, l: .3, m: .3 }); snd('eq', .5, .85 + h.i * .15); snd('hit', .6, .7); G.shake = Math.max(G.shake, l ? 30 : 20); G.stop = Math.max(G.stop || 0, l ? .08 : .05); buzz(25); NUM = NUM.filter(n => n.me || n.m !== m); dmg(m, SSV * ELS.d * TNK * C.sk * C.ct, 1); NUM.forEach(n => { if (n.m === m) n.sh = 1; }); if (!m.boss) { m.vx = Math.max(m.vx, 520); if (m.hp > 0) m.stun = Math.max(m.stun, .5); } }
  h.i++; h.p = 0; h.x0 = X; h.y0 = Y; if (h.i >= h.T.length) elBreak(e);
}
/* 깨짐: 다섯 조각이 튄다 */
function elBreak(e) { const h = e.th; FX.push({ k: 'els', foe: 1, X: h.x, Y: h.y, z: h.z, l: .75, m: .75 }); for (let i = 0; i < 10; i++) FX.push({ k: 'bit', foe: 1, X: h.x, Y: h.y, vx: rnd(-520, 520), vy: rnd(-640, 80), r: rnd(6, 14), a: rnd(0, 6), c: i % 3 ? '#1f8f8a' : '#e6f4f7', l: .5, m: .5 }); snd('boom', .35, 1.5); G.eg = 0; }
/* 터지는 힘: 덩이 셋이 날아가 적 셋에게. 적이 모자라면 같은 적에게 */
function elBomb(q) { for (let i = 0; i < 3; i++) later(.14 * i, () => { const L = alive().filter(o => Math.abs(o.ox) < 60); if (!L.length || G.st !== 'fight') return; const T = L[i % L.length], X0 = P.X + 40, Y0 = P.Y - 150; FX.push({ k: 'elb', X0, Y0, X: T.X + T.kx, Y: T.Y - 40, l: .38, m: .38 }); later(.38, () => { const X = T.X + T.kx, Y = T.Y; cel('fire', X, Y + 14, 330, { l: .5 }); G.shake = Math.max(G.shake, 18); snd('boom', .5, 1.2); alive().filter(o => Math.hypot(o.X + o.kx - X, o.Y - Y) < 220).forEach(o => dmg(o, o.max * (o.boss ? ELK.bb : ELK.bm) * q, 1, 0, 1)); }); }); }
const elSp = () => ELO && G.eg && G.eg.k === 'fast' ? 1 + ELK.sp : 1;
/* 분신: 기사가 칠 때 뒤의 분신도 다른 적을 친다 */
function elStrike(v, T) { if (!ELO || !G.eg || G.eg.k !== 'split') return; const L = alive().filter(o => o !== T); const o = L[Math.random() * L.length | 0] || (T.hp > 0 ? T : 0); if (o) later(.09, () => { if (o.hp > 0) dmg(o, v * ELK.cl, 0, 1); }); }
/* 방패의 시계: 들고 있는 시간은 칠 적이 있을 때만 준다(파도 사이에는 그대로 들고 간다). 이긴 뒤에도 다음 판까지 들고 서 있다 */
function elHT(e, dt) {
  e.u += dt; e.hit = Math.max(0, e.hit - dt * 4); { const g = e.gB > G.t && e.gA < G.t && !e.th; e.g = cl((e.g || 0) + (g ? dt * 9 : -dt * 7)); if (g && !P.act && G.st === 'fight') P.wait = Math.max(P.wait, .06); } if (G.st === 'win') { e.w = 1; return; } if (e.w || G.st === 'lose' || G.st === 'home') { G.eg = 0; return; } if (e.th) return elThT(e, dt); if (G.st !== 'fight' || e.u < ELS.f + .1) return;
  /* 화난 정예: 재 보니 들고 있는 동안 공격이 거의 안 와서(한 번 빼앗을 때 0.1~0.4번) 막는 모습이 안 보였다. 뺏긴 정예가 바로 덤비고 제 방패에 막힌다. 이미 쓰러졌으면 다른 적이. 늘 막히는 공격이라 어려워지지 않는다 */
  if (!e.am && e.u > ELS.f + .7 && !(P.act && P.act.k === 'c') && !TN.some(o => !o.go) && !alive().some(o => o.fc || o.cast || o.sig)) { const ok = o => o && o.hp > 0 && !o.boss && !o.gold && !o.act && Math.abs(o.ox) < 40, m = ok(e.m) ? e.m : alive().filter(ok).sort((a, b) => Math.hypot(a.X + a.kx - P.X, a.Y - P.Y) - Math.hypot(b.X + b.kx - P.X, b.Y - P.Y))[0]; if (m) { e.am = m; m.stun = 0; m.atd = (ATD[kd(S.st)] || .6) * prK(); foeCast(m, ATW); m.pry = 0; e.gA = G.t + ATW - .28; e.gB = G.t + ATW + .55; /* 이때는 칼을 멈추고 방패를 내민다 */ G.elA = (G.elA || 0) + 1; } }
  if (e.am && e.am.hp > 0 && (e.am.fc || e.am.act) && e.u < ELS.f + 3 && e.n === e.N) return;   /* 덤비는 중이면 던지지 않고 막는다 */
  if (!alive().some(o => Math.abs(o.ox) < 40)) return; if ((e.t -= dt) > 0 || P.act && P.act.k === 'c' || TN.some(o => !o.go)) return; elThrow(e);
}
function elT(dt) { ezT(dt); ecT(dt); const e = G.eg; if (!e) return; if (e.k === 'hard') return elHT(e, dt); if (G.st !== 'fight') { if (G.st === 'win' || G.st === 'lose' || G.st === 'home') G.eg = 0; return; } e.u += dt; e.t -= dt; if (e.t <= 0) G.eg = 0; }
const elPl = (P_, c, w = 9) => { x.beginPath(); P_.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.lineWidth = w; x.strokeStyle = NAVY; x.lineJoin = 'round'; x.stroke(); x.fillStyle = c; x.fill(); };
/* 뒤에: 분신과 빠른 그림자. 앞에: 방패 */
function elBack() { ezBack(); ecBack(); const e = G.eg; if (!e || e.u < .42) return; const a = Math.min(1, (e.u - .42) * 5, e.t * 3); if (e.k === 'split') { x.save(); x.translate(P.X - 128 * (P.dir || 1), P.Y + 26 + P.jy); if (P.dir < 0) x.scale(-1, 1); x.globalAlpha = .82 * a; knS2(P.an || 'idle', P.f, '#b98cff'); x.restore(); x.globalAlpha = 1; } if (e.k === 'fast') for (let i = 3; i; i--) { x.save(); x.translate(P.X - i * 30 * (P.dir || 1), P.Y + P.jy); if (P.dir < 0) x.scale(-1, 1); knS2(P.an || 'idle', Math.max(0, P.f - i), '#ffd21a', (.5 - i * .12) * a); x.restore(); x.globalAlpha = 1; } }
/* 기사가 든 방패의 자리(가운데) */
const elH = e => [P.X + (58 + 34 * ease(e.g || 0) - 22 * e.hit) * (P.dir || 1), P.Y - 84 - 14 * (e.g || 0) + P.jy];
/* 방패 그림 한 장: f 0 성함 1 금 2 많이 금 3 조각. 가운데가 (X, Y), 높이 h */
const elI2 = (f, X, Y, h, r = 0, d = 1, w = 0) => { const k = h / 300; x.save(); x.translate(X, Y); x.rotate(r); x.scale(d * k, k); x.drawImage(IM.x_shd, f * 320, 0, 320, 340, -160, -170, 320, 340); if (w > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, w); x.drawImage(IM.x_shd, f * 320, 0, 320, 340, -160, -170, 320, 340); } x.restore(); };
/* 정예가 들고 있는 방패(drawM 끝에서 부름). 맞으면 밀리며 번쩍 */
function elMob(m, ox, hop) { if (!elHas(m) || !IM.x_shd) return; const [X, Y, h] = elAt(m), d = m.side || 1, k = m.fl > .02 ? 1 : 0; elI2(0, X + ox + 7 * k * d, Y - h * .5 + hop * .6, h * (m.sig ? 1 + .04 * Math.sin(G.t * 40) : 1), (m.sig ? .05 * Math.sin(G.t * 46) : 0) + .06 * k * d, d, k * .35); }
/* 던진 방패의 꼬리와 몸 */
function elFly(e) { const h = e.th, L = h.q || []; if (L.length > 2) for (const [w, c] of [[1, NAVY], [.8, '#2fd3b4'], [.34, '#d8fff4']]) { x.fillStyle = c; x.beginPath(); const R = L.map(([X, Y], i) => { const [a, b] = L[Math.max(0, i - 1)], [p, q] = L[Math.min(L.length - 1, i + 1)], D = Math.hypot(p - a, q - b) || 1, r = i / (L.length - 1) * 58 * w; return [X, Y, -(q - b) / D * r, (p - a) / D * r]; }); R.forEach(([X, Y, a, b]) => x.lineTo(X + a, Y + b)); R.reverse().forEach(([X, Y, a, b]) => x.lineTo(X - a, Y - b)); x.closePath(); x.fill(); } elI2(2, h.x, h.y, h.z * 1.12, h.r); }
function elHold(e) {
  if (e.th) return elFly(e); const d = P.dir || 1, [X, Y] = elH(e);
  if (e.u < ELS.f) { /* 뽑힘: 잠깐 버티다 쑥 뽑혀 크게 돌며 날아온다 */ const p = e.u / ELS.f, a = cl(p / .3), b = ease(cl((p - .3) / .7)); if (p < .3) return elI2(0, e.X - 14 * a * e.sd + Math.sin(p * 90) * 5, e.Y - 10 * a, e.h, -.18 * a * e.sd, e.sd); const X2 = e.X + (X - e.X) * b, Y2 = e.Y + (Y - e.Y) * b - Math.sin(b * Math.PI) * ELS.v, h = e.h * 1.25 + (ELS.h - e.h * 1.25) * b; for (let i = 3; i; i--) { const q = Math.max(0, b - i * .09); x.globalAlpha = .16; elI2(0, e.X + (X - e.X) * q, e.Y + (Y - e.Y) * q - Math.sin(q * Math.PI) * ELS.v, h, -6.28 * q, e.sd); } x.globalAlpha = 1; return elI2(0, X2, Y2, h, -6.28 * b, b > .5 ? d : e.sd); }
  const z = 1 + .22 * Math.max(0, 1 - (e.u - ELS.f) * 7), wn = e.t < .22 && G.st === 'fight' ? .25 : 0; elI2(elF(e), X, Y, ELS.h * z * (1 + .22 * ease(e.g || 0) + .16 * e.hit), (-.06 * (1 - (e.g || 0)) - wn) * d - .12 * e.hit * d, d, e.hit * e.hit * .55);
}
const ELP = [[0, 345, 141, 160, 50, -84], [145, 345, 113, 152, -66, -87], [262, 345, 125, 140, 58, 40], [391, 345, 121, 127, -61, 35], [516, 345, 135, 119, -5, 104]];   /* 다섯 조각의 자리와 가운데에서 떨어진 만큼(kit/shield59.py 가 찍어 줌) */
/* 방패가 뽑혀 오거나 날아다니는 동안 다른 기술 그림(불꽃, 얼음, 번개, 흰 별)은 안 그린다: 방패가 주인공. 58판에서 챗GPT가 짚은 「빼앗을 몬스터가 묻힌다」 */
const ELW = { hyb: 1, wyp: 1, wyx: 1, eck: 1, ezz: 1, ezc: 1, ezb: 1, elk: 1, els: 1, bit: 1, hit: 1, ring: 1, coin: 1, puff: 1, moon: 1, warn: 1, aim: 1, mark: 1, chg: 1, gth: 1, say: 1 }, elHide = f => { const e = elS(); return (ezOn() || ecQ() || wyQ()) && !ELW[f.k] || e && (e.th || e.u < ELS.f + .06) && !ELW[f.k]; };
function fxEl(f, p, q) {
  if (f.k[0] === 'e' && f.k[1] === 'z') return ezFx(f, p, q); if (f.k === 'eck') return ecFx(f, p, q);
  if (f.k === 'elk') { const u = ease(cl(p * 3)), z = (1 - cl((p - .4) / .6)) * (f.z || 1); x.save(); x.translate(f.X, f.Y); for (const [R, c] of [[118, NAVY], [100, '#fff'], [54, '#7ff0d8']]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + .3, r = (i % 2 ? .4 : 1 - (i % 4 ? .2 : 0)) * R * u * z; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); } x.restore(); return 1; }
  if (f.k === 'els') { const k = f.z / 300, t = f.m - f.l; x.globalAlpha = Math.min(1, q * 4); ELP.forEach(([sx, sy, w, h, dx, dy], i) => { const L = Math.hypot(dx, dy), X = f.X + dx * k + dx / L * 520 * t * (1 - t * .5), Y = f.Y + dy * k + dy / L * 330 * t - 260 * t + 1150 * t * t; x.save(); x.translate(X, Y); x.rotate((i % 2 ? -1 : 1) * t * (5 + i)); x.scale(k, k); x.drawImage(IM.x_shd, sx, sy, w, h, -w / 2, -h / 2, w, h); x.restore(); }); x.globalAlpha = 1; return 1; } return 0;
}
function elFront() { const e = G.eg; if (!e) return; if (e.k === 'hard') return IM.x_shd ? elHold(e) : 0; if (e.u < .42) { const u = ease(e.u / .42), X = e.X + (P.X - e.X) * u, Y = e.Y + (P.Y - 110 - e.Y) * u - Math.sin(u * Math.PI) * 90; for (let i = 0; i < 5; i++) { const q = Math.max(0, u - i * .06), x_ = e.X + (P.X - e.X) * q, y_ = e.Y + (P.Y - 110 - e.Y) * q - Math.sin(q * Math.PI) * 90; x.fillStyle = i ? ELD[e.k][1] : NAVY; } x.fillStyle = NAVY; x.beginPath(); x.arc(X, Y, 34, 0, 7); x.fill(); x.fillStyle = ELD[e.k][1]; x.beginPath(); x.arc(X, Y, 26, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - 7, Y - 7, 9, 0, 7); x.fill(); return; }
}
/* 한 색으로 칠한 기사(분신과 그림자): 모습마다 자세마다 다시 칠하지 않게 한 색 그림을 한 번만 만든다 */
let ELI = {}; const elI = (s, c) => ELI[s + c] || (ELI[s + c] = mk(IM[s].width, IM[s].height, g => { g.drawImage(IM[s], 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = c; g.fillRect(0, 0, 9999, 9999); g.globalCompositeOperation = 'destination-in'; g.drawImage(IM[s], 0, 0); })), knS2 = (s, f, c, a = 0) => kn(s, f, elI(s, c), a || x.globalAlpha);

/* ── 60판: 재빠른 정예의 번개 날개 ──
   전에는 이름표에 「재빠른」이라고만 떠서 무엇이 재빠른지 안 보였고, 빼앗아도 얻는 것이 없었다.
   ① 재빠른 정예는 등에 황금 번개 날개를 달고 있다 ② 빼앗으면 날개가 뜯겨 기사 허리에 붙는다 ③ 기사가 번개처럼 적 사이를 지그재그로 오가며 벤다(저절로 넷, 직접 다섯. 챗GPT) ④ 앞으로 돌아와 멈춰 서면 지나간 칼금이 한꺼번에 터진다.
   방패는 오래 버티는 묵직한 힘, 날개는 한순간의 빠른 힘. 질풍 기사의 질주는 앞으로 한 번 지나가는 것이라 모양이 다르다. 방패와 자리가 따로라(G.ez) 둘 다 가질 수 있다 */
let EZS = { n: [4, 5], d: 1.7, f: .44, c: .12, b: .24, h: 210, v: 120 };   /* d 칼금 하나의 세기 · f 날개가 날아오는 초 · c 한 번 베는 초 · b 멈춰 섰다가 터지기까지 */
const ezOn = () => P.act && P.act.k === 'e' || G.ez && G.ez.u < EZS.f, ezHas = m => ELO && ELA.fast && m.tr === 'fast' && m.el && !m.trs && m.hp > 0;
function ezTake(m, au) {
  G.ez = { u: 0, n: EZS.n[au ? 0 : 1], X: m.X + m.ox + m.kx, Y: m.Y - m.h * .55 - (m.fly || 0), h: m.h * 1.15, m }; m.stun = Math.max(m.stun, .3); snd('swing', .5, 1.4);
  later(EZS.f, () => { if (!G.ez) return; snd('bolt', .4, 1.3); G.shake = Math.max(G.shake, 12); buzz(25); FX.push({ k: 'ring', foe: 1, X: P.X, Y: P.Y - 92, r: 170, c: '#ffe14a', l: .24, m: .24 }); });
}
/* 언제: 날개가 붙고, 빼앗는 장면이 끝나고, 칠 적이 있을 때. 없으면 단 채로 다음 파도까지 */
function ezT(dt) {
  const e = G.ez; if (!e) return; e.u += dt; if (G.st === 'win') { e.w = 1; return; } if (e.w || G.st === 'lose' || G.st === 'home') { G.ez = 0; return; }
  if (e.r) { if (!P.act || P.act.k !== 'e') G.ez = 0; return; }   /* 달리다 다른 장면에 끊기면 다시 달리지 않는다 */
  if (G.st !== 'fight' || e.u < EZS.f + .08 || P.act && !(P.act.k === 'w' || P.act.k === 'n') || TN.some(o => !o.go) || sigs().length || G.eg && G.eg.th) return;   /* 빼앗을 기회가 떠 있으면 기다린다: 질주 도중에 빼앗기가 끼어들면 처음부터 다시 달렸다 */
  const L = alive().filter(o => !o.gold && !o.sig && Math.abs(o.ox) < 40); if (!L.length) return;
  L.sort((a, b) => a.X + a.kx - b.X - b.kx); const A = []; for (let i = 0; i < e.n; i++) A.push(L[i % L.length]);
  P.act = { k: 'e', A, i: 0, t: 0, x0: P.X, y0: P.Y, M: [], bx: Math.max(150, Math.min(P.X, HX + 30)), by: P.Y }; P.jy = 0; G.ezN = (G.ezN || 0) + 1; e.r = 1; G.show = Math.max(G.show || 0, .5 + EZS.c * e.n + EZS.b + .3); snd('swing', .6, 1.6);
}
function ezRun(a, dt) {
  a.t += dt; G.show = Math.max(G.show || 0, .3); if (!a.b) NUM = NUM.filter(n => n.me); /* 숫자는 마지막에만 */ const e = G.ez; if (!e || G.st !== 'fight' && G.st !== 'clear') { P.act = null; P.wait = .03; return; }
  if (a.i < a.A.length) {
    const m = a.A[a.i]; if (a.x1 === undefined) { const X = m.X + m.kx, R = CX + (W / 2 - 78) / BS; let sd = P.X < X ? 1 : -1; a.x1 = X + sd * 128; if (a.x1 > R) a.x1 = Math.min(Math.max(P.X + 40, R), R + 20); a.y1 = m.Y + 5; P.dir = a.x1 >= P.X ? 1 : -1; a.x0 = P.X; a.y0 = P.Y; }
    const u = cl(a.t / EZS.c), v = ease(u); P.X = a.x0 + (a.x1 - a.x0) * v; P.Y = a.y0 + (a.y1 - a.y0) * v; P.an = 'slash'; P.f = 20; /* 휘두른 뒤의 자세로 미끄러진다: 큰 흰 칼바람이 든 그림은 기사를 가린다(챗GPT) */ if (P.trail.length < 7) P.trail.push({ s: 'slash', f: 20, X: P.X, Y: P.Y, l: .13, d: P.dir }); if (u < 1) return;
    const X = m.X + m.kx, Y = m.Y - m.h * .5, g = Math.atan2(a.y1 - a.y0, a.x1 - a.x0); FX.push({ k: 'ezz', foe: 1, bk: 1, x0: a.x0, y0: a.y0 - 90, x1: a.x1, y1: a.y1 - 90, l: .34, m: .34 }); a.M.push([m, g + (a.i % 2 ? .5 : -.5)]); { const L_ = EZS.c * (a.A.length - a.i) + .12 + EZS.b; FX.push({ k: 'ezc', foe: 1, mo: m, a: g + (a.i % 2 ? .5 : -.5), l: L_, m: L_ }); }
    FX.push({ k: 'hit', X, Y, r: 60, a: 1, l: .12, m: .12 }); snd('hit', .35, 1.2 + a.i * .08); snd('swing', .35, 1.5 + a.i * .1); G.shake = Math.max(G.shake, 10); m.sq = 1; m.fl = .06; if (!m.boss) { m.stun = Math.max(m.stun, .7); if (!m.cast) m.fc = 0; } a.i++; a.t = 0; a.x1 = undefined; if (a.i >= a.A.length) { a.x0 = P.X; a.y0 = P.Y; } return;
  }
  const u = cl(a.t / .12); P.X = a.x0 + (a.bx - a.x0) * ease(u); P.Y = a.y0 + (a.by - a.y0) * ease(u); if (u < 1) { if (P.trail.length < 14) P.trail.push({ s: 'run', f: 3, X: P.X, Y: P.Y, l: .16, d: -1 }); P.dir = -1; P.an = 'run'; P.f = 3; return; }
  P.dir = 1; if (P.an !== 'idle') { P.an = 'idle'; P.f = 0; } if (a.t < .12 + EZS.b) return;
  if (!a.b) { a.b = 1; const S_ = new Map(); a.M.forEach(([m, g]) => { if (m.hp > 0 || !S_.has(m)) S_.set(m, (S_.get(m) || []).concat(g)); }); G.shake = Math.max(G.shake, 38); G.stop = Math.max(G.stop || 0, .1); snd('boom', .55, .9); snd('bolt', .5, .8); buzz(45); NUM = NUM.filter(n => n.me);
    S_.forEach((L, m) => { const X = m.X + m.kx, Y = m.Y - m.h * .5; L.forEach(g => FX.push({ k: 'ezb', foe: 1, X, Y, a: g, h: m.h, l: .3, m: .3 })); FX.push({ k: 'ring', foe: 1, X, Y, r: 210, c: '#ffe14a', l: .28, m: .28 }); if (m.hp > 0) dmg(m, SSV * EZS.d * L.length * TNK * C.sk * C.ct, 1); if (!m.boss && m.hp <= 0) { m.vx = 1100; m.vy = -700; } });
    for (let i = 0; i < 10; i++) FX.push({ k: 'bit', foe: 1, X: P.X, Y: P.Y - 92, vx: rnd(-420, 420), vy: rnd(-420, 60), r: rnd(6, 12), a: rnd(0, 6), c: i % 3 ? '#ffd21a' : '#fff', l: .45, m: .45 }); G.ez = 0; P.act = { k: 'w', t: .4, bx: P.X, by: P.Y }; G.show = Math.max(G.show || 0, .62); }
}
/* 날개 그림: f 0 편 것 1 내려친 것. 뿌리가 (X, Y), d 1 오른쪽 -1 왼쪽 */
const ezW = (f, X, Y, h, d, r = 0) => { const k = h / 400; x.save(); x.translate(X, Y); x.scale(d * k, k); x.rotate(r); x.drawImage(IM.x_wng, f * 400, 0, 400, 400, -EZR[f][0], -EZR[f][1], 400, 400); x.restore(); };
let EZR = [[30, 317], [28, 40]];
const ezPair = (X, Y, h, t, sp = 9) => { const s = Math.sin(t * sp), f = s > -.2 ? 0 : 1, r = f ? .18 * (s + .6) : -.16 * s; for (const d of [-1, 1]) ezW(f, X + d * h * .06, Y, h, d, r); };
function ezMob(m, ox, hop) { if (!ezHas(m) || !IM.x_wng) return; ezPair(m.X + m.ox + m.kx + ox, m.Y - m.h * .5 + hop, m.h * .95, G.t, m.act || m.fc || G.st === 'come' ? 26 : 11); }
function ezBack() {
  const e = G.ez; if (!e || !IM.x_wng) return; const X = P.X - 6 * (P.dir || 1), Y = P.Y - 96 + P.jy, p = e.u / EZS.f; if (p < 1) return; const z = 1 + .25 * Math.max(0, 1 - (e.u - EZS.f) * 6); ezPair(X, Y, EZS.h * z, G.t, P.act && P.act.k === 'e' ? 34 : 10);
}
/* 뜯겨 날아오는 동안은 맨 앞에 그린다 */
function ezFront() { const e = G.ez; if (!e || !IM.x_wng || e.u >= EZS.f) return; const p = e.u / EZS.f, a = cl(p / .28), b = ease(cl((p - .28) / .72)), X1 = P.X - 6 * (P.dir || 1), Y1 = P.Y - 96; if (p < .28) return ezPair(e.X + Math.sin(p * 120) * 6, e.Y - 26 * a, e.h * (1 + .15 * a), G.t, 40); { const q0 = Math.max(0, b - .62), pt = q => [e.X + (X1 - e.X) * q, e.Y - 26 + (Y1 - e.Y + 26) * q - Math.sin(q * Math.PI) * EZS.v]; x.lineCap = 'round'; x.lineJoin = 'round'; for (const [w, c] of [[30, NAVY], [19, '#ffc400'], [7, '#fff']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); for (let i = 0; i <= 10; i++) x.lineTo(...pt(q0 + (b - q0) * i / 10)); x.stroke(); } }   /* 누구에게서 빼앗았는지 보이게(챗GPT) */
  const h = e.h * 1.15 + (EZS.h - e.h * 1.15) * b; for (let i = 2; i >= 0; i--) { const q = Math.max(0, b - i * .1); x.globalAlpha = i ? .18 : 1; ezPair(e.X + (X1 - e.X) * q, e.Y - 26 + (Y1 - e.Y + 26) * q - Math.sin(q * Math.PI) * EZS.v, h, G.t, 40); } x.globalAlpha = 1; }
const ezLens = (L, w, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -w, L, 0); x.quadraticCurveTo(0, w, -L, 0); x.fill(); };
function ezFx(f, p, q) {
  if (f.k === 'ezz') { const a = Math.atan2(f.y1 - f.y0, f.x1 - f.x0), D = Math.hypot(f.x1 - f.x0, f.y1 - f.y0); x.save(); x.translate((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2); x.rotate(a); for (const [w, c] of [[40, NAVY], [28, '#ffd21a'], [11, '#fff']]) ezLens(D * .56, w * q, c); x.restore(); return 1; }
  if (f.k === 'ezc') { const m = f.mo, u = ease(cl((f.m - f.l) * 12)), L = Math.max(90, m.h * .78) * u; x.save(); x.translate(m.X + m.kx, m.Y - m.h * .5); x.rotate(f.a); for (const [w, c] of [[36, NAVY], [24, '#ffc400'], [9, '#fff']]) ezLens(L, w, c); x.restore(); return 1; }
  if (f.k === 'ezb') { const u = ease(cl(p * 2.4)), L = Math.max(110, f.h * .9) * (1 + .5 * u); x.save(); x.translate(f.X, f.Y); x.rotate(f.a); for (const [w, c] of [[78, NAVY], [62, '#ffd21a'], [34, '#fff']]) ezLens(L, w * u * q * 2, c); x.restore(); return 1; } return 0;
}

/* ── 62판: 나뉘는 정예의 힘, 분신 ──
   전에는 나뉘는 정예를 빼앗아도 얻는 것이 없었고, 빼앗았는데도 쓰러지면 둘로 나뉘었다.
   ① 나뉘는 정예는 보라 겹그림자가 양옆으로 들락거린다 ② 빼앗으면 겹그림자가 찢겨 나와 기사 곁에 내려서며 보라 기사가 된다. 힘을 잃은 정예는 쓰러져도 안 나뉜다
   ③ 분신은 따라 하지 않고 제 발로 다른 적에게 달려가 따로 싸운다(저절로 하나, 직접 둘) ④ 다 싸우면 보랏빛으로 줄어 기사에게 돌아온다. 마지막 합동 베기는 날개의 칼금과 겹쳐 뺐다(챗GPT)
   방패는 버팀, 날개는 한순간, 분신은 두 곳에서 한꺼번에 싸움 */
let ECS = { n: [6, 5], N: [1, 2], d: .66, f: .5, v: 1500, sp: 1.5, c: '#b45cff', o: '#fcf6ff' };   /* n 하나가 베는 수 · N 분신 수(저절로, 직접) · d 한 번의 세기 · f 날아오는 초 · v 달리는 빠르기 · sp 칼질 빠르기 */
const ecHas = m => ELO && ELA.split && m.tr === 'split' && m.el && !m.mini && !m.trs && m.hp > 0;
function ecTake(m, au) {
  const k = au ? 0 : 1; G.ecN = (G.ecN || 0) + 1; m.stun = Math.max(m.stun, .3); snd('swing', .5, .9);
  const X = m.X + m.ox + m.kx, Y = m.Y; G.ec = { u: 0, m, id: m.id, ff: m.ff || 0, z: m.z, h: m.h, d: m.side, X, Y, L: Array.from({ length: ECS.N[k] }, (_, i) => { const q = i ? 1 : -1; return { X0: X, Y0: Y, X: Math.max(100, P.X - 175 + 40 * i), Y: cl(P.Y + 92 * q, GY - 200, GY + 250), q, n: ECS.n[k], st: 0, an: 'idle', f: 0, ft: 0, dir: 1, w: .1 + i * .12, tr: [] }; }) };
  later(ECS.f, () => { const e = G.ec; if (!e) return; snd('up', .5, 1.2); G.shake = Math.max(G.shake, 12); buzz(25); e.L.forEach(c => { FX.push({ k: 'ring', foe: 1, X: c.X, Y: c.Y - 80, r: 170, c: '#d9b8ff', l: .26, m: .26 }); puff(c.X, c.Y + 6, 3, 60, .4); }); });
}
/* 빼앗는 순간부터 첫 칼질까지: 다른 기술 그림과 「새로운 적」 안내를 잠깐 거둔다. 안 그러면 무엇을 빼앗았는지 안 이어진다(챗GPT) */
const ecQ = () => { const e = G.ec; return !!e && !e.w && G.st === 'fight' && e.u < 1.9 && e.L.some(c => !c.h1 && c.st < 3); };
const ecOk = o => o.hp > 0 && !o.gold && !o.sig && Math.abs(o.ox) < 40;
function ecT(dt) {
  const e = G.ec; if (!e) return; e.u += dt; if (G.st === 'win') { e.w = 1; e.L.forEach(c => { if (c.st < 3) { c.st = 0; c.an = 'idle'; c.f = (c.f + dt * 17) % 20; } }); return; } if (e.w || G.st === 'lose' || G.st === 'home') { G.ec = 0; return; }
  if (e.u < ECS.f + .05) return; const hold = P.act && (P.act.k === 'c' || P.act.k === 'e') || G.eg && G.eg.th || TN.some(o => !o.go);   /* 빼앗는 장면과 방패, 날개 장면에는 끼어들지 않고 서서 본다 */
  e.L = e.L.filter(c => c.st < 4); if (!e.L.length) { G.ec = 0; return; }
  if (P.act && P.act.tg) e.mt = P.act.tg;   /* 기사가 칼질 사이에 쉬는 틈에도 기사의 적을 기억해 두고 피한다 */
  for (const c of e.L) {
    c.tr = c.tr.filter(q => (q.l -= dt) > 0);
    if (c.st === 3) { c.o = (c.o || 0) + dt / .32; if (c.o >= 1) { c.st = 4; FX.push({ k: 'ring', foe: 1, X: P.X, Y: P.Y - 92, r: 130, c: '#d9b8ff', l: .2, m: .2 }); } continue; }
    if (c.n <= 0 && c.st === 0) { c.st = 3; c.x0 = c.X; c.y0 = c.Y; snd('swing', .3, 1.5); continue; }
    if (c.st === 0) { if (c.an !== 'idle') { c.an = 'idle'; c.f = 0; } c.f = (c.f + dt * 17) % 20; if (G.st !== 'fight' || hold || (c.w -= dt) > 0) continue;
      const no = e.L.filter(o => o !== c && o.tg).map(o => o.tg), mine = e.mt, L = alive().filter(ecOk); if (!L.length) continue; const s = o => Math.hypot(o.X + o.kx - c.X, o.Y - c.Y) + (o === mine ? 4000 : 0) + (no.includes(o) ? 2000 : 0); L.sort((a, b) => s(a) - s(b)); c.tg = L[0]; c.st = 1; c.an = 'run'; c.f = 0; c.k = 0; }
    if (c.st === 1) { const m = c.tg; if (!ecOk(m) || hold) { c.st = 0; c.w = 0; c.tg = null; continue; } const X = m.X + m.kx, g = m.boss ? bxX(m) : 152, R = CX + (W / 2 - 78) / BS; let sd = c.sd || (m === (P.act && P.act.tg) || c.q > 0 ? 1 : -1), gx = X + sd * g; let oy = sd > 0 ? 8 : -8; if (gx > R) { gx = X - g; if (Math.hypot(gx - P.X, m.Y - P.Y) < 170) { gx = X - g * .62; oy = 104 * (m.Y > GY + 130 ? -1 : m.Y < GY - 130 ? 1 : c.q); } } /* 화면 끝에 몰린 적은 뒤로 돌 자리가 없다: 기사와 겹치지 않게 위나 아래에서 비스듬히 */ if (gx < 70) gx = X + g; const gy = m.Y + oy, D = Math.hypot(gx - c.X, gy - c.Y), v = ECS.v * dt; c.dir = gx >= c.X ? 1 : -1; c.f = (c.f + dt * 40) % 12; if (!c.tr.length || c.tr[c.tr.length - 1].l < .1) c.tr.push({ f: c.f | 0, X: c.X, Y: c.Y, d: c.dir, l: .14 });
      if (D <= v) { c.X = gx; c.Y = gy; c.st = 2; c.an = 'slash'; c.f = 2; c.ft = 0; c.hit = 0; c.dir = X >= gx ? 1 : -1; } else { c.X += (gx - c.X) / D * v; c.Y += (gy - c.Y) / D * v; } continue; }
    if (c.st === 2) { c.ft += dt * ECS.sp; let g = 0; while (c.ft >= SD[c.f] && g++ < 9) { c.ft -= SD[c.f]; c.f++; if (c.f === HIT_F && !c.hit) { c.hit = 1; c.h1 = 1; c.n--; const m = c.tg; if (m.hp > 0) { const X = m.X + m.kx, Y = m.Y - m.h * .5; const L_ = NUM.slice(); dmg(m, SSV * ECS.d * TNK * C.sk * C.ct, 0, 1); NUM = NUM.filter(n => L_.includes(n)); /* 분신의 숫자는 안 띄운다: 따로 싸우는 모습이 숫자에 묻혔다(챗GPT) */ FX.push({ k: 'eck', foe: 1, X, Y, a: c.n % 2 ? .5 : -.5, d: c.dir, h: m.h, l: .2, m: .2 }); m.fl = .06; m.sq = 1; if (!m.boss) { m.vx = Math.max(m.vx, 160); } snd('hit', .3, 1.1 + .1 * (c.n % 3)); G.ecH = (G.ecH || 0) + 1; } } if (c.f >= 21) break; }
      if (c.f >= 21) { c.st = 0; c.w = c.tg.hp > 0 ? 0 : .06; if (c.tg.hp > 0 && c.n > 0 && ecOk(c.tg) && !hold && G.st === 'fight') { c.st = 2; c.f = 2; c.hit = 0; } else c.tg = null; } }
  }
}
/* 보라 기사: 같은 모양, 보라 몸에 굵은 보라 테. 돌아선 내 편(금빛 고리)과 헷갈리지 않게(챗GPT) */
const ecS = s => ELI['_' + s] || (ELI['_' + s] = mk(IM[s].width, IM[s].height, g => { g.drawImage(IM[s], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = ECS.o; g.fillRect(0, 0, 9999, 9999); }));
function ecK(c, a = 1, z = 1) { x.save(); x.translate(c.X, c.Y); x.scale((c.dir < 0 ? -1 : 1) * z, z); for (const [p, q] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, -4]]) { x.save(); x.translate(p, q); kn(c.an, c.f, ecS(c.an), a); x.restore(); } kn(c.an, c.f, elI(c.an, ECS.c), a); x.restore(); x.globalAlpha = 1; }
function ecG(id, ff, X, Y, z, d, a) { const [fw, fh, ax, ay, , N4] = MB[id], n = N4 || 8, im = elI('m_' + id, ECS.c); x.save(); x.translate(X, Y); if (d < 0) x.scale(-1, 1); x.globalAlpha = a; x.drawImage(im, ff % n * fw, (ff / n | 0) * fh, fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.restore(); x.globalAlpha = 1; }
/* 정예 양옆으로 들락거리는 겹그림자(drawM 에서 몸보다 먼저) */
function ecMob(m, ox, hop) { if (!ecHas(m) || !MB[m.id] || !IM['m_' + m.id]) return; const s = m.sig ? .5 + .5 * Math.sin(G.t * 16) : .5 + .5 * Math.sin(G.t * 3.4), w = m.h * (.1 + .3 * s); for (const q of [-1, 1]) ecG(m.id, m.ff || 0, m.X + m.ox + m.kx + ox + q * w, m.Y + hop, m.z, m.side, .72); }
function ecDraw(fr) { const e = G.ec; if (!e || e.u < ECS.f) return; for (const c of e.L) { if (c.st > 2) { if (!fr) continue; const u = ease(c.o || 0), X = c.x0 + (P.X - c.x0) * u, Y = c.y0 + (P.Y - 40 - c.y0) * u; ecK({ ...c, X, Y, an: 'run', f: 3, dir: P.X >= c.x0 ? 1 : -1 }, .95 - .4 * u, 1 - .7 * u); continue; } if (c.Y > P.Y !== !!fr) continue; const z = 1 + .25 * Math.max(0, 1 - (e.u - ECS.f) * 6); shadow(c.X, c.Y - 1, 46, .3); c.tr.forEach(q => { x.save(); x.translate(q.X, q.Y); if (q.d < 0) x.scale(-1, 1); kn('run', q.f, ecS('run'), q.l / .14 * .4); x.restore(); }); ecK(c, .95, z); } }
/* 찢겨 날아오는 동안: 잠깐 양옆으로 벌어졌다가 포물선으로 */
function ecFront() {
  const e = G.ec; if (!e) return; if (e.u >= ECS.f) return ecDraw(1); if (!MB[e.id] || !IM['m_' + e.id]) return; const p = e.u / ECS.f, a = cl(p / .3), b = ease(cl((p - .3) / .7));
  for (const c of e.L) { const X1 = e.X + c.q * e.h * .75 * ease(a), Y1 = e.Y - 24 * a, pt = q => [X1 + (c.X - X1) * q, Y1 + (c.Y - Y1) * q - Math.sin(q * Math.PI) * 190]; if (b > 0) { const q0 = Math.max(0, b - .5); x.lineCap = 'round'; x.lineJoin = 'round'; for (const [w, k] of [[30, NAVY], [19, ECS.c], [7, '#fff']]) { x.lineWidth = w; x.strokeStyle = k; x.beginPath(); for (let i = 0; i <= 10; i++) { const [X, Y] = pt(q0 + (b - q0) * i / 10); x.lineTo(X, Y - e.h * .4); } x.stroke(); } }
    const [X, Y] = pt(b); if (b < .6) ecG(e.id, e.ff, X + (b ? 0 : Math.sin(p * 120) * 5), Y, e.z * (1 - .3 * b), e.d, .92); else ecK({ X, Y, an: 'run', f: 3, dir: 1 }, 1, .7 + .3 * (b - .6) / .4); }
}
const ecBack = () => ecDraw(0);
function ecFx(f, p, q) { if (f.k !== 'eck') return 0; const L = Math.max(100, f.h * .7) * ease(cl(p * 4)); x.save(); x.translate(f.X, f.Y); x.rotate(f.a * f.d); for (const [w, c] of [[52, NAVY], [38, ECS.c], [15, '#fff']]) ezLens(L, w * q, c); x.restore(); return 1; }
