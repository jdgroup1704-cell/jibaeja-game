'use strict';
/* ── 88판: 맞는 그 순간 ──
   12-31 21:40 대표님 「타격감도 사라진듯」, 21:41 「파란 초승달도 그렇고 몬스터를 후 따로놀고 움직임도 왜 부자연스러워진것같지」(영상 3.5초).
   잰 것(kit/feel88.py, cut88.py): 맞은 우두머리가 화면에서 1.7점 밀림, 초승달은 칼이 내려온 뒤 0.2초 동안 허공에 멈춤, 칼끝이 적에 안 닿음, 불꽃은 85판에서 적의 몸을 효과 위에 다시 그리면서(foeTop) 뒤로 숨음, 내 편 기술마다 칼을 든 채 0.9초.
   고친 것: 칼이 내려오며 기사가 앞으로 딛고, 초승달은 적의 몸을 지나 0.11초에 사라지고, 맞은 적은 하얗게 번쩍하며 뒤로 밀렸다 돌아오고, 닿은 자리에 불꽃이 가장 앞에 터지고, 그 숫자만 크게 뜬다. 모두 맞는 그 순간에만.
   싸움의 셈은 안 건드린다: 시간은 화면 시계(felT)로만 재고, 적의 자리(kx)도 그대로 두고 그리는 자리만 옮긴다. 끄는 스위치 FEL = 0 */
let FEL = 1, felT = 0, felD = 1 / 60, felIn = 0, felP = null, felPT = -1, FELW = null; const FELB = [], FELC = [];
/* 89판: 1초에 60장일 때의 몫을 지금 장면의 길이로 바꾼다. 30장으로 느린 휴대폰에서도 같은 빠르기로 움직이게(전에는 맞는 순간 7점 덜 나갔다. kit/fps89.py) */
const felK = k => felOn() ? 1 - Math.pow(1 - k, felD * 60) : k;
const felOn = () => FEL && typeof V3 === 'number' && V3;
/* 칼이 내려오는 동안 앞으로 딛고, 들 때는 뒤로 물러난다 */
function felL() { const a = P.act; if (!felOn() || !a || a.ph !== 'cut' || P.an !== 'slash') return 0; return P.f < 11 ? 14 : P.f < 21 ? -60 : 0; }
/* 초승달의 크기: 때리는 적의 몸을 지나가게 */
function swR(bg, px) { const a = P.act, m = a && a.tg, lo = bg ? 312 : 244; if (!felOn() || !m || !(m.h > 0)) return lo; const d = P.dir || 1; return cl((m.X + m.kx - (px + (bg ? 54 : 40) * d)) * d + m.h * .14, lo, lo * 1.22); }
/* 맞은 적이 밀린 만큼: 0.03초에 밀리고 0.15초까지(불꽃이 걷힌 뒤까지) 버틴 뒤 돌아온다 */
function felO(m) { const v = m.fv; if (!v) return 0; const a = felT - v.t; if (a > .36 || a < 0) { m.fv = null; return 0; } return a < .03 ? .4 + a / .05 : a < .15 ? 1 : 1 - ease((a - .15) / .21); }
{
  const r0 = render; render = function (dt) { felT += dt; felD = Math.max(.001, dt); /* 칼을 드는 동안 남이 건 멈칫은 짧게: 쌓이면 칼을 든 채 굳는다 */ const a = P.act; if (felOn() && a && a.k === 'n' && a.ph === 'cut' && P.f < 12 && !G.cut && G.stop > .03) G.stop = .03; r0(dt); };
  const s0 = strike; strike = function () {
    if (!felOn()) return s0(); const D = P.dir || 1, A = alive().map(m => [m, m.hp]), px = P.X + KGV, R = swR((P.cb + 1) % 3 === 0, px), tg = P.act && P.act.tg; felIn = 1; try { s0(); } finally { felIn = 0; }
    const big = P.cb % 3 === 0, c = SWX; SWX = null; if (c) FELC.push({ t: felT, d: D, X: px + (big ? 54 : 40) * D, Y: P.Y + (P.jy || 0) * .3 - 118, R, C: c.C });
    let L = A.filter(([m, h]) => m.hp < h).map(q => q[0]); if (tg && !L.includes(tg) && tg.hp > 0) L.unshift(tg); L = L.filter(m => (m.X + m.kx - P.X) * D < 420).sort((a, b) => (b === tg) - (a === tg)).slice(0, big ? 4 : 2);
    L.forEach((m, i) => { m.fv = { t: felT, d: D, p: (m.boss ? 38 : 62) * (big ? 1.45 : 1) }; if (i < 3) FELB.push({ t: felT, X: m.X + m.kx - D * m.h * .2 + D * 14, Y: m.Y - m.h * .5, r: (big ? 100 : 70) * (i ? .55 : 1), a: P.cb * 1.7 + i, g: big, s: i ? .7 : 1 }); });
    if (L.length) { G.stop = Math.max(G.stop, big ? .08 : .042); G.kx = Math.max(G.kx, big ? 18 : 9); snd('body', big ? .6 : .3, big ? .85 : 1.1); }
  };
  /* 칼이 낸 숫자와 내 편이 낸 숫자를 섞지 않는다: 섞이면 칼을 들고 있는데 숫자가 바뀐다 */
  const g0 = dmg; dmg = function (m, ...a) { if (!felOn()) return g0(m, ...a); const H = NUM.filter(n => n.m === m && !n.me && !!n.k !== !!felIn); H.forEach(n => n.m = 0); /* 내 편이 큰 기술을 쓰는 동안은 합계만 떠서 내 칼의 숫자가 사라졌다: 칼 숫자는 늘 띄운다 */ const cs = G.cs, L0 = felIn && cs > 0 ? NUM.slice() : 0; if (L0) G.cs = 0; g0(m, ...a); if (L0) { G.cs = cs; const n = NUM.find(n => !L0.includes(n)); if (n) { G.tot.v += n.v; if (G.tot.v > n.v) G.tot.t = Math.min(G.tot.t, .06); } } H.forEach(n => { n.m = m; if (felIn) n.t = Math.max(n.t, .5); }); if (felIn) { const n = NUM.filter(n => n.m === m && !n.me && !H.includes(n)).pop(); if (n && !n.k) { n.k = 1; n.sm = 0; n.Y = Math.max(560, Math.min(m.Y - m.h - (m.boss ? 26 : 8), P.Y - 250)); NUM.forEach(o => { if (!o.k && !o.me && felHit(o, n)) o.t = Math.max(o.t, .54); }); } /* 여럿을 베어도 큰 숫자는 하나: 둘이면 칼과 맞은 자리를 덮는다. 나머지는 번쩍임과 밀림으로 보인다 */ const K = NUM.filter(n => n.k); if (K.length > 1) { const tg = P.act && P.act.tg, b = K.filter(n => n.t < .1).sort((a, b) => (b.m === tg) - (a.m === tg) || b.v - a.v)[0] || K[K.length - 1]; NUM = NUM.filter(n => !n.k || n === b); } } };
  const d0 = drawM; drawM = function (m) { const k = felOn() && m.hp > 0 ? felO(m) : 0; if (!k) return d0(m); const v = m.fv, X = m.X + m.ox + m.kx; x.save(); x.translate(X + v.p * k * v.d, m.Y); x.rotate(.17 * k * v.d); x.scale(1 - .1 * k, 1 + .05 * k); x.translate(-X, -m.Y); try { d0(m); } finally { x.restore(); } };
  /* 자세가 뚝뚝 끊기지 않게 사이를 잇는다. 내려치는 동안만 빠르게 */
  const p0 = swPose; swPose = function () { const w = p0(); if (!felOn()) return w; if (!w) { felP = null; return w; } if (felPT !== felT) { const k = !felP ? 1 : felK(P.f >= 12 && P.f <= 15 ? .8 : .36); felP = w.map((v, i) => i && felP ? felP[i] + (v - felP[i]) * k : v); felPT = felT; } return felP; };
  const t0 = swTop; swTop = function () {
    if (!felOn()) return t0(); felWhite();
    for (let i = FELC.length - 1; i >= 0; i--) { const c = FELC[i], q = (felT - c.t) / .11; if (q >= 1 || q < 0) { FELC.splice(i, 1); continue; } x.save(); x.translate(c.X, c.Y); x.scale(c.d * (1 + .06 * q), 1 + .06 * q); if (q > .72) { x.restore(); continue; } x.globalAlpha = Math.min(1, (.72 - q) * 4); /* 89판: 끝 조각만 남으면 칼끝과 떨어져 보인다. 반원의 절반이 남았을 때 사라진다 */ swMoon(c.R, -2.35 + 3.2 * q, 1.02 + .22 * q, c.C, .66 * (1 - .45 * q)); x.restore(); x.globalAlpha = 1; }
    t0();
    for (let i = FELB.length - 1; i >= 0; i--) { const b = FELB[i], q = (felT - b.t) / .08; if (q >= 1) { FELB.splice(i, 1); continue; } if (q < 0) continue; const z = q < .3 ? .55 + q * 1.9 : 1.12 - .25 * (q - .3); x.globalAlpha = Math.min(1, (1 - q) * 2.4) * b.s; burst(b.X, b.Y, b.r * z, '#ffe14a', b.a); x.globalAlpha = 1; }
  };
}
/* 두 숫자가 서로 겹치는 자리에 있나: 「205」가 「657」 위에 얹혀 「2057」로 읽혔다 */
function numY(n) { return n.ln >= 0 ? n.by_ - n.ln * 64 : n.Y - 30; }
function felHit(o, k) { return Math.abs(o.X - k.X) < 190 && Math.abs(numY(o) - numY(k)) < 72; }
/* 보통 숫자의 줄: 칼 숫자가 떠 있고 겹칠 자리면 그 위로 */
function felLn(n) { const k = NUM.find(o => o.k && o.t < .55); if (!felOn() || n.k || n.me) return 0; const o = NUM.find(o => o !== n && !o.k && !o.me && o.t < .5 && o.t >= n.t && Math.abs(o.X - n.X) < 170 && Math.abs(numY(o) - numY(n)) < 80); if (!k && o || k && o && !felHit(n, k)) { n.by_ = numY(o); return 1; } if (!k || !(felHit(n, k) || Math.abs(n.X - P.X) < 330 && n.Y > P.Y - 310 && n.Y < P.Y + 60)) return 0; n.by_ = Math.min(P.Y - 305, k.Y - 55) - 4; return 1; }
/* 빼앗는 순간의 칼빛 */
function felMoon(z) { const d = P.dir || 1; FELC.push({ t: felT, d, X: P.X + (54 - KGP) * d, Y: P.Y - 118, R: z ? 350 : 312, C: SWK() }); }
/* 다른 숫자와 안 겹치는 첫 줄 */
function felRow(n, l) { while (l < 6 && NUM.some(o => o !== n && !o.me && o.t < .56 && Math.abs(o.X - n.X) < 210 && Math.abs(numY(o) - (n.by_ - l * 64)) < (o.k || o.big || n.big ? 74 : 56))) l++; return l; }
/* 맞은 적을 0.07초 동안 하얗게 */
function felWhite() {
  for (const m of MO) { const f = m.fv, v = m.dv; if (!f || !v || m.hp <= 0) continue; const a = felT - f.t; if (a > .066 || a < 0) continue; const w = v[4], h = v[5]; if (!(w > 0 && h > 0)) continue;
    if (!FELW || FELW.width < w || FELW.height < h) FELW = mk(Math.ceil(Math.max(w, FELW ? FELW.width : 0)), Math.ceil(Math.max(h, FELW ? FELW.height : 0)), () => { }); const g = FELW.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, FELW.width, FELW.height); g.drawImage(v[1], v[2], v[3], w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    x.save(); x.setTransform(v[0]); x.globalAlpha = a < .035 ? .85 : .4; x.drawImage(FELW, 0, 0, w, h, ...v.slice(6)); x.restore(); x.globalAlpha = 1; }
}
