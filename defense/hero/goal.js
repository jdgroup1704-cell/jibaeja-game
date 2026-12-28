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
  const q = gqD(); if (q.i < GQL.length) return GQL[q.i]; const r = (q.i - GQL.length) % 4; let k = q.k;
  if (!(k && q.n) || k === 'st' && S.fm || k === 'fr' && !(S.tm || []).includes(q.id) || k === 'sn' && !(S.sks || []).includes(q.id) || k === 'pu' && (S.gn >= q.n ? 0 : S.dia < 300 || gqOld(q)) || k === 'sn' && skL(q.id) < q.n && gqOld(q) || (k === 'fr' && rank(q.id) < q.n || k === 'up' && upT() < q.n) && q.p !== 'sn' && gqFull()) {
    /* 차례: 책이 다 모여 지금 새 효과를 열 수 있으면 그것부터(잇달아 두 번은 안 함) → 막힌 판에서 다이아가 600 넘게 놀면 뽑기를 한 번만 권한다(2분 동안 안 하면 거둔다) → 돌아가는 차례 */
    const s = gqSn(), full = k !== 'sn' && q.p !== 'sn' && gqFull(), pu = !full && S.fm && S.dia >= 600 && S.puW !== S.best, a = full ? s : k === 'sn' && r === 2 ? 0 : pu ? 0 : r === 2 ? s : r === 3 ? gqFr() : 0; k = full || a && r === 2 ? 'sn' : pu ? 'pu' : a ? 'fr' : r === 0 && !S.fm ? 'st' : r === 2 && skCan() ? 'sk' : 'up';
    const u = S.fm ? 5 : 10; q.p = q.k === 'sn' ? 'sn' : ''; q.k = k; q.t = Date.now(); q.id = a ? a[0] : 0; q.e = a ? a[2] : k === 'up' ? u : k === 'pu' ? 10 : 1; q.n = a ? a[1] : k === 'st' ? S.best : k === 'pu' ? (S.puW = S.best, S.gn + 10) : k === 'sk' ? skT() + 1 : (Math.floor(upT() / u) + 1) * u; }
  return [k, q.n, GQE, 0, q.e || (k === 'up' ? 10 : 1), q.id];
}
/* 35판(12-26, 챗GPT와 상의): 끝없는 목표에 「다음에 얻을 새것」 둘을 더한다. 잰 값: 첫날 20분 뒤에 새 친구, 기술, 장비가 6~16분 동안 안 나왔는데, 이미 있는 새 효과(기술 5, 10, 15, 20단계)와 별 오름은 아무 데서도 안 알렸고 기술 책은 40분에 340~380권이 남았다.
   sn: 끼운 기술 하나를 새 효과가 붙는 단계까지(책이 절반 넘게 모였을 때) / fr: 데리고 있는 친구 하나를 다음 별까지(열다섯 번 안에 될 때). 별 셋은 재주가 열리는 별이라 「재주까지」로 적는다 */
const gqSn = () => { const L = (S.sks || []).filter(v => v >= 0 && skL(v) < 20).map(v => { const lv = skL(v), n = SKTR.find(q => q[0] > lv)[0]; let c = 0; for (let i = lv; i < n; i++) c += 4 + 2 * i; return [v, n, n - lv, c]; }).sort((a, b) => a[3] - b[3])[0]; return L && S.sp >= L[3] * .5 ? L : 0; };
/* 책이 다 모여 지금 바로 열 수 있나 / 권한 지 2분이 지났나(안 하면 거두고 다음으로: 안내가 멈추지 않게) */
const gqFull = () => { const s = gqSn(); return !!s && S.sp >= s[3]; }, gqOld = q => Date.now() - (q.t || 0) > 12e4;
const gqFn = id => Math.max(0, Math.ceil((RK[rank(id)] - (S.dex[id] || 0)) / 2)), gqFr = () => { const L = (S.tm || []).filter(id => rank(id) < 5 && (MRL[id] === 1 || [-3, -2, -1, 0, 1].some(d => S.best + d > 0 && hasM(S.best + d, id)))).map(id => [id, rank(id) + 1, gqFn(id)]).sort((a, b) => a[2] - b[2])[0]; return L && L[2] <= 15 ? L : 0; };
/* 다음에 만날 새 친구: [누구, 몇 판 뒤]. 「N 깨기」 목표 옆에 그림자로 미리 보인다 */
let GQM = [0, 0, 0]; const gqNx = () => { const o = ownL().length; if (GQM[0] === S.best * 100 + o) return GQM[1]; let r = 0; for (let s = S.best; s < S.best + 12 && !r; s++) { const id = MN.find(k => !owned(k) && hasM(s, k)); if (id) r = [id, s - S.best]; } GQM = [S.best * 100 + o, r]; return r; };
const gqN = g => g[4] || (g[0] === 'st' ? 1 : g[1]), gqV = g => { const [k, n, , , e] = g; return k === 'up' ? e ? cl(upT() - (n - e), 0, e) : Math.min(n, upT()) : k === 'st' ? (S.best > n ? 1 : 0) : k === 'pu' ? cl(S.gn - (n - e), 0, e) : k === 'sn' ? cl(skL(g[5]) - (n - e), 0, e) : k === 'fr' ? rank(g[5]) >= n ? e : cl(e - gqFn(g[5]), 0, e - 1) : k === 'sk' ? e ? (skT() >= n ? 1 : 0) : Math.min(n, skT()) : k === 'pull' ? Math.min(n, S.gn || 0) : Math.min(n, S.fqT || 0); }, gqOk = g => gqV(g) >= gqN(g);
const gqT = ([k, n, , , e]) => k === 'pu' ? '장비 뽑기' : k === 'sn' ? n + '단계까지' : k === 'fr' ? n === TLS ? '재주까지' : '별 ' + n + '까지' : k === 'up' ? '강화 ' + (e || n) + '번' : k === 'st' ? SN_(n) + (kd(n) === 'B' ? ' 보스' : kd(n) === 'W' ? ' 관문' : '') + ' 깨기' : k === 'sk' ? '기술 하나 키우기' : k === 'pull' ? '장비 한 번 뽑기' : '공짜 금화 받기';
const gqG = g => Math.round(GQG * g[2] * foe(Math.max(1, Math.min(S.best, g[0] === 'st' ? g[1] + 1 : S.best))).g);
/* 좁은 칸에 넣는 수: 다섯 글자 안팎으로 */
const gqF = n => n < 1e4 ? Math.round(n).toLocaleString() : n < 1e6 ? (n / 1e4).toFixed(1) + '만' : n < 1e8 ? Math.round(n / 1e4) + '만' : n < 1e10 ? (n / 1e8).toFixed(1) + '억' : n < 1e12 ? Math.round(n / 1e8) + '억' : n < 1e14 ? (n / 1e12).toFixed(1) + '조' : fmt(n);
/* 처음 열한 가지를 하는 동안은 붉은 점을 목표가 가리키는 곳에만 둔다(31판은 첫 승리 직후 붉은 점이 여섯 군데였다) */
const gqTut = () => gqD().i < GQL.length, gqAim = () => ({ sk: 'nskill', pull: 'nshop', fast: 'fst' })[gqCur()[0]], gqDot = id => !gqTut() || !gqOk(gqCur()) && gqAim() === id;
/* 덜 끝난 목표를 누르면 그 일을 하는 곳으로 간다 */
function gqGo() { const g = gqCur(), k = g[0]; snd('tap', .4); if (S.best <= 12) lg('목표 누름', gqT(g)); plog('p', (S.goal || {}).i || 0); if (k === 'pu') { UI.p = 'shop'; UI.sh = 0; UI.t = 0; } else if (k === 'sn') { UI.p = 'skill'; UI.t = 0; UI.sk = g[5]; open('skd'); } else if (k === 'fr') { UI.md = g[5]; open('mate'); } else if (k === 'sk') { UI.p = 'skill'; UI.t = 0; } else if (k === 'pull') { UI.p = 'shop'; UI.sh = 0; UI.t = 0; } else if (k === 'fast') open('fast'); else if (k === 'up') { G.qkP = 4; toast(canUp() ? '오른쪽 강화 단추를 눌러요' : '금화가 모이면 강화 단추가 빛나요'); } else toast(S.fm ? '강화한 뒤 다시 도전해요' : SN_(g[1]) + ' 까지 이기며 나아가요'); }
/* 35판: 끝없는 목표(강화, 친구, 뽑기)는 기술 책 다섯 권도 준다. 막힌 판을 도는 동안에도 다음 새 효과가 다가오게 */
const gqB = g => gqD().i >= GQL.length && ['up', 'fr', 'pu'].includes(g[0]) ? 5 : 0;
function gqGet(au) {
  const q = gqD(), g = gqCur(); if (G.gqF && G.gqF.t < .6) return 0;   /* 방금 받은 직후의 누름은 버린다: 저절로 받기와 손이 겹쳐 다음 목표의 화면으로 넘어가지 않게 */
  if (!gqOk(g)) return au ? 0 : gqGo(); const gold = gqG(g), d = g[3] || 0, bk = gqB(g); S.gold += gold; S.dia += d; S.sp += bk; q.i++; q.n = 0; q.k = ''; q.w = 0; S.gqN = (S.gqN || 0) + 1; G.gqF = { t: 0, gold, d, bk }; snd('coin', .5); if (d) buzz(30);
  if (q.i <= GQL.length) lg('목표', q.i + (au ? ' 저절로' : ' 누름')); plog('g', [q.i, au ? 1 : 0]); if (g[0] === 'fast') toast('게임을 꺼 둬도 금화가 쌓여요. 8시간까지'); save(); return 1;
}

/* ── 바로 강화: 살 수 있는 것 가운데 금화 값에 견줘 전투력이 가장 많이 오르는 것 하나. 한 번 누르면 한 칸, 누르고 있으면 이어서 ──
   (챗GPT는 넷째부터 「살 수 있는 만큼」을 권했다가 거둠: 슬라임과 블레이드 모두 단추 한 번에 한 단계였고, 금화를 한꺼번에 다 쓰면 고를 틈이 없다) */
const qkL = () => Object.keys(UP).filter(q => upG(q) > 0).sort((a, b) => upG(b) / cost(b) - upG(a) / cost(a)), qkK = () => { const L = qkL(), n = swNx(); if (n && n - S.up.atk <= 2 && L.includes('atk')) return 'atk'; return L.find(q => S.gold >= cost(q)) || L[0]; }   /* 36판: 검의 다음 단계가 두 칸 안이면 공격부터 권한다(「칼바람까지 2」가 보이게) */, qkOn = () => S.best > 1 && HN() && canUp();
function qkBuy(rep) {
  const k = qkK(); if (!k) return 0; const c = cost(k); if (S.gold < c) { if (!rep) { snd('no', .3); toast('금화가 ' + fmt(c - S.gold) + ' 모자라요'); } return 0; }
  const d = pwUp(() => { S.gold -= c; S.up[k]++; dqi('u'); }); snd('up', .45, rnd(1, 1.12)); UI.up[k] = .45; UI.pwz = 1; G.qkF = { t: 0, d, k }; G.qkP = 0; S.qkN = (S.qkN || 0) + 1; if (S.qkN <= 3) lg('강화 단추', UP[k].n), plog('q', k); return 1;
}
const qkFit = (cs, gs) => { x.font = '30px B,G'; return 112 + x.measureText(cs).width + 6 + x.measureText(gs).width <= GQW_ - 18; };
function qkGo() { if (G.qkU) { G.qkU = 0; return; } qkBuy(0); }

/* ── 그리기 ── */
let GQ0 = 0, GQH = 0, GQR = 0; const GQX = 10, GQW_ = 312, GQH_ = 98, QKX = W - 10 - 312;
/* 아직 못 만난 친구의 그림자 */
let GQS = {}; const gqSh = id => GQS[id] || (GQS[id] = mk(96, 96, g => { g.drawImage(icon(id), 0, 0, 96, 96); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,28,92,.82)'; g.beginPath(); g.arc(48, 48, 35, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.font = '56px B,G'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.lineJoin = 'round'; g.strokeStyle = NAVY; g.strokeText('?', 48, 52); g.fillStyle = '#bfe9ff'; g.fillText('?', 48, 52); }));
/* 68판: 노란 화살표는 1-5 까지만. 늘 떠 있어 싸움보다 먼저 눈에 띄었다(챗GPT 지적) */
const gqTri = (X, Y, a) => { if (S.best > 5) return; x.fillStyle = NAVY; x.beginPath(); x.moveTo(X - 34, Y - 44 - a); x.lineTo(X + 34, Y - 44 - a); x.lineTo(X, Y + 10 - a); x.closePath(); x.fill(); x.fillStyle = '#ffe14a'; x.beginPath(); x.moveTo(X - 23, Y - 38 - a); x.lineTo(X + 23, Y - 38 - a); x.lineTo(X, Y - a); x.closePath(); x.fill(); };
const gqBusy = () => G.st === 'fight' && (sigs().length > 0 || G.grd && !G.grd.on) || !!G.cut;
function gqHud(by) {
  if (S.best < 2 || UI.s === 'win' || !HN()) return; const dt = cl(UI.t - GQ0, 0, .1); GQ0 = UI.t;
  const busy = gqBusy(), al = busy ? .38 : 1, Y = by - 150, w = GQW_, h = GQH_;
  /* 목표 줄 */
  wyAuto(); const wt_ = wyTurn(dt), of_ = wt_ ? null : OFQ(); UI.gqv = !wt_ && !of_; if (wt_) wyRow(GQX, Y, w, h, al, busy, dt); else if (of_) ofRow(of_, GQX, Y, w, h, al, busy, dt); else { const q = gqD(); let g = gqCur(), ok = gqOk(g); if (ok && !busy) { q.w = (q.w || 0) + dt; if (q.w > GQW) { gqGet(1); g = gqCur(); ok = gqOk(g); } } const v = gqV(g), n = gqN(g), X = GQX, gold = gqF(gqG(g)), d = g[3] || 0;
    x.globalAlpha = al; if (ok && !busy) { const r = 150 + 14 * Math.sin(UI.t * 6); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(glow('#ffd84a'), X + w / 2 - r * 1.3, Y + h / 2 - r * .62, r * 2.6, r * 1.24); x.globalAlpha = al; x.globalCompositeOperation = 'source-over'; }
    at(X + w / 2, Y + h / 2, PR === 'gq' ? .94 : ok && !busy ? 1 + .028 * Math.sin(UI.t * 7) : 1, () => {
      x.translate(-w / 2, -h / 2); sl(ok ? 'red' : 'pill', 0, 0, w, h);
      if (ok) { tb('받기', 30, h / 2 - 2, 42, '#fff', 'left'); ic('gold', 136, h / 2 - 2, 44); const gw = tb(gold, 162, h / 2 - 1, 32, YE, 'left'); if (d) { dia(184 + gw, h / 2 - 4, 14); tb(d, 202 + gw, h / 2 - 1, 32, '#bff2ff', 'left'); } else if (gqB(g) && 204 + gw < w - 12) { ic('r9', 186 + gw, h / 2 - 3, 36); if (226 + gw < w - 10) tb(gqB(g), 206 + gw, h / 2 - 1, 32, '#bff2ff', 'left'); } }
      else { const pic = g[0] === 'sn' || g[0] === 'fr'; if (g[0] === 'sn') skIc(g[5], 46, 32, 22); else if (g[0] === 'fr') x.drawImage(icon(g[5], 60, isAu(g[5])), 23, 8, 46, 46);
        tb(gqT(g), pic ? 78 : 26, 31, 30, '#fff', 'left'); if (g[0] === 'fr') tb(n - v + '번', w - 26, 31, 30, YE, 'right'); else if (n > 1 || pic) tb(v + '/' + n, w - 26, 31, 30, YE, 'right');
        if (g[0] === 'st' && q.i >= GQL.length) { const nx = gqNx(); if (nx) { x.drawImage(gqSh(nx[0]), w - 74, 45, 48, 48); tb(nx[1] ? nx[1] + '판 뒤' : '여기!', w - 80, 70, 29, '#bfe9ff', 'right'); } } ic('gold', 44, 69, 38); const gw = tb(gold, 68, 70, 30, YE, 'left'); if (d) { dia(92 + gw, 67, 13); tb(d, 110 + gw, 70, 30, '#bff2ff', 'left'); } if (n > 1) { const p = v / n; bar(w - 132, 61, 106, 16, p, p, '#8dff9e', '#2fc46a'); } }
    });
    x.globalAlpha = 1; HIT.push([X, Y - 6, w, h + 12, () => gqGet(0), 'gq', 1]);
    if (ok && !busy && q.i < 2 && !S.fm && !G.gqF && !cmTri()) gqTri(X + w / 2, Y - 10, Math.abs(Math.sin(UI.t * 6)) * 18);
    const f = G.gqF; if (f) { f.t += dt; const p = f.t / 1.5; if (p >= 1) G.gqF = null; else { x.globalAlpha = Math.min(1, (1 - p) * 3); const yy = Y - 34 - 70 * ease(Math.min(1, p * 1.6)); ic('gold', X + 60, yy, 54); const gw = tb('+' + gqF(f.gold), X + 94, yy + 1, 40, YE, 'left'); if (f.d) { dia(X + 122 + gw, yy - 2, 17); tb('+' + f.d, X + 144 + gw, yy + 1, 36, '#bff2ff', 'left'); } else if (f.bk) { ic('r9', X + 122 + gw, yy, 42); tb('+' + f.bk, X + 146 + gw, yy + 1, 36, '#bff2ff', 'left'); } x.globalAlpha = 1; } } }
  /* 바로 강화 */
  { const k = qkK(); if (!k) return; const X = QKX, c = cost(k), can = S.gold >= c, hot = can && !busy;
    if (PR === 'qk' && can && !busy) { GQH += dt; if (GQH > .42) { GQR += dt; while (GQR > .09) { GQR -= .09; if (qkBuy(1)) G.qkU = 1; } } } else { if (PR === 'qk' && busy && GQH > .42) G.qkU = 1;   /* 누르고 있는 동안 빼앗을 기회가 뜨면 이어 사기를 멈춘다. 손을 떼도 한 칸 더 사지 않는다(챗GPT: 길게 누르는 중에도 빼앗기에 손이 가야 함) */ GQH = PR === 'qk' && busy ? GQH : 0; GQR = 0; if (PR !== 'qk' && G.qkU) G.qkU = 0; }
    x.globalAlpha = al; if (hot) { const r = 150 + 14 * Math.sin(UI.t * 6 + 1); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(glow('#ffd84a'), X + w / 2 - r * 1.3, Y + h / 2 - r * .62, r * 2.6, r * 1.24); x.globalAlpha = al; x.globalCompositeOperation = 'source-over'; }
    at(X + w / 2, Y + h / 2, PR === 'qk' ? .94 : hot ? 1 + .028 * Math.sin(UI.t * 7 + 1) : 1, () => {
      x.translate(-w / 2, -h / 2); sl(can ? 'blue' : 'gray', 0, 0, w, h); ic(k, 44, h / 2 - 3, 60); const cs = gqF(c), gs = '▲' + gqF(upG(k)), fit = qkFit(cs, gs);
      let sn_ = 0;
      { const sn = k === 'atk' && fit && swNx() - S.up.atk <= 10 ? swNx() : 0, /* 수가 커져 한 줄에 다 안 들어가면(뒤 구간) 열 칸 안일 때 오르는 전투력과 2초씩 번갈아 보인다 */ st = sn ? SWT[SWL.indexOf(sn)] + '까지 ' + (sn - S.up.atk) : ''; x.font = '30px B,G'; if (st && 80 + x.measureText(st).width <= w - 18) { tb(st, 80, 30, 30, '#ffe9a0', 'left'); sn_ = 1; } else tb(UP[k].n + (fit ? ' 강화' : ''), 80, 30, 32, '#fff', 'left'); }   /* 33판: 공격을 살 차례이고 다음 검 단계가 남았으면 「칼바람까지 3」(챗GPT: 강화 단추에 남은 횟수) */ ic('gold', 94, 68, 32); tb(cs, 112, 69, 30, can ? '#fff' : '#ffc2b4', 'left'); if (fit || !sn_) tb(gs, fit ? w - 18 : w - 14, fit ? 69 : 31, 30, can ? '#eaffd0' : '#cfe0ff', 'right');   /* 오르는 전투력: 금화 값 옆에 자리가 되면 거기, 수가 커져 안 되면 윗줄 오른쪽(글씨를 줄여 넣지 않는다) */
    });
    x.globalAlpha = 1; HIT.push([X, Y - 6, w, h + 12, qkGo, 'qk', 1]);
    if (hot && !S.fm && !G.qkF && ((S.qkN || 0) < 3 || G.qkP > 0) && !cmTri()) gqTri(X + w / 2, Y - 10, Math.abs(Math.sin(UI.t * 6 + 1)) * 18); if (G.qkP > 0) G.qkP -= dt;
    const f = G.qkF; if (f) { f.t += dt; const p = f.t / .9; if (p >= 1) G.qkF = null; else if ((S.qkN || 0) < 6) { x.globalAlpha = Math.min(1, (1 - p) * 3); tb('전투력 ▲ ' + gqF(f.d), X + w / 2, Y - 30 - 56 * ease(Math.min(1, p * 1.5)), 38, GRN, 'center'); x.globalAlpha = 1; } } }
}
