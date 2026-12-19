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
    const c = [['h', 'atkLv', M.heroUpCost(S.atkLv)], ['h', 'wallLv', M.heroUpCost(S.wallLv)], ...['weapon', 'armor', 'ring', 'neck'].filter(s => S.equip[s]).map(s => ['g', s, M.gearUpCost(S.equip[s].lv || 1)]), ['t', 0, M.talCost ? M.talCost() * 1.3 : 1e18], ...Object.entries(S.mercs).filter(([id, m]) => M.mercGold && m.lv < M.lvCap(m) && m.sh >= M.mercNeed(m.lv)).map(([id, m]) => ['m', id, M.mercGold(m.lv) * (S.team.includes(id) ? 0.7 : 1.5)])].sort((a, b) => a[2] - b[2])[0];
    if (S.gold < c[2]) break; if (c[0] === 'h') M.upHero(c[1]); else if (c[0] === 'g') { if (!M.upGear(c[1])) break; } else if (c[0] === 'm') { if (!M.upMerc(c[1])) break; } else if (M.talRoll() < 0) break; }
  for (const id of Object.keys(S.mercs)) { let g = 0; while (g++ < 20 && M.upMerc(id)) {} }
}
const snap = S => ({ st: S.best || 0, h: (S.atkLv || 0) + (S.wallLv || 0), g: ['weapon', 'armor', 'ring', 'neck'].reduce((a, s) => a + (S.equip[s] ? (S.equip[s].lv || 1) + 100 * (S.equip[s].g || 0) : 0), 0), m: Object.values(S.mercs).reduce((a, x) => a + (x.lv || 0), 0), s: Object.values(S.mercs).reduce((a, x) => a + (x.sh || 0) + 10 * (x.star || 0), 0) + Object.keys(S.mercs).length * 100, t: S.tal ? S.tal.n : 0, r: S.rb || 0 });
const NAMES = { h: '영웅', g: '장비', m: '동료 레벨', s: '동료 별 · 새 동료', t: '재능', r: '환생' };
const res = {};
for (const [tn, ty] of Object.entries(TYPES)) { res[tn] = { day: {}, lines: [], stuck: 0, battles: 0, wins: 0 };
  for (const sd of SEEDS) { seedRand(sd); T = Date.UTC(2027, 0, 4, 8, 0, 0); globalThis.__Q = { seed: String(sd), auto: '1' }; delete require.cache[require.resolve(path)]; const M = require(path); M.loadSave(); M.setSave(M.freshSave());
    const S = M.SAVE; S.idleT = T; S.gem += ty.gem0; if (ty.gemDay > 0) S.monthUntil = T + 31 * 86400000; /* 월정액 · 고래 = 월정액 혜택(방치 +20% · 빠른 사냥 5번 무료) */ let loseRun = 0, bn = 0;
    for (let d = 1; d <= DAYS; d++) { const a = snap(S);
      const dr = d <= 7 ? (d <= 3 ? DAILY_FIRST[d - 1] : DAILY_REW[d - 1]) : DAILY_REW[(d - 1) % 7]; if (d === 1) M.pullMerc && (S.gem += 100, M.pullMerc(1)); if (d === 2 && M.pullGear) { S.gem += 5 * 100; }
      if (dr[0] === 'gem') S.gem += dr[1]; else S.gold += dr[1]; S.gem += ty.gemDay;
      for (const hr of [9, 13, 21]) { T = Date.UTC(2027, 0, 3 + d, hr, 0, 0); M.collectIdle(); { let q = 0; while (q++ < 5 && M.quickHunt && (ty.gemDay > 0 || (S.qhN || 0) === 0)) if (M.quickHunt() < 0) break; }
        const end = T + ty.sess * 60000; spend(M);
        while (T < end) { globalThis.__Q.seed = String(sd * 100000 + bn++); M.newGame(); const farm = !!M.G.farm;
          for (let i = 0; i < 30 * 300; i++) { M.update(1 / 30); if (M.G.state === 'win' || M.G.state === 'lose') break; if (i % 15 === 0) M.botStep(); }
          T += Math.max(30, M.G.t + 8) * 1000; const win = M.G.state === 'win'; res[tn].battles++; if (win) res[tn].wins++;
          if (!farm) { loseRun = win ? 0 : loseRun + 1; if (loseRun >= 4 && M.rbGain() >= 12) { M.rebirth(); loseRun = 0; if (M.rbtBuy) for (let q = 0; q < 6; q++) for (const k of ['skip', 'rbx', 'gold0', 'cap', 'qh']) M.rbtBuy(k); } /* 환생 특성(R21) */ }
          spend(M); S.idleT = T; }
        if (hr === 21) { S.gem += 50 + 80; S.gold += 800; } }   // 오늘 퀘스트 셋(전투 3 · 처치 300 · 소환 5)
      if (process.env.V && d === DAYS) console.log(tn, JSON.stringify(snap(S)), 'team', S.team.map(id => id + ':' + S.mercs[id].lv + '★' + (S.mercs[id].star || 0)).join(','), 'gold', Math.round(S.gold), 'gem', S.gem, 'mercs', Object.keys(S.mercs).length, 'rb', S.rb);
      const b = snap(S), up = Object.keys(NAMES).filter(k => b[k] > a[k]); res[tn].lines.push(up.length); if (b.st === a.st && !up.length) res[tn].stuck++;
      res[tn].rbN = S.rbN || 0; if ([1, 3, 7, 14, 30].includes(d)) (res[tn].day[d] = res[tn].day[d] || []).push(b.st); } } }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const bad = [];
for (const [tn, r] of Object.entries(res)) console.log(tn + ' · 스테이지 ' + Object.entries(r.day).map(([d, v]) => d + '일 ' + Math.round(avg(v))).join(' · ') + ' · 하루 올린 줄 가운데값 ' + med(r.lines) + ' · 막힌 날 ' + r.stuck + ' · 환생 ' + (r.rbN || 0) + ' · 판 ' + r.battles + ' 이김 ' + Math.round(r.wins / r.battles * 100) + '%');
if (process.env.ONLY) process.exit(0);
const f30 = avg(res.무과금.day[DAYS] || [0]), m30 = avg(res.월정액.day[DAYS] || [0]), w30 = avg(res.고래.day[DAYS] || [0]), f7 = avg(res.무과금.day[7] || [0]);
if (DAYS >= 30 && f30 < 40) bad.push('① 무과금 30일 스테이지 ' + Math.round(f30) + ' — 40 이상');
if (med(res.무과금.lines) < 3) bad.push('② 무과금 하루 올린 성장 줄 ' + med(res.무과금.lines) + '개 — 3개 이상');
if (m30 < f30 + 2) bad.push('③ 월정액 ' + Math.round(m30) + ' 이 무과금 ' + Math.round(f30) + ' 보다 2스테이지(힘 약 2배) 넘게 앞서지 않음');
if (w30 > f30 + 25) bad.push('③ 고래 ' + Math.round(w30) + ' 가 무과금보다 25스테이지 넘게 앞섬(돈이 다 이김)');
if (f7 < 20) bad.push('④ 무과금 7일 스테이지 ' + Math.round(f7) + ' — 20 이상');
if (res.무과금.stuck > 0) bad.push('④ 무과금 막힌 날 ' + res.무과금.stuck + '일 — 0일');
bad.forEach(b => console.log(' ✗', b)); console.log(bad.length ? '막힘' : '통과'); Date.now = realNow; process.exit(bad.length ? 1 : 0);
