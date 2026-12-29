'use strict';
/* ── 39판: 살아 움직이는 싸움 (12-26 11:43 대표님 「보스들이 아직도 공격을 너무 안 하는 거 아니야. 움직임이 정말 매끄러웠으면 좋겠고」) ──
   잰 까닭(kit/ceo.py, 대표님과 같은 전투력): 대장은 11초에 네 번(2.9초에 하나), 보스는 37초에 열다섯 번(2.5초에 하나) 쳤고 대장의 큰 기술은 한 가지. 몬스터 일곱은 서 있을 때 그림 두 장을 1초에 1.6번 바꿔 끼웠고 모두 제자리에 서 있었다.
   31판에서 화면이 정신없어 보스 판의 사건을 32번에서 17번으로 줄였는데, 그 뒤 보스가 심심해진 것은 안 쟀다.
   챗GPT와 정한 기준: 뜻있는 행동 사이 평균 1.5초 안, 가만히 서 있는 시간 길어야 2초, 대장마다 공격 세 가지 이상. 그림을 겹쳐 넘기는 것은 안 씀(유령처럼 보임). 빼앗을 기회와 큰 기술의 박자는 그대로 두고 그 사이 빈 시간만 채운다. */
const lfOn = () => stg() && S.st > 1;
/* ── 1. 몸의 움직임: 용수철 셋(기울기 r, 눌림 q, 밀림 k). 목표가 바뀌면 지나쳤다가 되돌아온다. 1초 60번 이어진다 ── */
const lfNew = () => ({ r: 0, rv: 0, q: 0, qv: 0, ph: rnd(0, 6), hop: 0, tx: 0, ty: 0, wx: 0, wy: 0, vx: 0, vy: 0, nt: rnd(.1, .8), fl: 0 });
const lfS = m => m.lf || (m.lf = lfNew());
const lfSoft = { slime: 1.7, storm: 1.4, shroom: 1.2, bat: .8, golem: .55, knight: .7, skel: .8, bow: .8 };
function lfBody(m, dt) {
  const L = lfS(m), sd = m.side < 0 ? -1 : 1, soft = lfSoft[m.id] || 1, sp = Math.hypot(L.vx, L.vy); let r = 0, q = 0, k = 240, c = 15;
  /* 목표 자세: 기울기 + 는 뒤로 젖힘, 눌림 + 는 납작 */
  const u = G.t - (m.p1 === undefined ? -9 : m.p1), pz = m.fc || m.cast && !m.cast.go;
  if (m.qm) { [r, q] = lfQpose(m.qm); k = 420; c = 20; }
  else if (m.sig) { const p = m.sig.t / m.sig.L; r = .1 + .08 * p; q = .1 + .1 * p; }
  else if (pz) { const p = cl((G.t - m.p0) / (m.pL || 1)); r = .06 + .13 * ease(p); q = .06 + .15 * ease(p); }
  else if (u >= 0 && u < .13) { r = -.26; q = -.2; k = 620; c = 22; }
  else if (m.act) { const p = m.at / (m.boss ? 1.25 : .85); if (p < .3) { r = .17 * ease(p / .3); q = .16 * ease(p / .3); } else if (p < .58) { r = -.24; q = -.18; k = 560; c = 22; } }
  else if (m.dsh) { if (m.dsh.b) { r = -.3; q = -.12; } else { r = .16; q = .2; } }
  else if (sp > 30) r = -.05 * Math.sign(L.vx * sd) * Math.min(1, sp / 160);
  if (m.fl > L.fl + .02) { L.rv += (m.boss ? .9 : 2.6); L.qv += (m.boss ? .8 : 2.2) * soft; } L.fl = m.fl;
  const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { L.rv += ((r - L.r) * k - L.rv * c) * h; L.r += L.rv * h; L.qv += ((q - L.q) * k - L.qv * c) * h; L.q += L.qv * h; } L.r = cl(L.r, -.6, .6); L.q = cl(L.q, -.4, .45);
  /* 걸음: 움직이는 빠르기만큼 발을 구른다. 서 있으면 숨쉬기 */
  const mv = Math.min(1, sp / 120); L.ph += dt * (2.6 + 9.5 * mv + (m.qm ? 6 : 0)); const st = Math.abs(Math.sin(L.ph)); L.hop += ((mv > .15 && !m.fly ? st * m.h * .075 * mv : 0) - L.hop) * Math.min(1, dt * 30);
  const br = Math.sin(L.ph * (mv > .15 ? 2 : 1)); L.b = (mv > .15 ? .05 * mv * br : .032 * br) * soft; L.sw = (mv > .15 ? .045 * Math.sin(L.ph) : .022 * Math.sin(L.ph * .5)) * (m.boss ? .7 : 1);
}
/* 그릴 때 쓰는 값: [기울기, 가로, 세로, 위로] 몸의 부피는 그대로(납작하면 넓어짐) */
const lfT4 = m => { const L = m.lf; if (!L) return [0, 1, 1, 0]; const y = 1 - L.q + L.b, X = 1 / Math.sqrt(cl(y, .55, 1.5)); return [L.r + L.sw + (m.brr || 0), X, y, L.hop + (m.qm ? lfQhop(m) : 0) + (m.bh || 0)]; };
/* ── 2. 서성임: 제자리에 서 있지 않는다. 다가오고 물러나고 옆으로 돈다(진짜 자리가 움직인다. 카메라는 본디 자리를 본다) ── */
const LFW = { m: [66, 40, 105], b: [80, 62, 210] };
function lfWalk(m, dt) {
  const L = lfS(m), free = !m.act && !m.sig && !m.fc && !m.cast && !m.dsh && !m.qm && !(m.stun > 0) && !m.frz && !(m.ox) && !(G.show > .2), W_ = LFW[m.boss ? 'b' : 'm']; let tx = L.wx, ty = L.wy;
  if (free) { if ((L.nt -= dt) <= 0) { L.nt = rnd(.4, .85); const far = m.sht || m.far ? .5 : 1; L.tx = rnd(-W_[0], W_[0] * .7) * far; L.ty = rnd(-W_[1], W_[1]); } tx = L.tx; ty = L.ty; }
  const dx = tx - L.wx, dy = ty - L.wy, D = Math.hypot(dx, dy), v = free ? W_[2] * Math.min(1, D / 26) : 0, a = Math.min(1, dt * 9), gx = D > 1 ? dx / D * v : 0, gy = D > 1 ? dy / D * v * .8 : 0; L.vx += (gx - L.vx) * a; L.vy += (gy - L.vy) * a; const ax = L.vx * dt, ay = L.vy * dt; L.wx += ax; L.wy += ay; m.X += ax; m.Y += ay;
}
const lfHX = m => m.X - (m.lf ? m.lf.wx : 0);
/* ── 3. 대장과 보스의 짧은 공격: 큰 기술과 빼앗을 기회 사이의 빈 시간을 채운다 ──
   claw 할퀴고 물러남 · twin 연달아 두 번 · leap 뛰어 덮침 · ram 물러섰다가 들이받음 · spit 제 재료를 빠르게 쏨. [모으기, 치는 때들, 모두] */
const LQ = { claw: [.22, [.35], .64], twin: [.18, [.31, .54], .84], leap: [.2, [.58], .84], ram: [.32, [.56], .84], spit: [.26, [.46], .7] };
const LQM = { slime: ['leap', 'spit', 'claw'], gobl: ['twin', 'spit', 'leap'], bat: ['ram', 'twin', 'spit'], garg: ['leap', 'claw', 'spit'], wolf: ['twin', 'ram', 'leap'], skel: ['twin', 'claw', 'ram'], knight: ['ram', 'claw', 'twin'], dino: ['claw', 'spit', 'ram'], bow: ['spit', 'twin', 'claw'], scorp: ['spit', 'twin', 'ram'], shroom: ['spit', 'leap', 'claw'], storm: ['spit', 'leap', 'ram'], spider: ['twin', 'leap', 'spit', 'claw'], reap: ['twin', 'claw', 'spit', 'ram'], golem: ['claw', 'leap', 'twin'], drag: ['spit', 'claw', 'ram', 'twin'], grif: ['leap', 'twin', 'ram', 'spit'] };
/* 쌍둥이 판(D)은 둘 다 짧은 공격만 해서 너무 안 아팠다: 쉬운 판 38판 9%, 새 판 15% → 2.4배로 9% */
let LQG = [.2, .45], /* 짧은 공격 사이 쉬는 초 */ LQD = .36; /* 한 번의 아픔: 전의 보통 공격(BHV)에 견줌. 횟수가 는 만큼 나눠 어려움은 그대로 */
function lfQpose(q) { const [w, H_, T] = LQ[q.k], t = q.t; if (q.k === 'leap') return t < w ? [.05, .3] : t < H_[0] ? [-.1, -.22] : t < H_[0] + .1 ? [0, .34] : [0, 0]; if (t < w) return [.24, .16]; for (const h of H_) { if (t >= h - .1 && t < h + .06) return [-.34, -.2]; } return t < H_[H_.length - 1] ? [.12, .08] : [.05, .03]; }
function lfQhop(m) { const q = m.qm, [w, H_] = LQ[q.k]; if (q.k === 'leap') { const p = cl((q.t - w) / (H_[0] - w)); return p > 0 && p < 1 ? Math.sin(p * Math.PI) * (m.cap ? 190 : 260) : 0; } if (q.k === 'ram' && q.t < w) return Math.sin(cl(q.t / w) * Math.PI) * 60; return 0; }
function lfQgo(m) { const L = LQM[m.id] || ['claw', 'twin', 'leap'], O = L.filter(k => k !== m.ql), k = m.ql2 && O.length > 1 ? pick(O.filter(q => q !== m.ql2)) || pick(O) : pick(O); m.ql2 = m.ql; m.ql = k; m.qm = { k, t: 0, n: 0, x0: m.kx, y0: m.Y, x1: k === 'leap' ? P.X + lfNear(m) + rnd(20, 90) - m.X : 0, y1: k === 'leap' ? cl(P.Y + rnd(-60, 60), GY - 120, GY + 140) : 0 }; G.qmN = (G.qmN || 0) + 1; (G.qmK = G.qmK || {})[m.id + k] = 1; m.p0 = -9; snd('mon', .12, m.cap ? 1 : .75); }
/* 42판: 짧은 공격 때 쓰는 그림. 39판은 몸만 기울이고 서 있는 그림을 그대로 써서, 낫도 주먹도 발톱도 안 움직인 채 미끄러졌다(눈 가린 점수 5점의 진짜 까닭). 그림에는 공격 동작이 다 들어 있었다.
   24칸 몬스터: 10~17 모으기, 18~23 치기 / 12칸: 4 벼름, 5 뛰기, 6 할퀴기, 7 덮치기, 8 모음, 9 뿜기 */
function lfQf(m) {
  const q = m.qm, [w, H_] = LQ[q.k], t = q.t, N4 = MB[m.id][5], g = m.id === 'golem'; let h = 0; for (const v of H_) if (t >= v - .11) h = v; const u = h ? t - h + .11 : -1, up = v => g ? Math.min(12, v) : v;
  if (N4) { if (q.k === 'spit') return [t < w ? 8 : 9, 0, 0]; if (q.k === 'leap') return [t < w ? 4 : u < 0 ? 5 : u < .26 ? 7 : 0, 0, 0]; if (t < w) return [4, 0, 0]; if (q.k === 'ram') return [u < 0 ? (t * 16 | 0) % 2 ? 5 : 7 : u < .3 ? 7 : 0, 0, 0]; return [u >= 0 && u < .26 ? q.n > 1 || h === H_[1] ? 7 : 6 : u < 0 ? 5 : t < H_[H_.length - 1] ? 5 : 0, 0, 0]; }
  if (u >= 0 && u < .34) return [18 + Math.min(5, u * 17 | 0), 0, 0]; if (t < w) return [up(10 + Math.min(6, t / w * 7 | 0)), 0, 0]; if (u < 0 || t < H_[H_.length - 1]) return [up(16), 0, 0]; return null;
}
function lfQend(m) { const q = m.qm; if (q && q.k === 'leap') { const L = lfS(m); L.wy += m.Y - q.y0; L.ty = 0; } m.qm = null; m.qc = rnd(...(bsOn(m) ? BSG[bsP(m)] : LQG)) * (m.rg ? .6 : 1); if (bsOn(m)) m.qs = (m.qs || 0) + 1; }
/* 몸이 클수록 덜 파고든다(기사를 덮지 않게): 그림 너비의 3분의 1쯤 앞 */
const lfNear = m => cl(MB[m.id][0] * m.z * .4, 124, 240);
function lfQtick(m, dt) {
  const q = m.qm, [w, H_, T] = LQ[q.k]; const t0 = q.t; q.t += dt; const t = q.t, near = P.X + lfNear(m) - m.X, back = q.k === 'ram' ? 190 : q.k === 'spit' ? 40 : 62; let kx;
  if (q.k === 'leap') { const p = cl((t - w) / (H_[0] - w)); kx = q.x0 + (q.x1 - q.x0) * ease(p); const y = q.y0 + (q.y1 - q.y0) * ease(p); m.Y = y; }
  else if (t < w) kx = q.x0 + back * ease(t / w);
  else if (q.k === 'spit') kx = q.x0 + back * (1 - ease(cl((t - w) / .3))) - (t < H_[0] ? 24 * Math.sin(cl((t - w) / .2) * Math.PI) : 0);
  else { const h = H_[q.n] !== undefined ? H_[q.n] : H_[H_.length - 1], a = q.n ? H_[q.n - 1] : w; if (q.n < H_.length) { const from = q.n ? near + 46 : q.x0 + back, p = cl((t - a) / (h - a)); kx = from + (near - from) * Math.pow(p, 1.6); } else kx = near + (q.x0 * .5 - near) * ease(cl((t - h) / (T - h))); }
  const lim = Math.max(15, CX + (W / 2 - 134) / BS - m.X); m.kx = Math.min(kx, lim); m.vx = 0;
  /* 빠르게 움직이는 동안의 잔상 */
  const sp = Math.abs(m.kx - (q.px === undefined ? m.kx : q.px)) / Math.max(dt, .001); q.px = m.kx; if ((sp > 700 || q.k === 'leap' && t > w && t < H_[0]) && (q.g = (q.g || 0) - dt) <= 0) { q.g = .035; FX.push({ k: 'aft', foe: 1, bk: 1, mo: m, X: m.X + m.kx, Y: m.Y, hp: lfT4(m), f: m.ff || 0, l: .16, m: .16 }); }
  if (q.k === 'spit' && t0 < w && t >= w) { const d = shd(m); if (shOk()) FX.push({ k: 'fly', foe: 1, i: d.pj, c: d.c, X0: m.X + m.kx - m.h * .35, Y0: m.Y - m.h * .55, X1: P.X + 6, Y1: P.Y - 92, h: 10, w: m.cap ? 150 : 200, l: H_[0] - w, m: H_[0] - w }); m.p1 = G.t; }
  /* 치는 순간에는 내 효과를 잠깐 걷어 보스의 몸이 보이게(기사의 칼빛과 직접 누른 기술은 남는다) */
  if (t > w * .35 && t < H_[H_.length - 1] + .2) { G.hdT = Math.max(G.hdT || 0, .05); G.bqT = .12; }
  while (q.n < H_.length && t >= H_[q.n]) { q.n++; if (G.st !== 'fight') break; const o = m.dm; m.dm = (o || 1) * LQD * (bsOn(m) ? (BSQ[kd(S.st)] || 2.5) * (S.st < 6 ? .7 : 1) : 1) * (kd(S.st) === 'D' ? 2.4 : 1) * (H_.length > 1 ? .62 : 1); hurt(stg() ? BHV : 62, m); m.dm = o; lfHit(m, q); }
  if (t >= T) lfQend(m);
}
/* 짧은 공격이 맞는 순간: 큰 기술보다 작게(강약). 할퀴기는 제 재료 색의 칼자국, 덮치기는 바닥 충격 */
const LQC = { drag: 1, wolf: 1, garg: 1, dino: 1, spider: 1, bat: 1, scorp: 1 };   /* 발톱 자국을 남기는 몬스터 */
function lfHit(m, q) {
  const d = shd(m), X = P.X + 14, Y = P.Y; G.qhN = (G.qhN || 0) + 1; if (!shOk()) return; const hv = q.k === 'ram' || q.k === 'leap'; shHurt(q.k === 'ram' ? 112 : hv ? 96 : q.k === 'spit' ? 72 : 66); G.shake = Math.max(G.shake, hv ? 22 : 14); G.bqT = .26; G.hdT = Math.max(G.hdT || 0, .2); if (!sigs().length) G.stop = Math.max(G.stop || 0, hv ? .05 : .035); FX.forEach(f => { if (!f.foe && !shBK[f.k] && f.l > .05 && !(G.mnT > G.t)) f.l = .05; }); shImp(m.id, X + (hv ? 0 : 16), Y, hv ? 1 : 0, { soft: 1, s: m.cap ? .7 : .85, n: hv ? 5 : 3, dk: .12 });
  if (q.k === 'spit') snd('hit', .25, .8);
  else if (q.k === 'leap') { FX.push({ k: 'dcl', foe: 1, bk: 1, i: 4, X: m.X + m.kx, Y: m.Y + 8, w: m.h * 1.3, l: .8, m: .8 }); puff(m.X + m.kx, m.Y + 6, 6, 170, .6); FX.push({ k: 'ring', foe: 1, X: m.X + m.kx, Y: m.Y - 6, r: m.h * .9, c: '#ffd9a0', l: .28, m: .28 }); snd('boom', .22, 1.2); }
  else if (q.k === 'ram') { FX.push({ k: 'imp', foe: 1, i: 4, dk: .12, X, Y: Y - 90, w: 320, c: '#ffd27a', l: .3, m: .3 }); puff(X + 50, Y + 8, 3, 110, .5); snd('boom', .2, 1.4); }
  else { if (LQC[m.id]) FX.push({ k: 'imp', foe: 1, dk: .12, i: 1, X: X + 10, Y: Y - 96, w: m.cap ? 270 : 320, c: d.c, a: q.n > 1 ? 1.35 : -.1, l: .24, m: .24 }); snd('swing', .3, 1.25); }
}
/* 대장과 보스가 스스로 치는 차례. true 면 옛 보통 공격(제자리에서 1.25초)을 안 쓴다 */
function lfBoss(m) { return lfOn() && m.boss && m.id !== 'rival'; }
function lfTick(dt) {
  if (G.st !== 'fight' && G.st !== 'come' && G.st !== 'run' && G.st !== 'clear') { MO.forEach(m => lfBody(m, dt)); return; }
  for (const m of MO) {
    if (m.hp <= 0) continue; lfBody(m, dt); if (G.st !== 'fight' || m.gold) continue; if (lfOn()) lfWalk(m, dt); if (!lfBoss(m) || m.ox) continue;
    const bs = bsOn(m), stop = m.sig || m.cast || m.fc || m.act || m.stun > 0 || (bs ? G.show > .6 : G.show > 0); if (m.qm) { if (stop) lfQend(m); else lfQtick(m, dt); continue; } if (stop) { m.qc = Math.min(m.qc === undefined ? .3 : m.qc, .32); continue; } if ((m.qc = (m.qc === undefined ? .35 : m.qc) - dt) <= 0) { if (bs && (G.t < (m.brt || 0) || (m.qs || 0) >= BSN[bsP(m)] && (m.qw = (m.qw || 0) + dt) < .8)) continue; m.qw = 0; lfQgo(m); }
  }
}
/* 잔상: 그 순간의 몸 그대로 옅게 */
function fxAft(f, p, q) { const m = f.mo, [fw, fh, ax, ay, , N4] = MB[m.id], im = m.au ? auI(m.id) : IM['m_' + m.id], z = m.z, [r, sx, sy, hp] = f.hp; x.save(); x.globalAlpha = q * .32; x.translate(f.X, f.Y - hp); if (m.side < 0) x.scale(-1, 1); x.rotate(r); x.scale(sx, sy); x.drawImage(im, f.f % (N4 || 8) * fw, (f.f / (N4 || 8) | 0) * fh, fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.restore(); x.globalAlpha = 1; }
/* 내 편 몬스터도 숨쉬고 통통 뛴다: [기울기, 가로, 세로, 위로] */
function lfPal(id, t, run) { const s = lfSoft[id] || 1, w = run ? 11 : 3.1, b = Math.sin(t * w) * (run ? .06 : .034) * s, y = 1 + b; return [(run ? .05 : .025) * Math.sin(t * w * .5), 1 / Math.sqrt(y), y, run ? Math.abs(Math.sin(t * w * .5)) * 14 : 0]; }
/* 친구의 자리: 서성이다가, 재주를 쓸 때 한 번 움츠렸다 앞으로 뛰쳐나갔다 돌아온다 */
const lfPX = (p, q) => { const w = Math.sin(p.t * .83 + p.id.length * 2.1) * 13 + Math.sin(p.t * 1.9 + p.id.charCodeAt(0)) * 6; return w + (q < 0 ? 0 : q < .16 ? -26 * ease(q / .16) : q < .42 ? -26 + 176 * ease((q - .16) / .26) : 150 * (1 - ease((q - .42) / .58))); };
/* 대장의 큰 기술도 셋으로: 내려치기, 제 재료 세례, 달려들며 잇달아. 아픔은 나눠서(foe.js 의 .11 한 번과 한 바퀴의 합이 비슷하게) */
const LCK = {}; const lfKit = id => LCK[id] || (LCK[id] = [['힘껏 내려치기', 'slam', .095], [MS[id][0] + ' 세례', 'volley', .031, 3], ['연달아 덮치기', 'volley', .046, 2]]);
/* 얼마나 매끄럽게 그려지나: 판마다 [평균 장수, 20ms 넘은 장의 %, 34ms 넘은 장의 %]를 기록에 붙인다(대표님 휴대폰에서 진짜로 매끄러운지는 여기서 안다) */
let LFF = [0, 0, 0, 0]; const lfFps = d => { if (d > 0 && d < .5 && G.st === 'fight') { LFF[0]++; LFF[1] += d; if (d > .02) LFF[2]++; if (d > .034) LFF[3]++; } }, lfFpsOut = () => { const [n, s, a, b] = LFF; LFF = [0, 0, 0, 0]; return n > 30 ? [Math.round(n / s), Math.round(a / n * 100), Math.round(b / n * 100)] : [0, 0, 0]; };
