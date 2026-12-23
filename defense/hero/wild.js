'use strict';
/* 싸울 때마다 다른 일: 힘의 폭주 · 돌파의 기세 · 축복 · 돌발 사건 · 현상수배 */
const fair = () => G.trial || G.dun && G.dun.k === 'arena'; // 점수를 겨루는 곳에서는 모두 똑같이
/* ── 축복 아홉. 다섯 판마다 셋 가운데 하나. 다음 축복까지 이어진다 ── */
const BLS = [['연쇄 베기', '크게 벨 때 칼바람이 하나 더', 'r8'], ['바람 걸음', '베는 속도 +30%', 'r5'], ['맞받기 달인', '맞받기 피해 +50%', 'r1'], ['불씨 검', '크게 벨 때 불이 터져요', 'gem2'], ['얼음 갑옷', '받는 피해 -25%', 'gem0'], ['번개 부름', '기술이 25% 빨리 돌아와요', 'gem1'], ['황금 손', '이긴 금화 +60%', 'gold'], ['피의 잔', '벨 때마다 체력이 차요', 'r4'], ['거인 사냥', '보스 피해 +40%', 'r7']];
const bl = i => S.bl === i && !fair() ? 1 : 0;
function blDraw() { const L = BLS.map((_, i) => i).filter(i => i !== S.bl), q = []; while (q.length < 3) q.push(L.splice(Math.random() * L.length | 0, 1)[0]); return q; }
function blPick(i, au) { S.bl = i; S.blQ = 0; S.blN = (S.blN || 0) + 1; save(); if (!au) { snd('up', .5, 1.1); UI.flash = .4; } toast('축복: ' + BLS[i][0] + '. ' + BLS[i][1]); }
/* 맡기기 때는 창 없이 저절로 고른다. 직접 할 때만 묻는다 */
function blAsk(st) { if (!S.blQ) return false; if (S.auto) { blPick(pick(S.blQ), 1); return false; } UI.w2 = st; open('bless'); return true; }
/* ── 돌파의 기세 · 폭주 ── */
const mzX = () => S.mz > 0 && stg() ? .7 : 1, wGold = st => (1 + .6 * (S.bl === 6)) * (S.mz > 0 ? 1.5 : 1) * (G.ev && G.ev.k === 2 ? 1.5 : 1), RGM = 9;
const wAtk = m => (G.rage > 0 ? 2 : 1) * (m.boss && bl(8) ? 1.4 : 1), wSpd = () => (G.rage > 0 ? 1.6 : 1) * (1 + .3 * bl(1));
function rgAdd(n) { if (fair() || G.rage > 0) return; S.rg = Math.min(RGM, (S.rg || 0) + n); if (S.rg >= RGM) later(.7, rageGo); }
function rageGo() { if (G.rage > 0 || (S.rg || 0) < RGM || G.st !== 'fight') return; S.rg = 0; G.rage = 8; G.slow = .3; G.shake = 30; G.tint = ['255,90,60', .5]; say('힘의 폭주!', 1.2, '#ff8a5a', 1.15); rayb('#ff7a4a', P.X, P.Y - 100, 700, .8); FX.push({ k: 'ring', X: P.X, Y: P.Y - 60, r: 420, c: '#ff7a4a', l: .5, m: .5 }); snd('big', .6, 1.2); buzz(60); alive().forEach(m => { m.vx = m.boss ? 120 : 420; m.stun = Math.max(m.stun, .5); }); }
function wStrike(big, X, Y, L) { if (bl(7)) heal(.006); if (!big) return; if (bl(0)) later(.12, () => { FX.push({ k: 'moon', i: 0, X: X + 130, Y: Y - 100, w: 380, vx: 1100, l: .28, m: .28, a: .1 }); alive().slice(0, 6).forEach(m => dmg(m, 210)); }); if (bl(3) && L[0]) { const m = L[0]; cel('fire', m.X + m.kx, m.Y + 12, 280, { l: .5 }); alive().filter(o => Math.abs(o.X - m.X) < 220).forEach(o => dmg(o, 190)); } }
/* ── 돌발 사건 ── */
const EVN = ['몬스터 떼가 끼어들어요!', '동료 총공격!', '금화 비가 내려요!'];
function evTry() { if (fair() || G.dun || S.st < 6 || G.ev || G.wave >= G.nw || Math.random() > .16) return; const k = Math.random() * 3 | 0; G.ev = { k, t: 5, n: 0 }; later(.5, () => { G.ban = { t: 1.2, n: EVN[k] }; snd('win', .3, 1.3); }); if (k === 0) for (let i = 0; i < 7; i++) { const m = mob(pick(['gobl', 'slime', 'bat']), 560 + i % 4 * 80, GY - 180 + i * 62, { ox: 420 + i * 30 }); m.h *= .74; m.z *= .74; m.hp = m.max = m.show = Math.round(m.hp * .3); m.mini = 1; m.dm = .4; MO.push(m); } }
function wild(dt) {
  if (G.rage > 0) { G.rage = Math.max(0, G.rage - dt); if (Math.random() < dt * 26) FX.push({ k: 'bitp', n: 'fire', q: 0, X: P.X + rnd(-50, 60), Y: P.Y - rnd(0, 40), vx: rnd(-60, 60), vy: rnd(-520, -240), a: 0, va: 0, s: rnd(.2, .5), l: .6, m: .6, g: -100 }); }
  if (bl(5)) SK.forEach(s => s.t = Math.max(0, s.t - dt * .33));
  const e = G.ev; if (!e || e.t <= 0 || G.st !== 'fight') return; e.t -= dt; e.n -= dt;
  if (e.k === 1 && e.n <= 0) { e.n = .85; e.i = ((e.i || 0) + 1) % Math.max(1, allies()); cast(e.i, .5); }
  if (e.k === 2 && e.n <= 0) { e.n = .1; const X = rnd(260, 800), Y = GY + rnd(-140, 180); FX.push({ k: 'coin', X, Y: Y - 620, vx: rnd(-30, 30), vy: 260, l: 1.1, m: 1.1, gy: Y }); }
}
/* 기사 둘레의 폭주 불빛 */
let RGL = null; function rageA() { if (!(G.rage > 0)) return; const r = 200 + 16 * Math.sin(G.t * 14), a = Math.min(1, G.rage * 2); x.globalAlpha = .6 * a; x.drawImage(RGL || (RGL = mk(128, 128, g => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, '#ff7a2c'); q.addColorStop(.45, 'rgba(255,60,30,.75)'); q.addColorStop(1, 'rgba(255,30,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })), P.X - r, P.Y - 110 - r * 1.15, r * 2, r * 2.3); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4 * a; x.drawImage(glow('#ff5a2c'), P.X - r, P.Y - 110 - r * 1.15, r * 2, r * 2.3); x.globalAlpha = .5 * a; x.drawImage(glow('#ffc04a'), P.X - r * .7, P.Y - 50 - r * .5, r * 1.4, r); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
function rageBar(by) { if (fair() || S.best < 2) return; const X = 262, Y = by - 41, w = 330, on = G.rage > 0, p = on ? G.rage / 8 : (S.rg || 0) / RGM; const by_ = by - 34; if (on || p > .85) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 + .3 * Math.sin(G.t * 9); x.drawImage(glow('#ff5a2c'), 330, by_ - 80, 160, 160); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } const [mx] = bigBar('brage', 356, by_, 340, p, p, on ? '#ffe27a' : '#ffb06a', on ? '#ff6a1c' : '#e0451c'); tx(on ? '폭주 중!' : (S.rg || 0) + ' / ' + RGM, mx, by_ + 1, 22, '#fff'); }
function wildHud(T) { if (fair() || G.st === 'win') return; let X = 60; const Y = T + 240; if (S.bl >= 0) { x.globalAlpha = .92; ic(BLS[S.bl][2], X, Y, 58); X += 66; } if (S.mz > 0 && stg()) { ic('atk', X, Y, 56); tx(S.mz + '판', X, Y + 34, 24, YE); } x.globalAlpha = 1; }
/* ── 현상수배: 하루 세 번. 저절로 받는다 ── */
const WTL = ['slime', 'gobl', 'bat', 'skel', 'bow', 'knight', 'dino'], WTN = 30;
function wtD() { const d = TD(); if (!S.wt || S.wt.d !== d) S.wt = { d, n: 0, c: 0, id: WTL[Math.min(WTL.length - 1, 2 + (S.best / 8 | 0)) * Math.random() | 0] }; return S.wt; }
function wtKill(m) { if (!stg() || m.boss) return; const w = wtD(); if (w.n >= 3 || m.id !== w.id) return; if (++w.c < WTN) return; w.c = 0; w.n++; const g = idleG(20); S.gold += g; S.dia += 10; let id = w.id; while (id === w.id) id = WTL[Math.random() * Math.min(WTL.length, 3 + (S.best / 8 | 0)) | 0]; w.id = id; toast('수배 끝! 금화 ' + fmt(g) + ', 다이아 10'); snd('coin', .5); save(); }
function wildSheets() {
  if (UI.s === 'bless') { const L = S.blQ || []; if (!L.length) { UI.s = ''; return; } sheet('축복을 골라요', 850, (X, Y, w) => { tl('다음 축복까지 다섯 판 동안 이어져요', W / 2, Y + 10, 32, '#dbe8ff', 'center'); L.forEach((i, n) => { const y = Y + 52 + n * 208; at(W / 2, y + 94, (PR === 'bl' + n ? .95 : 1) * pp(.1 + n * .08), () => { sl('row', -w / 2 + 34, -94, w - 68, 188); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow('#6fb4ff'), -w / 2 + 34, -110, 220, 220); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; ic(BLS[i][2], -w / 2 + 144, Math.sin(UI.t * 3 + n) * 4, 124); tb(BLS[i][0], -w / 2 + 240, -28, 48, YE, 'left', 380); tl(BLS[i][1], -w / 2 + 240, 32, 31, '#fff', 'left', 390); }); hit('bl' + n, X + 34, y, w - 68, 188, () => { blPick(i); UI.s = ''; if (UI.w2) start(UI.w2); }); }); }, []); }
  else if (UI.s === 'wild') { const w = wtD(); sheet('오늘의 사건', 1010, (X, Y, sw) => {
    const row = (y, h, f) => { sl('row', X + 34, y, sw - 68, h); f(X + 34, y, h); };
    row(Y, 220, (a, y) => { x.drawImage(icon(w.id), a + 24, y + 30, 160, 160); tb('현상수배: ' + MNAME[w.id], a + 210, y + 44, 40, '#fff', 'left', 420); tl('서른 마리를 잡으면 금화와 다이아 10', a + 210, y + 92, 28, '#dbe8ff', 'left', 420); if (w.n < 3) { pgauge(a + 210, y + 122, 400, 26, w.c, WTN, '#8dff9e', '#2fc46a'); tb(w.c + ' / ' + WTN, a + 410, y + 136, 26); } tl(w.n >= 3 ? '오늘 것은 모두 끝냈어요' : '오늘 ' + w.n + ' / 3번 끝냄', a + 210, y + 182, 28, YE, 'left'); });
    row(Y + 234, 180, (a, y) => { if (S.bl >= 0) { ic(BLS[S.bl][2], a + 104, y + 90, 116); tb('축복: ' + BLS[S.bl][0], a + 210, y + 62, 40, '#fff', 'left', 420); tl(BLS[S.bl][1], a + 210, y + 114, 29, GRN, 'left', 420); } else { ic('lock', a + 104, y + 90, 90); tb('축복', a + 210, y + 62, 40, '#fff', 'left'); tl('다섯 판을 깰 때마다 하나를 골라요', a + 210, y + 114, 29, '#dbe8ff', 'left', 420); } });
    row(Y + 428, 160, (a, y) => { ic('sk', a + 104, y + 80, 100); tb('힘의 폭주 ' + (S.rg || 0) + ' / ' + RGM, a + 210, y + 52, 38, '#ffb08a', 'left', 420); tl('아홉 번 맞받으면 8초 동안 두 배로 세져요', a + 210, y + 102, 27, '#dbe8ff', 'left', 420); });
    row(Y + 602, 130, (a, y) => { ic('atk', a + 104, y + 65, 86); tb(S.mz > 0 ? '돌파의 기세 ' + S.mz + '판 남음' : '돌파의 기세', a + 210, y + 42, 36, YE, 'left', 420); tl('관문을 뚫으면 세 판 동안 적이 약해져요', a + 210, y + 88, 27, '#dbe8ff', 'left', 420); }); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]); }
}
