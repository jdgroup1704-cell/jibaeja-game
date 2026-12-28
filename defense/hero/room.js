'use strict';
/* 47판(대표님 12-27 09:27 「짜임을 다시는 안 그러게 고정 틀로」): 메뉴는 상자를 쌓은 표가 아니라 기사의 성 안의 방이다.
   방마다 자기 그림이 있고, 파는 것과 키우는 것은 그 방의 물건(선반, 받침, 벽감, 유리창) 위에 놓인다. 짜임은 kit/scene_gate.py 가 잰다 */
/* 화면 → 방 그림. 한 방의 딸린 화면끼리만 같은 그림을 쓴다 */
const RMS = { up: 'forge', gear: 'arm', ally: 'yard', relic: 'case', dex: 'nest2', skill: 'glass', 'shop.today': 'mart', 'shop.pull': 'altar', 'shop.pass': 'flag2', 'shop.rec': 'royal', 'shop.packs': 'royal', 'shop.dia': 'vault', 'shop.skin': 'robe', 'shop.look': 'cape', 'shop.king0': 'king', 'shop.king1': 'king2' };
/* 그림이 오기 전에 깔 바탕색(그 방의 벽 색) */
const RMC = { forge: '#f3d9b0', arm: '#d9dae0', nest2: '#93d6ff', glass: '#fff6e4', mart: '#a6e6ff', vault: '#fff3dc', flag2: '#bfe9ff', royal: '#04114c', robe: '#fffdf8', cape: '#ffc48c', case: '#cdf1e0', yard: '#62c6ff', king: '#4a2a98', king2: '#8fd4ff' };
const RMQ = {}, rmImg = n => { if (IM['rm_' + n]) return IM['rm_' + n]; if (!RMQ[n]) { RMQ[n] = 1; load('rm_' + n, `art/rm_${n}.webp`).catch(() => { RMQ[n] = 0; }); } return null; };
{ const t = setInterval(() => { if (!ready) return; const n = Object.keys(RMC).find(k => !RMQ[k]); n ? rmImg(n) : clearInterval(t); }, 350); }   // 첫 화면이 뜬 뒤 하나씩 미리 받는다
/* 그림 맨 위의 색 하나: 긴 화면의 남는 하늘과 벽을 결 없이 채운다 */
const RMV = {}, rmTop = (n, im) => RMV[n] || (RMV[n] = mk(1, 1, g => g.drawImage(im, 100, 2, 800, 8, 0, 0, 1, 1)));
/* 긴 화면에서 위의 남는 자리를 아래로 나눠 주는 몫(그림 이름마다). 없으면 바닥에 붙인다 */
const RML = {};
/* 아래 간판이 앉을 자리를 비우려고 그림을 들어 올리는 높이(그림 이름마다) */
const RMB = {};
/* 위로 모자라는 자리를 한 색 대신 그림을 뒤집어 잇는 방(벽돌 벽) */
const RMU = {};
/* 방을 깔고 그림 자리를 화면 자리로 바꾸는 자를 준다. top: 그림의 첫 물건 높이, need: 화면에서 그 물건이 내려와야 할 높이 */
function room(key, top = 0, need = 0, span = 0, full = 0) {   // span: 물건들이 놓인 너비. 긴 화면에서 옆이 잘리지 않게 그 너비가 다 들어올 만큼만 키우고, 남는 높이는 위의 하늘(벽)로 채운다
  const n = RMS[key], N = full ? H : H - 196, km = span ? (W - 20) / span : 9, F = N + 14 - (RMB[n] || 0); if (window.__REC) __REC.push(['room', key, n]);
  let k = Math.min(km, F / 1536); if (top && top * k + F - 1536 * k < need) k = Math.min(km, (F - need) / (1536 - top)); k = Math.max(.66, k); let dy = F - 1536 * k + (top ? 0 : need); if (top && RML[n]) dy -= Math.max(0, top * k + dy - need) * RML[n]; const ox = (W - 1024 * k) / 2, im = rmImg(n);
  x.fillStyle = RMC[n]; x.fillRect(0, 0, W, H); if (im) { if (dy > 0) { x.drawImage(rmTop(n, im), 0, 0, 1, 1, 0, 0, W, dy + 1); if (RMU[n]) { const c = Math.min(RMU[n], dy / k + 1); x.save(); x.translate(0, dy + 1); x.scale(1, -1); x.drawImage(im, 0, 0, 1024, c, ox, 0, 1024 * k, c * k); x.restore(); } } x.drawImage(im, ox, dy, 1024 * k, 1536 * k); const yb = dy + 1536 * k; if (yb < H) { const c = Math.min(500, (H - yb) / k + 2); x.save(); x.translate(0, yb); x.scale(1, -1); x.drawImage(im, 0, 1536 - c, 1024, c, ox, -c * k, 1024 * k, c * k + 1); x.restore(); } if (ox > 0) { const q = Math.min(1024, ox / k + 1); for (const [X0, sx] of [[ox + 1, 0], [W + (ox - (W - 1024 * k - ox)), 1024 - q]]) { x.save(); x.translate(sx ? W : X0, 0); x.scale(-1, 1); x.drawImage(im, sx, 0, q, 1536, sx ? 0 : 0, dy, q * k, 1536 * k); if (yb < H) x.drawImage(im, sx, 1532, q, 3, 0, yb - 1, q * k, H - yb + 2); x.restore(); } } }   // 납작한 화면(태블릿)에서는 방이 화면보다 좁아지니 양옆을 벽 색으로 잇는다
  return { X: v => ox + v * k, Y: v => dy + v * k, k, N };
}
/* 매달린 쇠 간판 한 줄. L: [열쇠, 이름, 새 소식]. 고른 것은 붉은 천을 덮은 간판 */
function signs(pre, L, on, Y, f, o = {}) {
  const h = o.h || 84, g = o.g || 8, w = o.w || (W - 32 - g * (L.length - 1)) / L.length, X0 = o.x !== undefined ? o.x : (W - w * L.length - g * (L.length - 1)) / 2, z = o.z || (w < 150 ? 31 : 36);
  /* 63판: 똑같은 쇠판 여섯을 늘어놓지 않고 긴 쇠판 하나를 두 줄로 매단다. 고른 것만 붉은 판 */
  { const tw = w * L.length + g * (L.length - 1), q = h / 172, cw = 46 * q, ch = 100 * q; if (!o.low) for (const X of [X0 + tw * .1, X0 + tw * .9]) gd('chain', X - cw / 2, Y - ch + 8, cw, ch); sl(o.low ? 'iron' : 'sign', X0 - 6, Y + 3, tw + 12, h - 6); x.fillStyle = 'rgba(27,35,82,.28)'; for (let i = 1; i < L.length; i++) if (L[i][0] !== on && L[i - 1][0] !== on) x.fillRect(X0 + i * (w + g) - g / 2 - 1.5, Y + h * .3, 3, h * .42); }
  L.forEach(([k, n, d], i) => { const X = X0 + i * (w + g), a = on === k, id = pre + k; at(X + w / 2, Y + h / 2, PR === id ? .94 : 1, () => { if (window.__REC) __REC.push(['sign', a, id, X, Y, w, h]); if (a) sl(o.low ? 'ironR' : 'signR', -w / 2, -h / 2, w, h); a ? tb(n, 0, h * .03, z, '#fff', 'center', w - (o.low ? 46 : 26)) : tk(n, 0, h * .03, z, INK, 'center', w - 12); }); if (d) dot(X + w - 14, Y + 8, 't'); hit(id, X, Y - 6, w, h + 12, () => { snd('tap', .3); f(k); UI.t = 0; }); });
}
/* 값: 돈 그림과 수를 가운데에 */
function price(cu, v, X, Y, z, ok = 1, ink = 1) { x.font = z + 'px B,G'; const t = typeof v === 'number' ? fmt(v) : v; if (!cu) return ink ? tk(t, X, Y, z, INK, 'center') : tb(t, X, Y, z); const tw = x.measureText(t).width, s = z * 1.25, x0 = X - (tw + s + 6) / 2; cu === 'dia' ? dia(x0 + s / 2, Y - 2, z * .5) : cu === 'dust' ? dia(x0 + s / 2, Y - 2, z * .5, DUC) : ic(cu, x0 + s / 2, Y - 1, s); ink ? tk(t, x0 + s + 6, Y, z, ok ? INK : RDK, 'left') : tb(t, x0 + s + 6, Y, z, ok ? '#fff' : '#ffd0c4', 'left'); }
/* 여러 줄로 나눈 먹글씨(낱말 단위) */
function lines(s, X, Y, z, lh, mw, c = INK, mx = 3, st = 0) { z = Math.max(zs(z), FZ()); x.font = z + 'px G'; const L = []; let q = ''; for (const w of s.split(' ')) { const t = q ? q + ' ' + w : w; if (q && x.measureText(t).width > mw) { L.push(q); q = w; } else q = t; } L.push(q); while (L.length > mx) { const b = L.pop(); L[L.length - 1] += ' ' + b; } L.forEach((t, i) => { x.font = z + 'px G'; const w = x.measureText(t).width, k = Math.min(1, mw / w); x.save(); x.translate(X, 0); x.scale(k, 1); x.textAlign = 'center'; x.textBaseline = 'middle'; if (st) { x.lineJoin = 'round'; x.strokeStyle = NAVY; x.lineWidth = z * .22; x.strokeText(t, 0, Y + i * lh); } x.fillStyle = c; x.fillText(t, 0, Y + i * lh); x.restore(); }); return Y + L.length * lh; }
/* 작은 붉은 깃발 글씨(추천, 두 배) */
const fgT = (t, X, Y, z = 29) => { if (!t) return; if (t[0] === '~') t = t.slice(1); z = Math.max(zs(z), FZ()); x.font = z + 'px B,G'; const w = x.measureText(t).width + z * 1.5; sl('redf', X, Y - z * .82, w, z * 1.64); tb(t, X + w / 2 - z * .2, Y, z, '#fff', 'center'); };
const curAt = (i, n, X, Y) => { sl('rowL', X, Y, 172, 68); cIc(i, X + 38, Y + 33, 48); tk(fmt(n), X + 154, Y + 35, 32, INK, 'right', 90); };

/* ── 강화: 대장간. 벽의 두 고리와 두 작업대에 네 힘, 모루가 「한꺼번에」 단추 ── */
function scUp(T) {
  const { X, Y, k, N } = room('up', 362, T + 236, 0); head('강화', T); const best = upBest(), feet = Y(1262), pt = Y(612) - 6, kh = Math.min(400, (feet - pt - 160) * .82), kx = X(322);
  bigK(kx, feet + 6, kh); flash(kx, feet - kh * .5, kh * .6);
  const PO = [[X(300), Y(482)], [X(720), Y(482)], [160, 0], [W - 160, 0]];
  Object.entries(UP).forEach(([id, u], i) => {
    const up = i < 2, [cx, cy0] = PO[i], w = up ? Math.min(366, X(720) - X(300) - 6) : 304, h = 154, py = up ? pt : Math.max(Y(1332), N - h - 6), cy = up ? cy0 : py - 66, lv = S.up[id], mx = u.max && lv >= u.max, c = cost(id), ok = !mx && S.gold >= c, q = UI.up[id] || 0;
    at(cx, py, (PR === 'u' + id ? .96 : 1 + q * .1) * pp(i * .04), () => {
      if (up) { ic(id, 0, cy - py - 14, 128); tb(lv + '단계', 0, cy - py + 66, 34, YE); } else { ic(id, -66, cy - py, 116); tb(lv + '단계', 58, cy - py + 14, 34, YE, 'center', 150); }
      sl('iron', -w / 2, 0, w, h); const l = -w / 2 + 34, r = w / 2 - 34; tk(u.n, l, 36, 36, INK, 'left', w * .4); if (mx) return tk('끝까지 올림', 0, 100, 34, GNK);
      tk('▲ ' + fmt(upG(id)), r, 37, 29, GNK, 'right', w * .4); const v0 = u.v(lv), v1 = u.v(lv + 1); tk(v0 + ' ▶ ' + v1, 0, 74, 29, '#333c70', 'center', w - 60);
      sl(ok ? 'blue' : 'gray', l - 6, 92, w - 56, 54); price('gold', c, 0, 118, 32, ok, 0); if (id === best) fgT('추천', r - 66, -4);
    }); hit('u' + id, cx - w / 2, up ? cy0 - 100 : cy - 60, w, up ? py + h - cy0 + 100 : py + h - cy + 60, () => buyUp(id));
  });
  /* 모루 위의 붉은 단추 */
  { const w = 232, h = 96; bt('max', canUp() ? 'red' : 'gray', W / 2 - w / 2, N - h - 8, w, h, '모두 강화', maxUp, { z: 40 }); }
  if (S.best >= WYF) { const i = wyS().on, wx = W - 74, wy = Y(930); rb('way', r => ghostKn(-6, r * .72), wx, wy, 54, wyOpen); tb(i >= 0 ? WYN[i] : '기사 고르기', wx - 4, wy + 78, 30, i >= 0 ? WYC[i] : YE, 'center', 140); if (wyCan()) dot(wx - 42, wy - 40); }
}

/* ── 장비: 무기고. 벽감 여덟에 장비, 받침의 원 홈에 세 속성, 궤짝을 누르면 가방 ── */
const GTB_ = t => GTB.map(([k, n]) => [k, n]);
const gtab = (T, t) => { const y0 = head('기사단', T); signs('gt', GTB_(t), t, y0 + 10, k => { UI.p = k; }, { w: 236, z: 38 }); return y0 + 100; };
/* 벽감 하나: 등급 색 바닥에 물건 */
function niche(g, X, Y, w, h, o = {}) { x.fillStyle = g ? GR[g.g].c : '#59617c'; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(20,28,70,.28)'; x.fillRect(X, Y, w, 9); x.fillRect(X, Y, 9, h); if (!g) return; const s = Math.min(w, h) * .74; ic(gic(g), X + w / 2, Y + h * .43, s); for (let i = 0; i < (g.star || 0); i++) star(X + 22 + i * 19, Y + 24, 8, YE); }
function scGear(T) {
  const { X, Y, k, N } = room('gear', 360, T + 344, 780); gtab(T, 'gear'); curAt(0, S.dust, W - 196, T + 122); const feet = Y(1092), kh = Math.min(600, feet - T - 356); bigK(W / 2 - 14, feet, kh); flash(W / 2, feet - kh / 2, kh * .6);
  [0, 4, 1, 5, 2, 6, 3, 7].forEach((s, i) => {
    const g = S.eq[s], lft = i % 2 === 0, r = i >> 1, nx = lft ? 145 : 717, nw = 163 * k, ny = [360, 545, 729, 914][r], nh = 154 * k, cx = X(nx) + nw / 2, cy = Y(ny) + nh / 2, lv = S.sl[s];
    at(cx, cy, PR === 'q' + s ? .94 : pp(i * .025), () => { niche(g, -nw / 2, -nh / 2, nw, nh); if (lv) tb('+' + lv, nw / 2 - 10, -nh / 2 + 24, 32, YE, 'right'); if (g) tb((s === 2 ? '치명타' : GST[s]) + ' +' + fmt(gpct(s)) + '%', 0, nh / 2 - 18, 29, '#fff', 'center', nw + 8); else tb(GSL[s], 0, 0, 32, '#dbe4ff', 'center', nw - 14); }); if (S.dust >= slc(s)) dot(cx + nw / 2 - 4, cy - nh / 2 + 4, 'g'); hit('q' + s, cx - nw / 2 - 6, cy - nh / 2 - 4, nw + 12, nh + 8, () => { snd('tap', .4); UI.sl = s; open('shine'); });
  });
  EL.forEach((e, i) => { const cx = X(381 + i * 130.5), cy = Y(1233), n = setN(i); ic('gem' + i, cx, cy - 6, 76 * k); tb(n + '개', cx, cy + 24 * k, 29, n >= 2 ? YE : '#fff', 'center'); if (n >= 2) tb('+' + Math.round(setM(n) * 100 - 100) + '%', cx, cy + 56 * k, 29, '#8dff9e', 'center', 126 * k); });
  /* 궤짝: 가방 */
  { const bx = X(290), by = Y(1318), bw = 445 * k, bh = 180 * k, up = S.bag.some(g => { const o = S.eq[g.s]; return !o || g.p > o.p; }); if (PR === 'bag') { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(bx, by, bw, bh); } tb('가방 ' + S.bag.length, W / 2, by + bh * .72, 40, up ? YE : '#fff'); if (up) dot(bx + bw - 12, by + 20, 'g'); hit('bag', bx, by - 10, bw, bh + 10, () => { snd('open', .4); open('bag'); }); }
  const w = Math.min(208, X(290) - 22), by = N - 150; bt('mrg', mrgN() ? 'red' : 'gray', 12, by, w, 130, '', mergeAll, { pulse: mrgN() > 0 }); tb('모두 합성', 12 + w / 2, by + 44, 34, '#fff', 'center', w - 30); tb(mrgN() ? '합칠 것 ' + mrgN() : '합칠 것 없음', 12 + w / 2, by + 86, 29, mrgN() ? YE : '#e6ecff', 'center', w - 30); if (mrgN()) dot(w, by + 10);
  const on = amgOn(), ax = W - 12 - w; at(ax + w / 2, by + 65, PR === 'amg' ? .94 : 1, () => { sl('iron', -w / 2, -65, w, 130); tk('저절로 합성', 0, -20, 30, INK, 'center', w - 34); tk(on ? '켬' : '끔', 0, 24, 38, on ? GNK : DIK); }); hit('amg', ax, by, w, 130, amgTog);
}
/* 가방 속: 궤짝 바닥에 놓인 물건. 눌러서 바로 낀다 */
function bagSheet() { if (UI.s !== 'bag') return; const cw = 158, rows = Math.max(2, Math.ceil(S.bag.length / 4)); sheet('가방', 330 + rows * 172, (X, Y, w) => { for (let i = S.bag.length; i < rows * 4; i++) { const bx = X + 47 + i % 4 * cw, by = Y - 4 + (i / 4 | 0) * 172; x.fillStyle = '#8f98b4'; x.fillRect(bx, by, 144, 150); x.fillStyle = '#7b84a2'; x.fillRect(bx, by, 144, 10); x.fillRect(bx, by, 10, 150); x.lineWidth = 6; x.strokeStyle = NAVY; x.strokeRect(bx, by, 144, 150); } S.bag.slice(0, rows * 4).forEach((g, i) => { const bx = X + 44 + i % 4 * cw, by = Y - 8 + (i / 4 | 0) * 172, o = S.eq[g.s]; at(bx + 75, by + 80, PR === 'b' + i ? .93 : 1, () => { dkAdd(-75, -80, 150, 160); niche(g, -72, -76, 144, 150); x.lineWidth = 6; x.strokeStyle = NAVY; x.strokeRect(-72, -76, 144, 150); tb('+' + fmt(g.p) + '%', 0, 54, 31, '#fff', 'center', 136); if (!o || g.p > o.p) tb('▲', 50, -50, 36, '#8dff9e'); }); hit('b' + i, bx, by, 150, 160, () => wear(i)); }); tl(S.bag.length ? '누르면 바로 끼워요' : '싸우면 장비가 나와요', W / 2, Y + rows * 172 + 10, 30, SKY, 'center'); }, [['약한 것 녹이기', S.bag.length ? 'blue' : 'gray', sellAll], ['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]); }

/* ── 동료: 연무장. 단 위에 선 셋, 단의 이름판에 힘 ── */
function scAlly(T) {
  const { X, Y, k, N } = room('ally', 0, 0, 850); gtab(T, 'ally'); curAt('p_cert', S.cert, W - 196, T + 122);
  [0, 1, 2].forEach(i => { const cx = X([238, 513, 787][i]), on = i < allies(), lv = S.al[i], st = lv / 10 | 0, q = UI.up['a' + i] || 0, fy = Y(960), fh = Math.min(400, fy - T - 380), pw = 210 * k, py = Y(1058), ok = on && S.cert >= alc(i);
    at(cx, fy, (1 + q * .06) * pp(i * .07), () => lobA(i, 0, 0, fh, !on)); tk(ANAME[i], cx, py + 27 * k, 34, INK, 'center', pw - 8); tk(lv + '단계', cx, py + 66 * k, 40, RDK); for (let s = 0; s < 5; s++) star(cx - 64 + s * 32, py + 99 * k, 12, s < st % 5 || st >= 5 && st % 5 === 0 || s < st ? YE : '#c3c8d8'); tk(ALN[i], cx, py + 133 * k, 29, '#333c70', 'center', pw - 8); tk('+' + (lv + 1) * 6 + '%', cx, py + 167 * k, 32, GNK, 'center', pw - 8);
    const bw = Math.min(250, 276 * k), by = Y(1300); bt('al' + i, ok ? 'yel' : 'gray', cx - bw / 2, by, bw, 104, '', () => alUp(i), { pulse: 0 }); if (on) { tb('키우기', cx, by + 32, 36); price('p_cert', alc(i), cx, by + 73, 32, ok, 0); } else { ic('lock', cx, by + 48, 56); } hit('al' + i, cx - bw / 2, fy - fh, bw, by + 104 - fy + fh, () => alUp(i)); });
}

/* ── 유물: 성물함. 벽감 열둘, 얻은 것은 또렷하게 ── */
function scRelic(T) {
  const { X, Y, k } = room('relic', 392, T + 338, 790); gtab(T, 'relic'); curAt('r2', S.shard, W - 196, T + 122);
  RLC.forEach(([n, d, v], i) => { const cx = X([258, 512, 766][i % 3]), py = Y([545, 792, 1037, 1273][i / 3 | 0]), pw = 204 * k, ph = 73 * k, lv = S.rl[i], ok = S.shard >= rlc(i) && lv < RMX, q = UI.up['r' + i] || 0;
    at(cx, py - 58 * k, (PR === 'rl' + i ? .93 : 1 + q * .1) * pp(i * .02), () => { x.globalAlpha = lv ? 1 : .42; ic('r' + i, 0, 0, 104 * k); x.globalAlpha = 1; if (lv) tb(lv, -80 * k, -34 * k, 32, YE); if (lv < RMX) price('r2', rlc(i), 58 * k, 40 * k, 29, ok, 0); else tb('끝', 66 * k, 40 * k, 30, YE); }); if (ok) dot(cx + 88 * k, py - 118 * k, 'rl');
    tk(n, cx, py + ph * .29, 29, INK, 'center', pw - 8); tk(d + ' +' + (lv || 1) * v + '%', cx, py + ph * .74, 29, lv ? GNK : DIK, 'center', pw - 8); hit('rl' + i, cx - pw / 2 - 8, py - 140 * k, pw + 16, 140 * k + ph + 8, () => rlUp(i)); });
}

/* ── 내 편: 둥지. 데려가는 셋이 바위 위에 크게, 나머지는 풀 턱에 몸 그대로 앉는다 ── */
const SLM = {}, silM = id => SLM[id] || (SLM[id] = mk(MB[id][0], MB[id][1], g => { g.drawImage(IM['m_' + id], 0, 0, MB[id][0], MB[id][1], 0, 0, MB[id][0], MB[id][1]); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3f6b4a'; g.fillRect(0, 0, 9999, 9999); }));
const bodyH = (id, m) => Math.min(m, { slime: .7, bat: .66, gobl: .8, bow: .86, wolf: .74, scorp: .72, shroom: .76, storm: .74 }[id] * m || m);
/* 친구들의 언덕: 긴 화면에서는 풀 턱 셋이 있는 가운데 토막만 세로로 늘여(1.45배까지) 몬스터가 설 자리를 키운다 */
function hillRm() {
  const n = RMS.dex, N = H - 196, k = Math.max(.62, Math.min((W - 12) / 960, (N + 14) / 1536)), q = Math.max(k * .9, Math.min(k * 1.45, (N + 14 - 871 * k) / 665)), dy = N + 14 - 871 * k - 665 * q, ox = (W - 1024 * k) / 2, im = rmImg(n), y1 = dy + 700 * k, y2 = y1 + 665 * q; if (window.__REC) __REC.push(['room', 'dex', n]);
  x.fillStyle = RMC[n]; x.fillRect(0, 0, W, H); if (im) { if (dy > 0) x.drawImage(rmTop(n, im), 0, 0, 1, 1, 0, 0, W, dy + 1); const P = (sy, sh, y, h) => { x.drawImage(im, 0, sy, 1024, sh, ox, y, 1024 * k, h + 1); if (ox > 0) { const c = ox / k + 1; for (const [a, t] of [[0, ox + 1], [1024 - c, W]]) { x.save(); x.translate(t, 0); x.scale(-1, 1); x.drawImage(im, a, sy, c, sh, 0, y, c * k, h + 1); x.restore(); } } }; P(0, 700, dy, 700 * k); P(700, 665, y1, 665 * q); P(1365, 171, y2, 171 * k); x.fillStyle = '#b0ee5e'; if (y2 + 171 * k < H) x.drawImage(im, 0, 1530, 1024, 4, ox, y2 + 171 * k, 1024 * k, H - y2 - 171 * k); }
  return { X: v => ox + v * k, Y: v => v < 700 ? dy + v * k : v < 1365 ? y1 + (v - 700) * q : y2 + (v - 1365) * k, k, q, N };
}
function scDex(T) {
  tmMig(); S.dxN = 0; const { X, Y, k, q, N } = hillRm(); head('내 편', T); setBtn(T);
  [[231, 490], [513, 447], [796, 490]].forEach(([gx, gy], i) => { const cx = X(gx), fy = Y(gy), id = S.tm[i], top = fy - T - 170; shadow(cx, fy, 84 * k, .22); if (id) { const t = (UI.t + i * .9) % 3.2; ghost(id, cx, fy - Math.abs(Math.sin(UI.t * 2.2 + i)) * 5, bodyH(id, Math.min(250 * k + 10, top)), t < .8 ? t / .8 : -1, UI.t + i, 1, 1, frAu(id)); tb(MNAME[id], cx, fy + 48 * k, 36, '#fff', 'center', 230 * k); mStars(cx, fy + 84 * k, 11, rank(id)); { const t0 = Math.max(T + 216, fy - 190); hit('tm' + i, cx - 134 * k, t0, 268 * k, fy + 98 * k - t0, () => { UI.md = id; snd('tap', .4); open('mate'); }); } } else tb('비었어요', cx, fy + 66 * k, 32, '#fff'); });
  /* 63판: 다섯 칸 네 줄이라 몬스터가 작았다. 세 칸 세 줄로 줄이고 두 장으로 나눈다(챗GPT: 몬스터와 이름이 너무 작다) */
  const pg = UI.dx = UI.dx || 0, RY = [852, 1058, 1262], hm = 206 * q - 62 * q - 30, cell = i => [X([222, 512, 802][i % 3]), Y(RY[i / 3 | 0])], hy = Y(668);
  tb('친구 ' + ownL().length + ' / ' + MN.length, W / 2, hy, 42, '#fff', 'center', 420); rb('dxn', arrow(pg ? -1 : 1), pg ? 62 : W - 62, hy, 44, () => { snd('swing', .4, 1.1); UI.dx = pg ? 0 : 1; UI.t = 0; });
  MN.slice(pg * 9, pg * 9 + 9).forEach((id, i) => { const [cx, fy] = cell(i), on = owned(id), tm = S.tm.includes(id), h = bodyH(id, Math.min(190 * k, hm)), ok = on || whereM(id)[0] > 0; at(cx, fy, PR === 'm' + id ? .94 : pp(i * .02), () => {
    if (tm) { x.fillStyle = 'rgba(232,56,79,.85)'; x.beginPath(); x.ellipse(0, 2, 96 * k, 21 * k, 0, 0, 7); x.fill(); } else shadow(0, 2, 70 * k, .22);
    if (on) ghost(id, 0, 0, h, -1, UI.t + i * .7, 1, 1, isAu(id)); else { const [fw, fh, ax, ay, bh] = MB[id], z = h / bh; x.save(); x.scale(-1, 1); x.drawImage(silM(id), 0, 0, fw, fh, -ax * z, -ay * z, fw * z, fh * z); x.restore(); }
    const nm = on || ok ? MNAME[id] : '더 가면 만나요', z = 38, ny = 62 * q, c = isAu(id) && on ? YE : on ? '#fff' : '#dfe6ee'; if (on) { x.font = z + 'px B,G'; const w = Math.min(190 * k, x.measureText(nm).width), x0 = -(w + 62) / 2; star(x0 + 13, ny - 2, 14, YE); tb(rank(id), x0 + 32, ny, z, YE, 'left'); tb(nm, x0 + 62, ny, z, c, 'left', 190 * k); } else tb(nm, 0, ny, 33, c, 'center', 250 * k); });
    hit('m' + id, cx - 140 * k, fy - hm, 280 * k, 204 * q, () => { UI.md = id; snd('tap', .4); open('mate'); }); });
  if (pg) brUi(X(802) - 140 * k, Y(1262) - hm, 280 * k, 204 * q, Y(1262), 62 * q);
  const by = N - 106, w = 330; at(20 + w / 2, by + 46, PR === 'tma' ? .95 : 1, () => { sl('iron', -w / 2, -46, w, 92); tk('알아서 고르기', -30, 1, 34, INK, 'center', w - 110); tk(S.tmA ? '켬' : '끔', w / 2 - 46, 1, 36, S.tmA ? GNK : DIK); }); hit('tma', 20, by, w, 92, () => { S.tmA ^= 1; if (S.tmA) { tmAuto(); tmSet(); } snd('tap', .4); save(); });
  tk(S.best > 50 ? '금빛 ' + auN() + ' / ' + MN.length + '   악몽 ' + nmCnt() + ' / ' + MN.length : '금빛 친구 ' + auN() + ' / ' + MN.length, 608, by + 26, 34, INK, 'center', 470); tk('쉬는 친구 ' + Math.max(0, ownL().length - S.tm.length) + '마리, 방치 금화 +' + restP() + '%', 608, by + 68, 30, '#123f1f', 'center', 470);
}
/* 친구 빌리기: 풀 턱 끝에 앉은 다른 기사의 친구 둘 */
function brUi(X, Y, w, h, fy, ty) { const on = brOn(), ok = brOk(), s = Math.min(w * .4, (fy - Y) * .9); at(X + w / 2, fy, PR === 'brw' ? .95 : 1, () => { if (on) ghost(S.br.id, 0, 0, bodyH(S.br.id, s), -1, UI.t, 1, 1, S.br.g); else { ghost('storm', -s * .75, 0, s * .8, -1, UI.t, ok ? 1 : .55, 1, false); ghost('wolf', s * .1, 0, s * .8, -1, UI.t + 1, ok ? 1 : .55, 1, false); ghost('gobl', s * .85, 0, s * .8, -1, UI.t + 2, ok ? 1 : .55, 1, false); } tb(on ? S.br.n + '의 친구 ' + Math.ceil((S.br.t - Date.now()) / 6e4) + '분' : S.best < 4 ? '1-3 을 깨면 친구 빌리기' : ok ? '친구 빌리기 30분' : '친구 빌리기는 내일 또', 0, ty, 33, ok || on ? YE : '#dfe6ee', 'center', w - 10); }); if (ok) dot(X + w - 12, fy - s * .8); hit('brw', X, Y, w, h, () => { snd('tap', .4); if (S.best < 4) return toast('1-3 을 깨면 열려요'); if (on) return toast(S.br.n + '의 친구와 싸우는 중이에요'); if (!ok) return toast('오늘은 이미 함께했어요. 내일 또 만나요'); UI.bi = 0; BRL = null; brLoad(); open('brw'); }); }

/* ── 기술: 예배당의 유리창. 원소마다 창 하나, 끼운 기술은 제단의 여섯 홈에 ── */
const GLS = ['#bfeaff', '#ffeb9c', '#ffc2a6'];
/* 기술 그림을 둥근 틀 없이: 밝은 유리에서 묻히지 않게 먹선 한 겹을 두른다 */
const SKA = {}, skArt = (id, X, Y, s, dim) => { const c = SKA[id] || (SKA[id] = mk(220, 220, g => { const D = q => { if (id > 17) { const b = skFrom(id), [fw, fh, ax, ay, bh, N4] = MB[b], z = 170 / bh, F = { 18: 7, 19: 6, 20: 8, 21: 9, 22: 8 }[id]; q.save(); q.translate(110, 110); q.scale(-1, 1); q.drawImage(IM['m_' + b], F % N4 * fw, (F / N4 | 0) * fh, fw, fh, -ax * z, 86 - ay * z, fw * z, fh * z); q.restore(); } else q.drawImage(IM.skic, id % 6 * 176, (id / 6 | 0) * 176, 176, 176, 14, 14, 192, 192); }, m = mk(220, 220, q => { D(q); q.globalCompositeOperation = 'source-in'; q.fillStyle = NAVY; q.fillRect(0, 0, 220, 220); }); for (let i = 0; i < 16; i++) g.drawImage(m, Math.cos(i * .3927) * 6, Math.sin(i * .3927) * 6); D(g); })); x.globalAlpha = dim ? .38 : 1; x.drawImage(c, X - s / 2, Y - s / 2, s, s); x.globalAlpha = 1; };
function scSkill(T) {
  const { X, Y, k, N } = room('skill', 373, T + 344); if (UI.el === undefined) UI.el = SKD[(S.sks.find(v => v >= 0)) || 0][1]; const el = UI.el; head('기술', T); setBtn(T); curAt('r9', S.sp, W - 300, T + 106);
  signs('el', [0, 1, 2].map(e => [e, ['얼음', '번개', '불'][e], SKR[e].some(id => skOn(id) && S.sp >= skC(id))]), el, T + 240, e => { UI.el = e; }, { w: 236, z: 38 });
  /* 창에 원소 색을 입힌다 */
  x.globalCompositeOperation = 'multiply'; x.fillStyle = GLS[el]; [[373, 162], [551, 169], [737, 172], [926, 175]].forEach(([y, h], r) => [238, 524].forEach((gx, c) => { const a = X(gx) + 4, b = a + 264 * k - 5, t = Y(y), u = t + h * k - 1, q = r ? 0 : 34 * k; x.beginPath(); x.moveTo(a, u); x.lineTo(a, t + (c ? 0 : q)); x.lineTo(a + (c ? 0 : q), t); x.lineTo(b - (c ? q : 0), t); x.lineTo(b, t + (c ? q : 0)); x.lineTo(b, u); x.fill(); })); x.globalCompositeOperation = 'source-over';
  SKR[el].forEach((id, i) => { const w = 264 * k, r_ = i >> 1, h = [162, 169, 172, 175][r_] * k, cx = X([370, 656][i % 2]), cy = Y([373, 551, 737, 926][r_]) + h / 2, on = skOn(id), eq = S.sks.includes(id), can = on && S.sp >= skC(id), r = 48 * k + 4;
    at(cx, cy, (PR === 'sk' + id ? .94 : 1) * pp(i * .02), () => { skArt(id, -46 * k, -18 * k, 132 * k, !on); if (!on) x.drawImage(icon(skFrom(id)), -46 * k - 4, -18 * k, r, r); tk(on ? skL(id) + '단계' : (S.skp[id] || 0) + ' / ' + SKN[id], 72 * k, -42 * k, 34, INK, 'center', 112 * k); if (eq) fgT('끼움', 26 * k, 2 * k, 29); tk(SKD[id][0], 0, 60 * k, 33, on ? INK : DIK, 'center', w - 16); }); if (can) dot(cx + w / 2 - 14, cy - h / 2 + 16, 't'); hit('sk' + id, cx - w / 2, cy - h / 2, w, h, () => { snd('tap', .3); UI.sk = id; open(on ? 'skd' : 'skl'); }); });
  for (let i = 0; i < 6; i++) { const cx = X([231, 343, 455, 568, 680, 792][i]), cy = Y(1278), id = S.sks[i], lk = i >= slN(); at(cx, cy, (PR === 'ss' + i ? .9 : 1) * pp(i * .03), () => { if (id >= 0 && !lk) skIc(id, 0, 0, 50 * k); else if (lk) { ic('lock', 0, -8, 44); tb(SN_(SLU[i]), 0, 30, 29, '#fff'); } else tb('+', 0, 0, 56, '#fff'); }); hit('ss' + i, cx - 56 * k, cy - 62 * k, 112 * k, 124 * k, () => { snd('tap', .3); if (lk) return toast(SN_(SLU[i]) + ' 을 깨면 열려요'); if (id >= 0) { UI.sk = id; open('skd'); } }); }
  const ty = (Y(1372) + N) / 2; tk('색이 다른 기술을 이어 쓰면 터져요', W / 2, ty - 22, 33, INK, 'center', W - 60); tk('빛날 때 직접 누르면 거인이 돼요', W / 2, ty + 22, 33, RDK, 'center', W - 60);
}

/* ── 상점: 방 열한 곳. 위의 간판은 가게 여섯, 아래 간판은 그 가게의 안쪽 방 ── */
function scShop(T) {
  if (UI.sh === undefined) UI.sh = S.gf !== TD() ? 0 : 1; const tab = UI.sh; capeScan(); if (tab === 1) { ldImg(); thImg(); snLoad(1); } const Y0 = T + 330; if (tab === 1 && UI.pg === 4) return scKing(T);
  if (tab === 0) scPull(Y0); else if (tab === 4) scToday(Y0); else if (tab === 5) scPass(Y0); else if (tab === 2) scDia(Y0); else if (tab === 1) { scShelf(Y0, UI.pg === 6 ? 'g' : UI.pg === 7 ? 'm' : 0); } else if (!UI.lk) scSkin(Y0); else { SNV = -1; try { scLook(Y0); } finally { SNV = null; } }
  head('상점', T); signs('sh', SHT.map(([k, n]) => [k, n, k === 4 && !dsD().b[0] || k === 3 && S.cpN > 0 || !k && S.gf !== TD() || k === 5 && gpDot() || k === 1 && rdDot()]), tab, T + 240, k => { UI.sh = k; });
}
const SUB_ = (pre, L, on, f, o = {}) => signs(pre, L, on, H - 196 - 92, f, { h: 80, low: 1, z: 31, ...o });
/* 오늘의 상품: 시장 가판대. 선반 위에 물건, 매달린 값표 */
function scToday(Y0) {
  const { X, Y, k, N } = room('shop.today', 410, Y0, 780), q = dsD(), t = dsLeft(), left = DSM - q.r;
  q.it.forEach(([d, n, c, off, cu], i) => { const cx = X([247, 512, 777][i % 3]), r = i / 3 | 0, sy = Y(r ? 1092 : 722), py = Y(r ? 1149 : 776), pw = 209 * k, ph = 102 * k, got = q.b[i], D = DSL[d] || [1, '다이아'], free = cu === 2, f = () => dsBuy(i), z = 158 * k;
    at(cx, sy, (PR === 'ds' + i ? .94 : 1) * pp(i * .04), () => { x.globalAlpha = got ? .4 : 1; shadow(0, -2, z * .4, .25); cIc(D[0], 0, -z * .5 - (free && !got ? Math.abs(Math.sin(UI.t * 4)) * 10 : 0), z); x.globalAlpha = 1; if (!got) tb(fmt(n) + (d === 'box' ? '개' : d[0] === 'b' ? '권' : ''), z * .28, -z * .1, 38, YE, 'center', 190); if (off && !got) fgT(off + '% 싸요', -98 * k, -z - 14); if (got) ic('p_ok', 0, -z * .5, z * .7); });
    tk(D[1], cx, py + ph * .38, 31, INK, 'center', pw - 16); if (got) tk(free ? '받았어요' : '샀어요', cx, py + ph * .72, 31, DIK); else if (free) { sl('red', cx - pw * .42, py + ph * .56, pw * .84, ph * .5); tb('공짜 받기', cx, py + ph * .8, 31, '#fff', 'center', pw * .7); } else price(cu ? 'gold' : 'dia', c, cx, py + ph * .78, 33, cu ? S.gold >= c : S.dia >= c);
    hit('ds' + i, cx - pw / 2 - 8, sy - z, pw + 16, py + ph - sy + z, f); });
  const by = Math.min(N - 124, Y(1330)); tk((t / 3600 | 0) + '시간 ' + (t % 3600 / 60 | 0) + '분 뒤에', 36, by + 36, 34, INK, 'left', 330); tk('새 물건이 와요', 36, by + 80, 34, INK, 'left', 330);
  bt('dsr', left ? 'blue' : 'gray', 372, by, 320, 112, '', dsRef); tb('물건 바꾸기', 532, by + 34, 34, '#fff', 'center', 280); if (left) { price('dia', dsRC(), 468, by + 78, 32, S.dia >= DSR, 0); tb(left + '번 남음', 604, by + 78, 29, '#fff', 'center', 130); } else tb('내일 또', 532, by + 78, 32);
}
/* 뽑기: 보물 궤짝의 방 */
function scPull(Y0) {
  const N = H - 196, free = S.gf !== TD(), lv = gLv(), nx = GLV[lv + 1], by = N - 150, gy = by - 142; if (window.__REC) __REC.push(['room', 'shop.pull', 'altar']); x.fillStyle = '#b5efe6'; x.fillRect(0, 0, W, H); chestRm(0, 0, W, gy + 10);
  tb('장비 뽑기 ' + (lv + 1) + '단계', W / 2, Y0 + 36, 50); tb(nx ? nx - S.gn + '번 더 뽑으면 확률이 올라요' : '가장 높은 단계예요', W / 2, Y0 + 84, 33, YE, 'center', W - 60);
  sl('rowL', 14, gy, W - 28, 128); [['전설 확정', S.gp, GP3, '#ffc93a', '#ff9a1a'], ['신화 확정', S.gq, GP4, '#ff7a90', '#e0304f']].forEach(([n, v, m, a, b], i) => { const y = gy + 38 + i * 52; tk(n, 36, y, 34, INK, 'left'); pgauge(196, y - 18, 400, 36, v, m, a, b); tb(v + ' / ' + m, 396, y, 30); }); bt('odds', 'gray_', W - 238, gy + 16, 210, 96, '확률 보기', () => { snd('tap', .3); UI.odds = 2; }, { z: 32 });
  bt('g1', free ? 'blue' : 'blue', 20, by, 390, 138, free ? '공짜로 한 번' : '', () => doPull(1, free), { z: 44, pulse: free }); bt('g10', 'red', 426, by, 418, 138, '', () => doPull(10), { z: 44, pulse: S.dia >= GC * 10 }); const pr = (X, n) => { tb(n + '번', X - 74, by + 66, 46); dia(X + 14, by + 64, 24); tb(GC * n, X + 48, by + 66, 42, S.dia >= GC * n ? '#fff' : '#ffb0a0', 'left'); }; if (!free) pr(216, 1); pr(636, 10);
}
/* 패스: 성벽에 내건 깃발 여섯 */
/* 깃발 벽: 긴 화면에서 위가 비지 않게 벽을 세로로 조금(1.3배까지) 늘여 깃발을 키운다 */
function flagRm(key, need) {
  const n = RMS[key], N = H - 196, k = Math.max(.66, (W - 14) / 950), end = N - 122, q = Math.max(.8 * k, Math.min(k * 1.3, (end - need) / 952)), dy = need - 424 * q + Math.max(0, (end - need - 952 * q) * .4), ox = (W - 1024 * k) / 2, im = rmImg(n); if (window.__REC) __REC.push(['room', key, n]);
  x.fillStyle = RMC[n]; x.fillRect(0, 0, W, H); if (im) { x.drawImage(im, ox, dy, 1024 * k, 1536 * q); const yb = dy + 1536 * q; if (yb < H) x.drawImage(im, 0, 1376, 1024, 158, ox, yb - 1, 1024 * k, 158 * q); }
  return { X: v => ox + v * k, Y: v => dy + v * q, k, q, N };
}
function cloth(k, i, draw, id, f) { const cx = k.X(i % 2 ? 753 : 271), y = k.Y([442, 764, 1090][i >> 1]), w = 422 * k.k, h = 278 * k.q; at(cx, y, (PR === id ? .97 : 1) * pp(i * .04), () => { x.transform(1, 0, Math.sin(UI.t * 1.4 + i) * .006, 1, 0, 0); draw(w, h); }); hit(id, cx - w / 2, y, w, h, f); }
/* 65판: 패스는 한 벽에 여섯만. 왼쪽은 날마다 받는 기사증 셋, 오른쪽은 클 때마다 받는 패스 셋(판, 탑, 친구). 기사증은 다이아 말고 무엇이 편해지는지를 적는다 */
const PSV = { 5: ['100', '30일 동안 매일'], 6: ['150', '28일 동안 매일'], 11: ['60', '끝없이 매일'] };
const psBt = (w, h, c, t) => { sl(c, -w * .43, h * .61, w * .86, h * .25); tb(t, 0, h * .73, 46 * Math.min(1, h / 215), '#fff', 'center', w * .74); };
function scPass(Y0) {
  const R = flagRm('shop.pass', Y0 + 78), T_ = R.Y(424) - 32, V = GPV(), n = V.reduce((s, q) => s + Math.max(0, gpCan(q)), 0); tb('날마다 받아요', R.X(271), T_, 33, '#fff', 'center', 380 * R.k); tb('클 때마다 받아요', R.X(753), T_, 33, '#fff', 'center', 380 * R.k);
  [5, 6, 11].forEach((id, r) => { const p = PKG[id], no = payP(1, id).can(), v = PSV[id]; cloth(R, r * 2, (w, h) => { const e_ = Math.min(1, h / 235), z = 178 * R.k * e_, rx = w * .2, nz = 58 * e_; pkArt(id, -w * .3, h * .33, z); tk(p[1], rx, h * .13, 38 * e_, INK, 'center', w * .54); { x.font = zs(nz) + 'px B,G'; const tw = x.measureText(v[0]).width, x0 = rx - (tw + 60 * e_) / 2; dia(x0 + 24, h * .325, 26 * e_); tk(v[0], x0 + 56 * e_, h * .33, nz, RDK, 'left'); } tk(v[1], rx, h * .515, 29, INK, 'center', w * .54); psBt(w, h, no ? 'gray' : 'yel', no ? /일 남음/.test(no) ? no.split('. ')[1] : '쓰는 중' : id === 11 ? won(laurW()) : p[3]); }, 's' + r, () => { snd('tap', .3); UI.pk = id; open('pk'); }); });
  V.forEach((q, r) => { const i = GPS.indexOf(q), L = q[4](), st = gpSt(q), can = gpCan(q); cloth(R, r * 2 + 1, (w, h) => { const e_ = Math.min(1, h / 235), z = 150 * R.k * e_, rx = w * .16, gw = w * .5; if (!gpArt(r, -w * .3, h * .33, 178 * R.k * e_)) evIc(q[2], -w * .31, h * .34, z * .92); tk(q[1], rx, h * .13, 38 * e_, INK, 'center', w * .56); pgauge(rx - gw / 2, h * .34 - 23 * e_, gw, 46 * e_, st, L.length, '#ffc93a', '#ff9a1a'); tb(st + ' / ' + L.length, rx, h * .34, 38 * e_, '#fff', 'center'); tk(can > 0 ? '받을 것이 있어요' : L[st] ? '다음은 ' + fmt(L[st]) + q[6] : '끝까지 했어요', rx, h * .525, 29, INK, 'center', w * .56); psBt(w, h, can > 0 ? 'blue' : gpOwn(q[0]) ? 'gray' : 'yel', can > 0 ? can + '칸 받기' : gpOwn(q[0]) ? '보기' : q[3]); }, 'gp' + i, can > 0 ? () => { UI.gp = i; gpTake(q); } : () => { snd('tap', .3); UI.gp = i; UI.gpl = undefined; open('gpass'); }); });
  const by = R.N - 96; tb('성장 패스는 안 사도 공짜 줄을 받아요', 24, by + 42, 31, '#fff', 'left', 500); bt('fda', n ? 'red' : 'gray', 552, by - 2, 296, 90, '모두 받기', gpAll, { z: 38, pulse: n > 0 });
}
/* 추천과 꾸러미: 성문 앞 단 세 개. 맨 위 하나는 성문만 하게 크게 */
const SH3 = { 30: '장비 강화', 28: '고르는 전설', 21: '신화 고르기', 22: '신화 둘', 25: '빼앗기' }, SHN = { 0: [['gx4', '영웅 칼, 꼭 나와요'], [1, '다이아 300개'], ['moon', '칼빛 하나 고르기']], 26: [['gx4', '영웅 장비 둘 고르기'], ['p_box', '장비 상자 다섯']], 27: [['gx5', '전설 칼, 꼭 나와요'], ['p_box', '장비 상자 열']], 28: [['gx5', '전설 장비 하나 고르기'], ['p_box', '장비 상자 스물'], [0, '빛가루 100개']], 29: [['gx4', '반지나 목걸이 고르기'], [0, '빛가루 60개'], ['p_box', '장비 상자 다섯']], 21: [['gx6', '신화 장비 하나 고르기'], [1, '다이아 1,500개']], 34: [['gx7a', '태초 장비 하나 고르기'], [1, '다이아 4,000개'], ['p_box', '장비 상자 서른']], 22: [['gx6', '신화 장비 둘 고르기'], [1, '다이아 2,500개'], ['r9', '기술 책 60권']],
  25: [['mates', '고른 친구 별 하나'], ['r9', '기술 책 30권'], [1, '다이아 400개']], 31: [['r9', '기술 책 60권'], ['p_cert', '훈련서 10장']], 32: [['r2', '유물 조각 200개'], ['p_key', '던전 열쇠 다섯']], 30: [[0, '빛가루 200개'], ['p_sack', '금화 열두 시간치'], [1, '다이아 200개']], 33: [['p_box', '장비 상자 다섯'], ['r9', '기술 책 다섯'], ['gx5', '일곱 번째 전설 장비']],
  4: [['p_ok', '광고 없이 받기'], ['p_ok', '한 번 사면 끝까지']], 5: [[1, '날마다 다이아 100개'], ['p_ok', '빠르게 보기'], ['p_sack', '쉬는 금화 열두 시간']], 6: [[1, '날마다 다이아 150개'], ['p_box', '7일마다 상자 열 개'], ['cape', '끝까지 가면 망토']], 11: [[1, '날마다 다이아 60개'], ['p_noad', '광고 없애기도 함께'], ['p_ok', '처음부터 빠르게']], 23: [['lw0', '기사와 군단이 바뀌어요'], ['gx6', '신화 장비 셋']], 24: [['lw1', '두 지배자를 모두'], ['gx6', '신화 장비 셋']] };
/* 왕실 보물 진열실: 벽감 셋과 값판 셋. 화면 높이에 맞춰 세로로 늘인다. [벽감 위, 턱 위, 값판 위, 값판 아래] */
const ROY = [[226, 736, 784, 856], [920, 1090, 1126, 1183], [1240, 1386, 1427, 1490]];
const X0_ = (ox, k) => ox + 150 * k;
function royalRm(key, Y0) {   /* 턱은 같은 배수로, 벽감 셋은 남는 높이를 46 / 28 / 26 으로 나눠 갖는다(그림대로 두면 아래 두 칸이 납작해 글과 그림이 작아진다) */
  const n = RMS[key], N = H - 196, k = W / 896, ox = W / 2 - 509.5 * k, im = rmImg(n), h = N - 104 - Y0, u = Math.min(1, h / 1250), v = h - 398 * u, Z = [[200, 226, 26 * u], [226, 736, v * .46], [736, 906, 152 * u], [906, 1090, v * .28], [1090, 1226, 116 * u], [1226, 1386, v * .26], [1386, 1506, 104 * u]]; if (window.__REC) __REC.push(['room', key, n]);
  let y = Y0 - 26 * u; Z.forEach(z => { z.push(y); y += z[2]; }); const Y = g => { const z = Z.find(z => g <= z[1]) || Z[6]; return z[3] + (g - z[0]) / (z[1] - z[0]) * z[2]; };
  x.fillStyle = RMC[n]; x.fillRect(0, 0, W, H); if (im) { x.drawImage(im, 0, 0, 1024, 200, ox, 0, 1024 * k, Z[0][3] + 1); Z.forEach(z => x.drawImage(im, 0, z[0], 1024, z[1] - z[0], ox, z[3], 1024 * k, z[2] + 1)); x.drawImage(im, 0, 1512, 1024, 18, ox, y, 1024 * k, Math.max(0, H - y)); /* 진열대 발치의 대리석 단 */ const a = X0_(ox, k), w = 720 * k; x.fillStyle = '#b4c1e4'; x.fillRect(a, y, w, H - y); x.fillStyle = '#dfe7fb'; x.fillRect(a, y, w, 26); x.fillStyle = '#8f9fd0'; x.fillRect(a, y + 26, w, 5); for (let i = 1; i < 6; i++) x.fillRect(a + w * i / 6 - 2, y + 31, 4, H - y); }
  return { X: g => ox + g * k, Y, k, q: u, N };
}
/* 반 칸짜리 진열대의 짧은 글 */
const SH2 = { 0: ['영웅 칼'], 26: ['두 부위 고르기', '상자 다섯'], 27: ['꼭 나와요', '상자 열'], 28: ['한 부위 고르기', '상자 스물'], 29: ['반지나 목걸이', '상자 5, 가루 60'], 21: ['한 부위 고르기', '다이아 1,500'], 22: ['두 부위 고르기', '다이아 2,500'], 34: ['한 부위 고르기', '다이아 4,000'], 25: ['친구 별 하나', '책 30, 다이아 400'], 31: ['기술 책 60권', '훈련서 10장'], 32: ['유물 조각 200', '열쇠 다섯'], 30: ['빛가루 200', '다이아 200'], 33: ['상자 5, 책 5', '열쇠 1'], 4: ['광고 없이', '바로 받기'], 5: ['날마다 100개', '30일 동안'], 11: ['날마다 60개', '끝없이'] };
function scShelf(Y0, all) {
  const { X, Y, k, N } = royalRm(all ? 'shop.packs' : 'shop.rec', Y0 + 10), L = (all ? PKJ[all].filter(pkOpen).slice(-6) : recL().concat(payNa() || S.best <= 10 ? [] : 4)).slice(0, 6), n = L.length < 3 && L.push(...(all ? PKJ[all] : [0, 26, 27, 25, 28]).filter(k => !L.includes(k) && /깨면/.test(payP(1, k).can())).slice(0, 3 - L.length)) || L.length, ro = n > 5 ? [2, 2, 2] : n > 4 ? [1, 2, 2] : n === 4 ? [1, 1, 2] : [1, 1, 1], fr = !all && rdDot(); let g = 0;
  ro.forEach((c, r) => { const [a, b, pa, pb] = ROY[r], x0 = X(114), fw = 791 * k / c, nh = Y(b) - Y(a); for (let i = 0; i < c && g < n; i++, g++) { const id = L[g], p = PKG[id], no = payP(1, id).can(), lk = /깨면/.test(no), lord = id === 23 || id === 24, key = 's' + g, xl = x0 + fw * i, ty = Y(b), z = r ? Math.min(nh * 1.1, 290, c > 1 ? fw * .42 : 999) : Math.min(nh * (c > 1 ? .53 : .82), 440, c > 1 ? fw * .8 : 999), ix = xl + fw * (c > 1 ? r ? .24 : .5 : .27), rx = xl + fw * (c > 1 ? r ? .72 : .5 : .735), rw = fw * (c > 1 ? .48 : .47), B = SHN[id], pr = lord ? won(ldPrice(id - 23)) : id === 11 ? won(laurW()) : p[3];
    const f = () => { snd('tap', .3); if (lord) { UI.pg = 4; UI.kg = id - 23; UI.t = 0; return; } if (no) return toast(no); pkGo(id); };
    at(ix, ty, (PR === key ? .97 : 1) * pp(g * .06), () => { shadow(0, 2, z * .36, .28); if (lk) x.globalAlpha = .45; if (lord) ldPic(id === 24 ? 0 : 1, 0, -z * .54, z * .86); else pkArt(id, 0, -z * .485 + (r ? 0 : Math.sin(UI.t * 2) * 5), z); x.globalAlpha = 1; if (lk) ic('lock', 0, -z * .46, 84); });
    const rows = c > 1 ? (r && nh > 118 ? (SH2[id] || [1]).length : 1) : r && nh < 128 ? 1 : r ? Math.min(B.length, nh > 165 ? 3 : 2) : B.length, rh = r ? Math.min(50, nh * (rows > 2 ? .205 : .25)) : 58, zt = r ? c > 1 ? 33 : nh > 190 ? 46 : 38 : 46, h0 = zt * 1.25 + rows * rh, y0 = r ? ty - nh * .5 - h0 / 2 + zt * .6 : c > 1 ? ty - nh * .79 : ty - nh * .43 - h0 / 2; tk(c > 1 ? SH3[id] || p[1] : p[1], rx, y0, zt, RDK, 'center', rw); for (let j = 0; j < rows; j++) { const y = y0 + zt * .95 + rh * (j + .42), [ic_, t] = B[j] || B[0]; if (c > 1) tk(r ? (SH2[id] || [t])[j] : (SH2[id] || [t]).join(', '), rx, y - (r ? 0 : 8), 29, INK, 'center', r ? rw : fw * .86); else { (/^gx/.test(ic_) ? (a, b, z) => ic(gic({ s: (PKG_[id] || [])[3] ? 0 : (PKG_[id] || [])[2] ? PKG_[id][2][0] : 0, e: GXE() }), a, b, z) : (a, b, z) => pkIc(ic_, a, b, z))(rx - rw / 2 + 22, y - 1, r ? rows > 2 ? 38 : 44 : 48); tk(t, rx - rw / 2 + 54, y, r && (nh < 190 || rows > 2) ? 29 : 33, INK, 'left', rw - 56); } }
    const pm = (Y(pa) + Y(pb)) / 2, bh = Math.max(84, Y(pb) - Y(pa) + 12), xa = X(158), pw = 704 * k; if (c < 2) { tk(lk ? '곧 열려요' : no ? '이미 샀어요' : lord ? '왕의 방에서 봐요' : p[5].replace('~', ''), xa + pw * .22, pm, 33, no ? DIK : INK, 'center', pw * .4); bt(key, no ? 'gray' : 'yel', xa + pw * .45, pm - bh / 2, pw * .545, bh, lk ? no.split(' 깨면')[0] + ' 깨면' : no ? '다 받았어요' : pr, f, { z: r ? 42 : 50, pulse: !r && !no && !all }); } else bt(key, no ? 'gray' : 'yel', xa + pw * .5 * i + 6, pm - bh / 2, pw * .5 - 12, bh, lk ? no.split(' 깨면')[0] + ' 깨면' : no ? '다 받았어요' : pr, f, { z: 40 }); { const t0 = Math.max(Y(a) + (r ? 0 : 20), 0); hit(key, xl, t0, fw, pm + bh / 2 - t0, f); } } });
  if (!n) tb(S.best <= 7 ? '1-7 을 깨면 열려요' : '살 것을 모두 갖췄어요!', W / 2, Y(480), 50, '#fff', 'center', W - 80); if (fr) { const y = Y0 - 232; bt('rd0', 'blue', W - 384, y, 362, 88, '', () => rdGo(0), { pulse: 1 }); tb('이번 주 공짜', W - 362, y + 42, 33, '#fff', 'left', 190); dia(W - 138, y + 41, 20); tb('60', W - 110, y + 42, 38, '#fff', 'left'); }
  SUB_('pg', [[5, '추천', rdDot()], [6, '장비'], [7, '성장'], [4, '지배자']], all ? all === 'g' ? 6 : 7 : 5, v => { UI.pg = v; });
}
/* 다이아: 밝은 보물 보관소. 큰 더미일수록 높은 단에 */
function scDia(Y0) {
  const { X, Y, k, N } = room('shop.dia', 0, 0, 800), P = [[512, 650, 705, 391, 1.2], [311, 900, 955, 315, .74], [710, 900, 955, 315, .8], [242, 1152, 1205, 219, .62], [512, 1152, 1205, 219, .68], [781, 1152, 1205, 219, .76]];
  [5, 3, 4, 0, 1, 2].forEach((d, i) => { const [n, b, more] = DMD[d], [gx, ty, fy, w0, m] = P[i], cx = X(gx), fh = 118 * k, w = w0 * k / .884 * .9, z = 176 * k * m, f = () => shopPay(2, d), two = d < DM2;
    at(cx, Y(ty), (PR === 's' + d ? .95 : 1) * pp(i * .05), () => { shadow(0, 8, z * .62, .22); DMP[d].forEach(([a, b_, v]) => dia(a * z * .42, -z * .42 + b_ * z * .42, z * .24 * v));  });
    const Yf = Y(fy); { const z1 = i > 2 ? 33 : 38, a = fmt(n) + '개', b1 = two ? '+' + fmt(n) : '+' + more.replace(' 더', ''); x.font = z1 + 'px B,G'; const wa = x.measureText(a).width, wb = x.measureText(b1).width, q = Math.min(1, (w - 8) / (wa + wb + 12)); x.save(); x.translate(cx - (wa + wb + 12) * q / 2, 0); x.scale(q, 1); tb(a, 0, Yf - 34 * k, z1, '#fff', 'left'); tb(b1, wa + 12, Yf - 34 * k, z1, YE, 'left'); x.restore(); } bt('s' + d, 'yel', cx - w / 2 + 4, Yf + fh * .13, w - 8, fh * .78, b, f, { z: 38 }); { const t0 = Math.max(Y(ty) - z, i ? Y(i > 2 ? 1077 : 827) : 0); hit('s' + d, cx - w / 2, t0, w, Yf + fh - t0, f); } });   // 누르는 자리가 윗줄의 값 단추에 닿으면 다른 상품이 눌린다
}
/* 기사 모습: 전당의 벽감 셋에 선 기사 */
const LSUB = () => SUB_('lk', [[0, '기사 모습'], [1, '망토와 칼빛', S.cpN > 0]], UI.lk || 0, k => { UI.lk = k; });
function scSkin(Y0) {
  snLoad(); const { X, Y, k, N } = room('shop.skin', 330, Y0 + 6, 824), s = snS();
  SNK.slice(0, 3).forEach((q, i) => { const cx = X([239, 512, 785][i]), pw = 254 * k, py = Y(964), own = s.o[i], tr = s.t && s.t.i === i, on = own && s.on === i, no = s.d === TD(); SNV = i; try { x.save(); x.beginPath(); x.rect(cx - 134 * k, 0, 268 * k, Y(905)); x.clip(); bigK(cx + 8 * k, Y(858), 306 * k); x.restore(); } finally { SNV = null; }
    tk(q.n, cx, py + 36 * k, 37, INK, 'center', pw - 10); let y = lines(q.d, cx, py + 80 * k, 32, 35, pw - 12, '#333c70', 2); if (y < py + 150 * k) tk(['질주하면 불길', '언제나 황금 용', '협공하면 별똥별'][i], cx, py + 150 * k, 31, RDK, 'center', pw - 14);   /* 63판: 그림 위의 글을 걷고 짝이 되는 효과를 여기 한 줄로 */ if (i === 1) fgT('가장 화려해요', cx - 124 * k, Y(948), 29);
    const bw = 250 * k, bx = cx - bw / 2, b1 = Y(1160), bh = Math.min(118, (N - 104 - b1) / 2 - 6), f = () => snTry(i), tx = tr ? s.t.l + '판 남음' : own ? on ? '벗기' : '입기' : no ? '내일 또' : ''; bt('sn' + i, tr || !own && no ? 'gray' : 'blue', bx, b1, bw, bh, tx, f, { z: 36 }); if (!tx) { tb('입어 보기', cx, b1 + bh * .3, 34, '#fff', 'center', bw - 24); tb('세 판 공짜', cx, b1 + bh * .7, 30, YE, 'center', bw - 24); } bt('sp' + i, own ? 'gray' : 'yel', bx, b1 + bh + 10, bw, bh, own ? '가짐' : q.p, () => own ? 0 : shopPay(6, i), { z: 38 }); });
  LSUB();
}
/* 망토와 칼빛: 옷방. 거울에 비친 기사, 걸린 망토 여덟, 칼 거치대 다섯 */
function scLook(Y0) {
  if (UI.cv === undefined) { UI.cv = S.cape; UI.pv = S.look; UI.cz = 'c'; } if (S.cpN) { UI.cv = S.cpN; UI.cz = 'c'; S.cpN = 0; save(); } capeLoad(); const { X, Y, k, N } = room('shop.look', 250, Y0 - 62, 806), cz = UI.cz;
  { const fy = Y(752), kh = Math.min(420 * k, fy - Y0 - 40), p = UI.t * .9 % 1, z = kh * .8, lk = UI.pv || (S.job && jobT() ? [0, 1, 3, 2][S.job] : 0); x.save(); x.beginPath(); x.rect(X(306), 0, 412 * k, Y(786)); x.clip(); bigK(W / 2 - 24, fy, kh, UI.cv); x.translate(W / 2 + kh * .3 + p * 40, fy - kh * .45); x.globalAlpha = Math.sin(p * Math.PI); x.rotate(.3); x.scale(-1, 1); x.drawImage(IM.x_moon, lk * 256, 0, 256, 256, -z / 2, -z / 2, z, z); x.restore(); x.globalAlpha = 1; }
  const XC = [8, 9].filter(i => S.cps[i]), PG2 = UI.cq && XC.length; if (XC.length) rb('cpq', arrow(PG2 ? -1 : 1), Math.min(W - 40, X(940)), Y(1048), 38, () => { UI.cq = UI.cq ? 0 : 1; snd('tap', .3); }); CPD.map((c, i) => [c, i]).filter(([, i]) => PG2 ? i > 7 : i < 8).forEach(([c, i]) => { const cx = X([212, 412.5, 612.5, 814][i % 4]), w = 182 * k, y = Y(i > 3 && i < 8 ? 1074 : 884), h = 140 * k, on = cz === 'c' && UI.cv === i, has = S.cps[i], tw = 168 * k; at(cx, y + h / 2, PR === 'cp' + i ? .93 : 1, () => { if (on) { x.strokeStyle = '#e8384f'; x.lineWidth = 9; RR(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 16); x.stroke(); } x.globalAlpha = has ? 1 : .75; x.drawImage(capeTh(i), -tw / 2, -h / 2 - 4, tw, tw * .75); x.globalAlpha = 1; const ty = h / 2 - 20 * k; if (has) tb(S.cape === i ? '입는 중' : c[0], 0, ty, 30, S.cape === i ? YE : '#fff', 'center', w - 16); else if (Array.isArray(c[2])) { ic('lock', -w / 2 + 26, ty - 2, 34); tb(c[2][0], 14, ty, 29, '#fff', 'center', w - 60); } else { dia(-38, ty - 1, 13); tb(fmt(c[2]), -16, ty, 31, '#fff', 'left'); } }); hit('cp' + i, cx - w / 2, y, w, h, () => { UI.cv = i; UI.cz = 'c'; snd('swing', .4, 1 + i * .04); }); });
  LOOK.forEach((n, i) => { const cx = X([219, 366, 512, 658, 804][i]), cy = Y(1292), w = 140 * k, on = cz === 'l' && UI.pv === i, has = S.lks[i], s = 104 * k; at(cx, cy, PR === 'l' + i ? .92 : 1, () => { x.save(); x.translate(4, -10); x.rotate(-.5); x.scale(-1, 1); if (i === 4) { x.scale(-1, 1); ldPic(2, 0, 0, s); } else x.drawImage(IM.x_moon, i * 256, 0, 256, 256, -s * .6, -s * .6, s * 1.2, s * 1.2); x.restore(); if (on) fgT('고름', -w * .44, -56 * k, 28); const ty = 56 * k; if (has) tb(S.look === i ? '쓰는 중' : n, 0, ty, 30, S.look === i ? YE : '#fff', 'center', w - 6); else if (i === 4) tb('이벤트', 0, ty, 30, '#fff', 'center', w - 6); else { dia(-40, ty - 1, 13); tb(fmt(LKP), -20, ty, 30, '#fff', 'left'); } }); hit('l' + i, cx - w / 2, cy - 64 * k, w, 134 * k, () => { UI.pv = i; UI.cz = 'l'; snd('swing', .5, 1 + i * .08); }); });
  /* 거울 턱의 단추 하나 */
  { const i = cz === 'l' ? UI.pv : UI.cv, c = CPD[UI.cv], has = cz === 'l' ? S.lks[i] : S.cps[i], use = cz === 'l' ? S.look === i : S.cape === i, v = cz === 'l' ? LKP : c[2], lock = !has && (cz === 'l' ? i === 4 : Array.isArray(v)), nm = cz === 'l' ? LOOK[i] + ' 칼빛' : c[0] + ' 망토', by = Y(768), bw = 500, bh = Math.min(92, 110 * k); bt('cgo', use || lock ? 'gray' : has ? 'blue' : 'red', W / 2 - bw / 2, by, bw, bh, use ? nm + (cz === 'l' ? '을 쓰고 있어요' : '를 입고 있어요') : lock ? cz === 'l' ? '이벤트 패스 끝에서 받아요' : v[1] : has ? nm + (cz === 'l' ? ' 쓰기' : ' 입기') : '', () => cz === 'l' ? lookGet(i) : capeGet(i), { z: 36, pulse: !use && !lock && has }); if (!use && !lock && !has) { tb(nm + ' 사기', W / 2 - 225, by + bh * .48, 36, '#fff', 'left', 260); dia(W / 2 + 80, by + bh * .46, 19); tb(fmt(v), W / 2 + 106, by + bh * .48, 38, S.dia >= v ? '#fff' : '#ffd0c4', 'left', 130); } }
  { const by = N - 92; signs('lk', [[0, '기사 모습'], [1, '망토와 칼빛']], 1, by, q => { UI.lk = q; }, { h: 80, low: 1, z: 31, w: 258, g: 8, x: 16 }); { const no = payP(1, 102).can(); bt('s9', no ? 'gray' : 'yel', 552, by - 6, 296, 90, '', () => { snd('tap', .3); if (no) return toast(no); UI.pk = 102; open('pk'); }); tb(no ? '다 모았어요' : '모두 5,500원', 700, by + 38, 36, '#fff', 'center', 270); } }
  tb(lookTx(), W / 2, Y0 + 20, 32, '#fff', 'center', 560);
}
