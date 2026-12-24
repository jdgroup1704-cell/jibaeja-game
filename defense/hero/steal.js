'use strict';
/* 우리 게임의 한 가지: 적을 빼앗아 내 편으로 만든다. 빼앗은 몬스터는 푸른 혼이 되어 제 기술로 같이 싸운다 */
const MEL = { slime: 0, skel: 0, bat: 1, bow: 1, gobl: 2, knight: 2, dino: 2, spider: 1, reap: 0, golem: 2, drag: 0, grif: 1 };
const MSK = { slime: [0, 1], skel: [2, 3], bat: [6, 7], bow: [8, 9], gobl: [12, 13], knight: [14, 15], dino: [16], spider: [10], drag: [4], reap: [5], grif: [11], golem: [17] };
/* 빼앗아야 하는 점수. 직접 맞받기 3점, 완벽 4점, 맡기기 1점. 대장은 두 배 */
const SKN = { 1: 9, 7: 9, 13: 9, 2: 18, 8: 18, 14: 24, 3: 60, 9: 60, 15: 60, 16: 60, 10: 24, 5: 24, 17: 24, 4: 24, 11: 24 };
const skFrom = id => Object.keys(MSK).find(k => MSK[k].includes(id)), midOf = m => m.id === 'rival' ? 'knight' : m.id;
const mel = m => MEL[midOf(m)];
function skMig() { if (!S.av) { S.av = 1; S.auto = 1; } if (S.skh) return; S.skh = [0, 6, 12]; S.skp = {}; S.bk = 0; if (S.best > 1) for (const id of SKO) if (S.best >= SKU[id] && !S.skh.includes(id)) S.skh.push(id); }
function learn(id) { S.skh.push(id); const f = S.sks.findIndex((v, i) => i < slN() && !(v >= 0)); if (f >= 0) S.sks[f] = id; skSync(); calc(); G.got = { id, t: 0 }; snd('open', .5); buzz(60); save(); }
function skFeed(m, pf, au) {
  const k = midOf(m); let n = (au ? 2 : pf ? 4 : 3) * (m.boss ? 2 : 1); const id = MSK[k].find(v => !S.skh.includes(v));
  if (id === undefined) { S.bk = (S.bk || 0) + n; if (S.bk >= 12) { S.bk -= 12; S.sp++; } return; }
  S.skp[id] = Math.min(SKN[id], (S.skp[id] || 0) + n); G.sf = { id, t: 2.4 }; if (S.skp[id] >= SKN[id]) later(.7, () => S.skh.includes(id) || learn(id));
}
/* 신호를 보낼 몬스터: 아직 내 편이 아닌 것, 배울 기술이 남은 것을 조금 더 자주 */
function sigPick(a) { const w = a.map(m => (POW.some(p => p.id === midOf(m)) ? .5 : 1) * (MSK[midOf(m)].some(v => !S.skh.includes(v)) ? 1.8 : 1)); let r = Math.random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < a.length; i++) if ((r -= w[i]) <= 0) return a[i]; return a[a.length - 1]; }

/* ── 몬스터마다 저만의 기술. 적이 쓸 때도, 빼앗아 내 편이 쓸 때도 똑같은 기술이 나온다 ──
   [이름, 모양, 색(0 얼음 1 번개 2 불), 칼바람 색] */
const MS = { slime: ['물방울 비', 'drop', 0], bat: ['날개 바람', 'moon', 1, 3], gobl: ['폭탄 던지기', 'drop', 2], bow: ['번개 화살', 'lance', 1], skel: ['뼈 칼바람', 'moon', 0, 1], knight: ['방패 돌진', 'quake', 2], dino: ['불 뿜기', 'row', 2], spider: ['번개 거미줄', 'arc', 1], reap: ['저승 낫', 'moon', 0, 1], golem: ['땅 뒤집기', 'quake', 2], drag: ['수정 숨결', 'row', 0], grif: ['하늘 벼락', 'bolt', 1], rival: ['방패 돌진', 'quake', 2] };
/* o 쓰는 이 {X, Y, h}, T 맞는 이들 {X, Y, h}, hit(t) 맞는 순간, big 크기 */
function msk(id, o, T, hit, big = 1) {
  const [, f, e, mi] = MS[id]; if (!T.length) return; const cx = T.reduce((s, t) => s + t.X, 0) / T.length, d = cx < o.X ? -1 : 1, y0 = o.Y - o.h * .55, cy = T.reduce((s, t) => s + t.Y, 0) / T.length; shine(FC[e], o.X, y0, o.h * .8, .35); snd(['ice', 'bolt', 'boom'][e], .38);
  if (f === 'drop') { const n = Math.max(T.length, big > 1 ? 8 : 4); for (let q = 0; q < n; q++) { const t = T[q % T.length], X = t.X + (q >= T.length ? rnd(-90, 90) : 0), Y = t.Y + (q >= T.length ? rnd(-30, 30) : 0), dl = q * .06; FX.push({ k: 'drop', n: FN[e], q: 0, X, Y, l: .3, m: .3, d: dl, r: 58 * big }); later(dl + .3, () => { cel(FN[e], X, Y + 14, 200 * big, { l: .5 }); G.shake = Math.max(G.shake, 8 * big); if (q < T.length) hit(t); }); } }
  else if (f === 'moon') { for (let q = 0; q < 3; q++) later(q * .1, () => FX.push({ k: 'moon', i: mi, X: o.X + d * 60, Y: y0 + (q - 1) * 60 * big, w: 330 * big, vx: d * 1900, l: .4, m: .4, a: (q - 1) * .25, f: d < 0 })); T.forEach(t => later(.06 + Math.abs(t.X - o.X) / 2000, () => { boomAt(t.X, t.Y - t.h * .5, 70 * big, FC[e]); hit(t); })); }
  else if (f === 'lance') T.slice(0, 6).forEach((t, q) => { FX.push({ k: 'lance', el: e, X0: o.X, Y0: y0, X1: t.X, Y1: t.Y - t.h * .5, l: .26, m: .26, d: q * .06 }); later(q * .06 + .24, () => { bits(e, t.X, t.Y - t.h * .5, 5, .7, .7); hit(t); }); });
  else if (f === 'quake') { for (let q = 0; q < 5; q++) later(q * .07, () => { const X = o.X + (cx - o.X) * (q + 1) / 5; IMF('x_quake', X, cy + 10, 260 * big, { l: .5 }); G.shake = Math.max(G.shake, 14 * big); if (q > 2) cel('fire', X, cy + 20, 180 * big, { l: .45 }); }); T.forEach(t => later(.3, () => hit(t))); }
  else if (f === 'row') { for (let q = 0; q < 6; q++) later(q * .06, () => { const X = o.X + (cx + d * 90 - o.X) * (q + 1) / 6; cel(FN[e], X, cy + 16 + (q % 2 ? 30 : -30), (150 + q * 34) * big, { l: .6 }); bits(e, X, cy - 40, 3, .7, .7); }); T.forEach(t => later(.1 + Math.abs(t.X - o.X) / 1900, () => hit(t))); }
  else if (f === 'arc') { let px = o.X, py = y0; T.slice(0, 7).forEach((t, q) => { const X0 = px, Y0 = py; later(q * .06, () => { FX.push({ k: 'arc', X0, Y0, X1: t.X, Y1: t.Y - t.h * .5, l: .4, m: .4, s: rnd(1, 99) }); bits(1, t.X, t.Y - t.h * .5, 4, .7, .7); hit(t); }); px = t.X; py = t.Y - t.h * .5; }); }
  else T.slice(0, 7).forEach((t, q) => later(q * .06, () => { cel('bolt', t.X, t.Y + 16, 260 * big, { l: .5, hk: 1.7 }); G.shake = Math.max(G.shake, 14 * big); hit(t); }));
}
const foeT = () => alive().map(m => ({ X: m.X + m.kx, Y: m.Y, h: m.h, m })), usT = () => [{ X: P.X, Y: P.Y, h: 200 }, ...[0, 1, 2].slice(0, allies()).map(i => ({ X: AP[i][0], Y: AP[i][1], h: 170 }))];
/* 적이 기술을 쓴다: 기사와 동료 쪽으로 */
function foeSkill(m) { const id = m.id === 'rival' ? 'rival' : m.id; m.nm = 1; msk(id, { X: m.X + m.kx, Y: m.Y, h: m.h }, m.boss ? usT() : [usT()[0]], () => { }, m.boss ? 1.25 : .8); }
/* ── 빼앗은 혼: 내 편이 되어 옆에서 싸운다. 셋까지, 같은 것을 또 빼앗으면 커진다 ── */
const GS = [[440, -262], [84, -128], [92, 122]], gH = p => HG[p.id] * (HG[p.id] > 240 ? .62 : .92) * (1 + .16 * (p.lv - 1));
function addPow(id, m) {
  if (HN()) return mateGot(id, m);
  let p = POW.find(p => p.id === id); const fresh = !p; if (p) { p.lv = Math.min(3, p.lv + 1); p.pop = 1; } else { let s = [0, 1, 2].find(i => !POW.some(q => q.s === i)); if (s === undefined) { const o = POW.shift(); s = o.s; } p = { id, lv: 1, pop: 1, s, t: rnd(0, 2), cd: 2.2, a: 0, fx: m.X + m.kx, fy: m.Y, in: 0 }; POW.push(p); }
  snd('up', .4); const n = MNAME[id]; if (fresh) { p.tag = 2.6; } if (!UI.p) toast(m.boss && !m.cap ? n + '의 힘을 빼앗았어요!' : fresh ? n + (jong(n) ? '이' : '가') + ' 내 편이 됐어요!' : n + (jong(n) ? '이' : '가') + ' 더 커졌어요! ' + p.lv + '단계');
}
const jong = s => (s.charCodeAt(s.length - 1) - 44032) % 28 > 0;
const gPos = p => { const [X, Y] = GS[p.s], q = ease(p.in / .55); return [p.fx + (X - p.fx) * q, p.fy + (GY + Y - p.fy) * q - Math.sin(Math.min(1, p.in / .55) * Math.PI) * 190]; };
function stealT(dt) {
  if (G.nc && !G.ban && (G.nc.t += dt) > 3.2) G.nc = null; if (G.nm && !G.cut && !G.ban && !G.nc && !G.got && (G.nm.t += dt) > 2.6) G.nm = null; if (G.got && !G.cut && (G.got.t += dt) > 2.8) G.got = null; G.sb = Math.max(0, (G.sb || 0) - dt * 4); MO.forEach(m => { if (m.nm > 0) m.nm -= dt; });
  POW.forEach(p => { p.t += dt; p.in += dt; p.a = Math.max(0, p.a - dt); if (p.tag > 0) p.tag -= dt; if (G.st !== 'fight' || p.in < .6 || (p.cd -= dt) > 0 || !alive().length) return; p.cd = rnd(3.2, 4.2); p.a = .8; p.tag = Math.max(p.tag || 0, .9); later(.32, () => { const [X, Y] = gPos(p), r = MRL[p.id], T = foeT(), v = MRV[r] * (1 + .45 * (p.lv - 1)) * C.sk * (r === 0 && T.length > 3 ? 1.7 : 1); if (r === 2) heal(.003 * p.lv); msk(p.id, { X, Y, h: gH(p) }, T, t => dmg(t.m, v * (r === 1 && t.m.boss ? 7 : 1), 0, 1), .75 + .1 * p.lv); }); });
}
/* 빼앗은 순간: 그 몬스터의 큰 혼이 기사 뒤에 솟아 제 기술을 크게 쓴다 */
let SSV = 980; function soulStrike(id, pf, au) { if (G.st === 'win' || G.st === 'lose') return; const o = { X: P.X - 110 * P.dir, Y: P.Y - 10, h: 470 }; FX.push({ k: 'soul', id, X: o.X, Y: o.Y, h: o.h, d: 0, l: 1.05, m: 1.05, dr: P.dir }); snd('big', .6, .9); G.shake = 26; G.zoom = Math.max(G.zoom, .5); later(.4, () => { const T = foeT(); G.shake = 34; msk(id, o, T, t => dmg(t.m, SSV * (pf ? 1.5 : au ? .75 : 1.1) * C.sk * C.ct, 1), 1.5); }); }
/* 눌러서 빼앗기 */
function stealNow() { const m = sigs()[0]; if (m && G.st === 'fight') { G.sb = 1; return counter(0, m); } snd('no', .2); toast('저절로 빼앗아요. 빛날 때 직접 누르면 더 세요!'); }
/* ── 그리기 ── */
let GHI = {}; const ghI = (id, g_ = isAu(id)) => GHI[id + (g_ ? 1 : 0)] || (GHI[id + (g_ ? 1 : 0)] = mk(IM['m_' + id].width, IM['m_' + id].height, g => { const s = IM['m_' + id]; g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g_ ? 'rgba(255,196,30,.58)' : 'rgba(70,190,255,.42)'; g.fillRect(0, 0, 9999, 9999); }));
/* q: 공격 동작 0~1, 쉬는 때 -1 */
function ghost(id, X, Y, h, q, t, a, dr) { const [fw, fh, ax, ay, bh, N4] = MB[id], z = h / bh, f = q < 0 ? N4 ? (t * 1.6 | 0) % 2 : (t * 9 | 0) % 10 : N4 ? [4, 5, 5, 6, 6, 7, 7, 9, 9, 4][Math.min(9, q * 10 | 0)] : 10 + Math.min(13, q * 14 | 0), n = N4 || 8, im = ghI(id); x.save(); x.globalAlpha = a; x.translate(X, Y); if (dr > 0) x.scale(-1, 1); x.drawImage(im, f % n * fw, (f / n | 0) * fh, fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * .28; x.drawImage(im, f % n * fw, (f / n | 0) * fh, fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.restore(); }
function drawG(p) { const [X, Y] = gPos(p), h = gH(p) * (1 + .35 * p.pop), fl = 8 + Math.sin(p.t * 3) * 7, q = p.a > 0 ? 1 - p.a / .8 : -1, X_ = X + (q >= 0 ? Math.sin(q * Math.PI) * 60 : 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow(isAu(p.id) ? '#ffc93a' : '#4fc8ff'), X_ - h * .62, Y - h * .16, h * 1.24, h * .32); x.globalAlpha = .4; x.drawImage(glow(isAu(p.id) ? '#ffb52a' : '#3fb0ff'), X_ - h * .75, Y - h * 1.25, h * 1.5, h * 1.5); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; ghost(p.id, X_, Y - fl, h, q, p.t, .9, 1); p.tx = X_; p.ty = Y - fl - h; }
function tagG(p) { if (p.tx === undefined) return; if (p.tag > 0) { x.globalAlpha = Math.min(1, p.tag * 4); tx(p.a > 0 ? MS[p.id][0] : '내 편!', inX(p.tx, 80), p.ty - 22, 34, '#bdf0ff'); x.globalAlpha = 1; } }
function fxSoul(f, p, q) { const a = Math.min(1, p * 6, q * 4), h = f.h * (.7 + .3 * ease(p * 4)); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7 * a; x.drawImage(glow(isAu(f.id) ? '#ffb52a' : '#3fb0ff'), f.X - h * .9, f.Y - h * 1.35, h * 1.8, h * 1.8); x.globalCompositeOperation = 'source-over'; ghost(f.id, f.X, f.Y, h, cl((p - .1) / .6), G.t, .82 * a, f.dr); if (p > .2 && !G.msg && !G.ban) { x.globalAlpha = a; tx(MS[f.id][0] + '!', inX(f.X, 190), f.Y - h - 34, 60, '#bdf0ff'); x.globalAlpha = 1; } }
/* 적 머리 위: 쓰려는 기술 이름 */
function powM(m) { if (m.hp <= 0 || m.bx === undefined || m.gold) return; if (!m.sig && !(m.nm > 0) || S.tut < 2 && m.sig && m.sig.L - m.sig.t <= PERF) return; const X = inX(m.bx, 120), y = Math.max(m.by - (m.boss ? 40 : 58), 560); tx(MS[m.id][0] + '!', X, y, m.boss ? 46 : 38, m.sig ? '#fff' : '#ffd0c0', '#a01c1c'); }
function powHit() { if (G.st !== 'fight' || UI.s || UI.p) return; sigs().forEach(m => { const X = sX(m.bx), Y = BY + m.by * BS, w = Math.max(130, m.h * .8 * BS), h = m.h * BS + 90; HIT.push([X - w / 2, Y - 80, w, h, () => { if (m.sig && G.st === 'fight') { G.sb = 1; counter(0, m); } }, 91]); }); }
/* 큰 단추 하나: 빼앗기 */
function stealBtn(by) {
  const m = sigs()[0], X = W / 2, Y = by - 92, r = (m ? 92 + 5 * Math.sin(G.t * 14) : 78) * (1 - .12 * (G.sb || 0)); if (m) { const left = m.sig.L - m.sig.t, k = cl(left / m.sig.L); x.globalCompositeOperation = 'lighter'; x.drawImage(glow(left < PERF ? YE : '#ff7a5a'), X - r * 2.1, Y - r * 2.1, r * 4.2, r * 4.2); x.globalCompositeOperation = 'source-over'; x.drawImage(icon(midOf(m)), X - r, Y - r, r * 2, r * 2); x.lineWidth = 13; x.lineCap = 'round'; x.strokeStyle = NAVY; x.beginPath(); x.arc(X, Y, r + 7, 0, 7); x.stroke(); x.lineWidth = 9; x.strokeStyle = left < PERF ? YE : '#ff8a6a'; x.beginPath(); x.arc(X, Y, r + 7, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k); x.stroke(); tb('빼앗기!', X, Y + r * .72, 50, m.au ? YE : '#fff', 'center', 260, m.au ? '#8a4a00' : '#a01c1c'); }
  else { gd('round', X - r, Y - r, r * 2, r * 2); x.globalAlpha = .55; ic('blade', X, Y - 8, 84); x.globalAlpha = .8; x.strokeStyle = '#ffe14a'; x.lineWidth = 7; x.lineCap = 'round'; for (const a of [0, Math.PI]) { x.beginPath(); x.arc(X, Y, r - 15, G.t * 2 + a, G.t * 2 + a + 1.7); x.stroke(); } x.globalAlpha = 1; tb('저절로', X, Y + r * .62, 32, '#ffe88a', 'center', 150); }
  HIT.push([X - 105, Y - 105, 210, 210, stealNow, 90]);
}
/* 처음 만난 적의 카드 */
function newHud() { const c = G.nc; if (!c || G.ban || G.got || G.cut || UI.p || UI.s) return; const p = c.t, a = Math.min(1, p * 5, (3.2 - p) * 4), Y = H * .245, X = W / 2 + 500 * Math.pow(1 - Math.min(1, p * 4), 3); if (a <= 0) return; x.globalAlpha = a; sl('row_', X - 330, Y - 82, 660, 164); x.globalCompositeOperation = 'lighter'; x.drawImage(glow(FC[MEL[c.id]]), X - 340, Y - 110, 220, 220); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.drawImage(icon(c.id), X - 300, Y - 66, 132, 132); tb('새로운 적', X - 146, Y - 42, 28, YE, 'left'); tb(MNAME[c.id], X - 146, Y, 46, '#fff', 'left', 440); tl('빼앗으면 「' + MS[c.id][0] + '」', X - 146, Y + 44, 30, '#bdf0ff', 'left', 440); x.globalAlpha = 1; }
/* 기술을 빼앗은 순간 */
function gotHud() { const g = G.got; if (!g || G.cut || UI.p || UI.s) return; const p = g.t, a = Math.min(1, p * 6, (2.8 - p) * 4), Y = H * .33, z = 1 + .8 * Math.max(0, 1 - p * 5), e = SKD[g.id][1], k = skFrom(g.id); if (a <= 0) return; x.globalAlpha = a * .72; x.fillStyle = '#0a1040'; x.fillRect(0, Y - 200, W, 400); x.globalAlpha = a * .4; x.globalCompositeOperation = 'lighter'; x.save(); x.beginPath(); x.rect(0, Y - 200, W, 400); x.clip(); for (let i = 0; i < 3; i++) x.drawImage(glow(FC[e]), W / 2 - 330 - i * 90, Y - 260 - i * 30, 660 + i * 180, 520 + i * 60); x.restore(); x.globalAlpha = a; x.globalCompositeOperation = 'source-over'; const q = cl(p / .45); x.drawImage(icon(k), W / 2 - 230 * (1 - q * q) - 70, Y - 90, 140 * (1 - q * .99), 140 * (1 - q * .99)); if (q > .6) skIc(g.id, W / 2, Y - 34, 92 * z); tb('기술을 배웠어요!', W / 2, Y - 164, 48, YE); tb(SKD[g.id][0], W / 2, Y + 100, 66, '#fff'); tl(SKD[g.id][5], W / 2, Y + 158, 32, '#dbe8ff', 'center', 700); x.globalAlpha = 1; }
/* ── 어디서 만나나 ── */
const hasM = (st, k) => MB[k][5] || ['golem', 'reap', 'spider'].includes(k) ? isB(st) && bossOf(st) === k : !isB(st) && kd(st) !== 'T' && RG[RI(st)].pool[0].concat(RG[RI(st)].pool[1]).includes(k);
function whereM(k) { let a = 0, b = 0; for (let s = 1; s <= Math.max(60, S.best); s++) if (hasM(s, k)) { if (s <= S.best) a = s; else if (!b) b = s; } return [a, b]; }
function goSteal(k) { const [a] = whereM(k); if (!a) return; UI.s = ''; go(a); toast(MNAME[k] + '에게서 힘을 빼앗아요!'); }
/* 아직 못 빼앗은 기술의 창 */
function stealSheet() { if (UI.s !== 'skl') return; const id = UI.sk, d = SKD[id], k = skFrom(id), [a, b] = whereM(k), L = MSK[k], pre = L.slice(0, L.indexOf(id)).find(v => !S.skh.includes(v)), n = S.skp[id] || 0;
  sheet(d[0], 860, (X, Y, w) => { x.globalCompositeOperation = 'lighter'; x.drawImage(glow(FC[d[1]]), W / 2 - 300, Y - 60, 600, 400); x.globalCompositeOperation = 'source-over'; x.drawImage(icon(k), W / 2 - 240, Y + 30, 190, 190); x.save(); x.translate(W / 2, Y + 125); x.rotate(Math.PI); x.translate(0, Math.sin(UI.t * 5) * 3); x.restore(); tb('▶', W / 2, Y + 125, 60, YE); skIc(id, W / 2 + 146, Y + 125, 92); tb(MNAME[k] + '의 힘', W / 2 - 145, Y + 250, 36); tl(d[5], W / 2, Y + 312, 32, '#dbe8ff', 'center', w - 80); pgauge(W / 2 - 230, Y + 356, 460, 34, n, SKN[id], '#ffe88a', '#ffb31f'); tb(n + ' / ' + SKN[id], W / 2, Y + 374, 30); tl(pre !== undefined ? SKD[pre][0] + '부터 먼저 빼앗아야 해요' : '저절로 빼앗으면 2, 직접 누르면 3, 완벽하면 4씩 차요', W / 2, Y + 432, 29, pre !== undefined ? '#ffb0a0' : SKY, 'center', w - 70); tb(a ? SN_(a) + '에서 만나요' : SN_(b) + '까지 가면 만나요', W / 2, Y + 496, 38, YE); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }], [a ? '빼앗으러 가기' : '아직 못 가요', a ? 'red' : 'gray', () => a ? goSteal(k) : snd('no', .3), !!a]]); }
