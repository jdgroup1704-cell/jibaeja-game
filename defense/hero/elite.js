'use strict';
/* ── 53판: 정예의 힘을 빼앗아 되갚기 ──
   진 싸움의 33%가 정예 때문이었다(49판에 잼). 그런데 정예를 빼앗아도 방패만 깨지고 끝이라, 다른 적처럼 돌아서지도 않아 가장 센 적에게서 가장 덜 얻었다.
   이제 정예의 빛나는 순간을 빼앗으면 그 정예는 그 힘을 잃고, 그 힘을 기사가 잠깐 쓴다. 단단한 → 방패, 재빠른 → 빠른 칼, 터지는 → 적 한가운데로 던짐, 나뉘는 → 분신.
   59판: 넷을 한꺼번에 켜 보니 힘이 딱 맞는 손님의 정예 판 승률이 49%에서 69%로 뛰었고, 방패가 작아 빼앗은 줄도 몰랐다. 단단한 정예 하나부터 켠다(ELA).
   ① 단단한 정예가 처음부터 큰 방패를 들고 있다 ② 빼앗으면 그 방패가 뽑혀 날아와 기사 팔에 꽂힌다 ③ 몬스터의 예고한 공격을 통째로 막는다(저절로 둘, 직접 셋. 보스의 공격은 못 막는다. 챗GPT) ④ 다 막거나 시간이 되면 던져서 적 셋을 튕기며 치고 깨진다. 겹쳐 쌓이지 않는다. 견주기 스위치 ELO = 0 */
let ELO = 1, ELA = { hard: 1 }; const ELD = { hard: ['단단한 힘', '#a8d8ff', 9], fast: ['재빠른 힘', '#ffe14a', 7], boom: ['터지는 힘', '#ffb070', 1.2], split: ['나뉘는 힘', '#dcb0ff', 8] }, ELK = { sp: .4, bm: .16, bb: .025, cl: .5 };
/* 방패: n 막는 수(저절로, 직접) · t 적이 있는 동안 들고 있는 초 · d 던져서 치는 세기 · h 기사가 든 크기 · f 뽑혀 날아오는 초 · g 한 번 튕기는 초 */
let ELS = { n: [2, 3], t: 6, d: 2, h: 176, f: .56, g: .21, v: 330 };
const elS = () => G.eg && G.eg.k === 'hard' ? G.eg : null, elUp = () => { const e = ELO && elS(); return e && !e.th && e.n > 0 && e.u >= ELS.f ? e : null; }, elF = e => e.N - e.n <= 0 ? 0 : e.n >= 2 ? 1 : 2;
/* 정예가 든 방패의 자리(몸 앞쪽) */
const elAt = m => [m.X + m.ox + m.kx - (m.side || 1) * m.h * .33, m.Y + m.h * .03, m.h * .84], elHas = m => ELO && m.tr === 'hard' && m.el && !m.brk && !m.trs && m.hp > 0;
function elTake(m, au) {
  if (!ELO || !m.el || !m.tr || m.trs || !stg() || !ELA[m.tr]) return; const k = m.tr, D = ELD[k], q = au ? .7 : 1; m.trs = k; G.egN = (G.egN || 0) + 1;
  if (k === 'hard') { const [X, Y, h] = elAt(m), n = ELS.n[au ? 0 : 1]; G.eg = { k, n, N: n, u: 0, t: Math.max(2, ELS.t / Math.max(1, atR())) /* 셀수록 싸움이 빨리 끝나니 들고 있는 초도 그만큼 짧게: 6초로 두니 2.5배 손님은 한 번도 못 던지고 이겼다 */, X, Y: Y - h * .5, h, hit: 0, m, sd: m.side || 1 }; snd('swing', .5, .7);
    later(ELS.f, () => { const e = elS(); if (!e || e.u < ELS.f - .1 || e.th) return; e.hit = 1; snd('eq', .6, .8); snd('big', .4, 1.1); G.shake = Math.max(G.shake, 18); buzz(35); const [x_, y_] = elH(e); FX.push({ k: 'ring', foe: 1, X: x_, Y: y_, r: 170, c: '#d8fff4', l: .26, m: .26 }); }); return; }
  m.tr = ''; G.eg = { k, t: D[2] * q, L: D[2] * q, X: m.X + m.kx, Y: m.Y - m.h * .6, u: 0 };
  later(.42, () => { if (!G.eg || G.eg.k !== k) return; say(D[0] + '을 빼앗았다!', 1.1, D[1]); snd('up', .6, .9); buzz(40); if (k === 'boom') elBomb(q); });
}
/* 막기: 예고한 공격이 닿는 순간 부른다(atHit). 막았으면 1. last: 잇달아 떨어지는 것의 마지막에만 센다 */
function elBlk(m, last) {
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
function elT(dt) { const e = G.eg; if (!e) return; if (e.k === 'hard') return elHT(e, dt); if (G.st !== 'fight') { if (G.st === 'win' || G.st === 'lose' || G.st === 'home') G.eg = 0; return; } e.u += dt; e.t -= dt; if (e.t <= 0) G.eg = 0; }
const elPl = (P_, c, w = 9) => { x.beginPath(); P_.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.lineWidth = w; x.strokeStyle = NAVY; x.lineJoin = 'round'; x.stroke(); x.fillStyle = c; x.fill(); };
/* 뒤에: 분신과 빠른 그림자. 앞에: 방패 */
function elBack() { const e = G.eg; if (!e || e.u < .42) return; const a = Math.min(1, (e.u - .42) * 5, e.t * 3); if (e.k === 'split') { x.save(); x.translate(P.X - 128 * (P.dir || 1), P.Y + 26 + P.jy); if (P.dir < 0) x.scale(-1, 1); x.globalAlpha = .82 * a; knS2(P.an || 'idle', P.f, '#b98cff'); x.restore(); x.globalAlpha = 1; } if (e.k === 'fast') for (let i = 3; i; i--) { x.save(); x.translate(P.X - i * 30 * (P.dir || 1), P.Y + P.jy); if (P.dir < 0) x.scale(-1, 1); knS2(P.an || 'idle', Math.max(0, P.f - i), '#ffd21a', (.5 - i * .12) * a); x.restore(); x.globalAlpha = 1; } }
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
const ELW = { elk: 1, els: 1, bit: 1, hit: 1, ring: 1, coin: 1, puff: 1, moon: 1, warn: 1, aim: 1, mark: 1, chg: 1, gth: 1, say: 1 }, elHide = f => { const e = elS(); return e && (e.th || e.u < ELS.f + .06) && !ELW[f.k]; };
function fxEl(f, p, q) {
  if (f.k === 'elk') { const u = ease(cl(p * 3)), z = (1 - cl((p - .4) / .6)) * (f.z || 1); x.save(); x.translate(f.X, f.Y); for (const [R, c] of [[118, NAVY], [100, '#fff'], [54, '#7ff0d8']]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + .3, r = (i % 2 ? .4 : 1 - (i % 4 ? .2 : 0)) * R * u * z; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); } x.restore(); return 1; }
  if (f.k === 'els') { const k = f.z / 300, t = f.m - f.l; x.globalAlpha = Math.min(1, q * 4); ELP.forEach(([sx, sy, w, h, dx, dy], i) => { const L = Math.hypot(dx, dy), X = f.X + dx * k + dx / L * 520 * t * (1 - t * .5), Y = f.Y + dy * k + dy / L * 330 * t - 260 * t + 1150 * t * t; x.save(); x.translate(X, Y); x.rotate((i % 2 ? -1 : 1) * t * (5 + i)); x.scale(k, k); x.drawImage(IM.x_shd, sx, sy, w, h, -w / 2, -h / 2, w, h); x.restore(); }); x.globalAlpha = 1; return 1; } return 0;
}
function elFront() { const e = G.eg; if (!e) return; if (e.k === 'hard') return IM.x_shd ? elHold(e) : 0; if (e.u < .42) { const u = ease(e.u / .42), X = e.X + (P.X - e.X) * u, Y = e.Y + (P.Y - 110 - e.Y) * u - Math.sin(u * Math.PI) * 90; for (let i = 0; i < 5; i++) { const q = Math.max(0, u - i * .06), x_ = e.X + (P.X - e.X) * q, y_ = e.Y + (P.Y - 110 - e.Y) * q - Math.sin(q * Math.PI) * 90; x.fillStyle = i ? ELD[e.k][1] : NAVY; } x.fillStyle = NAVY; x.beginPath(); x.arc(X, Y, 34, 0, 7); x.fill(); x.fillStyle = ELD[e.k][1]; x.beginPath(); x.arc(X, Y, 26, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - 7, Y - 7, 9, 0, 7); x.fill(); return; }
}
/* 한 색으로 칠한 기사(분신과 그림자): 모습마다 자세마다 다시 칠하지 않게 한 색 그림을 한 번만 만든다 */
let ELI = {}; const elI = (s, c) => ELI[s + c] || (ELI[s + c] = mk(IM[s].width, IM[s].height, g => { g.drawImage(IM[s], 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = c; g.fillRect(0, 0, 9999, 9999); g.globalCompositeOperation = 'destination-in'; g.drawImage(IM[s], 0, 0); })), knS2 = (s, f, c, a = 0) => kn(s, f, elI(s, c), a || x.globalAlpha);
