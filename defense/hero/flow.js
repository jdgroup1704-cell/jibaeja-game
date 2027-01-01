'use strict';
/* ── 94판: 싸움과 강해짐을 한 줄로 ──
   2027-01-01 17:12 대표님 「작은 틀에서만 바꾸지 마. 항상 틀에 갇히지 말고 큰 틀도 바꾸고 하란 말이야」.
   잰 것(kit/first10.py, 93판): 강화를 모르는 손님은 씨앗 넷 모두 9분 내내 1-3이나 1-4에 갇힌다. 이긴 순간은 0.5초, 진 순간은 1.1초이고 강화는 서랍 안에 있다.
   바꾼 틀: ① 처음 이긴 판은 금화가 칼로 모이고 「승리!」가 보인다 ② 강화할 수 있으면 「지금 할 일」을 누르는 그 자리에서 강해진다. 싸움은 안 멈춘다 ③ 지면 얼마나 모자랐는지 보이고, 한 번 누르면 강해져서 바로 다시 싸운다.
   강화 값, 적의 힘, 이길 확률은 안 건드린다. 안 누르면 전과 같이 앞 판으로 간다. 끄는 스위치 FLW = 0 */
let FLW = 1, flC = 0; const FLG = [], flOn = () => FLW && typeof v3 === 'function' && v3() && stg() && !G.wq, flX = X => W / 2 + (X - CX) * BS, flY = Y => BY + Y * BS;
/* 가진 금화로 몇 번 올릴 수 있나(값은 그대로, 세어 보기만) */
function flN() { const u = { ...S.up }; let g = S.gold, n = 0; for (; n < 99; n++) { const L = Object.keys(UP).filter(k => !(UP[k].max && u[k] >= UP[k].max)).map(k => [Math.round(UP[k].c * Math.pow(UP[k].k, u[k])), k]).sort((a, b) => a[0] - b[0])[0]; if (!L || L[0] > g) break; g -= L[0]; u[L[1]]++; } return n; }
/* 지금 강해지면 전투력이 얼마가 되나: 해 보고 그대로 되돌린다(금화와 단계는 안 바뀜) */
function flSee() { const u = { ...S.up }, g = S.gold; let n = 0; for (; n < 500; n++) { const k = Object.keys(UP).filter(q => upG(q) > 0 && S.gold >= cost(q)).sort((a, b) => upG(b) / cost(b) - upG(a) / cost(a))[0]; if (!k) break; S.gold -= cost(k); S.up[k]++; calc(); } const v = C.pw; flC = g - S.gold; S.up = u; S.gold = g; calc(); return v; }
function flUp() { if (!canUp()) return 0; const p = C.pw; maxUp(); drGlow(); G.flu = { t: 0, a: p, b: C.pw }; return 1; }
{
  const w0 = showWin; showWin = function (st, first, ...a) {
    w0(st, first, ...a); if (!flOn() || !first || UI.s || !G.dr || G.dr.kg) return; const B = isB(st); G.hz = B ? 2 : 1; G.flw = { t: 0, st, g: G.dr.g, d: G.dr.dia, it: G.dr.it, up: G.dr.up }; G.dr = null;
    const L = MO.length ? MO.slice(-6) : [{ X: P.X + 260, Y: P.Y, kx: 0 }]; FLG.length = 0; for (let i = 0; i < (B ? 22 : 14); i++) { const m = L[i % L.length]; FLG.push({ x: flX(m.X + (m.kx || 0)) + (i * 37 % 90) - 45, y: flY(m.Y) - 20 - (i * 53 % 50), d: i * .022, s: 34 + i * 7 % 14 }); }
  };
  const l0 = showLose; showLose = function () { const st = S.st, w = G.wave, b = MO.find(m => m.boss && m.hp > 0), hp = b ? Math.max(1, Math.round(b.hp / b.max * 100)) : 0, n = G.nw, on = flOn() && st >= S.best, t0 = toast; if (on) toast = () => {}; /* 진 화면이 같은 말을 크게 하니 위쪽 안내 글은 안 띄운다(390x640에서 「졌어요」를 덮음) */ try { l0(); } finally { toast = t0; } if (!on) return; G.hz = 4.5; G.fl = { t: 0, st, w, n, hp, a: C.pw, b: flSee() }; G.fl.c = flC; later(0, () => { if (G.fl) G.msg = null; }); G.msg = null; };
  const s0 = start; start = function (...a) { G.fl = G.flw = null; FLG.length = 0; s0(...a); };
  const r0 = render; render = function (dt) { for (const k of ['fl', 'flw', 'flu']) if (G[k]) G[k].t += dt; if (G.flu && G.flu.t > 1.2) G.flu = null; r0(dt); };
  const n0 = nowDo; nowDo = function () { const o = n0(); if (!flOn() || o.ok || !canUp() || !/강화/.test(o.t)) return o; return { ...o, t: '눌러서 강해지기', i: 'up', v: 0, m: 0, s: '', f: () => { plog('k', ['fl', 'u']); flUp(); } }; };
  const h0 = hud; hud = function () {
    if (flOn() && G.st === 'lose' && G.fl && !UI.s && !UI.p && !V3H) return flLose(); h0(); if (flOn() && !UI.s && !UI.p) { if (G.st === 'win' && G.flw) { x.setTransform(K, 0, 0, K, 0, 0); v3Top(Math.max(16, H * .012)); flWin(); HIT.push([0, 0, W, H, () => { if (G.flw && G.flw.t > .25) G.hz = Math.min(G.hz, .02); }, 'flx', 1]); } if (G.flu) flRise(); }
  };
}
/* 이긴 순간: 금화가 칼로 모인다. 판 없이 글씨와 그림만 */
function flWin() {
  const o = G.flw, T = o.t, Y = H * .25, u = ease(cl(T / .16)), sx = flX(P.X + KGV) + 70 * BS, sy = flY(P.Y) - 130 * BS;
  for (const c of FLG) { const q = (T - .12 - c.d) / .42; if (q >= 1) continue; const e = q < 0 ? 0 : q * q, z = c.s * (1 + .15 * Math.sin(c.d * 90)); ic('gold', c.x + (sx - c.x) * e, c.y + (sy - c.y) * e - Math.sin(cl(q) * Math.PI) * 90, z); }
  at(W / 2, Y, .6 + .4 * u, () => { tb('승리!', 0, 0, 108, YE); }); if (T < .2) return; const a = '+' + fmt(o.g), z = 52; x.font = z + 'px B,G'; const w = x.measureText(a).width, X = W / 2 - (w + 70) / 2; ic('gold', X + 26, Y + 92, 58); tb(a, X + 66, Y + 93, z, '#fff', 'left');
  if (o.it && o.up) tb('더 좋은 장비를 바로 꼈어요', W / 2, Y + 158, 38, '#7dff8e', 'center', W - 80); else if (o.d) tb('다이아 +' + o.d, W / 2, Y + 158, 38, '#bff2ff');
}
/* 강해진 순간: 기사 위로 전투력이 올라간다 */
function flRise() { const o = G.flu, u = ease(cl(o.t / .3)), X = flX(P.X + KGV), Y = flY(P.Y) - 300 * BS - 40 * u; x.globalAlpha = Math.min(1, (1.2 - o.t) * 4); tb('전투력 ' + fmt(o.b), cl(X / W) * W, Y, 48, YE, 'center'); x.globalAlpha = 1; }
/* 진 순간: 얼마나 아까웠나 → 지금 얼마나 세질 수 있나 → 한 번 눌러 바로 다시 */
function flLose() {
  x.setTransform(K, 0, 0, K, 0, 0); HIT = []; const o = G.fl, T = Math.max(16, H * .012), Y = H * .22, n = flN(), by = H - 400, w = W - 120; x.fillStyle = 'rgba(40,70,150,' + .3 * ease(cl(o.t / .3)) + ')'; x.fillRect(0, 0, W, H); v3Top(T); if (o.t < .35) return;
  const p = o.hp ? 1 - o.hp / 100 : cl((o.w - 1) / Math.max(1, o.n)); tb(p >= .6 ? '조금만 더!' : '졌어요', W / 2, Y, 92, '#fff'); tb(o.hp ? '대장의 체력이 ' + o.hp + '% 남았어요' : p > 0 ? '적이 ' + (o.n - o.w + 1) + '무리 남았어요' : n ? '강해지면 이길 수 있어요' : '금화를 모아 강해져요', W / 2, Y + 96, 42, YE, 'center', W - 60); if (p > 0) { bar(60, Y + 142, w, 30, p * ease(cl((o.t - .35) / .5)), p, '#7fe9ff', '#1fa8e8'); ic('crown', 60 + w, Y + 154, 62); }
  if (o.b > o.a && o.t > .55) { const a = fmt(o.a), z = 46, t = '전투력 ' + a, v = fmt(o.b); x.font = z + 'px B,G'; const w1 = x.measureText(t).width, w2 = x.measureText(v).width, X = W / 2 - (w1 + w2 + 76) / 2; tb(t, X, by - 46, z, '#fff', 'left'); ic('arr', X + w1 + 38, by - 47, 44); tb(v, X + w1 + 76, by - 46, z, '#7dff8e', 'left'); }
  if (o.t < .7) return; const go = () => { S.fm = 0; S.nofw = 0; plog('c', o.st); huntNext(); };
  if (n) { bt('flg', 'red', 60, by, w, 128, '강해져서 다시!', () => { snd('tap', .5); plog('k', ['fl', 'l']); flUp(); go(); }, { z: 50, pulse: 1 }); }
  else bt('flg', 'blue', 60, by, w, 128, '다시 도전', () => { snd('tap', .5); go(); }, { z: 50 });
  /* 강해지는 것만으로 안 되는 손님의 길(화면 시험이 잡음: 처음 만든 판에는 없었다) */ if (wkCan()) bt('wkg', 'blue', W / 2 - 180, by + 214, 360, 96, '약점 훔치기', wkGo, { z: 40 }); else bt('how', 'blue', W / 2 - 180, by + 214, 360, 96, '세지는 길', () => { snd('tap', .4); G.hz = Math.max(G.hz, 4.5); open('lose'); }, { z: 40 });
  tb((n ? '금화 ' + fmt(o.c) + ' 사용. ' : '') + '가만히 있으면 ' + SN_(Math.max(1, S.fm || o.st - 1)) + '로 가요', W / 2, by + 170, 40, '#fff', 'center', W - 60);
}
/* 진 기사: 칼을 짚고 무릎이 꺾이며 주저앉는다. 그리는 모습만 바꾸고 자리(P.X, P.Y)는 그대로 */
{
  const d0 = drawP; drawP = function () {
    if (!flOn() || G.st !== 'lose' || !G.fl) return d0(); const u = ease(cl(G.fl.t / .32)), b = Math.sin(cl((G.fl.t - .32) / .2) * Math.PI) * .03, X = P.X, Y = P.Y; P.an = 'idle'; P.f = 0; P.jy = 0; P.act = null; P.trail.length = 0;
    x.save(); x.translate(X, Y); x.rotate(-.5 * u + b); x.scale(1 + .05 * u, 1 - .2 * u); x.translate(-X, -Y); try { d0(); } finally { x.restore(); }
  };
}
