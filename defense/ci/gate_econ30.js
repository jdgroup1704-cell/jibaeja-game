// [로드맵 R81 · 설계서 G-b · 12-19] 30일 경제 로봇 — 손님 3갈래(무과금 · 월정액 · 고래)가 30일 동안 실제 보상 · 방치 · 하루 보상 · 퀘스트로만 키움
//   목표(만들기 전에 정함): ① 무과금 30일 최고 스테이지 ≥ 40 ② 매일 올린 성장 줄(가운데값) ≥ 3 ③ 월정액 30일이 무과금보다 2스테이지 이상 앞섬(스테이지 체력 ×1.42 라 2스테이지 = 힘 약 2배) · 고래는 25스테이지 넘게 앞서지 않음(12-19 고침: 처음엔 % 로 잼 → 스테이지가 지수라 % 가 뜻이 없음)
//   ④ 무과금도 7일 안에 스테이지 20 · 어느 날도 「하루 동안 스테이지 그대로 + 올린 줄 0」인 날 없음(막힌 날)
//   하루 = 9시 · 13시 · 21시 세 번 접속(고래는 한 번에 25분, 나머지 15분) · 사이엔 방치 금화(최대 8시간)
const path = process.argv[2] || '/home/claude/def/site/game_node.js';
const SEEDS = (process.env.SEEDS || '1,2').split(',').map(Number), DAYS = +(process.env.DAYS || 30);
const TYPES0 = { 무과금: { gemDay: 0, gem0: 0, sess: 15 }, 월정액: { gemDay: 300, gem0: 500, sess: 15 }, 고래: { gemDay: 6000, gem0: 6000, sess: 25 } };
const TYPES = process.env.ONLY ? { [process.env.ONLY]: TYPES0[process.env.ONLY] } : TYPES0;
const DAILY_REW = [['gold', 300], ['gem', 50], ['gold', 600], ['gem', 80], ['gold', 1000], ['gem', 120], ['gem', 300]], DAILY_FIRST = [['gem', 0], ['gem', 0], ['gem', 500]];   // 첫 주 1~2일 = 영웅 · 장비 상자(뽑기로 셈)
const seedRand = sd => { let t = sd * 7919 >>> 0; Math.random = () => { t = (t + 0x6D2B79F5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
let T = Date.UTC(2027, 0, 4, 8, 0, 0); const realNow = Date.now; Date.now = () => T; globalThis.__MOCKTIME = 1;   // 시간 흉내: 황금 시간 · 주간 이벤트가 흉내 낸 날짜를 따름
function spend(M) { const S = M.SAVE;
  while (S.gem >= 900) M.pullMerc(10); while (S.gem >= 500 && M.pullGear) { if (!M.pullGear(10) && !M.pullGear(1)) break; } while (S.gem >= 100) M.pullMerc(1);
  for (const id of Object.keys(S.mercs)) { while (M.starMerc && M.starMerc(id)) {} }
  for (let k = 0; k < 400; k++) { const hc = Math.min(M.heroUpCost(S.atkLv), M.heroUpCost(S.wallLv));
    const c = [['h', 'atkLv', M.heroUpCost(S.atkLv)], ['h', 'wallLv', M.heroUpCost(S.wallLv)], ...['weapon', 'armor', 'ring', 'neck'].filter(s => S.equip[s]).map(s => ['g', s, M.gearUpCost(S.equip[s])]), ...(M.TALENTS.some((t, i) => i > 1 && S.tal && S.tal.n >= t[4] && S.tal.lv[i] < t[3]) ? [['t', 0, M.talCost() * 1.3]] : []), ...Object.entries(S.mercs).filter(([id, m]) => M.mercGold && m.lv < M.lvCap(m) && m.sh >= M.mercNeed(m.lv)).map(([id, m]) => ['m', id, M.mercGold(m.lv) * (S.team.includes(id) ? 0.7 : 1.5)])].sort((a, b) => a[2] - b[2])[0];
    if (S.gold < c[2]) { if (FL) FL.wait = { k: c[0], cost: c[2] }; break; } if (c[0] === 'h') M.upHero(c[1]); else if (c[0] === 'g') { if (!M.upGear(c[1])) break; } else if (c[0] === 'm') { if (!M.upMerc(c[1])) break; } else if (M.talRoll() < 0) break; }
  for (const id of Object.keys(S.mercs)) { let g = 0; while (g++ < 20 && M.upMerc(id)) {} }
}
const snap = S => ({ st: S.best || 0, h: (S.atkLv || 0) + (S.wallLv || 0), g: ['weapon', 'armor', 'ring', 'neck'].reduce((a, s) => a + (S.equip[s] ? (S.equip[s].lv || 1) + 100 * (S.equip[s].g || 0) : 0), 0), m: Object.values(S.mercs).reduce((a, x) => a + (x.lv || 0), 0), s: Object.values(S.mercs).reduce((a, x) => a + (x.sh || 0) + 10 * (x.star || 0), 0) + Object.keys(S.mercs).length * 100, t: S.tal ? S.tal.n : 0, r: S.rb || 0 });
// [R67 · 12-20] 금화 · 보석 흐름표: SAVE.gold · SAVE.gem 에 지킴이를 달아 바뀔 때마다 「누가 바꿨나」(부른 함수 · 로봇 꼬리표)를 적음
//   들어옴 · 나감을 날마다 갈래별로 모으고, 「막힘」 = 한 접속을 마칠 때 가장 싼 금화 강화를 사려면 몇 분을 더 놀아야 하나(그 접속에서 번 금화 속도로)
const FN = { collectIdle: '방치 금화', quickHunt: '빠른 사냥', fateOpen: '운명의 상자', addGear: '장비 자동 분해', pullMerc: '용병 소환', pullGear: '장비 상자', upGear: '장비 강화', upHero: '영웅 강화', upMerc: '동료 레벨', talRoll: '재능 돌리기', starMerc: '동료 별', autoSpend: '자동 강화', rebirth: '환생', rbtBuy: '환생 특성' };
let TAG = null, FL = null, CUR = null;
function flowHook(S, M) { const v = { gold: S.gold, gem: S.gem };
  for (const k of ['gold', 'gem']) Object.defineProperty(S, k, { enumerable: true, configurable: true, get: () => v[k], set: x => { const d = x - v[k]; v[k] = x; if (d && FL) flowRec(k, d, M); } }); }
function flowRec(k, d, M) { let lab = TAG;
  if (!lab) { const st = (new Error().stack || '').split('\n').slice(2).map(l => (l.match(/at (?:Object\.)?([A-Za-z_$][\w$]*) /) || [])[1]).filter(Boolean);
    const f = st.find(n => FN[n] || n === 'onBattleEnd'); if (f === 'onBattleEnd') { const G = M.G; lab = G.mode !== 'stage' && G.mode ? '싸움 · ' + G.mode : CUR === 'farm' ? (G.state === 'win' ? '반복 사냥 승리' : '반복 사냥 짐') : (G.state === 'win' ? '도전 승리' : '도전 짐'); }
    else lab = f ? FN[f] : '기타 · ' + (st[0] || '?'); }
  const b = FL[k + (d > 0 ? '+' : '-')]; b[lab] = (b[lab] || 0) + Math.abs(d); }
const NAMES = { h: '영웅', g: '장비', m: '동료 레벨', s: '동료 별 · 새 동료', t: '재능', r: '환생' };
const res = {};
for (const [tn, ty] of Object.entries(TYPES)) { res[tn] = { day: {}, lines: [], stuck: 0, battles: 0, wins: 0 };
  for (const sd of SEEDS) { seedRand(sd); T = Date.UTC(2027, 0, 4, 8, 0, 0); globalThis.__Q = { seed: String(sd), auto: '1' }; delete require.cache[require.resolve(path)]; const M = require(path); M.loadSave(); M.setSave(M.freshSave());
    const S = M.SAVE; flowHook(S, M); S.idleT = T; S.gem += ty.gem0; if (ty.gemDay > 0) S.monthUntil = T + 31 * 86400000; /* 월정액 · 고래 = 월정액 혜택(방치 +20% · 빠른 사냥 5번 무료) */ let loseRun = 0, bn = 0;
    for (let d = 1; d <= DAYS; d++) { const a = snap(S); FL = { 'gold+': {}, 'gold-': {}, 'gem+': {}, 'gem-': {}, waits: [] }; TAG = '하루 보상';
      const dr = d <= 7 ? (d <= 3 ? DAILY_FIRST[d - 1] : DAILY_REW[d - 1]) : DAILY_REW[(d - 1) % 7]; if (d === 1) M.pullMerc && (S.gem += 100, TAG = null, M.pullMerc(1), TAG = '하루 보상'); if (d === 2 && M.pullGear) { S.gem += 5 * 100; }
      if (dr[0] === 'gem') S.gem += dr[1]; else S.gold += dr[1]; TAG = '결제(보석 구매)'; S.gem += ty.gemDay; TAG = null;
      for (const hr of [9, 13, 21]) { T = Date.UTC(2027, 0, 3 + d, hr, 0, 0); M.collectIdle(); { let q = 0; while (q++ < 5 && M.quickHunt && (ty.gemDay > 0 || (S.qhN || 0) === 0)) if (M.quickHunt() < 0) break; }
        const end = T + ty.sess * 60000, g0 = S.gold, gin0 = Object.values(FL['gold+']).reduce((x, y) => x + y, 0), t0 = T; spend(M);
        while (T < end) { globalThis.__Q.seed = String(sd * 100000 + bn++); M.newGame(); const farm = !!M.G.farm; CUR = farm ? 'farm' : 'push';
          for (let i = 0; i < 30 * 300; i++) { M.update(1 / 30); if (M.G.state === 'win' || M.G.state === 'lose') break; if (i % 15 === 0) M.botStep(); }
          T += Math.max(30, M.G.t + 8) * 1000; const win = M.G.state === 'win'; res[tn].battles++; if (win) res[tn].wins++;
          if (!farm) { loseRun = win ? 0 : loseRun + 1; if (loseRun >= 4 && M.rbGain() >= 12) { M.rebirth(); loseRun = 0; if (M.rbtBuy) for (let q = 0; q < 6; q++) for (const k of ['skip', 'rbx', 'gold0', 'cap', 'qh']) M.rbtBuy(k); } /* 환생 특성(R21) */ }
          spend(M); S.idleT = T; }
        { const gin = Object.values(FL['gold+']).reduce((x, y) => x + y, 0) - gin0, mins = Math.max(1, (T - t0) / 60000), W = FL.wait; FL.waits.push(W ? Math.max(0, (W.cost - S.gold) / Math.max(1, gin / mins)) : 0); FL.waitK = W ? W.k : ''; FL.wait = null; }
        if (hr === 21) { TAG = '오늘 퀘스트'; S.gem += 50 + 80; S.gold += 800; TAG = null; } }   // 오늘 퀘스트 셋(전투 3 · 처치 300 · 소환 5)
      if (process.env.V && d === DAYS) console.log(tn, JSON.stringify(snap(S)), 'team', S.team.map(id => id + ':' + S.mercs[id].lv + '★' + (S.mercs[id].star || 0)).join(','), 'gold', Math.round(S.gold), 'gem', S.gem, 'mercs', Object.keys(S.mercs).length, 'rb', S.rb);
      const b = snap(S), up = Object.keys(NAMES).filter(k => b[k] > a[k]); res[tn].lines.push(up.length); if (b.st === a.st && !up.length) res[tn].stuck++;
      { const F = res[tn].flow = res[tn].flow || {}; const D = F[d] = F[d] || { 'gold+': {}, 'gold-': {}, 'gem+': {}, 'gem-': {}, waits: [], n: 0, goldEnd: 0, gemEnd: 0 }; D.n++;
        for (const k of ['gold+', 'gold-', 'gem+', 'gem-']) for (const [l, x] of Object.entries(FL[k])) D[k][l] = (D[k][l] || 0) + x; D.waits.push(...FL.waits); D.goldEnd += S.gold; D.gemEnd += S.gem; } FL = null;
      res[tn].rbN = S.rbN || 0; if ([1, 3, 7, 14, 30].includes(d)) (res[tn].day[d] = res[tn].day[d] || []).push(b.st); } } }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const bad = [];
for (const [tn, r] of Object.entries(res)) console.log(tn + ' · 스테이지 ' + Object.entries(r.day).map(([d, v]) => d + '일 ' + Math.round(avg(v))).join(' · ') + ' · 하루 올린 줄 가운데값 ' + med(r.lines) + ' · 막힌 날 ' + r.stuck + ' · 환생 ' + (r.rbN || 0) + ' · 판 ' + r.battles + ' 이김 ' + Math.round(r.wins / r.battles * 100) + '%');
if (process.env.FLOW_OUT) { const L = ['# 금화 · 보석 흐름표(30일 로봇 · 씨앗 ' + SEEDS.join(',') + ') — 하루 평균', ''];
  const fmt = x => x >= 1e8 ? (x / 1e8).toFixed(1) + '억' : x >= 1e4 ? (x / 1e4).toFixed(1) + '만' : String(Math.round(x));
  const top = (o, n) => { const t = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([l, x]) => l + ' ' + Math.round(x / t * 100) + '%').join(' · '); };
  for (const [tn, r] of Object.entries(res)) { L.push('## ' + tn, '', '| 날 | 금화 들어옴 | 금화 나감 | 남은 금화 | 금화 들어온 곳 | 금화 쓴 곳 | 보석 들어옴 | 보석 나감 | 보석 들어온 곳 | 보석 쓴 곳 | 다음 강화까지(분 · 가운데값) |', '|---|---|---|---|---|---|---|---|---|---|---|');
    for (const d of [1, 2, 3, 5, 7, 10, 14, 21, 30].filter(x => r.flow && r.flow[x])) { const D = r.flow[d], sum = o => Object.values(o).reduce((a, b) => a + b, 0) / D.n;
      L.push('| ' + d + '일 | ' + fmt(sum(D['gold+'])) + ' | ' + fmt(sum(D['gold-'])) + ' | ' + fmt(D.goldEnd / D.n) + ' | ' + top(D['gold+'], 3) + ' | ' + top(D['gold-'], 3) + ' | ' + fmt(sum(D['gem+'])) + ' | ' + fmt(sum(D['gem-'])) + ' | ' + top(D['gem+'], 3) + ' | ' + top(D['gem-'], 3) + ' | ' + Math.round(med(D.waits)) + ' |'); }
    const all = [].concat(...Object.values(r.flow || {}).map(D => D.waits)); r.waitBig = all.filter(w => w > 60).length / Math.max(1, all.length);
    L.push('', '- 접속 끝에 가장 싼 강화까지 60분 넘게 더 놀아야 하는 접속: ' + Math.round(r.waitBig * 100) + '% (' + all.length + '번 중)', ''); }
  require('fs').writeFileSync(process.env.FLOW_OUT, L.join('\n') + '\n'); console.log('흐름표 →', process.env.FLOW_OUT); }
if (process.env.ONLY) process.exit(0);
const f30 = avg(res.무과금.day[DAYS] || [0]), m30 = avg(res.월정액.day[DAYS] || [0]), w30 = avg(res.고래.day[DAYS] || [0]), f7 = avg(res.무과금.day[7] || [0]);
if (DAYS >= 30 && f30 < 40) bad.push('① 무과금 30일 스테이지 ' + Math.round(f30) + ' — 40 이상');
if (med(res.무과금.lines) < 3) bad.push('② 무과금 하루 올린 성장 줄 ' + med(res.무과금.lines) + '개 — 3개 이상');
if (m30 < f30 + 2) bad.push('③ 월정액 ' + Math.round(m30) + ' 이 무과금 ' + Math.round(f30) + ' 보다 2스테이지(힘 약 2배) 넘게 앞서지 않음');
if (w30 > f30 + 25) bad.push('③ 고래 ' + Math.round(w30) + ' 가 무과금보다 25스테이지 넘게 앞섬(돈이 다 이김)');
if (f7 < 20) bad.push('④ 무과금 7일 스테이지 ' + Math.round(f7) + ' — 20 이상');
if (res.무과금.stuck > 0) bad.push('④ 무과금 막힌 날 ' + res.무과금.stuck + '일 — 0일');
// [R67 · 12-20] 흐름 기준(만들기 전에 정함): ⑤ 무과금 접속 끝에 가장 싼 강화까지 60분 넘게 놀아야 하는 접속 10% 이하(금화가 막히지 않음) ⑥ 무과금 처음 7일 금화 쓴 곳이 두 갈래 이상 15% 넘음(한 곳에 다 몰리면 나머지 강화 화면이 죽은 화면 — 12-19 까지 영웅 강화 100%)
{ const r = res.무과금; if (r && r.flow) { const all = [].concat(...Object.values(r.flow).map(D => D.waits)), big = all.filter(w => w > 60).length / Math.max(1, all.length);
  if (big > 0.1) bad.push('⑤ 무과금 강화까지 60분 넘게 기다린 접속 ' + Math.round(big * 100) + '% — 10% 이하');
  const sink = {}; for (let d = 1; d <= Math.min(7, DAYS); d++) { const D = r.flow[d]; if (D) for (const [l, x] of Object.entries(D['gold-'])) sink[l] = (sink[l] || 0) + x; }
  const tot = Object.values(sink).reduce((a, b) => a + b, 0) || 1, many = Object.values(sink).filter(x => x / tot > 0.15).length; console.log('무과금 처음 7일 금화 쓴 곳 · ' + Object.entries(sink).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([l, x]) => l + ' ' + Math.round(x / tot * 100) + '%').join(' · '));
  if (many < 2) bad.push('⑥ 무과금 처음 7일 금화 쓴 곳이 한 갈래에 몰림(15% 넘는 곳 ' + many + '개) — 2개 이상'); } }
bad.forEach(b => console.log(' ✗', b)); console.log(bad.length ? '막힘' : '통과'); Date.now = realNow; process.exit(bad.length ? 1 : 0);
