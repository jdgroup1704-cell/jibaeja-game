'use strict';
/* 힘을 빼앗는 기사: 적의 큰 공격을 기술로 맞받아쳐, 그 힘을 칼에 붙여 싸운다 */
const $ = q => document.querySelector(q), cv = $('#c'), x = cv.getContext('2d'), W = 864, GY = 1215, NAVY = '#0b1246'; let CW, CH, K, H, BS, BY;
function size() { if (typeof TY !== 'undefined' && TY && CW) return; const h = innerHeight, w = Math.min(innerWidth, h * .62), d = Math.min(3, devicePixelRatio || 1, 1080 / w); cv.style.width = w + 'px'; cv.style.height = h + 'px'; CW = cv.width = Math.round(w * d); CH = cv.height = Math.round(h * d); K = CW / W; H = CH / K; BS = Math.max(1, H / 1821); BY = Math.max(H - 1821 * BS, Math.min(0, Math.min(H * .66, H - 585) - GY * BS)); }
addEventListener('resize', size); size();
const IM = {}; let M, MB, ready = false, loaded = 0; const rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = p => { p = cl(p); return p * p * (3 - 2 * p); }, pick = a => a[Math.random() * a.length | 0];
const fmt = n => n >= 1e16 ? (n / 1e16).toFixed(1) + '경' : n >= 1e12 ? (n / 1e12).toFixed(1) + '조' : n >= 1e8 ? (n / 1e8).toFixed(1) + '억' : n >= 1e5 ? (n / 1e4).toFixed(1) + '만' : Math.round(n).toLocaleString();
const load = (k, u) => new Promise((r, j) => { const i = new Image(); i.onload = () => { IM[k] = i; loaded++; r(); }; i.onerror = j; i.src = u; });
const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
let WH = {}, GOLDS = null; const MN = ['slime', 'gobl', 'skel', 'bow', 'bat', 'dino', 'knight', 'golem', 'reap', 'spider'], XN = ['x_coin', 'fx_ice', 'fx_bolt', 'fx_fire', 'fx_bits', 'a_ice', 'a_bolt', 'a_fire', 'a_run', 'cut', 'boss', 'big'];

/* ── 빼앗는 힘 ── e: 잘 맞는 기술(0 얼음 · 1 번개 · 2 불) */
const PW = {
  slime: { n: '말랑 회복', d: '벨 때마다 체력이 차요', e: 0, c: '#4fc3ff' }, bat: { n: '날쌘 날개', d: '베는 속도가 빨라져요', e: 1, c: '#b58cff' },
  gobl: { n: '도둑 손', d: '치명타가 자주 터져요', e: 1, c: '#8fe04a' }, bow: { n: '따라 화살', d: '벨 때 화살이 날아가요', e: 1, c: '#ffd23c' },
  skel: { n: '덤 베기', d: '가끔 한 번 더 베요', e: 0, c: '#e8f0ff' }, dino: { n: '불 꼬리', d: '둘레 적까지 불태워요', e: 2, c: '#ff8a3c' },
  knight: { n: '단단한 방패', d: '덜 아파요', e: 0, c: '#7fa8e8' }, golem: { n: '땅 울림', d: '네 번째마다 땅이 터져요', e: 2, c: '#ff6a3c' },
  reap: { n: '끝내는 낫', d: '약해진 적을 바로 끝내요', e: 2, c: '#c070ff' }, spider: { n: '끈끈 거미줄', d: '벤 적이 굳고 더 아파해요', e: 0, c: '#d08cff' } };
const MNAME = { slime: '슬라임', bat: '박쥐', gobl: '고블린', bow: '해골 궁수', skel: '해골 병사', dino: '불 공룡', knight: '검은 기사', golem: '용암 거인', reap: '저승사자', spider: '대왕 거미' };
const EL = [{ n: '얼음', c: '#58c8ff', v: '쌓기' }, { n: '번개', c: '#ffd93b', v: '깨우기' }, { n: '불', c: '#ff6a3c', v: '터뜨리기' }];
const RG = [{ n: '옛 성터', bg: 'bg', boss: 'spider', pool: [['slime', 'slime', 'bat', 'gobl'], ['gobl', 'bat', 'bow', 'slime'], ['bow', 'gobl', 'skel', 'bat']], cap: ['gobl', 'bow', 'bat', 'skel'] }, { n: '얼음 숲', bg: 'bg2', boss: 'reap', pool: [['bat', 'skel', 'slime', 'bow'], ['skel', 'knight', 'bat', 'bow'], ['knight', 'skel', 'bow', 'bat']], cap: ['skel', 'knight', 'bow', 'bat'] }, { n: '불의 땅', bg: 'bg3', boss: 'golem', pool: [['dino', 'gobl', 'bat', 'dino'], ['dino', 'knight', 'skel', 'gobl'], ['knight', 'dino', 'bow', 'skel']], cap: ['dino', 'knight', 'skel', 'gobl'] }, { n: '별빛 동굴', bg: 'bg4', boss: 'spider', pool: [['bat', 'slime', 'bat', 'skel'], ['skel', 'bow', 'bat', 'knight'], ['knight', 'bat', 'dino', 'bow']], cap: ['bow', 'skel', 'knight', 'dino'] }, { n: '하늘성', bg: 'bg5', boss: 'reap', pool: [['bow', 'bat', 'knight', 'gobl'], ['knight', 'bow', 'dino', 'bat'], ['knight', 'dino', 'skel', 'bow']], cap: ['knight', 'dino', 'bow', 'skel'] }];
const RN = st => Math.floor((st - 1) / 10), RI = st => RN(st) % RG.length, SN_ = st => (RN(st) + 1) + '-' + ((st - 1) % 10 + 1);

/* ── 저장과 키우기 ── */
const KEY = 'hero2d_1'; const S0 = () => ({ st: 1, best: 1, gold: 0, up: { atk: 0, hp: 0, crit: 0, sk: 0 }, dex: {}, eq: [null, null, null, null], bag: [], auto: 0, snd: 1, last: Date.now(), tut: 0, look: 0, gift: '', seen: {}, plays: 0 });
let S; try { S = Object.assign(S0(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = S0(); }
const save = () => { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const RK = [5, 15, 40, 100, 250], rank = id => RK.filter(v => (S.dex[id] || 0) >= v).length, ranks = () => MN.reduce((s, i) => s + rank(i), 0);
const UP = { atk: { n: '공격', d: '모든 피해', c: 20, k: 1.13, v: n => '+' + upp('atk', n), i: 'swords' }, hp: { n: '체력', d: '버티는 힘', c: 16, k: 1.13, v: n => '+' + upp('hp', n), i: 'shield' }, sk: { n: '기술', d: '동료 기술 피해', c: 30, k: 1.13, v: n => '+' + upp('sk', n), i: 'star' }, crit: { n: '치명타', d: '두 배 가까이 아프게', c: 40, k: 1.22, v: n => (12 + n) + '%', i: 'skull', max: 48 } };
/* 25칸마다 두 배로 뛴다 */
const UPS = { atk: .1, hp: .1, sk: .12 }, upv = (k, n = S.up[k]) => (1 + UPS[k] * n) * Math.pow(2, Math.floor(n / 25)), upp = (k, n) => fmt((upv(k, n) - 1) * 100) + '%';
let IDG = 8; const idleG = m => Math.round(Math.min(480, m) * IDG * foe(S.best).g);
const cost = k => Math.round(UP[k].c * Math.pow(UP[k].k, S.up[k]));
const GSL = ['칼', '갑옷', '반지', '목걸이'], GST = ['공격', '체력', '치명타 피해', '기술'], GK = ['w', 'a', 'r', 'n'], GEL = ['ice', 'bolt', 'fire'], GR = [{ n: '흔함', c: '#9fb4d8', m: 1, p: 58 }, { n: '좋음', c: '#4fc3ff', m: 1.35, p: 28 }, { n: '귀함', c: '#c070ff', m: 1.8, p: 10.5 }, { n: '전설', c: '#ffd23c', m: 2.5, p: 3 }, { n: '신화', c: '#ff5a7a', m: 3.5, p: .5 }];
const gpct = k => S.eq[k] ? S.eq[k].p : 0, setN = e => S.eq.filter(g => g && g.e === e).length;
let C = {}; function calc() { const f = (1 + .03 * ranks()) * (1 + medPct() / 100); C = { a: upv('atk') * (1 + gpct(0) / 100) * f, hp: Math.round(1000 * upv('hp') * (1 + gpct(1) / 100)), crit: .12 + .01 * S.up.crit, cd: 1.7 + gpct(2) / 100 + jv(3, 0) / 100, sk: upv('sk') * (1 + gpct(3) / 100), set: [0, 1, 2].map(e => (setN(e) >= 4 ? 1.7 : setN(e) >= 2 ? 1.3 : 1) * (S.job === e + 1 ? 1 + JS1[jobT()] / 100 : 1)) }; C.pw = Math.round(C.a * 420 * (1 + C.crit * (C.cd - 1)) + C.hp * .32 + C.a * C.sk * 160 * (C.set[0] + C.set[1] + C.set[2]) / 3); return C; }
/* 적이 세지는 빠르기: [어느 판까지, 체력 곱, 공격 곱] */
let HPM = 4.4, ATM = .85, GRW = [[20, 1.21, 1.16], [60, 1.17, 1.12], [110, 1.13, 1.085], [9999, 1.105, 1.065]]; const gro = (st, i) => { let v = 1, a = 1; for (const q of GRW) { const n = Math.min(st, q[0]) - a; if (n > 0) { v *= Math.pow(q[i], n); a += n; } } return v; }, allies = () => Math.min(3, S.best), foe = st => ({ hp: HPM * gro(st, 1) * (st < 4 ? .62 + st * .12 : 1), at: ATM * gro(st, 2), g: Math.pow(1.125, st - 1) });

/* ── 소리 ── */
let AC, BUF = {}, BGM = {}, bgk = ''; const SND = { swing: 'swing', hit: 'hit', body: 'hl_body', big: 'b_boss_in', mon: 'm_mob', die: 'md_mob', tap: 'u_tab', win: 'win', lose: 'lose', ice: 'ice', bolt: 'bolt', coin: 'coin', boom: 'legend', steal: 'u_mythic', warn: 'u_ping', up: 'u_upok', no: 'u_deny', open: 'chest', join: 'u_unlock', eq: 'u_equip' };
function audio() { if (AC) { if (AC.state !== 'running') AC.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); for (const k in SND) fetch('../sfx/' + SND[k] + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => BUF[k] = b).catch(() => { }); bgm(bgk); }
function snd(k, v = .4, r = 1) { if (!AC || !BUF[k] || !S.snd) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[k]; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(AC.destination); s.start(); }
function bgm(k) { bgk = k; if (!AC) return; for (const n in BGM) if (n !== k || !S.snd) BGM[n].pause(); if (!k || !S.snd || document.hidden) return; const a = BGM[k] || (BGM[k] = Object.assign(new Audio('../sfx/bgm_' + k + '.mp3'), { loop: true, volume: .22 })); a.play().catch(() => { }); }
const buzz = n => { if (S.snd && navigator.vibrate) try { navigator.vibrate(n); } catch (e) { } };

/* ── 싸움 상태 ── */
const HIT_F = 15, SD = Array.from({ length: 31 }, (_, i) => i === 7 ? 0 : i < 7 ? .02 : i < 12 ? .03 : i === 12 ? .085 : i < 16 ? .021 : i < 17 ? .05 : i < 23 ? .03 : i < 26 ? .045 : .026), HX = 338, KS = .95;
const P = { hp: 1000, show: 1000, X: HX, Y: GY, an: 'idle', f: 0, t: 0, act: null, wait: .4, trail: [], hurt: 0, jy: 0, cb: 0, sh: 0 };
const AP = [[140, GY - 158], [84, GY + 14], [168, GY + 184]], AZ = [[176, 'ice'], [168, 'bolt'], [168, 'fire']]; let AY = [0, 1, 2].map(i => ({ t: rnd(0, 2), c: 0, s: 0, n: 1 + Math.random() * 2 }));
const SK = [{ n: '얼음 가시', cd: 3.2, t: 0, c: '#7fdcff' }, { n: '번개 비', cd: 5, t: 0, c: '#ffe14a' }, { n: '불기둥', cd: 8, t: 0, c: '#ff7a3c' }];
const G = { t: 0, st: 'load', wave: 0, cam: 0, run: 0, stop: 0, shake: 0, zoom: 0, zv: 0, pause: 0, msg: null, prog: 0, dim: 0, combo: 0, slow: 0, wait: 0, sg: 9, earn: 0, steal: 0, perf: 0, web: [0, 0, 0], tut: 0, time: 0, ban: null, cs: 0, tot: { v: 0, t: 9 }, dk: 0, kx: 0, cut: null, bossIn: null, ch: 0, ce: 0 };
let MO = [], FX = [], NUM = [], LT = [], POW = [];
const say = (t, d, c, s) => { G.msg = { t, d, m: d, c, s }; }, alive = () => MO.filter(m => m.hp > 0), later = (d, f) => LT.push({ d, f }), pow = id => { const p = POW.find(p => p.id === id); return p ? p.lv * (1 + .1 * rank(id)) : 0; };
const SPD = () => 1 + .18 * pow('bat') + jv(2, 0) / 100;
function start(st = S.st) { G.trial = 0; S.st = G.cur = st; calc(); Object.assign(P, { hp: C.hp, show: C.hp, X: HX - 420, Y: GY, act: null, wait: .3, cb: 0, sh: 0, hurt: 0, trail: [] }); SK.forEach(s => s.t = 0); MO = []; LT = []; FX = []; NUM = []; POW = []; Object.assign(G, { dk: 0, kx: 0, cut: null, bossIn: null, ch: 0, ce: 0, cs: 0, tot: { v: 0, t: 9 }, combo: 0, wave: 0, st: 'run', run: .9, prog: 0, earn: 0, steal: 0, perf: 0, web: [0, 0, 0], sg: 1, time: 0, pause: 0, stop: 0, slow: 0, best: 0 }); say(SN_(st) + ' ' + RG[RI(st)].n, 1.4); ui0(); bgm('battle'); }
const HG = { slime: 132, gobl: 158, skel: 168, bow: 172, bat: 118, dino: 184, knight: 176, golem: 372, reap: 340, spider: 270 }, HPB = { slime: 620, bat: 520, gobl: 760, bow: 700, skel: 1000, dino: 1150, knight: 1200 };
const SP = [[570, 12], [676, -138], [652, 158], [786, 24], [776, -226], [786, 196], [590, 262]];
function mob(id, X, Y, o = {}) { const st = S.st, F = foe(st), b = o.boss, cap = o.cap, hp = Math.round((b ? cap ? 7600 : 14500 : HPB[id]) * F.hp * 1), h = HG[id] * (cap ? 1.75 : 1); return { id, X, Y, h, z: h / MB[id][4], boss: b, cap, fly: id === 'bat' ? 46 : 0, far: id === 'bow' || id === 'dino', hp, max: hp, show: hp, ox: o.ox || 0, oy: 0, t: rnd(0, 3), wait: rnd(.5, 1.2) + (o.w || 0), act: 0, at: 0, kx: 0, vx: 0, fl: 0, sq: 0, dead: 0, stun: 0, sig: null, sn: 0, frz: 0 }; }
function wave() {
  if (G.trial) return trWave();
  G.wave++; const R = RG[RI(S.st)], n = (S.st - 1) % 10 + 1; G.sg = S.st === 1 && G.wave === 1 ? .5 : rnd(.8, 1.3);
  if (G.wave === 4) { const real = n % 5 === 0, id = real ? R.boss : R.cap[(n - 1) % R.cap.length]; MO = [mob(id, 640, GY + 30, { boss: 1, cap: !real, ox: 380 })]; G.sg = 1.6; if (real) { G.bossIn = { id, t: 0, n: MNAME[id] }; G.dk = 2.1; buzz(60); } else G.ban = { t: 1.5, n: '대장 ' + MNAME[id] }; snd('big', .5, .9); G.shake = 14; if (real) bgm('boss'); }
  else { const pl = R.pool[G.wave - 1], c = Math.min(7, 3 + G.wave + (n > 4 ? 1 : 0) - (S.st === 1 ? 1 : 0)); MO = Array.from({ length: c }, (_, i) => mob(S.st === 1 && G.wave === 1 ? 'slime' : i < pl.length ? pl[i] : pick(pl), SP[i][0], GY + SP[i][1], { ox: 380 + i * 55, w: i * .5 })); }
  if (G.wave === 2 && n % 5 === 3) { const m = mob('slime', 560, GY + 10, { ox: 420 }); m.gold = 8; m.h *= 1.35; m.z *= 1.35; m.hp = m.max = m.show = Math.round(m.hp * 1.7); MO.push(m); toast('황금 슬라임! 8초 안에 잡아요'); snd('coin', .5); }
  G.st = 'come';
}
const anim = n => { if (P.an !== n) { P.an = n; P.f = 0; P.t = 0; } };

/* ── 맞받아치기 ── */
const SIG = m => m.boss && m.id === 'reap' ? 1.35 : 1.75, PERF = .4, sigs = () => alive().filter(m => m.sig).sort((a, b) => a.sig.L - a.sig.t - b.sig.L + b.sig.t);
function signal() { const a = alive().filter(m => !m.gold && !m.sig && !m.act && m.ox < 5); if (!a.length) return; let m = a.find(m => m.boss) || pick(a.filter(m => !POW.some(p => p.id === m.id)).length ? a.filter(m => !POW.some(p => p.id === m.id)) : a); m.sig = { t: 0, L: SIG(m), au: S.auto && Math.random() < .5 ? rnd(.55, 1.05) : 0 }; m.act = 0; m.stun = 0; snd('warn', .5, .9); return m; }
function skill(i, au) {
  if (G.st !== 'fight' && G.st !== 'come' || G.pause) return; if (i >= allies()) { if (!au) { toast(SN_(i) + ' 을 깨면 ' + ['얼음 법사가', '번개 궁수가', '불 마법사가'][i] + ' 와요'); snd('no', .3); } return; }
  if (G.web[i] > 0) { if (!au) { G.web[i] -= .5; snd('body', .4); G.wsh = .2; } return; }
  const q = sigs()[0]; if (q) return counter(i, q); if (G.st !== 'fight') return;
  const s = SK[i]; if (s.t > 0) { if (!au) { G.pq = i; G.pqt = .35; } return; } s.t = s.cd; cast(i, 1); if (i < 2) say(s.n + '!', .5, s.c, .8);
}
function counter(i, m) {
  const left = m.sig.L - m.sig.t, pf = left <= PERF, id = m.id, tg = m; m.sig = null; m.act = 0; m.wait = 1.6; m.stun = 1.3; m.sn++; G.steal++; if (pf) G.perf++; S.dex[id] = (S.dex[id] || 0) + 1; dqi('c'); if (RK.includes(S.dex[id])) { calc(); later(1.4, () => toast(PW[id].n + ' 도감 ' + rank(id) + '단계! 모든 피해 +3%')); } if (S.tut < 2) S.tut++;
  const gx = Math.max(200, m.X + m.kx - (m.boss ? 215 : 150)); for (let k = 0; k < 6; k++) P.trail.push({ s: 'run', f: k * 2, X: P.X + (gx - P.X) * k / 6, Y: P.Y + (m.Y + 5 - P.Y) * k / 6, l: .16 + k * .025 }); P.X = gx; P.Y = m.Y + 5; P.act = { k: 'c', tg, ph: 'cut', hit: 1 }; P.an = 'slash'; P.f = 14; P.ft = 0; P.jy = 0;
  const X = m.X + m.kx, Y = m.Y - m.h * .5; G.stop = pf ? .22 : .15; G.kx = pf ? 44 : 30; G.dk = pf ? 1.5 : 1; if (pf && G.ch < 2) cutIn(i, '완벽!'); rayb(pf ? '#fff3a8' : '#cfe6ff', m.X + m.kx, m.Y - m.h * .5, pf ? 620 : 420, .5); bits(i, m.X + m.kx, m.Y - m.h * .5, pf ? 14 : 8, 1, .9); G.slow = pf ? .3 : .16; G.shake = pf ? 34 : 24; G.zoom = pf ? 1 : .7; G.tint = [pf ? '255,240,170' : '200,230,255', pf ? .38 : .26]; buzz(pf ? 45 : 22); snd('steal', .5, pf ? 1.15 : 1); snd('hit', .7, .7); snd('swing', .5, .8);
  FX.push({ k: 'moon', i: i === 0 ? 1 : i === 1 ? 3 : 2, X: P.X + 130, Y: P.Y - 100, w: pf ? 520 : 420, vx: 500, l: .26, m: .26, a: .2 }); IMF('x_star', X, Y, pf ? 620 : 420, { l: .3 }); FX.push({ k: 'ring', X, Y, r: pf ? 330 : 230, c: PW[id].c, l: .4, m: .4 }); for (let k = 0; k < 14; k++) FX.push({ k: 'bit', X, Y, vx: rnd(-600, 600), vy: rnd(-650, 100), r: rnd(6, 13), a: rnd(0, 6), c: k % 2 ? PW[id].c : '#fff', l: .5, m: .5 });
  if (!pf) say(pf ? '완벽!' : '맞받아치기!', .75, pf ? '#ffe14a' : '#fff', pf ? 1.15 : 1); dmg(m, 820 * (pf ? 2 : 1) * C.sk, 1); 
  G.ch++; G.ce = i; const full = G.ch >= 3; if (full) G.ch = 0;
  later(.36, () => { if (G.st === 'win' || G.st === 'lose') return; addPow(id, 1); });
  later(.46, () => full ? ult(i) : cast(i, i === 2 ? .5 : .8));
}
function addPow(id, n) { let p = POW.find(p => p.id === id); if (p) p.lv = Math.min(3, p.lv + n); else { if (POW.length >= 3) POW.shift(); POW.push({ id, lv: n, pop: 0 }); } shine(FC[G.ce], P.X + 20, P.Y - 90, 190, .35); snd('up', .35, 1 + G.ch * .15); if (!S.seen[id]) { S.seen[id] = 1; toast(PW[id].n + ': ' + PW[id].d); } }
/* 큰 기술: 얼음은 모두 얼리고, 번개는 이어 치고, 불은 가장 센 적을 태운다 */
let UL = 1.45; const UN = ['빙하 왕관!', '하늘 번개!', '불꽃 폭발!'];
function ult(i) {
  if (G.st === 'win' || G.st === 'lose') return; const z = C.sk * C.set[i] * UL; cutIn(i, UN[i]); G.slow = .42; cast(i, .6); snd('boom', .5, .8); buzz(50);
  later(.34, () => { const L = alive(); if (!L.length) return; const top = L.slice().sort((a, b) => b.hp - a.hp)[0], cx = i === 2 ? top.X + top.kx : L.reduce((s, m) => s + m.X + m.kx, 0) / L.length, cy = i === 2 ? top.Y + 20 : GY + 50; G.shake = 46; G.kx = 46; G.stop = .13; G.zoom = 1; G.dk = 2; G.tint = [['170,225,255', '255,255,255', '255,70,20'][i], [.5, .5, .34][i]]; rayb(FC[i], cx, cy - 150, 900, .9); FX.push({ k: 'ring', X: cx, Y: cy - 60, r: 640, c: FC[i], l: .6, m: .6 }); cel(FN[i], cx, cy, i === 1 ? 760 : 820, { l: 1.15, hk: [1.05, 1.7, 1.25][i] }); bits(i, cx, cy - 200, 34, 1.3, 1.5); later(.5, () => bits(i, cx, cy - 260, 22, 1.1, 1.1));
    if (i === 0) L.forEach(m => { dmg(m, 1900 * z, 1); if (!m.boss) { m.frz = m.stun = 2.2; m.sig = null; } });
    else if (i === 1) for (let n = 0; n < 5; n++) later(n * .09, () => { G.shake = 26; alive().forEach(m => { dmg(m, 460 * z, n === 4); if (n % 2 === 0) cel('bolt', m.X + m.kx, m.Y + 16, 230, { l: .36, hk: 1.5 }); }); });
    else { dmg(top, 4600 * z, 1); L.forEach(m => m !== top && dmg(m, 1150 * z, 1)); } });
}
const heal = f => { const v = Math.min(C.hp - P.hp, C.hp * f); if (v > 0) { P.hp += v; if (v > C.hp * .03) FX.push({ k: 'txt', t: '+' + fmt(v), X: P.X - 30, Y: P.Y - 200, c: '#7dffa0', l: .6, m: .6 }); } };

/* ── 피해 ── v 는 기본 값, 여기서 공격 배수를 곱한다 */
function dmg(m, v, big, sm) {
  if (m.hp <= 0) return; const cr = Math.random() < C.crit + .08 * pow('gobl'); v = Math.round(v * C.a * rnd(.92, 1.08) * (cr ? C.cd : 1) * (1 + .1 * pow('spider')) * (m.boss && m.hp < m.max / 2 ? 1 + .08 * pow('reap') : 1)); const floor = m.sig ? 1 : 0; m.hp = Math.max(floor, m.hp - v); if (!m.boss && !floor && m.hp < m.max * .1 * pow('reap')) { m.hp = 0; } G.dealt = (G.dealt || 0) + v;
  m.fl = sm ? .05 : .09; m.sq = sm ? .4 : 1; G.combo++; G.best = Math.max(G.best || 0, G.combo); G.ct = 1.8; G.cp = 1; if (!m.sig) m.vx = Math.max(m.vx, m.boss ? big ? 110 : 40 : big ? 360 : sm ? 60 : 190); if (!m.sig && (!m.boss || big) && !sm && (big || (m.act && m.at < .3))) { m.act = 0; m.wait = Math.max(m.wait, .5); m.stun = Math.max(m.stun, .3); }
  const X = m.X + m.ox + m.kx, Y = m.Y - m.h * .5; if (G.cs > 0) { const T = G.tot; T.v += v; T.t = T.v > v ? Math.min(T.t, .06) : 0; } const on = G.cs > 0 ? null : NUM.find(n => n.m === m && n.t < .34 && n.age < 1.3); if (on) { on.v += v; on.t = Math.min(on.t, .03); on.big = on.big || big; on.c = on.c || cr && !sm; on.sm = on.sm && sm; on.X += (X - on.X) * .3; } else if (G.cs <= 0 && NUM.filter(n => !n.me).length < (big && (m.boss || cr) ? 10 : sm ? 4 : 7)) { let ny = Y - m.h * .28; for (let i = 0; i < 4; i++) { const o = NUM.find(n => !n.me && n.t < .3 && Math.abs(n.X - X) < 120 && Math.abs(n.Y - ny) < 50); if (!o) break; ny = o.Y - 52; } NUM.push({ X: X + rnd(-12, 12), Y: Math.max(ny, 720), v, m, age: 0, c: cr && !sm, big, sm, t: 0, vx: rnd(5, 25) }); }
  FX.push({ k: 'hit', X: X - m.h * .1, Y, r: (G.cs > 0 ? 62 : big ? 104 : sm ? 40 : 70) * (m.boss ? 1.2 : 1), a: rnd(-.5, .5), l: .15, m: .15 }); for (let i = 0; i < (big ? 7 : sm ? 2 : 5); i++) FX.push({ k: 'bit', X, Y, vx: rnd(50, 380), vy: rnd(-380, 80), r: rnd(4, 9), a: rnd(0, 6), c: i % 2 ? '#ffd23c' : '#fff', l: .42, m: .42 }); snd('hit', big ? .55 : sm ? .14 : .4, rnd(.92, 1.1));
  if (m.hp <= 0) { m.sig = null; m.vx = m.boss ? 160 : 460; m.vy = m.boss ? -420 : -560; m.act = 0; const cn = m.boss ? 14 : m.gold ? 16 : 3; if (m.gold) { G.stop = .1; rayb(YE, m.X + m.kx, m.Y - 60, 520, .6); shine(YE, m.X + m.kx, m.Y - 60, 260, .5); snd('win', .3, 1.5); } for (let i = 0; i < cn; i++) FX.push({ k: 'coin', X: m.X + m.kx, Y: m.Y - 40, vx: rnd(-160, 200), vy: rnd(-520, -260), l: .95 + i * .03, m: .95 + i * .03, gy: m.Y }); if (m.boss) { G.slow = 1; G.stop = .2; G.dk = 2; G.kx = 50; G.tint = ['255,255,255', .7]; rayb('#fff3a8', m.X + m.kx, m.Y - m.h * .5, 1000, 1); shine(YE, m.X + m.kx, m.Y - m.h * .5, 420, .7); bits(G.ce, m.X + m.kx, m.Y - m.h * .5, 22, 1.2, 1.3); later(.18, () => { G.shake = 40; boomAt(m.X + m.kx, m.Y - m.h * .4, 260); }); G.zoom = 1; IMF('x_star', m.X, m.Y - 130, 760, { l: .4 }); FX.push({ k: 'ring', X: m.X, Y: m.Y - 120, r: 420, c: '#ffe14a', l: .5, m: .5 }); buzz(60); } snd('die', .4, m.boss ? .75 : 1.1); }
}
const puff = (X, Y, n, w, s = 1) => { for (let i = 0; i < n; i++) { const d = n > 1 ? i / (n - 1) * 2 - 1 : 0; FX.push({ k: 'puff', X: X + d * w * .4, Y, vx: d * w * 1.5, vy: rnd(-70, -10), r: rnd(38, 66) * s, l: rnd(.3, .5), m: .5 }); } };
const IMF = (im, X, Y, w, o = {}) => { if (im === 'x_star') { boomAt(X, Y, w * .36, YE, o.l || .3); rayb('#ffe9a0', X, Y, w * .8, (o.l || .3) * 1.4); } else if (im === 'x_fire') cel('fire', X, Y, w, { l: o.l > .4 ? .7 : .42, d: o.d || 0 }); else { FX.push({ k: 'ring', X, Y, r: w * .55, c: '#ffb05a', l: .4, m: .4 }); for (let i = 0; i < 9; i++) FX.push({ k: 'rock', X: X + rnd(-w * .4, w * .4), Y, vx: rnd(-150, 200), vy: rnd(-760, -300), r: rnd(8, 17), a: rnd(0, 6), l: .8, m: .8, fl: Y + rnd(5, 40) }); } };

/* ── 동료 기술 ── */
function cast(i, k) {
  const A = AY[i], L = alive(), X = Math.min(420, ...L.map(m => m.X + m.kx - 140)), Y = GY, z = k * C.sk * C.set[i], ult = k >= 1, cx = L.length ? L.reduce((s, m) => s + m.X + m.kx, 0) / L.length : 600; A.c = A.cm = .9; A.s = 0; if (G.cs <= 0) G.tot = { v: 0, t: 0 }; G.cs = 1.15; shine(FC[i], AP[i][0] + 40, AP[i][1] - 90, 150, .3); rayb(FC[i], AP[i][0], AP[i][1] - 80, 210, .34); if (i === 2 && ult) { cutIn(2, '불기둥!'); G.slow = .3; } G.dk = i === 2 ? 1.7 : 1.25;
  later(.17, () => {
    G.kx = 30;
    if (i === 0) {
      snd('ice', .55); G.shake = 22; G.stop = Math.max(G.stop, .07); G.zoom = Math.max(G.zoom, .5); G.tint = ['150,225,255', .3]; FX.push({ k: 'moon', i: 1, X: AP[0][0] + 100, Y: Y - 105, w: 360, vx: 1750, l: .34, m: .34, a: .1 });
      rayb('#bff0ff', cx, Y - 90, 560, .6, .1); [[-215, 40, 210], [-120, -84, 240], [40, -20, 500], [165, 88, 290], [205, -92, 260]].forEach(([dx, dy, w], q) => cel('ice', cx + dx, Y + dy + 20, w, { d: q === 2 ? .12 : q * .045, l: q === 2 ? .85 : .66 })); later(.24, () => { G.shake = 30; G.kx = 20; FX.push({ k: 'ring', X: cx, Y: Y - 30, r: 400, c: FC[0], l: .4, m: .4 }); bits(0, cx, Y - 120, 16, 1, 1); snd('ice', .4, 1.4); }); later(.68, () => { bits(0, cx, Y - 170, 18, 1.1, 1.15); G.tint = ['200,240,255', .18]; snd('ice', .35, 1.8); });
      alive().forEach(m => later(Math.max(0, (m.X + m.kx - X) / 1900), () => { dmg(m, 700 * z, 1); if (!m.boss && !m.sig) { m.frz = 1.1; m.stun = 1.1; } later(.09, () => dmg(m, 380 * z, 1)); }));
    } else if (i === 1) {
      for (let n = 0; n < 4; n++) later(n * .13, () => {
        const F = n === 3; snd('bolt', .42, 1 + n * .12); G.shake = 13 + n * 6; G.tint = ['190,200,255', F ? .42 : .2]; alive().forEach((m, j) => { const mx = m.X + m.kx, d = j * .018; if (F ? j < 5 : j % 3 === n) { cel('bolt', mx, m.Y + 18, m.boss ? 380 : F ? 250 : 220, { l: .4, d, hk: 1.5 }); bits(1, mx, m.Y - 40, 3, .8, .8); } later(d + .05, () => dmg(m, (F ? 560 : 230) * z, F)); });
        if (F) { cel('bolt', cx, Y + 60, 620, { l: .62, hk: 1.75 }); rayb('#fff3a8', cx, Y - 60, 620, .5); FX.push({ k: 'ring', X: cx, Y: Y - 10, r: 430, c: FC[1], l: .42, m: .42 }); bits(1, cx, Y - 60, 18, 1.15, 1.2); G.shake = 38; G.zoom = Math.max(G.zoom, .7); G.stop = .09; G.kx = 34; }
      });
    } else {
      snd('big', .7, 1.1); snd('boom', .35); G.shake = 34; G.stop = .1; G.zoom = 1; G.tint = ['255,70,20', .26]; rayb('#ffd08a', cx, Y - 120, 720, .8);
      [[-250, 36, 230], [-170, -92, 270], [0, 40, 660], [150, -96, 330], [215, 96, 350], [-60, 118, 250]].forEach(([dx, dy, w], q) => { cel('fire', cx + dx, Y + dy + 20, w, { l: q === 2 ? 1.05 : .8, d: q === 2 ? .1 : .02 + q * .06, hk: q === 2 ? 1.2 : 1.12 }); later(.04 + q * .06, () => { G.shake = Math.max(G.shake, 18); if (q % 2 === 0) snd('hit', .3, .7); }); });
      later(.26, () => { G.shake = 42; G.kx = 36; G.tint = ['255,90,30', .24]; FX.push({ k: 'ring', X: cx, Y: Y - 20, r: 520, c: FC[2], l: .5, m: .5 }); bits(2, cx, Y - 200, 26, 1.1, 1.3); }); later(.6, () => bits(2, cx, Y - 300, 20, .9, 1.1));
      alive().forEach((m, j) => { for (let q = 0; q < 4; q++) later(.03 + q * .12 + j * .012, () => dmg(m, (q === 3 ? 760 : 340) * z, q === 3)); });
    }
  });
}
/* 동료의 작은 공격: 기술을 안 쓸 때도 스스로 쏜다 */
let AD = 46; function poke(i) { const A = AY[i]; A.s = .46; A.n = rnd(1.9, 2.7); later(.15, () => { const a = alive(); if (!a.length || G.st !== 'fight') return; const m = pick(a), l = .2; FX.push({ k: 'shot', e: i, X0: AP[i][0] + 74, Y0: AP[i][1] - 92, m0: m, X1: m.X + m.kx, Y1: m.Y - m.h * .5, l, m: l }); later(l, () => dmg(m, AD * C.sk, 0, 1)); }); }
/* 기사 베기: 세 번째는 크게. 빼앗은 힘이 함께 나간다 */
function strike() {
  const X = P.X, Y = P.Y, big = ++P.cb % 3 === 0, T = alive().filter(m => m.X + m.kx < X + (big ? 330 : 240) && Math.abs(m.Y - Y) < (big ? 170 : 95)).slice(0, big ? 5 : 3), L = T.length ? T : alive().slice(0, 1), c = G.ch ? FC[G.ce] : 0; snd('swing', .4, rnd(1, 1.25)); if (big) snd('body', .4);
  L.forEach(m => { dmg(m, big ? 520 : 330, big); if (pow('spider') && !m.boss && !m.sig) m.stun = Math.max(m.stun, .25 * pow('spider')); });
  FX.push({ k: 'moon', i: G.ch ? [1, 3, 2][G.ce] : S.job && jobT() ? [0, 1, 3, 2][S.job] : S.own ? S.look : 0, X: X + 170, Y: Y - (big ? 128 : 106), w: big ? 480 : 315, vx: big ? 520 : 260, l: big ? .22 : .15, m: big ? .22 : .15, a: big ? -.35 : .25 }); if (c && big) FX.push({ k: 'ring', X: X + 160, Y: Y - 108, r: 200, c, l: .22, m: .22 }); G.shake = Math.max(G.shake, big ? 13 : 4); G.kx = Math.max(G.kx, big ? 16 : 5); G.stop = Math.max(G.stop, big ? .085 : .034); if (big) G.zoom = Math.max(G.zoom, .18); puff(X + 135, Y + 8, 1, 60, big ? .6 : .4);
  const a = alive(); if (pow('slime')) heal(.008 * pow('slime')); if (pow('bow')) for (let i = 0; i < Math.ceil(pow('bow')) && a.length; i++) { const m = pick(a); FX.push({ k: 'beam', arr: 1, id: 'bow', X0: X + 30, Y0: Y - 90 - i * 22, X1: m.X + m.kx, Y1: m.Y - m.h * .5, l: .17, m: .17, d: i * .04 }); later(.13 + i * .04, () => dmg(m, 110, 0, 1)); }
  if (pow('dino')) a.filter(m => Math.abs(m.X + m.kx - X - 140) < 320).forEach(m => { IMF('x_fire', m.X + m.kx, m.Y + 10, 130, { l: .22, base: 1 }); dmg(m, 62 * pow('dino'), 0, 1); }); if (pow('skel') && Math.random() < .2 * pow('skel')) later(.1, () => { FX.push({ k: 'moon', i: 0, X: X + 140, Y: Y - 90, w: 280, vx: 300, l: .16, m: .16, a: -.7 }); L.forEach(m => dmg(m, 280)); }); if (pow('golem') && P.cb % 4 === 0) { IMF('x_quake', X + 250, Y + 10, 520, { l: .5, sq: .42 }); G.shake = 20; a.forEach(m => dmg(m, 170 * pow('golem'), 1)); }
}
function hero(dt) {
  P.t += dt; P.hurt = Math.max(0, P.hurt - dt); P.show += (P.hp - P.show) * Math.min(1, dt * 6); P.trail = P.trail.filter(q => (q.l -= dt) > 0); const a = P.act;
  if (a) {
    if (a.ph === 'dash') { const L = alive(); if (!L.length) { P.act = null; return; } const T = a.tg.hp > 0 ? a.tg : L[0]; a.tg = T; const gx = Math.max(HX - 40, T.X + T.kx - (T.boss ? 215 : 152)), gy = T.Y + 5, D = Math.hypot(gx - P.X, gy - P.Y), v = 2000 * dt; anim('run'); P.f = (P.f + dt * 46) % 12; a.t += dt; if (P.trail.length < 9 && a.t - (a.lt || 0) > .016) { a.lt = a.t; P.trail.push({ s: 'run', f: P.f | 0, X: P.X, Y: P.Y, l: .16 }); } if (D <= v) { P.X = gx; P.Y = gy; a.ph = 'cut'; P.an = 'slash'; P.f = 2; P.ft = 0; a.hit = 0; if (a.t > .06) puff(P.X, P.Y + 7, 2, 46, .36); } else { P.X += (gx - P.X) / D * v; P.Y += (gy - P.Y) / D * v; } }
    else { P.ft += dt * (a.k === 'c' ? 1.1 : 2 * SPD()); let g = 0; while (P.ft >= SD[P.f] && g++ < 9) { P.ft -= SD[P.f]; P.f++; if (P.f === HIT_F && !a.hit) { a.hit = 1; strike(); } if (P.f >= 30) break; } if (P.f >= (a.k === 'c' ? 24 : 21)) { P.act = null; P.wait = .03; } }
  } else if (G.st === 'run' || (G.st === 'come' && MO[0] && MO[0].ox > 60)) { anim('run'); P.f = (P.f + dt * 34) % 12; P.X += (HX - P.X) * Math.min(1, dt * 4); P.Y += (GY - P.Y) * Math.min(1, dt * 4); if ((G.pt = (G.pt || 0) - dt) < 0) { G.pt = .25; FX.push({ k: 'puff', X: P.X - 20, Y: P.Y + 6, vx: -240, vy: -20, r: 15, l: .35, m: .5 }); } }
  else { const far = P.X - HX; if (G.st !== 'fight' && far > 8) P.X -= Math.min(far, 1100 * dt); if (G.st !== 'fight') P.Y += (GY - P.Y) * Math.min(1, dt * 6); anim('idle'); P.f = (P.f + dt * 17) % 20; if (G.st === 'fight' && (P.wait -= dt) <= 0) { const L = alive(); if (L.length) { P.act = { k: 'n', tg: L.sort((p, q) => p.X + p.kx - q.X - q.kx)[0], ph: 'dash', t: 0 }; P.an = ''; } P.wait = .04; } }
}
function hurt(v, m, big) { v = Math.round((G.trial ? C.hp * (big ? .07 : .018) : v * foe(S.st).at * (1 - jv(1, 0) / 100)) * rnd(.9, 1.1) / (1 + .15 * pow('knight'))); if (P.sh > 0) { const s = Math.min(P.sh, v); P.sh -= s; v -= s; } P.hp = Math.max(0, P.hp - v); P.hurt = .22; NUM.push({ X: P.X, Y: P.Y - 215, v, me: 1, big, t: 0, vx: -40 }); FX.push({ k: 'hit', X: P.X + 36, Y: P.Y - 70, r: big ? 110 : 55, a: 1, l: .14, m: .14 }); G.shake = Math.max(G.shake, big ? 26 : m.boss ? 12 : 5); if (big) { G.tint = ['255,60,60', .3]; buzz(30); } snd('hit', big ? .7 : .35, big ? .6 : .8); if (P.hp <= 0 && G.trial) { P.hp = 1; return trEnd(); } if (P.hp <= 0) { G.st = 'lose'; G.wait = 1; G.slow = .7; snd('lose', .5); } }
function mon(m, dt) {
  m.t += dt; m.fl = Math.max(0, m.fl - dt); m.sq *= Math.pow(.002, dt); m.show += (m.hp - m.show) * Math.min(1, dt * 7); m.stun = Math.max(0, m.stun - dt); m.frz = Math.max(0, m.frz - dt);
  if (m.hp <= 0) { m.dead += dt; m.kx += m.vx * dt; m.oy += (m.vy || 0) * dt; m.vy = (m.vy || 0) + 2100 * dt; if (m.oy > 0 && m.vy > 0) { puff(m.X + m.kx, m.Y, 4, 80 * (m.boss ? 1.8 : 1), m.boss ? .8 : .5); m.gone = 1; } return; }
  m.kx += m.vx * dt; m.vx *= Math.pow(.002, dt); if (!m.act && !m.stun) m.kx += (0 - m.kx) * Math.min(1, dt * 2.2); if (!(m.gold && m.gold < .06)) m.kx = Math.min(m.kx, 800 - m.X); if (G.st === 'come') { m.ox = Math.max(0, m.ox - dt * 820); return; } if (G.st !== 'fight') return;
  if (m.gold) { m.gold -= dt; if (Math.random() < dt * 5) shine(YE, m.X + rnd(-60, 60), m.Y - rnd(10, m.h), 46, .4); if (m.gold <= .05) { m.gold = .04; m.kx += dt * 900; if (m.X + m.kx > 1010) { m.gone = 1; m.hp = 0; m.dead = 9; } } return; }
  if (m.sig) { const s = m.sig, first = S.tut < 2 && !S.auto && m === sigs()[0]; s.t += dt * (first && s.t > s.L * .55 ? .22 : 1); if (s.au && s.t > s.au) { const i = Math.random() * allies() | 0; s.au = 0; counter(G.web[i] > 0 ? 0 : i, m); return; } if (s.t >= s.L) { m.sig = null; m.act = 1; m.at = m.boss ? .55 : .36; m.b = 0; m.sh = 0; m.bigA = 1; m.dx = m.far && !m.boss ? 0 : m.X + m.kx - P.X - (m.boss ? 226 : 122); } return; }
  if (m.act) { m.at += dt; const L = m.boss ? 1.25 : .85, p = m.at / L; if (m.far && p > .5 && !m.sh) { m.sh = 1; FX.push({ k: 'sht', id: m.id, X0: m.X + m.kx - 50, Y0: m.Y - m.h * .5, l: .16, m: .16 }); } if (p > .56 && !m.b) { m.b = 1; hurt(m.bigA ? m.boss ? m.cap ? 210 : 250 : 95 : m.boss ? 62 : 17, m, m.bigA); if (m.bigA && m.boss && !m.cap) { if (m.id === 'spider') { const i = Math.random() * allies() | 0; G.web[i] = 2.6; toast('거미줄! 여러 번 눌러 끊어요'); } else if (m.id === 'golem' && alive().length < 4) [0, 1].forEach(i => MO.push(mob('dino', 560 + i * 170, GY + (i ? 170 : -150), { ox: 260 }))); } m.bigA = 0; } if (p >= 1) { m.act = 0; m.wait = m.boss ? rnd(1, 1.6) : rnd(1.3, 2.3); } }
  else if (!m.stun && (m.wait -= dt) <= 0) { if (m.ox > 0) return; m.act = 1; m.at = 0; m.b = 0; m.sh = 0; m.bigA = 0; m.dx = m.far && !m.boss ? 0 : m.X + m.kx - P.X - (m.boss ? 226 : 122); snd('mon', .16, m.boss ? .7 : 1.1); }
}
function update(dt) {
  if (G.pause) return; if (G.stop > 0) { G.stop -= dt; fxT(dt * .3); return; } if (G.slow > 0) { G.slow -= dt; dt *= .35; } G.t += dt; if (G.msg && (G.msg.d -= dt) <= 0) G.msg = null; if (G.ban && (G.ban.t -= dt) <= 0) G.ban = null; SK.forEach(s => s.t = Math.max(0, s.t - dt)); G.web = G.web.map(v => Math.max(0, v - dt)); AY.forEach((a, i) => { a.t += dt; a.c = Math.max(0, a.c - dt); a.s = Math.max(0, a.s - dt); if (G.st === 'fight' && i < allies() && !a.c && (a.n -= dt) <= 0) poke(i); }); POW.forEach(p => p.pop = Math.max(0, p.pop - dt * 4));
  for (const l of LT) if ((l.d -= dt) <= 0) { l.x = 1; l.f(); } LT = LT.filter(l => !l.x); G.cs = Math.max(0, G.cs - dt); G.tot.t += dt; G.ct = Math.max(0, (G.ct || 0) - dt); if (!G.ct) G.combo = 0; G.cp = Math.max(0, (G.cp || 0) - dt * 6);
  if (G.st === 'home') { anim('idle'); P.f = (P.f + dt * 17) % 20; fxT(dt); return; } hero(dt); MO.forEach(m => mon(m, dt)); if (MO.some(m => m.ox > 0) && G.st === 'fight') MO.forEach(m => m.ox = Math.max(0, m.ox - dt * 820)); MO = MO.filter(m => !m.gone); if (G.st === 'fight') { G.time += dt; if (G.trial && G.time >= TRL) return trEnd(); }
  if (G.st === 'run') { G.cam += dt * 700; if ((G.run -= dt) <= 0) wave(); } else if (G.st === 'come') { G.cam += dt * 700 * cl(MO[0] ? (MO[0].ox - 20) / 90 : 0); if (MO.every(m => m.ox <= 0)) G.st = 'fight'; }
  else if (G.st === 'fight') { if (!alive().length) { G.st = 'clear'; G.wait = G.wave === 4 ? 1.5 : .12; if (G.wave === 4) { say('승리!', 1.6, '#ffe14a', 1.2); snd('win', .5); } } else if ((G.sg -= dt) <= 0) { const n = sigs().length, two = S.st > 3 && (G.wave > 1); if (n < (two ? 2 : 1)) { signal(); G.sg = two && !n && Math.random() < .5 && alive().length > 1 ? .7 : MO[0].boss && G.wave === 4 ? rnd(2.9, 3.7) : rnd(2.8, 3.8); } else G.sg = .3; } }
  else if (G.st === 'clear' && !P.act && (G.wait -= dt) <= 0) { if (G.wave === 4) win(); else { heal(.07); G.st = 'run'; G.run = .45; } } else if (G.st === 'lose' && (G.wait -= dt) <= 0 && !G.end) lose();
  if (G.pq !== undefined && (G.pqt -= dt) > 0 && SK[G.pq].t <= 0) { const i = G.pq; G.pq = undefined; skill(i); }
  const pr = G.wave ? (G.wave - 1 + (MO.length ? 1 - Math.min(1, MO.reduce((s, m) => s + m.hp, 0) / MO.reduce((s, m) => s + m.max, 0)) : 1)) / 4 : 0; G.prog += (Math.max(G.prog, pr) - G.prog) * Math.min(1, dt * 5);
  if (S.auto && G.st === 'fight' && !sigs().length) { const n = alive().length, b = MO.some(m => m.boss), al = allies(), i = al > 2 && SK[2].t <= 0 && (n > 1 || b) ? 2 : al > 1 && SK[1].t <= 0 ? 1 : SK[0].t <= 0 ? 0 : -1; G.aw = (G.aw || 0) - dt; if (i >= 0 && G.aw <= 0) { G.aw = .7; skill(i, 1); } } fxT(dt);
}
function fxT(dt) {
  for (const f of FX) { if (f.d > 0) { f.d -= dt; continue; } f.l -= dt; if (f.k === 'coin') { f.X += f.vx * dt; f.Y += f.vy * dt; f.vy += 1500 * dt; if (f.Y > f.gy && f.vy > 0) { f.Y = f.gy; f.vy *= -.4; f.vx *= .5; } if (f.l <= 0) { G.earn += 2 * foe(S.st).g; G.gp = 1; if (Math.random() < .4) snd('coin', .18, rnd(1, 1.3)); } continue; } if (f.vx !== undefined) { f.X += f.vx * dt; f.Y += (f.vy || 0) * dt; } if (f.k === 'bitp') { f.vy += f.g * dt; f.a += f.va * dt; f.vx *= Math.pow(.3, dt); } else if (f.k === 'bit' || f.k === 'rock') { f.vy += 1900 * dt; f.a += dt * 9; if (f.fl && f.Y > f.fl) { f.Y = f.fl; f.vy *= -.4; f.vx *= .6; } } else if (f.k === 'puff') f.vx *= Math.pow(.03, dt); }
  FX = FX.filter(f => f.l > 0); for (const n of NUM) { n.t += dt; n.age += dt; n.X += n.vx * dt; } NUM = NUM.filter(n => n.t < .6);
}
/* ── 끝난 뒤 ── */
function rollG(st) { let r = Math.random() * 100, g = 0; if (st % 5 === 0) r = Math.max(r, 40); for (const q of GR) { if (r < q.p) break; r -= q.p; g++; } g = Math.min(4, g); const s = Math.random() * 4 | 0; return { s, e: Math.random() * 3 | 0, g, p: Math.round((5 + 1.6 * st) * GR[g].m * rnd(.92, 1.08)), st }; }
const gsell = g => Math.round(12 * GR[g.g].m * foe(g.st).g);
function win() { const st = S.st, first = st === S.best, b = Math.round((first ? 34 : 16) * foe(st).g), it = rollG(st); G.earn = Math.round(G.earn + b); S.gold += G.earn; S.plays++; G.end = 1; dqi('w'); const a0 = allies(); if (first) S.best++; const o = S.eq[it.s], up = !o || it.p > o.p; let sold = 0; if (up) { S.eq[it.s] = it; if (o) S.bag.push(o); snd('eq', .4); } else S.bag.push(it); if (S.bag.length > 12) { const w = S.bag.sort((a, b) => b.p - a.p).pop(); sold = gsell(w); S.gold += sold; } const p0 = C.pw; calc(); S.st = Math.min(st + 1, S.best); save(); G.st = 'win'; showWin(st, first, it, o, up, allies() > a0 ? a0 : -1, C.pw - p0); }
function lose() { G.end = 1; G.earn = Math.round(G.earn); S.gold += G.earn; S.plays++; save(); showLose(); }
