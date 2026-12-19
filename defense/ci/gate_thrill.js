// [고정 관문 12-19] 대표님 「한 판 한 판이 왜 이리 빨리 끝나 · 스릴도 없고」 — 스테이지 한 전투의 스릴을 숫자로 잼(손 쓰는 로봇 · 궁수 1명 · 로비 없이)
//   목표(만들기 전에 정함 · design/새틀설계_디펜스.md 2절): 바깥 성장 로봇의 도전 판
//   ① 한 판 90~120초(게임 시간 평균) ② 이김 55~85% ③ 성벽 50% 아래로 간 판 ≥ 40% ④ 25% 아래로 가고도 이긴 판(아슬아슬) ≥ 10%
//   ⑧ 초반 st2~6 도전 판의 30% 이상은 성벽이 85% 아래로 맞음(12-19 추가 · 처음 5판이 성벽 100% 로 지루하던 것)
//   ⑤ 보스전 가운데값 20~45초(이긴 판) ⑥ 10파동까지 간 판에서 위기 사건 100% ⑦ 정예 습격이 실제로 나옴(6파동 간 판 100%)
const path = process.argv[2] || '/home/claude/def/site/game_node.js';
//   (12-19 고침) 로비 없이 궁수 1명으로 재면 st2 는 늘 쉬고 st4 는 늘 짐 — 실제 손님은 「지면 사냥 → 강화 → 다시 도전」으로 늘 자기 한계 스테이지에서 싸움.
//   그래서 바깥 성장 로봇(meta_sim 과 같은 강화 · 뽑기)이 10명 × 20판을 하며 「도전 판」만 잼 = 손님이 실제로 겪는 판
const R = [];
for (const sd of (process.env.SEEDS || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number)) {
  { let t = sd * 7919 >>> 0; Math.random = () => { t = (t + 0x6D2B79F5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }   // 뽑기(Math.random)도 씨앗으로 고정 → 같은 판은 같은 결과(관문이 들쭉날쭉하지 않게)
  globalThis.__Q = { seed: String(sd), auto: '1' }; delete require.cache[require.resolve(path)]; const M = require(path); M.loadSave(); M.setSave(M.freshSave()); Object.assign(M.NUM, JSON.parse(process.env.OV || '{}'));
  for (let r = 0; r < 20; r++) {
    globalThis.__Q.seed = String(sd * 100 + r); M.newGame(); const G0 = M.G, farm = !!G0.farm, st = G0.st || M.SAVE.stage; let elite = 0;
    for (let i = 0; i < 30 * 300; i++) { M.update(1 / 30); const G = M.G; if (G.mobs.some(m => m.elite)) elite = 1; if (G.state === 'win' || G.state === 'lose') break; if (i % 15 === 0) M.botStep(); }
    const G = M.G; if (!farm) R.push({ st, win: G.state === 'win', t: G.t, wm: G.log.wallMin, bossT: G.log.bossT || 0, crisis: G.log.crisis || null, wave: G.wave, elite, last: !!G.log.lastStand, cards: G.log.cards });
    const S = M.SAVE; S.gold += 2 * Math.round(15 * Math.pow(1.3, S.stage - 1));
    while (S.gem >= 900) M.pullMerc(10); while (S.gem >= 100) M.pullMerc(1);
    for (const id of Object.keys(S.mercs)) { while (M.starMerc && M.starMerc(id)) {} while (M.upMerc(id)) {} }
    for (let k = 0; k < 50; k++) { const c = [['h', 'atkLv', M.heroUpCost(S.atkLv || 0)], ['h', 'wallLv', M.heroUpCost(S.wallLv || 0)], ...(M.TALENTS.some((t, i) => i > 1 && M.SAVE.tal.n >= t[4] && M.SAVE.tal.lv[i] < t[3]) ? [['t', 0, M.talCost() * 1.3]] : []), ...['weapon', 'armor', 'ring', 'neck'].filter(s => S.equip[s]).map(s => ['g', s, M.gearUpCost(S.equip[s])])].sort((a, b) => a[2] - b[2])[0];
      if (!c || S.gold < c[2]) break; if (c[0] === 'h') { if (!M.upHero(c[1])) break; } else if (c[0] === 't') { if (M.talRoll() < 0) break; } else if (!M.upGear(c[1])) break; }   // [12-20] 화면에 있는 길만: 영웅 훈련 · 재능 뽑기 · 장비 강화(장비 값은 물건으로 계산 — 전엔 레벨 숫자를 넣어 값이 없었음)
  }
}
const n = R.length, avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
const tAvg = avg(R.map(r => r.t)), win = R.filter(r => r.win).length / n, low50 = R.filter(r => r.wm < 0.5).length / n, clutch = R.filter(r => r.win && r.wm < 0.25).length / n;
const bossMed = med(R.filter(r => r.win).map(r => r.bossT)), w10 = R.filter(r => r.wave >= 10), crisis = w10.length ? w10.filter(r => r.crisis).length / w10.length : 0, w6 = R.filter(r => r.wave >= 6), elite = w6.length ? w6.filter(r => r.elite).length / w6.length : 0;
const bad = [];
if (tAvg < 90 || tAvg > 120) bad.push('① 한 판 평균 ' + tAvg.toFixed(0) + '초 — 90~120');
if (win < 0.55 || win > 0.85) bad.push('② 이김 ' + Math.round(win * 100) + '% — 55~85%');
if (low50 < 0.4) bad.push('③ 성벽 50% 아래 판 ' + Math.round(low50 * 100) + '% — 40% 이상');
if (clutch < 0.1) bad.push('④ 아슬아슬하게 이긴 판 ' + Math.round(clutch * 100) + '% — 10% 이상');
if (bossMed < 20 || bossMed > 45) bad.push('⑤ 보스전 가운데값 ' + bossMed.toFixed(0) + '초 — 20~45');
const early = R.filter(r => r.st >= 2 && r.st <= 6), earlyHit = early.length ? early.filter(r => r.wm < 0.85).length / early.length : 0;
if (earlyHit < 0.3) bad.push('⑧ 초반(st2~6) 성벽 85% 아래로 맞은 판 ' + Math.round(earlyHit * 100) + '% — 30% 이상(처음 하는 사람도 첫 판부터 떨려야)');
if (crisis < 1) bad.push('⑥ 위기 사건 ' + Math.round(crisis * 100) + '% — 100%');
if (elite < 1) bad.push('⑦ 정예 습격 ' + Math.round(elite * 100) + '% — 100%');
const by = st => { const a = R.filter(r => r.st === st); if (!a.length) return ''; return 'st' + st + ' 이김 ' + a.filter(r => r.win).length + '/' + a.length + ' · 성벽 최저 ' + Math.round(avg(a.map(r => r.wm)) * 100) + '% · ' + avg(a.map(r => r.t)).toFixed(0) + '초'; };
console.log('스릴 관문 · 한 판 ' + tAvg.toFixed(0) + '초 · 이김 ' + Math.round(win * 100) + '% · 50%아래 ' + Math.round(low50 * 100) + '% · 아슬아슬 ' + Math.round(clutch * 100) + '% · 보스전 ' + bossMed.toFixed(0) + '초 · 위기 ' + Math.round(crisis * 100) + '% · 정예 ' + Math.round(elite * 100) + '% · 결사 ' + R.filter(r => r.last).length + '판 · 카드 ' + med(R.map(r => r.cards)));
console.log(' 도전 판 ' + n + '개 · ' + [...new Set(R.map(r => r.st))].sort((a, b) => a - b).map(by).filter(Boolean).join(' | '));
if (n < 20) bad.push('도전 판이 ' + n + '개뿐 — 20개 이상이어야 잼');
if (process.env.V) R.forEach(r => console.log('  st' + r.st, r.win ? '승' : '패', r.t.toFixed(0) + '초', '벽' + Math.round(r.wm * 100) + '%', '파동' + r.wave, '보스' + r.bossT.toFixed(0), r.crisis, r.last ? '결사' : ''));
bad.forEach(b => console.log(' ✗', b)); console.log(bad.length ? '막힘' : '통과'); process.exit(bad.length ? 1 : 0);
