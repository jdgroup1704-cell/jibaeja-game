'use strict';
/* 47판(대표님 12-27 09:27 「짜임을 다시는 안 그러게 고정 틀로」): 메뉴는 상자를 쌓은 표가 아니라 기사의 성 안의 방이다.
   방마다 자기 그림이 있고, 파는 것과 키우는 것은 그 방의 물건(선반, 받침, 벽감, 유리창) 위에 놓인다. 짜임은 kit/scene_gate.py 가 잰다 */
/* 화면 → 방 그림. 한 방의 딸린 화면끼리만 같은 그림을 쓴다 */
const RMS = { ally: 'comp', 'shop.today': 'stall', 'shop.dia': 'vault', 'shop.skin': 'robes', 'shop.look': 'dress', 'shop.king0': 'king', 'shop.king1': 'king2' };
/* 그림이 오기 전에 깔 바탕색(그 방의 벽 색) */
const RMC = { stall: '#7cc8f4', vault: '#a83a68', robes: '#d9d3c6', dress: '#d8cdbd', comp: '#c0508a', king: '#8072bc', king2: '#aeb1b4' };
const RMQ = {}, rmImg = n => { if (IM['rm_' + n]) return IM['rm_' + n]; if (!RMQ[n]) { RMQ[n] = 1; load('rm_' + n, `art/rm_${n}.webp`).catch(() => { RMQ[n] = 0; }); } return null; };
{ const t = setInterval(() => { if (!ready) return; const n = Object.keys(RMC).find(k => !RMQ[k]); n ? rmImg(n) : clearInterval(t); }, 350); }   // 첫 화면이 뜬 뒤 하나씩 미리 받는다
/* 그림 맨 위의 색 하나: 긴 화면의 남는 하늘과 벽을 결 없이 채운다 */
const RMV = {}, rmTop = (n, im) => RMV[n] || (RMV[n] = mk(1, 1, g => g.drawImage(im, 100, 2, 800, 8, 0, 0, 1, 1)));
/* 긴 화면에서 위의 남는 자리를 아래로 나눠 주는 몫(그림 이름마다). 없으면 바닥에 붙인다 */
const RML = {};
/* 아래 간판이 앉을 자리를 비우려고 그림을 들어 올리는 높이(그림 이름마다) */
const RMB = { robes: 104, dress: 74 };
/* 위로 모자라는 자리를 한 색 대신 그림을 뒤집어 잇는 방(벽돌 벽) */
/* 아래로 모자라는 자리: 맨 아래 풀밭 몇 줄만 되비춰 잇는다(더 길게 비추면 물건이 거꾸로 보인다) */
const RMG = { summit: 80 };
const RMU = { dress: 130, robes: 200 };
/* 73판: 긴 화면에서 위가 민무늬 한 색으로 끊겨 보였다(다시 도전, 시련 끝, 세지는 길, 승리, 군단 지배자). 그림 윗자락을 두 배로 늘여 끝까지 잇는다 */
let RMT = 0; function topSt(im, w0, ox, dy, k) { const q = im.width / w0, h = Math.min(420, dy / k); x.drawImage(im, 0, 0, im.width, h * q, ox, 0, w0 * k, dy + h * k); }
/* 방을 깔고 그림 자리를 화면 자리로 바꾸는 자를 준다. top: 그림의 첫 물건 높이, need: 화면에서 그 물건이 내려와야 할 높이 */
function room(key, top = 0, need = 0, span = 0, full = 0) {   // span: 물건들이 놓인 너비. 긴 화면에서 옆이 잘리지 않게 그 너비가 다 들어올 만큼만 키우고, 남는 높이는 위의 하늘(벽)로 채운다
  const n = RMS[key], N = full ? H : H - 196, km = span ? (W - 20) / span : 9, F = N + 14 - (RMB[n] || 0); if (window.__REC) __REC.push(['room', key, n]);
  let k = Math.min(km, F / 1536); if (top && top * k + F - 1536 * k < need) k = Math.min(km, (F - need) / (1536 - top)); k = Math.max(n === 'lair' ? .56 : .66, k); let dy = F - 1536 * k + (top ? 0 : need); if (top && RML[n]) dy -= Math.max(0, top * k + dy - need) * RML[n]; const ox = (W - 1024 * k) / 2, im = rmImg(n);
  x.fillStyle = RMC[n]; x.fillRect(0, 0, W, H); if (im) { if (dy > 0) { x.drawImage(rmTop(n, im), 0, 0, 1, 1, 0, 0, W, dy + 1); if (!RMU[n]) RMT = dy; if (RMU[n]) { const c = Math.min(RMU[n], dy / k + 1); x.save(); x.translate(0, dy + 1); x.scale(1, -1); x.drawImage(im, 0, 0, 1024, c, ox, 0, 1024 * k, c * k); x.restore(); } } x.drawImage(im, ox, dy, 1024 * k, 1536 * k); if (RMT) { topSt(im, 1024, ox, dy, k); RMT = 0; } const yb = dy + 1536 * k; if (KYO && KYF[n]) { } else if (yb < H && RMG[n]) { const c = RMG[n], h = c * k; for (let j = 0, y = yb - 1; y < H; j++, y += h) { x.save(); x.translate(0, j % 2 ? y : y + h); x.scale(1, j % 2 ? 1 : -1); x.drawImage(im, 0, 1536 - c, 1024, c, ox, 0, 1024 * k, h + 1); x.restore(); } } else if (yb < H) { const c = Math.min(500, (H - yb) / k + 2); x.save(); x.translate(0, yb); x.scale(1, -1); x.drawImage(im, 0, 1536 - c, 1024, c, ox, -c * k, 1024 * k, c * k + 1); x.restore(); } if (ox > 0) { const q = Math.min(1024, ox / k + 1); for (const [X0, sx] of [[ox + 1, 0], [W + (ox - (W - 1024 * k - ox)), 1024 - q]]) { x.save(); x.translate(sx ? W : X0, 0); x.scale(-1, 1); if (dy > 0) x.drawImage(im, sx, 0, q, 3, 0, 0, q * k, dy + 1); x.drawImage(im, sx, 0, q, 1536, sx ? 0 : 0, dy, q * k, 1536 * k); if (yb < H) { const c = Math.min(500, (H - yb) / k + 2); x.translate(0, yb); x.scale(1, -1); x.drawImage(im, sx, 1536 - c, q, c, 0, -c * k, q * k, c * k + 1); } x.restore(); } } if (yb < H) kyFl(n, im, ox, yb, k); }   // 납작한 화면(태블릿)에서는 방이 화면보다 좁아지니 양옆을 벽 색으로 잇는다
  return { X: v => ox + v * k, Y: v => dy + v * k, k, N };
}
/* 매달린 쇠 간판 한 줄. L: [열쇠, 이름, 새 소식]. 고른 것은 붉은 천을 덮은 간판 */
function signs(pre, L, on, Y, f, o = {}) {
  if (!o.low) return tabT(pre, L, on, Y, f, o);
  const h = o.h || 84, g = o.g === undefined ? 8 : o.g, w = o.w || (W - 32 - g * (L.length - 1)) / L.length, X0 = o.x !== undefined ? o.x : (W - w * L.length - g * (L.length - 1)) / 2, z = o.z || (w < 150 ? 31 : 36);
  /* 63판: 똑같은 쇠판 여섯을 늘어놓지 않고 긴 쇠판 하나를 두 줄로 매단다. 고른 것만 붉은 판 */
  { const tw = w * L.length + g * (L.length - 1), q = h / 172, cw = 46 * q, ch = 100 * q; if (!o.low) for (const X of [X0 + tw * .1, X0 + tw * .9]) gd('chain', X - cw / 2, Y - ch + 8, cw, ch); sl(o.low ? 'iron' : 'sign', X0 - 6, Y + 3, tw + 12, h - 6); x.fillStyle = 'rgba(27,35,82,.28)'; for (let i = 1; i < L.length; i++) if (L[i][0] !== on && L[i - 1][0] !== on) x.fillRect(X0 + i * (w + g) - g / 2 - 1.5, Y + h * .3, 3, h * .42); }
  L.forEach(([k, n, d], i) => { const X = X0 + i * (w + g), a = on === k, id = pre + k; at(X + w / 2, Y + h / 2, prS(id, .94), () => { if (window.__REC) __REC.push(['sign', a, id, X, Y, w, h]); if (a) sl(o.low ? 'ironR' : 'signR', -w / 2, -h / 2, w, h); a ? tb(n, 0, h * .03, z, '#fff', 'center', w - (o.low ? 46 : 26)) : tk(n, 0, h * .03, z, INK, 'center', w - 12); }); if (d) dot(X + w - 14, Y + 8, 't'); hit(id, X, Y - 6, w, h + 12, () => { snd('tap', .3); f(k); if (!o.keep) UI.t = 0; }); });
}
/* 값: 돈 그림과 수를 가운데에 */
function price(cu, v, X, Y, z, ok = 1, ink = 1) { x.font = z + 'px B,G'; const t = typeof v === 'number' ? fmt(v) : v; if (!cu) return ink ? tk(t, X, Y, z, INK, 'center') : tb(t, X, Y, z); const tw = x.measureText(t).width, s = z * 1.25, x0 = X - (tw + s + 6) / 2; cu === 'dia' ? dia(x0 + s / 2, Y - 2, z * .5) : cu === 'dust' ? dia(x0 + s / 2, Y - 2, z * .5, DUC) : ic(cu, x0 + s / 2, Y - 1, s); ink ? tk(t, x0 + s + 6, Y, z, ok ? INK : RDK, 'left') : tb(t, x0 + s + 6, Y, z, ok ? '#fff' : '#ffd0c4', 'left'); }
/* 여러 줄로 나눈 먹글씨(낱말 단위) */
function lines(s, X, Y, z, lh, mw, c = INK, mx = 3, st = 0) { if (NITE) c = lgC(c); if (INW) { c = ctW(c); st = 1; } z = Math.max(zs(z), FZ()); x.font = z + 'px G'; const L = []; let q = ''; for (const w of s.split(' ')) { const t = q ? q + ' ' + w : w; if (q && x.measureText(t).width > mw) { L.push(q); q = w; } else q = t; } L.push(q); while (L.length > mx) { const b = L.pop(); L[L.length - 1] += ' ' + b; } L.forEach((t, i) => { x.font = z + 'px G'; const w = x.measureText(t).width, k = Math.min(1, mw / w); x.save(); x.translate(X, 0); x.scale(k, 1); x.textAlign = 'center'; x.textBaseline = 'middle'; if (st) { x.lineJoin = 'round'; x.strokeStyle = NAVY; x.lineWidth = z * .22; x.strokeText(t, 0, Y + i * lh); } x.fillStyle = c; x.fillText(t, 0, Y + i * lh); x.restore(); }); return Y + L.length * lh; }
/* 작은 붉은 깃발 글씨(추천, 두 배) */
const fgT = (t, X, Y, z = 29) => { if (!t) return; if (t[0] === '~') t = t.slice(1); z = Math.max(zs(z), FZ()); x.font = z + 'px B,G'; const w = x.measureText(t).width + z * 1.5; sl('redf', X, Y - z * .82, w, z * 1.64); tb(t, X + w / 2 - z * .2, Y, z, '#fff', 'center'); };
const curAt = (i, n, X, Y) => { sl('rowL', X, Y, 172, 68); cIc(i, X + 38, Y + 33, 48); tk(fmt(n), X + 154, Y + 35, 32, INK, 'right', 90); };

/* ── 강화: 대장간. 벽의 두 고리와 두 작업대에 네 힘, 모루가 「한꺼번에」 단추 ── */

/* ── 장비: 무기고. 벽감 여덟에 장비, 받침의 원 홈에 세 속성, 궤짝을 누르면 가방 ── */
const GTB_ = t => GTB.map(([k, n]) => [k, n]);
const gtab = (T, t) => { const y0 = head('기사단', T); signs('gt', GTB_(t), t, y0 + 10, k => { UI.p = k; }, { w: 206, z: 38 }); return y0 + 100; };
/* 벽감 하나: 등급 색 바닥에 물건 */
function niche(g, X, Y, w, h, o = {}) { x.fillStyle = g ? GR[g.g].c : '#59617c'; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(20,28,70,.28)'; x.fillRect(X, Y, w, 9); x.fillRect(X, Y, 9, h); if (g) { x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(X + w, Y); x.lineTo(X + w, Y + h * .55); x.lineTo(X + w * .45, Y + h); x.lineTo(X + 9, Y + h); x.closePath(); x.fill(); } if (!g) return; const s = Math.min(w, h) * .74; ic(gic(g), X + w / 2, Y + h * .43, s); for (let i = 0; i < (g.star || 0); i++) star(X + 22 + i * 19, Y + 24, 8, YE); }
/* 가방 속: 궤짝 바닥에 놓인 물건. 눌러서 바로 낀다 */
function bagSheet() { if (UI.s !== 'bag') return; const cw = 158, rows = Math.max(2, Math.ceil(S.bag.length / 4)); sheet('가방', 330 + rows * 172, (X, Y, w) => { for (let i = S.bag.length; i < rows * 4; i++) qfr(0, X + 119 + i % 4 * cw, Y + 72 + (i / 4 | 0) * 172, 146); S.bag.slice(0, rows * 4).forEach((g, i) => { const bx = X + 44 + i % 4 * cw, by = Y - 8 + (i / 4 | 0) * 172, o = S.eq[g.s]; at(bx + 75, by + 80, prS('b' + i, .93), () => { dkAdd(-75, -80, 150, 160); gslot(g, 0, -2, 146); tb('+' + fmt(g.p) + '%', 0, 50, 32, '#fff', 'center', 130); if (better(o, g)) tb('▲', 50, -50, 36, '#8dff9e'); }); hit('b' + i, bx, by, 150, 160, () => wear(i)); }); tl(S.bag.length ? '누르면 바로 끼워요' : '싸우면 장비가 나와요', W / 2, Y + rows * 172 + 10, 30, SKY, 'center'); }, [['약한 것 녹이기', S.bag.length ? 'blue' : 'gray', sellAll], ['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]); }

/* ── 동료: 연무장. 단 위에 선 셋, 단의 이름판에 힘 ── */
function scAlly(T) {
  const { X, Y, k, N } = room('ally', 0, 0, 960); gtab(T, 'ally'); curAt('p_cert', S.cert, W - 196, T + 122);
  [0, 1, 2].forEach(i => { const cx = X([196, 515, 842][i]), on = i < allies(), lv = S.al[i], st = lv / 10 | 0, q = UI.up['a' + i] || 0, fy = Y(818), fh = Math.min(450, fy - T - 340), pw = 200 * k, px = X([200, 517, 838][i]), py = Y(998), ok = on && S.cert >= alc(i);
    at(cx, fy, (1 + q * .06) * pp(i * .07), () => lobA(i, 0, 0, fh, !on)); tb(ANAME[i], px, py + 28 * k, 36, '#fff', 'center', pw - 8); tb(lv + '단계', px, py + 70 * k, 40, YE); for (let s = 0; s < 5; s++) star(px - 60 + s * 30, py + 106 * k, 12, s < st % 5 || st >= 5 && st % 5 === 0 || s < st ? YE : '#5a6c9c'); tb(ALN[i], px, py + 142 * k, 30, SKY, 'center', pw - 8); tb('+' + (lv + 1) * 6 + '%', px, py + 180 * k, 36, GRN, 'center', pw - 8);
    const bw = Math.min(236, 256 * k), by = Y(1212); bt('al' + i, ok ? 'yel' : 'gray', px - bw / 2, by, bw, 104, '', () => alUp(i), { pulse: 0 }); if (on) { tb('키우기', px, by + 32, 36); price('p_cert', alc(i), px, by + 73, 32, ok, 0); } else { ic('lock', px, by + 48, 56); } hit('al' + i, cx - bw / 2, fy - fh, bw, by + 104 - fy + fh, () => alUp(i)); });
}

/* ── 유물: 성물함. 벽감 열둘, 얻은 것은 또렷하게 ── */

/* ── 내 편: 둥지. 데려가는 셋이 바위 위에 크게, 나머지는 풀 턱에 몸 그대로 앉는다 ── */
const SLM = {}, silM = id => SLM[id] || (SLM[id] = mk(MB[id][0], MB[id][1], g => { g.drawImage(IM['m_' + id], 0, 0, MB[id][0], MB[id][1], 0, 0, MB[id][0], MB[id][1]); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3f6b4a'; g.fillRect(0, 0, 9999, 9999); }));
const bodyH = (id, m) => Math.min(m, { slime: .7, bat: .66, gobl: .8, bow: .86, wolf: .74, scorp: .72, shroom: .76, storm: .74 }[id] * m || m);
/* 친구 빌리기: 풀 턱 끝에 앉은 다른 기사의 친구 둘 */
function brUi(X, Y, w, h, fy, ty) { const on = brOn(), ok = brOk(), s = Math.min(w * .4, (fy - Y) * .9); at(X + w / 2, fy, prS('brw', .95), () => { if (on) ghost(S.br.id, 0, 0, bodyH(S.br.id, s), -1, UI.t, 1, 1, S.br.g); else { ghost('storm', -s * .75, 0, s * .8, -1, UI.t, ok ? 1 : .55, 1, false); ghost('wolf', s * .1, 0, s * .8, -1, UI.t + 1, ok ? 1 : .55, 1, false); ghost('gobl', s * .85, 0, s * .8, -1, UI.t + 2, ok ? 1 : .55, 1, false); } tb(on ? S.br.n + '의 친구 ' + Math.ceil((S.br.t - Date.now()) / 6e4) + '분' : S.best < 4 ? '1-3 을 깨면 친구 빌리기' : ok ? '친구 빌리기 30분' : '친구 빌리기는 내일 또', 0, ty, 33, ok || on ? YE : '#dfe6ee', 'center', w - 10); }); if (ok) dot(X + w - 12, fy - s * .8); hit('brw', X, Y, w, h, () => { snd('tap', .4); if (S.best < 4) return toast('1-3 을 깨면 열려요'); if (on) return toast(S.br.n + '의 친구와 싸우는 중이에요'); if (!ok) return toast('오늘은 이미 함께했어요. 내일 또 만나요'); UI.bi = 0; BRL = null; brLoad(); open('brw'); }); }

/* ── 기술: 예배당의 유리창. 원소마다 창 하나, 끼운 기술은 제단의 여섯 홈에 ── */
const GLS = ['#bfeaff', '#ffeb9c', '#ffc2a6'];
/* 기술 그림을 둥근 틀 없이: 밝은 유리에서 묻히지 않게 먹선 한 겹을 두른다 */
const SKA = {}, skArt = (id, X, Y, s, dim) => { const c = SKA[id] || (SKA[id] = mk(220, 220, g => { const D = q => { if (id > 17) { const b = skFrom(id), [fw, fh, ax, ay, bh, N4] = MB[b], z = 170 / bh, F = { 18: 7, 19: 6, 20: 8, 21: 9, 22: 8 }[id]; q.save(); q.translate(110, 110); q.scale(-1, 1); q.drawImage(IM['m_' + b], ...MSX(b, F), fw, fh, -ax * z, 86 - ay * z, fw * z, fh * z); q.restore(); } else q.drawImage(IM.skic, id % 6 * 240, (id / 6 | 0) * 240, 240, 240, 14, 14, 192, 192); }, m = mk(220, 220, q => { D(q); q.globalCompositeOperation = 'source-in'; q.fillStyle = NAVY; q.fillRect(0, 0, 220, 220); }); for (let i = 0; i < 16; i++) g.drawImage(m, Math.cos(i * .3927) * 6, Math.sin(i * .3927) * 6); D(g); })); x.globalAlpha = dim ? .38 : 1; x.drawImage(c, X - s / 2, Y - s / 2, s, s); x.globalAlpha = 1; };

/* ── 상점: 방 열한 곳. 위의 간판은 가게 여섯, 아래 간판은 그 가게의 안쪽 방 ── */
function scShop(T) {
  if (UI.sh === undefined) UI.sh = S.gf !== TD() ? 0 : 1; const tab = UI.sh; capeScan(); if (tab === 1) { ldImg(); thImg(); snLoad(1); } const Y0 = T + 330; if (tab === 1 && UI.pg === 4) return scKing(T);
  if (tab === 0) scPull(Y0); else if (tab === 4) scToday(Y0); else if (tab === 5) scPass(Y0); else if (tab === 2) scDia(Y0); else if (tab === 1) { scShelf(Y0, UI.pg === 6 ? 'g' : UI.pg === 7 ? 'm' : 0); } else if (!UI.lk) scSkin(Y0); else { SNV = -1; try { scLook(Y0); } finally { SNV = null; } }
  head('상점', T); tabT('sh', SHT.map(([k, n]) => [k, n, k === 4 && !dsD().b[0] || k === 3 && S.cpN > 0 || !k && S.gf !== TD() || k === 5 && gpDot() || k === 1 && rdDot()]), tab, T + 240, k => { UI.sh = k; });
}
const SUB_ = (pre, L, on, f, o = {}) => signs(pre, L, on, H - 196 - 92, f, { h: 80, low: 1, z: 31, ...o });
/* 오늘의 상품: 시장 가판대. 선반 위에 물건, 매달린 값표 */
function scToday(Y0) {
  const { X, Y, k, N } = room('shop.today', 300, Y0, 860), q = dsD(), t = dsLeft(), left = DSM - q.r;
  q.it.forEach(([d, n, c, off, cu], i) => { const cx = X([[268, 512, 757], [249, 513, 775]][i / 3 | 0][i % 3]), r = i / 3 | 0, sy = Y(r ? 980 : 694), py = Y(r ? 1105 : 811), pw = 226 * k, ph = 62 * k, got = q.b[i], D = DSL[d] || [1, '다이아'], free = cu === 2, f = () => dsBuy(i), z = 146 * k;
    at(cx, sy, (prS('ds' + i, .94)) * pp(i * .04), () => { x.globalAlpha = got ? .4 : 1; shadow(0, -2, z * .4, .25); cIc(D[0], 0, -z * .5 - (free && !got ? Math.abs(Math.sin(UI.t * 4)) * 10 : 0), z); x.globalAlpha = 1; if (off && !got) fgT(off + '% 싸요', -122 * k, -z * .64, 28); if (got) ic('p_ok', 0, -z * .5, z * .7); tb(D[1], 0, 22 * k, 33, '#fff', 'center', pw - 4); if (!got) tb(fmt(n) + (d === 'box' ? '개' : d[0] === 'b' ? '권' : ''), 0, 64 * k, 36, YE, 'center', pw - 4); });   /* 86판: 두 줄 모두 그림, 이름, 수량, 값의 차례(처음 본 눈: 윗줄은 이름이 위, 아랫줄은 아래라 무엇이 무엇인지 헷갈림) */
    if (got) tb(free ? '받았어요' : '샀어요', cx, py, 31, '#c9d8f2'); else if (free) { sl('red', cx - 92 * k, py - 30 * k, 184 * k, 60 * k); tb('공짜 받기', cx, py - 1, 31, '#fff', 'center', 150 * k); } else price(cu ? 'gold' : 'dia', c, cx, py, 34, cu ? S.gold >= c : S.dia >= c);
    { const y0 = sy - z * (r ? .9 : 1.2), y1 = py + (r ? 74 : 34) * k; hit('ds' + i, cx - pw / 2 - 8, y0, pw + 16, y1 - y0, f); }; });
  const by = Math.min(N - 124, Y(1330)); tb((t / 3600 | 0) + '시간 ' + (t % 3600 / 60 | 0) + '분 뒤에', 36, by + 36, 34, '#fff', 'left', 330); tb('새 물건이 와요', 36, by + 80, 34, '#fff', 'left', 330);
  bt('dsr', left ? 'blue' : 'gray', 372, by, 320, 112, '', dsRef); tb('물건 바꾸기', 532, by + 34, 34, '#fff', 'center', 280); if (left) { price('dia', dsRC(), 468, by + 78, 32, S.dia >= DSR, 0); tb(left + '번 남음', 604, by + 78, 29, '#fff', 'center', 130); } else tb('내일 또', 532, by + 78, 32);
}
/* 추천과 꾸러미: 성문 앞 단 세 개. 맨 위 하나는 성문만 하게 크게 */
const SH3 = { 30: '장비 강화', 28: '고르는 전설', 21: '신화 고르기', 22: '신화 둘', 25: '빼앗기' }, SHN = { 0: [['gx4', '영웅 칼, 꼭 나와요'], [1, '다이아 300개'], ['moon', '칼빛 하나 고르기']], 26: [['gx4', '넷 가운데 둘 고르기'], ['p_box', '장비 상자 다섯']], 27: [['gx5', '전설 칼, 꼭 나와요'], ['p_box', '장비 상자 열']], 28: [['gx5', '전설 장비 하나 고르기'], ['p_box', '장비 상자 스물'], [0, '빛가루 100개']], 29: [['gx4', '반지나 목걸이 고르기'], [0, '빛가루 60개'], ['p_box', '장비 상자 다섯']], 21: [['gx6', '신화 장비 하나 고르기'], [1, '다이아 1,500개']], 34: [['gx7a', '태초 장비 하나 고르기'], [1, '다이아 4,000개'], ['p_box', '장비 상자 서른']], 22: [['gx6', '신화 장비 둘 고르기'], [1, '다이아 2,500개'], ['r9', '기술 책 60권']],
  25: [['mates', '고른 친구 별 하나'], ['r9', '기술 책 30권'], [1, '다이아 400개']], 31: [['r9', '기술 책 60권'], ['p_cert', '훈련서 10장']], 32: [['r2', '유물 조각 200개'], ['p_key', '던전 열쇠 다섯']], 30: [[0, '빛가루 200개'], ['p_sack', '금화 열두 시간치'], [1, '다이아 200개']], 33: [['p_box', '장비 상자 다섯'], ['r9', '기술 책 다섯'], ['gx5', '일곱 번째 전설 장비']],
  4: [['p_ok', '광고 없이 받기'], ['p_ok', '한 번 사면 끝까지']], 5: [[1, '날마다 다이아 100개'], ['p_ok', '빠르게 보기'], ['p_sack', '쉬는 금화 열두 시간']], 6: [[1, '날마다 다이아 150개'], ['p_box', '7일마다 상자 열 개'], ['cape', '28일 다 걸으면 망토']], 11: [[1, '날마다 다이아 60개'], ['p_noad', '광고 없애기도 함께'], ['p_ok', '처음부터 빠르게']], 23: [['lw0', '기사와 군단이 바뀌어요'], ['gx6', '신화 장비 셋']], 24: [['lw1', '두 지배자를 모두'], ['gx6', '신화 장비 셋']] };
/* 반 칸짜리 진열대의 짧은 글 */
const SH2 = { 0: ['영웅 칼'], 26: ['두 부위 고르기', '상자 다섯'], 27: ['꼭 나와요', '상자 열'], 28: ['한 부위 고르기', '상자 스물'], 29: ['반지나 목걸이', '상자 5, 가루 60'], 21: ['한 부위 고르기', '다이아 1,500'], 22: ['두 부위 고르기', '다이아 2,500'], 34: ['한 부위 고르기', '다이아 4,000'], 25: ['친구 별 하나', '책 30, 다이아 400'], 31: ['기술 책 60권', '훈련서 10장'], 32: ['유물 조각 200', '열쇠 다섯'], 30: ['빛가루 200', '다이아 200'], 33: ['상자 5, 책 5', '열쇠 1'], 4: ['광고 없이', '바로 받기'], 5: ['날마다 100개', '30일 동안'], 11: ['날마다 60개', '끝없이'] };
/* 다이아: 밝은 보물 보관소. 큰 더미일수록 높은 단에 */
function scDia(Y0) {
  const { X, Y, k, N } = room('shop.dia', 0, 0, 800), P = [[512, 650, 705, 391, 1.2], [311, 900, 955, 315, .74], [710, 900, 955, 315, .8], [242, 1152, 1205, 219, .62], [512, 1152, 1205, 219, .68], [781, 1152, 1205, 219, .76]];
  [5, 3, 4, 0, 1, 2].forEach((d, i) => { const [n, b, more] = DMD[d], [gx, ty, fy, w0, m] = P[i], cx = X(gx), fh = 118 * k, w = w0 * k / .884 * .9, z = 176 * k * m, f = () => shopPay(2, d), two = d < DM2;
    at(cx, Y(ty), (prS('s' + d, .95)) * pp(i * .05), () => { shadow(0, 8, z * .62, .22); DMP[d].forEach(([a, b_, v]) => dia(a * z * .42, -z * .42 + b_ * z * .42, z * .24 * v));  });
    const Yf = Y(fy); { const z1 = i > 2 ? 33 : 38, a = fmt(n) + '개', b1 = two ? '+' + fmt(n) : '+' + more.replace(' 더', ''); x.font = z1 + 'px B,G'; const wa = x.measureText(a).width, wb = x.measureText(b1).width, q = Math.min(1, (w - 8) / (wa + wb + 12)); x.save(); x.translate(cx - (wa + wb + 12) * q / 2, 0); x.scale(q, 1); tb(a, 0, Yf - 34 * k, z1, '#fff', 'left'); tb(b1, wa + 12, Yf - 34 * k, z1, YE, 'left'); x.restore(); } bt('s' + d, 'yel', cx - w / 2 + 4, Yf + fh * .13, w - 8, fh * .78, b, f, { z: 38 }); { const t0 = Math.max(Y(ty) - z, i ? Y(i > 2 ? 1077 : 827) : 0); hit('s' + d, cx - w / 2, t0, w, Yf + fh - t0, f); } });   // 누르는 자리가 윗줄의 값 단추에 닿으면 다른 상품이 눌린다
}
/* 기사 모습: 전당의 벽감 셋에 선 기사 */
const LSUB = () => SUB_('lk', [[0, '기사 모습'], [1, '망토와 칼빛', S.cpN > 0]], UI.lk || 0, k => { UI.lk = k; });
function scSkin(Y0) {
  snLoad(); const { X, Y, k, N } = room('shop.skin', 130, Y0 - 10, 980), s = snS();
  SNK.slice(0, 3).forEach((q, i) => { const cx = X([176, 514, 852][i]), pw = 240 * k, py = Y(1024), own = s.o[i], tr = s.t && s.t.i === i, on = own && s.on === i, no = s.d === TD(); SNV = i; try { x.save(); x.beginPath(); x.rect(cx - 132 * k, 0, 264 * k, Y(985)); x.clip(); bigK(cx + 4 * k, Y(914), 400 * k); x.restore(); } finally { SNV = null; }
    const sm = TWO ? 0 : N < 1500; tb(q.n, cx, py + (sm ? 36 : 52) * k, 40, YE, 'center', pw - 10); let y = lines(q.d, cx, py + (sm ? 84 : 104) * k, sm ? 30 : 32, sm ? 32 : 36, pw + (sm ? 24 : -12), '#fff', sm ? 3 : 2); if (!sm && y < py + 210 * k) tb(['질주하면 불길', '언제나 황금 용', '협공하면 별똥별'][i], cx, py + 204 * k, 31, SKY, 'center', pw - 14);   /* 63판: 그림 위의 글을 걷고 짝이 되는 효과를 여기 한 줄로 */ if (i === 1) fgT('가장 화려해요', cx - 118 * k, Y(1002), 29);
    const bw = 270 * k, bx = cx - bw / 2, b1 = Math.min(Y(1286), N - 304), bh = Math.min(118, (N - 104 - b1) / 2 - 6), f = () => snTry(i), tx = tr ? s.t.l + '판 남음' : own ? on ? '벗기' : '입기' : no ? '내일 또' : ''; bt('sn' + i, tr || !own && no ? 'gray' : 'blue', bx, b1, bw, bh, tx, f, { z: 36 }); if (!tx) { tb('입어 보기', cx, b1 + bh * .3, 34, '#fff', 'center', bw - 24); tb('세 판 공짜', cx, b1 + bh * .7, 30, YE, 'center', bw - 24); } bt('sp' + i, own ? 'gray' : 'yel', bx, b1 + bh + 10, bw, bh, own ? '가짐' : q.p, () => own ? 0 : shopPay(6, i), { z: 38 }); });
  if (!TWO) LSUB();
}
/* 망토와 칼빛: 옷방. 거울에 비친 기사, 걸린 망토 여덟, 칼 거치대 다섯 */
function scLook(Y0) {
  if (UI.cv === undefined) { UI.cv = S.cape; UI.pv = S.look; UI.cz = 'c'; } if (S.cpN) { UI.cv = S.cpN; UI.cz = 'c'; S.cpN = 0; save(); } capeLoad(); const { X, Y, k, N } = room('shop.look', 70, Y0 - 20, 900), cz = UI.cz;
  { const fy = Y(594), kh = Math.min(400 * k, fy - Y0 - 40), p = UI.t * .9 % 1, z = kh * .8, lk = UI.pv || (S.job && jobT() ? [0, 1, 3, 2][S.job] : 0); x.save(); x.beginPath(); x.rect(X(236), 0, 552 * k, Y(700)); x.clip(); bigK(W / 2 - 24, fy, kh, UI.cv); x.translate(W / 2 + kh * .3 + p * 40, fy - kh * .45); x.globalAlpha = Math.sin(p * Math.PI); x.rotate(.3); x.scale(-1, 1); x.drawImage(IM.x_moon, lk * 256, 0, 256, 256, -z / 2, -z / 2, z, z); x.restore(); x.globalAlpha = 1; }
  const XC = [8, 9].filter(i => S.cps[i]), PG2 = UI.cq && XC.length; if (XC.length) rb('cpq', arrow(PG2 ? -1 : 1), Math.min(W - 40, X(945)), Y(1096), 38, () => { UI.cq = UI.cq ? 0 : 1; snd('tap', .3); }); CPD.map((c, i) => [c, i]).filter(([, i]) => PG2 ? i > 7 : i < 8).forEach(([c, i]) => { const cx = X([252, 425, 598, 772][i % 4]), w = 150 * k, y = Y(i > 3 && i < 8 ? 1158 : 900), h = 140 * k, on = cz === 'c' && UI.cv === i, has = S.cps[i], tw = 138 * k; at(cx, y + h / 2, prS('cp' + i, .93), () => { if (on) sl('self', -w / 2 - 4, -h / 2 - 6, w + 8, h + 12); x.globalAlpha = has ? 1 : .75; x.drawImage(capeTh(i), -tw / 2, -h / 2 - 4, tw, tw * .75); x.globalAlpha = 1; const ty = h / 2 - 32 * k; if (has) tb(S.cape === i ? '입는 중' : c[0], 0, ty, 30, S.cape === i ? YE : '#fff', 'center', w - 16); else if (Array.isArray(c[2])) { ic('lock', 0, -h * .1, 52); tb(c[2][0], 0, ty, 29, '#fff', 'center', w + 10); } else { dia(-38, ty - 1, 13); tb(fmt(c[2]), -16, ty, 31, '#fff', 'left'); } }); hit('cp' + i, cx - w / 2, y, w, h, () => { UI.cv = i; UI.cz = 'c'; snd('swing', .4, 1 + i * .04); }); });
  LOOK.forEach((n, i) => { const cx = X([194, 353, 512, 671, 830][i]), cy = Y(1334), w = 148 * k, on = cz === 'l' && UI.pv === i, has = S.lks[i], s = 86 * k; at(cx, cy, prS('l' + i, .92), () => { x.save(); x.translate(4, -10); x.rotate(-.5); x.scale(-1, 1); if (i === 4) { x.scale(-1, 1); ldPic(2, 0, 0, s); } else x.drawImage(IM.x_moon, i * 256, 0, 256, 256, -s * .6, -s * .6, s * 1.2, s * 1.2); x.restore(); if (on) fgT('고름', -w * .44, -56 * k, 28); const ty = 56 * k; if (has) tb(S.look === i ? '쓰는 중' : n, 0, ty, 30, S.look === i ? YE : '#fff', 'center', w - 6); else if (i === 4) tb('이벤트', 0, ty, 30, '#fff', 'center', w - 6); else ic('lock', 0, ty - 4, 40); }); hit('l' + i, cx - w / 2, cy - 34 * k, w, 108 * k, () => { UI.pv = i; UI.cz = 'l'; snd('swing', .5, 1 + i * .08); }); });
  if (S.lks.slice(0, 4).some(v => !v)) { const y = Y(1432); tb('칼빛 하나에', X(500), y, 32, '#fff', 'right'); dia(X(500) + 30, y - 1, 17); tb(fmt(LKP), X(500) + 56, y + 1, 34, YE, 'left'); }
  /* 거울 턱의 단추 하나 */
  { const i = cz === 'l' ? UI.pv : UI.cv, c = CPD[UI.cv], has = cz === 'l' ? S.lks[i] : S.cps[i], use = cz === 'l' ? S.look === i : S.cape === i, v = cz === 'l' ? LKP : c[2], lock = !has && (cz === 'l' ? i === 4 : Array.isArray(v)), nm = cz === 'l' ? LOOK[i] + ' 칼빛' : c[0] + ' 망토', by = Y(664), bw = 500, bh = Math.min(92, 104 * k); bt('cgo', use || lock ? 'gray' : has ? 'blue' : 'red', W / 2 - bw / 2, by, bw, bh, use ? nm + (cz === 'l' ? '을 쓰고 있어요' : '를 입고 있어요') : lock ? cz === 'l' ? '이벤트 패스 끝에서 받아요' : v[1] : has ? nm + (cz === 'l' ? ' 쓰기' : ' 입기') : '', () => cz === 'l' ? lookGet(i) : capeGet(i), { z: 36, pulse: !use && !lock && has }); if (!use && !lock && !has) { tb(nm + ' 사기', W / 2 - 225, by + bh * .48, 36, '#fff', 'left', 260); dia(W / 2 + 80, by + bh * .46, 19); tb(fmt(v), W / 2 + 106, by + bh * .48, 38, S.dia >= v ? '#fff' : '#ffd0c4', 'left', 130); } }
  { const by = N - 92; TWO ? tb('망토 넷과 칼빛 셋', 520, by + 38, 40, '#fff', 'right', 480) : signs('lk', [[0, '기사 모습'], [1, '망토와 칼빛']], 1, by, q => { UI.lk = q; }, { h: 80, low: 1, z: 31, w: 258, g: 8, x: 16 }); { const no = payP(1, 102).can(); bt('s9', no ? 'gray' : 'yel', 552, by - 6, 296, 90, '', () => { snd('tap', .3); if (no) return toast(no); UI.pk = 102; open('pk'); }); tb(no ? '다 모았어요' : '모두 5,500원', 700, by + 38, 36, '#fff', 'center', 270); } }
  tb(lookTx(), W / 2, Y0 + 20, 32, '#fff', 'center', 560);
}
