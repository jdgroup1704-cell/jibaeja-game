'use strict';
/* 싸울 때마다 다른 일: 힘의 폭주 · 돌파의 기세 · 축복 · 돌발 사건 · 현상수배 */
const fair = () => G.trial || G.dun && G.dun.k === 'arena'; // 점수를 겨루는 곳에서는 모두 똑같이
/* ── 축복 아홉. 다섯 판마다 셋 가운데 하나. 다음 축복까지 이어진다 ── */
const BLS = [['연쇄 베기', '크게 벨 때 한 번 더 베요', 'r8'], ['바람 걸음', '베는 속도 +30%', 'r5'], ['맞받기 달인', '맞받기 피해 +50%', 'r1'], ['불씨 검', '크게 벨 때 불이 터져요', 'gem2'], ['얼음 갑옷', '받는 피해 -25%', 'gem0'], ['번개 부름', '기술이 25% 빨리 돌아와요', 'gem1'], ['황금 손', '이긴 금화 +60%', 'gold'], ['피의 잔', '벨 때마다 체력이 차요', 'r4'], ['거인 사냥', '보스 피해 +40%', 'r7']];
const bl = i => S.bl === i && !fair() ? 1 : 0;
function blDraw() { const L = BLS.map((_, i) => i).filter(i => i !== S.bl), q = []; while (q.length < 3) q.push(L.splice(Math.random() * L.length | 0, 1)[0]); return q; }
function blPick(i, au) { S.bl = i; S.blQ = 0; S.blN = (S.blN || 0) + 1; save(); if (!au) { snd('up', .5, 1.1); UI.flash = .4; } toast('축복: ' + BLS[i][0] + '. ' + BLS[i][1]); }
/* 싸움이 이어질 때는 창 없이 저절로, 지도에서 판을 고를 때는 묻는다 */
function blAsk(st) { if (!S.blQ) return false; UI.w2 = st; open('bless'); UI.b0 = UI.t; return true; }
/* ── 돌파의 기세 · 폭주 ── */
const mzX = () => S.mz > 0 && stg() ? .7 : 1, wGold = st => (1 + .6 * (S.bl === 6)) * (S.mz > 0 ? 1.5 : 1) * (G.ev && G.ev.k === 2 ? 1.5 : 1);
const wAtk = m => (G.vul > 0 ? 1.2 : 1) * (G.rage > 0 ? 2 : 1) * (m.boss && bl(8) ? 1.4 : 1) * htA(m) * nmA(m), wSpd = () => (G.rage > 0 ? 1.6 : 1) * (1 + .3 * bl(1));
function wStrike(big, X, Y, L, K = 1) { if (bl(7)) heal(.006); if (!big) return; if (bl(0)) later(.12, () => { FX.push({ k: 'moon', i: 0, X: X + 130 * P.dir, Y: Y - 100, f: P.dir < 0, w: 380, vx: 1100 * P.dir, l: .28, m: .28, a: .1 }); near(6).forEach(m => dmg(m, 210 * K)); }); if (bl(3) && L[0]) { const m = L[0]; cel('fire', m.X + m.kx, m.Y + 12, 280, { l: .5 }); alive().filter(o => Math.abs(o.X - m.X) < 220).forEach(o => dmg(o, 190 * K)); } }
/* ── 돌발 사건 ── */
const EVN = ['몬스터 떼가 끼어들어요!', '동료 총공격!', '금화 비가 내려요!'];
function evTry() { if (fair() || G.dun || S.st < 3 || G.ev || G.wave < 2 || G.wave >= G.nw || Math.random() > .32) return; const k = Math.random() * 3 | 0; G.ev = { k, t: 5, n: 0 }; later(.5, () => { if (tn3('ev' + k, 2)) G.ban = { t: 1.8, n: EVN[k] }; snd('win', .3, 1.3); }); if (k === 0) for (let i = 0; i < 7; i++) { const m = mob(pick(['gobl', 'slime', 'bat']), 560 + i % 4 * 80, GY - 180 + i * 62, { ox: 420 + i * 30 }); m.h *= .74; m.z *= .74; m.hp = m.max = m.show = Math.round(m.hp * .3); m.mini = 1; m.dm = .4; MO.push(m); } }
function wild(dt) {
  stealT(dt);
  if (G.rage > 0) { G.rage = Math.max(0, G.rage - dt); if (Math.random() < dt * 26) FX.push({ k: 'bitp', n: 'fire', q: 0, X: P.X + rnd(-50, 60), Y: P.Y - rnd(0, 40), vx: rnd(-60, 60), vy: rnd(-520, -240), a: 0, va: 0, s: rnd(.2, .5), l: .6, m: .6, g: -100 }); }
  if (bl(5)) SK.forEach(s => s.t = Math.max(0, s.t - dt * .33));
  const e = G.ev; if (!e || e.t <= 0 || G.st !== 'fight') return; e.t -= dt; e.n -= dt;
  if (e.k === 1 && e.n <= 0) { e.n = .85; e.i = ((e.i || 0) + 1) % Math.max(1, allies()); cast(e.i, .5); }
  if (e.k === 2 && e.n <= 0) { e.n = .1; const X = rnd(260, 800), Y = GY + rnd(-140, 180); FX.push({ k: 'coin', X, Y: Y - 620, vx: rnd(-30, 30), vy: 260, l: 1.1, m: 1.1, gy: Y }); }
}
/* 기사 둘레의 폭주 불빛 */
let RGL = null; function rageA() { if (!(G.rage > 0)) return; const r = 200 + 16 * Math.sin(G.t * 14), a = Math.min(1, G.rage * 2); x.globalAlpha = .6 * a; x.drawImage(RGL || (RGL = mk(128, 128, g => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, '#ff7a2c'); q.addColorStop(.45, 'rgba(255,60,30,.75)'); q.addColorStop(1, 'rgba(255,30,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })), P.X - r, P.Y - 110 - r * 1.15, r * 2, r * 2.3); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4 * a; x.drawImage(glow('#ff5a2c'), P.X - r, P.Y - 110 - r * 1.15, r * 2, r * 2.3); x.globalAlpha = .5 * a; x.drawImage(glow('#ffc04a'), P.X - r * .7, P.Y - 50 - r * .5, r * 1.4, r); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
function wildHud(T) { if (CMO || fair() || G.st === 'win') return; let X = 60; const Y = T + 240; if (S.bl >= 0) { x.globalAlpha = .92; ic(BLS[S.bl][2], X, Y, 58); X += 66; } if (S.mz > 0 && stg()) { ic('atk', X, Y, 56); tx(S.mz + '판', X, Y + 34, 24, YE); } x.globalAlpha = 1; }
/* ── 현상수배: 하루 세 번. 저절로 받는다 ── */
const WTL = ['slime', 'gobl', 'bat', 'skel', 'bow', 'knight', 'dino'], WTN = 30;
function wtD() { const d = TD(); if (!S.wt || S.wt.d !== d) S.wt = { d, n: 0, c: 0, id: WTL[Math.min(WTL.length - 1, 2 + (S.best / 8 | 0)) * Math.random() | 0] }; return S.wt; }
function wtKill(m) { if (!stg() || m.boss) return; const w = wtD(); if (w.n >= 3 || m.id !== w.id) return; if (++w.c < WTN) return; w.c = 0; w.n++; const g = idleG(20); S.gold += g; S.dia += 10; let id = w.id; while (id === w.id) id = WTL[Math.random() * Math.min(WTL.length, 3 + (S.best / 8 | 0)) | 0]; w.id = id; toast('수배 끝! 금화 ' + fmt(g) + ', 다이아 10'); snd('coin', .5); save(); }
function wildSheets() {
  if (UI.s === 'bless') { const L = S.blQ || []; if (!L.length) { UI.s = ''; return; } const bs_ = Math.ceil(7 - (UI.t - (UI.b0 || 0))); if (bs_ <= 0) { blPick(pick(L), 1); UI.s = ''; if (UI.w2) start(UI.w2); return; } sheet('축복을 골라요', 850, (X, Y, w) => { tl('다섯 판 동안 이어져요. ' + bs_ + '초 뒤 저절로 골라요', W / 2, Y + 10, 32, '#dbe8ff', 'center'); L.forEach((i, n) => { const y = Y + 52 + n * 208; at(W / 2, y + 94, (PR === 'bl' + n ? .95 : 1) * pp(.1 + n * .08), () => { sl('row', -w / 2 + 34, -94, w - 68, 188); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow('#6fb4ff'), -w / 2 + 34, -110, 220, 220); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; ic(BLS[i][2], -w / 2 + 144, Math.sin(UI.t * 3 + n) * 4, 124); tb(BLS[i][0], -w / 2 + 240, -28, 48, YE, 'left', 380); tl(BLS[i][1], -w / 2 + 240, 32, 31, '#fff', 'left', 390); }); hit('bl' + n, X + 34, y, w - 68, 188, () => { blPick(i); UI.s = ''; if (UI.w2) start(UI.w2); }); }); }, []); }
  else if (UI.s === 'wild') { const w = wtD(); sheet('오늘의 사건', 1000, (X, Y, sw) => {
    /* 72판: 같은 칸 넷을 쌓지 않고, 현상수배 그림 한 장과 그 밑에 물건 셋(챗GPT 12-29: 「똑같은 직사각형 칸 네 개가 되풀이돼 코드 같다」) */
    const pw = sw - 72, ph = 300, x0 = X + 36, y0 = Y - 24, done = w.n >= 3; dkAdd(x0, y0, pw, ph); at(x0 + pw / 2, y0 + ph / 2, 1, () => { x.save(); x.beginPath(); x.rect(-pw / 2, -ph / 2, pw, ph); x.clip(); wyBg(pw, ph); x.restore(); });
    ghost(w.id, x0 + pw - 150, y0 + ph - 26, HG[w.id] > 240 ? 230 : 210, -1, UI.t, 1, 1, 0); sl('picf', x0 - 8, y0 - 8, pw + 16, ph + 16); if (done) ic('p_ok', x0 + pw - 70, y0 + 66, 84);
    fgT('현상수배', x0 + 26, y0 + 50, 33); tb(MNAME[w.id], x0 + 28, y0 + 112, 58, '#fff', 'left', 340); tb('서른 마리 잡으면', x0 + 28, y0 + 168, 33, '#fff', 'left', 340); ic('gold', x0 + 288, y0 + 168, 46); dia(x0 + 334, y0 + 167, 18); tb('10', x0 + 358, y0 + 169, 33, '#bff2ff', 'left');
    if (!done) { pgauge(x0 + 36, y0 + 206, 330, 28, w.c, WTN, '#8dff9e', '#2fc46a'); tb(w.c + ' / ' + WTN, x0 + 201, y0 + 221, 29); } tb(done ? '오늘 것은 모두 끝냈어요' : '오늘 ' + w.n + ' / 3번', x0 + 28, y0 + 264, 31, YE, 'left', 340);
    const bl = S.bl >= 0 ? BLS[S.bl] : 0, cw = pw / 3; [[bl ? 5 : 0, bl ? bl[2] : 'lock', bl ? bl[0] : '축복', bl ? bl[1] : '다섯 판마다 하나를 골라요', bl], [3, 'sk', '내 편 ' + POW.length + ' / 3', '「내 편」에서 셋을 골라요', 1], [S.mz > 0 ? 6 : 0, 'atk', S.mz > 0 ? '기세 ' + S.mz + '판' : '돌파의 기세', '관문을 뚫으면 세 판 동안 적이 약해져요', S.mz > 0]].forEach(([q, i, n, d, on], j) => { const cx = x0 + cw * (j + .5), cy = y0 + ph + 140; qfr(q, cx, cy, 168); x.globalAlpha = on ? 1 : .6; ic(i, cx, cy - 2, 112); x.globalAlpha = 1; tb(n, cx, cy + 136, 36, '#fff', 'center', cw - 8); lines(d, cx, cy + 184, 30, 36, cw - 18, INK, 3); }); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]); }
}
