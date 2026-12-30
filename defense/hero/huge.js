'use strict';
/* ── 56판: 직접 누르면 거대해진다 ──
   대표님 기록(12-26 37판, 12-27 50판)에서 직접 누른 것은 81번에 2번, 17번에 2번. 코드를 보니 눌러도 안 눌러도 같은 장면이 나오고 피해만 1.1배와 0.75배로 달랐다. 눈에 다르지 않으니 누를 까닭이 없었다.
   이제 빛날 때 직접 누르면 그 몬스터가 돌아서며 거대해져서 옛 편 한가운데로 떨어져 모두 날려 버린다. 완벽하면 더 크고 두 번.
   저절로 빼앗는 것은 그대로다(챗GPT: 자동의 혜택을 줄이지 않고 수동에 타격감을 더할 것). 새 단추도 새 글도 없다. 견주기 스위치 HGO = 0 */
let HGO = 1, HGS = [1.85, 2.3], HGK = [1.5, 1.2], HGT = .3, HGM = [335, 430];
let hgOn = o => HGO && o && !o.au && !o.boss && !NSV_();
const NSV_ = () => !!window.NSV;
/* 언제: 0.6초에 돌아서며 커지고, 1초에 뛰어올라 1.3초에 적 한가운데로 떨어진다. 완벽하면 한 번 더 튀어 오른다 */
const hgN = o => o.pf ? 2 : 1, hgE = o => 1.3 + HGT * (hgN(o) - 1) + .18;
/* 거인의 몸집: 기사(약 280)보다 늘 크게. 박쥐나 구름처럼 원래 작은 몬스터는 배수만으로는 거인으로 안 보였다 */
const hgS = o => Math.max(HGS[o.pf ? 1 : 0], HGM[o.pf ? 1 : 0] / o.h);
/* 지금 몸집 배수: 돌아서며 커지고, 치고 나서 줄며 친구 자리로 */
function hgZ(o) { if (!hgOn(o)) return 1; const S_ = hgS(o), up = cl((o.t - .58) / .3), b = up < 1 ? ease(up) + .16 * Math.sin(up * Math.PI) : 1; return 1 + (S_ - 1) * (o.go ? 1 - ease(cl(o.go.t / o.go.L * 1.3)) : b); }
/* 오른쪽 끝: 커진 몸이 화면에서 잘리지 않는 자리 */
const hgW = o => o.h * hgS(o) * .76, hgR = o => CX + (W / 2 - 14) / BSL - hgW(o);
const dt_ = (o, t0) => Math.max(0, o.t - t0);
/* 땅이 갈라지는 크기: 완벽할 때의 두 번째는 첫 번째의 1.6배 */
const hgB = (o, last) => o.pf && last ? 1.6 : 1;
/* 떨어지는 순간: 제 기술이 터지고, 땅이 갈라지고, 옛 편이 나가떨어진다 */
function hgHit(o, last) {
  const T = foeT(), [cx, cy] = [o.X, o.Y]; if (G.st !== 'fight' && G.st !== 'clear') return; G.hgN = (G.hgN || 0) + 1;
  FX.push({ k: 'hgi', foe: 1, bk: 1, i: 5, X: cx, Y: cy + 26, w: 500 * hgB(o, last), c: '#7fd0ff', l: .46, m: .46 }); FX.push({ k: 'dcl', foe: 1, bk: 1, i: 4, X: cx, Y: cy + 12, w: 480 * hgB(o, last), l: 1.3, m: 1.3 }); FX.push({ k: 'ring', foe: 1, X: cx, Y: cy - 20, r: 330 * hgB(o, last), c: '#bfe9ff', l: .34, m: .34 }); puff(cx, cy + 8, 7, 320, 1.1); G.shake = Math.max(G.shake, last ? o.pf ? 52 : 36 : 26); G.stop = Math.max(G.stop || 0, last ? o.pf ? .14 : .09 : .05); snd('boom', last ? .6 : .45, last ? .65 : .85); buzz(last ? 45 : 25);
  if (T.length && last) msk(o.id, { X: o.X, Y: o.Y, h: o.h }, T, () => { }, 1.2);
  T.forEach(t => { const m = t.m, sd = t.X < cx - 40 ? -1 : 1; dmg(m, SSV * HGK[o.pf ? 1 : 0] * (o.pf ? 1.5 : 1.1) * TNK * C.sk * C.ct, 1, 1); if (m.boss || m.sig) return; if (m.hp > 0) { m.vx = 520; m.stun = Math.max(m.stun, .8); m.fc = 0; } else { m.vx = 1150 + Math.random() * 300; m.vy = -760 - Math.random() * 260; if (T.indexOf(t) < 5) FX.push({ k: 'flg', foe: 1, mo: m, P: [], l: .6, m: .6 }); } });
  /* 숫자는 하나로 합쳐 크게 한 번: 적마다 뜨면 거인이 글자에 묻힌다 */ if (T.length) { NUM = NUM.filter(n => n.me || n.m !== o && !T.some(t => t.m === n.m)); G.hgv = (last && o.pf ? o.hgv || 0 : 0) + SSV * HGK[o.pf ? 1 : 0] * (o.pf ? 1.5 : 1.1) * TNK * C.sk * C.ct * C.a * T.length; o.hgv = G.hgv; NUM.push({ X: cx, Y: Math.max(cy - o.h * hgS(o) - 60, 660), v: Math.round(G.hgv), m: o, age: 9, big: 1, c: 0, t: 0, vx: 0 }); }
}
/* 돌아선 몬스터의 시계에 얹는다(turnT 가 부름) */
function hgT(o, t0) {
  if (!hgOn(o) || o.go) return; if (t0 < .6 && o.t >= .6) { snd('big', .5, .75); G.shake = Math.max(G.shake, 14); if (stg()) G.show = Math.max(G.show || 0, hgE(o) - .5); }
  /* 커져 있는 동안 적에게 뜨는 잔 숫자는 거둔다: 거인 얼굴을 덮는다 */ if (o.t > .85) NUM = NUM.filter(n => n.me || n.m === o || n.t > .3);
  /* 커지면서 기사 앞으로 나선다: 제자리에서 커지면 기사를 덮는다 */ if (!o.hx && o.t > .58) { const to = Math.min(Math.max(o.X, P.X + hgW(o) + 50), hgR(o)); if (to > o.X) { const d = (to - o.X) * (1 - Math.exp(-dt_(o, t0) * 11)); o.X += d; if (o.X0 !== undefined) o.X0 += d; if (o.X1 !== undefined) o.X1 += d; } }
  if (o.X1 === undefined || o.t < 1) return; const n = hgN(o);
  if (!o.hx) { const T = foeT(); o.hx = [o.X, o.Y, T.length ? Math.min(Math.max(T.reduce((s, t) => s + t.X, 0) / T.length, P.X + 130), hgR(o)) : Math.min(P.X + 260, hgR(o)), T.length ? cl(T.reduce((s, t) => s + t.Y, 0) / T.length + 34, GY - 150, GY + 230) : P.Y + 40]; snd('swing', .45, .6); }
  const v = (o.t - 1) / HGT, i = Math.min(n - 1, v | 0), u = cl(v - i), [x0, y0, x1, y1] = o.hx, q = i ? 1 : ease(u); o.X = o.X0 = o.X1 = x0 + (x1 - x0) * q; o.Y = o.Y0 = o.Y1 = y0 + (y1 - y0) * q; o.hz = v < n ? Math.sin(u * Math.PI) * (i ? 190 : 300) : 0;
  for (let k = 1; k <= n; k++) { const e = 1 + HGT * k; if (t0 < e && o.t >= e) { hgHit(o, k === n); if (k === n) { G.show = Math.min(G.show || 0, .35); if (!alive().length) G.hgq = 1; } } }
}
/* 거인 몸 뒤에 있는 적의 체력 막대는 안 그린다: 거인 얼굴 위에 빨간 막대가 떠 있었다 */
const hgCv = (X, y) => TN.some(o => hgOn(o) && o.tx !== undefined && o.t > .68 && (!o.go || o.go.t < o.go.L * .5) && Math.abs(X - o.tx) < o.h * hgZ(o) * .62 && y > o.ty - 10 && y < o.ty + o.h * hgZ(o));
/* 거인 뒤에서 솟는 땅: 거인을 가리지 않게 뒤에, 번진 그늘은 거의 없이 */
function fxHg(f, p, q) { if (f.k !== 'hgi') return 0; f.dk = .1; fxImp(f, p, q); return 1; }
