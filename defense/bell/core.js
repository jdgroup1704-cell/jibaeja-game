// 새벽종 새 구상(12-22) — 종을 칠 때만 세상이 움직인다. 규칙만(그림 없음 · 로봇도 같은 파일을 씀)
(function (X) {
const COL = 4, ROW = 6, MAXS = 5, HEART = 3;
const N = { lv: 0.55, grow: 1.42, hp0: 6, chain: 1, bossHp: 8.5 };
const M = {
  archer: { n: '엘프 궁수', d: '두 발 · 표식이면 이어짐', c: '#7be08a' },
  snow:   { n: '눈꽃 꼬마', d: '앞 셋을 얼림', c: '#8fdcff' },
  golem:  { n: '번개 골렘', d: '얼어붙은 적 모두 감전', c: '#ffe36b' },
  goblin: { n: '고블린 기술자', d: '적 셋을 한 칸에 모음', c: '#b7e36b' },
  fire:   { n: '불 마법사', d: '모인 적일수록 큰 폭발', c: '#ff8a5b' },
  falcon: { n: '매사냥꾼', d: '앞 둘에 표식 · 피해 2배', c: '#ffc36b' },
  lancer: { n: '얼음 창기사', d: '얼음을 깨며 큰 한 방', c: '#a9c4ff' },
  monk:   { n: '수도승', d: '다음 용병이 두 번', c: '#ffb0e6' },
};
const K = {   // hp 배수 · 한 번에 가는 칸
  skel: { n: '해골', hp: 1, mv: 1 }, shield: { n: '방패병', hp: 1.1, mv: 1, sh: 1, t: '종마다 첫 한 대를 막음' }, bat: { n: '박쥐', hp: .55, mv: 2, t: '두 칸씩 옴' },
  orc: { n: '오크', hp: 2.6, mv: 1, t: '튼튼함' }, ghost: { n: '망령', hp: .9, mv: 1, gh: 1, t: '얼거나 표식이 있어야 아픔' }, spider: { n: '거미', hp: 1.2, mv: 1, sp: 1, t: '죽으면 새끼 둘' },
  rock: { n: '바위 거인', hp: 2, mv: 1, nf: 1, t: '얼지 않음' }, imp: { n: '불꽃 도깨비', hp: .8, mv: 1, bm: 1, t: '죽으면 옆도 터짐' }, boss: { n: '보스', hp: 1, mv: 1, boss: 1, slow: 1, t: '두 번에 한 칸 · 부하를 부름' },
};
const R = {   // 종의 힘
  first: { n: '첫 울림', d: '첫 용병이 두 번' }, big: { n: '큰 종', d: '울림이 2에서 시작' }, echo: { n: '메아리', d: '마지막 용병이 두 번' },
  frost: { n: '서리 종', d: '종 칠 때 맨 앞 하나 얼림' }, heart: { n: '따뜻한 등불', d: '종지기 목숨 +1' }, keen: { n: '맑은 소리', d: '이어질 때 울림 +1 더' }, push: { n: '무거운 종', d: '종 칠 때 모두 한 칸 뒤로(밤마다 한 번)' },
};
function rng(s) { let t = s >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function newRun(seed) { const S = { rnd: rng(seed || 1), night: 0, team: [{ id: 'golem', lv: 1 }], rel: {}, hp: HEART, max: HEART, mobs: [], q: [], ring: 0, uid: 1, st: 'pick', gold: 0, best: 0, uses: 0 }; startNight(S); return S; }
const hpOf = (S, k) => Math.max(1, Math.round(N.hp0 * Math.pow(N.grow, S.night - 1) * K[k].hp));
function mk(S, k, c, r) { const h = S.night === 1 ? 2 : S.night === 2 ? 7 : K[k].boss ? Math.round(N.hp0 * Math.pow(N.grow, S.night - 1) * N.bossHp) : hpOf(S, k); return { u: S.uid++, k, hp: h, max: h, c, r, fz: 0, mk: 0, sh: K[k].sh || 0, w: 0 }; }
function kinds(n) { const a = ['skel', 'skel']; if (n >= 3) a.push('bat'); if (n >= 4) a.push('orc'); if (n >= 5) a.push('shield'); if (n >= 7) a.push('ghost'); if (n >= 8) a.push('spider'); if (n >= 10) a.push('rock', 'imp'); return a; }
function startNight(S) { S.night++; S.ring = 0; S.pushed = 0; S.mobs = []; const n = S.night, boss = n % 5 === 0, tot = n === 1 ? 3 : n === 2 ? 6 : Math.min(12, 4 + Math.ceil(n * .7)), W = n === 1 ? [3] : n === 2 ? [3, 3] : boss ? [4, 2] : [Math.ceil(tot * .5), Math.ceil(tot * .3), Math.max(1, tot - Math.ceil(tot * .5) - Math.ceil(tot * .3))];
  const ks = kinds(n), th = ks[Math.floor(S.rnd() * ks.length)]; S.theme = th;   // 밤마다 주로 오는 적이 다름 = 같은 순서가 늘 정답이 아니게
  S.q = W.map((c, i) => { const L = []; for (let j = 0; j < c; j++) L.push(n <= 2 ? 'skel' : S.rnd() < .5 ? th : ks[Math.floor(S.rnd() * ks.length)]); if (boss && i === 0) L[0] = 'boss'; return L; });
  S.st = 'play'; spawn(S); if (n <= 2) return; }
function spawn(S) { const L = S.q.shift(); if (!L) return []; const cs = [0, 1, 2, 3].map(c => [S.rnd(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]), out = []; L.forEach((k, i) => { const m = mk(S, k, k === 'boss' ? 1 : cs[i % 4], K[k].boss ? 0 : i >= 4 ? 0 : (S.ring === 0 ? 1 : 0)); if (i >= 4) m.r = 0; S.mobs.push(m); out.push(m); }); return out; }
const front = L => L.slice().sort((a, b) => b.r - a.r || Math.abs(a.c - 1.5) - Math.abs(b.c - 1.5) || a.u - b.u);
// 종 한 번: 일어난 일을 차례로 적어 돌려줌(화면은 그대로 보여 주기만)
function ring(S, dry) {
  const E = [], live = () => S.mobs.filter(m => m.hp > 0); let g = 1 + (S.rel.big ? 1 : 0); const add = 1 + (S.rel.keen ? 1 : 0); S.ring++; S.uses++;
  const hit = (m, d, src) => { if (m.hp <= 0) return 0; if (m.sh > 0) { m.sh--; E.push({ t: 'block', u: m.u }); return 0; } const gh = K[m.k].gh && !m.fz && !m.mk; let v = Math.max(1, Math.round(d * g * (m.mk ? 2 : 1) * (gh ? .25 : 1))); m.hp -= v; E.push({ t: 'hit', u: m.u, v, src, mk: !!m.mk, dead: m.hp <= 0, weak: gh });
    if (m.hp <= 0) { if (K[m.k].sp && !m.baby) for (let i = 0; i < 2; i++) { const b = mk(S, 'skel', Math.max(0, Math.min(3, m.c + (i ? 1 : -1))), m.r); b.hp = b.max = Math.max(1, Math.round(m.max * .3)); b.k = 'spider'; b.baby = 1; S.mobs.push(b); E.push({ t: 'born', m: b }); }
      if (K[m.k].bm) { const L = live().filter(o => Math.abs(o.c - m.c) <= 1 && Math.abs(o.r - m.r) <= 1); E.push({ t: 'boom', u: m.u }); for (const o of L) { o.hp -= Math.round(m.max * .7); E.push({ t: 'hit', u: o.u, v: Math.round(m.max * .7), src: 'imp', dead: o.hp <= 0 }); } } } return v; };
  if (S.rel.push && !S.pushed && !dry) { S.pushed = 1; for (const m of live()) m.r = Math.max(0, m.r - 1); E.push({ t: 'push' }); }
  if (S.rel.frost) { const m = front(live().filter(m => !K[m.k].nf))[0]; if (m) { m.fz = 1; E.push({ t: 'fz', u: m.u }); } }
  let dbl = 0; const T = S.team;
  const act = (i, again) => { const A = T[i], p = 1 + N.lv * (A.lv - 1), L = live(); if (!L.length) return; const F = front(L); let ok = false; E.push({ t: 'act', i, id: A.id, again });
    if (A.id === 'archer') { for (let s = 0; s < 2; s++) { const Q = front(live()), t = Q.find(m => m.mk) || Q[0]; if (t) { if (t.mk) ok = true; hit(t, 3 * p, 'archer'); } } }
    if (A.id === 'snow') { const t = F.filter(m => !K[m.k].nf).slice(0, 2 + A.lv); let n = 0; for (const m of t) { if (!m.fz) n++; m.fz = 1; E.push({ t: 'fz', u: m.u }); hit(m, 1 * p, 'snow'); } ok = n >= 2; }
    if (A.id === 'golem') { const t = L.filter(m => m.fz); if (t.length) { for (const m of t) hit(m, 3 * p, 'golem'); ok = t.length >= 2; } else hit(F[0], 2 * p, 'golem'); }
    if (A.id === 'lancer') { const t = F.find(m => m.fz); if (t) { hit(t, 11 * p, 'lancer'); t.fz = 0; E.push({ t: 'crack', u: t.u }); ok = true; } else hit(F[0], 3 * p, 'lancer'); }
    if (A.id === 'goblin') { const t = F.find(m => !K[m.k].boss) || F[0], near = L.filter(m => m !== t && !K[m.k].boss && (m.r !== t.r || m.c !== t.c)).sort((a, b) => Math.hypot(a.c - t.c, a.r - t.r) - Math.hypot(b.c - t.c, b.r - t.r)).slice(0, 1 + A.lv + 1); const r = Math.max(0, t.r - 1); for (const m of near.concat(t)) { m.c = t.c; if (!K[m.k].boss) m.r = r; E.push({ t: 'pull', u: m.u, c: m.c, r: m.r }); } ok = near.length >= 2; }
    if (A.id === 'fire') { let b = null, bn = 0; for (const m of F) { const n = L.filter(o => o.c === m.c && o.r === m.r).length; if (n > bn) { bn = n; b = m; } } const c = b.c, r = b.r, Z = L.filter(o => o.c === c && o.r === r); E.push({ t: 'blast', c, r, n: bn }); for (const m of Z) hit(m, (2 + 2 * bn) * p, 'fire'); ok = bn >= 3; }
    if (A.id === 'falcon') { const t = F.filter(m => !m.mk).slice(0, 1 + A.lv); for (const m of t) { m.mk = 2; E.push({ t: 'mk', u: m.u }); } ok = t.length >= 1; }
    if (A.id === 'monk') { if (i + 1 < T.length && !again) { dbl = A.lv; ok = false; E.push({ t: 'bless', i: i + 1 }); } else hit(F[0], 2 * p, 'monk'); }
    if (ok) { g += add * N.chain; E.push({ t: 'chain', i, g }); } };
  for (let i = 0; i < T.length; i++) { let k = 1; if (dbl) { k += dbl; dbl = 0; } if (S.rel.first && i === 0) k++; if (S.rel.echo && i === T.length - 1) k++; for (let j = 0; j < k; j++) act(i, j > 0); }
  S.last = g; if (dry) return E;
  S.mobs = live(); const mv = [];
  for (const m of front(S.mobs)) { m.w++; if (m.fz) { m.fz = 0; m.mk = Math.max(0, m.mk - 1); continue; } m.mk = Math.max(0, m.mk - 1); if (K[m.k].slow && m.w % 2) continue; m.r += K[m.k].mv; mv.push(m.u); }
  E.push({ t: 'move', L: S.mobs.map(m => ({ u: m.u, r: m.r, c: m.c })) });
  for (const m of S.mobs) { if (K[m.k].sh) m.sh = 1; if (m.r >= ROW) { S.hp -= K[m.k].boss ? 2 : 1; m.hp = 0; E.push({ t: 'leak', u: m.u, hp: S.hp }); } } S.mobs = live();
  const bs = S.mobs.find(m => K[m.k].boss); if (bs && S.ring % 2 === 0 && S.mobs.length < 9) { for (let i = 0; i < 2; i++) { const b = mk(S, i || S.night < 10 ? 'skel' : S.theme === 'boss' ? 'skel' : S.theme, i ? 3 : 0, bs.r); S.mobs.push(b); E.push({ t: 'born', m: b }); } }
  if (S.hp <= 0) { S.st = 'lose'; E.push({ t: 'lose' }); return E; }
  if (S.q.length && (S.ring % 2 === 0 || !S.mobs.length)) { for (const m of spawn(S)) E.push({ t: 'born', m }); }
  if (!S.mobs.length && !S.q.length) { S.st = 'pick'; S.best = S.night; S.gold += 10 * S.night; S.opts = offers(S); E.push({ t: 'win' }); }
  return E;
}
function offers(S) { const have = S.team.map(t => t.id), out = [], P = Object.keys(M);
  if (S.night === 1) return [{ k: 'm', id: 'snow' }];   // 첫 선물: 얼림 + 감전 = 첫 이어짐
  if (S.night === 2) return ['lancer', 'monk', 'fire'].map(id => ({ k: 'm', id }));
  if (S.night === 3) { const p = { fire: 'goblin', lancer: 'monk', monk: 'lancer' }[have[2]] || 'monk'; return [p, 'falcon', 'archer'].map(id => ({ k: 'm', id })); }
  const pool = []; P.forEach(id => { if (have.includes(id)) { if (S.team.find(t => t.id === id).lv < 4) pool.push({ k: 'u', id }, { k: 'u', id }); } else pool.push({ k: 'm', id }); }); Object.keys(R).forEach(id => { if (!S.rel[id] || id === 'heart') pool.push({ k: 'r', id }); });
  while (out.length < 3 && pool.length) { const i = Math.floor(S.rnd() * pool.length), o = pool.splice(i, 1)[0]; if (!out.some(q => q.k === o.k && q.id === o.id)) out.push(o); } if (S.night % 5 === 0 && !out.some(o => o.k === 'r')) { const q = pool.find(o => o.k === 'r'); if (q) out[2] = q; } return out; }
function take(S, o, at) { if (o) { if (o.k === 'm') { if (S.team.length < MAXS) S.team.push({ id: o.id, lv: 1 }); else S.team[at == null ? S.team.length - 1 : at] = { id: o.id, lv: Math.max(1, S.team[at == null ? S.team.length - 1 : at].lv - 0) }; } else if (o.k === 'u') S.team.find(t => t.id === o.id).lv++; else { S.rel[o.id] = (S.rel[o.id] || 0) + 1; if (o.id === 'heart') { S.max++; S.hp++; } } } if (S.night % 5 === 0) S.hp = Math.min(S.max, S.hp + 1); startNight(S); }
const clone = S => ({ ...S, rnd: () => .5, team: S.team.map(t => ({ ...t })), rel: { ...S.rel }, mobs: S.mobs.map(m => ({ ...m })), q: S.q.map(q => q.slice()) });
X.CORE = { COL, ROW, MAXS, N, M, K, R, newRun, ring, take, clone, front, offers };
})(typeof module !== 'undefined' ? module.exports : window);
