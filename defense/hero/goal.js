'use strict';
/* 32판(12-25, 챗GPT와 상의): 싸움 화면의 「다음 목표 한 줄」과 「바로 강화 단추」
   잰 것(kit/first10.py, 31판): 빼앗기만 누르고 강화를 안 누른 손님은 102~114초에 1-3 에서 지고 10분에 1-4. 판 사이마다 강화한 손님은 10분 동안 안 지고 2-9.
   강화는 23~25초부터 할 수 있었지만 다른 탭에 있었고, 하라고 알리는 것은 붉은 점뿐이었다.
   다른 게임 셋(버섯커, 레전드 오브 슬라임, 블레이드 키우기)은 목표 한 줄과 키우는 단추가 싸움 화면에 늘 있다(처음10분_나란히재기_1225.md).
   자리: 체력 막대 바로 위. 빼앗기 단추의 왼쪽이 목표 줄, 오른쪽이 강화 단추. 빼앗을 기회나 막을 기회가 뜨면 둘 다 흐려져 빼앗기 단추만 밝다(챗GPT: 그 순간 볼 곳은 하나).
   위쪽 판 이름 밑은 알림 글, 대장 체력 막대, 축복 그림이 이미 쓰고 있어 못 씀. 첫 판에는 없다(첫 판은 빼앗기 하나만 가르친다). 첫 승리 뒤부터 */

/* ── 목표: [종류, 채울 수, 금화 몫, 다이아] 처음 열한 가지는 차례가 정해져 있다. 키우는 일과 나아가는 일이 번갈아 온다
   (버섯커: 램프 N번과 적 5마리, 슬라임: 공격 강화 5번 → 10번 → 장비 뽑기). 차례는 챗GPT 안에서 「강화 누적」 둘만 받는 때를 재서 옮겼다:
   강화 25번을 1-5 와 공짜 금화 뒤에 두면 이미 차 있어 받는 때가 몰렸고(166, 171, 172초) 그 뒤 1-10 관문까지 107초가 비었다 → 25번을 1-5 앞으로 옮기고 1-10 앞에 60번을 더함 ── */
const GQL = [['up', 3, 1, 0], ['st', 2, 1, 0], ['up', 10, 1, 0], ['sk', 1, 1, 0], ['st', 3, 1, 0], ['pull', 1, 1, 0], ['up', 25, 1, 0], ['st', 5, 2, 10], ['fast', 1, 2, 10], ['up', 60, 1, 0], ['st', 10, 2, 20]];
let GQG = 36, /* 목표 하나의 금화 바탕(그 판의 금화 배수를 곱한다). 한 판을 처음 깨면 116~190 을 버니 그 0.3판치쯤. 한 판치로 하면 처음 5분의 금화가 두 배를 넘어 난이도가 바뀐다 */ GQE = .5, /* 열한 가지 뒤의 끝없는 목표는 그 절반 */ GQW = 6; /* 다 된 목표를 이만큼(초) 안 누르면 저절로 받는다: 안 누르는 손님에게서 안내가 멈추지 않게 */
const upT = () => S.up.atk + S.up.hp + S.up.sk + S.up.crit, skT = () => Object.values(S.skl || {}).reduce((a, b) => a + b, 0), skCan = () => (S.sks || []).some(v => v >= 0 && S.sp >= skC(v));
const gqD = () => S.goal || (S.goal = { i: S.best > 10 ? GQL.length : 0, n: 0, w: 0 });
/* 끝없는 목표: 다음 판 깨기 → 강화 10번 → (기술 책이 모였으면) 기술 하나 키우기. 막혀서 앞 판을 도는 동안에는 「다음 판」 대신 키우는 목표를 보인다
   (잰 값: 목표가 「관문 깨기」에 머문 채 10분 동안 새것이 없었고, 40분에 기술 책 340~380권이 안 쓰인 채 남았다) */
function gqCur() {
  const q = gqD(); if (q.i < GQL.length) return GQL[q.i]; const r = (q.i - GQL.length) % 3; let k = q.k;
  if (!(k && q.n) || k === 'st' && S.fm) { k = r === 0 && !S.fm ? 'st' : r === 2 && skCan() ? 'sk' : 'up'; q.k = k; q.n = k === 'st' ? S.best : k === 'sk' ? skT() + 1 : (Math.floor(upT() / 10) + 1) * 10; }
  return [k, q.n, GQE, 0, k === 'up' ? 10 : 1];
}
const gqN = g => g[4] || (g[0] === 'st' ? 1 : g[1]), gqV = g => { const [k, n, , , e] = g; return k === 'up' ? e ? cl(upT() - (n - e), 0, e) : Math.min(n, upT()) : k === 'st' ? (S.best > n ? 1 : 0) : k === 'sk' ? e ? (skT() >= n ? 1 : 0) : Math.min(n, skT()) : k === 'pull' ? Math.min(n, S.gn || 0) : Math.min(n, S.fqT || 0); }, gqOk = g => gqV(g) >= gqN(g);
const gqT = ([k, n, , , e]) => k === 'up' ? '강화 ' + (e || n) + '번' : k === 'st' ? SN_(n) + (kd(n) === 'B' ? ' 보스' : kd(n) === 'W' ? ' 관문' : '') + ' 깨기' : k === 'sk' ? '기술 하나 키우기' : k === 'pull' ? '장비 한 번 뽑기' : '공짜 금화 받기';
const gqG = g => Math.round(GQG * g[2] * foe(Math.max(1, Math.min(S.best, g[0] === 'st' ? g[1] + 1 : S.best))).g);
/* 좁은 칸에 넣는 수: 다섯 글자 안팎으로 */
const gqF = n => n < 1e4 ? Math.round(n).toLocaleString() : n < 1e6 ? (n / 1e4).toFixed(1) + '만' : n < 1e8 ? Math.round(n / 1e4) + '만' : n < 1e10 ? (n / 1e8).toFixed(1) + '억' : n < 1e12 ? Math.round(n / 1e8) + '억' : n < 1e14 ? (n / 1e12).toFixed(1) + '조' : fmt(n);
/* 처음 열한 가지를 하는 동안은 붉은 점을 목표가 가리키는 곳에만 둔다(31판은 첫 승리 직후 붉은 점이 여섯 군데였다) */
const gqTut = () => gqD().i < GQL.length, gqAim = () => ({ sk: 'nskill', pull: 'nshop', fast: 'fst' })[gqCur()[0]], gqDot = id => !gqTut() || !gqOk(gqCur()) && gqAim() === id;
/* 덜 끝난 목표를 누르면 그 일을 하는 곳으로 간다 */
function gqGo() { const g = gqCur(), k = g[0]; snd('tap', .4); if (S.best <= 12) lg('목표 누름', gqT(g)); plog('p', (S.goal || {}).i || 0); if (k === 'sk') { UI.p = 'skill'; UI.t = 0; } else if (k === 'pull') { UI.p = 'shop'; UI.sh = 0; UI.t = 0; } else if (k === 'fast') open('fast'); else if (k === 'up') { G.qkP = 4; toast(canUp() ? '오른쪽 강화 단추를 눌러요' : '금화가 모이면 강화 단추가 빛나요'); } else toast(S.fm ? '강화한 뒤 다시 도전해요' : SN_(g[1]) + ' 까지 이기며 나아가요'); }
function gqGet(au) {
  const q = gqD(), g = gqCur(); if (G.gqF && G.gqF.t < .6) return 0;   /* 방금 받은 직후의 누름은 버린다: 저절로 받기와 손이 겹쳐 다음 목표의 화면으로 넘어가지 않게 */
  if (!gqOk(g)) return au ? 0 : gqGo(); const gold = gqG(g), d = g[3] || 0; S.gold += gold; S.dia += d; q.i++; q.n = 0; q.k = ''; q.w = 0; S.gqN = (S.gqN || 0) + 1; G.gqF = { t: 0, gold, d }; snd('coin', .5); if (d) buzz(30);
  if (q.i <= GQL.length) lg('목표', q.i + (au ? ' 저절로' : ' 누름')); plog('g', [q.i, au ? 1 : 0]); if (g[0] === 'fast') toast('게임을 꺼 둬도 금화가 쌓여요. 8시간까지'); save(); return 1;
}

/* ── 바로 강화: 살 수 있는 것 가운데 금화 값에 견줘 전투력이 가장 많이 오르는 것 하나. 한 번 누르면 한 칸, 누르고 있으면 이어서 ──
   (챗GPT는 넷째부터 「살 수 있는 만큼」을 권했다가 거둠: 슬라임과 블레이드 모두 단추 한 번에 한 단계였고, 금화를 한꺼번에 다 쓰면 고를 틈이 없다) */
const qkL = () => Object.keys(UP).filter(q => upG(q) > 0).sort((a, b) => upG(b) / cost(b) - upG(a) / cost(a)), qkK = () => { const L = qkL(); return L.find(q => S.gold >= cost(q)) || L[0]; }, qkOn = () => S.best > 1 && HN() && canUp();
function qkBuy(rep) {
  const k = qkK(); if (!k) return 0; const c = cost(k); if (S.gold < c) { if (!rep) { snd('no', .3); toast('금화가 ' + fmt(c - S.gold) + ' 모자라요'); } return 0; }
  const d = pwUp(() => { S.gold -= c; S.up[k]++; dqi('u'); }); snd('up', .45, rnd(1, 1.12)); UI.up[k] = .45; UI.pwz = 1; G.qkF = { t: 0, d, k }; G.qkP = 0; S.qkN = (S.qkN || 0) + 1; if (S.qkN <= 3) lg('강화 단추', UP[k].n), plog('q', k); return 1;
}
const qkFit = (cs, gs) => { x.font = '30px B,G'; return 112 + x.measureText(cs).width + 6 + x.measureText(gs).width <= GQW_ - 18; };
function qkGo() { if (G.qkU) { G.qkU = 0; return; } qkBuy(0); }

/* ── 그리기 ── */
let GQ0 = 0, GQH = 0, GQR = 0; const GQX = 10, GQW_ = 312, GQH_ = 98, QKX = W - 10 - 312;
const gqTri = (X, Y, a) => { x.fillStyle = NAVY; x.beginPath(); x.moveTo(X - 34, Y - 44 - a); x.lineTo(X + 34, Y - 44 - a); x.lineTo(X, Y + 10 - a); x.closePath(); x.fill(); x.fillStyle = '#ffe14a'; x.beginPath(); x.moveTo(X - 23, Y - 38 - a); x.lineTo(X + 23, Y - 38 - a); x.lineTo(X, Y - a); x.closePath(); x.fill(); };
const gqBusy = () => G.st === 'fight' && (sigs().length > 0 || G.grd && !G.grd.on) || !!G.cut;
function gqHud(by) {
  if (S.best < 2 || UI.s === 'win' || !HN()) return; const dt = cl(UI.t - GQ0, 0, .1); GQ0 = UI.t;
  const busy = gqBusy(), al = busy ? .38 : 1, Y = by - 150, w = GQW_, h = GQH_;
  /* 목표 줄 */
  { const q = gqD(); let g = gqCur(), ok = gqOk(g); if (ok && !busy) { q.w = (q.w || 0) + dt; if (q.w > GQW) { gqGet(1); g = gqCur(); ok = gqOk(g); } } const v = gqV(g), n = gqN(g), X = GQX, gold = gqF(gqG(g)), d = g[3] || 0;
    x.globalAlpha = al; if (ok && !busy) { const r = 150 + 14 * Math.sin(UI.t * 6); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow('#ffd84a'), X + w / 2 - r * 1.3, Y + h / 2 - r * .62, r * 2.6, r * 1.24); x.globalAlpha = al; x.globalCompositeOperation = 'source-over'; }
    at(X + w / 2, Y + h / 2, PR === 'gq' ? .94 : ok && !busy ? 1 + .028 * Math.sin(UI.t * 7) : 1, () => {
      x.translate(-w / 2, -h / 2); sl(ok ? 'red' : 'pill', 0, 0, w, h);
      if (ok) { tb('받기', 30, h / 2 - 2, 42, '#fff', 'left'); ic('gold', 136, h / 2 - 2, 44); const gw = tb(gold, 162, h / 2 - 1, 32, YE, 'left'); if (d) { dia(184 + gw, h / 2 - 4, 14); tb(d, 202 + gw, h / 2 - 1, 32, '#bff2ff', 'left'); } }
      else { tb(gqT(g), 26, 31, 30, '#fff', 'left'); if (n > 1) tb(v + '/' + n, w - 26, 31, 30, YE, 'right'); ic('gold', 44, 69, 38); const gw = tb(gold, 68, 70, 30, YE, 'left'); if (d) { dia(92 + gw, 67, 13); tb(d, 110 + gw, 70, 30, '#bff2ff', 'left'); } if (n > 1) { const p = v / n; bar(w - 132, 61, 106, 16, p, p, '#8dff9e', '#2fc46a'); } }
    });
    x.globalAlpha = 1; HIT.push([X, Y - 6, w, h + 12, () => gqGet(0), 'gq', 1]);
    if (ok && !busy && q.i < 2 && !S.fm && !G.gqF) gqTri(X + w / 2, Y - 10, Math.abs(Math.sin(UI.t * 6)) * 18);
    const f = G.gqF; if (f) { f.t += dt; const p = f.t / 1.5; if (p >= 1) G.gqF = null; else { x.globalAlpha = Math.min(1, (1 - p) * 3); const yy = Y - 34 - 70 * ease(Math.min(1, p * 1.6)); ic('gold', X + 60, yy, 54); const gw = tb('+' + gqF(f.gold), X + 94, yy + 1, 40, YE, 'left'); if (f.d) { dia(X + 122 + gw, yy - 2, 17); tb('+' + f.d, X + 144 + gw, yy + 1, 36, '#bff2ff', 'left'); } x.globalAlpha = 1; } } }
  /* 바로 강화 */
  { const k = qkK(); if (!k) return; const X = QKX, c = cost(k), can = S.gold >= c, hot = can && !busy;
    if (PR === 'qk' && can && !busy) { GQH += dt; if (GQH > .42) { GQR += dt; while (GQR > .09) { GQR -= .09; if (qkBuy(1)) G.qkU = 1; } } } else { if (PR === 'qk' && busy && GQH > .42) G.qkU = 1;   /* 누르고 있는 동안 빼앗을 기회가 뜨면 이어 사기를 멈춘다. 손을 떼도 한 칸 더 사지 않는다(챗GPT: 길게 누르는 중에도 빼앗기에 손이 가야 함) */ GQH = PR === 'qk' && busy ? GQH : 0; GQR = 0; if (PR !== 'qk' && G.qkU) G.qkU = 0; }
    x.globalAlpha = al; if (hot) { const r = 150 + 14 * Math.sin(UI.t * 6 + 1); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(glow('#ffd84a'), X + w / 2 - r * 1.3, Y + h / 2 - r * .62, r * 2.6, r * 1.24); x.globalAlpha = al; x.globalCompositeOperation = 'source-over'; }
    at(X + w / 2, Y + h / 2, PR === 'qk' ? .94 : hot ? 1 + .028 * Math.sin(UI.t * 7 + 1) : 1, () => {
      x.translate(-w / 2, -h / 2); sl(can ? 'yel' : 'gray', 0, 0, w, h); ic(k, 44, h / 2 - 3, 60); const cs = gqF(c), gs = '▲' + gqF(upG(k)), fit = qkFit(cs, gs);
      { const sn = k === 'atk' && fit ? swNx() : 0, st = sn ? SWT[SWL.indexOf(sn)] + '까지 ' + (sn - S.up.atk) : ''; x.font = '30px B,G'; if (st && 80 + x.measureText(st).width <= w - 18) tb(st, 80, 30, 30, '#ffe9a0', 'left'); else tb(UP[k].n + (fit ? ' 강화' : ''), 80, 30, 32, '#fff', 'left'); }   /* 33판: 공격을 살 차례이고 다음 검 단계가 남았으면 「칼바람까지 3」(챗GPT: 강화 단추에 남은 횟수) */ ic('gold', 94, 68, 32); tb(cs, 112, 69, 30, can ? '#fff' : '#ffc2b4', 'left'); tb(gs, fit ? w - 18 : w - 14, fit ? 69 : 31, 30, can ? '#eaffd0' : '#cfe0ff', 'right');   /* 오르는 전투력: 금화 값 옆에 자리가 되면 거기, 수가 커져 안 되면 윗줄 오른쪽(글씨를 줄여 넣지 않는다) */
    });
    x.globalAlpha = 1; HIT.push([X, Y - 6, w, h + 12, qkGo, 'qk', 1]);
    if (hot && !S.fm && !G.qkF && ((S.qkN || 0) < 3 || G.qkP > 0)) gqTri(X + w / 2, Y - 10, Math.abs(Math.sin(UI.t * 6 + 1)) * 18); if (G.qkP > 0) G.qkP -= dt;
    const f = G.qkF; if (f) { f.t += dt; const p = f.t / .9; if (p >= 1) G.qkF = null; else { x.globalAlpha = Math.min(1, (1 - p) * 3); tb('전투력 ▲ ' + gqF(f.d), X + w / 2, Y - 30 - 56 * ease(Math.min(1, p * 1.5)), 38, GRN, 'center'); x.globalAlpha = 1; } } }
}
