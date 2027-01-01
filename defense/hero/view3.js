'use strict';
/* ── 83판: 싸움 화면을 처음부터 다시 짬 ──
   12-31 00:43 대표님 「정신이없고 … 피는 다는건지도 모르겠고 … 엄청 빠르고 … 누루는거 아직도 뭐가뭔지 … 버튼이나 구성등도 아무리 바꿔도 그대로고」, 00:44 「구성틀을 벗어나지못하네」.
   버린 것: 아래 성벽과 일곱 칸 줄, 목표 단추와 강화 단추 줄, 기술 줄, 옆 단추, 싸움 도중의 안내 카드와 띠와 흔들리는 글씨, 겹친 고리.
   남긴 것: 위 왼쪽에 내 얼굴과 큰 체력 막대, 기사 머리 위에도 같은 막대, 땅 위에 뜬 둥근 것 셋(강화, 빼앗기, 메뉴). 싸움터가 화면 끝까지.
   싸움의 셈은 그대로다. 시간 전체를 늦춘 것(SPS)이라 이길 확률이 안 바뀐다. 끄는 스위치 V3 = 0 */
let V3N = null, V3 = 1, V3H = 0, V3L = 0; const v3 = () => V3 && HN() && G.st !== 'home' && !window.NSV;
SPS[0] = .7; SPS[1] = 1.05; let V3Z = .76, V3D = .1; /* 12-31 02:08 대표님 「너무확대된거아녀? 이런게임못봤는데」: 1.28배로 키웠더니 기사 키가 화면의 13.3%(버섯커 7, 세븐나이츠 7, 슬라임 4.7, 우리 81판 9). 10%를 넘지 않는다(kit/size83.py) */ const V3W = [1.25, 1.6]; /* 칼싸움만 느리게. 걷고 줄 서는 동안은 빠르게 해서 한 판 길이와 금화가 줄지 않게(챗GPT 83 상의: 시간을 늦추면 같은 싸움이 47% 길어진다) */
function v3Top(T) {
  const p = cl(P.hp / C.hp), q = cl(P.show / C.hp), lo = p < .35, sh = P.hurt > 0 ? Math.sin(G.t * 90) * 7 * Math.min(1, P.hurt * 6) : 0, Y = T + 60;
  const [mx] = bigBar('bhp', 86 + sh, Y, 452, p, q, lo ? '#ff8a7a' : '#7df08a', lo ? '#d62b3c' : '#23a848'); tb(fmt(P.show) + ' / ' + fmt(C.hp), mx, Y + 2, 34, '#fff', 'center', 320);
  face(72 + sh, Y, 58); if (P.hurt > .02) { x.globalAlpha = Math.min(.5, P.hurt * 3); for (const r of [92, 74]) x.drawImage(glow('#ff2a3c'), 72 + sh - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; }
  hit('v3f', 10, Y - 60, 530, 120, () => { snd('tap', .4); UI.p = 'gear'; UI.t = 0; });
  const st = CUR(), y2 = Y + 78; tb(SN_(st), 34, y2, 36, YE, 'left'); const w0 = 34 + x.measureText(SN_(st)).width + 16; bar(w0, y2 - 9, 510 - w0, 16, G.prog, G.prog, '#7fe9ff', '#1fa8e8'); { const b = typeof bossOf === 'function' && isB(st) ? bossOf(st) : 0; if (b && MB[b]) x.drawImage(icon(b), 492, y2 - 27, 52, 52); else ic('crown', 518, y2 - 4, 40); }
  HIT.push([20, y2 - 30, 520, 60, () => { snd('tap', .4); UI.p = 'castle'; UI.cs = S.st; UI.t = 0; }, 'stg', 1]);
  { const q = G.gqF; if (q && q.t < 1.5) { const u = ease(cl(q.t / .25)), a = Math.min(1, (1.5 - q.t) * 3); x.globalAlpha = a; ic('gold', 640, Y + 92 - 14 * u, 52); tb('+' + fmt(q.gold), 672, Y + 93 - 14 * u, 44, YE, 'left', 180); if (q.d) tb('다이아 +' + q.d, 672, Y + 142 - 14 * u, 34, '#bff2ff', 'left', 180); x.globalAlpha = 1; } }
  ic('gold', 640, Y - 26, 48); tb(fmt(S.gold), 672, Y - 25, 36, '#fff', 'left', 180); ic('dia9', 640, Y + 26, 42); tb(fmt(S.dia), 672, Y + 27, 36, '#fff', 'left', 180);
}
/* 기사 머리 위의 체력: 늘 눈이 가 있는 자리 */
function v3Hp() {
  if (!v3() || G.st === 'win' || G.st === 'lose' || !(P.hp > 0)) return; const X = P.X + KGV, Y = P.Y + (P.jy || 0) * .4 - 346, w = 164, h = 22, p = cl(P.hp / C.hp), q = cl(P.show / C.hp); bar(X - w / 2, Y, w, h, p, q, p < .35 ? '#ff8a7a' : '#7df08a', p < .35 ? '#d62b3c' : '#23a848');
}
/* 둥근 단추 하나 */
function v3Rd(id, i, n, X, Y, r, d, f, on) { at(X, Y, prS(id, .9), () => { if (on) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 + .3 * Math.sin(UI.t * 6); x.drawImage(glow(YE), -r * 1.8, -r * 1.8, r * 3.6, r * 3.6); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } gd('round', -r, -r, r * 2, r * 2); ic(i, 0, 0, r * 1.25); tb(n, 0, r + 14, 36, on ? YE : '#fff', 'center', 220); }); if (d) dot(X + r * .7, Y - r * .7, 'h'); hit(id, X - r - 14, Y - r - 10, r * 2 + 28, r * 2 + 60, f); }
function v3Menu(T) {
  const lk = f => () => { if (S.best <= 3) return toast('1-3 을 깨면 열려요'); f(); }, pg = p => { UI.p = p; UI.t = 0; UI.odds = 0; }, an = S.best > 1 ? allCan() : 0;
  const A = [['v_up', NVI.up, '강화', 0, () => drOpen('up')], ['v_ge', NVI.gear, '장비', mrgN() > 0 || S.bag.some(g => better(S.eq[g.s], g)), () => drOpen('gear')], ['v_de', 'book', '내 편', S.dxN || brOk(), () => drOpen('dex')], ['v_sk', NVI.skill, '기술', SKO.some(id => skOn(id) && S.sp >= skC(id)), () => drOpen('skill')], ['v_sh', NVI.shop, '상점', S.gf !== TD() || shopDot(), () => pg('shop')], ['v_ad', NVI.adv, '모험', advOk(), lk(() => pg('adv'))], ['v_co', NVI.comp, '경쟁', trLeft() > 0 && S.best > 3, lk(() => pg('comp'))], ['v_da', 'gift', '보상', an || dqOk(), an ? allGet : () => pg('day')], ['v_fa', 'gold', '금화', !fqD().n, () => open('fast')], ['v_ho', 'quest', '지도', 0, () => pg('castle')], ['v_ti', 'p_star', '추천', tipHot(), () => open('tips')], ['v_se', 'set', '설정', 0, () => open('set')]];
  const of_ = OFQ(); if (of_) A.push(['v_of', of_[4] < 0 ? 'p_card' : 'gift', of_[0] === 'a' ? '입어 보기' : of_[1], 1, () => { S.sn.g[of_[0]] = 1; plog('k', [of_[0], 'o']); save(); of_[3](); }]); if (wyAsk()) A.push(['v_wy', 'p_medal', '어떤 기사', 1, () => wyOpen()]);
  if (spOpen()) A.push(['v_sp', 'tri', spI() ? '빠르게 켬' : '빠르게 끔', 0, spTog]);
  if (jobT() && !S.job) A.push(['v_jo', 'sk', '전직', 1, () => pg('job')]); if (evwOn()) A.push(['v_ev', 'n_adv', '이벤트', evwDot(), () => pg('ev')]);
  if (townMenu(A)) return;   /* 93판: 표가 아니라 마을 그림에서 집을 누른다(frame.js) */
  /* 판 없이: 싸움터를 짙게 가라앉히고 물건 그림을 크게 바로 놓는다(흰 판에 줄 세운 표가 되지 않게) */
  if (UI.t < V3L) V3L = UI.t; const u = ease(cl((UI.t - V3L) / .18)), B = A.slice(0, 8), C_ = A.slice(8), cw = W / 4, rh = Math.min(290, H * .165), Y = H * .3; HIT = []; HIT.push([0, 0, W, H, () => { V3H = 0; snd('tap', .3); }, 'v3x', 1]); x.fillStyle = `rgba(14,24,84,${.88 * u})`; x.fillRect(0, 0, W, H);
  ic('gold', 60, 70, 62); tb(fmt(S.gold), 100, 72, 46, '#fff', 'left', 260); ic('dia9', 400, 70, 56); tb(fmt(S.dia), 438, 72, 46, '#fff', 'left', 220); tb(nick(), W / 2, Y - rh * .92, 40, '#bfe4ff'); tb('전투력 ' + fmt(C.pw), W / 2, Y - rh * .92 + 58, 58, YE);
  B.forEach(([id, i, t, d, f], k) => { const X = cw * (k % 4 + .5), y = Y + rh * (k >> 2) + 30 * (1 - u); at(X, y, prS(id, .88) * (.7 + .3 * u), () => { if (i === 'book') { const m = (S.tm || [])[0] || 'slime'; ghost(m, 0, 70 - MFL(m) * .4, 132, -1, UI.t, 1, 1, 0); } else ic(i, 0, 0, 158); tb(t, 0, 108, 46, '#fff', 'center', cw - 10); }); if (d) dot(X + 62, y - 62, 'n'); hit(id, X - cw / 2 + 4, y - 90, cw - 8, rh - 10, () => { snd('tap', .4); V3H = 0; f(); }); });
  const y2 = Y + rh * 2 + 26, w2 = W / C_.length; C_.forEach(([id, i, t, d, f], k) => { const X = w2 * (k + .5); at(X, y2, prS(id, .88) * (.7 + .3 * u), () => { ic(i, 0, 0, 92); tb(t, 0, 72, 36, '#d3e6ff', 'center', w2 - 6); }); if (d) dot(X + 40, y2 - 38, 'n'); hit(id, X - w2 / 2 + 4, y2 - 60, w2 - 8, 170, () => { snd('tap', .4); V3H = 0; f(); }); });
  v3Rd('v3c', 'tri', '싸움으로', W / 2, H - 176, 78, 0, () => { V3H = 0; snd('tap', .3); }, 1);
}
/* 87판(대표님 12-31 20:10 「너무줄였나? 뭘 해야할지 난 모르겠는데」): 단추는 셋 그대로 두고, 지금 할 일 하나를 말로 적는다. 셈은 32판의 목표(goal.js)를 그대로 쓴다. 누르면 그 일을 하는 곳으로 */
function nowDo() {
  const g = gqCur(), [k, n, , , e, id] = g, v = gqV(g), m = gqN(g); if (gqOk(g)) return { t: '다 했어요! 눌러서 받기', i: 'gift', ok: 1, r: gqG(g), d: g[3] || 0 };
  /* 금화가 네 번 올릴 만큼 쌓이면 다른 목표보다 강화부터(안내만 따라가는 로봇이 7분 동안 안 세졌다) */ { const q = canUp() && qkK(); if (q && (k === 'st' || k !== 'up' && S.gold >= cost(q) * 4)) return { t: UP[q].n + ' 강화하기', i: { atk: 'i_at', hp: 'i_hp', sk: 'i_sk', crit: 'i_cr' }[q], f: () => drOpen('up') }; } if (k === 'st') { return { t: '싸워서 ' + SN_(n) + (kd(n) === 'B' ? ' 보스' : '') + ' 이기기', i: 'crown', na: 1, f: () => toast('빛나는 적이 나오면 가운데를 눌러 빼앗아요') }; }
  if (k === 'up') if (canUp()) return { t: '강화 ' + (e || n) + '번 하기', i: 'up', v, m, f: () => drOpen('up') }; { const c = Math.min(...Object.keys(UP).filter(q => upG(q) > 0).map(cost)); return { t: '싸워서 금화 모으는 중', i: 'gold', s: fmt(S.gold) + ' / ' + fmt(c), na: 1, f: () => drOpen('up') }; }
  if (k === 'sk') return { t: '기술 하나 키우기', i: NVI.skill, f: () => drOpen('skill') };
  if (k === 'sn') return { t: SKD[id][0] + ' ' + n + '단계까지', i: NVI.skill, v, m, f: gqGo };
  if (k === 'fr') return { t: MNAME[id] + ' ' + n + '별까지', i: 'dex', v, m, f: gqGo };
  if (k === 'fast') return { t: '공짜 금화 받기', i: 'gold', f: gqGo };
  return { t: k === 'pu' ? '장비 10번 뽑기' : '장비 한 번 뽑기', i: NVI.gear, v: k === 'pu' ? v : 0, m: k === 'pu' ? m : 0, f: gqGo };
}
function nowRow(Y) {
  if (S.best < 2 || G.cut || gqBusy() || G.st === 'win') return; const o = nowDo(), h = 92, z = 40; x.font = z + 'px B,G'; const t = o.t, w = Math.min(W - 60, Math.max(470, x.measureText(t).width + (o.s ? 170 + x.measureText(o.s).width : o.m ? 330 : o.ok ? 350 : 200))), X = W / 2 - w / 2;
  if (SAY && amRdy() && sayAm()) return; if (SAY && o.na) return sayNow(o, Y);
  at(W / 2, Y, PR === 'now' ? .95 : o.ok ? 1 + .025 * Math.sin(UI.t * 6) : 1, () => { x.translate(-w / 2, 0); sl(o.ok ? 'yel' : SAY ? 'blue' : 'pill', 0, -h / 2, w, h); if (o.i === 'dex') x.drawImage(icon(gqCur()[5]), 22, -40, 80, 80); else ic(o.i, 62, -2, 84); let r = w - 34; if (o.ok) { const s_ = '+' + gqF(o.r); x.font = '38px B,G'; tb(s_, r, 0, 38, YE, 'right'); r -= x.measureText(s_).width + 30; ic('gold', r, 0, 46); r -= 30; } else { if (!o.na) { ic('arr', r - 14, 0, 40); r -= 52; } if (o.m || o.s) { const s_ = o.s || o.v + '/' + o.m; x.font = '36px B,G'; tb(s_, r, 0, 36, YE, 'right'); r -= x.measureText(s_).width + 14; } } tb(t, 114, 0, z, '#fff', 'left', r - 114); if (!o.ok) tb('지금 할 일', 34, -h / 2 - 9, 32, YE, 'left', 200); });
  HIT.push([X, Y - h / 2 - 6, w, h + 12, () => { if (o.ok) return gqGet(0); plog('p', (S.goal || {}).i || 0); snd('tap', .4); o.f(); }, 'now', 1]);
  if (!o.ok && S.best <= 3 && (S.qkN || 0) + upT() < 3 && canUp()) gqTri(W / 2, Y - 56, Math.abs(Math.sin(UI.t * 6)) * 14);
}
/* 옛 줄(목표, 저절로 받기)은 화면 밖에서 돌려 셈만 살린다 */
function v3Off(f) { const n = HIT.length; x.save(); x.beginPath(); x.rect(0, 0, 0, 0); x.clip(); x.translate(4000, 0); try { f(); } finally { x.restore(); HIT.length = n; } }
/* 싸움터를 화면 가운데로, 크기는 10% 아래로 */
{ const z0 = size; size = function () { z0(); if (V3 && BS0) { BS0L = BS0; BY0L = BY0; BSL = BS0; /* 싸움의 셈(밀려나는 한계, 서는 자리)은 크게 보이기 전의 너비로: 크게만 했더니 뒤 관문 승률이 64.9 → 52.3% */ BS0 *= V3Z; BS = BS0; BYA += H * (H < 1600 ? V3D * .35 : V3D); BY = BY0 = BYA - 884 * BS; } }; size(); }
{
  const h0 = hud; hud = function () {
    if (!v3()) return h0(); x.setTransform(K, 0, 0, K, 0, 0); HIT = []; const T = Math.max(16, H * .012), by = H - 150 + 0; if (G.st === 'win' || UI.s === 'win') return; qyVeil(); if (!UI.p && !UI.s) v3Off(() => { gqHud(by); topBar(T); });
    powHit(); if (!V3H || UI.p) { v3Top(T); bossBar(T + 10); } if (SAY) saySrv(T + 246); else if (G.srv > 0) { sl('pill', W / 2 - 122, T + 220, 244, 76); tb(Math.ceil(G.srv) + '초 버티기', W / 2, T + 257, 40, G.srv < 6 ? YE : '#fff', 'center', 216); }
    if (DR && !UI.p && !UI.s && !V3H) { drHud(T); lootHud(); wkHud(T, H); gotHud(); swuHud(); mateHud(); return; }
    const Y0 = H - 176; clawB(W / 2, Y0, 116); sayOrb(W / 2, Y0, 116); stealBtn(Y0 + 114); if (!V3H) owFly(Math.min(.05, OWD), W / 2, Y0); const up = qkL().some(q => S.gold >= cost(q));
    v3Rd('v3u', 'up', '키우기', 142, Y0 + 18, 70, drDot(), () => { snd('tap', .4); drOpen('up'); }, up); if (up) tb('▲', 196, Y0 - 30, 46, '#7dff8e'); v3Rd('v3m', 'quest', '메뉴', W - 142, Y0 + 18, 70, NAV().some(n => n[2]) || wyAsk(), () => { snd('tap', .4); V3H = 1; V3L = UI.t; });
    if (!S.fm && !UI.s) nowRow(Y0 - 206); /* 창이 떠 있을 때는 비치지 않게 */
    if (S.fm) { /* 졌을 때 돌아가 모으는 중: 다시 도전하는 단추가 없으면 앞으로 못 나간다 */ const st = S.best, ok = C.pw >= recS(st), y = Y0 - 296; if (wkCan()) { bt('wkg', 'red', 40, y, 300, 96, '약점 훔치기', wkGo, { z: 38, pulse: 1 }); } else bt('how', 'blue', 40, y, 260, 96, '세지는 길', () => { snd('tap', .4); open('lose'); }, { z: 38 }); bt('chl', ok ? 'red' : 'gray', W - 340, y, 300, 96, SN_(st) + ' 도전', () => { plog('c', st); S.fm = 0; S.nofw = 0; snd('tap', .5); huntNext(); UI.p = ''; }, { z: 40, pulse: ok }); }
    lootHud(); growHud(); wkHud(T, Y0 + 114); gotHud(); swuHud(); mateHud(); foeHud(T); qyHud(T); nmHud(T); if (V3H && !UI.p && !UI.s) v3Menu(T);
  };
  /* 싸움 중에는 아래 일곱 칸 줄을 안 그린다. 방에 들어가면 나온다 */
  /* 다시 넓어질 때도 같은 자리 */
  const n0 = nav; nav = function () { if (!V3 || !HN()) return n0(); if (v3() && !UI.p) return; if (G.st === 'home' && !UI.p) return n0(); if (CMK > .5) return; x.drawImage(V3N = V3N || mk(IM.navb.width, IM.navb.height, g => { g.globalAlpha = 1; g.drawImage(IM.navb, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(170,222,255,.42)'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); }), 0, H - 168, W, 172); sl('rail', -10, H - 184, W + 20, 34); const Y = H - 118; if (UI.p !== 'castle') v3Rd('v3b', 'tri', G.st === 'home' ? '성으로' : '싸움으로', W / 2, Y, 70, 0, () => { snd('tap', .4); UI.p = ''; V3H = 0; DR = ''; }, 1); v3Rd('v3m', 'quest', '메뉴', W - 142, Y + 4, 62, NAV().some(n => n[2]), () => { snd('tap', .4); UI.p = ''; V3H = 1; V3L = UI.t; }); };
  const s0 = hdSay; hdSay = function () { if (V3H) return; s0(); };
  const u0 = update; update = function (dt) { u0(dt); if (!v3()) return; G.ban = G.ban && MO.some(m => m.boss) ? G.ban : null; G.msg = null; if (G.nc) G.nc = null; FX = FX.filter(f => f.k !== 'ring' && f.k !== 'txt'); G.shake = Math.min(G.shake, 9); G.kx = Math.min(G.kx, 18); if (NUM.length > 3) { const me = NUM.filter(n => n.me), o = NUM.filter(n => !n.me).sort((a, b) => (b.k || 0) - (a.k || 0) || a.t - b.t).slice(0, 3); NUM = [...o, ...me]; } };
}
/* 느린 휴대폰 알아서 살피기: 진짜 한 장면 시간을 재서 1.5초 넘게 초당 28장 아래면 칠하는 넓이를 한 단계 줄인다(760 → 600 → 480). 다시 올리지는 않는다(왔다 갔다 하면 더 어지럽다). 다음에 켤 때도 그 크기로 시작한다 */
let QMA = 0, QMN = 0, QMB = 0; try { QMX = Math.min(760, Math.max(480, +localStorage.getItem('hero_q') || 760)); if (QMX < 760) size(); } catch (e) { }
function qmT(ms) { if (!V3 || QMX <= 480 || document.hidden || G.st !== 'fight' || !(ms > 0) || ms > 400) return; QMA += ms; QMN++; if (QMA < 1500) return; const a = QMA / QMN; QMA = QMN = 0; if (a < 36) { QMB = 0; return; } if (++QMB < 2) return; QMB = 0; QMX = QMX > 600 ? 600 : 480; try { localStorage.setItem('hero_q', QMX); } catch (e) { } size(); GDCL(); SC = {}; }
