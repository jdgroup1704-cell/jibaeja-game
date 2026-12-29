'use strict';
/* ── 54판: 보스의 힘을 빼앗아 되쏘기 ──
   12-27 19:27 대표님 「보스가 긴장감 스릴도 아무것도 없고 … 너무 밋밋한데 내 착각인가?」. 재 보니 필요한 힘의 2~4배인 손님은 손을 안 대도 모두 이기고 체력이 88% 아래로 안 내려갔다.
   규칙 하나: 보스가 큰 기술을 모은다 → 누르면 안 맞고 그 기술을 되쏜다(보스가 비틀거리고 그동안 더 아프다) / 안 누르면 크게 맞고, 맞은 뒤에 저절로 조금 빼앗는다.
   체력 절반에서 한 번 포효하고 더 세게 온다. 한 단계는 적어도 BXL 초: 힘이 넘쳐도 큰 기술을 못 보고 끝나는 일이 없게(빼앗아 되쏜 것은 이 벽을 뚫는다).
   챗GPT와 정함: 전투력과 상관없는 정한 피해가 아니라 방어의 덕을 덜 보는 피해로, 멈추는 것은 성공했을 때만. 견주기 스위치 BXO = 0 */
let BXO = 1, BXD = { slam: .25, volley: .26, pool: .044, drain: .044 }, BXF = 1, BXB = { B: .47, W: .53 }, BXE = .25, BXL = 6.5, BXS = [.10, .15], BXW = 1.6, BXG = 2.4;
const bxOn = m => bsOn(m) || BXO && stg() && HN() && m && m.boss && !m.cap && !m.gold && m.id !== 'rival' && !m.wkk && !G.wq && isB(S.st);
/* 큰 기술의 아픔: 힘이 넘쳐도 BXF 배까지만 줄어든다(보통 큰 기술은 .75 배에 보스 판 .8 배) */
const bxP = (k, m, n = 1) => BXD[k] / n * Math.max(BXF, fkR(S.st)) * (m.bxr ? 1.15 : 1) * (m.cap ? BSC : 1) * (S.st < 8 ? BXE : S.st < 11 ? .8 : BXB[kd(S.st)] || 1);   /* 5판은 처음 만나는 진짜 보스라 배우는 곳: 그대로 두었더니 이김이 100%에서 17%로 떨어졌다(12-27 싸움 관문) */
/* 몸집: 관문의 보스는 기사의 두 배 가까이. BXH 배, 서는 자리와 기사가 멈추는 거리도 몸에 맞춘다 */
const BXH = { spider: 1.75, golem: 1.35, reap: 1.4, drag: 1.4, grif: 1.38 };
function bxBig(m) { if (m.cap || !bxOn(m) || !BXH[m.id]) return; const k = BXH[m.id]; m.bxs = k; m.h *= k; m.z *= k; m.X += 70; m.Y += 14; }
const bxX = m => m.bxs ? 105 + m.h * .4 : 215;
/* 화난 보스: 그 그림을 붉게 한 번 물들여 둔다(한 마리 것만) */
let BXI = ['', null]; function bxI(id) { if (BXI[0] !== id) { const s = IM['m_' + id]; BXI = [id, mk(s.width, s.height, g => { g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,16,44,.36)'; g.fillRect(0, 0, s.width, s.height); })]; } return BXI[1]; }
/* 되쏘기가 끝날 때까지 다른 단추를 숨긴다 */
const bxBusy = () => MO.some(m => m.hp > 0 && (m.bxg > G.t || m.bxp));
function bxCast(m, s) { G.grd = { t: 0, L: m.cast.L, on: 0, pf: 0, m, bx: 1, k: s[1] }; m.cast.L = G.grd.L = bsOn(m) ? BSW[bsP(m)] * (m.db === 2 ? .78 : 1) * (S.st < 5 && !((S.bxS = (S.bxS || 0) + 1) > 2) ? 1.35 : 1) : BXW * (m.bxr ? .85 : 1); G.bxN = (G.bxN || 0) + 1; m.bxp = 1; FX.push({ k: 'bxa', mo: m, l: m.cast.L, m: m.cast.L }); }
/* 보스가 모으는 동안과 맞는 동안에는 군대가 저절로 끼어들지 않는다: 한 번에 볼 것 하나 */
const bxHold = () => MO.some(m => m.hp > 0 && (m.bxp || m.cast && bxOn(m)));
/* 눌렀다: 기술을 빼앗아 되쏜다 */
function bxSteal(au = 0) {
  const g = G.grd, m = g && g.m; if (!g || !g.bx || g.on || !m.cast || m.cast.go || G.st !== 'fight') return 0; m.bxp = 0; m.bxk = (m.bxk || 0) + 1; const s = m.cast.s, left = g.L - g.t, pf = !au && left <= PERF, bs = bsOn(m), sg = bs ? BSU[au ? 0 : pf ? 2 : 1] : BXG + .9; G.grd = null; m.cast = null; m.bh = m.bsf = m.brr = 0; if (!au) G.sb = 1; G.bxH = (G.bxH || 0) + 1; FX = FX.filter(f => !(f.k === 'warn' || f.k === 'bxa' || f.k === 'gth' && f.mo === m || f.k === 'mark' && f.mo === m)); G.bsay = null; m.sr = 0;
  m.sig = { t: 0, L: pf ? PERF : 1, au: 0 }; counter(0, m, au); if (bs) m.stun = 0; G.stop = Math.max(G.stop, .2); m.stun = Math.max(m.stun, sg); m.bxg = G.t + sg; if (bs) { m.brt = m.bxg; m.qs = 0; bsMore(m, au); } bxBack(m, s, pf, au); qyPress(m, au); return 1;
}
/* 되쏘기: 새끼들은 돌아서서 어미에게 달려들고, 다른 기술은 기사가 그 기술 그대로 쏜다(swordBack 이 그린다) */
function bxBack(m, s, pf, au = 0) {
  bxArt(m, s); const n = 6, BK_ = bsOn(m) ? BSX[au ? 0 : pf ? 2 : 1] : BXS[pf ? 1 : 0]; if (s[1] === 'sum') for (let i = 0; i < n; i++) FX.push({ k: 'bxm', id: m.id, X0: P.X - 260 + (i % 3) * 70, Y0: P.Y + [-120, 40, 130][i % 3] + (i > 2 ? 40 : 0), mo: m, d: .35 + i * .09, i, l: .62, m: .62 });
  for (let i = 0; i < 4; i++) later(.75 + i * .12, () => { if (m.hp <= 0 || G.st !== 'fight') return; m.bxt = 1; dmg(m, m.max * BK_ / 4, 1, 0, 1); m.bxt = 0; if (m.bxq >= 0) m.bxq += m.max * BK_ / 4;   /* 되쏜 만큼 벽도 내려간다: 누른 사람은 정말 빨리 끝난다 */ m.sq = 1; FX.push({ k: 'ring', X: m.X + m.kx, Y: m.Y - m.h * .5, r: 160 + i * 40, c: '#ffe14a', l: .28, m: .28 }); G.shake = Math.max(G.shake, 16); });
  if (!au) later(bsOn(m) ? .5 : 1.25, () => { if (m.hp > 0 && G.st === 'fight' && m.bxg > G.t) FX.push({ k: 'bxt', mo: m, l: bsOn(m) ? 1 : 1.5, m: bsOn(m) ? 1 : 1.5 }); });
}
/* 안 눌렀다: 맞은 뒤에 저절로 조금 빼앗는다(친구와 도감은 그대로 모인다) */
function bxLate(m) { later(.7, () => { if (m.hp > 0 && G.st === 'fight' && !m.sig && !m.cast) { m.sig = { t: 0, L: 1, au: 0 }; counter(0, m, 1); } }); }
/* 맞기 전 벽: 한 단계가 적어도 BXL 초. 되쏜 것(m.bxt)은 뚫는다 */
function bxCap(m, v) {
  if (!bxOn(m) || m.bxt || m.ox) return v; if (m.bx0 === undefined) { m.bx0 = G.t; m.bxq = 0; } const gap = m.bxg > G.t; if (gap) v = Math.round(v * (bsOn(m) ? 1.2 : 1.3));
  /* 벽 하나: 처음부터 끝까지 적어도 BXL 의 두 배. 빼앗을 때마다 1.7초 줄고, 되쏜 만큼(m.bxq) 내려간다. 화내기 전에는 절반에서 멈추지만 빈틈에는 더 내려간다 */
  const bs = bsOn(m), T = bs ? Math.max(m.cap ? 3 : 6, (m.cap ? BST.c : BST.B) * (S.st < 8 ? .6 : 1) - BSK2[m.cap ? 1 : 0] * (m.bxk || 0)) : Math.max(5, 2 * (S.st < 8 ? 3.5 : BXL) - 1.7 * (m.bxk || 0)), wall = m.max * (1 - (G.t - m.bx0) / T) - m.bxq, lo = bs ? (bsP(m) > 1 || gap ? 0 : m.max * BSH[bsP(m)]) : m.bxr ? 0 : gap ? 1 : m.max * .5; return Math.max(0, Math.min(v, Math.round(m.hp - Math.max(lo, wall))));
}
/* 체력 절반: 포효하고 달라진다 */
function bxTick(m, dt) {
  if (!bxOn(m)) return; if (bsOn(m)) { if (m.bxp && !m.cast && !G.pool) m.bxp = 0; return bsPhase(m); } if (m.bxp && !m.cast && !G.pool) { m.bxp = 0; bxLate(m); } if (m.bxr || m.hp > m.max * .5 + 1 || m.cast || m.sig || m.bxg > G.t) return; m.bxr = 1; m.bq = 1; m.stun = 0; m.sq = 1; G.dk = 1.2; G.shake = 30; G.show = Math.max(G.show || 0, .9); G.ban = { t: 1.3, n: '화가 났다!' }; snd('mon', .7, .5); snd('big', .6, .6); buzz(60); shine('#ff4a3a', m.X + m.kx, m.Y - m.h * .5, m.h * 1.5, .8); FX.push({ k: 'aura', mo: m, c: '#ff4a3a', l: 99, m: 99, rg: 1 }); for (let i = 0; i < 3; i++) FX.push({ k: 'ring', X: m.X + m.kx, Y: m.Y - m.h * .5, r: 260 + i * 120, c: '#ff4a3a', l: .5 + i * .12, m: .5 + i * .12 });
}
/* 그리기: 새끼가 어미에게 달려드는 것, 모으는 동안 보스에서 기사까지 붉은 길 */
function fxClash(f, p) {
  if (f.k === 'bxm') { const m = f.mo, X1 = m.X + m.kx - 40, Y1 = m.Y - 20 - (f.i % 3) * 40, u = p * p, X = f.X0 + (X1 - f.X0) * u, Y = f.Y0 + (Y1 - f.Y0) * u - Math.sin(p * Math.PI) * 90; shadow(X, f.Y0 + (m.Y - f.Y0) * u, 34, .3); ghost(f.id, X, Y, m.h * .3, -1, G.t * 2 + f.i, 1, 1, 2); return 1; }
  if (f.k === 'bxt') { const m = f.mo; x.globalAlpha = Math.min(1, (1 - p) * 4); tx('빈틈!', inX(m.X + m.kx, 160), m.Y - m.h - 34, 84 * (1 + .7 * Math.max(0, 1 - p * 9)), '#8dff9e'); x.globalAlpha = 1; return 1; }
  return f.k === 'bxa';
}
/* 가운데 단추: 보스 얼굴과 줄어드는 붉은 고리. 끝에 가까우면 노랗게(그때 누르면 완벽) */
function bxBtn(X, Y) {
  const g = G.grd, left = g.L - g.t, k = cl(left / g.L), pf = left <= PERF, R = 112 + 7 * Math.sin(G.t * 16), c = pf ? YE : '#ff5a4a'; { const p = G.t * 1.6 % 1; x.globalAlpha = 1 - p; x.lineWidth = 16 * (1 - p) + 2; x.strokeStyle = '#fff'; x.beginPath(); x.arc(X, Y, R + 14 + p * 54, 0, 7); x.stroke(); x.globalAlpha = 1; }
  x.fillStyle = NAVY; x.beginPath(); x.arc(X, Y, R + 14, 0, 7); x.fill(); x.drawImage(icon(midOf(g.m), 90), X - R, Y - R, R * 2, R * 2); x.lineCap = 'round'; x.lineWidth = 13; x.strokeStyle = c; x.beginPath(); x.arc(X, Y, R + 7, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k); x.stroke(); tb('빼앗기!', X, Y + R * .74, 60, pf ? YE : '#fff', 'center', 290, '#a01c1c');
}
