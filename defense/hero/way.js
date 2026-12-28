'use strict';
/* ── 40판: 어떤 기사가 될까 (12-26 11:43 대표님 「강화하는 재미는 뭐가 있고?」) ──
   잰 까닭: 강화 네 줄은 숫자만 오르고, 다섯 판마다 고르는 축복은 다음 판으로 넘어갈 때 게임이 대신 골라 버렸다(hunt.js huntNext). 손님이 고른 것이 싸움에 보이는 일이 없었다.
   챗GPT와 정한 것: 숫자가 높은 카드가 아니라 「보고 싶은 싸움」을 고른다. 깎는 단점은 없고, 싸움 밖에서 공짜로 바꾼다. 선택권은 쌓이고 싸움은 멈추지 않는다.
   열 번 강화마다는 안 씀: 대표님은 14초에 33칸을 올리셨다(12-26 기록). 1-5 를 깬 뒤 처음, 그 뒤 네 판마다(2~3분). 이미 멀리 온 손님은 세 장부터.
   견준 것: 브로테이토는 20초에서 60초까지 길어지는 싸움 사이마다 고름(위키). 버섯커 키우기는 직업을 바꾸는 데 4,000다이아 → 우리는 공짜 */
const WYN = ['질풍 기사', '변신 기사', '협공 기사'], WYC = ['#8fd8ff', '#ffb04a', '#8dff9e'], WYI = ['atk', 'r1', 'mates'],
  WYT = [['꿰뚫는 질주', '늦게 터지는 칼자국', '세 그림자'], ['몬스터 변신', '포효', '완전한 변신'], ['양쪽 협공', '함께 마무리', '하늘 내려찍기']],
  WYD = [['적들 사이를 꿰뚫고 달려요', '벤 자리가 한 번 더 터져요', '그림자 둘이 같이 달려요'], ['빼앗은 몬스터로 변해요', '변신하며 크게 포효해요', '더 커지고 두 배 오래 가요'], ['친구 둘이 양쪽에서 덮쳐요', '기사가 이어서 크게 베어요', '셋이 뛰어올라 내려찍어요']];
const WYF = 6, WYG = 4, WYX = 9;   /* 처음 받는 판(1-5 를 깨면 닿는 여섯째), 그 뒤 몇 판마다, 모두 몇 장 */
let WYV = { dash: 1900, mark: 1500, clone: 1450, turn: [390, 600], t3: 1.35, roar: 1200, pal: 5200, fin: 11, slam: 14500, b: [1.1, 3.1, .6], g: .91 /* g: 변신한 동안 받는 아픔(뒤의 몬스터가 지켜 준다) */ /* 대장과 보스를 칠 때의 배수: 갈래마다 막히는 관문에서 고르게 */ }, WYQ = { dash: 3, pal: 4.6, form: [3, 6] };
const wyS = () => { if (!S.wy) { const g = S.best >= WYF ? Math.min(3, 1 + ((S.best - WYF) / WYG | 0)) : 0; S.wy = { l: [0, 0, 0], on: -1, p: g, g, n: g ? S.best + WYG : WYF }; } return S.wy; };
/* 판에 닿을 때마다 선택권 한 장(쌓인다) */
function wyGain() { const w = wyS(); let k = 0; while (S.best >= w.n && w.g < WYX) { w.g++; w.p++; w.n += WYG; k = 1; } if (k) save(); return k; }
/* 고른 만큼 적도 조금 단단해지고 세진다(끼고 있는 기사의 단계로). 안 그러면 셋째 단계에서 보통 판과 보스를 99% 이긴다(잰 값). [체력, 아픔] */
let WYE = [[1, 1], [1.07, 1.08], [1.11, 1.12], [1.16, 1.18]], WYR = 3;
/* 고른 뒤 WYR 판 동안은 적이 그대로다(확 세진 것이 느껴지게). 챗GPT: 「내가 강해졌는데 적도 따라 강해지면 보람이 준다. 판 번호로 고정하라」 → 판 번호로만 하면 안 고른 손님이 막혀서, 고른 손님에게만 세 판 뒤부터 */
const wyLv = () => { const w = S.wy; return !w || w.on < 0 ? 0 : S.st >= (w.t || 0) ? w.l[w.on] : Math.min(w.e || 0, w.l[w.on]); }, wyE = k => HN() && stg() ? WYE[wyLv()][k] : 1;
const wyL = i => wyS().on === i && stg() && HN() ? wyS().l[i] : 0, wyCan = () => HN() && !first1() && wyS().p > 0 && wyS().l.some(v => v < 3), wyAsk = () => wyCan() && S.best >= WYF && (UI.wyN || 0) !== S.best;
/* 고른 순간: 바로 그 싸움이 나온다(10초 안에 달라져 보이게) */
function wyPick(i) {
  const w = wyS(); let up = 0; if (w.p > 0 && w.l[i] < 3) { if (S.best >= (w.t || 0)) w.e = w.on >= 0 ? w.l[w.on] : 0; w.t = S.best + WYR; w.p--; w.l[i]++; up = 1; } else if (!w.l[i]) return 0; w.on = i; save(); plog('y', [i, w.l[i], w.p, up]); if (S.best <= 12) lg('싸움법', WYN[i] + ' ' + w.l[i]);
  snd('up', .6, 1.05); snd('open', .5, 1.2); buzz(40); G.wzN = 2; G.wpT = .5; G.wyT = 1; if (up && !w.l.some((v, k) => k !== i ? v : v > 1)) G.wyQ = 2.4; toast(WYN[i] + (up ? ' ' + w.l[i] + '단계! ' + WYT[i][w.l[i] - 1] : '로 바꿨어요')); return 1;
}
/* ── 질풍 기사: 큰 베기 WYQ.dash 번마다 적들 사이를 꿰뚫고 달린다 ── */
const wyBusy = (s = .55) => quiet(s) || !!G.cut || MO.some(m => m.hp > 0 && m.cast && m.cast.go);
function wyBig() { if (wyL(0)) G.wzN = (G.wzN || 0) + 1; }
function wyDash(L) {
  const lv = wyL(0); if (!lv || (G.wzN || 0) < WYQ.dash || wyBusy(.9)) return null; G.wzN = 0; const lim = CX + (W / 2 - 165) / BS, T = L.slice().sort((a, b) => a.X + a.kx - b.X - b.kx), A = [], end = Math.min(lim, Math.max(...T.map(m => m.X + m.kx)) + 170);
  if (T.length < 3) { const m = T[T.length - 1], X = m.X + m.kx; A.push([X, m.Y - 26, m], [end, m.Y - 50, 0], [X, m.Y + 34, m], [Math.max(P.X - 40, X - 260), m.Y + 40, 0], [X, m.Y + 2, m], [end, m.Y + 4, 0]); if (T.length > 1) A[2] = [T[0].X + T[0].kx, T[0].Y + 10, T[0]]; }
  else { T.slice(0, 6).forEach(m => A.push([m.X + m.kx, m.Y + 6, m])); A.push([end, P.Y, 0]); }
  G.wzC = (G.wzC || 0) + 1; snd('swing', .6, .7); snd('big', .3, 1.5); G.zoom = Math.max(G.zoom, .35); P.jy = 0; calm(); G.show = Math.max(G.show || 0, .5);   /* 새 동작이 나오는 동안은 저절로 나가는 기술과 친구 기술을 잠깐 쉬게 해서 한눈에 보이게(12-26 사진: 가고일과 얼음이 덮어 무엇인지 몰랐다) */ return { k: 'z', ph: 'z', t: 0, i: 0, A, lv, tr: 0, hs: [] };
}
function wyRun(a, dt) {   /* hero() 에서 부른다 */
  a.t += dt; let v = 1950 * dt, g = 0; P.an = 'slash'; P.f = 8 + (a.t * 30 | 0) % 6; P.jy = 0; G.hdT = 0;
  a.hs.push([P.X, P.Y, P.dir]); if (a.hs.length > 14) a.hs.shift();
  while (v > 0 && a.i < a.A.length && g++ < 9) {
    const [X, Y, m] = a.A[a.i], D = Math.hypot(X - P.X, Y - P.Y); if (Math.abs(X - P.X) > 8) P.dir = X < P.X ? -1 : 1;
    if (D <= v) { v -= D; P.X = X; P.Y = Y; a.i++; if (m) wyCut(m, a); } else { P.X += (X - P.X) / D * v; P.Y += (Y - P.Y) / D * v; v = 0; }
  }
  if ((a.tr -= dt) <= 0) { a.tr = .04; P.trail.push({ s: 'slash', f: P.f | 0, X: P.X, Y: P.Y, l: .15, d: P.dir }); FX.push({ k: 'wyl', X: P.X, Y: P.Y - 96, l: .24, m: .24, c: snC(0, 0) }); if (snOn() === 0) { a.fr = (a.fr || 0) + 1; if (a.fr % 2) snFire(P.X - 20, P.Y + 14, 190, .9); FX.push({ k: 'sne', X: P.X, Y: P.Y - rnd(20, 150), vx: rnd(-80, 80), vy: rnd(-320, -120), r: rnd(10, 20), c: '#ff8a3a', l: .5, m: .5 }); } }
  if (a.i >= a.A.length) { if (a.lv > 2) for (const j of [0, 1]) { const q = a.hs[Math.max(0, a.hs.length - 4 - j * 3)] || [P.X, P.Y, 1]; FX.push({ k: 'wyk', X: q[0], Y: q[1] + (j ? 104 : -112), dr: q[2], l: .3, m: .3, f: 12 }); } P.act = null; P.wait = .05; P.dir = 1; P.cb = 0; }
}
function wyCut(m, a) {
  const K = swK(), X = m.X + m.kx, Y = m.Y - m.h * .45, n = a.A.filter(q => q[2]).length; G.wyA = 0; if (snOn() === 0) later(.06, () => snFire(X, m.Y + 16, 300, .8)); if (m.hp > 0) wyDmg(0, m, WYV.dash * K * 3 / Math.max(3, n) * (m.boss ? WYV.b[0] : 1), 1); FX.push({ k: 'moon', i: 3, X, Y, f: P.dir < 0, w: 330, vx: 900 * P.dir, l: .2, m: .2, a: rnd(-.5, .5), al: 1.2 }); boomAt(X, Y, 84, '#cfe6ff'); G.shake = Math.max(G.shake, 14); G.stop = Math.max(G.stop, .02); snd('hit', .4, rnd(1.1, 1.3)); snd('swing', .35, 1.5);
  if (a.lv > 1) { FX.push({ k: 'wyx', mo: m, X, Y, a: rnd(-.25, .25), l: .55, m: .55 }); later(.5, () => { if (m.hp <= 0) return; const x1 = m.X + m.kx, y1 = m.Y - m.h * .45; boomAt(x1, y1, 120, '#8fd8ff', .3); FX.push({ k: 'ring', X: x1, Y: y1, r: 170, c: '#8fd8ff', l: .28, m: .28 }); wyDmg(0, m, WYV.mark * K * 3 / Math.max(3, n) * (m.boss ? WYV.b[0] : 1)); G.shake = Math.max(G.shake, 10); snd('boom', .22, 1.6); }); }
  if (a.lv > 2) for (const d of [.07, .14]) later(d, () => { if (m.hp <= 0) return; const x1 = m.X + m.kx, y1 = m.Y - m.h * .45; FX.push({ k: 'moon', i: 1, X: x1, Y: y1 + (d > .1 ? 60 : -60), f: P.dir < 0, w: 280, vx: 700 * P.dir, l: .18, m: .18, a: d > .1 ? .5 : -.5, al: 1 }); wyDmg(0, m, WYV.clone * K * 3 / Math.max(3, n) * (m.boss ? WYV.b[0] : 1)); });
}
/* 어느 길로 얼마나 깎았는지(재기 도구 kit/waydps.py 가 읽는다) */
function wyDmg(i, m, v, big) { const h = m.hp; dmg(m, v, big); G.wyH = G.wyH || [0, 0, 0]; G.wyH[i] += Math.max(0, h - Math.max(0, m.hp)); }
/* ── 변신 기사: 빼앗은 몬스터의 큰 혼이 기사 뒤에 서서 같이 친다 ── */
function wyForm(id) {
  const lv = wyL(1); if (!lv || !MB[id]) return; const L = WYQ.form[lv > 2 ? 1 : 0], f = G.wf; G.wfC = (G.wfC || 0) + 1; G.wf = { id: snOn() === 1 ? 'drag' : id, gd: snOn() === 1 ? 1 : 0, t: L, L, lv, X: f ? f.X : P.X - 130, Y: f ? f.Y : P.Y - 10, a: 0, n: 0, s: f ? 1 : 0 }; const c = snC(1, FC[MEL[id]]); if (snOn() === 1) { G.shake = Math.max(G.shake, 24); shine('#ffd84a', P.X, P.Y - 150, 640, .6); }
  shine(c, P.X, P.Y - 100, 480, .5); FX.push({ k: 'ring', X: P.X, Y: P.Y - 60, r: 260, c, l: .4, m: .4 }); rayb(c, P.X, P.Y - 130, 460, .5); snd('up', .5, .8); snd('mon', .5, .7); G.zoom = Math.max(G.zoom, .5);
  if (lv > 1) later(.16, () => { if (G.st !== 'fight') return; snd('mon', .7, .5); snd('boom', .4, .8); G.shake = Math.max(G.shake, 30); for (let r = 0; r < 3; r++) FX.push({ k: 'ring', X: P.X, Y: P.Y - 90, r: 300 + r * 150, c, l: .45, m: .45, d: r * .07 }); alive().forEach(m => { if (!m.boss && !m.sig && !m.fc && !m.dsh) m.vx += 420; wyDmg(1, m, WYV.roar * swK()); boomAt(m.X + m.kx, m.Y - m.h * .5, 80, c); }); });
}
function wySwing(big, L, K) {   /* strike() 에서: 변신한 동안 벨 때마다 */
  const f = G.wf; if (!f || !wyL(1)) return; f.a = 1; f.n++; const c = f.gd ? '#ffc93a' : FC[MEL[f.id]], v = WYV.turn[big ? 1 : 0] * K * (f.lv > 2 ? WYV.t3 : 1), T = big ? alive().filter(m => Math.abs(m.X + m.kx - P.X - 170) < 330).slice(0, 5) : L.slice(0, 2);
  later(.05, () => T.forEach(m => { if (m.hp <= 0) return; const X = m.X + m.kx, Y = m.Y - m.h * .5; boomAt(X, Y, big ? 120 : 80, c); FX.push({ k: 'imp', i: big ? 4 : 1, X, Y, w: big ? 230 : 170, c, a: rnd(-.4, .4), l: .24, m: .24 }); wyDmg(1, m, v * (m.boss ? WYV.b[1] : 1), big); })); if (big) { G.shake = Math.max(G.shake, 20); snd('boom', .3, 1.1); bits(MEL[f.id], P.X + 180, P.Y - 90, 6, .9, .9); }
}
function drawWf() {   /* drawP() 바로 앞 */
  const f = G.wf; if (!f) return; const p = Math.min(1, (f.L - f.t) * 6), q = Math.min(1, f.t * 3), al = p * q, h = (f.lv > 2 ? 400 : 310) * (f.gd ? 1.25 : 1) * (.7 + .3 * ease(p)), au = f.gd ? 1 : isAu(f.id), c = f.gd ? '#ffc93a' : FC[MEL[f.id]], k = f.a > 0 ? Math.sin((1 - f.a) * Math.PI) : 0, X = f.X + k * 120 * (P.dir || 1), Y = f.Y - k * 26 - Math.abs(Math.sin(G.t * 3)) * 8;
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 * al; x.drawImage(glow(c), X - h * .9, Y - h * 1.3, h * 1.8, h * 1.8); x.globalCompositeOperation = 'source-over'; ghost(f.id, X, Y, h, f.a > 0 ? 1 - f.a : -1, G.t, (f.gd ? .92 : .8) * al * (shBQ() ? .45 : 1), P.dir || 1, au); if (f.gd) snSheen(f.id, X, Y, h, f.a > 0 ? 1 - f.a : -1, G.t, al, P.dir || 1);
  /* 기사 몸을 도는 기운: 남은 시간만큼 */
  const n = f.lv > 2 ? 7 : 5; for (let i = 0; i < n; i++) { const u = (G.t * 1.1 + i / n) % 1, a = G.t * 4 + i * 2.2, xx = P.X + Math.cos(a) * 74, yy = P.Y - 8 - u * 210, s = 11 * (1 - u * .6); x.globalAlpha = al * (1 - u); x.fillStyle = NAVY; x.beginPath(); x.arc(xx, yy, s + 4, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(xx, yy, s, 0, 7); x.fill(); } x.globalAlpha = 1;
}
/* ── 협공 기사: 친구 둘이 자리를 박차고 양쪽에서 함께 덮친다. 셋째 단계는 셋이 뛰어올라 한 점에 ── */
function wyPals(dt) {
  const lv = wyL(2); if (!lv || G.st !== 'fight') return; if ((G.wpT = (G.wpT === undefined ? 2 : G.wpT) - dt) > 0) return; const T = alive().filter(m => !m.sig && !m.gold), R = POW.filter(p => !p.br && !p.lp && !(p.hd > 0) && p.in > .6);
  if (!T.length || !R.length || wyBusy(1.1) || MO.some(m => m.hp > 0 && m.cast)) {   /* 보스가 큰 기술을 준비하는 동안은 미룬다: 친구들이 그 몸을 덮는다(39판에서 고친 것) */ G.wpT = .25; return; } G.wpT = WYQ.pal; G.wpC = (G.wpC || 0) + 1; const sl_ = lv > 2 && G.wpC % 2 === 0 && R.length > 1, m = T.sort((a, b) => b.hp - a.hp)[0], X = m.X + m.kx, Y = m.Y, A = sl_ ? R : R.slice().sort((a, b) => (a.wl || 0) - (b.wl || 0)).slice(0, 2), w = Math.max(96, m.h * .4), lim = CX + (W / 2 - 80) / BS, hit = sl_ ? .5 : .26;
  A.forEach((p, i) => { p.wl = G.t; p.lp = { t: 0, L: sl_ ? 1.25 : 1, u: sl_ ? .48 : .22, X: sl_ ? cl(X + (i - 1) * 84, 200, lim) : i ? Math.min(lim, X + w) : X - w, Y: Y + (sl_ ? 20 + (i === 1 ? 26 : 0) : i ? -16 : 34), z: sl_ ? 1.6 : 1.6, r: 9, h: sl_ ? 330 : 90, fc: i && !sl_ ? -1 : 1 }; p.a = 0; p.pop = 0; p.cd = Math.max(p.cd, 1.6); const [a, b] = gPos0(p); suck2(a, b - 60, X, Y - 60, isAu(p.id) ? '#ffd24a' : '#59d0ff'); });
  if (snOn() === 2) later(Math.max(0, hit - .34), () => { if (G.st === 'fight') snStar(m.X + m.kx, m.Y - m.h * .3, sl_ ? 5 : 3); }); calm(); G.show = Math.max(G.show || 0, hit + .32); snd('swing', .5, 1.1); later(hit, () => {
    if (G.st !== 'fight') return; A.forEach(p => { p.a = .8; }); const X1 = m.X + m.kx, Y1 = m.Y; G.shake = Math.max(G.shake, sl_ ? 40 : 22); G.stop = Math.max(G.stop, sl_ ? .09 : .05); snd('body', .6); snd(sl_ ? 'boom' : 'hit', .55, .9); FX.push({ k: 'wyp', X: X1, Y: Y1 - m.h * .45, r: sl_ ? 260 : 190, l: .34, m: .34 }); A.forEach((p, i) => { const c = FC[MEL[p.id]]; boomAt(X1 + (i - .5) * 60, Y1 - m.h * .5, sl_ ? 170 : 120, c, .28); bits(MEL[p.id], X1, Y1 - m.h * .5, 6, .9, .9); }); FX.push({ k: 'ring', X: X1, Y: Y1 - 20, r: sl_ ? 460 : 260, c: '#fff3b0', l: .36, m: .36 }); if (sl_ && shOk()) { FX.push({ k: 'dcl', bk: 1, i: 4, X: X1, Y: Y1 + 10, w: 420, l: 1.1, m: 1.1 }); puff(X1, Y1 + 8, 8, 220, .8); G.zoom = Math.max(G.zoom, .6); }
    const v = (sl_ ? WYV.slam : WYV.pal * (A.length > 1 ? 1 : .6)) * C.sk; if (sl_) alive().filter(q => Math.abs(q.X + q.kx - X1) < 300).forEach(q => wyDmg(2, q, v * (q === m ? 1 : .45) * (q.boss ? WYV.b[2] : 1), 1)); else { wyDmg(2, m, v * (m.boss ? WYV.b[2] : 1), 1); alive().filter(q => q !== m && Math.abs(q.X + q.kx - X1) < 170 && Math.abs(q.Y - Y1) < 130).slice(0, 2).forEach(q => wyDmg(2, q, v * .4)); }
    if (lv > 1 && !(P.act && P.act.k === 'c')) later(.12, () => { if (G.st !== 'fight' || G.cut || stg() && sgLeft() < .4 || P.act && 'cz'.includes(P.act.k)) return; const t = m.hp > 0 ? m : alive()[0]; if (!t) return; P.cb = 2; G.wyFn = 1; P.act = { k: 'n', tg: t, ph: 'dash', t: 0 }; P.an = ''; shine('#8dff9e', P.X, P.Y - 100, 260, .3); });
  });
}
function wyFin(L, K) { if (!G.wyFn) return; G.wyFn = 0; if (!wyL(2)) return; const m = L[0]; if (!m) return; const X = m.X + m.kx, Y = m.Y - m.h * .5; boomAt(X, Y, 150, '#8dff9e', .3); FX.push({ k: 'ring', X, Y, r: 240, c: '#8dff9e', l: .3, m: .3 }); wyDmg(2, m, 520 * K * WYV.fin * (m.boss ? WYV.b[2] : 1), 1); G.shake = Math.max(G.shake, 24); }
function wyTick(dt) {
  if (G.wf) { const f = G.wf; if (G.st === 'fight' && !(G.show > 0)) f.t -= dt; if (f.a > 0) f.a = Math.max(0, f.a - dt / .3); const k = Math.min(1, dt * 9); f.X += (P.X - 120 * (P.dir || 1) - f.X) * k; f.Y += (P.Y - 14 - f.Y) * k; if (f.t <= 0 || !wyL(1) || G.st === 'win' || G.st === 'lose') G.wf = null; }
  if (G.wyQ > 0 && G.st === 'fight' && !UI.s && !UI.p) G.wyQ -= dt;
  if (G.wyT && G.st === 'fight' && !UI.s && !UI.p) { G.wyT = 0; if (wyL(1)) { const m = alive()[0], p = POW.find(p => !p.br); wyForm(p ? p.id : m ? midOf(m) : 'slime'); } }   /* 방금 고른 변신은 다음 빼앗기를 기다리지 않고 한 번 보여 준다 */
  wyPals(dt); amTick(dt); hyFight(dt);
}
/* 새 그림 둘: 그림자 기사, 남은 칼자국 */
function fxWyk(f, p, q) { x.save(); x.translate(f.X, f.Y); if (f.dr < 0) x.scale(-1, 1); kn('slash', f.f, 0, q * .75); knS('slash', f.f, q * .4); x.restore(); x.globalAlpha = 1; }
/* 달린 자리에 남는 빛줄기(안개처럼 뭉치지 않게 가늘게) */
function fxWyl(f, p, q) { x.save(); x.translate(f.X, f.Y); x.globalCompositeOperation = 'lighter'; x.globalAlpha = q * .5; x.drawImage(glow(f.c || '#58b8ff'), -190, -16 * q, 380, 32 * q); x.drawImage(glow('#fff'), -120, -6 * q + 26, 240, 12 * q); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
/* 협공이 맞는 순간: 초록 큰 별과 바닥 고리(협공 기사의 빛) */
function fxWyp(f, p, q) { const r = f.r * (.5 + .6 * ease(Math.min(1, p * 2.4))), a = Math.min(1, q * 2.2); x.save(); x.translate(f.X, f.Y); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * .7; x.drawImage(glow('#8dff9e'), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; for (const [c, k] of [[NAVY, 1.14], [snC(2, '#8dff9e'), 1], ['#fff', .6]]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 16; i++) { const g = i * Math.PI / 8 + .2, R = (i % 2 ? .4 : i % 4 ? .8 : 1.05) * r * k; x[i ? 'lineTo' : 'moveTo'](Math.cos(g) * R, Math.sin(g) * R * .9); } x.closePath(); x.fill(); } x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
/* 셋째 단계: 그림자 기사 둘이 조금 뒤에서 위아래로 같이 달린다 */
function drawWz() { const a = P.act; if (!a || a.k !== 'z' || a.lv < 3 || !a.hs) return; for (const j of [0, 1]) { const q = a.hs[Math.max(0, a.hs.length - 4 - j * 3)]; if (!q) continue; x.save(); x.translate(q[0], q[1] + (j ? 104 : -112)); shadow(4, -1, 70, .2); if (q[2] < 0) x.scale(-1, 1); const f = 8 + ((a.t * 30 + j * 2) | 0) % 6; kn('slash', f, 0, .82); knS('slash', f, .38); x.restore(); } x.globalAlpha = 1; }
function fxWyx(f, p, q) { const m = f.mo, X = m && m.hp > 0 ? m.X + m.kx : f.X, Y = m && m.hp > 0 ? m.Y - m.h * .45 : f.Y, L = 120 * Math.min(1, p * 7), w = 5 + 13 * p * p; x.save(); x.translate(X, Y); x.rotate(f.a); x.lineCap = 'round'; for (const [c, k, g] of [[NAVY, 11, 1], [snOn() < 0 ? '#8fd8ff' : SNK[snOn()].c, 4, 1], ['#fff', -2, 1]]) { x.strokeStyle = c; x.lineWidth = Math.max(2, w + k); x.globalAlpha = Math.min(1, p * 9) * g; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(-L * s, -L * .55); x.lineTo(L * s, L * .55); x.stroke(); } } x.restore(); x.globalAlpha = 1; }
/* ── 움직이는 미리 보기: 카드 안에서 그 싸움이 돈다. 가운데를 CX 로 두면 싸움터 그림(fx)을 그대로 쓴다 ── */
function wyBg(w, h) { const im = IM[RG[RI(Math.max(1, S.st))].bg] || IM.bg, sh = im.height * .2, sw = Math.min(im.width, sh * w / h); x.drawImage(im, (im.width - sw) * .4, im.height * .43, sw, sh, -w / 2, -h / 2, w, h); x.fillStyle = 'rgba(10,16,64,.28)'; x.fillRect(-w / 2, -h / 2, w, h); }
function wyKn(X, Y, s, f, d, al, im) { if (!im && al === 1) { snAura(X, Y, 1, UI.t); ldWing(X, Y, 1, UI.t, d); } x.save(); x.translate(X, Y); if (d < 0) x.scale(-1, 1); if (im && snOn() >= 0) knT(s, f, SNK[snOn()].c, al); else kn(s, f, im, al); x.restore(); x.globalAlpha = 1; }
const wyFx = (k, o, p) => { if (p <= 0 || p >= 1) return; FXP({ k, ...o, l: 1 - p, m: 1 }); }, FXP = f => { const g = G.bz, h = G.hdT; G.bz = G.hdT = 0; try { fx(f); } finally { G.bz = g; G.hdT = h; } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
function wyScene(i, lv, X, Y, w, h) {
  const T = 2.4, t = UI.t % T, z = h / 470, G0 = 170; x.save(); x.translate(X + w / 2, Y + h / 2); x.beginPath(); if (x.roundRect) x.roundRect(-w / 2, -h / 2, w, h, 20); else x.rect(-w / 2, -h / 2, w, h); x.clip(); wyBg(w, h); x.scale(z, z); x.translate(-CX, 0); const L = CX - w / z / 2, foe_ = S.best > 30 ? 'skel' : 'slime', P3 = (S.tm || []).concat(['slime', 'bat', 'gobl']).filter((v, k, a) => MB[v] && a.indexOf(v) === k).slice(0, 3);
  const sh = (a, b, r) => shadow(a, b, r, .3), mob_ = (a, b, hit, H_ = 150) => { const r = hit > 0 ? Math.sin(hit * Math.PI) * 60 : 0; sh(a + r, b, H_ * .4); ghost(foe_, a + r, b, H_, -1, UI.t, 1, -1, false); };
  if (i === 0) {   /* 질주: 적 셋 사이를 달린다 */
    const E = [[CX - 70, G0 - 100], [CX + 50, G0 - 6], [CX + 175, G0 - 96]], q = cl((t - .5) / .62), a = L + 95, b = CX + 236, kx = a + (b - a) * ease(q), seg = q * 3, ky = q <= 0 ? G0 - 20 : q >= 1 ? G0 - 60 : (() => { const k = Math.min(2, seg | 0), u = seg - k, y0 = k ? E[k - 1][1] : G0 - 20; return y0 + (E[k][1] - y0) * u; })();
    E.forEach(([ex, ey], k) => { const u = (q - (k + .7) / 3.4) * 3; mob_(ex, ey, cl(u)); }); const bk = t > 1.5 ? cl((t - 1.5) / .4) : 0;
    if (q > 0 && q < 1) for (let k = 1; k < 7; k++) { const p = Math.max(0, q - k * .05); if (k % 2) wyKn(a + (b - a) * ease(p), ky, 'slash', 10, 1, .32 - k * .04, WH.slash); if (lv > 2 && k === 2) for (const d of [-104, 104]) { wyKn(a + (b - a) * ease(p) - 30, ky + d, 'slash', 10, 1, .85); wyKn(a + (b - a) * ease(p) - 30, ky + d, 'slash', 10, 1, .35, WH.slash); } }
    if (bk < 1) { if (q < 1 || !bk) wyKn(q <= 0 ? a : kx, ky, q > 0 && q < 1 ? 'slash' : 'idle', q > 0 && q < 1 ? 10 : UI.t * 17 % 20, 1, 1 - bk); } if (bk > 0) wyKn(a, G0 - 20, 'idle', UI.t * 17 % 20, 1, bk);
    E.forEach(([ex, ey], k) => { const s = .5 + (k + .7) / 3.4 * .62; wyFx('moon', { i: snM(3), X: ex, Y: ey - 70, w: 280, vx: 0, a: .2 }, (t - s) / .3); wyFx('hit', { X: ex, Y: ey - 70, r: 90, a: 0 }, (t - s) / .25); if (snOn() === 0 && t > s && t < s + .9) fxSnb({ n: 'fire', X: ex, Y: ey + 14, w: 210, s: 1 }, (t - s) / .9, 1 - (t - s) / .9); if (lv > 1) { const p = (t - s) / .62; if (p > 0 && p < 1) fxWyx({ X: ex, Y: ey - 70, a: .1 }, p, 1 - p); wyFx('hit', { X: ex, Y: ey - 70, r: 140, a: .3 }, (t - s - .62) / .3); wyFx('ring', { X: ex, Y: ey - 70, r: 160, c: '#8fd8ff' }, (t - s - .62) / .3); } });
  } else if (i === 1) {   /* 변신: 빼앗은 몬스터가 뒤에 서서 같이 친다 */
    const gd_ = snOn() === 1, id = gd_ ? 'drag' : S.best > 30 ? 'garg' : P3[0], kx = L + 190, ex = CX + 170, on = cl((t - .25) / .3), hs = [.95, 1.45, 1.95], hit = hs.map(s => cl((t - s) / .3)), q = hs.map(s => cl((t - s + .22) / .42)).find(v => v > 0 && v < 1), H_ = lv > 2 ? 400 : 290, k = q === undefined ? 0 : Math.sin(q * Math.PI), c = gd_ ? '#ffc93a' : FC[MEL[id]];
    if (on > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55 * on; x.drawImage(glow(c), kx - 330 + k * 90, G0 - 420, 560, 500); x.globalCompositeOperation = 'source-over'; ghost(id, kx - 80 + k * 130, G0 - 26 - k * 20, H_ * (.6 + .4 * ease(on)), q === undefined ? -1 : q, UI.t, .85 * on, 1, gd_); if (gd_) snSheen(id, kx - 80 + k * 130, G0 - 26 - k * 20, H_ * (.6 + .4 * ease(on)), q === undefined ? -1 : q, UI.t, on, 1); }
    sh(kx, G0, 60); const f = hs.map(s => t - s + .16).find(v => v > 0 && v < .42); wyKn(kx + (f === undefined ? 0 : 40), G0, f === undefined ? 'idle' : 'slash', f === undefined ? UI.t * 17 % 20 : 2 + f / .42 * 20, 1, 1); mob_(ex, G0, Math.max(...hit.map(v => v < 1 ? v : 0)), 190); wyFx('ring', { X: kx, Y: G0 - 90, r: 260, c }, (t - .25) / .4); if (lv > 1) for (const r of [0, 1]) wyFx('ring', { X: kx, Y: G0 - 90, r: 430 + r * 130, c: '#ffe9a0' }, (t - .45 - r * .1) / .45);
    hs.forEach((s, n) => { wyFx('moon', { i: snM(2), X: ex - 40, Y: G0 - 90, w: 300, vx: 0, a: .3 }, (t - s) / .25); wyFx('hit', { X: ex, Y: G0 - 90, r: lv > 2 ? 150 : 110, a: n }, (t - s) / .28); });
  } else {   /* 협공: 친구 둘(셋)이 함께 덮친다 */
    const ex = CX + 90, ey = G0 - 30, sl_ = lv > 2, s = sl_ ? .95 : .75, H0 = [[L + 90, G0 - 130], [L + 70, G0 + 30], [L + 230, G0 + 40]], n = sl_ ? 3 : 2, kx = L + 250; mob_(ex, ey, cl((t - s) / .35), 210);
    const go = cl((t - s + (sl_ ? .5 : .28)) / (sl_ ? .5 : .28)), bk = cl((t - s - .75) / .35), D = [];
    P3.forEach((id, k) => { const [a, b] = H0[k], tx_ = sl_ ? ex + (k - 1) * 80 : k ? ex + 120 : ex - 120, ty = sl_ ? ey + 26 : k ? ey - 14 : ey + 34, u = k < n ? ease(go) * (1 - ease(bk)) : 0, X_ = a + (tx_ - a) * u, Y_ = b + (ty - b) * u, hp = Math.sin(u * Math.PI) * (sl_ ? 300 : 90), at_ = k < n ? cl((t - s + .1) / .4) : 0; D.push([Y_, () => { sh(X_, Y_, 44); ghost(id, X_, Y_ - hp, 128 * (1 + .4 * u), at_ > 0 && at_ < 1 ? at_ : -1, UI.t, 1, k === 1 && !sl_ && u > .5 ? -1 : 1, isAu(id)); }]); });
    const fn = lv > 1 ? cl((t - s - .16) / .5) : 0, dx = fn > 0 && fn < 1 ? Math.sin(Math.min(1, fn * 1.6) * Math.PI / 2) * (1 - cl((fn - .75) * 4)) : 0; D.push([G0 - 6, () => { sh(kx + dx * 90, G0 - 6, 60); wyKn(kx + dx * 90, G0 - 6, dx > 0 ? 'slash' : 'idle', dx > 0 ? 2 + fn * 22 : UI.t * 17 % 20, 1, 1); }]); D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
    wyFx('hit', { X: ex, Y: ey - 90, r: sl_ ? 200 : 140, a: 0 }, (t - s) / .3); wyFx('ring', { X: ex, Y: ey - 30, r: sl_ ? 380 : 230, c: '#fff3b0' }, (t - s) / .4); if (lv > 1) { if (snOn() === 2) for (let k = 0; k < 5; k++) { const p = (t - s + .34 - k * .05) / .34, r = (t - s - k * .05) / .5; if (p > 0 && p < 1) fxSnf({ X: ex + (k - 2) * 84, Y: ey - 20 + k % 2 * 34, r: 40 }, p, 1 - p); if (r > 0 && r < 1) for (let j = 0; j < 3; j++) fxSns({ X: ex + (k - 2) * 84 + (j - 1) * 120 * r, Y: ey - 50 - Math.sin(r * 3) * 110, r: 20, c: j % 2 ? '#a98cff' : '#e8e0ff' }, r, 1 - r); } wyFx('moon', { i: snM(0), X: ex - 10, Y: ey - 90, w: 330, vx: 0, a: .5 }, (t - s - .34) / .28); wyFx('hit', { X: ex, Y: ey - 90, r: 150, a: 1 }, (t - s - .36) / .28); }
  }
  x.restore(); x.globalAlpha = 1; x.lineWidth = 7; x.strokeStyle = NAVY; x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, 20); else x.rect(X, Y, w, h); x.stroke();
}
/* 고르는 창: 움직이는 미리 보기, 달라지는 것 한 문장, 셋째 단계의 마지막 모습(아래 줄). 누르면 고르고 아래 단추로 정한다 */
function waySheet() {
  if (UI.s !== 'way') return; const w_ = wyS(), can = w_.p > 0 && w_.l.some(v => v < 3); if (UI.wyc === undefined) UI.wyc = w_.on >= 0 ? w_.on : 0; const c = UI.wyc, lv = w_.l[c], up = w_.p > 0 && lv < 3, sw = !up && lv > 0 && w_.on !== c, wt = UI.wa && UI.t < .9;
  sheet(can ? '어떤 기사가 될까요?' : '나의 기사', 1240, (X, Y, w) => {
    tl(can && wyNo() ? '싸우는 모습이 바뀌어요. 언제든 공짜로 바꿔요' : can ? (w_.p > 1 ? '고를 수 있는 수 ' + w_.p + '번. ' : '') + '언제든 공짜로 바꿔요' : w_.g >= WYX ? '모두 배웠어요. 언제든 공짜로 바꿔요' : '다음은 ' + SN_(w_.n - 1) + ' 을 깨면 골라요', W / 2, Y + 6, 31, '#dbe8ff', 'center');
    for (let i = 0; i < 3; i++) {
      const y = Y + 34 + i * 300, on = c === i, l = w_.l[i], nl = Math.min(3, w_.p > 0 && l < 3 ? l + 1 : Math.max(1, l)), h = 288; at(W / 2, y + h / 2, (PR === 'wy' + i ? .97 : 1) * pp(.06 + i * .07), () => {
        const x0 = -w / 2 + 22, ww = w - 44; if (on) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 + .2 * Math.sin(UI.t * 5); x.drawImage(glow(WYC[i]), x0 - 60, -h / 2 - 50, ww + 120, h + 100); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } sl('row', x0, -h / 2, ww, h); if (on) { x.strokeStyle = YE; x.lineWidth = 8; x.beginPath(); if (x.roundRect) x.roundRect(x0 + 6, -h / 2 + 5, ww - 12, h - 12, 26); else x.rect(x0 + 6, -h / 2 + 5, ww - 12, h - 12); x.stroke(); }
        wyScene(i, nl, x0 + 20, -h / 2 + 20, 326, h - 42); const tx0 = x0 + 366, tw = ww - 384; tb(WYN[i], tx0, -h / 2 + 46, 44, WYC[i], 'left', w_.on === i ? tw - 96 : tw); if (w_.on === i) { sl('pill', x0 + ww - 112, -h / 2 + 20, 92, 46); tb('지금', x0 + ww - 66, -h / 2 + 43, 27, GRN); }
        tb(WYT[i][nl - 1], tx0, -h / 2 + 98, 38, '#fff', 'left', tw); wyWrap(WYD[i][nl - 1], tx0, -h / 2 + 140, 33, tw); for (let k = 0; k < 3; k++) { const X_ = tx0 + 18 + k * 42, Y_ = h / 2 - 68; x.fillStyle = NAVY; x.beginPath(); x.arc(X_, Y_, 16, 0, 7); x.fill(); x.fillStyle = k < l ? WYC[i] : k === l && w_.p > 0 ? YE : '#3a4a8a'; x.beginPath(); x.arc(X_, Y_, 11, 0, 7); x.fill(); } if (nl < 3) tl('마지막: ' + WYT[i][2], tx0, h / 2 - 32, 29, '#ffe9a0', 'left', tw); else tl(l > 2 ? '모두 배웠어요' : '마지막 모습이에요', tx0, h / 2 - 32, 29, '#ffe9a0', 'left', tw);
      }); hit('wy' + i, X + 22, y, w - 44, h - 4, () => { if (UI.wyc !== i) { UI.wyc = i; snd('tap', .4); } });
    }
  }, [[can ? '나중에' : '닫기', 'blue', () => { snd('tap', .4); UI.s = ''; if (can) UI.wyN = S.best; }], [wt && up ? '잠깐만요' : up ? '이 기사로!' : sw ? '이 기사로' : lv ? '쓰는 중' : '못 배움', wt ? 'gray' : up ? 'red' : sw ? 'yel' : 'gray', () => { if (wt) return; if (up || sw) { if (wyPick(c)) { UI.flash = .5; if (!(wyS().p > 0 && wyS().l.some(v => v < 3))) { UI.s = ''; UI.p = ''; } } } else snd('no', .3); }, up]]);
}
function wyWrap(s, X, Y, z, w) { x.font = z + 'px B,G'; const L = []; let c = ''; for (const q of s.split(' ')) { const n = c ? c + ' ' + q : q; if (x.measureText(n).width > w && c) { L.push(c); c = q; } else c = n; } L.push(c); L.slice(0, 2).forEach((q, i) => tl(q, X, Y + i * (z + 7), z, '#dbe8ff', 'left', w)); }
const wyOpen = () => { snd('tap', .4); UI.wyc = undefined; UI.wa = 0; open('way'); };
/* 64판: 싸움이 가장 크게 달라지는 고르기인데 스스로 열리지 않아서, 단추를 못 본 손님은 10분 내내 못 겪었고 그동안 다음 목표도 가려졌다(잰 값: 목표가 보인 화면 36%).
   1-5 를 처음 깬 뒤 싸움이 한 번 끝난 틈에 저절로 열고, 「나중에」를 누르면 다음 판을 이긴 뒤 한 번만 더 권한다. 대신 골라 주지는 않는다. 그 뒤의 선택권은 목표와 번갈아 보인다(5초 / 20초) */
/* 처음 고른 뒤 2.4초: 고른 싸움이 묻히지 않게 다른 기술의 그림과 새 적 안내를 거둔다 */
const wyQ = () => G.wyQ > 0 && G.st === 'fight';
const wyNo = () => !(wyS().l[0] + wyS().l[1] + wyS().l[2]);
let WYT_ = 0; const wyTurn = dt => { if (!wyAsk()) { WYT_ = 0; return false; } WYT_ += dt; return !gqOk(gqCur()) && WYT_ % 25 < 5; };
function wyAuto() { if (!wyNo() || !wyAsk() || (S.wyO || 0) > 1 || UI.s || UI.p || S.wyB === S.best || G.st !== 'fight' && G.st !== 'come' || G.time > 2.5 || G.gt || G.bossIn || G.cut || G.end) return; S.wyO = (S.wyO || 0) + 1; S.wyB = S.best; plog('Y', [S.wyO]); save(); wyOpen(); UI.wa = 1; if (UI.ts) { UI.tw = { t: UI.ts.t, at: Date.now() }; UI.ts = null; } snd('open', .5, 1.1); UI.flash = .3; }
/* 목표 줄 자리를 잠깐 빌린다(새 단추를 더하지 않는다): 고를 것이 있으면 「어떤 기사가 될까요?」. 「나중에」를 누르면 다음 판까지 안 보인다 */
function wyRow(X, Y, w, h, al, busy, dt) {
  if (!busy && gqOk(gqCur())) { const q = gqD(); q.w = (q.w || 0) + dt; if (q.w > GQW) gqGet(1); }   /* 자리를 빌린 동안에도 다 한 목표의 보상은 저절로 들어온다 */
  if (!busy) { const r = 150 + 14 * Math.sin(UI.t * 6); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6; x.drawImage(glow('#ffd84a'), X + w / 2 - r * 1.3, Y + h / 2 - r * .62, r * 2.6, r * 1.24); x.globalCompositeOperation = 'source-over'; } x.globalAlpha = al;
  at(X + w / 2, Y + h / 2, PR === 'gq' ? .94 : busy ? 1 : 1 + .03 * Math.sin(UI.t * 7), () => { x.translate(-w / 2, -h / 2); sl('red', 0, 0, w, h); const k = (UI.t / 1.2 | 0) % 3; ghostKn(48, h - 12); tb('어떤 기사로?', 92, 31, 31, '#fff', 'left', w - 104); tb('눌러서 골라요', 92, 69, 32, '#fff6c0', 'left', w - 104); }); x.globalAlpha = 1; HIT.push([X, Y - 6, w, h + 12, () => wyOpen(), 'gq', 1]); if (!busy && !(wyS().l[0] + wyS().l[1] + wyS().l[2]) && !cmTri()) gqTri(X + w / 2, Y - 10, Math.abs(Math.sin(UI.t * 6)) * 18);
}
function ghostKn(X, Y) { x.save(); x.translate(X, Y); const s = .34; x.scale(s, s); kn('idle', UI.t * 17 % 20); x.restore(); x.globalAlpha = 1; }
