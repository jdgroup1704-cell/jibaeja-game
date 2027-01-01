'use strict';
/* ── 45판: 악몽의 땅 (12-27 새벽) ──
   잰 것(kit/newat.py): 1~50판은 네 판에 하나꼴로 새것이 나오는데, 51판부터 같은 땅 다섯이 이름만 「악몽」을 달고 되풀이되고 새것은 열 판에 하나, 110판 뒤로는 없었다. 로봇은 첫날 40분에 47판까지 간다: 이튿날 돌아온 손님의 첫 판이 이미 본 땅이었다.
   챗GPT와 정한 것: 색만 바꾸지 않는다, 땅마다 싸움의 규칙이 하나씩 다르다, 빼앗으면 새 모습을 얻는 보람이 있다, 새것이 없는 구간은 네 판까지.
   우리만의 것: 다섯 규칙이 모두 「빼앗으면 풀린다」. 그냥 때려도 이기지만 빼앗는 순간이 가장 시원하다 */
const NMT = st => Math.floor((st - 1) / 50), nmT_ = () => stg() && HN() ? NMT(S.st) : 0, NMN_ = ['', '악몽의 ', '지옥의 ', '심연의 ', '끝없는 '], nmNm = st => (NMN_[Math.min(4, NMT(st))] || '') + (HLO && NMT(st) >= 2 ? HLN[RI(st)] : RG[RI(st)].n);
const NMR = [['되살아나는 밤', '쓰러뜨리면 한 번 되살아나요', '빼앗으면 다시 못 일어나요'], ['얼음 껍질', '껍질을 두른 적은 잘 안 아파해요', '빼앗으면 껍질이 한꺼번에 깨져요'], ['옮겨붙는 불', '하나가 쓰러지면 옆 적에게 불이 붙어요', '불붙은 적을 빼앗으면 크게 터져요'], ['그림자 분신', '그림자가 진짜 옆에 숨어 있어요', '빼앗으면 그림자까지 내 편이 돼요'], ['번개 사슬', '적들이 번개로 이어져 있어요', '빼앗으면 사슬을 타고 모두 감전돼요']];
/* 지옥부터는 규칙이 둘씩 겹친다 */
const nmRs = st => { const t = NMT(st), l = RI(st); return !t ? [] : t < 2 ? [l] : [l, (l + 2) % 5]; }, nmHas = r => nmT_() > 0 && nmRs(S.st).includes(r);
let NMH = [.92, 1.03, .92, 1, 1.15]; const nmHp = () => nmT_() ? nmRs(S.st).reduce((a, r) => a * NMH[r], 1) : 1;
/* 그림: 악몽의 몬스터는 제 색을 지닌 채 달빛에 물든다(하나로 칠하면 누가 누구인지 안 보인다: 38판에서 배운 것) */
const NMC = [0, ['#a488e0', '#ff3a5a'], ['#ffb4b4', '#ff6a2a'], ['#7ab4b8', '#3affd0'], ['#c8b070', '#ffe06a']]; let NMI = {};
const nmI = (id, t) => NMI[id + t] || (NMI[id + t] = mk(IM['m_' + id].width, IM['m_' + id].height, g => { const s = IM['m_' + id], [c] = NMC[Math.min(4, t)]; g.drawImage(s, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, 0, s.width, s.height); g.globalCompositeOperation = 'color'; g.fillStyle = ['', '#8a2a86', '#b81e4e', '#1f8078', '#8a6a10'][Math.min(4, t)]; g.globalAlpha = .5; g.fillRect(0, 0, s.width, s.height); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(s, 0, 0); }));
/* 배경: 새로 그린 다섯 장(n+이름). 지옥부터는 그 위에 빛깔을 한 번 더 */
let NMB = null; function nmLoad() { if (S.best < 44) return; for (const r of RG) { const k = 'n' + r.bg; if (!IM[k] && !LDN_[k]) { LDN_[k] = 1; load(k, 'art/' + k + '.jpg').catch(() => { LDN_[k] = 0; }); } } } const LDN_ = {};
const nmBg = (st, d) => { const t = NMT(st); if (!t || G.dun && G.dun.k !== 'night' || G.trial) return d; const im = IM['n' + RG[RI(st)].bg]; if (!im) { nmLoad(); return d; } const hb = hlBg(st); if (t < 2 || hb && t < 3) return hb || im; const ky = (hb ? 'h' : '') + RG[RI(st)].bg + Math.min(4, t); if (!NMB || NMB.k !== ky) NMB = { k: ky, c: mk(im.width, im.height, g => { g.drawImage(hb || im, 0, 0); g.globalCompositeOperation = hb ? 'multiply' : 'color'; g.globalAlpha = .55; g.fillStyle = ['', '', '#a81e5c', '#0a8a80', '#b08a1a'][Math.min(4, t)]; g.fillRect(0, 0, im.width, im.height); }) }; return NMB.c; };
/* ── 규칙 ── */
const nmFit = m => !m.boss && !m.gold && !m.mini && !m.sd && m.id !== 'rival';
function nmWave() {
  if (G.wave === 1) nmStart();
  if (!nmT_() || G.dun || G.trial) { G.nl = null; return; } const F = MO.filter(nmFit), k = nmHp(); if (k !== 1) MO.forEach(m => { m.hp = m.max = m.show = Math.max(1, Math.round(m.hp * k)); });
  if (nmHas(0)) F.slice(0, 3).forEach(m => m.nr = 1);
  if (nmHas(1)) MO.filter(m => !m.gold && !m.sd && (m.boss || nmFit(m))).slice(0, 4).forEach(m => m.ih = m.im = Math.round(m.max * (m.boss ? .12 : .4)));
  if (nmHas(3) && F.length && MO.length < 9) { const m = F[G.wave % F.length]; for (const d of [-1, 1]) { const s = mob(m.id, 0, GY, { ox: m.ox + 60 }); s.X = Math.min(m.X + 96, 800); s.Y = m.Y + d * 78; s.h = m.h; s.z = m.z; s.fly = m.fly; s.sd = 1; s.sr = s.ir = 1e9; s.dm = .3; s.hp = s.max = s.show = Math.max(1, Math.round(m.max * .12)); MO.push(s); } }
  G.nl = nmHas(4) ? { t: 0 } : null; hlWave();
}
/* dmg 가 부른다: 껍질은 먼저 깎이고, 사슬은 옆으로 전기를 나눈다 */
const nmA = m => m.ih > 0 ? .55 : 1; let NLK = 0;
function nmHit(m, v) {
  if (m.ih > 0 && (m.ih -= v) <= 0) nmCrack(m, 1);
  if (G.nl && !NLK && v > 0 && !m.sd && !(G.t - (m.nz || -9) < .45)) { m.nz = G.t; const L = alive().filter(o => o !== m && !o.gold && Math.abs(o.ox) < 5).sort((a, b) => Math.hypot(a.X - m.X, a.Y - m.Y) - Math.hypot(b.X - m.X, b.Y - m.Y)).slice(0, 2); NLK = 1; try { L.forEach(o => { FX.push({ k: 'arc', X0: m.X + m.kx, Y0: m.Y - m.h * .5, X1: o.X + o.kx, Y1: o.Y - o.h * .5, l: .2, m: .2, s: rnd(1, 99) }); dmg(o, Math.min(v * .16, o.max * .05), 0, 1, 1); }); } finally { NLK = 0; } }
}
function nmCrack(m, au) { m.ih = 0; const X = m.X + m.kx, Y = m.Y - m.h * .5; cel('ice', X, m.Y + 16, m.h * 1.5, { l: .45 }); bits(0, X, Y, 9, 1, 1); FX.push({ k: 'ring', X, Y, r: m.h, c: '#bfeaff', l: .3, m: .3 }); snd('ice', .35, 1.2); hlCrack(m); if (au) say('와장창!', .5, '#bfeaff', .7); }
function nmDie(m) {
  if (window.NSV) return ntDie(m);
  if (!nmT_() || G.dun || G.trial || G.st !== 'fight') return;
  if (m.nr && !m.tk && !hlRise(m)) { const X = m.X, Y = m.Y, q = m; later(.55, () => { if (G.st !== 'fight') return; FX.push({ k: 'nmg', X: X + q.kx * .4, Y, w: q.h, l: .75, m: .75 }); snd('mon', .3, .55); }); G.nmR = (G.nmR || 0) + 1; later(1.2, () => { G.nmR = Math.max(0, (G.nmR || 1) - 1); if (G.st !== 'fight') return; const s = mob(q.id, 0, GY); s.X = Math.min(X + 40, 800); s.Y = Y; s.h = q.h * .94; s.z = q.z * .94; s.dm = (q.dm || 1) * .8; s.gh = 1; s.mini = 1; s.hp = s.max = s.show = Math.max(1, Math.round(q.max * .32)); s.wait = .7; hlBorn(s); MO.push(s); puff(s.X, Y + 4, 3, 80, .6); }); }
  if (nmHas(2) && !m.tk && !m.sd && !m.gh) { alive().filter(o => nmFit(o) && !o.nfb && Math.abs(o.ox) < 5).sort((a, b) => Math.hypot(a.X - m.X, a.Y - m.Y) - Math.hypot(b.X - m.X, b.Y - m.Y)).slice(0, hlFire()).forEach(o => { FX.push({ k: 'lance', el: 2, X0: m.X + m.kx, Y0: m.Y - m.h * .4, X1: o.X + o.kx, Y1: o.Y - o.h * .4, l: .26, m: .26 }); later(.24, () => { if (o.hp <= 0) return; o.nfb = 1; o.h *= 1.16; o.z *= 1.16; o.dm = (o.dm || 1) * 1.25; snd('boom', .25, 1.3); }); }); }
}
/* 빼앗는 순간: 그 땅의 규칙이 풀린다 */
function nmSteal(m, au) {
  if (!nmT_() || G.dun || G.trial) return; nmGet(m, au); const X = m.X + m.kx, Y = m.Y - m.h * .5; m.nr = 0; let n = hlSteal(m);
  if (nmHas(1)) { const L = alive().filter(o => o.ih > 0); L.forEach((o, i) => later(.25 + i * .05, () => { if (o.hp > 0) { nmCrack(o); dmg(o, o.max * (o.boss ? .02 : .1), 1, 0, 1); } })); if (L.length) { n = 1; later(.3, () => { say('와장창!', .8, '#bfeaff', 1.1); G.shake = Math.max(G.shake, 22); }); } }
  if (m.nfb) { n = 1; later(.3, () => { boomAt(X, Y, 300, '#ff8a3a', .36); cel('fire', X, m.Y + 20, 420, { l: .55 }); G.shake = Math.max(G.shake, 28); snd('boom', .6, .9); alive().filter(o => o !== m).forEach(o => dmg(o, o.max * (o.boss ? .03 : .16), 1, 0, 1)); say('펑!', .6, '#ffb45a', 1.1); }); }
  const SD = alive().filter(o => o.sd); if (SD.length && hlShade(SD)) n = 1; else if (SD.length) { n = 1; SD.forEach((o, i) => { o.gone = 1; o.hp = 0; o.dead = 9; o.tk = 1; suck(o.X + o.kx, o.Y - o.h * .5, 5, o.h); later(.5 + i * .16, () => { const T = foeT ? alive().filter(q => !q.sd)[0] : null; if (!T || G.st !== 'fight') return; FX.push({ k: 'soul', id: o.id, X: P.X - 60 - i * 70, Y: P.Y + (i ? 60 : -50), h: 170, d: 0, l: .8, m: .8, dr: 1 }); later(.36, () => { if (T.hp > 0) dmg(T, T.max * (T.boss ? .03 : .22), 1, 0, 1); }); }); }); later(.45, () => say('그림자까지 내 편!', .9, '#c8b0ff', .9)); }
  if (G.nl) { const L = alive().filter(o => o !== m && !o.gold); let px = X, py = Y; L.forEach((o, i) => later(.25 + i * .06, () => { if (o.hp <= 0) return; const ox = o.X + o.kx, oy = o.Y - o.h * .5; for (let r = 0; r < 2; r++) FX.push({ k: 'arc', X0: px, Y0: py, X1: ox, Y1: oy, l: .34, m: .34, s: rnd(1, 99) }); px = ox; py = oy; cel('bolt', ox, o.Y + 12, 200, { l: .4 }); NLK = 1; try { dmg(o, o.max * (o.boss ? .02 : .12), 1, 0, 1); } finally { NLK = 0; } })); if (L.length) { n = 1; later(.3, () => { snd('bolt', .5, .9); say('모두 감전!', .8, '#ffe14a', 1); G.shake = Math.max(G.shake, 22); }); } }
  if (n) S.nmF = (S.nmF || 0) + 1;
}
/* ── 악몽 모습 모으기: 그 땅에서 빼앗을수록 조각이 모이고, 다 모으면 그 친구가 악몽 모습으로 바뀐다(세기는 같다) ── */
const NMP = 16, nmS = () => S.nm || (S.nm = {}), nmOwn = id => S.nm && (S.nm[id] || 0) >= NMP, nmCnt = () => MN.filter(nmOwn).length, nmU = id => nmOwn(id) && !(S.nmO && S.nmO[id]);
const frAu = id => { const v = lgAu(); return v !== undefined ? v : nmU(id) ? 5 : undefined; };
function nmGet(m, au) { if (m.sd) return; const id = midOf(m), s = nmS(), a = s[id] || 0; if (a >= NMP || !MS[id]) return; s[id] = Math.min(NMP, a + (au ? 1 : 2)); if (s[id] >= NMP) { S.dia += 50; S.dxN = 1; const v = { id, t: 0, nm: 1 }; if (!hold('nm', v, '악몽 ' + MNAME[id] + '! 다이아 50개')) G.nm = v; tmSet(); snd('open', .6); buzz(100); save(); } else G.nmP = { id, n: s[id], t0: G.t }; }
/* 화면: 조각이 모이는 것, 처음 들어선 땅의 이름과 규칙 */
function nmHud(T) {
  const q = G.nmP; if (q && !UI.p && !UI.s && HN()) { const e = G.t - q.t0; if (e > 1.6) G.nmP = null; else { const a = Math.min(1, e * 8, (1.6 - e) * 4), X = W - 214, Y = H * .19; x.globalAlpha = a; if (!SAY) sl('pill', X - 118, Y - 34, 236, 68); x.drawImage(nmIc(q.id), X - 112, Y - 38, 76, 76); tb((hl_() ? '모습 ' : '악몽 ') + q.n + '/' + NMP, X + 36, Y + 1, 30, '#ffb0c0', 'center', 150); x.globalAlpha = 1; } }
  const g = G.nmI; if (!g || UI.p || UI.s || G.ban || G.bossIn || G.cut) return; g.t += 1 / 60; const L = 3.8, p = g.t, a = Math.min(1, (L - p) * 4); if (p > L) { G.nmI = null; return; }
  /* 땅 이름표: 붓으로 쓱 그은 먹 자국 위에 왼쪽부터. 번진 빛과 가운데 줄은 쓰지 않는다 */
const Y = H * .275, u = ease(cl(p * 4)), R = hl_() ? [HLR[RI(S.st)]] : nmRs(S.st).map(r => NMR[r]); x.globalAlpha = a; x.save(); x.beginPath(); x.rect(100, 0, W - 200, H); x.clip(); x.translate((u - 1) * W, 0); sl('pill', 96, Y - 116, W - 192, 232); tb(nmNm(S.st), 150, Y - 56, 58, '#ff8ea0', 'left', 560); tb(R.map(r => r[0]).join(', '), 150, Y + 6, 37, '#fff', 'left', 560); tl(R[0][p < 1.8 ? 1 : 2], 150, Y + 56, 32, p < 1.8 ? '#dbe2ff' : YE, 'left', 560); x.restore(); x.globalAlpha = 1;
}
let NMC_ = {}; const nmIc = id => NMC_[id] || (NMC_[id] = mk(144, 144, g => { g.drawImage(icon(id), 0, 0, 144, 144); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .45; g.fillStyle = '#7a1a6a'; g.fillRect(0, 0, 144, 144); }));
function nmStart() { if (S.best > 43) nmLoad(); if (S.best > 94) hlLoad(); const t = nmT_(); if (!t) return; const k = t * 5 + RI(S.st) + (t > 1 && HLO ? 100 : 0), s = S.nmV || (S.nmV = {}); if (!s[k]) { s[k] = 1; G.nmI = { t: 0 }; snd('mon', .6, .45); save(); } }
/* 몬스터 위에 덧그리는 것: 얼음 껍질, 붙은 불, 유령의 빛 */
function nmDraw(m) {
  if (m.hp <= 0 || !nmT_()) return; hlDraw(m); const X = m.X + m.kx + (m.ox || 0), Y = m.Y;
  if (m.ih > 0) { const u = m.ih / m.im, w = m.h * 1.35, h = m.h * 1.3; x.globalAlpha = .34 + .26 * u; x.fillStyle = '#bfeaff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785 + .39, r = i % 2 ? .5 : .56; x.lineTo(X + Math.cos(a) * w * r, Y - h * .42 + Math.sin(a) * h * r); } x.closePath(); x.fill(); x.globalAlpha = .9; x.lineWidth = 6; x.strokeStyle = '#eaf8ff'; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#5fb4ff'; x.beginPath(); x.moveTo(X - w * .3, Y - h * .6); x.lineTo(X - w * .12, Y - h * .78); if (u < .66) { x.moveTo(X, Y - h * .8); x.lineTo(X + w * .1, Y - h * .5); x.lineTo(X - w * .06, Y - h * .3); } if (u < .33) { x.moveTo(X + w * .3, Y - h * .7); x.lineTo(X + w * .12, Y - h * .4); x.lineTo(X + w * .26, Y - h * .12); } x.stroke(); x.globalAlpha = 1; }
  if (m.nfb) { const p = (G.t * 1.3 + m.X * .01) % 1; nmFire(X, Y + 10, m.h * 1.5, .75 * Math.min(1, p * 6, (1 - p) * 5), p < .5 ? 2 : 4); }
}
function nmFire(X, Y, w, a, e) { const im = IM.fx_fire, [cw, ch] = J.fx_fire, h = w * ch / cw; x.globalAlpha = a; x.drawImage(im, e % 3 * cw + 1, (e / 3 | 0) * ch + 1, cw - 2, ch - 2, X - w / 2, Y - h * FB_.fire, w, h); x.globalAlpha = 1; }
/* 되살아나는 순간: 무덤에서 새는 붉은 빛 */
function fxNmg(f, p, q) { const r = f.w * (.5 + .7 * p); x.globalAlpha = Math.min(1, p * 4, q * 5); for (const [k, c] of [[1, NAVY], [.86, '#8a1f4a'], [.6, '#e0415f']]) { x.fillStyle = c; x.beginPath(); x.ellipse(f.X, f.Y, r * k, r * .34 * k, 0, 0, 7); x.fill(); } x.globalAlpha = 1; }

/* 친구 창 왼쪽: 악몽 모습 조각. 다 모으면 눌러서 입히고 벗긴다 */
function nmTag(id, X, Y) { const v = (S.nm || {})[id] || 0, ok = v >= NMP, on = nmU(id); at(X, Y, prS('nmt', .92), () => { gd('round', -62, -62, 124, 124); x.globalAlpha = ok ? 1 : .55; x.drawImage(nmIc(id), -52, -52, 104, 104); x.globalAlpha = 1; tb('악몽 모습', 0, 84, 28, '#ff8ea0', 'center', 170); tl(ok ? on ? '입었어요' : '벗었어요' : v + ' / ' + NMP, 0, 118, 28, '#fff', 'center', 170); }); hit('nmt', X - 80, Y - 70, 160, 210, () => { snd('tap', .3); if (!ok) return toast('악몽의 땅에서 빼앗으면 조각이 모여요'); S.nmO = S.nmO || {}; if (S.nmO[id]) delete S.nmO[id]; else S.nmO[id] = 1; save(); }); }
