'use strict';
/* 72판: 메뉴 방의 짜임을 새로(12-29 12:22 대표님 「도대체 뭐가 변한 거야?」). 벽에 붙인 칸과 판을 걷고, 드리미나로 그린 큰 풍경 한 장에 기사와 몬스터를 크게 세운다.
   성 = 절벽 위 발코니의 기사 / 강화 = 용암 모루에서 내 칼을 두드리는 거인 / 장비 = 용상 앞의 기사 / 기술 = 마법진과 끼운 기술 여섯 / 유물 = 제단 위의 유물 하나 / 내 편 = 바위 무대의 셋과 도감 / 뽑기 = 보물 산 위의 괴물 */
const BGC = { view: '#2d62a8', forge: '#123a78', hero: '#1a55a8', star: '#4f70c4', cave: '#7450ae', sea: '#168f96', wild: '#2b8a68' }, BGL = {};
const bgImg = n => { if (IM['bg_' + n]) return IM['bg_' + n]; if (!BGL[n]) { BGL[n] = 1; load('bg_' + n, `art/bg_${n}.webp`).catch(() => { BGL[n] = 0; }); } return null; };
{ const t = setInterval(() => { if (!ready || typeof ALLD !== 'undefined' && !ALLD) return; const n = Object.keys(BGC).find(k => !BGL[k]); if (n) return bgImg(n); clearInterval(t); if (smOn()) smImg(); }, 400); }
/* 풍경을 깐다. ay: 그림 속 바닥(1024x1530 자리), sy: 화면에서 그 바닥이 올 높이. 넘치면 어둠으로 잇는다 */
function bgRm(key, n, ay, sy, km = 0, lf = 0) {   /* lf: 그림의 왼쪽 끝을 화면 왼쪽에 맞춤. 78판: 그림의 키(IH)는 그림마다 다르다(새 그림은 1821) */
  const N = H - 196, im = bgImg(n), c = BGC[n], IH = im ? im.height * 1024 / im.width : 1530, k = Math.max(W / 1024, sy / ay * .8, km), ox = lf ? 0 : W / 2 - 512 * k; let oy = sy - ay * k; if (window.__REC) __REC.push(['room', key, 'bg_' + n]);
  let ky = k; if (oy > 0) { ky = sy / ay; oy = 0; } x.fillStyle = c; x.fillRect(0, 0, W, H); if (im) x.drawImage(im, ox, oy, 1024 * k, IH * ky); const yb = oy + IH * ky; if (yb < H) { const q = Math.min(700, (H - yb) / ky + 2); if (im) { const hq = Math.max(q * ky, H - yb + 2); x.save(); x.translate(0, yb); x.scale(1, -1); x.drawImage(im, 0, im.height * (IH - q) / IH, im.width, im.height * q / IH, ox, -hq, 1024 * k, hq + 1); x.restore(); } }
  return { X: v => ox + v * k, Y: v => oy + v * ky, k, N };
}
/* 아래쪽을 어둡게: 글과 단추가 앉을 자리 */
const bgDk = () => { }, bgTp = () => { };
/* 떠다니는 빛 조각 */
const motes = (c, y0, y1, n = 14) => { for (let i = 0; i < n; i++) { const t = (UI.t * .12 + i * .173) % 1, X = (i * 197 + Math.sin(UI.t * .8 + i * 2) * 34 + W) % W, s = 4 + i % 4 * 3; x.globalAlpha = Math.sin(t * 3.14) * .85; x.fillStyle = c; x.save(); x.translate(X, y1 - t * (y1 - y0)); x.rotate(.785 + t * 2); x.fillRect(-s / 2, -s / 2, s, s); x.restore(); } x.globalAlpha = 1; };
/* 장비 한 칸: 등급 테 안의 물건 */
function gslot(g, X, Y, s, lv) { qfr(g ? QF[g.g] : 0, X, Y, s); if (g) { ic(gic(g), X, Y - 2, s * .74); for (let i = 0; i < (g.star || 0); i++) star(X - s * .3 + i * s * .15, Y + s * .36, s * .075, YE); } if (lv) tb('+' + lv, X + s * .42, Y - s * .38, Math.max(32, s * .23), YE, 'right'); }

/* ── 성: 절벽 위 발코니 ── */
function vHome(T) {
  const N = H - 196, go_ = N - 178, st = go_ - 238, fy = st - 160, top = T + 260, R = bgRm('home', 'view', 1130, fy); bgTp('view', 260); bgDk('view', st - 150, N - 60, 'a8'); motes('#ffe2a8', top, fy);
  return { fy, st, go_, top, N };
}

/* ── 강화: 용암 모루 위에 누운 내 칼. 76판(12-30 05:08 대표님 「왜 이렇게 뭐가 익숙하냐」): 내가 빼앗은 용암 거인이 이 방의 대장장이다.
   「모두 강화」가 모루 바로 밑에 있고, 모루나 거인을 누르면 「추천」 하나만 한 칸 오른다(모르고 눌러도 금화가 한꺼번에 안 나감). 강화가 되는 순간 거인의 주먹이 칼에 닿는다(기다림 없음, 값은 그대로).
   도감에 용암 거인이 없으면 자리만 비어 있다. 끄는 스위치 SMO = 0 ── */
const SMO = 1, SMW = 636, SMH = 755, SMX = 563, SMY = 750, SMA = [.07, .15, .24], SM = { at: -9, n: 1, in: -9, ta: -9, z: 60, tl: 1.5 }, smOn = () => SMO && (S.dex.golem || 0) > 0;
const smImg = () => { if (!IM.smith && !SM.ld) { SM.ld = 1; load('smith', 'art/smith.webp').catch(() => { SM.ld = 0; }); } };
/* 두드리기: 0.24초 안에 또 누르면 새로 시작하지 않고 넘긴다(강화는 그대로 됨). big: 여러 번을 한꺼번에 */
/* 이 방의 말은 아래 띠가 아니라 제목 옆에 뜬다(띠는 가격 단추를, 모루 위는 거인을 덮었음) */
const smSay = (t, z = 46, l = 1.7) => { SM.t = t; SM.ta = UI.t; SM.z = z; SM.tl = l; };
function smHit(big, t) { smSay(t, 50, 1.6); const d = UI.t - SM.at; if (d >= 0 && d < SMA[2]) return; SM.at = UI.t; SM.n = big ? 1.35 : 1; SM.in = -9; if (smOn()) snd('hit', .5, big ? .7 : .85); }
/* 거인: 앞발을 땅에 박고 주먹만 움직인다. fx, fy: 주먹이 닿는 곳 */
function smDraw(fx, fy, z, hi) {   /* hi: 치켜든 주먹이 제목 옆 글을 안 덮게 몸을 살짝 낮추고, 자리가 많이 모자라면 치켜들지 않는다 */
  const d = UI.t - SM.at, u = UI.t - SM.in, w = u >= 0 && u < .9 ? 1 - u / .9 : 0, X = fx + 456 * z + w * 420, Y = fy + 181 * z, f = d < 0 || d >= SMA[2] ? 0 : d < SMA[0] ? 1 : d < SMA[1] ? 2 : hi > .86 ? 3 : 0, im = IM.smith;
  shadow(X - 170 * z, Y - 4, 190 * z, .34);
  x.save(); x.translate(X, Y - (w ? Math.abs(Math.sin(u * 14)) * 22 : 0)); const b = f ? 0 : Math.sin(UI.t * 2.1) * .009; x.scale(1 - b * .5, f === 3 ? Math.min(1, hi) : 1 + b);
  if (im) x.drawImage(im, f * SMW, 0, SMW, SMH, -SMX * z, -SMY * z, SMW * z, SMH * z); else if (IM.m_golem) { const [fw, fh, ax, ay, bh] = MB.golem, k = 590 * z / bh; x.drawImage(IM.m_golem, ...MSX('golem', f ? 6 : 0), fw, fh, -190 * z - ax * k, -ay * k, fw * k, fh * k); } x.restore();
}
function scUp(T) {
  const N = H - 196, cy = N - 452, sy = cy - 91, d = UI.t - SM.at, on = smOn(), hot = d >= 0 && d < .5 ? 1 - d / .5 : 0, jolt = d >= 0 && d < .16 ? Math.sin(d * 58) * 7 * SM.n * (1 - d / .16) : 0; if (UI.t < SM.at) SM.at = SM.in = -9;
  if (on) smImg();
  if (on && !S.smk) { S.smk = 1; SM.in = UI.t; save(); snd('mon', .4, .7); smSay('용암 거인이 내 대장장이가 됐어요!', 42, 3.2); }
  /* 78판(대표님 「나머지 전부 코드 같다. 다 따로 논다」): 용 머리 화덕 앞의 기사, 아래는 성벽 하나. 공격, 체력, 기술, 치명타는 성벽에 걸린 색이 다른 방패 넷 */
  const wy = cy - 176, im = bgImg('forge'), s = Math.max(1, (wy + 34) / 979), ox = -Math.min(26, 864 * s - W), oy = wy + 34 - 979 * s, X = v => ox + v * .64 * s, Y = v => oy + v * .64 * s;   /* 그림은 1350x1530 자리로 센다 */
  if (window.__REC) __REC.push(['room', 'up', 'bg_forge']); x.fillStyle = '#123a78'; x.fillRect(0, 0, W, H); x.save(); x.translate(0, jolt); if (im) x.drawImage(im, ox, oy, 864 * s, 979.2 * s); motes('#ffd27a', T + 200, Y(1100), 10);
  const g = S.eq[0], av = Y(1206), gy = Y(1376), ax = X(160), cx = ax + 34, z = Math.min((gy - Y(1146) + 22) / 181, (gy - T - 150) / 600, (W - 6 - cx) / 491), fy = gy - 181 * z;
  /* 모루 위에 누운 칼 */
  { const n = 'anv' + (!g || g.g < 4 ? 0 : g.g < 7 ? 1 : 2), r = PT(n)[1], L = 300 * s, w = L * r[2] / r[3]; x.save(); x.translate(ax + 24, av - w * .3 + (d >= 0 && d < .12 ? -10 * SM.n * Math.sin(d / .12 * 3.14) : 0)); x.rotate(-1.571 - .035); gd(n, -w / 2, -L / 2, w, L); if (hot) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = hot * .5; gd(n, -w / 2, -L / 2, w, L); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } x.restore(); }
  if (on) smDraw(cx, fy, z, (gy - T - 182) / (750 * z)); { const fy_ = Y(on ? 1450 : 1400); bigK(on ? 722 : X(700), fy_, Math.min(on ? 440 : 560, fy_ - T - 190)); }
  if (hot) { if (d < .16) burst(cx - 16, fy - 8, (44 + d * 210) * SM.n, YE, 1.2); for (let i = 0; i < 14; i++) { const a = -2.95 + i * .212, q = d * (330 + i * 53 % 190) * SM.n; x.globalAlpha = hot; ic('spark', cx + Math.cos(a) * q, fy + Math.sin(a) * q + d * d * 900, 30 - d * 26); } x.globalAlpha = 1; }
  x.restore(); if (!(typeof hmFloor === 'function' && hmFloor(wy - 24, '#ffbdd0'))) wallB(wy, H - wy + 40, '#cf5a72', .37); head('강화', T); const best = upBest(), e = UI.t - SM.ta; if (e < 0) SM.ta = -9; else if (e < SM.tl && SM.t) { x.globalAlpha = Math.min(1, (SM.tl - e) * 4); const q = Math.min(1, e / .14); { x.font = SM.z + 'px B,G'; const tw = Math.min(370, x.measureText(SM.t).width), cx = 494, cy = T + 160 - 12 * q; sl('iron', cx - tw / 2 - 40, cy - 42, tw + 80, 84); tb(SM.t, cx, cy + 1, SM.z, YE, 'center', 370); } x.globalAlpha = 1; }
  { const y0 = Math.max(T + 350, fy - 400 * z); hit('smt', 10, y0, W - 20, wy - y0, () => buyUp(best)); }
  if (S.best >= WYF) { const i = wyS().on, wx = W - 82, wy_ = T + 214; rb('way', r => ghostKn(-6, r * .72), wx, wy_, 54, wyOpen); tb(i >= 0 ? WYN[i] : '기사 고르기', wx - 4, wy_ + 76, 31, i >= 0 ? '#fff' : YE, 'center', 150); if (wyCan()) dot(wx + 42, wy_ - 40); }
  const w = (W - 60) / 4; sl('cardL', 14, cy + 152, W - 28, 208);   /* 78판: 흰 판 넷을 늘어놓지 않고 새긴 긴 돌판 하나 앞에 네 물건이 선다 */
  Object.entries(UP).forEach(([id, u], i) => { const lv = S.up[id], mx = u.max && lv >= u.max, c = cost(id), ok = !mx && S.gold >= c, q = UI.up[id] || 0, cx = 30 + w * (i + .5), b = id === best && !mx;
    at(cx, cy + 210, (PR === 'u' + id || b && PR === 'smt' ? .95 : 1 + q * .08) * pp(i * .04), () => { const y = -210; ic(['i_at', 'i_hp', 'i_sk', 'i_cr'][i], [6, 0, 0, 2][i], y + [54, 72, 72, 58][i], [250, 178, 176, 236][i] * (b ? 1 + .04 * Math.sin(UI.t * 5) : 1)); if (b) fgT('추천', -66, y + 122, 38);
      if (mx) return tk(u.n, 0, y + 208, 37, INK, 'center', w - 30), tk('끝까지 올림', 0, y + 290, 33, GNK, 'center', w - 30);
      tk(u.n, 0, y + 203, 37, INK, 'center', w - 50); tk(lv + '단계', 0, y + 240, 28, '#333c70', 'center', w - 40); tk(u.v(lv), 0, y + 274, 28, '#333c70', 'center', w - 40); tk('▲ ' + u.v(lv + 1), 0, y + 312, 32, GNK, 'center', w - 34);
      sl(ok ? 'yelS' : 'grayS', -w / 2 + 6, y + 352, w - 12, 82); price('gold', c, 0, y + 393, 34, ok, 0); });
    hit('u' + id, cx - w / 2, cy, w, 436, () => buyUp(id)); });
  bt('max', canUp() ? 'red' : 'gray', 150, cy - 158, W - 300, 108, '모두 강화', maxUp, { z: 54, pulse: canUp() });
}

/* ── 장비: 달빛 용상 앞의 기사. 여덟 부위는 양옆 허공에, 등급 테가 곧 등급 ── */
function scGear(T) {
  const N = H - 196, sy = N - 400, { X, Y, k } = bgRm('gear', 'hero', 1330, sy); bgTp('hero'); bgDk('hero', sy + 40, N - 60); motes('#8ff2ff', T + 300, sy); gtab(T, 'gear'); curAt(0, S.dust, W - 196, T + 122);
  const kh = Math.min(700, sy - T - 330); bigK(W / 2 - 6, sy + 10, kh); flash(W / 2, sy - kh / 2, kh * .6);
  const y0 = T + 420, gp = Math.min(236, (sy + 70 - y0) / 3), s = Math.min(152, gp * .62); [0, 4, 1, 5, 2, 6, 3, 7].forEach((e, i) => { const g = S.eq[e], cx = i % 2 ? W - 96 : 96, cy = y0 + (i >> 1) * gp; at(cx, cy, PR === 'q' + e ? .92 : pp(i * .025), () => { gslot(g, 0, 0, s, S.sl[e]); sl('iron', -92, s * .74 - 15, 184, 46); tk(g ? (e === 2 ? '치명타' : GST[e]) + ' +' + fmt(gpct(e)) + '%' : GSL[e], 0, s * .74 + 9, 29, INK, 'center', 168); }); if (S.dust >= slc(e)) dot(cx + s * .46, cy - s * .5, 'g'); { const q0 = Math.max(T + 336, cy - gp / 2 + 6); hit('q' + e, cx - 94, q0, 188, cy + gp / 2 - 2 - q0, () => { snd('tap', .4); UI.sl = e; open('shine'); }); } });
  EL.forEach((e, i) => { const lo = H < 1700, cx = W / 2 + (i - 1) * (lo ? 162 : 216), cy = sy + 128, n = setN(i); ic('gem' + i, cx - (lo ? 54 : 66), cy, lo ? 54 : 70); tb(['얼음', '번개', '불'][i] + ' ' + n + '개', cx + (lo ? 26 : 30), n >= 2 ? cy - 17 : cy, 33, n >= 2 ? YE : '#fff', 'center', lo ? 100 : 126); if (n >= 2) tb('피해 +' + Math.round(setM(n) * 100 - 100) + '%', cx + (lo ? 26 : 30), cy + 20, 29, '#8dff9e', 'center', lo ? 102 : 130); });
  const by = N - 150, m = mrgN(), up = S.bag.some(g => better(S.eq[g.s], g)); bt('mrg', m ? 'red' : 'gray', 14, by, 262, 134, '', mergeAll, { pulse: m > 0 }); tb('모두 합성', 145, by + 48, 38, '#fff', 'center', 200); tb(m ? '합칠 것 ' + m : '합칠 것 없음', 145, by + 90, 30, m ? YE : '#fff', 'center', 200);
  at(W / 2, by + 40, prS('bag', .93), () => { cIc('p_box', 0, -8, 176); tb('가방 ' + S.bag.length, 0, 84, 40, up ? YE : '#fff'); }); if (up) dot(W / 2 + 70, by - 40, 'g'); hit('bag', W / 2 - 130, by - 60, 260, 200, () => { snd('open', .4); open('bag'); });
  const on = amgOn(), ax = W - 276; at(ax + 131, by + 67, prS('amg', .95), () => { if (SAY) { sl(on ? 'blue' : 'gray', -131, -60, 262, 120); tb('저절로 합성', 0, -20, 34, '#fff', 'center', 210); tb(on ? '켜짐' : '꺼짐', 0, 22, 34, on ? GRN : '#fff'); return; } sl('iron', -127, -56, 254, 112); tk('저절로 합성', 0, -20, 34, INK, 'center', 220); tk(on ? '켜짐' : '꺼짐', 0, 24, 34, on ? GNK : DIK); }); hit('amg', ax, by, 262, 134, amgTog);
}

/* ── 기술: 별의 신전. 마법진의 여섯 자리에 끼운 기술, 아래 하늘에 그 원소의 기술 여덟 ── */
function scSkill(T) {
  if (UI.el === undefined) UI.el = SKD[(S.sks.find(v => v >= 0)) || 0][1]; const el = UI.el, N = H - 196, ch = Math.min(196, (N - T - 250) * .148), gy = N - 118 - ch * 2 + ch / 2 - 40, sy = gy - ch * .5 - 170, { X, Y, k } = bgRm('skill', 'star', 724, sy); bgTp('star', 260); bgDk('star', sy + 60, gy); motes(['#9fe8ff', '#ffe98a', '#ffb28a'][el], T + 260, sy + 100); head('기술', T); setBtn(T); curAt('r9', S.sp, W - 300, T + 106);
  const kh = Math.min(330, (sy - T - 240) * .56), cy = sy - 70; bigK(W / 2 - 4, cy + kh * .42, kh);
  const ry = Math.min(1, (sy - T - 250) / 620); for (let i = 0; i < 6; i++) { const X_ = W / 2 + [-338, -262, -98, 98, 262, 338][i], Y_ = cy + [70, -128, -268, -268, -128, 70][i] * ry, id = S.sks[i], lk = i >= slN(), r = 66; at(X_, Y_, (prS('ss' + i, .9)) * pp(i * .03), () => { if (id >= 0 && !lk) skIc(id, 0, Math.sin(UI.t * 2 + i) * 4, r); else { ic('oct0', 0, 0, r * 2); if (lk) { ic('lock', 0, -10, 46); tb(SN_(SLU[i]), 0, 32, 30, '#fff'); } else ic('plus', 0, 0, 60); } }); const hf = Math.min(72, 99 * ry - 2), hy = Y_ - hf; hit('ss' + i, X_ - 72, hy, 144, Math.min(hf * 2, sy + 44 - hy), () => { snd('tap', .3); if (lk) return toast(SN_(SLU[i]) + ' 을 깨면 열려요'); if (id >= 0) { UI.sk = id; open('skd'); } }); }
  tabT('el', [0, 1, 2].map(e => [e, ['얼음', '번개', '불'][e], SKR[e].some(id => skOn(id) && S.sp >= skC(id))]), el, gy - ch * .5 - 116, e => { UI.el = e; });
  const cw = (W - 24) / 4; SKR[el].forEach((id, i) => { const cx = 12 + cw * (i % 4 + .5), cy_ = gy + (i >> 2) * (ch + 8), on = skOn(id), eq = S.sks.includes(id), can = on && S.sp >= skC(id), s = ch * .6; at(cx, cy_, (prS('sk' + id, .93)) * pp(i * .02), () => { const y = -ch * .14; qfr(eq ? 4 : on ? [2, 8, 5][el] : 0, 0, y, s); skArt(id, 0, y - 2, s * .82, !on); if (!on) x.drawImage(icon(skFrom(id)), s * .1, y + 2, s * .4, s * .4); tb(on ? skL(id) + '단계' : (S.skp[id] || 0) + ' / ' + SKN[id], 0, y + s * .5, 31, on ? YE : '#fff', 'center', cw - 20); tb(SKD[id][0], 0, y + s * .5 + 38, 32, eq ? '#ffd08a' : on ? '#fff' : '#b9c0e4', 'center', cw - 10); }); if (can) dot(cx + s * .46, cy_ - ch * .14 - s * .5, 't'); hit('sk' + id, cx - cw / 2 + 2, cy_ - ch / 2, cw - 4, ch, () => { snd('tap', .3); UI.sk = id; open(on ? 'skd' : 'skl'); }); });
  tb('색이 다른 기술을 이어 쓰면 터져요. 빛날 때 누르면 거인이 돼요', W / 2, N - 34, 31, '#dfe6ff', 'center', W - 40);
}

/* ── 유물: 바다 밑 제단. 고른 유물 하나가 화면의 주인공 ── */
function scRelic(T) {
  const N = H - 196, gp = Math.min(178, (N - T - 330) * .15), gy = N - gp * 3 - 12, sy = gy - 190, { Y, k } = bgRm('relic', 'sea', 990, sy - 66); bgTp('sea', 260); bgDk('sea', sy - 50, gy + 40, 'b0'); motes('#b8ffe9', T + 300, sy); gtab(T, 'relic'); curAt('r2', S.shard, W - 196, T + 122);
  const i = UI.rl = UI.rl === undefined ? Math.max(0, RLC.findIndex((_, j) => S.shard >= rlc(j) && S.rl[j] < RMX)) : UI.rl, [n, d, v] = RLC[i], lv = S.rl[i], ok = S.shard >= rlc(i) && lv < RMX, q = UI.up['r' + i] || 0, s = Math.min(380, (sy - T - 400) * .98), cy = sy - 84 - s * .5; at(W / 2, cy + Math.sin(UI.t * 1.6) * 10, 1 + q * .15, () => { x.globalAlpha = lv ? 1 : .75; ic('r' + i, 0, 0, s); x.globalAlpha = 1; }); if (q > 0) burst(W / 2, cy, s * .5 + (1 - q) * 120, '#8dffe0', UI.t);
  tb(n, 34, sy - 2, 62, '#fff', 'left', 420); tb(lv ? lv + '단계' : '아직 없음', 36, sy + 56, 36, YE, 'left'); tb(d + ' +' + (lv || 1) * v + '%', 36, sy + 104, 42, '#8dff9e', 'left', 440); if (lv && lv < RMX) arI(330, sy + 104, 44), tb((lv + 1) * v + '%', 300 + 60, sy + 104, 36, '#fff', 'left', 130);
  bt('rlu', ok ? 'red' : 'gray', W - 366, sy + 10, 336, 126, '', () => rlUp(i), { pulse: ok }); if (lv < RMX) { tb(lv ? '올리기' : '찾기', W - 198, sy + 48, 42); price('r2', rlc(i), W - 198, sy + 96, 34, ok, 0); } else tb('끝까지 올림', W - 198, sy + 72, 40);
  const cw = (W - 24) / 4; RLC.forEach(([nm], j) => { const cx = 12 + cw * (j % 4 + .5), y = gy + gp * ((j >> 2) + .42), on = j === i, a = S.rl[j], can = S.shard >= rlc(j) && a < RMX, z = gp * .72; at(cx, y, (PR === 'rl' + j ? .92 : on ? 1.08 : 1) * pp(j * .02), () => { qfr(on ? 4 : a ? 7 : 0, 0, 0, z); x.globalAlpha = a ? 1 : .45; ic('r' + j, 0, 0, z * .74); x.globalAlpha = 1; if (a) tb(a, -z * .36, -z * .36, 34, YE); tb(nm, 0, z * .62, 29, on ? YE : '#fff', 'center', cw - 8); }); if (can) dot(cx + z * .44, y - z * .5, 'rl'); hit('rl' + j, cx - cw / 2 + 2, y - gp * .42, cw - 4, gp - 4, () => { snd('tap', .3); UI.rl = j; }); });
}

/* ── 내 편: 달밤의 바위 무대에 데려가는 셋이 크게, 아래 풀밭에 열일곱의 도감이 한눈에 ── */
function scDex(T) {
  tmMig(); S.dxN = 0; const N = H - 196, L = [...MN, 0], cn = 6, rn = Math.ceil(L.length / cn), gp = Math.min(178, (N - T - 330) * .152), gy = N - gp * rn - 122, sy = gy - 188, { X, Y, k } = bgRm('dex', 'wild', 1030, sy); bgTp('wild', 260); bgDk('wild', sy + 40, gy + 40, 'd8'); motes('#c8ff8a', T + 260, sy + 60); head('내 편', T); setBtn(T);
  [0, 2, 1].forEach(i => { const cx = W / 2 + [-282, 0, 282][i], fy = sy + [26, -6, 26][i], id = S.tm[i], mb = id && MB[id], mh = Math.min([330, 400, 330][i], fy - T - 260, mb ? [290, 380, 290][i] * mb[4] / mb[0] * 1.12 : 999); shadow(cx, fy, 100, .34); if (id) { const t = (UI.t + i * .9) % 3.2; ghost(id, cx, fy - Math.abs(Math.sin(UI.t * 2.2 + i)) * 5, Math.min(mh, bodyH(id, mh * 1.05)), t < .8 ? t / .8 : -1, UI.t + i, 1, 1, frAu(id)); tb(MNAME[id], cx, sy + 72, 40, WRO && wrId() === id ? YE : '#fff', 'center', 270); mStars(cx, sy + 110, 12, rank(id)); hit('tm' + i, cx - 140, Math.max(T + 216, fy - mh), 280, sy + 112 - Math.max(T + 216, fy - mh), () => { UI.md = id; snd('tap', .4); open('mate'); }); } else tb('비었어요', cx, sy + 72, 36, '#fff'); });
  tb('친구 ' + ownL().length + ' / ' + MN.length, 28, gy - 30, 44, '#fff', 'left', 300); if (WRO && S.tm.length) bt('wrb', S.wrU ? 'blue' : 'red', W - 296, gy - 72, 276, 88, '친구의 힘', wrOpen, { z: 36, pulse: !S.wrU }); if (S.wrD) dot(W - 30, gy - 70);
  const cw = (W - 16) / cn; if (OWN) owField(L, gy, gp, cw, brCell); else L.forEach((id, i) => { const cx = 8 + cw * (i % cn + .5), cy = gy + gp * ((i / cn | 0) + .42) + 14, z = Math.min(cw * .8, gp * .64); if (!id) { brCell(cx, cy, z, cw, gp); return; } const on = owned(id), tm = S.tm.includes(id), ok = on || whereM(id)[0] > 0; at(cx, cy, PR === 'm' + id ? .92 : pp(i * .015), () => { qfr(isAu(id) && on ? 4 : tm ? 5 : on ? 1 + Math.min(2, rank(id) >> 1) : 0, 0, 0, z); const [fw, fh, ax, ay, bh] = MB[id], q = z * .78 / Math.max(bh, fw * .8); if (on) x.drawImage(icon(id), -z * .46, -z * .48, z * .92, z * .92); else { x.save(); x.scale(-1, 1); x.globalAlpha = .7; x.drawImage(silM(id), 0, 0, fw, fh, -ax * q, z * .36 - ay * q, fw * q, fh * q); x.restore(); } if (on) for (let s = 0; s < 5; s++) if (s < rank(id)) star((s - (rank(id) - 1) / 2) * z * .17, z * .42, z * .085, YE); tb(on || ok ? MNAME[id] : '더 가면', 0, z * .7, 29, on ? '#fff' : '#a8c4c0', 'center', cw - 6); }); hit('m' + id, cx - cw / 2 + 1, cy - gp * .42, cw - 2, gp - 2, () => { UI.md = id; snd('tap', .4); open('mate'); }); });
  const by = N - 104; bt('tma', S.tmA ? 'blue' : 'gray', 20, by, 372, 96, '', () => { S.tmA ^= 1; if (S.tmA) { tmAuto(); tmSet(); } snd('tap', .4); save(); }); tb('알아서 고르기 ' + (S.tmA ? '켬' : '끔'), 206, by + 47, 36, '#fff', 'center', 310);
  tb(S.best > 50 ? '금빛 ' + auN() + ' / ' + MN.length + '   악몽 ' + nmCnt() + ' / ' + MN.length : '금빛 친구 ' + auN() + ' / ' + MN.length, 622, by + 26, 34, YE, 'center', 440); tb('쉬는 친구 ' + Math.max(0, ownL().length - S.tm.length) + '마리, 방치 금화 +' + restP() + '%', 622, by + 68, 30, '#fff', 'center', 440);
}
/* 친구 빌리기 칸 */
function brCell(cx, cy, z, cw, gp) { const on = brOn(), ok = brOk(); at(cx, cy, prS('brw', .92), () => { qfr(ok || on ? 7 : 0, 0, 0, z); if (on) x.drawImage(icon(S.br.id), -z * .46, -z * .48, z * .92, z * .92); else tb('+', 0, -2, z * .6, '#fff'); tb(on ? Math.ceil((S.br.t - Date.now()) / 6e4) + '분' : '빌리기', 0, z * .7, 29, ok || on ? YE : '#a8c4c0', 'center', cw - 6); }); if (ok) dot(cx + z * .44, cy - z * .5); hit('brw', cx - cw / 2 + 1, cy - gp * .42, cw - 2, gp - 2, () => { snd('tap', .4); if (S.best < 4) return toast('1-3 을 깨면 열려요'); if (on) return toast(S.br.n + '의 친구와 싸우는 중이에요'); if (!ok) return toast('오늘은 이미 함께했어요. 내일 또 만나요'); UI.bi = 0; BRL = null; brLoad(); open('brw'); }); }
