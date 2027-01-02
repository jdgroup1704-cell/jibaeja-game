'use strict';
/* ── 91판: 성공의 크기만큼 흔들린다 ──
   2027-01-01 02:26 대표님 「구할 수 있으면 구해서 접목시켜봐」. 근거: Kao 등 2024(1699명, 기사가 몬스터와 싸우는 게임). 보통 동작의 반응이 성공의 반응을 묻으면 「내가 해냈다」가 떨어진다.
   잰 것(kit/tier91.py): 보통 칼, 큰 칼, 저절로, 손으로, 완벽하게가 모두 8.11로 똑같이 흔들렸다. 「정신없다」 때문에 씌운 윗선 9에 모두 걸려서.
   고친 것: 보통 것은 줄이고, 내가 직접 해낸 드문 순간만 윗선을 넘는다. 맞은 적의 움찔과 불꽃, 멈칫은 그대로 둔다(타격감은 거기서 나온다). 싸움의 셈은 안 건드린다. 끄는 스위치 TRO = 0 */
let TRO = 1, TRV = { n: 4, big: 6, ot: 5, me: 7, au: 7, hand: 9, gi: 12, pf: 14 }, trQ = 0, trC = 0, trT = -1;
const trOn = () => TRO && felOn() && (v3() || v5()), trUp = v => { if (trOn() && (v >= trC || felT > trT)) { trQ = trC = v; trT = felT + .45; } };
{
  const s0 = strike; strike = function () { const h = alive().map(m => [m, m.hp]), r = s0(); if (h.some(([m, v]) => m.hp < v)) trUp(P.cb % 3 === 0 ? TRV.big : TRV.n); return r; };
  const c0 = counter; counter = function (i, m, au) { const g = G.steal || 0, f = G.perf || 0, r = c0(i, m, au); if ((G.steal || 0) > g) trUp(au ? TRV.au : (G.perf || 0) > f ? TRV.pf : TRV.hand); return r; };
  const h0 = hgHit; hgHit = function (o, last) { const r = h0(o, last); trUp(o.pf && last ? TRV.pf : TRV.gi); return r; };
  let kt = -1; const u0 = update; update = function (dt) { u0(dt); if (!trOn()) return; /* 내가 세게 맞은 순간 */ if (P.k0 !== kt) { kt = P.k0; if (kt > 0 && G.t - kt < .1) trUp(TRV.me); } G.shake = trQ || Math.min(G.shake, felT <= trT ? trC : TRV.ot); trQ = 0; };
}
/* ── 91판의 본론: 누구의 힘을 빼앗는지 보이게 ──
   처음 본 눈(챗GPT 새 채팅, 2027-01-01): 「기사가 큰 기술을 써서 여러 마리를 공격하는 순간처럼 보입니다. 힘을 빼앗는 것인지는 모르겠습니다」.
   재 보니 빼앗기는 몬스터는 별 불꽃에 덮인 채 0.5초 멈춰 있고, 하얗게 번쩍이는 것은 옆의 다른 적이고, 힘이 나오는 표시는 물방울 몇 개뿐이었다.
   고친 것: 그 몬스터가 밝은 테를 두르고 가장 앞에 서고, 그 몬스터를 꼭 닮은 금빛 혼이 하나씩 칼로 빨려 들어가고, 혼이 나간 몸은 어두워진다. 그림은 있는 것만 쓴다. 끄는 스위치 TRG = 0 */
let TRG = 1, TRGD; const TRI = {}; /* TRGD: 금빛 친구가 이미 있어도 뜯기는 몸은 그 적의 제 빛깔로(99판) */
function trTint(id, c, k) { const q = MB[id], gd_ = TRGD === undefined ? isAu(id) : TRGD, im = ghI(id, gd_), n = id + c + k + (gd_ ? '*' : ''); if (!im || !im.width) return 0; if (TRI[n] && TRI[n].im === im) return TRI[n].cv; const cv_ = mk(q[0], q[1], g => { g.drawImage(im, ...MSX(id, 0), q[0], q[1], 0, 0, q[0], q[1]); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = c; g.fillRect(0, 0, q[0], q[1]); }); TRI[n] = { im, cv: cv_ }; return cv_; }
function trPut(id, c, k, X, Y, h, a, sq = 1) { const cv_ = trTint(id, c, k); if (!cv_ || a <= 0) return; const [fw, fh, ax, ay, bh] = MB[id], z = h / bh; x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(sq, 1); x.drawImage(cv_, -ax * z, -ay * z, fw * z, fh * z); x.restore(); }
function trSoul(o) {
  if (o.go || !MB[o.id]) return; /* 거인으로 돌아설 때 한 번: 처음 본 눈이 「내 편인지 적인지 헷갈린다」고 했다 */ if (o.t >= .62) { if (hgOn(o) && o.tx !== undefined && o.t < 1.7 && !HT) { /* 「몇 마리」 글씨가 걷힌 뒤에 */ if (!o.trN) o.trN = o.t; const q = o.t - o.trN, a = Math.min(1, q * 9, (1.7 - o.t) * 6), k = 1 + .35 * (1 - cl(q / .14)); x.globalAlpha = a; tx('내 편!', inX(o.tx, 150), Math.max(o.ty - (typeof hmOn === 'function' && hmOn() ? 170 * hmFb(o.h * .9) + 26 : 74), 500), 74 * k, '#bdf0ff'); x.globalAlpha = 1; } return; } if (o.t >= .6 || typeof tkOn === 'function' && tkOn() && tkTurn(o)) return; /* 99판: 뜯어내는 장면은 take.js */ if (o.trS === undefined) o.trS = felT; const s = felT - o.trS, Y = o.Y - (o.fly || 0), h = o.h, out = 1 - cl((o.t - .42) / .18), wob = Math.sin(felT * 70) * 4 * (1 - cl(s / .6)), up = cl(s / .1), e = 7 * up * out;
  if (out <= 0) return; const X = o.X + wob;
  /* 밝은 테를 두르고 가장 앞에 */
  for (let i = 0; i < 8; i++) trPut(o.id, '#e9fbff', 1, X + Math.cos(i * .785) * e, Y + Math.sin(i * .785) * e, h, 1);
  trPut(o.id, '#3a3f78', .1 * Math.round(4 * cl((s - .12) / .5) * out), X, Y, h, 1);
  /* 닮은 혼 셋이 하나씩 칼로 */
  const d = P.dir || 1, X1 = P.X - 6 * d, Y1 = P.Y - 128; for (let i = 0; i < 3; i++) { const u = (s - .08 - i * .2) / .56; if (u <= 0 || u >= 1) continue; const v = u * u * (3 - 2 * u), z = h * (1 + .38 * Math.sin(Math.min(1, v * 1.5) * Math.PI) - .66 * v), sX = o.X + (X1 - o.X) * v, sY = Y - h * .1 + (Y1 + z * .5 - Y + h * .1) * v - Math.sin(v * Math.PI) * 190; trPut(o.id, '#ffd23a', .6, sX, sY, z, Math.min(1, u * 6) * (1 - cl((u - .84) / .16)) * .95, 1 - .35 * v); }
}
{ const t0 = swTop; swTop = function () { t0(); if (TRG && trOn() && G.st === 'fight') { for (const o of TN) trSoul(o); x.globalAlpha = 1; } }; }
/* ── 91판: 소리로도 갈린다(자료 규칙 규7) ──
   잰 것: 저절로, 손으로, 완벽하게가 모두 같은 소리에 높이만 15% 달랐다. 크기를 키우지 않고 음색과 박자로 가른다: 손으로는 낮은 종 한 번, 완벽하게는 올라가는 종 세 번. 있던 소리 파일(bell)만 쓴다. 끄는 스위치 TRBS = 0 */
let TRBS = 1; SND.bell = 'bell';
function trNote(v, r, at) { if (!AC || !BUF.bell || !S.snd) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF.bell; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(SOUT); s.start(AC.currentTime + at); }
function trBell(pf) { if (!TRBS) return; if (pf) [[.3, 1, .04], [.3, 1.26, .13], [.36, 1.587, .22]].forEach(a => trNote(...a)); else trNote(.3, .667, .05); }
{ const c0 = counter; counter = function (i, m, au) { const g = G.steal || 0, f = G.perf || 0, r = c0(i, m, au); if (!au && (G.steal || 0) > g) trBell((G.perf || 0) > f); return r; }; }
