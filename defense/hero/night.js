'use strict';
/* ── 46판: 도둑의 밤 (12-27 새벽) ──
   잰 것(kit/long.py, 씨앗 둘, 30일): 닷새에 99~104판, 새 그림과 새 기술은 이레가 마지막, 악몽 모습은 12~18일에 다 모임. 150판에서 스물세 번 막히고 141판 뒤 싸움의 62%는 앞 판에서 모으는 싸움. 막힌 날에 크는 맛이 없었다.
   챗GPT와 정한 것: 누구나 같은 힘으로 시작한다(돈으로 세질 수 없다), 얻은 것은 쓰러져도 안 빼앗는다, 고르는 동안 시간이 멈춘다, 맡겨도 보상은 같다, 날마다 「고르는 것」이 달라진다.
   우리만의 것: 카드 셋을 띄우지 않는다. 빛나는 적 셋이 저마다 다른 물건을 머리 위에 이고 나오고, 누구를 빼앗을지 그 적을 눌러 고른다. 빼앗긴 적은 내 편이 되고 남은 둘은 성나서 덤빈다.
   돌아가는 법: 밤 동안만 쓰는 빈 저장(S)으로 바꿔 치고 진짜 저장은 NSV 에 둔다. save() 는 NSV 만 적는다. 나가는 길은 모두 ntOff() 를 거친다(unD, start). */
var NT = null, NSV = null, NTG = 0; const NTO = 12, NTW = 12; let NTL = 240;   /* 밤의 길이(싸운 초). 넘으면 날이 밝는다: 튼튼하기만 하면 끝까지 못 간다 */
const NTR = [['군단의 밤', '같은 친구를 또 빼앗으면 두 단계씩 자라요'], ['외톨이의 밤', '친구가 안 따라와요. 대신 물건이 1.7배예요'], ['한 자루의 밤', '칼은 한 자루만 들어요. 더 좋은 칼로 갈아 껴요'], ['원소의 밤', '같은 색 셋을 빼앗을 때마다 그 색이 터져요'], ['저주의 밤', '물건이 두 배로 좋지만 나쁜 것도 하나 붙어요'], ['쌍둥이의 밤', '하나를 빼앗으면 짝까지 따라와요'], ['복수의 밤', '남은 적이 크게 성나요. 쓰러뜨리면 그 물건도 반을 얻어요'], ['사냥꾼의 밤', '두목이 무서워하는 색이 있어요. 그 색 친구를 모아요']];
const NTP = ['초저녁', '한밤', '새벽'], NTS = () => NSV || S; let ntDay = () => Math.floor((Date.now() + 9 * 36e5) / 864e5);
/* 하루하루 정해진다: 누구에게나 같은 밤 */
const ntOf = d => { const l = (d * 3 + (d / 8 | 0)) % 5; return { d, r: d % 8, l, b: RG[(d * 2 + 1) % 5].boss }; }, ntT = () => { const s = NTS(), d = ntDay(); if (!s.nt) s.nt = { d: 0, g: 0, w: 0, st: {}, n: 0 }; if (s.nt.d !== d) { s.nt.d = d; s.nt.g = 0; s.nt.w = 0; } return s.nt; }, ntLeft = () => S.best > NTO && !(ntT().g & 8);
const ntE = b => (MEL[b] + 2) % 3;   /* 두목이 무서워하는 색: 얼음은 불, 번개는 얼음, 불은 번개 */
/* 물건: 이름, 그림, 한 번에 오르는 만큼, 화면 글 */
const NTI = { atk: ['칼', 'atk', .32], hp: ['갑옷', 'gear', .24], crit: ['매의 눈', 'crit', .1], sk: ['기술 책', 'r9', .22], cd: ['모래시계', 'r0', .1], heal: ['물약', 'p_heal', .5] }, NTIC = { atk: '#ffd9a0', hp: '#bfe3ff', crit: '#ffe14a', sk: '#d9b8ff', cd: '#bdf0ff', heal: '#ffb0d0' };
const NTM = { gobl: 'atk', skel: 'atk', knight: 'hp', garg: 'hp', slime: 'heal', bow: 'crit', wolf: 'crit', bat: 'cd', storm: 'sk', shroom: 'sk', dino: 'atk', scorp: 'sk' };
let NTH = { h: 22, g: 1.215, a: .68, ag: 1.16, cap: 4200, boss: 9000, rage: 1.35, as: 34, am: 95, ab: 200, w: .06, wb: .3, th: 1500 }, NTRH = [.7, .9, .6, .72, 1.6, 1.9, 1.1, 1.05], NTRA = [1.15, .8, 1.1, 1.15, .6, .85, 1.15, .8];   /* 적 체력의 처음 값, 파도마다 곱, 공격의 처음 값, 파도마다 곱, 대장, 두목, 성난 적 */
const ntRnd = () => { NT.z = NT.z + 0x6D2B79F5 | 0; let q = Math.imul(NT.z ^ NT.z >>> 15, 1 | NT.z); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }, ntPick = a => a[ntRnd() * a.length | 0];
/* 들어가기와 나오기 */
function ntBox(R, l) { const s = S0(); for (const k of ['ab', 'snd', 'spd', 'spP', 'look', 'cape', 'cps', 'lks', 'bgmO', 'name', 'nm_', 'gd', 'nmO']) if (R[k] !== undefined) s[k] = R[k]; Object.assign(s, { tut: 9, av: 1, bk1: 1, auto: 1, best: 150, st: 51 + l * 10 + 4, skh: SKO.slice(), skp: {}, bk: 0, sks: [0, -1, -1, -1, -1, -1], tm: [], tmA: 0, bl: -1, swS: 9, dex: {}, gold: 0, dia: 0, last: Date.now(), gf: R.gf }); return s; }
function ntGo(md) { if (S.best <= NTO) return snd('no', .3), toast(SN_(NTO) + ' 을 깨면 열려요'); UI.s = ''; UI.p = ''; unD(); const o = ntOf(ntDay()), t = ntT(); save(); nmLoad(); NSV = S; S = ntBox(NSV, o.l); NT = { ...o, md, z: o.d * 7919 + 13, g: { atk: 0, hp: 0, crit: 0, sk: 0, cd: 0, bd: 0 }, el: [0, 0, 0], L: [], w: 0, t0: 0, got: [], n: 0, g0: t.g, hx: 1 }; NTG = 1; start(S.st); NTG = 0; G.dun = { k: 'night', lv: 1, p: 5, t: NTR[o.r][0] }; G.nw = NTW; G.wave = 0; G.srv = 0; POW = []; calc(); P.hp = P.show = C.hp; G.msg = null; G.swu = G.got = G.nc = G.nm = null; HQ = []; say(NTR[o.r][0], 1.4, '#c8d0ff'); snd('mon', .5, .5); t.n++; save(); }
function ntOff() { if (!NSV) return; S = NSV; NSV = null; G.back = undefined; G.dun = null; if (NT) NT.off = 1; POW = []; TN = []; LT = []; MO = []; skSync(); calc(); }
/* calc() 가 끝에 부른다: 힘은 오직 이 밤에 빼앗은 것에서만 나온다 */
function ntC() { if (!NSV || !NT) return; const g = NT.g, h0 = C.hp; Object.assign(C, { a: 1 + g.atk, hp: Math.round(1000 * (1 + g.hp) * NT.hx), crit: .1 + g.crit, cd: 1.8, sk: 1 + g.sk, ct: 1, cdr: Math.min(.5, g.cd), bd: 1 + g.bd, gm: 1, fr: 1, set: NT.el.map(n => 1 + (NT.r === 3 ? .16 * n : 0)) }); C.km = C.sk; C.pw = Math.round(C.a * 420 * (1 + C.crit * .8) + C.hp * .32 + C.a * C.sk * 160); }
/* ── 파도 ── 열두 번: 넷마다 대장, 끝에 두목 */
function ntWave() {
  G.wave++; const w = NT.w = G.wave, H_ = NTH.h * NTRH[NT.r] * Math.pow(NTH.g, w - 1), A_ = NTH.a * NTRA[NT.r] * Math.pow(NTH.ag, w - 1), put = (m, v, a = 1) => { m.hp = m.max = m.show = Math.max(1, Math.round(v)); m.dm = A_ * a; return m; }; NT.ch = null; G.sg = 1e9; if (w === 5 || w === 9) { ntGive(w === 5 ? 1 : 2); }
  if (w === 1 || w === 5 || w === 9) G.ban = { t: 1.5, n: NTP[(w - 1) / 4] };
  if (w % 4 === 0) { const big = w === NTW, id = big ? NT.b : ntPick(['knight', 'dino', 'garg', 'wolf', 'scorp', 'skel']), m = mob(id, 640, GY + 30, { boss: 1, cap: big ? 0 : 1, ox: 380 }); put(m, (big ? NTH.boss : NTH.cap) * H_, 1); MO = [m]; G.sg = 1.4; snd('big', .5, .9); G.shake = 14; if (big) { G.bossIn = { id, t: 0, n: MNAME[id] }; G.dk = 1.5; bgm('boss'); } else G.ban = { t: 1.3, n: '대장 ' + MNAME[id] }; G.st = 'come'; return; }
  const ids = Object.keys(NTM), pool = NT.pl || (NT.pl = NT.r === 0 ? (() => { const a = ids.slice(), o = []; while (o.length < 5) o.push(a.splice(ntRnd() * a.length | 0, 1)[0]); return o; })() : ids), L = [], ks = [];
  if (NT.r === 5) { const a = ntPick(pool); let b = ntPick(pool); while (b === a) b = ntPick(pool); L.push(a, a, b, b); }
  else while (L.length < 3) { const id = w === 1 && !L.length ? 'gobl' : ntPick(pool); if (!L.includes(id)) L.push(id); }
  if (w === 1 && NT.r !== 5) L.push(L.shift());
  const PS = L.length > 3 ? [[495, -190], [830, -120], [495, 130], [830, 200]] : [[525, -190], [800, -20], [525, 205]];
  MO = L.map((id, i) => { let k = NTM[id]; if (NT.r === 2 && ntRnd() < .45) k = 'atk'; while (ks.includes(k) && NT.r !== 2 && L.length < 4) k = ntPick(Object.keys(NTI)); if (w === 1 && id === 'gobl') k = 'atk'; ks.push(k); const m = put(mob(id, PS[i][0], GY + PS[i][1], { ox: 380 + i * 45 }), HPB[id] * H_); m.gf = ntGift(k, w); return m; });
  const n = w < 3 ? 1 : w < 7 ? 2 : 3; for (let i = 0; i < n; i++) { const id = ntPick(['bat', 'slime', 'gobl', 'skel']), m = put(mob(id, [860, 850, 865][i], GY + [100, -110, 235][i], { ox: 470 + i * 60 }), HPB[id] * H_ * .55, .7); m.h *= .82; m.z *= .82; MO.push(m); }
  G.st = 'come';
}
const NTB = [['hp', '체력 -'], ['atk', '공격 -'], ['cd', '기술 느려짐 ']];
function ntGift(k, w) { let r = [1, 1.3, 1.7][Math.min(2, ntRnd() * 2.6 | 0)]; if (NT.r === 1) r *= 1.7; if (NT.r === 4) r *= 2; const o = { k, v: NTI[k][2] * r }; if (NT.r === 2 && k === 'atk') o.v = +(.35 + w * .2 * (.6 + ntRnd() * .9)).toFixed(2); if (NT.r === 4) { let b = ntPick([0, 1, 2]); while (NTB[b][0] === k) b = ntPick([0, 1, 2]); o.b = b; o.bv = [.12, .1, .07][b]; } return o; }
const ntTx = g => NTI[g.k][0] + (g.k === 'heal' ? ' ' : ' +') + Math.round(Math.min(g.k === 'heal' ? 1 : 9, g.v) * 100) + '%';
function ntTake(g, z = 1) { const s = NT.g, h0 = C.hp; if (g.k === 'heal') { heal(Math.min(1, g.v * z)); s.hp += .06 * z; } else if (g.k === 'atk' && NT.r === 2) s.atk = Math.max(s.atk, g.v * z); else s[g.k] += g.v * z; if (g.b !== undefined && z === 1) { const k = NTB[g.b][0]; if (k === 'hp') NT.hx *= 1 - g.bv; else s[k] -= g.bv; } calc(); if (C.hp > h0) P.hp = Math.min(C.hp, P.hp + C.hp - h0); P.hp = Math.min(P.hp, C.hp); NT.got.push({ k: g.k, t: G.t }); }
/* 기술 책: 그 몬스터의 기술을 빈 칸에. 이미 있으면 세 단계 */
function ntBook(id) { const q = MSK[id].find(v => !S.sks.includes(v)); if (q !== undefined && S.sks.includes(-1)) { S.sks[S.sks.indexOf(-1)] = q; toast('기술 「' + SKD[q][0] + '」' + (jong(SKD[q][0]) ? '을' : '를') + ' 훔쳤어요!'); } else { const v = S.sks.filter(v => v >= 0).sort((a, b) => skL(a) - skL(b))[0]; S.skl[v] = skL(v) + 3; toast('「' + SKD[v][0] + '」' + (jong(SKD[v][0]) ? '이' : '가') + ' 세졌어요!'); } skSync(); }
/* 고르는 동안: 시간이 멈춘다. update() 가 부른다 */
const ntCh = () => NSV && NT && NT.ch;
function ntHold(dt) {
  if (!NSV || !NT || G.st !== 'fight') return 0; if (G.time > NTL) { ntEnd(0); return 1; } if (NTL - G.time < 30 && !NT.dw) { NT.dw = 1; say('곧 날이 밝아요!', 1.6, '#ffd9a0', .9); snd('warn', .4); } if (!NT.ch) { if (!MO.some(m => m.gf && m.hp > 0) || NT.done === G.wave || G.ban && G.ban.t > .35) { if (G.ban && MO.some(m => m.gf) && NT.done !== G.wave) { G.t += dt; G.ban.t -= dt; fxT(dt); return 1; } return 0; } NT.ch = { t: 0, L: MO.filter(m => m.gf && m.hp > 0) }; if (!NT.ch.L.length) { NT.ch = null; NT.done = G.wave; return 0; } snd('warn', .4, .9); }
  const c = NT.ch; c.t += dt; G.t += dt; MO.forEach(m => m.t += dt); POW.forEach(p => { p.t += dt; p.in += dt; }); fxT(dt); anim('idle'); P.f = (P.f + dt * 17) % 20; if (c.t > (NT.md >= 0 ? 2.2 : 20)) ntSteal(ntAI(), 1); return 1;
}
/* 맡기면: 세게, 튼튼하게, 친구 많이 */
function ntAI() { const md = Math.max(0, NT.md), g = NT.g, lo = P.hp / C.hp < .45, W_ = [{ atk: 3, sk: 2.4, crit: 2.2, cd: 1.4, hp: 1.6, heal: lo ? 4 : .2 }, { atk: 2.7, sk: 2.2, crit: 1.8, cd: 1.2, hp: 2.9, heal: lo ? 5 : .4 }, { atk: 2.2, sk: 2, crit: 1.6, cd: 1.2, hp: 1.8, heal: lo ? 4 : .3 }][md]; return NT.ch.L.map(m => { let v = W_[m.gf.k] * m.gf.v / NTI[m.gf.k][2]; const p = POW.find(p => p.id === m.id); if (NT.r !== 1) v += p ? md === 2 ? 2.4 : NT.r === 0 ? 2.6 : .9 : POW.length < 3 ? 1.4 : 0; if (NT.r === 2 && m.gf.k === 'atk' && m.gf.v <= g.atk) v = 0; if (NT.r === 3) v += NT.el[MEL[m.id]] * .8; if (NT.r === 7 && MEL[m.id] === ntE(NT.b)) v += 2.2; return [v, m]; }).sort((a, b) => b[0] - a[0])[0][1]; }
function ntSteal(m, au) {
  const c = NT.ch; if (!c || !m) return; NT.ch = null; NT.done = G.wave; NT.n++; const gf = m.gf, e = MEL[m.id], tw = NT.r === 5 ? c.L.find(o => o !== m && o.id === m.id) : null; c.L.forEach(o => { o.g1 = o.gf; o.gf = null; });
  NT.L.push(m.id); NT.el[e]++; m.sig = { t: 0, L: 1.3, au: au ? 1 : 0 }; counter(0, m, 0); ntTake(gf); if (gf.k === 'sk') ntBook(m.id); NT.fl = { X: m.X + m.kx, Y: m.Y - m.h - 40, k: gf.k, s: ntTx(gf), t: 0 };
  if (tw) { NT.L.push(tw.id); NT.el[e]++; later(.35, () => { if (tw.hp > 0 && G.st === 'fight') { const g2 = tw.g1; tw.tk = 1; turnGo(tw, tw.id, 0, 1); ntTake(g2); if (g2.k === 'sk') ntBook(tw.id); } }); }
  if (NT.r === 7 && e === ntE(NT.b)) { NT.g.bd += .28; calc(); later(.9, () => say('두목이 무서워해요!', 1, FC[e], .8)); }
  if (NT.r === 3 && NT.el[e] % 3 === 0) later(1.5, () => { if (G.st !== 'fight') return; say(ENM[e] + ' 폭발!', 1, FC[e]); G.shake = 34; alive().forEach(o => { cel(FN[e], o.X + o.kx, o.Y + 14, 300, { l: .6 }); dmg(o, o.max * (o.boss ? .08 : .6), 1, 0, 1); }); });
  const R = c.L.filter(o => o !== m && o !== tw && o.hp > 0), rg = NT.r === 6 ? NTH.rage * 1.5 : NTH.rage; R.forEach(o => { o.dm *= rg; o.rg = 1; o.h *= NT.r === 6 ? 1.22 : 1.1; o.z *= NT.r === 6 ? 1.22 : 1.1; o.wait = rnd(.2, .7); if (NT.r === 6) o.hp = o.max = o.show = Math.round(o.max * 1.25); });
  if (R.length) later(1.1, () => { if (G.st === 'fight' && alive().some(o => o.rg)) { snd('mon', .4, .8); alive().filter(o => o.rg).forEach(o => FX.push({ k: 'ring', X: o.X + o.kx, Y: o.Y - o.h * .5, r: o.h, c: '#ff5a4a', l: .35, m: .35 })); } });
  if (NT.n === 1) ntGive(0);
}
/* 갑옷은 되받아친다: 튼튼하게 고른 밤도 날이 밝기 전에 끝낼 수 있게(챗GPT) */
function ntBack(m) { const g = NT && NT.g.hp; if (!(g > 0) || m.hp <= 0 || G.t - (m.bkT || -9) < .25) return; m.bkT = G.t; later(.05, () => { if (m.hp > 0 && G.st === 'fight') { dmg(m, NTH.th * g * (1 + .5 * NT.g.atk), 0, 1); FX.push({ k: 'ring', X: m.X + m.kx, Y: m.Y - m.h * .5, r: 90, c: '#bfe3ff', l: .22, m: .22 }); } }); }
/* 쓰러뜨린 적(dmg 가 부른다): 복수의 밤에는 남긴 물건의 반 */
function ntDie(m) { if (!NSV || !m.rg || NT.r !== 6 || !m.g1) return; const g = m.g1; m.g1 = null; ntTake(g, .5); if (g.k === 'sk' && ntRnd() < .5) ntBook(m.id); FX.push({ k: 'txt', t: NTI[g.k][0] + ' 반', X: m.X + m.kx, Y: m.Y - m.h, c: NTIC[g.k], l: .9, m: .9 }); }
/* ── 보상 ── 첫 빼앗기 1, 초저녁 1, 한밤 1과 악몽 조각, 새벽 1과 악몽 조각. 하루 한 번씩. 얻은 그 자리에서 진짜 저장에 적는다 */
function ntGive(i) { const t = ntT(); if (t.g & 1 << i) return; t.g |= 1 << i; const R = NSV; if (!R) return; const L = [...new Set(NT.L)], id = L.filter(k => (R.dex[k] || 0) < 120).sort((a, b) => ntNeed(R, a) - ntNeed(R, b))[0] || L[0]; if (!id) return; R.dex[id] = (R.dex[id] || 0) + 1; R.dxN = 1; const o = [id, 0]; if (i > 1 && R.best > 50) { const n = L.find(k => MS[k] && ((R.nm || {})[k] || 0) < NMP); if (n) { R.nm = R.nm || {}; R.nm[n] = Math.min(NMP, (R.nm[n] || 0) + 1); o[1] = n; } } NT.got2 = NT.got2 || []; NT.got2.push(o); save(); }
const ntNeed = (R, id) => { const v = R.dex[id] || 0, n = RK.find(q => q > v); return n ? n - v : 999; };
function ntEnd(ok) {
  if (!NSV || !NT) return; G.end = 1; const t = ntT(); let al = 0; if (ok) { ntGive(3); t.st[NT.r] = (t.st[NT.r] || 0) + 1; if (!t.al && NTR.every((_, i) => t.st[i])) { t.al = al = 1; NSV.dia += 200; } } const w = ok ? NTW : Math.max(0, NT.w - 1), nw = w > (t.w || 0); t.w = Math.max(t.w || 0, w); t.bw = Math.max(t.bw || 0, w); save(); const r = { ok, w, nw, L: NT.L.slice(), G: (NT.got2 || []).slice(), r: NT.r, b: NT.b, C: { a: C.a, hp: C.hp }, sec: Math.round(G.time), al, dn: G.time > NTL }; plog('nt', [NT.r, w, r.sec, NT.md]); ntOff(); save(); UI.w = r; G.st = 'win'; snd(ok ? 'win' : 'no', .5); open('ntr');
}
/* ── 싸움 화면 ── */
function ntHud(T) {
  if (!NSV || !NT) return; const L = Object.keys(NTI).filter(k => k !== 'heal' && Math.abs(NT.g[k]) > .001); L.forEach((k, i) => { const X = 30 + i * 164, Y = T + 172 + (MO.some(m => m.boss && m.hp > 0) ? 110 : 0), q = NT.got.length && NT.got[NT.got.length - 1], z = q && q.k === k ? 1 + .35 * Math.max(0, 1 - (G.t - q.t) * 2.5) : 1; ic(NTI[k][1], X + 26, Y, 50 * z); tx((NT.g[k] > 0 ? '+' : '') + Math.round(NT.g[k] * 100) + '%', X + 55, Y + 2, 29, NT.g[k] > 0 ? '#fff' : '#ff9a8a', NAVY, 'left'); });
  { const u = cl(G.time / NTL), X = 34 + (W - 68) * u, lf = Math.max(0, Math.ceil(NTL - G.time)); ic('r8', cl(X, 60, W - 60), T + 118, 58); if (lf < 60) tx(lf + '초', cl(X, 60, W - 60), T + 160, 28, lf < 30 ? '#ffb45a' : '#fff'); }
  const f = NT.fl; if (f && (f.t += 1 / 60) < 1.1) { const u = ease(cl(f.t / .7)), X = sX(f.X) * (1 - u) + 200 * u, Y = (BY + f.Y * BS) * (1 - u) + (T + 172) * u; x.globalAlpha = Math.min(1, (1.1 - f.t) * 4); ic(NTI[f.k][1], X, Y - Math.sin(u * Math.PI) * 120, 110 - 50 * u); x.globalAlpha = 1; }
  const c = NT.ch; if (!c || UI.p || UI.s) return; const best = NT.md >= 0 ? ntAI() : null, hx = c.L.length > 3;
  x.fillStyle = 'rgba(10,14,60,.34)'; x.fillRect(0, 0, W, H);
  /* 이름표 자리: 머리 위. 서로 닿으면 왼쪽 것은 왼쪽으로, 오른쪽 것은 오른쪽으로 비킨다 */
  const lw = 226, LP = c.L.map(m => [cl(sX(m.X + m.kx), lw / 2 + 100, W - lw / 2 - 14), BY + m.Y * BS - m.h * BS - 34 - (m.gf.b === undefined ? 92 : 122) / 2]); for (let n = 0; n < 6; n++) LP.forEach((a, i) => LP.forEach((b, j) => { if (j <= i) return; const ox = lw + 6 - Math.abs(a[0] - b[0]), oy = 128 - Math.abs(a[1] - b[1]); if (ox <= 0 || oy <= 0) return; const [l, r_] = a[0] <= b[0] ? [a, b] : [b, a], q = r_[0]; r_[0] = Math.min(W - lw / 2 - 14, r_[0] + ox); l[0] = Math.max(lw / 2 + 60, l[0] - (ox - (r_[0] - q))); }));
  c.L.forEach((m, i) => { if (m.bx === undefined) return; const X = sX(m.X + m.kx), Y = BY + m.Y * BS, h = m.h * BS, z = pp_(c.t, .06 + i * .07) * (PR === 'nt' + i ? .94 : 1); x.save(); x.translate(W / 2, 0); x.restore(); ntMob(m, X, Y); if (z <= 0) return; const g = m.gf, w = lw, lh = g.b === undefined ? 92 : 122, [lx, ly] = LP[i];
    at(lx, ly, z, () => { sl('pill', -w / 2, -lh / 2, w, lh); ic(NTI[g.k][1], -w / 2 + 44, g.b === undefined ? 0 : -14, 78); const y = g.b === undefined ? -2 : -20; tb(NTI[g.k][0], 34, y - 17, 31, NTIC[g.k], 'center', 134); tb((g.k === 'heal' ? '체력 ' : '+') + Math.round(Math.min(g.k === 'heal' ? 1 : 9, g.v) * 100) + '%', 34, y + 19, 34, '#fff', 'center', 134); if (g.b !== undefined) tl(NTB[g.b][1] + Math.round(g.bv * 100) + '%', 8, 40, 27, '#ff9a8a', 'center', 200); });
    if (best === m) { const p = cl(c.t / 2.2); x.lineWidth = 12; x.strokeStyle = NAVY; x.beginPath(); x.ellipse(X, Y, h * .5, h * .18, 0, 0, 7); x.stroke(); x.lineWidth = 7; x.strokeStyle = YE; x.beginPath(); x.ellipse(X, Y, h * .5, h * .18, 0, -1.57, -1.57 + 6.283 * p); x.stroke(); }
    HIT.push([Math.min(X - h * .5, lx - w / 2), ly - lh / 2, Math.max(h, w), Y - ly + lh / 2 + 16, () => { if (NT.ch) { snd('tap', .4); ntSteal(m, 0); } }, 'nt' + i]); });
  { const Y = Math.min(H * .2, T + (H < 1700 ? 252 : 400)), a = cl(c.t * 5); x.globalAlpha = a; sl('plate', -30, Y - 50, 560, 100); tb(NT.r === 5 ? '어느 짝을 빼앗을까요?' : '누구를 빼앗을까요?', 44, Y - 1, 46, '#fff8e6', 'left', 460); x.globalAlpha = 1; }
}
const pp_ = (t, d) => { const q = cl((t - d) / .2); return q <= 0 ? 0 : q < 1 ? 1.12 * ease(q) : 1; };
/* 어두워진 화면 위에 고를 적만 밝게 한 번 더 */
function ntMob(m, X, Y) { x.save(); x.translate(X, Y); x.scale(BS, BS); const e = MEL[m.id], r = m.h * .5; x.beginPath(); x.ellipse(0, 0, r, r * .34, 0, 0, 7); x.lineWidth = 14; x.strokeStyle = NAVY; x.stroke(); x.lineWidth = 7; x.strokeStyle = FC[e]; x.stroke(); ghost(m.id, 0, -(m.fly || 0), m.h, -1, G.t + m.X, 1, 1, 0); x.restore(); }
/* ── 들어가는 창과 끝난 창 ── */
let NTMD = -1; const NTA = [['세게', 0], ['튼튼하게', 1], ['친구 많이', 2]];
function ntOpen() { if (S.best <= NTO) return snd('no', .3), toast(SN_(NTO) + ' 을 깨면 열려요'); nmLoad(); foeArt && 0; snd('tap', .4); open('nt'); }
function ntBg(l, X, Y, w, h) { const im = IM['n' + RG[l].bg] || IM[RG[l].bg]; x.save(); RR(X, Y, w, h, 18); x.clip(); if (im) { const k = Math.max(w / im.width, h / im.height); x.drawImage(im, X + (w - im.width * k) / 2, Y + (h - im.height * k) * .2, im.width * k, im.height * k); } else { x.fillStyle = '#1c2360'; x.fillRect(X, Y, w, h); } x.restore(); x.lineWidth = 9; x.strokeStyle = NAVY; RR(X, Y, w, h, 14); x.stroke(); }
/* 모험 쪽 맨 위: 오늘의 밤 */
function ntCard(Y) {
  const op = S.best > NTO, o = ntOf(ntDay()), t = op ? ntT() : { g: 0 }, X = 22, w = W - 44, h = 156, z = PR === 'ntc' ? .97 : pp(.02); if (op) nmLoad();
  at(W / 2, Y + h / 2, z, () => { x.translate(-W / 2, -Y - h / 2); ntBg(o.l, X, Y, w, h); x.save(); RR(X + 5, Y + 5, w - 10, h - 10, 12); x.clip(); ghost(o.b, W - 150, Y + h + 26, 190, -1, UI.t, op ? 1 : .5, 1, 0); x.restore(); ic('r8', X + 66, Y + 62, 92); tb('도둑의 밤', X + 124, Y + 41, 45, '#fff', 'left', 340); tl(op ? '오늘은 ' + NTR[o.r][0] : SN_(NTO) + ' 깨면 열려요', X + 124, Y + 87, 31, op ? YE : '#aebde6', 'left', 400); if (op) for (let i = 0; i < 4; i++) star(X + 142 + i * 44, Y + 126, 15, t.g >> i & 1 ? '#3a4f8a' : YE); if (op) tl(t.g & 8 ? '내일 새 밤이 와요' : '받을 것이 남았어요', X + 312, Y + 127, 25, '#dbe8ff', 'left', 230); });
  if (op && !(t.g & 8)) dot(X + w - 10, Y + 8, '모험'); hit('ntc', X, Y, w, h, ntOpen);
}
function ntSheets() {
  if (UI.s === 'nt') { const o = ntOf(ntDay()), t = ntT(), md = S.ntM === undefined ? -1 : S.ntM; sheet('도둑의 밤', 1290, (X, Y, w) => {
    ntBg(o.l, X + 34, Y - 34, w - 68, 330); x.save(); RR(X + 38, Y - 30, w - 76, 322, 14); x.clip(); ghost(o.b, W / 2 + 186, Y + 268, 236, -1, UI.t, 1, 1, 0); x.restore(); bigK(X + 170, Y + 286, 235); sl('pill', W / 2 - 60, Y - 14, 380, 62); tl('끝에서 기다려요: ' + MNAME[o.b], W / 2 + 130, Y + 16, 27, '#ffb0c0', 'center', 340);
    tb(NTR[o.r][0], X + 48, Y + 344, 50, YE, 'left', 400); tl(NTR[o.r][1], X + 48, Y + 396, 31, '#dbe8ff', 'left', w - 96); if (o.r === 7) tl('오늘의 두목은 ' + ENM[ntE(o.b)] + ' 색을 무서워해요', X + 48, Y + 434, 29, FC[ntE(o.b)], 'left', w - 96); else tl('누구나 맨손으로 시작해 빼앗은 것만으로 커요', X + 48, Y + 434, 29, '#a9bdf0', 'left', w - 96);
    const Q = [['첫 빼앗기', 0], ['초저녁', 0], ['한밤', 1], ['새벽', 1]]; Q.forEach(([n, f], i) => { const cx = X + 34 + (w - 68) * (i + .5) / 4, y = Y + 540, on = t.g >> i & 1; sl(on ? 'blue' : 'slot', cx - 76, y - 62, 152, 124); if (on) ic('p_ok', cx, y, 74); else { if (f && S.best > 50) { ic('r8', cx - 32, y, 58); star(cx + 32, y, 24, YE); } else star(cx, y, 32, YE); } tl(n, cx, y + 88, 28, on ? GRN : '#fff', 'center', 160); });
    tl('별은 그 밤에 훔친 친구에게, 달은 악몽 모습 조각이에요', W / 2, Y + 668, 27, '#a9bdf0', 'center', w - 60);
    tb('고르기', X + 48, Y + 730, 34, '#fff', 'left'); [['내가', -1], ...NTA].forEach(([n, v], i) => bt('ntm' + i, md === v ? 'yel' : 'tab', X + 34 + i * 164, Y + 758, 156, 82, n, () => { S.ntM = v; snd('tap', .3); save(); }, { z: 30 })); tl(t.bw ? '가장 멀리 간 밤 ' + t.bw + ' / 12' : '맡겨도 받는 것은 같아요', X + w - 48, Y + 730, 28, SKY, 'right', 400);
    /* 밤 도장 여덟: 끝까지 간 밤마다 하나. 여덟을 모으면 다이아 200 */
    { const y = Y + 898, n = NTR.filter((_, i) => t.st[i]).length; tl(t.al ? '여덟 밤을 모두 털었어요' : '밤 도장 ' + n + ' / 8', X + 48, y, 29, t.al ? YE : '#fff', 'left', 300); if (!t.al) { tl('여덟을 모으면', X + w - 148, y, 27, '#a9bdf0', 'right', 260); dia(X + w - 124, y - 1, 20); tl('200', X + w - 98, y, 29, '#fff', 'left'); } NTR.forEach((_, i) => { const cx = X + 34 + (w - 68) * (i + .5) / 8, on = t.st[i]; x.globalAlpha = on ? 1 : .28; ic('r8', cx, y + 58, 62); x.globalAlpha = 1; if (i === o.r) { x.lineWidth = 6; x.strokeStyle = YE; x.beginPath(); x.arc(cx, y + 58, 39, 0, 7); x.stroke(); } }); }
  }, [['나가기', 'blue', () => { UI.s = ''; snd('tap', .3); }], ['털러 가기', 'red', () => { snd('tap', .4); ntGo(md); }, 1]]); return 1; }
  if (UI.s === 'ntr') { const q = UI.w; sheet(q.ok ? '모두 털었다!' : q.dn ? '날이 밝았어요' : '들켜서 달아났어요', 1010, (X, Y, w) => { const n = q.L.length; tb(NTR[q.r][0] + '   ' + q.w + ' / 12', W / 2, Y + 14, 42, q.ok ? YE : '#fff', 'center', w - 80); if (q.al) tb('여덟 밤을 모두 털었어요! 다이아 200개', W / 2, Y + 58, 32, GRN, 'center', w - 60); else if (q.nw && !q.ok) tl('오늘 가장 멀리 왔어요', W / 2, Y + 58, 29, GRN, 'center'); tl('훔친 친구 ' + n + '마리', X + 48, Y + 104, 30, SKY, 'left'); tl(Math.floor(q.sec / 60) + '분 ' + q.sec % 60 + '초', X + w - 48, Y + 104, 30, '#a9bdf0', 'right');
      const c = Math.min(6, Math.max(4, n)); q.L.slice(0, 12).forEach((id, i) => { const z = pp(.1 + i * .05), cw = (w - 80) / 6, cx = X + 40 + cw * (i % 6 + .5), cy = Y + 196 + (i / 6 | 0) * 122; at(cx, cy, z, () => { gd('round', -50, -50, 100, 100); x.drawImage(icon(id), -44, -44, 88, 88); }); });
      const y = Y + 478; if (q.G.length) { tl('이번에 받은 것', X + 48, y - 34, 30, SKY, 'left'); q.G.forEach(([id, nm], i) => { const cx = X + 34 + (w - 68) * (i + .5) / 4; at(cx, y + 66, pp(.5 + i * .12), () => { sl('slot', -78, -74, 156, 148); x.drawImage(icon(id), -58, -58, 76, 76); star(40, -22, 22, YE); tb('+1', 42, 22, 28); if (nm) { x.drawImage(nmIc(nm), -62, 10, 54, 54); tb('달 +1', 14, 50, 24, '#ffb0c0'); } }); }); } else tl(q.ok ? '오늘 받을 것은 다 받았어요. 내일은 ' + NTR[(q.r + 1) % 8][0] : '첫 빼앗기부터 별을 받아요', W / 2, y + 30, 31, '#dbe8ff', 'center', w - 60);
    }, [['성으로', 'blue', () => { snd('tap', .3); UI.w = null; home(); }], ['한 번 더', 'red', () => { snd('tap', .4); UI.w = null; ntGo(S.ntM === undefined ? -1 : S.ntM); }, 1]]); return 1; }
}
