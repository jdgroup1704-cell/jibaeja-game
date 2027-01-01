'use strict';
/* ── 94판: 싸움과 강해짐을 한 줄로 ──
   2027-01-01 17:12 대표님 「작은 틀에서만 바꾸지 마. 항상 틀에 갇히지 말고 큰 틀도 바꾸고 하란 말이야」.
   잰 것(kit/first10.py, 93판): 강화를 모르는 손님은 씨앗 넷 모두 9분 내내 1-3이나 1-4에 갇힌다. 이긴 순간은 0.5초, 진 순간은 1.1초이고 강화는 서랍 안에 있다.
   바꾼 틀: ① 처음 이긴 판은 금화가 칼로 모이고 「승리!」가 보인다 ② 강화할 수 있으면 「지금 할 일」을 누르는 그 자리에서 강해진다. 싸움은 안 멈춘다 ③ 지면 얼마나 모자랐는지 보이고, 한 번 누르면 강해져서 바로 다시 싸운다.
   강화 값, 적의 힘, 이길 확률은 안 건드린다. 안 누르면 전과 같이 앞 판으로 간다. 끄는 스위치 FLW = 0 */
/* 95판: 첫 땅(1-1~1-10)에서만 저절로 강해진다. 2027-01-01 20:38 대표님 「권하는 대로 해 그러면」.
   94판에서도 아무것도 안 누르는 손님은 1-3, 1-4에 갇혔다. 이긴 순간 금화가 칼로 모이면 그 금화로 강해지고, 지면 기다리는 동안 강해져 다시 싸운다. 첫 땅이 끝나면 넘겨준다. 값은 그대로. FLA = 0 이면 끔, FLM = 한 번에 올리는 수.
   잰 것(아무것도 안 누르는 손님 9분, 씨앗 넷): 3번 1-5~1-6, 5번 모두 1-8, 전부 1-8~1-9. 빈틈은 5번이 가장 짧다(62~99초, 전부는 110~186초). 금화가 남아 직접 누를 것도 남는다 */
let FLA = 1, FLM = 5; const flA = st => FLA && flOn() && st <= 10 && S.best <= 11;
/* 처음 한 번은 두 번만 올리고 금화를 남긴다: 바로 다음 싸움에서 화살표와 함께 직접 눌러 볼 기회(챗GPT 95판 상의). 안 누르면 다음에 이길 때 마저 오른다 */
function flAuto() { const p = C.pw, mx = !upT() ? 2 : S.best <= 3 ? FLM + 3 : FLM; /* 둘째 번에는 밀린 몫까지 */ let n = 0; for (; n < mx; n++) { const k = Object.keys(UP).filter(q => upG(q) > 0 && S.gold >= cost(q)).sort((a, b) => upG(b) / cost(b) - upG(a) / cost(a))[0]; if (!k) break; S.gold -= cost(k); S.up[k]++; calc(); } if (!n) return 0; dqi('u', n); save(); snd('up', .5); drGlow(); G.flu = { t: 0, a: p, b: C.pw, n }; return n; }
let FLW = 1, flC = 0; const FLG = [], flOn = () => FLW && typeof v3 === 'function' && v3() && stg() && !G.wq, flX = X => W / 2 + (X - CX) * BS, flY = Y => BY + (typeof wdY === 'function' ? wdY(Y) : Y) * BS - (typeof wdUp === 'function' ? wdUp() : 0);
/* 가진 금화로 몇 번 올릴 수 있나(값은 그대로, 세어 보기만) */
function flN() { const u = { ...S.up }; let g = S.gold, n = 0; for (; n < 99; n++) { const L = Object.keys(UP).filter(k => !(UP[k].max && u[k] >= UP[k].max)).map(k => [Math.round(UP[k].c * Math.pow(UP[k].k, u[k])), k]).sort((a, b) => a[0] - b[0])[0]; if (!L || L[0] > g) break; g -= L[0]; u[L[1]]++; } return n; }
/* 지금 강해지면 전투력이 얼마가 되나: 해 보고 그대로 되돌린다(금화와 단계는 안 바뀜) */
function flSee() { const u = { ...S.up }, g = S.gold; let n = 0; for (; n < 500; n++) { const k = Object.keys(UP).filter(q => upG(q) > 0 && S.gold >= cost(q)).sort((a, b) => upG(b) / cost(b) - upG(a) / cost(a))[0]; if (!k) break; S.gold -= cost(k); S.up[k]++; calc(); } const v = C.pw; flC = g - S.gold; S.up = u; S.gold = g; calc(); return v; }
function flUp() { if (!canUp()) return 0; const p = C.pw; maxUp(); drGlow(); G.flu = { t: 0, a: p, b: C.pw }; return 1; }
{
  const w0 = showWin; showWin = function (st, first, ...a) {
    w0(st, first, ...a); if (!flOn() || !first || UI.s || !G.dr || G.dr.kg) return; const B = isB(st); G.hz = B ? 2 : 1; G.flw = { t: 0, st, g: G.dr.g, d: G.dr.dia, it: G.dr.it, up: G.dr.up }; G.dr = null; if (UI.ts && !UI.ts.b) { G.flw.tw = UI.ts.t; UI.ts = null; }
    const L = MO.length ? MO.slice(-6) : [{ X: P.X + 260, Y: P.Y, kx: 0 }]; FLG.length = 0; for (let i = 0; i < (B ? 22 : 14); i++) { const m = L[i % L.length]; FLG.push({ x: flX(m.X + (m.kx || 0)) + (i * 37 % 90) - 45, y: flY(m.Y) - 20 - (i * 53 % 50), d: i * .022, s: 34 + i * 7 % 14 }); }
  };
  const l0 = showLose; showLose = function () { const st = S.st, w = G.wave, b = MO.find(m => m.boss && m.hp > 0), hp = b ? Math.max(1, Math.round(b.hp / b.max * 100)) : 0, n = G.nw, on = flOn() && st >= S.best, t0 = toast; if (on) toast = () => {}; /* 진 화면이 같은 말을 크게 하니 위쪽 안내 글은 안 띄운다(390x640에서 「졌어요」를 덮음) */ try { l0(); } finally { toast = t0; } if (!on) return; G.hz = 4.5; G.fl = { t: 0, st, w, n, hp, a: C.pw, b: flSee() }; G.fl.c = flC; later(0, () => { if (G.fl) G.msg = null; }); G.msg = null; };
  /* 이긴 순간의 안내 글은 미뤘다가 다음 판에서 보인다(낮은 화면에서 「승리!」를 덮음) */ const tw0 = toast; toast = function (t, h) { if (flOn() && G.st === 'win' && G.flw && !UI.s && !UI.p) { G.flw.tw = t; return; } return tw0(t, h); };
  const s0 = start; start = function (...a) { const tw = G.flw && G.flw.tw; G.fl = G.flw = null; FLG.length = 0; s0(...a); if (tw) later(.5, () => toast(tw)); /* 첫 땅을 지나면 넘겨준다. 1-10은 큰 이김 창이 먼저 뜨니 그 창을 닫고 다음 판이 시작될 때 */ if (FLA && flOn() && !S.flH && S.best >= 11 && G.st !== 'home') { S.flH = 1; save(); if (S.best === 11) G.flh = { t: 0 }; } };
  const r0 = render; render = function (dt) { if (G.flh && !flhW() && (G.flh.t += dt) > 3.4) G.flh = null; for (const k of ['fl', 'flw', 'flu']) if (G[k]) G[k].t += dt; /* 싸우는 동안 대기 칸(UI.tb)에 있던 안내 글도 이긴 순간에는 미룬다 */ if (G.st === 'win' && G.flw && !UI.s && !UI.p) { const q = UI.ts ? UI.ts.t : UI.tb; if (q) { G.flw.tw = q; UI.ts = null; UI.tb = ''; } } /* 95판 */ if (G.flw && !G.flw.au && G.flw.t > .62 && flA(G.flw.st)) { G.flw.au = 1; flAuto(); } if (G.fl && G.st === 'lose' && !G.fl.au && G.fl.t > 3.2 && !UI.s && flA(G.fl.st) && canUp()) { G.fl.au = 1; flAuto(); S.fm = 0; S.nofw = 0; G.hz = Math.min(G.hz, .05); } if (G.flu && G.flu.t > 1.2) G.flu = null; r0(dt); };
  const n0 = nowDo; nowDo = function () { const o = n0(); if (!flOn() || o.ok || !canUp() || !/강화/.test(o.t)) return o; return { ...o, t: '눌러서 강해지기', i: 'up', v: 0, m: 0, s: '', f: () => { plog('k', ['fl', 'u']); flUp(); } }; };
  const h0 = hud; hud = function () {
    if (flOn() && G.st === 'lose' && G.fl && !UI.s && !UI.p && !V3H) return flLose(); h0(); if (flOn() && !UI.s && !UI.p) { if (G.st === 'win' && G.flw) { x.setTransform(K, 0, 0, K, 0, 0); v3Top(Math.max(16, H * .012)); flWin(); HIT.push([0, 0, W, H, () => { if (G.flw && G.flw.t > .25) G.hz = Math.min(G.hz, .02); }, 'flx', 1]); } if (G.flu) flRise(); if (G.flh && !flhW()) { const t = G.flh.t, lo = H < 1600; x.setTransform(K, 0, 0, K, 0, 0); x.globalAlpha = Math.min(1, t * 5, (3.4 - t) * 3); tb('첫 땅을 모두 지났어요!', W / 2, H * (lo ? .2 : .215), 52, YE, 'center', W - 60); tb('이제부터는 직접 골라 강해져요', W / 2, H * (lo ? .2 : .215) + 62, 42, '#fff', 'center', W - 60); x.globalAlpha = 1; } }
  };
}
/* 다른 카드가 떠 있는 동안은 기다린다(「검이 자랐어요!」와 겹침) */
const flhW = () => UI.s || UI.p || V3H || G.swu || G.loot || G.got && G.got.t > 0 || G.nc || G.nm && G.nm.t > 0 || UI.ts || G.cut || HT; /* 줄 선 카드(HQ)는 싸우는 동안 늘 있어 그것까지 기다리면 영영 안 뜬다 */
/* 이긴 순간: 금화가 칼로 모인다. 판 없이 글씨와 그림만 */
function flWin() {
  const o = G.flw, T = o.t, lo = H < 1600, Y = H * (lo ? .215 : .25), d1 = lo ? 80 : 92, d2 = lo ? 134 : 158, /* 낮은 화면에서는 글이 내 편 머리에 닿아 위로 당긴다 */ u = ease(cl(T / .16)), up = flKn(), sx = flX(P.X + (up ? 0 : KGV)) + (up ? -25 : 70) * BS, sy = flY(P.Y) - (up ? 330 : 130) * BS; /* 금화는 치켜든 칼로 */
  for (const c of FLG) { const q = (T - .12 - c.d) / .42; if (q >= 1) continue; const e = q < 0 ? 0 : q * q, z = c.s * (1 + .15 * Math.sin(c.d * 90)); ic('gold', c.x + (sx - c.x) * e, c.y + (sy - c.y) * e - Math.sin(cl(q) * Math.PI) * 90, z); }
  at(W / 2, Y, .6 + .4 * u, () => { tb('승리!', 0, 0, 108, YE); }); if (T < .2) return; const a = '+' + fmt(o.g), z = 52; x.font = z + 'px B,G'; const w = x.measureText(a).width, X = W / 2 - (w + 70) / 2; ic('gold', X + 26, Y + d1, 58); tb(a, X + 66, Y + d1 + 1, z, '#fff', 'left');
  if (o.it && o.up) tb('더 좋은 장비를 바로 꼈어요', W / 2, Y + d2, 38, '#7dff8e', 'center', W - 80); else if (o.d) tb('다이아 +' + o.d, W / 2, Y + d2, 38, '#bff2ff');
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
  tb((n ? '금화 ' + fmt(o.c) + ' 사용. ' : '') + (n && flA(o.st) ? '기다려도 저절로 강해져요' : '가만히 있으면 앞 판으로 가요'), W / 2, by + 170, 40, '#fff', 'center', W - 60);
}
/* 95판: 이긴 기사(칼을 치켜듦)와 진 기사(무릎 꿇고 칼로 버팀)를 새로 그림(드리미나 한 장, kit/kend95.py). 그리는 모습만 바꾸고 자리(P.X, P.Y)는 그대로.
   기본 옷일 때만: 다른 옷이나 망토를 입었으면 그 옷이 벗겨져 보이니 94판의 모습 그대로 */
const FLK = [[0, 0, 364, 292, 196], [368, 0, 332, 556, 214]], flKn = () => IM.kend && (OWN || snOn() < 0 && !S.cape);
function flPose(i, u) { const [a, b, w, h, c] = FLK[i], z = i ? .74 : .59; /* 이긴 순간에만 크게(처음 본 눈: 「이긴 기사의 모습이 작아 기쁨이 약하다」) */ shadow(P.X, P.Y - 1, i ? 86 : 110, .32); x.save(); x.translate(P.X, P.Y + 4); x.scale(z * (1 + .1 * (1 - u)), z * (i ? .86 + .14 * u + .05 * Math.sin(u * Math.PI) : 1.16 - .16 * u)); x.drawImage(OWN ? owEnd() : IM.kend, a, b, w, h, -c, -h, w, h); x.restore(); }
{
  const s1 = start; start = function (...a) { s1(...a); if (!IM.kend && !LDN_.kend && typeof load === 'function') { LDN_.kend = 1; load('kend', 'art/kend.webp', 1).catch(() => { LDN_.kend = 0; }); } };
  const d0 = drawP; drawP = function () {
    if (flOn() && G.st === 'win' && G.flw && flKn() && G.flw.t > .05) { P.trail.length = 0; return flPose(1, ease(cl((G.flw.t - .05) / .16))); }
    if (!flOn() || G.st !== 'lose' || !G.fl) return d0(); const u = ease(cl(G.fl.t / .32)), b = Math.sin(cl((G.fl.t - .32) / .2) * Math.PI) * .03, X = P.X, Y = P.Y; P.an = 'idle'; P.f = 0; P.jy = 0; P.act = null; P.trail.length = 0;
    if (flKn() && G.fl.t > .16) return flPose(0, ease(cl((G.fl.t - .16) / .2)));
    x.save(); x.translate(X, Y); x.rotate(-.5 * u + b); x.scale(1 + .05 * u, 1 - .2 * u); x.translate(-X, -Y); try { d0(); } finally { x.restore(); }
  };
}
