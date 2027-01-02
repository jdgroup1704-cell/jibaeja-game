'use strict';
/* ── 97판: 방이 화면 끝까지 ──
   잰 것(kit/band97.py): 방 스물넷이 모두 똑같은 파란 벽 띠 둘(위 8%, 아래 11%) 사이에 끼어 있어, 방 그림을 아무리 바꿔도 같은 틀로 보였다(12-31 00:43 대표님 「버튼이나 구성등도 아무리 바꿔도 그대로고」).
   고친 것: ① 띠를 걷고 방의 하늘과 바닥이 화면 끝까지. 똑같은 일을 하던 나가는 단추 둘은 아래 하나로 ② 기술 방은 여덟 칸 표가 아니라 밤하늘의 짐승 별자리. 배운 기술 둘레만 몸에 색이 들어온다 ③ 마을에 빼앗은 친구가 나와 산다 ④ 집이 자라는 문턱을 고르게(own.js OTL).
   그림 드리미나 넉 장(kit/cut97.py). 싸움의 셈과 값은 그대로. 끄는 스위치 KYO = 0 */
let KYO = 1, KYT = 0;
/* ── ① 띠를 걷는다 ── */
{
  const t0 = topBar; topBar = function (T) { if (!KYO) return t0(T); KYT = 1; try { t0(T); } finally { KYT = 0; } };
  const s0 = sl; sl = function (n, ...a) { if (KYT && n === 'top') return; return s0(n, ...a); };
  const h0 = head; head = function (t, T) { if (!KYO) return h0(t, T); topBar(T); x.save(); x.translate((pp() - 1) * 120, 0); tb(t, 30, T + 157, 58, '#fff', 'left', 420); x.restore(); return T + 230; };
  const n0 = nav; nav = function () {
    if (!KYO || !V3 || !HN() || !UI.p) return n0(); if (CMK > .5) return; const Y = H - 118;
    if (UI.p !== 'castle') v3Rd('v3b', 'tri', G.st === 'home' ? '성으로' : '싸움으로', W / 2, Y, 70, 0, () => { snd('tap', .4); UI.p = ''; V3H = 0; DR = ''; }, 1); v3Rd('v3m', 'quest', '메뉴', W - 142, Y + 4, 62, NAV().some(n => n[2]), () => { snd('tap', .4); UI.p = ''; V3H = 1; V3L = UI.t; });
  };
}
/* 방 그림 아래로 모자라는 자리의 바닥: [x, y, 너비, 높이] 만큼의 맨바닥만 되비춰 잇는다. 물건이 든 아랫자락을 통째로 비추면 발판과 용이 거꾸로 한 번 더 보인다 */
const KYF = { board: [0, 1436, 330, 100], comp: [0, 1446, 1024, 90], gates: [0, 1484, 1024, 52], guild: [0, 1392, 300, 144], gift: [0, 1424, 1024, 112], rank: [60, 1560, 900, 240, 'bg_view'], relics: [0, 1426, 1024, 110], road: [330, 1440, 380, 96], spine: [0, 1480, 1024, 56], stage: [0, 1436, 1024, 100], fence: [0, 1468, 1024, 68], duel: [240, 1380, 560, 156], lair: [0, 1466, 1024, 70], summit: [0, 1456, 1024, 80] };
function kyFl(n, im, ox, yb, k) {
  const q = KYO && KYF[n]; if (!q) return 0; const [a, b, w, h, o] = q; if (o) { im = IM[o] || bgImg(o.slice(3)); if (!im) return 0; } const s = im.width / 1024, tw = w * k, th = h * k, x0 = ox + a * k, i0 = Math.ceil((x0 + 2) / tw), i1 = Math.ceil((W - x0) / tw);
  for (let j = 0, y = yb - 1; y < H; j++, y += th) for (let i = -i0; i < i1; i++) { x.save(); x.translate(x0 + i * tw + (i & 1 ? tw : 0), j & 1 ? y : y + th); x.scale(i & 1 ? -1 : 1, j & 1 ? 1 : -1); x.drawImage(im, a * s, b * s, w * s, h * s, 0, 0, tw + .8, th + .8); x.restore(); }
  return 1;
}
/* ── ② 기술 방: 밤하늘의 짐승 ── */
const KYB = {}, kyImg = e => { if (IM['bs' + e]) return IM['bs' + e]; if (!KYB[e]) { KYB[e] = 1; load('bs' + e, `art/bs${e}.webp`).catch(() => { KYB[e] = 0; }); } return null; };
let KYK = 0; const kyNight = () => { if (IM.nsky) return IM.nsky; if (!KYK) { KYK = 1; load('nsky', 'art/nsky.webp').catch(() => { KYK = 0; }); } return null; };
const KYN = [['얼음 용', '이'], ['번개 늑대', '가'], ['불새', '가']];
/* 기술이 박히는 자리(그림 1000 너비의 자리). 얼굴은 비워 둔다 */
const KYP = [[[395, 100], [655, 92], [150, 405], [415, 345], [690, 342], [925, 385], [325, 598], [770, 598]], [[300, 62], [560, 108], [902, 88], [215, 330], [470, 352], [730, 352], [84, 578], [872, 594]], [[110, 150], [890, 150], [285, 320], [715, 320], [500, 425], [375, 655], [625, 655]]];
const KYC = {};
/* 배운 기술에 가장 가까운 몸만 제 색, 나머지는 밤하늘에 가라앉은 보랏빛 */
function kyBeast(e, mask) {
  const im = kyImg(e), id = e + '_' + mask; if (!im) return null; if (KYC[id]) return KYC[id]; for (const k in KYC) if (k[0] === '' + e) delete KYC[k];
  return KYC[id] = mk(im.width, im.height, g => {
    g.drawImage(im, 0, 0); const w = im.width, h = im.height, d = g.getImageData(0, 0, w, h), D = d.data, P_ = KYP[e], n = P_.length;
    /* 98판: 가장 가까운 자리로 딱 잘라 칠하니 몸에 네모난 얼룩처럼 보였다. 8점 칸으로 셈한 뒤 번지게 해 물들 듯 바뀐다 */
    const C = 8, gw = Math.ceil(w / C) + 1, gh = Math.ceil(h / C) + 1; let M = new Float32Array(gw * gh); for (let y = 0; y < gh; y++) for (let X = 0; X < gw; X++) { let b = 1e9, q = 0; for (let j = 0; j < n; j++) { const u = X * C - P_[j][0], v = (y * C - P_[j][1]) * 1.15, s = u * u + v * v; if (s < b) { b = s; q = j; } } M[y * gw + X] = mask >> q & 1 ? 0 : 1; }
    for (let r = 0; r < 3; r++) for (const hz of [1, 0]) { const o = new Float32Array(gw * gh), R = 4; for (let y = 0; y < gh; y++) for (let X = 0; X < gw; X++) { let a = 0; for (let e = -R; e <= R; e++) a += hz ? M[y * gw + Math.max(0, Math.min(gw - 1, X + e))] : M[Math.max(0, Math.min(gh - 1, y + e)) * gw + X]; o[y * gw + X] = a / (R * 2 + 1); } M = o; }
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = (y * w + X) * 4; if (D[i + 3] < 6) continue; const gx = X / C, gy = y / C, a0 = gx | 0, b0 = gy | 0, fx_ = gx - a0, fy_ = gy - b0, I = b0 * gw + a0, m = (M[I] * (1 - fx_) + M[I + 1] * fx_) * (1 - fy_) + (M[I + gw] * (1 - fx_) + M[I + gw + 1] * fx_) * fy_; if (m < .01) continue; const r0 = D[i], g0 = D[i + 1], b1 = D[i + 2], l = (D[i] * .3 + D[i + 1] * .55 + D[i + 2] * .15) / 255, v = l < .2 ? 0 : Math.min(1, .28 + .5 * l); D[i] = r0 + (44 + v * 108 - r0) * m; D[i + 1] = g0 + (26 + v * 84 - g0) * m; D[i + 2] = b1 + (104 + v * 122 - b1) * m; }
    g.putImageData(d, 0, 0);
  });
}
if (KYO) { delete RMU.relics; delete RMU.stage; } /* 위 띠에 가려 있던 민무늬 자리: 그림 윗자락을 늘여 잇는다 */
let KYJ = null; /* 방금 켜진 자리 [짐승, 몇째, 때] */
function kySkill(T) {
  if (UI.el === undefined) UI.el = SKD[(S.sks.find(v => v >= 0)) || 0][1]; const el = UI.el, L = SKR[el], N = H - 196, lo = N < 1400, sy = lo ? N - 96 : N - 150;
  const R = bgRm('skill', 'star', 724, sy); { const q = kyNight(); if (q) { x.drawImage(q, 0, 0, 524, q.height, R.X(250), R.Y(0), 524 * R.k, R.Y(q.height) - R.Y(0)); x.drawImage(q, 530, 0, 110, 125, W - 142, T + 308, 84, 95); } } motes(['#9fe8ff', '#ffe98a', '#ffb28a'][el], T + 320, sy - 40); head('기술', T); setBtn(T); curAt('r9', S.sp, W - 300, T + 106);
  tabT('el', [0, 1, 2].map(e => [e, ['얼음', '번개', '불'][e], SKR[e].some(id => skOn(id) && S.sp >= skC(id))]), el, T + 212, e => { UI.el = e; }, { w: 210 });
  /* 짐승 */
  const mask = L.reduce((a, id, i) => a | (skOn(id) ? 1 << i : 0), 0), n = L.filter(skOn).length, full = n === L.length, im = kyBeast(el, mask), slH = lo ? 150 : Math.min(400, (N - T) * .3), y0 = T + (lo ? 428 : 440), y1 = N - 74 - slH, bh = [682, 546, 747][el], my = [598, 594, 655][el], k = Math.min((W - 26) / 1000, (y1 - y0 - 96) / my), bw = 1000 * k, ox = (W - bw) / 2, oy = y0 + Math.max(0, (y1 - y0 - my * k - 96) / 2) + (full ? Math.sin(UI.t * 1.7) * 7 : 0);
  { const s0 = S.bsv; if (!s0 || s0[el] !== n) { const v = s0 || [-1, -1, -1]; if (v[el] >= 0 && n > v[el]) { const q = (S.skh || []).filter(id => L.includes(id)).pop(); KYJ = [el, L.indexOf(q), UI.t]; snd('up', .6, full ? 1.3 : 1); } v[el] = n; S.bsv = v; save(); } if (KYJ && (UI.t < KYJ[2] || UI.t - KYJ[2] > 2.6)) KYJ = null; }
  if (im) x.drawImage(im, ox, oy, bw, bh * k);
  const J = KYJ && KYJ[0] === el ? KYJ : null; tb(KYN[el][0], W / 2, T + 336, 46, full ? YE : '#fff', 'center', 330); tb(J ? KYN[el][0] + KYN[el][1] + ' 더 깨어났어요!' : full ? '모두 깨어났어요!' : '기술 ' + (L.length - n) + '개 더 배우면 깨어나요', W / 2, T + 378, 31, J || full ? '#8dff9e' : '#e6dcff', 'center', 560);
  /* 가장 곧 배울 기술 */
  let nx = -1, nv = 0; L.forEach((id, i) => { if (!skOn(id)) { const v = (S.skp[id] || 0) / (SKN[id] || 99); if (v > nv) { nv = v; nx = i; } } });
  const s = Math.min(124, Math.max(84, 150 * k)); L.forEach((id, i) => {
    const [a, b] = KYP[el][i], cx = cl(ox + a * k, 96, W - 96), cy = oy + b * k, on = skOn(id), eq = S.sks.includes(id), can = on && S.sp >= skC(id), q = J && J[1] === i ? UI.t - J[2] : 9;
    at(cx, cy, prS('sk' + id, .93) * pp(i * .03) * (q < .5 ? 1 + .5 * (1 - q / .5) : 1), () => { qfr(eq ? 4 : on ? [2, 8, 5][el] : 0, 0, 0, s); skArt(id, 0, -2, s * .82, !on); if (!on) x.drawImage(icon(skFrom(id)), s * .08, s * .06, s * .42, s * .42); tb(SKD[id][0], 0, s * .64, 31, eq ? '#ffd08a' : on ? '#fff' : '#ded4ff', 'center', 176); if (on) tb(skL(id) + '단계', 0, -s * .6, 30, YE, 'center', 120); else tb((S.skp[id] || 0) + ' / ' + SKN[id], 0, -s * .6, 30, i === nx ? '#8dff9e' : '#ded4ff', 'center', 130); });
    if (can) dot(cx + s * .46, cy - s * .44, 't'); const hw = Math.min(152, 172 * k), ht = Math.min(s * .74, 104 * k), hb = Math.min(s * .76, 86 * k); hit('sk' + id, cx - hw / 2, cy - ht, hw, ht + hb, () => { snd('tap', .3); UI.sk = id; open(on ? 'skd' : 'skl'); });
  });
  /* 마법진: 끼운 여섯. 키 작은 화면에서는 한 줄로 */
  const r = lo ? 52 : 58, cy = lo ? N - 142 : sy - 26, kh = Math.min(300, slH * .8); if (!lo) bigK(W / 2 - 4, cy + 66, kh);
  for (let i = 0; i < 6; i++) { const X_ = lo ? W * (i + .5) / 6 : W / 2 + [-318, -226, -128, 128, 226, 318][i], Y_ = cy + (lo ? 0 : [34, -72, -176, -176, -72, 34][i] * Math.min(1, slH / 330)), id = S.sks[i], lk = i >= slN(); at(X_, Y_, prS('ss' + i, .9) * pp(i * .03), () => { if (id >= 0 && !lk) skIc(id, 0, Math.sin(UI.t * 2 + i) * 3, r); else { ic('oct0', 0, 0, r * 2); if (lk) { ic('lock', 0, -10, 42); tb(SN_(SLU[i]), 0, 28, 30, '#fff'); } else ic('plus', 0, 0, 54); } }); const rh = lo ? r - 2 : 51; hit('ss' + i, X_ - r - 4, Y_ - rh, r * 2 + 8, rh * 2, () => { snd('tap', .3); if (lk) return toast(SN_(SLU[i]) + ' 을 깨면 열려요'); if (id >= 0) { UI.sk = id; open('skd'); } }); }
  tb('색이 다른 기술을 이어 쓰면 터져요. 빛날 때 누르면 거인이 돼요', W / 2, N - 34, 31, '#efe6ff', 'center', W - 40);
}
{ const s0 = scSkill; scSkill = function (T) { return KYO ? kySkill(T) : s0(T); }; }
/* ── ③ 마을에 나와 사는 친구 ── 데리고 다니는 셋 말고 다섯까지(모두 여덟). 가장 새로 빼앗은 친구가 먼저, 나머지는 한 시간마다 바뀐다 */
const KYR = [['up', 352, 690], ['ge', 590, 756], ['sh', 640, 1000], ['da', 560, 1290], ['ad', 378, 1262]]; let KYH = {};
function kyFolk() { const tm = S.tm || [], A = ownL().filter(id => MB[id] && !tm.includes(id)); if (A.length < 2) return A; const O = Object.keys(S.dex).filter(id => A.includes(id)), nw = O.pop(), h = Date.now() / 36e5 | 0, Q = O.map((_, i) => O[(i + h) % O.length]); return [nw, ...Q].slice(0, KYR.length); }
function kyTown(X, Y, k) {
  if (!KYO) return; kyFolk().forEach((id, i) => {
    const [q, a, b] = KYR[i], cx = X(a), cy = Y(b), p = UI.t - (KYH[id] || -9), u = p >= 0 && p < .6 ? Math.sin(p / .6 * Math.PI) * 46 : Math.max(0, Math.sin(UI.t * 2.4 + i * 1.7)) * 5, z = Math.min(88, 42 + HG[id] * .16), up = typeof otLv === 'function' && otLv(q) > 2;
    shadow(cx, cy, z * .42, .26); ghost(id, cx, cy - MFL(id) * .2 - u, z, -1, UI.t + i * .9, 1, i & 1 ? 0 : 1, frAu(id));
    if (up) { const t = (UI.t * .8 + i * .37) % 1; x.globalAlpha = Math.sin(t * Math.PI); ic(['spark', 'p_star', 'gold', 'dia9', 'p_star'][i], cx + z * .42, cy - z * .7 - t * 44, 32); x.globalAlpha = 1; }   /* 집이 다 자란 곳의 친구는 그 집 일을 한다 */
    hit('tr' + i, cx - 44, cy - z - 6, 88, z + 14, () => { KYH[id] = UI.t; snd('mon', .3, 1.3); setTimeout(() => { if (V3H) { V3H = 0; UI.md = id; UI.p = 'dex'; UI.t = 0; open('mate'); } }, 380); });
  });
}
