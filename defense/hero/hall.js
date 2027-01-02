'use strict';
/* 48판: 47판에 못 바꾼 옛 화면 열셋을 모두 장소로 바꾼다. 상자를 쌓지 않고, 그림 속 물건(종이, 돌 터, 비석, 천, 표지판)에 글과 값을 놓는다.
   그림은 챗GPT 가 자리 도면(kit/guide48.py)대로 그린 열일곱 장. 짜임은 kit/scene_gate.py 가 잰다 */
Object.assign(RMS, { ach: 'niches', day: 'board', trail: 'road', 'ev.0': 'stage', 'ev.1': 'spine', 'ev.2': 'fence', 'ev.3': 'gift', job: 'gates', 'comp.tr': 'lair', 'comp.rk': 'rank', 'comp.gd': 'guild', 'comp.ch': 'fire', arena: 'duel', keep: 'relics', win: 'summit', lose: 'tent', dunwin: 'summit', dunlose: 'tent', trial: 'lair', tips: 'post' });
Object.assign(RMC, { relicF: '#0e5a3c', niches: '#8a1030', board: '#1f86e0', road: '#1557c4', den: '#b8a3d7', spine: '#3a2a78', fence: '#3a2470', gift: '#3c1c80', gates: '#4a3fae', lair: '#b34fa7', rank: '#1d86df', guild: '#cfc6b8', fire: '#c0509c', duel: '#6aaee2', relics: '#0e5a3c', summit: '#d65ab0', tent: '#7a4fc4', post: '#c0508a', stage: '#2a1f66' });
RMU.relics = 60; RMU.gift = 60; RMU.stage = 40; RMU.fence = 150; RMB.board = 64; RMB.relics = 78; RMB.lair = 176; RMB.guild = 60; RMB.gift = 60;
Object.assign(RML, { board: .5, road: .45, stage: .3, spine: .4, fence: .3, gift: .3, gates: .4, lair: .5, rank: 0, guild: .4, fire: 0, duel: .6, relics: .2 });
/* 기사의 한 동작에 멈춘 모습: 입은 모습과 망토가 그대로 나온다. 5 검을 높이 듦, 24 몸을 낮춰 검을 짚음 */
const poseK = (f, X, Y, h, sy = 1) => { const z = h / 275; shadow(X, Y - 2, h * .34, .28); x.save(); x.translate(X, Y); x.scale(z, z * sy); kn('slash', f); x.restore(); x.globalAlpha = 1; };
/* 위 간판 옆에 붙는 낮은 간판 둘 */
const tab2 = (pre, L, on, T, f, o) => signs(pre, L, on, T + 116, f, { low: 1, h: 84, w: 236, x: W - 516, z: 34, ...o });
const note = (t, X, Y, z, c = '#fff', mw = W - 60) => tb(t, X, Y, z, c, 'center', mw);

/* ── 오늘(71판): 사냥 게시판. 큰 현상금 종이가 오늘의 사냥, 작은 종이 넷이 할 일, 밑의 궤짝이 받을 것 ──
   전에는 받는 화면이 넷이었다(오늘의 선물, 할 일, 28일 여정, 이벤트 안의 열흘 출석). 받는 단추 하나로 모두 받는다 */
const DTB = T => tab2('dt', [[0, '오늘'], [1, '여정', jrOk()], [2, '출석', atOk()]], UI.dt || 0, T, k => { UI.dt = k; UI.jw = undefined; }, { w: 160 });
const BDP = [[176, 757, 502, 877, -.4], [522, 754, 850, 877, .5], [176, 898, 502, 1014, .4], [522, 898, 850, 1016, -.4]], BDB = [176, 392, 850, 727];
/* 받을 것: 선물, 할 일, 여정, 출석 */
const dayL = () => { const q = dqD(), L = []; if (S.gift !== day()) L.push(['gift', '선물']); DQ.forEach(([k, , n, i]) => { if ((q[k] || 0) >= n && !q.g[k]) L.push([i, '할 일']); }); if (jrOk()) L.push(['p_map', '여정']); if (atOk()) L.push(['p_box', '출석']); if (DQ.every(([k, , n]) => q.g[k] || (q[k] || 0) >= n) && !q.g.all) L.push(['gold', '궤짝']); return L; };
function dayAll() { if (!dayL().length) return snd('no', .3); const g0 = S.gold, d0 = S.dia, q = dqD(); if (S.gift !== day()) gift(); DQ.forEach(([k, , n]) => { if (!q.g[k] && (q[k] || 0) >= n) dqGet(k); }); if (!q.g.all && DQ.every(([k]) => q.g[k])) dqGet('all'); if (jrOk()) jrGet(); const g = S.gold - g0, d = S.dia - d0; if (atOk()) atGet(); UI.flash = .5; if (!UI.s) toast('모두 받았어요. 금화 ' + fmt(g) + (d > 0 ? ', 다이아 ' + d + '개' : '')); }
function scDay(T) {
  if (UI.dt === 1) return scTrail(T); if (UI.dt === 2) { const R = room('ev.3', 330, T + 300, 860); head('오늘', T); DTB(T); note('하루에 하나씩, 빠져도 이어서 받아요', W / 2, T + 262, 34); return evT3(R); }
  const { X, Y, k, N } = room('day', 52, T + 216, 900), q = dqD(), done = DQ.filter(([k]) => q.g[k]).length; head('오늘', T); DTB(T);
  /* 현상금 종이 */
  { const op = S.best > QYN, K_ = qyK(qyDay()), D = QYD[K_], s = op ? qyS() : { tk: 0, gt: [] }, dn = s.gt.includes(qyDay()), [a, b, c, d] = [200, 244, 846, 856], x0 = X(226), y0 = Y(268), w = 577 * k, h = 270 * k, cx = X(514), cy = Y(550);
    at(cx, cy, (prS('dqy', .97)) * pp(0), () => { x.translate(-cx, -cy); qyScene(K_, x0, y0, w, h); tb('오늘의 사냥', x0 + 22, y0 + 40 * k, 36, '#fff', 'left', w * .5); tb(D[0], x0 + 22, y0 + 92 * k, 48, YE, 'left', w * .56); if (op) { const t = dn ? '내일 ' + QYD[qyK(qyDay() + 1)][0] : '보상권 ' + s.tk + '장'; tb(t, x0 + 22, y0 + h - 32 * k, 31, '#fff', 'left', w * .5); }
      if (!op) ic('lock', X(240), Y(652), 44); tb(op ? D[3] : SN_(QYN) + ' 을 깨면 열려요', X(op ? 512 : 530), Y(652), 34, '#fff', 'center', 590 * k); tb('잘 통하는 힘: ' + WRN[D[2]], X(512), Y(702), 34, YE, 'center', 590 * k); sl(op ? 'blue' : 'gray', X(512) - 130 * k, Y(738), 260 * k, 80 * k); tb(dn ? '연습 가기' : '사냥 가기', X(512), Y(776), 38); });
    if (op && !dn && s.tk) dot(X(640), Y(740), '오늘'); hit('dqy', X(a), Y(b), (c - a) * k, (d - b) * k, () => qyOpen()); }
  /* 할 일 넷 */
  DQ.forEach(([id, n, m, i], z) => { const sm = k < .84, lx = [186, 530][z % 2], w = 308 * k, h = 152 * k, cx = X(lx + 154), cy = Y([967, 1153][z >> 1]), sx = X([269, 613][z % 2]) - cx, tx = X([411, 756][z % 2]) - cx, tw = 158 * k, v = Math.min(m, q[id] || 0), got = q.g[id], ok = !got && v >= m, tr = id === 't' && !got && !ok, go = () => { if (ok) return dqGet(id); snd('tap', .3); if (tr) { if (S.best <= 3) return toast('1-3 을 깨면 열려요'); UI.p = 'comp'; CP.tab = 'tr'; UI.t = 0; } };
    at(cx, cy, (prS('d' + id, .95)) * pp(.06 + z * .04), () => { x.globalAlpha = got ? .45 : 1; ic(i, sx, 0, 92 * k); x.globalAlpha = 1; if (got) ic('p_ok', sx, 0, 70 * k); lines(n, tx, sm ? -37 : -34 * k, 31, sm ? 29 : 34, tw, got ? '#a9bfe6' : '#fff', 2, 1); const by = sm ? 31 : 42 * k; if (got) tb('받았어요', tx, by, 31, GRN, 'center', tw); else if (ok || tr) { sl(ok ? 'red' : 'blue', tx - tw / 2, by - (sm ? 21 : 27 * k), tw, sm ? 42 : 54 * k); tb(ok ? '받기' : '가기', tx, by - 1, 32); } else tb(v + ' / ' + m, tx, by, 36, YE, 'center', tw); });
    hit('d' + id, cx - w / 2, cy - h / 2, w, h, go); });
  /* 궤짝: 받을 것이 있으면 그것을, 없으면 넷을 다 했을 때 나올 것을 보인다 */
  const L = dayL(), any = L.length > 0, by = Math.max(Y(1396), N - 130), cy = Y(1430), wb = any ? Math.sin(UI.t * 30) * 3 * Math.max(0, Math.sin(UI.t * 2.4)) : 0;
  if (any) { tb('받을 것 ' + L.length + '개', X(512) + wb, Y(1288), 36, YE, 'center', 280 * k); const n = Math.min(5, L.length), g = Math.min(94, 280 / n) * k; for (let i = 0; i < n; i++) ic(L[i][0], X(512) + wb + (i - (n - 1) / 2) * g, cy - 20 * k, 92 * k); }
  else { tb(q.g.all ? '모두 다 했어요!' : '넷을 다 하면 ' + done + ' / 4', X(512), Y(1288), 34, YE, 'center', 280 * k); ic('gold', X(400), cy, 56 * k); tb(fmt(idleG(120)), X(430), cy, 32, '#fff', 'left', 90 * k); dia(X(556), cy, 20); tb('100', X(582), cy, 34, '#bff2ff', 'left', 70 * k); }
  bt('dall', any ? 'red' : 'gray', W / 2 - 210, Math.min(by, N - 126), 420, 116, any ? '모두 받기' : q.g.all ? '내일 또 만나요' : '아직이에요', () => any ? dayAll() : snd('tap', .3), { z: 42, pulse: any });
}

/* ── 28일 여정: 성으로 오르는 산길. 이번 주의 돌 일곱만 크게, 기사가 닿은 돌에 서 있다 ── */
const TRS = [[185, 1298], [513, 1298], [842, 1299], [758, 875], [506, 921], [243, 897], [509, 411]];   /* 79판: 용 발톱이 쥔 벨벳 받침 일곱 */
function scTrail(T) {
  const { X, Y, k, N } = room('trail', 262, T + 222, 850), j = jrD(), ok = jrOk(), nx = ok ? j.n : Math.max(0, j.n - 1), cw = Math.min(3, nx / 7 | 0), wk = UI.jw === undefined ? cw : UI.jw; head('오늘', T); DTB(T);
  TRS.forEach(([a, b], q) => { const i = wk * 7 + q + 1, got = i <= j.n, now = ok && i === j.n + 1, [m, d] = jrR(i), big = q === 6, cx = X(a), cy = Y(b), z = (big ? 100 : 88) * k; if (now) { x.globalCompositeOperation = 'lighter'; const r = 210 * k * (1 + .08 * Math.sin(UI.t * 5)); x.drawImage(glow('#ffe14a'), cx - r, cy - r * .7, r * 2, r * 1.4); x.globalCompositeOperation = 'source-over'; } at(cx, cy, pp(q * .03), () => { x.globalAlpha = got ? .45 : 1; const iy = -30 * k + (now ? Math.sin(UI.t * 4) * 4 : 0); const nz = now ? 1.24 + .06 * Math.sin(UI.t * 6) : 1; if (d) dia(0, iy, (big ? 76 : 46) * k * nz); else ic('gold', 0, iy, 112 * k * nz); x.globalAlpha = 1; if (got) ic('p_ok', 0, iy, 88 * k); tb(d ? '다이아 ' + d : m / 60 + '시간치', 0, (big ? 60 : 48) * k, big ? 46 : 34, got ? '#c9d8f2' : big ? YE : '#fff', 'center', 260 * k); tb(i + '일', -(big ? 96 : q ? 84 : 62) * k, -(big ? 40 : 50) * k, 33, now ? YE : '#fff'); if (now) fgT('오늘', -46 * k, -114 * k, 33); }); });
  /* 기사: 오늘 받을 돌에 막 올라섰다. 다 받았으면 그 돌의 오른쪽 어깨에 */
  { const m = ok ? j.n : j.n - 1, on = m >= 0 && (m / 7 | 0) === wk ? m % 7 : -1, p = on < 0 ? null : ok && on ? [TRS[on][0] - (on === 6 ? 210 : 124), TRS[on][1] + (on === 6 ? 80 : 96)] : [TRS[on][0] + (on === 6 ? 180 : 110), TRS[on][1] + 66]; if (p) { x.save(); x.translate(Math.max(60, X(p[0])), Y(p[1])); shadow(0, 0, 40, .3); x.scale(.5, .5); kn('idle', UI.t * 17 % 20); x.restore(); x.globalAlpha = 1; } }
  const Yw = Y(600); if (wk > 0) rb('jwp', arrow(-1), 52, Yw, 40, () => { UI.jw = wk - 1; UI.t = 0; snd('tap', .3); }); if (wk < 3) rb('jwn', arrow(1), W - 52, Yw, 40, () => { UI.jw = wk + 1; UI.t = 0; snd('tap', .3); }); { const y = Math.max(T + 268, Y(300)); note(wk + 1 + '주째', X(185), y, 44, '#fff', 200); note('네 주를 걸으면', X(842), y - 20, 30, '#fff', 210); note('다이아 800개', X(842), y + 20, 34, YE, 210); }
  const by = N - 126; bt('jr', ok ? 'red' : 'gray', 20, by, 470, 116, ok ? j.n + 1 + '일째 받기' : j.n >= 28 ? '모두 받았어요' : '내일 또 만나요', jrGet, { z: 42, pulse: ok }); bt('jp', 'yel', 502, by, 342, 116, j.pass ? '날마다 +' + JRP : '더 받기 9,900원', () => { snd('tap', .3); if (!j.pass) SHOP.pay ? payAsk(1, 6) : toast('여정을 사면 날마다 다이아 ' + JRP + '개와 7일마다 장비 상자 열 개를 더 받아요 (시험판이라 아직 못 사요)'); }, { z: 33 }); flash(W / 2, Y(900), 420);
}

/* ── 대도둑 주간: 도둑 소굴. 무대(군단 결전), 작전 지도(패스와 출석), 장물 창고(교환) ── */
function scEv(T) {
  const e = evwS(), id = evwId(), lv = evwLv(), tab = Math.min(2, UI.ev || 0), R = tab === 0 ? room('ev.0', 90, T + 336, 880) : tab === 2 ? room('ev.2', 230, T + 376, 860) : room('ev.' + tab, 190, T + 330, 820); capeLoad(); head('대도둑 주간', T);
  sl('rowL', W - 196, T + 122, 180, 68); evMask(W - 158, T + 155, 48); tk(fmt(e.c), W - 34, T + 157, 34, INK, 'right', 96); note(evwLeft() + '일 남음', W - 290, T + 157, 31, '#fff', 170);
  signs('ev', [[0, '결전', e.t < 2 && lv > 0], [1, '패스', evwFree() > 0 || evPay() > 0], [2, '교환']], tab, T + 240, k => { UI.ev = k; }, { w: 262, z: 38 });
  [evT0, evT1, evT2, evT3][tab](R, e, lv, id);
}
function evT0({ X, Y, k, N }, e, lv, id) {
  /* 무대: 우두머리와 키운 군단 */
  { const fy = Y(650), H0 = Math.min(fy - Y(310), HG[id] > 240 ? 300 : 270) * .92, cx = X(512); for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, d = (i >> 1) + 1, on = i < lv, X_ = cx + s * (60 + d * 104) * k, Y_ = fy - d * 10; if (on) { shadow(X_, Y_, H0 * .2, .25); ghost(id, X_, Y_ - MFL(id) * .5, H0 * .56, -1, UI.t + i * .4, 1, s > 0 ? 0 : 1, 1); } } shadow(cx, fy + 6, H0 * .42, .3); ghost(id, cx, fy + 8 - MFL(id), H0, UI.t % 3.4 < .8 ? UI.t % 3.4 / .8 : -1, UI.t, 1, 1, lv > 0 ? 1 : 0); evMask(cx, fy - H0 - MFL(id) + 4 + Math.sin(UI.t * 3) * 4, 76); }
  { const nx = EWL[lv], gh = Math.min(42, 50 * k); tb(EWN[id] + ' 군단' + (lv ? ' ' + lv + '단계' : ''), X(512), Y(806), 42, YE, 'center', 520 * k); pgauge(X(252), Y(842), 520 * k, gh, nx ? e.m : 1, nx || 1, '#ffe88a', '#ffb31f'); tb(nx ? fmt(e.m) + ' / ' + nx : '끝까지 키웠어요!', X(512), Y(842) + gh / 2, 31); tb('가면 쓴 몬스터를 빼앗으면 군단이 커져요', X(512), Y(842) + gh + 30 * k, 29, '#dbe8ff', 'center', 610 * k); }
  /* 결전 터: 내 군단과 우두머리가 마주 본다 */
  { const fy = Math.min(Y(1290), N - 200), big = Math.min(230 * k + 20, 280), t = UI.t % 3, n = Math.min(3, Math.max(1, lv)), go = t > 1.1 && t < 1.7 ? Math.sin((t - 1.1) / .6 * Math.PI) * 70 : 0; for (let q = n - 1; q >= 0; q--) { const X_ = X(330) - q * 66 * k + go, Y_ = fy - [0, 34, 6][q]; shadow(X_, Y_, 50, .22); ghost(id, X_, Y_, big * .56, go ? .5 : -1, UI.t + q * .3, lv ? 1 : .4, 1, 1); } shadow(X(690), fy, big * .44, .26); ghost(id, X(690) + (go > 55 ? 12 : 0), fy + 4, big, t < .8 ? t / .8 : -1, UI.t, 1, 0); ic('kN', X(500), Y(1210), 92 * k); tb('내 군단', X(292), fy - big * .56 - 30, 32, SKY); tb('우두머리', X(690), fy - big - 6, 32, YE); }
  const got = S.tro && S.tro[id], ty = Math.min(Y(1424), N - 166), ok = lv > 0 && e.t < 2, by = N - 132; evStat(id, X(180), ty + 24 * k, 74 * k, got ? 1 : .9); tb(got ? '황금 ' + EWN[id] + ' 조각상을 얻었어요' : EVT + '단계를 이기면 황금 ' + EWN[id] + ' 조각상', X(230), ty, 34, got ? GRN : '#fff', 'left', 660 * k);
  bt('evgo', ok ? 'red' : 'gray', 20, by, 824, 122, '', evwGo, { pulse: ok }); tb(lv < 1 ? '가면 ' + EWL[0] + '개를 모으면 열려요' : e.t >= 2 ? '내일 또 겨뤄요' : '군단 결전 ' + (e.bs + 1) + '단계', W / 2, by + (ok ? 38 : 58), 46, '#fff', 'center', 760); if (ok) { evMask(W / 2 - 190, by + 86, 44); tb('+' + evwRw(e.bs + 1), W / 2 - 158, by + 88, 32, YE, 'left'); dia(W / 2 - 50, by + 86, 16); tb('+30', W / 2 - 26, by + 88, 32, '#bff2ff', 'left'); tb(2 - e.t + '번 남음', W / 2 + 160, by + 88, 32, '#fff'); }
}
/* 이벤트 패스: 지도 위의 길. 왼쪽 발자국 길이 공짜, 오른쪽 붉은 길이 유료 */
function evT1({ X, Y, k, N }, e) {
  const st = evwStep(), can = Math.max(evwFree(), evPay()), rn = 5, pg = UI.evl === undefined ? Math.max(0, Math.min(EWP - rn, e.f - 1)) : UI.evl, cx = X(511), fx = X(379), px = X(660);
  tb('공짜', X(236), Y(400), 38, SKY); tb('유료', X(790), Y(400), 38, YE);   /* 79판: 용의 등뼈가 길이다. 왼쪽 파란 벽감이 공짜, 오른쪽 붉은 벽감이 유료 */
  for (let q = 0; q < rn; q++) { const i = pg + q; if (i >= EWP) break; const y = Y([387, 580, 771, 959, 1147][q]), on = i < st, g = i < e.f, c = on && !g; if (on) ringG(cx, y, 86 * k, 'rgY', 1); tb((i + 1) * EWS, cx, y + 1, 44, on ? YE : '#fff', 'center', 120 * k);
    [[fx, evF(i), 0], [px, evP(i), 1]].forEach(([X_, r, pd]) => { x.globalAlpha = g && !pd ? .45 : 1; evIc(r[0], X_, y + (c && !pd ? Math.sin(UI.t * 6 + q) * 4 : 0), 104 * k); x.globalAlpha = 1; if (g && !pd || pd && evOwn() && i < (e.pg || 0)) ic('p_ok', X_, y, 64 * k); if (pd && !evOwn()) ic('lock', X_ + 42 * k, y - 40 * k, 40 * k); tb(evTx(r), X_, y + 58 * k, 31, '#fff', 'center', 150 * k); }); }
  if (pg > 0) rb('evlu', arrow(-1), X(150), Y(771), 40, () => { UI.evl = Math.max(0, pg - rn); snd('tap', .3); }); if (pg + rn < EWP) rb('evld', arrow(1), X(880), Y(771), 40, () => { UI.evl = Math.min(EWP - rn, pg + rn); snd('tap', .3); });
  { const M = new Map(); for (let i = 0; i < EWP; i++) { const [a, v] = evP(i); M.set(a, (M.get(a) || 0) + v); } const L = [...M], y = Math.min(N - 168, Y(1378)), w = 176; sl('pill', 8, y - 36, W - 16, 72); tb('유료 길 모두', 96, y, 31, YE, 'center', 170); L.forEach(([a, v], i) => { const X_ = 216 + i * (640 / L.length); evIc(a, X_, y - 2, 54); tb(evTx([a, v]).replace('황금 도둑 ', ''), X_ + 34, y, 31, '#fff', 'left', 640 / L.length - 66); }); }
  bt('evt', can > 0 ? 'red' : 'gray', 20, N - 122, 404, 112, can > 0 ? (evOwn() ? '' : '공짜 길 ') + can + '칸 받기' : '가면을 더 모아요', evwTake, { z: 36, pulse: can > 0 }); bt('evb', evOwn() ? 'gray' : 'yel', 440, N - 122, 404, 112, evOwn() ? '이번 주는 샀어요' : '유료 길 열기 5,900원', () => shopPay(8, 0), { z: 34 });
}
/* 교환: 바위 구멍 여섯의 장물 */
function evT2({ X, Y, k, N }, e) {
  EVX.forEach(([d, n, c, mx], i) => { const cx = X([213, 514, 815][i % 3]), r = i / 3 | 0, cy = Y(r ? 706 : 362), py = Y(r ? 869 : 525), got = e.b[i] || 0, end = got >= mx || i === 5 && S.cps[8], ok = !end && e.c >= c, w = 268 * k;
    at(cx, cy, (prS('ex' + i, .95)) * pp(i * .04), () => { x.globalAlpha = end ? .4 : 1; evIc(d, 0, 4 * k, 150 * k); x.globalAlpha = 1; if (end) ic('p_ok', 0, 0, 96 * k); else tb(mx - got + '번', 58 * k, 62 * k, 32, YE, 'center', 110 * k); });
    if (end) tb('바꿨어요', cx, py, 31, '#c9d8f2', 'center', 132 * k); else { evMask(cx - 34 * k, py - 1, 46); tb(c, cx - 2, py + 1, 38, ok ? '#fff' : '#ffb0a0', 'left'); } tb(n, cx, py + 56 * k, 32, '#fff', 'center', w); hit('ex' + i, cx - w / 2, cy - 112 * k, w, py + 64 * k - cy + 112 * k, () => evwBuy(i)); });
  note('물건을 누르면 가면과 바로 바꿔요', W / 2, Y(1010), 34);
}
/* 열흘 출석: 지도에 찍힌 열 곳. 끝에 보물 */
const ATP = [[248, 490], [425, 490], [605, 490], [783, 490], [248, 695], [425, 695], [605, 695], [783, 695], [318, 988]];   /* 79판: 용이 감은 보물 벽의 벽감 열 */
function evT3({ X, Y, k, N }) {
  const a = atS(), ok = atOk();
  ATR.forEach((r, i) => { const big = i === 9, m9 = i === 8, [px, py] = big ? [670, 1071] : ATP[i], g = i < a.n, now = i === a.n && ok, z = (big ? 190 : m9 ? 150 : 96) * k, ty = (big ? 86 : m9 ? 171 : 95) * k; if (now) ringG(X(px), Y(py), (big ? 146 : m9 ? 118 : 72) * k, 'rgY', 1); at(X(px), Y(py), pp(i * .03) * (now ? 1.12 + .05 * Math.sin(UI.t * 6) : 1), () => { x.globalAlpha = g ? .4 : now || !ok || big ? 1 : .74; evIc(r[0], 0, big ? -8 * k : 0, z); x.globalAlpha = 1; if (g) ic('p_ok', 0, 0, 74 * k); tb(i + 1 + '일', -(big ? 96 : m9 ? 88 : 52) * k, -(big ? 92 : m9 ? 84 : 52) * k, 30, YE); if (now) fgT('오늘', (big ? 30 : 4) * k, -(big ? 104 : 66) * k, 28); tb(evTx(r), 0, ty, big ? 36 : 30, g ? '#a9bfe6' : '#fff', 'center', (big ? 230 : 164) * k); }); });
  bt('atg', ok ? 'red' : 'gray', 20, N - 122, 824, 112, a.n >= 10 ? '열흘을 모두 채웠어요' : ok ? a.n + 1 + '일째 선물 받기' : '내일 또 받아요', atGet, { z: 44, pulse: ok });
}

/* ── 전직: 세 갈래 신전 문. 문 너머가 그 기사의 땅이다 ── */
function scJob(T) {
  const { X, Y, k, N } = room('job', 110, T + 190, 930), t = jobT(), nx = JST[t]; head('전직', T);
  [1, 2, 3].forEach(j => { const cx = X([207, 512, 825][j - 1]), gx = X([197, 512, 832][j - 1]), on = S.job === j && t, q = Math.max(1, t), J_ = JOB[j], w = 172 * k, nm = J_.n[q - 1].split(' '), row = (s, y, z, c) => tb(s, cx, Y(y), z, c, 'center', w); at(gx, Y(610) + Math.sin(UI.t * 2 + j) * 5, (PR === 'j' + j ? .94 : on ? 1.1 : 1) * pp(j * .06), () => ic('gem' + (j - 1), 0, 0, 150 * k));
    row(nm[0], 872, 40, on ? YE : '#fff'); row(nm.slice(1).join(' ') || '기사', 912, 33, on ? YE : '#fff'); row(J_.d[0], 964, 30, GRN); row('+' + JS1[q] + '%', 999, 34, GRN); row(J_.d[1], 1042, 30, SKY); row(JS2[j - 1][q] + '%', 1077, 34, SKY); const bh = 58 * k + 4, by = Y(1102); if (on) row('지금 직업', 1132, 32, YE); else { sl(t ? 'blue' : 'gray', cx - w * .56, by, w * 1.12, bh); tb(t ? '고르기' : '1-10 뒤', cx, by + bh * .47, 32, '#fff', 'center', w * .8); }
    hit('j' + j, cx - 146 * k, Y(300), 292 * k, Y(1180) - Y(300), () => { if (!t) { snd('no', .3); return toast('1-10 관문을 깨면 고를 수 있어요'); } if (on) return; pwUp(() => S.job = j); snd('join', .5); UI.flash = .5; UI.jf = j; toast(jobName() + ' 되었어요!'); }); });
  const fy = Y(1440), kh = Math.min(430, fy - Y(1154)); bigK(X(506), fy, kh); flash(W / 2, fy - kh / 2, kh * .8); if (!S.job || !t) tb(jobName(), X(512), Math.min(Y(1498), N - 66), 46, YE, 'center', 460); tb(nx ? RN(nx) + 1 + '-10 을 깨면 ' + (t ? '승급해요' : '전직해요') + '. 바꾸기는 언제나 공짜예요' : '가장 높은 직업이에요. 바꾸기는 언제나 공짜예요', W / 2, N - 22, 31, '#fff', 'center', W - 60);
}

/* ── 경쟁: 시련은 보스의 바위 둥지, 순위는 우승 성벽, 길드는 회관, 채팅은 모닥불 마당 ── */
function scComp(T) {
  cpLoad(); const R = CP.tab === 'tr' ? room('comp.tr', 400, T + 330, 960) : CP.tab === 'rk' ? room('comp.rk', 480, T + 452, 960) : CP.tab === 'gd' ? room('comp.gd', 60, T + 336, 940) : room('comp.ch', 150, T + 336, 900); head('경쟁', T);
  signs('t', [['tr', '시련', trLeft() > 0], ['rk', '순위'], ['gd', '길드'], ['ch', '채팅']], CP.tab, T + 240, k => { CP.tab = k; CP.page = 0; cpLoad(1); }, { w: 196, z: 38 }); ({ tr: cTr, rk: cRk, gd: cGd, ch: cCh })[CP.tab](R);
}
const TRR = [['1위', 60], ['3위 안', 50], ['10위 안', 45], ['상위 10%', 35], ['상위 30%', 25], ['상위 60%', 18]];
/* 보스가 바위 단에 선다 */
function trBoss({ X, Y, k }, fy, mh) { const [bi, sx, sy, sw, sh] = bossPic(TRB()), z = Math.min(mh / sh, 560 * k / sw), r = 1 + .02 * Math.sin(UI.t * 3); shadow(X(512), fy, 210 * k, .3); x.drawImage(bi, sx, sy, sw, sh, X(512) - sw * z / 2, fy - sh * z * r + 12, sw * z, sh * z * r); }
/* 78판(12-30 15:08 대표님 「이건 또 코드냐? 똑바로 안해?」): 흰 판에 글 스무 개를 줄 세운 표를 버리고, 용 뼈 진열대의 붉은 벨벳 칸에 저마다 다른 훈장 여섯이 걸린다.
   지금 내 순위가 드는 칸은 빛나는 고리가 돌고 「나」가 붙는다. 규칙 한 줄은 보스가 말한다 */
const TQN_ = ['1위', '3위 안', '10위 안', '10% 안', '30% 안', '60% 안'], TQX_ = [[288, 1099, 200], [515, 1099, 200], [740, 1099, 200], [307, 1298, 148], [515, 1298, 148], [723, 1298, 148]], TQY_ = [1199, 1377];
/* 훈장 진열대: 순위(1부터, 모르면 -1)가 드는 칸이 빛난다 */
function trRack({ X, Y, k }, rk) { const me = rk < 1 ? -1 : rk < 2 ? 0 : rk < 4 ? 1 : rk < 11 ? 2 : -1;
  TRR.forEach(([, m], q) => { const [cx, cy, s] = TQX_[q], sw = q ? 0 : Math.sin(UI.t * 2) * .03; if (q === me) ringG(X(cx), Y(cy), s * .56 * k, 'rgY', 1); at(X(cx), Y(cy - (q < 3 ? 4 : 2)), pp(q * .05) * (q === me ? 1.08 + .03 * Math.sin(UI.t * 5) : 1), () => { x.rotate(sw); ic('md' + q, 0, 0, s * k * (q < 3 ? .98 : .94)); });
    tb(TQN_[q], X(cx), Y(TQY_[q > 2 ? 1 : 0]), 30, '#fff', 'center'); { const bx = X(cx) + s * .5 * k, by = Y(cy) - s * .4 * k; const q_ = cl(k * 40, 25, 31); gd('round', bx - q_, by - q_, q_ * 2, q_ * 2); tb(m, bx, by + 1, 31, YE, 'center'); } });
  if (me >= 0) fgT('나', X(TQX_[me][0]) - 40, Y(TQX_[me][1]) - TQX_[me][2] * .5 * k, 32);
}
function cTr(R) {
  const { X, Y, k, N } = R, w = WK(), b = S.trW === w ? S.trB || 0 : 0, i = CP.rk ? CP.rk.findIndex(e => e.id === NET.uid) : -1, n = trLeft(), z = Math.max(1, .84 / k); const T0 = Math.max(16, H * .012) + 300; R.T0 = T0; trBoss(R, Y(812), Math.min(Y(806) - Y(380), Y(806) - T0));
  { const t = UI.t % 9; if (t > .5 && t < 5) { const s = '45초 동안 때려 봐라!'; x.font = '31px G'; const bw = x.measureText(s).width + 70; at(Math.min(W - bw / 2 - 14, X(512) + (Y(400) < R.T0 + 84 ? 330 : 150) * k), Math.max(Y(400), R.T0 + 84), Math.min(1, (t - .5) * 7, (5 - t) * 7), () => { talkB(-bw / 2, -44, bw, 104, -60); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '31px G'; x.fillText(s, 0, -4); }); } }
  tb(MNAME[TRB()], X(515), Y(957), Math.min(54, 66 * k), YE, 'center', 350 * k); tb(wkLeft(), W - 26, T0 - 143, 36, '#fff', 'right', 330);
  trRack(R, i < 0 ? -1 : i + 1);
  const lo = Y(1452) + 160 > N - 196, y1 = N - (lo ? 184 : 196), y2 = N - (lo ? 144 : 150); if (typeof hmFloor === 'function' && hmFloor(lo ? N - 232 : Y(1452) - 20, '#c9aee6')); else if (lo) { x.save(); x.beginPath(); x.rect(0, N - 216, W, H); x.clip(); wallB(N - 344, 560, '#9a7ab8', .2); x.restore(); sl('rail', -10, N - 230, W + 20, 26); } else wallB(Y(1452), 460, '#9a7ab8', .2);   /* 짧은 화면에는 성가퀴 없이 벽만 */ tb('내 점수 ' + fmt(b), W / 2 - 24, y1, 38, '#fff', 'right', 380); tb(i >= 0 ? '지금 ' + (i + 1) + '위' : !CP.rk ? '순위를 재는 중' : b ? '100위 밖' : '아직 참가 전', W / 2 + 24, y1, 38, YE, 'left', 380);
  tb('월요일에 적힌 수만큼 훈장! 내 훈장 ' + (S.med || 0) + '개, 모든 피해 +' + medPct().toFixed(1) + '% (최대 30%)', W / 2, y2, 32, '#fff', 'center', W - 30);
  bt('trg', n > 0 ? 'red' : 'gray', W / 2 - 280, N - 114, 560, 108, n > 0 ? '도전하기 ' + n + ' / 3' : '내일 또 만나요', trial, { z: 50, pulse: n > 0 });
}
/* 천에 적힌 한 줄: 상자 없이 가는 금으로만 나눈다 */
function inkRow(X0, Y, w, h, i, a, b, c, me) { const m = Y + h / 2; if (me) { x.fillStyle = 'rgba(255,225,74,.26)'; x.fillRect(X0, Y + 2, w, h - 4); } x.fillStyle = 'rgba(190,225,255,.3)'; x.fillRect(X0, Y + h - 2, w, 3); tk(i + 1, X0 + 44, m, 34, i < 3 ? RDK : DIK); tk(a, X0 + 92, m - (b && h > 74 ? h * .17 : 0), 34, INK, 'left', w * .46); if (b && h > 74) tk(b, X0 + 92, m + h * .22, 29, DIK, 'left', w * .46); tk(c, X0 + w - 14, m, 36, RDK, 'right', w * .3); }
const RKN = ['시련', '길드', '결투'];
function cRk({ X, Y, k, N }) { const T__ = Math.max(18, H * .012), lo = Y(400) < T__ + 440;
  const g = CP.rkG || 0, L = [CP.rk, CP.grk, CP.ark][g], nm = e => g === 1 ? gName(e.id) : e.name; signs('rk', RKN.map((n, i) => [i, n]), g, lo ? N - 90 : T__ + 340, v => { CP.rkG = v; CP.page = 0; }, { h: 80, low: 1, w: 176, z: 34, x: lo ? 16 : (W - 528) / 2 }); tb(wkLeft(), W - 30, Math.max(18, H * .012) + 157, 36, '#fff', 'right', 330);
  if (!L || !L.length) { [[515, 560], [235, 640], [793, 640]].forEach(([a, b]) => ic('lock', X(a), Y(b) - 40 * k, 60 * k)); return L ? tk('아직 아무도 없어요. 첫 번째가 되어 봐요!', X(512), Y(1180), 36, INK, 'center', 600 * k) : ldTx('rk', X(512), Y(1180), 38, NET.ok, () => cpRe()); }
  [[1, 235, 640, 726], [2, 793, 640, 726], [0, 515, 562, 672]].forEach(([i, a, b, c]) => { const e = L[i], cx = X(a), fy = Y(b), r = (i ? 62 : 80) * k; if (!e) return ic('lock', cx, fy - 36 * k, 56 * k); const me = g === 1 ? e.id === S.guild : e.id === NET.uid; if (g === 1) ic(gEm(e.id), cx, fy - r, r * 2.1); else face(cx, fy - r, r, '#3a6fd0', me ? 0 : rvFace(e.name)); if (!i) ic('r10', cx, fy - r * 2.15 + Math.sin(UI.t * 2) * 3, 76 * k); tk(nm(e), cx, Y(c), 32, me ? RDK : INK, 'center', 220 * k); tk(fmt(g === 1 ? e.s : e.score), cx, Y(c) + 32 * k, 33, RDK, 'center', 220 * k); if (g !== 1) hit('rw' + i, cx - 120 * k, fy - r * 2, 240 * k, r * 2 + 110 * k, () => look(e.id, e.name)); });
  const R_ = L.slice(3), y0 = Y(1000), yb = Math.min(Y(1382), N - (lo ? 108 : 70)), n = Math.max(3, Math.floor((yb - y0) / 82)), h = (yb - y0) / n, P_ = Math.ceil(R_.length / n), p = Math.min(CP.page || 0, Math.max(0, P_ - 1)); if (!R_.length) return tk('네 번째 자리가 비어 있어요', X(512), Y(1180), 34, DIK);
  R_.slice(p * n, p * n + n).forEach((e, q) => { const i = p * n + q + 3, y = y0 + q * h, me = g === 1 ? e.id === S.guild : e.id === NET.uid; inkRow(X(206), y, 618 * k, h, i, nm(e), g === 1 ? e.n + '명 참가' : e.ti, fmt(g === 1 ? e.s : e.score), me); if (g !== 1) hit('rw' + i, X(206), y, 618 * k, h, () => look(e.id, e.name)); });
  if (P_ > 1) { const y = N - 52; if (p) rb('pgp', arrow(-1), W - 246, y, 36, () => CP.page = p - 1); tb(p + 1 + ' / ' + P_, W - 146, y, 34); if (p < P_ - 1) rb('pgn', arrow(1), W - 48, y, 36, () => CP.page = p + 1); }
}
/* 79판: 용이 두른 둥근 탁자에 길드원이 둘러앉는다. 앞줄 넷과 뒷줄 넷, 더 있으면 넘긴다 */
const GSE = [[182, 1048], [366, 1072], [658, 1072], [842, 1048], [262, 884], [428, 872], [598, 872], [764, 884]], GEM_ = ['kS', 'kE', 'kT', 'kR', 'kD', 'kB'], gEm = id => GEM_[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];
function seats({ X, Y, k }, L, f, go) { const n = 8, P_ = Math.ceil(L.length / n), p = Math.min(CP.page || 0, Math.max(0, P_ - 1)), G_ = L.slice(p * n, p * n + n); [4, 5, 6, 7, 0, 1, 2, 3].forEach(q => { const e = G_[q]; if (!e) return; const [a, b] = GSE[q], bk = q > 3, r = (bk ? 38 : 48) * k, cx = X(a), fy = Y(b), id = 'gs' + q, [pic, nm, v, me] = f(e, p * n + q); at(cx, fy, prS(id, .93) * pp(q * .03), () => { shadow(0, 0, r * .9, .3); pic(0, -r, r); tb(nm, 0, (bk ? 14 : 18) * k, bk ? 29 : 32, me ? YE : '#fff', 'center', (bk ? 160 : 180) * k); tb(v, 0, (bk ? 42 : 52) * k, bk ? 29 : 32, YE, 'center', (bk ? 160 : 180) * k); }); hit(id, cx - (bk ? 80 : 90) * k, fy - r * 2, (bk ? 160 : 180) * k, r * 2 + (bk ? 62 : 66) * k, () => go(e)); });
  if (P_ > 1) { const y = Y(1210); if (p) rb('pgp', arrow(-1), X(110), y, 38, () => CP.page = p - 1); if (p < P_ - 1) rb('pgn', arrow(1), X(914), y, 38, () => CP.page = p + 1); } }
function cGd(R) {
  const { X, Y, k, N } = R, w = WK(), ban = (cx, a, b, z) => { const y = lines(a, X(cx), Math.max(Y(150), Math.max(18, H * .012) + 356), 33, 42, 124 * k, '#fff', 4, 1); if (b) tb(b, X(cx), Math.max(y + 24, Y(400)), z, YE, 'center', 152 * k); }, say = t => tb(t, X(512), Y(990), 38, '#fff', 'center', 640 * k);
  if (!S.guild) { ban(170, '함께 싸울 성을 세워요', '스무 명', 36); ban(856, '주마다 길드끼리 겨뤄요', '훈장 10개', 36); const L = CP.gl && CP.gl.slice().sort((a, b) => ((CP.grk || []).find(t => t.id === b.id) || { s: 0 }).s - ((CP.grk || []).find(t => t.id === a.id) || { s: 0 }).s); bt('gmk', 'red', W / 2 - 260, N - 128, 520, 118, S.best > 5 ? '길드 만들기' : '1-5를 깨면 만들어요', () => S.best > 5 ? ask('길드 이름', 10, '', mkGuild) : snd('no', .3), { z: 42 });
    if (!L || !L.length) return L ? say('아직 길드가 없어요. 처음 세워 봐요!') : ldTx('gd', X(512), Y(990), 38, NET.ok, () => cpRe()); note('길드를 누르면 바로 들어가요', W / 2, N - 160, 32); return seats(R, L, g => [(a, b, r) => ic(gEm(g.id), a, b, r * 2.3), g.name, fmt(((CP.grk || []).find(t => t.id === g.id) || { s: 0 }).s), 0], g => { snd('tap', .4); inGuild(g.id); }); }
  const me = (CP.grk || []).find(t => t.id === S.guild) || { s: 0, n: 0 }, f = gFoe(CP.gl, S.guild, w), fo = (CP.grk || []).find(t => t.id === f) || { s: 0, n: 0 }; ban(170, gName(S.guild), fmt(me.s), 44); ban(856, f ? gName(f) : '쉬는 주', f ? fmt(fo.s) : '참가 보상', f ? 44 : 30); if (f) tb('대', X(515), Y(195), 60); note(f ? '이기면 훈장 10개, 져도 4개! 위 열 명의 점수로 겨뤄요' : '새 길드는 다음 주부터 상대가 생겨요', W / 2, N - 146, 31);
  const L = CP.mem; if (!L) ldTx('gm', X(512), Y(990), 38, NET.ok, () => cpRe()); else seats(R, L, m => [(a, b, r) => face(a, b, r, '#3a6fd0', m.id === NET.uid ? 0 : rvFace(m.name)), m.name, m.wk === w ? fmt(m.dmg) : '0', m.id === NET.uid], m => look(m.id, m.name));
  bt('gch', 'blue', 20, N - 114, 404, 104, '길드 채팅', () => { snd('tap', .3); CP.tab = 'ch'; CP.room = 'g'; CP.chat = null; cpLoad(1); }, { z: 38 }); bt('gou', 'gray', 440, N - 114, 404, 104, UI.sure ? '한 번 더 누르면 나가요' : '길드 나가기', () => { if (!UI.sure) return UI.sure = 1, snd('no', .3); UI.sure = 0; outGuild(); }, { z: 34 });
}
function cCh({ X, Y, k, N }) {
  const T_ch = Math.max(18, H * .012), by = N - 116; signs('cr', [['hero', '모두'], ['g', '길드']], CP.room === 'hero' ? 'hero' : 'g', by + 12, r => { if (r !== 'hero' && !S.guild) { snd('no', .3); return toast('먼저 길드에 들어가 주세요'); } CP.room = r; CP.chat = null; cpLoad(1); }, { h: 88, low: 1, w: 150, z: 34, x: 14 }); at(436, by + 56, prS('nck', .94), () => { if (SAY) { sl('blue', -106, -48, 212, 96); tb('이름 바꾸기', 0, 0, 34, '#fff', 'center', 150); return; } sl('iron', -98, -44, 196, 88); tk('이름 바꾸기', 0, 2, 31, INK, 'center', 168); }); hit('nck', 338, by + 6, 196, 100, () => ask('내 이름', 8, nick(), v => { S.nick = v; save(); snd('up', .4); toast('이제 ' + v + ' 이에요'); if (S.guild) putMember(); })); bt('snd', 'red', 546, by, 302, 110, '글 쓰기', () => ask(CP.room === 'hero' ? '모두에게' : '길드에게', 40, '', say2), { z: 42 });
  const y0 = Math.max(Y(520), T_ch + 350), y1 = by - 14, L = CP.chat; if (!L || !L.length) return L ? tk('아직 조용해요. 먼저 말을 걸어 봐요', W / 2, (y0 + y1) / 2, 38, INK, 'center', W - 80) : ldTx('ch', W / 2, (y0 + y1) / 2, 38, NET.ok, () => cpRe());
  const h = 136, n = Math.max(1, Math.floor((y1 - y0) / h)); L.slice(-n).forEach((m, i) => { const y = y0 + i * h, me = m.uid === NET.uid, t = String(m.text).replace(BAD, '***'), X_ = me ? W - 112 : 112; face(X_, y + 62, 46, '#3a6fd0', me ? 0 : rvFace(m.name)); x.font = '34px G'; const bw = cl(x.measureText(t).width + 70, 170, 590), bx = me ? W - 176 - bw : 176; tk(m.name, me ? W - 188 : 188, y + 14, 30, me ? RDK : '#333c70', me ? 'right' : 'left', 320); sl(me ? 'blue' : 'pill', bx, y + 32, bw, 82); lines(t, bx + bw / 2, y + 73, 33, 36, bw - 40, INK, 1); if (!me) hit('m' + m.id, 26, y, W - 52, h - 4, () => { CP.sel = m; open('chatm'); }); });
}

/* ── 결투장: 원형 경기장. 다섯 상대가 저마다 단 위에 서 있다 ── */
/* 68판(대표님 12-29 04:26 「결투장 쪽 화면도 코드 같다」): 색만 바꾼 기사 다섯을 상자에 늘어놓던 것을 없앴다.
   서로 다른 여섯 인물. 한 명을 골라 무대 한가운데에 크게 세우고, 나머지는 아래에 얼굴로 */
function scArena(T) {
  const { X, Y, k, N } = room('arena', 640, T + 640, 900), t = tier(S.ar), nx = TIER.find(q => q[0] > S.ar), L = ARL, n = arT(); arLoad(); rvLoad(); head('결투장', T);
  /* 내 등급: 문장 천 하나 */
  { const y = T + 218; sl('plate', 22, y, W - 44, 112); ic('p_medal', 88, y + 54, 92); tb(t[1], 146, y + 38, 40, t[2], 'left', 190); tb(S.ar + '점', 146, y + 80, 31, '#fff', 'left', 190); if (nx) { pgauge(330, y + 28, 250, 30, S.ar - t[0], nx[0] - t[0], '#ffe45a', '#f5a200'); tb(nx[1] + '까지 ' + (nx[0] - S.ar) + '점', 455, y + 82, 30, '#dbe8ff', 'center', 260); } tb('남은 결투', 678, y + 36, 30, '#dbe8ff', 'center', 150); tb(n + ' / 5', 678, y + 78, 40, n ? YE : '#ff9db0'); }
  if (!L || !L.length) return void tb('상대를 부르는 중' + '.'.repeat(1 + UI.t * 2 % 3), W / 2, Y(960), 46);
  const V = L.slice(0, 5), c = UI.arc = Math.min(V.length - 1, UI.arc === undefined ? 2 : UI.arc), o = V[c], by = N - 142, py = by - 206, fy = Math.min(Y(1010), py - 150), top = T + 350, hh = Math.min(620, fy - top - 96), u = cl((UI.t - (UI.arT || 0)) / .28), g = RVK[rvKd(o)];
  shadow(W / 2, fy, 190, .4); at(W / 2 + (1 - ease(u)) * 260, fy, prS('arp', .97), () => { x.globalAlpha = Math.min(1, u * 2); const q = 1 + .012 * Math.sin(UI.t * 2.6); x.scale(2 - q, q); rvDraw(rvKd(o), 0, 0, hh); x.globalAlpha = 1; });
  tb(g[1], W / 2, top + 26, 30, '#ffd9f0', 'center', 500); tb(o.name, W / 2, top + 72, 62, '#fff', 'center', 620);
  hit('arp', W / 2 - 230, top + 110, 460, fy - top - 110, () => { snd('tap', .3); UI.w = { id: o.id, name: o.name, p: o }; open('prof'); });
  /* 힘 견주기 */
  { const y = fy + 24, d = o.pw / C.pw - 1; sl('pill', W / 2 - 330, y, 660, 88); tb('나', W / 2 - 268, y + 45, 31, '#dbe8ff', 'left'); tb(fmt(C.pw), W / 2 - 226, y + 46, 40, '#fff', 'left', 150); tb(Math.abs(d) < .02 ? '비슷해요' : d > 0 ? '더 세요' : '약해요', W / 2, y + 46, 36, Math.abs(d) < .02 ? YE : d > 0 ? '#ff9db0' : GRN, 'center', 150); tb(fmt(o.pw), W / 2 + 268, y + 46, 40, '#fff', 'right', 180); }
  /* 다른 상대 얼굴 */
  const fw = 148, gp = (W - 40 - fw * 5) / 4; V.forEach((q, i) => { const X0 = 20 + i * (fw + gp), a = i === c, id = 'ao' + i; at(X0 + fw / 2, py + fw / 2, (PR === id ? .94 : a ? 1.05 : .96) * pp(i * .04), () => { const z = fw * .8; x.save(); x.beginPath(); x.rect(-z / 2, -z / 2, z, z); x.clip(); gd('round', -z * .75, -z * .75, z * 1.5, z * 1.5); rvHead(rvKd(q), -z / 2, -z / 2, z); x.restore(); sl('picf', -fw / 2, -fw / 2, fw, fw); if (a) sl('self', -fw / 2 - 12, -fw / 2 - 12, fw + 24, fw + 24); tb(fmt(q.pw), 0, fw / 2 + 14, 30, q.pw > C.pw * 1.02 ? '#ff9db0' : GRN, 'center', fw); }); hit(id, X0 - 6, py - 6, fw + 12, fw + 44, () => { snd('tap', .4); if (i !== c) { UI.arc = i; UI.arT = UI.t; } }); });
  bt('are', 'gray', 22, by + 14, 250, 104, '상대 바꾸기', () => { snd('tap', .3); ARL = null; UI.arc = undefined; UI.arT = UI.t; arLoad(1); }, { z: 34 });
  bt('af', n > 0 ? 'red' : 'gray', 292, by, W - 314, 128, n > 0 ? '겨루기' : '내일 또 만나요', () => arGo(o), { z: n > 0 ? 54 : 40, pulse: n > 0 });
}

/* ── 원정 보물: 층마다 다른 땅이 꾸며진 진열장 ── */
/* 63판: 다섯 땅을 한 선반장에 빽빽이 쌓지 않고 땅 하나씩 크게. 창밖은 그 땅, 받침돌 넷에 그 땅의 보물, 아래 돌판에 모두 모으면 받는 것 */
function scKeep(T) {
  const s = tpS(), op = tpLand(), l = UI.kl = UI.kl === undefined ? op : UI.kl, on = l <= op, full = tpSet(l), n = [0, 1, 2, 3].filter(i => tpHas(l * 4 + i)).length, k0 = keepBg(l), { X, Y, k, N } = room('keep', 60, T + 200, 960);
  if (k0) { const [a, b, c, d] = [X(278), Y(166), 472 * k, 800 * k], z = Math.max(c / k0.width, d / k0.height); x.save(); x.beginPath(); x.rect(a, b, c, d); x.clip(); if (!on) x.globalAlpha = .55; x.drawImage(k0, a + (c - k0.width * z) / 2, b + (d - k0.height * z) * .45, k0.width * z, k0.height * z); x.restore(); x.globalAlpha = 1; { const f = rmImg('relicF'); if (f) x.drawImage(f, X(200), Y(140), 630 * k, 860 * k); } }
  head('원정 보물', T); tb(RG[l].n, X(512), Y(342), 62, on ? '#fff' : '#cfd6ea', 'center', 500 * k); tb(on ? '보물 ' + n + ' / 4' : l + 1 + '-1 부터 갈 수 있어요', X(512), Y(406), 38, on ? YE : '#fff', 'center', 500 * k);
  for (let i = 0; i < 4; i++) { const id = l * 4 + i, cx = X([168, 405, 637, 869][i]), fy = Y(1072), z = 196 * k, has = tpHas(id), key = 'kp' + id; at(cx, fy, (prS(key, .94)) * pp(i * .05), () => { shadow(0, 0, z * .36, .25); x.globalAlpha = has ? 1 : .42; tpDraw(id, 0, -z * .47 - (has ? Math.abs(Math.sin(UI.t * 1.6 + i)) * 5 : 0), z, !has); x.globalAlpha = 1; if ((s.g[id] || 0) > 1) tb('x' + s.g[id], z * .4, -z * .92, 38, YE); }); { const nm = has ? TPI[id][0] : on ? '아직 못 찾음' : '잠김'; x.font = zs(29) + 'px G'; tb(nm, cx, Y(1134), 30, has ? '#fff' : '#c9d8f2', 'center', 210 * k); } hit(key, cx - 108 * k, fy - z, 216 * k, z + 100 * k, () => { snd('tap', .3); toast(has ? TPI[id][1] : on ? '쉬는 동안 친구들이 찾아올 거예요' : '더 멀리 나아가면 찾을 수 있어요'); }); }
  /* 모두 모으면 받는 것 */
  { const y = Y(1302), G_ = [[0, full ? '다 모았어요' : '넷 모으면', '#fff'], ['d', '100', YE], ['gold', '+5%', YE]]; x.font = '34px B,G'; let tw = 0; const ws = G_.map(([i, t]) => { const v = x.measureText(t).width + (i ? 56 : 0); tw += v + 18; return v; }); at(X(511), y, Math.min(1.35, 570 * k / tw), () => { let q = -(tw - 18) / 2; G_.forEach(([i, t, c], j) => { if (i === 'd') dia(q + 24, -2, 22); else if (i) ic(i, q + 24, 0, 52); tb(t, q + (i ? 54 : 0), 0, 34, c, 'left'); q += ws[j] + 18; }); }); }
  if (0) { tb('찾은 보물 ' + tpN() + ' / 20', W / 2, Y(150), 46, YE, 'center', W - 60); tb('지금 방치 금화 +' + tpSets() * 5 + '%', W / 2, Y(204), 34, '#fff', 'center', W - 60); } else { tb('찾은 보물 ' + tpN() + ' / 20', W - 30, T + 144, 38, YE, 'right', 380); tb('지금 방치 금화 +' + tpSets() * 5 + '%', W - 30, T + 190, 30, '#fff', 'right', 380); }
  signs('kl', RG.slice(0, 5).map((r, i) => [i, r.n]), l, N - 92, i => { UI.kl = i; }, { h: 80, low: 1, z: 31 });
}
const KBG = {}, keepBg = l => { const n = RG[l].bg; if (IM[n]) return IM[n]; if (!KBG[n]) { KBG[n] = new Image(); KBG[n].src = 'art/' + n + '.jpg' + AQ(n + '.jpg'); } return KBG[n].complete && KBG[n].naturalWidth ? KBG[n] : null; };

/* ── 군단 지배자와 천상의 군주: 두 왕좌의 방 ── */
/* 63판: 비싼 상품은 상점의 작은 칸이 아니라 그 왕의 알현실에서 하나씩 본다(12-28 14:58 대표님 「게임 ui 이정도면 유료맞는거니」. 챗GPT: 그 값만큼 특별해 보이지 않는다, 그림 위에 설명이 겹친다) */
function scKing(T) {
  snLoad(1); const q = UI.kg = UI.kg === undefined ? ldS().o[0] && !ldS().o[1] ? 1 : 0 : UI.kg, { X, Y, k } = room('shop.king' + q, 236, T + 250, 940), s = ldS(), own = s.o[q], pr = ldPrice(q), f = Y(912), kh = Math.min(430, (f - T - 330) * .67), L = (S.tm || []).concat(['slime', 'bat', 'gobl']).filter((v, i, r) => MB[v] && r.indexOf(v) === i).slice(0, 2), p = pp(0, .5);
  /* 왕의 그림이 다 오기 전에 보통 기사를 세워 두면 그 값의 상품이 아닌 것처럼 보인다 */
  const rdy = ldImg() && thImg() && capeImg(q ? 'h_big' : 'k_big'); LGV = q; SNV = 3 + q; if (!rdy) UI.t = 0; try { if (rdy) { x.save(); x.translate(X(512) - W / 2 - 52, (1 - p) * 40); ldHall(f, kh * 1.06); x.restore(); bigK(X(512), f + 4, kh * (.94 + .06 * p)); L.forEach((id, i) => { const t = (UI.t + i * 1.3) % 2.6; ghost(id, X([214, 826][i]), f + 6, (HG[id] > 240 ? .4 : .4) * kh, t < .8 ? t / .8 : -1, UI.t + i, 1, i ? 1 : 0, 3 + q); }); } else tb('왕을 모셔 오는 중' + '.'.repeat(1 + performance.now() / 400 % 3), X(512), f - 200, 36, '#fff'); } finally { LGV = SNV = null; }
  topBar(T); rb('back', arrow(-1), 60, T + 158, 42, () => { snd('tap', .3); UI.pg = 5; UI.t = 0; }); tb(LDN[q], W / 2, T + 160, 74, q ? YE : '#e3c4ff', 'center', 520); tb(q ? '왕좌 둘까지, 두 군단을 모두 거느려요' : '흑룡 왕좌까지, 빼앗은 적이 내 군단으로', W / 2, T + 228, 35, '#fff', 'center', 640);
  /* 받침대 넷: 무엇을 얼마나 받는지 그림과 수로만 */
  [['lw' + q, '기사 모습', q ? '2종' : '1종'], ['lc' + q, '군단 옷', q ? '2종' : '1종'], ['x_sword', '신화 장비', '3개'], [1, '다이아', fmt(LDD[q]) + '개']].forEach(([i, t, m], n) => { const cx = X([169, 400, 626, 856][n]), u = pp(.12 + n * .08, .3); at(cx, Y(1076) + Math.sin(UI.t * 2 + n) * 4, u, () => { x.globalAlpha = .9; x.drawImage(glow(q ? '#ffe9a0' : '#c79bff'), -92 * k, -170 * k, 184 * k, 184 * k); x.globalAlpha = 1; if (i === 1) for (const [a, b, z] of [[-30, -38, 36], [32, -40, 34], [0, -74, 44]]) dia(a * k, b * k, z * k); else if (i === 'x_sword') kgGear(k); else pkIc(i, 0, -72 * k, 142 * k); }); (q ? tk : tb)(t, cx, Y(1174) - 20, 31, q ? INK : '#fff', 'center', 134 * k); (q ? tk : tb)(m, cx, Y(1174) + 20, 35, q ? RDK : YE, 'center', 120 * k); });
  /* 값: 단추는 하나 */
  const by = Y(1310), bh = 136 * k, on = s.lg === q; if (own) bt('ld' + q, on ? 'gray' : 'yel', X(130), by, 764 * k, bh, on ? '군단을 입혔어요' : '군단 입히기', () => { s.lg = s.th = on ? -1 : q; snS().on = on ? -1 : 3 + q; snLoad(); if (HN()) tmSet(); snd('eq', .6); save(); }, { z: 48 });
  else { if (pr < LDP[q]) { tl(won(LDP[q]), X(230), by + bh * .3, 36, q ? NAVY : '#dcd6ff', 'center', 220 * k); x.strokeStyle = '#ff6a6a'; x.lineWidth = 5; x.beginPath(); x.moveTo(X(140), by + bh * .32); x.lineTo(X(320), by + bh * .26); x.stroke(); tl('이미 낸 값을 뺐어요', X(230), by + bh * .74, 29, q ? NAVY : '#fff', 'center', 270 * k); } bt('ld' + q, 'yel', X(pr < LDP[q] ? 380 : 170), by, (pr < LDP[q] ? 560 : 684) * k, bh, won(pr), () => { snd('tap', .3); UI.pk = PKG.findIndex(p => p[0] === 'lord' + q); open('pk'); }, { z: 60, pulse: 1 }); }
  /* 옆의 왕으로 */
  const g = q ? 0 : 1, ax = q ? 58 : W - 58, ay = Y(700); rb('kgn', arrow(q ? -1 : 1), ax, ay, 46, () => { snd('swing', .4, 1.1); UI.kg = g; UI.t = 0; });
}
/* 신화 장비 셋을 겹쳐 세운다 */
const kgGear = k => [[3, -50, -48, 88], [1, 50, -50, 88], [0, 0, -76, 116]].forEach(([s_, a, b, z]) => ic(gic({ s: s_, e: 2 }), a * k, b * k, z * k));

/* ── 이김: 해 뜨는 언덕. 기사가 검을 높이 들고 친구들이 뛴다. 가장 좋은 것은 앞의 두 돌 위에 크게 ── */
function scWin(T) {
  const w = UI.w, B = H - 34, go_ = B - 160, ad = go_ - 116, k0 = Math.max(.66, Math.min((W - 20) / 860, (H + 14) / 1536)), up = H + 14 - 196 * k0 - (ad - 128), { X, Y, k } = room('win', 0, -up, 860, 1), g = w.it, hill = Y(858), p = cl(UI.t / .4), sh = Math.min(330, H * .19), sw = sh * 761 / 421, top = T + 2 + sh; HIT = [];
  const kh = Math.min(400, (hill - top) * .82), T3 = (S.tm || []).slice(0, 3), jn = w.jn >= 0;
  /* 기록의 쇠판은 기사 뒤에: 짧은 화면에서 치켜든 칼을 가리지 않는다 */
  if (!jn) at(W / 2, top + 34, pp(.08, .3), () => sl('iron', -W / 2 + 16, -44, W - 32, 88));
  if (jn) { poseK(Math.min(5, p * 5.4), X(742), hill - 26, kh * .7, 1 + .008 * Math.sin(UI.t * 5)); at(X(398), hill + 26, pp(.12, .3), () => bigA(w.jn, 0, 0, kh * 1.12)); tb('새 동료 ' + ANAME[w.jn] + '!', W / 2, top + 28, 54, YE, 'center', W - 60); tb(['세 번째에 누르면 적을 모두 얼려요', '세 번째에 누르면 번개가 이어져요', '세 번째에 누르면 가장 센 적을 태워요'][w.jn], W / 2, top + 82, 34, '#fff', 'center', W - 60); } else T3.forEach((id, i) => { const j = Math.abs(Math.sin(UI.t * 5 + i * 1.3)) * 34 * cl((UI.t - .25) * 3), gh = kh * (HG[id] > 240 ? .52 : .5), hw = MB[id][0] * gh / MB[id][4] * .42, px = Math.max(hw + 4, Math.min(W - hw - 4, X([270, 196, 800][i]))), py = hill + [4, 52, 24][i]; shadow(px, py, 52, .26); ghost(id, px, py - j - MFL(id) * .5, gh, -1, UI.t + i, 1, i < 2 ? 1 : 0, frAu(id)); });
  if (!jn) poseK(Math.min(5, p * 5.4), X(520), hill + 16 - Math.abs(Math.sin(UI.t * 4)) * 6 * p, kh * .98, 1 + .008 * Math.sin(UI.t * 5)); at(W / 2, T + 2 + sh / 2, pp(0, .34), () => emb(1, sh));
  /* 싸움의 기록 셋: 글자판 바로 밑 하늘에 한 줄 */
  if (!jn) [['빼앗은 힘', G.steal, 0], ['완벽', G.perf, 1], ['최고 연속', G.best, 2]].forEach(([n, v, i]) => { const cx = W / 2 + (i - 1) * 272, y = top + 34; at(cx, y, pp(.12 + i * .1, .3), () => { ic('gem' + i, -96, 0, 62); tb(n, -58, 0, 33, '#fff', 'left', 122); x.font = '33px B,G'; tb(v, -46 + Math.min(122, x.measureText(n).width), 0, 44, YE, 'left', 66); }); });
  { const cx = X(262), ty = Y(1072); at(cx, ty, pp(.4), () => { shadow(0, 4, 120 * k, .22); ic('gold', 0, -56 * k, 184 * k); }); tb('+' + fmt(G.earn * (w.x2 ? 2 : 1)), X(243), Y(w.x2 ? 1262 : 1276), 54, YE, 'center', 250 * k); if (w.x2) tb('두 배!', X(243), Y(1312), 32, '#fff'); }
  if (g) { const cx = X(765), ty = Y(1072), s = 150 * k; at(cx, ty, pp(.5), () => { shadow(0, 4, 110 * k, .22); if (g.g > 3) burst(0, -s * .55, s * .7, GR[g.g].c, UI.t * .3, 12); box(g, -s / 2, -s - 4, s); }); tb(GR[g.g].n + ' ' + EL[g.e].n + ' ' + GSL[g.s], cx, Y(1172), 35, '#fff', 'center', 400 * k); tb(GST[g.s] + ' +' + g.p + '%', X(783), Y(1256), 36, YE, 'center', 252 * k); tb(w.up ? g.star ? '별이 붙었어요!' : w.o ? '더 좋아서 바꿔 끼었어요' : '바로 끼었어요' : '가방에 넣었어요', X(783), Y(1300), 30, GRN, 'center', 252 * k); }
  { const v = G.pf ? PTY : S.pity, y = Y(1350); pgauge(W / 2 - 280, y, 560, 34, v, PTY, '#ffe88a', '#ffb21a'); tb(G.pf ? '게이지가 꽉 차서 전설 장비!' : '전설 게이지 ' + v + ' / ' + PTY, W / 2, y + 17, 31, '#fff', 'center', 520); const t = w.re && UI.cd > 3 ? w.re : [G.jump ? G.jump + '판 건너뛰기!' : '', w.dp > 0 ? '전투력 ▲ ' + fmt(w.dp) : '', G.dia ? '다이아 +' + G.dia : ''].filter(Boolean).join('  '); if (t) tb(t, W / 2, y + 66, 42, YE, 'center', W - 60); }
  bt('x2', w.x2 ? 'gray' : 'yel', 152, ad, W - 304, 108, w.x2 ? '두 배로 받았어요' : SHOP.ad && !payNa() ? '광고 보고 금화 두 배' : '금화 두 배로 받기', twice, { z: 38, d: .55 }); const hot = w.first && w.st === 3; bt('hm', hot ? 'red' : 'blue', 24, go_, 326, 154, hot ? '강화하러' : '사냥하기', () => { snd('tap', .4); home(hot ? 'up' : ''); }, { z: 48, d: .6, dot: canUp(), pulse: hot }); bt('nx', hot ? 'blue' : 'red', 362, go_, W - 386, 154, UI.cd > 0 ? '다음 판 ' + Math.ceil(UI.cd) : '다음 판', () => go(S.st), { z: 60, d: .6, pulse: !hot });
}

/* ── 짐: 해 질 녘 야영지. 검을 짚고 숨을 고르는 기사, 막힌 까닭, 다음 길을 가리키는 이정표 셋(돈 드는 것은 없다) ── */
function scLose(T) {
  const wy = whyT(), r = recU(S.best), go_ = H - 196, k0 = Math.max(.66, Math.min((W - 20) / 930, (H + 14) / 1536)), up = H + 14 - 214 * k0 - (go_ - 34), { X, Y, k } = room('lose', 0, -up, 930, 1), sh = Math.min(330, H * .18), sw = sh * 793 / 482, fy = Y(1082), gap = Math.max(0, Y(560) - T - sh - 200), y0 = T + gap * .3, top = y0 + sh + 24 + gap * .16, kh = Math.min(420, (fy - top) * .8), u = canUp(), ps = C.pw >= r; HIT = [];
  poseK(24, X(505), fy, Math.min(kh, 300 * k), 1 + .014 * Math.sin(UI.t * 1.9)); at(W / 2, y0 + sh / 2 + 6, pp(0, .34), () => emb(0, sh));
  { const t = UI.t % 1.6 / 1.6; x.fillStyle = '#ff9a2a'; for (let i = 0; i < 4; i++) { const q = (t + i * .25) % 1; x.globalAlpha = 1 - q; x.fillRect(X(886 + Math.sin(i * 2.1 + q * 4) * 30), Y(740 - q * 130), 7, 7); } x.globalAlpha = 1; }
  const own = ownL().length > 3, fit = S.why && S.tm ? gdTeam(S.why.st).filter(id => !S.tm.includes(id)).slice(0, 3) : [], nf = !fit.length && S.why && S.tm && !wkCan() ? KRO[kd(S.why.st)].map(r => MN.find(id => !owned(id) && MRL[id] === r && whereM(id)[0])).find(Boolean) : 0; [['up', '강화', u ? '금화가 모였어요' : '금화로 세지기', u, () => home('up'), 188, 250], ['gold', '빠른 방치', fqD().n ? '다이아 ' + FQC : '오늘 공짜 1번', !fqD().n, () => { UI.s = ''; open('fast'); }, 513, 286], ['dex', nf ? '새 친구' : own ? '친구 바꾸기' : '친구 보기', nf ? '훔치러 가기' : fit.length ? '눌러서 바로 바꿔요' : own ? '판에 맞는 친구로' : '빼앗아 모아요', fit.length > 0, () => { if (nf) return goSteal(nf); if (!fit.length) return home('dex'); gdFit(S.why.st); open('lose'); }, 838, 250]].forEach(([i, n, d, hot, f, a, w], q) => { const cx = X(a), y = Y(1266), pw = w * k; at(cx, y, (prS('w' + q, .94)) * pp(.1 + q * .06), () => { ic(i, 0, -100 * k, 100 * k); tk(n, 0, -16 * k, 38, INK, 'center', pw - 30); tk(d, 0, 24 * k, 30, q === 1 && fqD().n ? RDK : GNK, 'center', pw - 14); if (hot) dot(pw / 2 - 12, -52 * k); }); hit('w' + q, cx - pw / 2 - 6, Y(1140), pw + 12, Y(1350) - Y(1140), () => { snd('tap', .4); f(); }); });
  { const y = top, h = fit.length || nf ? 234 : wy ? 176 : 136; sl('rowL', 34, y - 22, W - 68, h + 44); tk('필요한 전투력 ' + fmt(r) + ', 지금 ' + fmt(C.pw), W / 2, y + 34, 34, ps ? GNK : RDK, 'center', W - 120); pgauge(96, y + 58, W - 192, 28, C.pw, r, ps ? '#8dff9e' : '#ffd36a', ps ? '#2fc46a' : '#ff8a2a'); if (fit.length || nf) { tk(wy[0], W / 2, y + 117, 31, INK, 'center', W - 120); tk(nf ? '필요한 친구' : '데려갈 친구', 74, y + 178, 34, RDK, 'left', 190); (nf ? [nf] : fit).forEach((id, i, L_) => { const w_ = 540 / L_.length, X_ = 312 + i * w_; ghost(id, X_, y + 214, HG[id] > 240 ? 66 : 74, -1, UI.t + i, 1, 1, frAu(id)); tk(MNAME[id] + (nf ? ', ' + MRN[MRL[id]] : ''), X_ + 56, y + 180, 32, INK, 'left', w_ - 104); }); } else if (wy) { tk(wy[0], W / 2, y + 117, 31, INK, 'center', W - 120); tk(wkCan() ? MNAME[bossOf(S.best)] + '의 ' + wkB(S.best)[1] + ', 훔칠 수 있어요' : wy[1], W / 2, y + 148, 31, RDK, 'center', W - 120); } else tk(ps ? '힘은 충분해요. 맞받기로 이겨 봐요!' : '이정표 셋 가운데 하나로 뚫어 봐요', W / 2, y + 116, 31, INK, 'center', W - 120); }
  const wk = wkCan(); if (!wk) { bt('hm', 'blue', 24, go_, 400, 154, '돌아가기', () => { snd('tap', .4); home(); }, { z: 50, d: .2 }); bt('ag', 'red', 440, go_, 400, 154, '도전하기', () => { UI.s = ''; go(S.best); }, { z: 52, d: .25, pulse: !u }); }
  else { bt('hm', 'gray', 20, go_, 176, 154, '돌아가기', () => { snd('tap', .4); home(); }, { z: 36, d: .2 }); bt('ag', 'blue', 208, go_, 210, 154, '도전하기', () => { UI.s = ''; go(S.best); }, { z: 42, d: .22 }); bt('wkg', 'red', 430, go_, 414, 154, '', wkGo, { d: .25, pulse: 1 }); at(430 + 207, go_ + 77, pp(.25), () => { wkM(wkB(S.best)[0], 0, -140, -6, 104); tb('약점 훔치러', 48, -26, 46, '#fff', 'center', 264); tb('가기', 48, 26, 46, '#fff', 'center', 264); }); }
}

/* ── 시련 끝: 같은 둥지의 비석에 기록을 새긴다 ── */
function scTrial(T) {
  const w = UI.w, go_ = H - 196, k0 = Math.max(.56, Math.min((W - 20) / 900, (H + 14) / 1536)), up = H + 14 - 106 * k0 - (go_ - 210) - 176, R = room('trial', 0, -Math.max(0, up), 900, 1), { X, Y, k } = R, fy = Y(816); HIT = []; poseK(5, X(490), fy - Math.abs(Math.sin(UI.t * 4)) * 5, Math.min(430, (fy - T - 200) * .86)); if (w.up) ic('r10', X(496), fy - Math.min(430, (fy - T - 200) * .86) * 1.0 + Math.sin(UI.t * 3) * 5, 104 * k); flagT('시련 끝!', T + 84, 66);
  trRack(R, w.rank || -1); const wy = Math.min(Y(1452), go_ - 214); wallB(wy, H - wy + 20, '#9a7ab8', .2);
  at(X(515), Y(957), pp(.1, .3), () => tb(fmt(w.p), 0, 0, Math.min(72, 86 * k), YE, 'center', 360 * k)); if (w.up) fgT('이번 주 최고 기록!', W / 2 - 150, Y(872), 36);
  tb('점수 ' + fmt(w.p) + ', 피해 ' + fmt(w.dealt), W / 2, go_ - 82, 34, '#fff', 'center', W - 60); tb(w.rank ? '지금 ' + w.rank + '위' : w.rank === 0 ? '100위 밖이에요' : NET.ok === false ? '연결되면 순위에 올라가요' : '순위를 재는 중...', W / 2, go_ - 36, 44, YE, 'center', W - 60);
  bt('t2', trLeft() > 0 ? 'blue' : 'gray', 24, go_, 400, 154, trLeft() > 0 ? '한 번 더 ' + trLeft() : '내일 또', trial, { z: 48, d: .4 }); bt('t3', 'red', 440, go_, 400, 154, '순위 보기', () => { snd('tap', .4); home('comp'); CP.tab = 'rk'; CP.rkG = 0; }, { z: 48, d: .45, pulse: 1 });
}

/* 천 위에 놓인 물건 하나: 네모 칸 대신 등급 색의 둥근 깔개 */
/* 73판: 코드로 칠한 둥근 깔개를 걷고 다른 화면과 같은 등급 테에 넣는다 */
function clothIt(g, s) { gslot(g, 0, -s * .06, s * .9); }

/* ── 세지는 길: 갈림길의 표지판. 판을 누르면 그리로 간다 ── */
const CRP = [[512, 347, 1, 2.6], [492, 586, 0, 1.6], [512, 843, 1, 1.4], [492, 1074, 0, -1.8]];
function scTips(T) {
  const L = tipL().slice(0, 4), st = S.fm ? S.best : CUR(), ok = achOk(), go_ = H - 170, k0 = Math.max(.66, Math.min((W - 20) / 780, (H + 14) / 1536)), up = H + 14 - 110 * k0 - (go_ - 8), { X, Y, k } = room('tips', 0, -Math.max(0, up), 780, 1); HIT = []; { const ty = Math.max(T + 60, Math.min(Y(150), T + 120)), cr = ty + 36 > Y(100); tb('세지는 길', cr ? 172 : W / 2, ty, cr ? 54 : 64); }   /* 짧은 화면에서는 용을 덮지 않게 왼쪽 하늘로 */
  [['k' + kd(st), SN_(st) + ' ' + KDN[kd(st)][0] + ' 공략', KTIP[kd(st)], () => { UI.gs = st; open('guide'); }, 9], ...L.map(([i, t, d, f], q) => [i, t, d, f, q])].slice(0, 4).forEach(([i, t, d, f, id], q) => { const [a, b, lf, ro] = CRP[q], w = 530 * k, cx = X(a), cy = Y(b); at(cx, cy, (prS('tp' + id, .96)) * pp(q * .04), () => { x.rotate(ro * .01745); ic(i, -w / 2 + (lf ? 32 : 44) * k, 0, 96 * k); const l = -w / 2 + 100 * k; x.font = Math.max(zs(29), FZ()) + 'px B,G'; const dw = w - (lf ? 124 : 150) * k, two = x.measureText(d).width > dw * 1.08; tk(t, l, (two ? -36 : -26) * k, two ? 34 : 37, INK, 'left', w - 110 * k); lines_(d, l, (two ? 2 : 16) * k, two ? 27 : 29, dw); }); hit('tp' + id, X(a - 330), cy - 74 * k, 660 * k, 148 * k, () => { snd('tap', .4); f(); }); });
  bt('k0', ok ? 'yel' : 'blue', W / 2 - 330, go_, 316, 128, '업적', () => { snd('tap', .3); open('ach'); }, { z: 44, pulse: ok }); if (ok) dot(W / 2 - 34, go_ + 14); bt('k1', 'blue', W / 2 + 14, go_, 316, 128, '닫기', () => { UI.s = ''; snd('tap', .3); }, { z: 44 });
}
/* 왼쪽으로 붙인 글: 두 줄까지 */
function lines_(s, X, Y, z, mw) { z = Math.max(zs(z), FZ()); x.font = z + 'px B,G'; if (x.measureText(s).width <= mw * 1.08) return tk(s, X, Y + z * .35, z, '#333c70', 'left', mw); const W_ = s.split(' '); let a = ''; while (W_.length && x.measureText(a + ' ' + W_[0]).width <= mw) a += (a ? ' ' : '') + W_.shift(); tk(a, X, Y, z, '#333c70', 'left', mw); tk(W_.join(' '), X, Y + z * 1.12, z, '#333c70', 'left', mw); }
/* 던전, 탑, 결투, 결전의 끝: 이김과 짐의 두 땅을 같이 쓴다 */
function endRm(ok) { const sp = ok ? 860 : 930, k0 = Math.max(.66, Math.min((W - 20) / sp, (H + 14) / 1536)); return room(ok ? 'dunwin' : 'dunlose', 0, ok ? -(H + 14 - 680 * k0 - H * .585) : -Math.max(0, H + 14 - 214 * k0 - (H - 240)), sp, 1); }
