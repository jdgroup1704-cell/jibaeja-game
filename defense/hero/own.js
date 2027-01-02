'use strict';
/* ── 96판: 빼앗은 것이 눈에 쌓인다 ──
   잰 것(kit/cnt96.py): 화면 92장 가운데 81장의 단추가 똑같은 발톱 틀(342개). 가운데 둥근 단추는 싸움 시간의 42%를 아무 일도 안 하며 「싸우면 차요 0/4」만 보였고, 처음 본 눈이 두 판 잇달아 무엇인지 몰랐다.
   고친 것: ① 가운데 단추에 자리 넷. 빼앗은 몬스터의 얼굴이 칼에서 날아와 앉고, 넷이 차면 「모두 빼앗기」 ② 빼앗을 적은 발밑 고리가 아니라 양옆에서 조여 오는 금빛 발톱 둘 ③ 발톱 단추는 「지금 할 일」(주황) 하나에만, 나머지는 민 은테 단추. 창의 제목 판은 그 창의 물건 ④ 내 편 방은 메달 표가 아니라 친구들이 모여 선 들판 ⑤ 마을의 집 여덟이 저마다 자란다.
   그림 드리미나 넉 장(kit/cut96.py, town96.py). 싸움의 셈과 값은 그대로. 끄는 스위치 OWN = 0 */
let OWN = 1;
const OWR = { claw: [0, 0, 658, 515], R: [662, 0, 527, 246], hand: [0, 519, 258, 234], G: [262, 519, 542, 219], sock: [808, 519, 216, 218], T: [0, 757, 546, 201], P: [550, 757, 534, 199], A: [0, 962, 512, 199], V: [516, 962, 543, 188], N: [0, 1165, 542, 184], b: [546, 1165, 526, 182], orn: [0, 1353, 118, 78] };
/* 판의 몸통 [왼쪽, 위, 오른쪽, 아래]과 늘이지 않는 끝의 너비. 장식은 몸통 밖으로 나온다 */
const OWB = { R: [12, 14, 515, 205, 128], G: [24, 21, 520, 206, 124], V: [0, 0, 543, 188, 122], T: [4, 9, 542, 193, 112], A: [27, 2, 486, 196, 80], P: [0, 50, 509, 198, 96], N: [2, 2, 540, 183, 190] };
let OWI = null, OWL_ = 0; const owImg = () => { if (!OWN) return null; if (!OWL_) { OWL_ = 1; const i = new Image(); i.onload = () => { OWI = i; SC = {}; if (typeof WNQ === 'object') WNQ.length = 0; }; i.onerror = () => { setTimeout(() => { OWL_ = 0; }, 4000); }; i.src = 'art/own.webp' + AQ('own.webp'); } return OWI; };
/* 파란 속을 다른 색으로. 은테와 먹선은 그대로 */
const OWT = { yel: [22, 150, 74], gray: [132, 142, 166] }, OWC = {};
function owTint(k, t, id) {
  const q = OWC[id]; if (q) return q; const r = OWR[k], im = owImg(); if (!im) return null;
  return OWC[id] = mk(r[2], r[3], g => { g.drawImage(im, ...r, 0, 0, r[2], r[3]); if (!t) return; const d = g.getImageData(0, 0, r[2], r[3]), D = d.data; for (let i = 0; i < D.length; i += 4) { const R = D[i], G = D[i + 1], B = D[i + 2], s = B - R; if (D[i + 3] < 8 || s < 70 || B < 96) continue; const m = Math.min(1, (s - 70) / 40), l = (R * .2 + G * .5 + B * .3) / 122; for (let e = 0; e < 3; e++) { const v = l > 1 ? t[e] + (255 - t[e]) * Math.min(1, (l - 1) * .8) : t[e] * (.2 + .8 * l); D[i + e] = D[i + e] * (1 - m) + v * m; } } g.putImageData(d, 0, 0); });
}
/* ③ 민 은테 단추: 파랑, 초록, 회색, 고른 칸. 주황만 발톱이 쥔다 */
const OWM = { blue: 'blue', blueS: 'blue', yel: 'yel', yelS: 'yel', gray: 'gray', grayS: 'gray', signR: 'blue', ironR: 'blue' };
function owPT(n) { const k = OWM[n]; if (!k || !owImg()) return null; const c = owTint('b', OWT[k], 'b' + k); return c && [c, [0, 0, c.width, c.height]]; }
/* 창의 제목 판 */
function owPlate(k, X, Y, w, h) {
  const b = OWB[k], t = WNT[k]; if (!b || !owImg()) return 0; const s = owTint(k, t, 'p' + k), r = OWR[k], [x0, y0, x1, y1, e] = b, z = h / (y1 - y0), a = Math.min(e, w / z / 2 - 4); if (window.__REC) __REC.push(['sl', 'plate', X, Y, w, h, tfP(X, Y), tfP(X + w, Y + h)]); dkAdd(X, Y, w, h);
  const T = Y - y0 * z, H_ = r[3] * z, L = [[0, x0 + a, X - x0 * z, (x0 + a) * z], [x0 + a, x1 - x0 - 2 * a, X + a * z, w - 2 * a * z], [x1 - a, r[2] - x1 + a, X + w - a * z, (r[2] - x1 + a) * z]];
  for (const [sx, sw, dx, dw] of L) if (sw > 0 && dw > 0) x.drawImage(s, sx, 0, sw, r[3], dx, T, dw + .6, H_); if (k === 'P') x.drawImage(owImg(), ...OWR.orn, X + w / 2 - 59 * z, T, 118 * z, 78 * z); return 1;
}
/* ── ① 가운데 단추 ── 누구를 빼앗았는지 S.am.L 에 적는다(그림에만 쓴다) */
let OWm = '', OWF = [], OWD = 0; const OWS = [[0, -117], [-110, 0], [110, 0], [0, 115]], OWK = .5893;
const owL = () => { const s = amS(), L = s.L || (s.L = []), T = S.tm && S.tm.length ? S.tm : ['slime']; while (L.length < s.g) L.push(T[L.length % T.length]); if (L.length > s.g) L.length = s.g; return L; };
{
  const c0 = counter; counter = function (i, m, au) { OWm = m ? midOf(m) : ''; try { return c0(i, m, au); } finally { OWm = ''; } };
  const g0 = amGain; amGain = function (au) { const s = amS(), n = s.g, L = owL(); g0(au); if (!OWN) return; const id = MB[OWm] ? OWm : 'shroom'; for (let i = n; i < s.g; i++) { L[i] = id; OWF.push({ i, id, t: -.5 - (i - n) * .14 }); } };
}
const owOn = () => OWN && owImg() && amOn();
/* 큰 은 고리. 그림이 아직이면 전의 유리알 */
function owClaw(X, Y, R) { const im = owImg(); if (!im) return 0; const k = R / 150 / 1.3123; x.drawImage(im, ...OWR.claw, X - 331 * k, Y - 255 * k, 658 * k, 515 * k); return 1; }
function owOrb(X, Y) {
  if (!owOn()) return 0; const s = amS(), L = owL(), n = AMK.n, k = OWK; while (OWF.length && OWF[0].i >= s.g) OWF.shift();
  for (let i = 0; i < n; i++) { const fx_ = OWF.find(f => f.i === i), [a, b] = OWS[i], px = X + a * k, py = Y + b * k; if (i >= s.g || fx_ && fx_.t + Math.min(.05, OWD) < .42) continue; const z = fx_ ? 1 + .45 * Math.max(0, 1 - (fx_.t - .42) / .22) : 1; x.drawImage(icon(L[i]), px - 42 * z, py - 42 * z, 84 * z, 84 * z); }
  tb('모두 빼앗기', X, Y + 130, 38, s.g >= n ? YE : '#dbe8ff', 'center', 250); HDY = Y; return 1;
}
/* 다 찼을 때: 모은 얼굴 넷은 그대로 두고 뒤에서 빛이 돈다. 전에는 다 차는 순간 얼굴이 사라지고 적의 얼굴로 바뀌어 모은 것과 이어지지 않았다 */
function owFull(X, Y) { if (!owOn()) return 0; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55 + .25 * Math.sin(G.t * 9); x.drawImage(glow('#ffd93b'), X - 200, Y - 200, 400, 400); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; owClaw(X, Y, 116 * (1 + .025 * Math.sin(G.t * 9))); return 1; }
function owFaces(X, Y, z) { const L = owL(); for (let i = 0; i < AMK.n; i++) { const [a, b] = OWS[i]; x.drawImage(icon(L[i] || 'slime'), X + a * OWK - 42 * z, Y + b * OWK - 42 * z, 84 * z, 84 * z); } }
/* 칼에서 단추로 날아가는 얼굴 */
function owFly(dt, X, Y) {
  if (!OWF.length) return; const ok = owOn() && !UI.s && !UI.p; OWF.forEach(f => { f.t += dt; if (!ok || f.t < 0 || f.t >= .42) return; if (f.x === undefined) { f.x = sX(P.X + 30); f.y = BY + (P.Y - 150) * BS; } const u = f.t / .42, v = u * u * (3 - 2 * u), [a, b] = OWS[f.i], px = f.x + (X + a * OWK - f.x) * v, py = f.y + (Y + b * OWK - f.y) * v - Math.sin(u * Math.PI) * 70, r = 58 - 16 * v; x.drawImage(icon(f.id), px - r, py - r, r * 2, r * 2); });
  OWF = OWF.filter(f => { if (f.t >= .42 && !f.s) { f.s = 1; if (ok) snd('tap', .35, 1 + f.i * .12); } return f.t < .7; });
}
/* ── ② 빼앗을 적: 양옆에서 조여 오는 금빛 발톱 둘 ── 다 조여진 때가 완벽한 때(PERF)와 같다 */
let OWG = []; function owGrip(m, X) {
  if (!owImg()) return 0; const s = m.sig, left = s.L - s.t, pf = left <= PERF, h = Math.min(210, Math.max(150, m.h * .72)), w0 = Math.min(150, Math.max(54, m.h * .32)), d = pf ? 0 : cl((left - PERF) / Math.max(.01, s.L - PERF)) * 120 + 16; OWG.push([X, m.Y - Math.min(m.h * .42, 150), h, w0 + d, pf, s.t]); return 1;
}
function owGrips() {
  const L = OWG; OWG = []; const im = OWI; if (!im || G.st !== 'fight') return; for (const [X, Y, h, d, pf, t] of L) for (const q of [-1, 1]) { const k = h / 234 * (pf ? 1.12 : 1), a = Math.min(1, t * 8); x.save(); x.globalAlpha = a; x.translate(X + q * d, Y); x.scale(-q * k, k); x.rotate(pf ? .1 : -.06 + .05 * Math.sin(t * 16)); x.drawImage(im, ...OWR.hand, -236, -128, 258, 234); x.restore(); } x.globalAlpha = 1;
}
/* ── ⑤ 자라는 마을 ── 집마다 그 일을 한 만큼. 값이나 힘은 주지 않는다 */
const OTP = { sk3: [0, 0, 377, 492, 136, 59], sk2: [379, 0, 347, 477, 137, 67], up3: [728, 0, 364, 334, 122, 442], sh3: [1094, 0, 362, 322, 567, 782], de3: [0, 494, 398, 315, 82, 767], ad2: [400, 494, 390, 308, 82, 1087], da3: [792, 494, 356, 305, 573, 1072], ad3: [1150, 494, 391, 303, 82, 1086], sh2: [0, 811, 365, 295, 564, 804], da2: [367, 811, 354, 292, 575, 1077], de2: [723, 811, 383, 283, 85, 794], co3: [1108, 811, 362, 283, 522, 241], ge3: [0, 1108, 365, 265, 544, 517], ge2: [367, 1108, 364, 263, 545, 517], up2: [733, 1108, 329, 258, 127, 522], co2: [1064, 1108, 292, 189, 541, 307] };
/* [이름, 받침, 하는 일 앞, 뒤, 둘째 모습, 셋째 모습, 지금 값] */
const OTL = { sk: ['마법탑', '이', '기술 ', '단계 더 키우면', 8, 22, () => skT()], co: ['경기장', '이', '결투 ', '점 더 따면', 1050, 1300, () => S.ar || 1000], up: ['대장간', '이', '강화 ', '번 더 하면', 40, 85, () => upT()], ge: ['무기고', '가', '장비 등급 ', '칸 더 올리면', 8, 16, () => S.eq.reduce((a, g) => a + (g ? g.g : 0), 0)], de: ['친구 집', '이', '친구 ', '마리 더 모으면', 8, 12, () => ownL().length], sh: ['가게', '가', '뽑기 ', '번 더 하면', 20, 120, () => S.gn || 0], ad: ['항구', '가', '탑 ', '층 더 오르면', 3, 30, () => S.tw || 0], da: ['보물 상자', '가', '여정 ', '일 더 받으면', 3, 14, () => jrD().n] };
const otV = k => { const m = S.tvm || (S.tvm = {}), v = OTL[k][6]() || 0; if (v > (m[k] || 0)) m[k] = v; return m[k] || 0; }, otLv = k => { const v = otV(k), q = OTL[k]; return v >= q[5] ? 3 : v >= q[4] ? 2 : 1; }, otFr = k => { const l = otLv(k), q = OTL[k], a = l > 1 ? q[4] : k === 'co' ? 1000 : 0; return l > 2 ? 1 : cl((otV(k) - a) / (q[l + 3] - a)); };
let OTG = null, OTQ = -1; /* 이번에 열었을 때 자란 집들 */
function otDraw(ox, oy, k, ky, t) {
  const im = wnImg('townp'); if (!im) return; const s0 = S.tvs; if (OTQ !== V3L) { OTQ = V3L; const now = {}; for (const q in OTL) now[q] = otLv(q); OTG = s0 ? Object.keys(now).filter(q => now[q] > (s0[q] || 1)) : []; S.tvs = now; if (!s0 && S.best > 5) toast('이제 마을의 집이 자라요! 많이 할수록 커져요'); if (!s0 || OTG.length) save(); if (OTG.length) snd('up', .6, .9); }
  for (const q in OTL) { const l = otLv(q); if (l < 2) continue; const r = OTP[q + l], w = r[2] * k, h = r[3] * ky, X = ox + r[4] * k, Y = oy + r[5] * ky, i = OTG.indexOf(q), u = i < 0 ? 1 : cl((t - .25 - i * .18) / .4); if (u <= 0) continue; const z = u >= 1 ? 1 : 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); x.drawImage(im, r[0], r[1], r[2], r[3], X + w * (1 - z) / 2, Y + h * (1 - z), w * z, h * z); }
}
/* 가장 곧 자랄 집 하나 */
const otNext = () => { let b = '', v = -1; for (const q in OTL) { if (otLv(q) > 2 || S.best <= 3 && (q === 'ad' || q === 'co')) continue; const f = otFr(q); if (f > v) { v = f; b = q; } } return b; };
/* 집 이름 아래: 자란 만큼 차는 가는 막대, 곧 자랄 집에는 글 한 줄 */
/* 곧 자랄 집과 얼마나 남았는지: 집 사이에 띄우면 다른 집과 겹쳐(처음 본 눈) 아래 빈 풀밭에 단추 하나로. 누르면 그 방으로 */
function otGoal(A, nx, lo, rt) {
  const q = OTL[nx]; if (!q) return; const a = A.find(v => v[0] === 'v_' + nx), n = Math.max(1, q[otLv(nx) + 3] - otV(nx)), w = rt ? 340 : 356, h = lo ? 104 : 116, X = rt ? W - w - 20 : 24, Y = H - (lo ? 104 : 126); if (!a) return;
  at(X + w / 2, Y, prS('otg', .94), () => { sl('blue', -w / 2, -h / 2, w, h); tb(q[2] + n + q[3], 0, -19, 34, '#fff', 'center', w - (rt ? 56 : 70)); tb(q[0] + q[1] + ' 커져요', 0, 21, 38, YE, 'center', w - 70); }); hit('otg', X, Y - h / 2, w, h, () => { snd('tap', .4); V3H = 0; a[4](); });
}
function otTag(id, cx, cy, t) {
  const k = id.slice(2), q = OTL[k], up = k === 'ad' || k === 'da'; if (!q) return; const l = otLv(k), i = (OTG || []).indexOf(k), y1 = cy + (up ? -66 : 64), X = inX2(cx); if (i >= 0 && t < 3.4) { if (t > .3 + i * .18) tx(q[0] + q[1] + ' 커졌어요!', X, y1, 40, YE); return; } if (l > 2) return; bar(cx - 62, cy + (up ? -60 : 46), 124, 12, otFr(k), otFr(k), '#9ff0ff', '#25a8ee');
}
const inX2 = X => cl(X, 190, W - 190);
/* ── ④ 친구들이 모여 선 들판 ── */
/* 들판의 발밑 원: 싸움의 푸른 원과 같은 빛깔, 이름과 겹치던 별만 뺀다 */
function owRing(r, au) { x.beginPath(); x.ellipse(0, -2, r, r * .34, 0, 0, 7); x.fillStyle = au ? 'rgba(255,190,50,.34)' : 'rgba(63,157,255,.3)'; x.fill(); x.lineWidth = 13; x.strokeStyle = NAVY; x.stroke(); x.lineWidth = 7; x.strokeStyle = au ? '#ffc93a' : '#3f9dff'; x.stroke(); }
function owField(L, gy, gp, cw, brc) {
  L.forEach((id, i) => {
    const c = i % 6, r = i / 6 | 0, cx = 8 + cw * (c + .5), fy = gy + gp * (r + .7) + (c % 2 ? 10 : -6); if (!id) return brc(cx, gy + gp * (r + .42) + 14, Math.min(cw * .8, gp * .64), cw, gp);
    const on = owned(id), tm = S.tm.includes(id), ok = on || whereM(id)[0] > 0, mb = MB[id], h = Math.min(gp * .64, cw * .98 * mb[4] / mb[0] * 1.4) * Math.min(1, .74 + HG[id] / 1100);
    at(cx, fy, (PR === 'm' + id ? .92 : 1) * pp(i * .015), () => { if (on) { shadow(0, 0, h * .36, .3); owRing(Math.max(50, h * .38), isAu(id)); const hop = tm ? Math.abs(Math.sin(UI.t * 3 + i)) * 7 : 0; ghost(id, 0, -MFL(id) * .25 - hop, h, -1, UI.t + i * .37, 1, c < 3 ? 0 : 1, frAu(id)); } else { const q = h / mb[4]; shadow(0, 0, h * .3, .2); x.save(); x.globalAlpha = .55; x.drawImage(silM(id), 0, 0, mb[0], mb[1], -mb[2] * q, -mb[3] * q, mb[0] * q, mb[1] * q); x.restore(); } });
    tb(on || ok ? MNAME[id] : '더 가면', cx, fy + gp * .19, 29, on ? tm ? YE : '#fff' : '#cfe0d4', 'center', cw - 4); if (on) { const sx = cx - cw * .36, sy = fy - gp * .47; star(sx, sy, 14, YE); tb(rank(id), sx + 23, sy + 1, 29, YE); }
    hit('m' + id, cx - cw / 2 + 1, gy + gp * r + 14, cw - 2, gp - 2, () => { UI.md = id; snd('tap', .4); open('mate'); });
  });
}
/* ── ⑥ 다른 옷을 입은 이긴 기사와 진 기사 ── 은갑옷을 그 옷의 색으로 물들인다 */
const OWE = {};
function owEnd() {
  const n = snOn(), c = S.cape && n < 0 ? CPD[S.cape] && CPD[S.cape][1] : n >= 0 ? SNK[n].cape : 0; if (n < 0 && !c) return IM.kend; const id = n + '|' + c; if (OWE[id]) return OWE[id]; const im = IM.kend, R = n >= 0 ? SNR[n] : 0, Hr = n >= 0 ? SNH[n] : 0, cc = typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : 0;
  return OWE[id] = mk(im.width, im.height, g => {
    g.drawImage(im, 0, 0); const w = im.width, h = im.height, d = g.getImageData(0, 0, w, h), D = d.data; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const i = (y * w + X) * 4; if (D[i + 3] < 8) continue; const r = D[i], G = D[i + 1], B = D[i + 2], mx = Math.max(r, G, B), mn = Math.min(r, G, B), l = (r * .3 + G * .55 + B * .15) | 0;
      if (mx < 62) continue; const kn_ = X < 364 ? 0 : 1, Xx = kn_ ? X - 368 : X, inB = q => Xx >= q[0] && Xx <= q[2] && y >= q[1] && y <= q[3], sw = inB(OWB_[kn_]), cy = G > 120 && B > 170 && B - r > 70; if (sw && (B - r > 30)) { if (cy || !R) continue; } if (r - B > 24 && inB(OWFc[kn_])) continue; const bl = !sw && B - r > 58 && B > G + 14; if (bl) { if (cc) { const q = l / 78; for (let e = 0; e < 3; e++) D[i + e] = q > 1 ? cc[e] + (255 - cc[e]) * Math.min(1, (q - 1) * .5) : cc[e] * (.3 + .7 * q); } continue; }
      if (!R) continue; const hair = inB(OWH[kn_]); if (r - B <= 34 && mx - mn > 64) continue; const T = hair ? Hr : R; if (!T) continue; const v = Math.min(255, l) * 3; for (let e = 0; e < 3; e++) D[i + e] = T[v + e];
    } g.putImageData(d, 0, 0);
  });
}
const OWH = [[232, 0, 364, 104], [172, 122, 322, 226]], OWB_ = [[286, 168, 352, 292], [96, 0, 262, 146]], OWFc = [[236, 76, 330, 136], [184, 172, 300, 250]]; /* 머리, 칼, 얼굴 */

{
  const t0 = swTop; swTop = function () { t0(); if (OWN) owGrips(); };
  const u0 = update; update = function (dt) { OWD += dt; u0(dt); };
  const h0 = hud; hud = function () { h0(); OWD = 0; };
}
owImg();
