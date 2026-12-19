// [고정 관문 12-19 · 로드맵 R75 · 설계서 G-c · G-d] 대표님 15:40 「엄청 탄탄해야 · 계속 지속할 만한 것」
//   목표(만들기 전에 정함 · design/게임성_설계서.md 57~60줄)
//   G-c 결정: 같은 손님 저장을 되돌려 한 칸 위 스테이지에 6갈래 카드 길(레이저 · 얼음 · 번개 · 유성 · 회오리 · 성벽)로 도전.
//       4갈래 이상이 「게임 추천대로」보다 15%p 넘게 약하지 않음(30% 이상) — 한 길만 정답이면 고르는 재미가 없음 (12-19 고침: 처음엔 50% 기준이었는데 바깥 성장 때문에 모든 길이 86~100% 로 떠서 아무것도 못 가림 → 같은 저장 비교로 바꿈)
//       또 가장 센 길과 가장 약한 길의 이김 차이 ≤ 35%p
//   G-d 이탈 지점: 처음 시작 손님 로봇 10명의 처음 10판 — 3판 연속 진 손님 ≤ 20% · 처음 3판 중 1판 이상 이긴 손님 100%
//   (G-a 대기실 할 일은 gate_code_look 의 화면 사진으로, G-b 30일 성장은 gate_econ30.js 로 잼)
const path = process.argv[2] || '/home/claude/def/site/game_node.js';
const OFF = +(process.env.SEEDOFF || 0);   // 밤 루프에서 세 묶음(0 · 100 · 200)으로 따로 재서 셋 다 막힐 때만 알림
const PATHS = { 추천대로: null, 레이저: ['laser', 'pow'], 얼음: ['ice', 'glass'], 번개: ['bolt', 'fast'], 유성: ['meteor', 'pow'], 회오리: ['whirl', 'glass'], 성벽: ['aegis', 'fast'] };
const seedRand = sd => { let t = sd * 7919 >>> 0; Math.random = () => { t = (t + 0x6D2B79F5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
function grow(M) {   // gate_thrill 과 같은 바깥 성장(지면 사냥 → 강화 → 다시 도전)
  const S = M.SAVE; S.gold += 2 * Math.round(15 * Math.pow(1.3, S.stage - 1));
  while (S.gem >= 900) M.pullMerc(10); while (S.gem >= 100) M.pullMerc(1);
  for (const id of Object.keys(S.mercs)) { while (M.starMerc && M.starMerc(id)) {} while (M.upMerc(id)) {} }
  for (let k = 0; k < 50; k++) { const c = [['h', 'atkLv', M.heroUpCost(S.atkLv || 0)], ['h', 'wallLv', M.heroUpCost(S.wallLv || 0)], ...(M.TALENTS.some((t, i) => i > 1 && M.SAVE.tal.n >= t[4] && M.SAVE.tal.lv[i] < t[3]) ? [['t', 0, M.talCost() * 1.3]] : []), ...['weapon', 'armor', 'ring', 'neck'].filter(s => S.equip[s]).map(s => ['g', s, M.gearUpCost(S.equip[s])])].sort((a, b) => a[2] - b[2])[0];
    if (!c || S.gold < c[2]) break; if (c[0] === 'h') { if (!M.upHero(c[1])) break; } else if (c[0] === 't') { if (M.talRoll() < 0) break; } else if (!M.upGear(c[1])) break; }   // [12-20] 화면에 있는 길만: 영웅 훈련 · 재능 뽑기 · 장비 강화(장비 값은 물건으로 계산 — 전엔 레벨 숫자를 넣어 값이 없었음)
}
function battle(M, want) {   // want = 길 줄기 · 없으면 게임 추천 그대로
  M.newGame(); const G0 = M.G, farm = !!G0.farm, st = G0.st || M.SAVE.stage;
  for (let i = 0; i < 30 * 300; i++) { const G = M.G;
    if (want && G.state === 'pick' && G.pick) { const o = G.pick.opts; let b = -1, bs = -1;
      o.forEach((c, j) => { const mine = want.some(w => c.id.startsWith(w)) || (c.col === 'evo' && c.req && want.some(w => String(c.req).includes("'" + w + "'"))); const s = mine ? (c.col === 'evo' ? 30 : 10) : (j === G.pick.rec ? 2 : 0); if (s > bs) { bs = s; b = j; } });
      M.choose(b); }
    M.update(1 / 30); if (M.G.state === 'win' || M.G.state === 'lose') break; if (i % 15 === 0) M.botStep(); }
  return { st, farm, win: M.G.state === 'win', wm: M.G.log.wallMin };
}
const bad = [], out = [];
// ---------- G-c ----------
const res = {}, cnt = {};   // 같은 손님(같은 저장)을 길마다 똑같이 되돌려서 한 칸 위 스테이지에 도전 = 길의 힘만 비교
for (const sd of [1, 2, 3, 4, 5, 6, 7, 8].map(x => x + OFF)) { seedRand(sd); globalThis.__Q = { seed: String(sd), auto: '1' }; delete require.cache[require.resolve(path)]; const M = require(path); M.loadSave(); M.setSave(M.freshSave());
  for (let r = 0; r < 10 + (sd - OFF); r++) { globalThis.__Q.seed = String(sd * 100 + r); battle(M, null); grow(M); }
  const snap = JSON.stringify(M.SAVE);
  for (const [name, want] of Object.entries(PATHS)) for (let r = 0; r < 8; r++) { const S = JSON.parse(snap); S.stage = Math.max(3, (S.best || 1) + 1); M.setSave(S); globalThis.__Q.seed = String(sd * 1000 + r); seedRand(sd * 1000 + r);
    const b = battle(M, want); if (b.farm) continue; cnt[name] = (cnt[name] || 0) + 1; res[name] = (res[name] || 0) + (b.win ? 1 : 0); } }
for (const k of Object.keys(res)) { res[k] /= cnt[k]; out.push(k + ' ' + Math.round(res[k] * 100) + '%(' + cnt[k] + '판)'); }
const ctl = res['추천대로']; delete res['추천대로'];
const good = Object.values(res).filter(v => v >= Math.max(0.3, ctl - 0.15)).length, hi = Math.max(...Object.values(res)), lo = Math.min(...Object.values(res));
console.log('G-c 카드 길 이김 · ' + out.join(' · ') + ' · 추천대로와 15%p 안인 길 ' + good + '개 · 차이 ' + Math.round((hi - lo) * 100) + '%p');
if (good < 4) bad.push('G-c 쓸 만한 카드 길 ' + good + '개 — 4개 이상(추천대로 고른 판보다 15%p 넘게 약하지 않은 길)');
if (hi - lo > 0.35) bad.push('G-c 가장 센 길과 약한 길 차이 ' + Math.round((hi - lo) * 100) + '%p — 35%p 이하');
// ---------- G-d ----------
let streak3 = 0, early = 0; const loseAt = {};
for (const sd of [11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(x => x + OFF)) { seedRand(sd); globalThis.__Q = { seed: String(sd), auto: '1' }; delete require.cache[require.resolve(path)]; const M = require(path); M.loadSave(); M.setSave(M.freshSave());
  let run = 0, s3 = 0, w3 = 0;
  for (let r = 0; r < 10; r++) { globalThis.__Q.seed = String(sd * 100 + r); const b = battle(M, null); if (b.win) { run = 0; if (r < 3) w3 = 1; } else { run++; loseAt[b.st] = (loseAt[b.st] || 0) + 1; if (run >= 3) s3 = 1; } grow(M); }
  streak3 += s3; early += w3; }
console.log('G-d 처음 10판 · 3판 연속 진 손님 ' + streak3 + '/10 · 처음 3판에 이긴 손님 ' + early + '/10 · 진 판 스테이지별 ' + (Object.entries(loseAt).map(([k, v]) => 'st' + k + ' ' + v).join(' · ') || '없음'));
if (streak3 > 2) bad.push('G-d 3판 연속 진 손님 ' + streak3 + '/10 — 2명 이하');
if (early < 10) bad.push('G-d 처음 3판에 한 번도 못 이긴 손님 ' + (10 - early) + '명 — 0명');
bad.forEach(b => console.log(' ✗', b)); console.log(bad.length ? '막힘' : '통과'); process.exit(bad.length ? 1 : 0);
