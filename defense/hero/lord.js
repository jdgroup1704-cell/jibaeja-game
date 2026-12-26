'use strict';
/* ── 44판: 군단 지배자와 천상의 군주 (12-26 23:36 대표님 「119,000원, 149,000원 이런 것도 있지 않아? 거기 맞게 게임도 맞춰야」) ──
   챗GPT와 정한 것: 신화 장비는 셋까지(여덟 부위 모두는 9.7배라 균형이 무너짐), 돈 낸 사람만 쓰는 빼앗기는 안 만듦, 돈 내면 적도 세지는 것도 안 만듦. 산 티가 평소에도 나게: 데리고 다니는 친구 셋이 검은 용 비늘(또는 흰 금빛) 몸에 왕관을 쓰고, 기사는 날개를 펴고, 성에 왕좌가 선다.
   한꺼번에 빼앗을 때 거대한 용(또는 그리핀)이 먼저 지나간다. 피해는 한 푼도 안 바뀐다(보이는 것만). 진짜 결제는 꺼져 있다 */
const LDN = ['군단 지배자', '천상의 군주'], LDP = [119000, 149000], LDC = ['#a06bff', '#ffd86a'], LDD = [6000, 8000];
const ldS = () => S.ld || (S.ld = { o: [0, 0], lg: -1, th: -1, sp: 0 });   /* o 가진 것, lg 입힌 군단, th 놓은 왕좌, sp 지역 돌파 특급을 샀나 */
let LGV = null; const lgOn = () => LGV !== null ? LGV : S.ld ? S.ld.lg : -1, lgAu = () => { const n = lgOn(); return n < 0 ? undefined : 3 + n; }, lgA = d => { const v = lgAu(); return v === undefined ? d : v; };
/* 올려 사기: 이미 낸 만큼 뺀다. 신화 셋은 한 번만 */
const ldPaid = k => ldS().o[1] ? 149000 : ldS().o[0] ? 119000 : ldS().sp ? 79000 : 0, ldPrice = k => Math.max(0, LDP[k] - ldPaid()), won = n => n.toLocaleString() + '원';
let LDI = null; const ldImg = () => { if (!LDI) { LDI = new Image(); LDI.src = 'art/lordp.webp' + VER; } return LDI.complete && LDI.naturalWidth ? LDI : null; }, ldPic = (i, X, Y, w) => { const im = ldImg(); if (im) x.drawImage(im, i % 3 * 360, (i / 3 | 0) * 480, 360, 480, X - w / 2, Y - w * 2 / 3, w, w * 4 / 3); };
/* 군단의 몸: 몬스터 그림을 밝기에 따라 검은 용 비늘빛이나 흰 금빛으로 다시 칠한다 */
const LGR = [[[0, 12, 8, 34], [.2, 30, 24, 66], [.4, 58, 44, 118], [.58, 104, 78, 196], [.74, 176, 160, 232], [1, 250, 248, 255]], [[0, 34, 38, 96], [.2, 122, 78, 40], [.38, 214, 140, 40], [.54, 255, 200, 84], [.7, 250, 232, 190], [.84, 236, 242, 255], [1, 255, 255, 255]]]; let LGI = {};
const lgI = (id, k) => LGI[id + k] || (LGI[id + k] = mk(IM['m_' + id].width, IM['m_' + id].height, g => { const s = IM['m_' + id]; g.drawImage(s, 0, 0); const D = g.getImageData(0, 0, s.width, s.height), d = D.data, T = SNRp(LGR[k]); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const v = (255 * Math.pow((d[i] * .4 + d[i + 1] * .4 + d[i + 2] * .2) / 255, k ? 1 : .82) | 0) * 3; d[i] = T[v]; d[i + 1] = T[v + 1]; d[i + 2] = T[v + 2]; } g.putImageData(D, 0, 0); }));
/* 머리 위에 떠 있는 작은 왕관 */
function lgCrown(X, Y, h, k, t, a) { const w = Math.min(110, h * .5); if (!ldImg()) return; x.globalAlpha = a; ldPic(3 + k, X, Y - h * .94 - w * .16 + Math.sin(t * 3) * 3, w); x.globalAlpha = 1; }
/* 기사의 날개: 천천히 퍼덕이고, 벨 때는 활짝 */
function ldWing(X, Y, k, t, dir = 1, f = 0) {
  const n = snOn(); if (n < 3 || !ldImg()) return; const i = n === 3 ? 1 : 0, [rx, ry] = i ? [329, 369] : [332, 385], q = Math.sin(t * 3.2) * .09 - f * .3, z = .56 * k;
  for (const [sx, dx, ro, s] of [[-1, 18, .2, .82], [1, -16, 0, 1]]) { x.save(); x.translate(X + dx * k * dir, Y - 122 * k); x.scale(dir * sx, 1); x.rotate(q + ro); x.scale(z * s, z * s); x.drawImage(LDI, i * 360, 0, 360, 480, -rx, -ry, 360, 480); x.restore(); }
}
/* 보랏빛 불꽃: 불 그림을 밝기에 따라 다시 칠해 한 번만 만든다 */
let DKF = null; const dkf = () => DKF || (DKF = mk(IM.fx_fire.width >> 1, IM.fx_fire.height >> 1, g => { g.drawImage(IM.fx_fire, 0, 0, IM.fx_fire.width >> 1, IM.fx_fire.height >> 1); const D = g.getImageData(0, 0, IM.fx_fire.width >> 1, IM.fx_fire.height >> 1), d = D.data, T = SNRp([[0, 24, 6, 80], [.3, 72, 22, 176], [.6, 128, 58, 244], [.86, 172, 112, 255], [1, 222, 190, 255]]); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const v = Math.min(255, d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .2 | 0) * 3; d[i] = T[v]; d[i + 1] = T[v + 1]; d[i + 2] = T[v + 2]; } g.putImageData(D, 0, 0); }));
function dkFire(X, Y, w, p, a, e_) { const im = dkf(), [cw, ch] = J.fx_fire, e = e_ !== undefined ? e_ : Math.min(5, FT.findIndex(v => p < v) < 0 ? 5 : FT.findIndex(v => p < v)), h = w * ch / cw; x.globalAlpha = a; x.drawImage(im, e % 3 * cw / 2 + 1, (e / 3 | 0) * ch / 2 + 1, cw / 2 - 2, ch / 2 - 2, X - w / 2, Y - h * FB_.fire, w, h); x.globalAlpha = 1; }
/* 두 모습의 기운 (skin.js snAura 가 부른다) */
function ldAura(n, X, Y, k, t) {
  if (n === 3) for (const [dx, w, o] of [[-62, 150, 0], [54, 130, .5], [-8, 190, .27]]) { const p = .29 + .36 * ((t * 1.1 + o) % 1); dkFire(X + dx * k, Y + 8 * k, w * k * (p < .5 ? 1.5 : 1.25), p, .8 * Math.min(1, (p - .28) * 9, (.66 - p) * 9), p < .5 ? 2 : 4); }
  else for (let i = 0; i < 5; i++) { const u = (t * .32 + i / 5) % 1, a = Math.sin(u * Math.PI); x.save(); x.translate(X + Math.sin(i * 2.3 + t * .8) * 120 * k, Y - 250 * k + u * 240 * k); x.rotate(Math.sin(t * 2 + i) * .7); x.globalAlpha = a; tpDraw(19, 0, 0, 46 * k); x.restore(); fxSns({ X: X + Math.cos(i * 1.9 + t) * 104 * k, Y: Y - 20 * k - ((t * .6 + i * .21) % 1) * 230 * k, r: 13 * k, c: '#ffe36a' }, .3, Math.sin(((t * .6 + i * .21) % 1) * Math.PI)); }
  x.globalAlpha = 1;
}
function ldCut(n, X, Y, D, mx, my) { if (n === 3) { FX.push({ k: 'dkf', X: mx, Y: my + 12, w: 230, l: .46, m: .46 }); for (let i = 0; i < 6; i++) FX.push({ k: 'sne', X: X + D * (60 + i * 34), Y: Y - 40 - i * 22, vx: D * rnd(120, 420), vy: rnd(-420, -120), r: rnd(9, 18), c: i % 2 ? '#d8b8ff' : '#7a3cf0', l: rnd(.3, .55), m: .55 }); } else { rayb('#fff0b0', mx, my - 70, 260, .3); for (let i = 0; i < 6; i++) FX.push({ k: 'sns', X: mx + rnd(-90, 90), Y: my - rnd(20, 180), r: rnd(12, 24), c: i % 2 ? '#fff' : '#ffe36a', l: .42, m: .42, d: i * .03 }); } }
/* 황금 도둑 칼빛: 벨 때마다 금화가 튄다 */
function gdCut(X, Y, D) { for (let i = 0; i < 4; i++) FX.push({ k: 'coin', X: X + D * rnd(120, 260), Y: Y - rnd(40, 150), vx: D * rnd(60, 260), vy: rnd(-520, -240), l: .8, m: .8, gy: Y + 8 }); }
/* 군단의 돌격: 거대한 용이나 그리핀이 화면을 가로지른다 */
function lcGo(au) { const k = lgOn(); if (k < 0) return; FX.push({ k: 'lord', g: k, id: k ? 'grif' : 'drag', X: P.X - 760, X1: P.X + 1150, Y: P.Y + 40, h: au ? 470 : 640, d: .3, l: 1.25, m: 1.25 }); later(.55, () => { snd('mon', .6, .5); snd('boom', .4, .7); G.shake = Math.max(G.shake, 34); buzz(60); }); }
function fxLord(f, p, q) {
  const u = p < .5 ? .5 - .5 * Math.pow(1 - p * 2, 2) : .5 + .5 * Math.pow(p * 2 - 1, 1.6), X = f.X + (f.X1 - f.X) * u, a = Math.min(1, p * 8, q * 6), c = LDC[f.g], Y = f.Y - Math.sin(p * Math.PI) * 60, r = f.h * 1.05; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .75 * a; x.drawImage(glow(c), X - r, Y - f.h * .5 - r, r * 2, r * 2); for (let i = 1; i < 6; i++) { const R = f.h * (.55 - i * .06); x.globalAlpha = .5 * a * (1 - i / 6); x.drawImage(glow(c), X - i * f.h * .3 - R, Y - f.h * .45 - R, R * 2, R * 2); } x.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 4; i++) { const v = (p * 2.4 + i * .27) % 1; if (f.g) fxSns({ X: X - 80 - i * 130, Y: Y - 60 - i % 2 * 160 - v * 60, r: 30 - i * 3, c: '#fff3b0' }, .3, a * (1 - v)); else dkFire(X - 60 - i * 130, Y + 24, 460 - i * 40, 0, a * .85 * Math.min(1, v * 6, (1 - v) * 4), v < .5 ? 2 : 4); }
  const w = Math.sin(p * 14) * .05; x.save(); x.translate(X, Y); x.rotate(-.06 + w); x.translate(-X, -Y); ghost(f.id, X, Y, f.h, .42 + .3 * Math.sin(p * 9) * .5, G.t, a, 1, 3 + f.g); x.restore(); x.globalAlpha = 1;
}
/* 성의 왕좌와 깃발 */
function ldHall(fy, h) { const n = LGV !== null ? LGV : S.ld ? S.ld.th : -1; if (n < 0 || !thImg()) return; const X = W / 2 + 52, c = LDC[n], r = h * 1.05; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 + .08 * Math.sin(UI.t * 2); x.drawImage(glow(c), X - r, fy - h * .8 - r, r * 2, r * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; for (const d of [-1, 1]) thDraw(6 + n, d < 0 ? X - h * .86 : Math.min(W - h * .2, X + h * .86), fy - h * .42 + Math.sin(UI.t * 1.3 + d) * 3, h * .52); shadow(X, fy - 26, h * .46, .4); thDraw(4 + n, X, fy - 16, h * 1.06); }
/* ── 사기: 결제가 켜지면 여기로 온다. 올려 사면 모자란 것만 더 준다 ── */
let GXL = [0, 1, 2]; const gxPick = (i, n) => { if (GXL.includes(i)) { if (GXL.length > 1) GXL = GXL.filter(v => v !== i).concat(i); } else GXL = GXL.concat(i); GXL = GXL.slice(-n); };
function gxGive(L, g_) { L.forEach(i => { const g = mkG(g_, S.best); g.s = i; g.e = GXE(); const o = S.eq[i]; if (!o || g.p > o.p) { S.eq[i] = g; if (o) S.bag.push(o); } else S.bag.push(g); }); calc(); }
function spGive() { const s = ldS(); if (s.sp) return 0; s.sp = 1; gxGive(GXL.slice(-3), 6); S.dia += 4000; save(); dsGive('box', 20); return 1; }   /* 지역 돌파 특급 79,000원 */
function ldGive(k) {
  const s = ldS(); if (s.o[k] || k === 0 && s.o[1]) return 0; const my = s.sp || s.o[0], d0 = s.o[0] ? LDD[0] : s.sp ? 4000 : 0; if (!my) gxGive(GXL.slice(-3), 6); S.dia += Math.max(0, LDD[k] - d0); const sn = snS(); for (let i = 0; i <= k; i++) { s.o[i] = 1; sn.o[3 + i] = 1; } sn.on = 3 + k; sn.t = null; s.lg = s.th = k; LGI = {}; ldImg(); thImg(); snLoad(); if (HN()) tmSet(); calc(); save(); plog('b', ['ld' + k, my ? 1 : 0]); UI.ldG = { k, t: 0 }; UI.s = 'lord'; UI.t = 0; snd('win', .7); buzz(160); return 1;
}
/* 산 순간: 왕좌 앞에 군단이 선다 */
function ldSheet() { const q = UI.ldG; if (!q) { UI.s = ''; return; } HIT = []; const k = q.k, fy = scene(), h = Math.min(380, H * .23); LGV = k; SNV = 3 + k; try { rays(W / 2 + 52, fy - h * .7, LDC[k], .16); at(W / 2 + 52, fy, pp(.1, .4), () => { x.translate(-W / 2 - 52, -fy); ldHall(fy, h); }); const L = (S.tm || []).concat(['slime', 'bat', 'gobl']).filter((v, i, a) => MB[v] && a.indexOf(v) === i).slice(0, 3); bigK(W / 2 + 52, fy + 60 - (1 - ease(cl(UI.t * 2))) * 200, h); L.forEach((id, i) => { const u = ease(cl((UI.t - .5 - i * .15) / .4)); ghost(id, [130, 330, 760][i], fy + [40, 130, 110][i] - Math.sin(u * Math.PI) * 90, HG[id] > 240 ? 230 : 170, -1, UI.t + i, u, 1, 3 + k); }); } finally { LGV = SNV = null; }
  tb(LDN[k], W / 2, H * .15, 84, LDC[k]); tl('이제부터 군단이 다르게 보여요', W / 2, H * .15 + 74, 36, '#fff', 'center', 780); if (UI.t > 1) bt('k0', 'red', W / 2 - 220, H - 260, 440, 130, '좋아요!', () => { UI.s = ''; UI.ldG = null; snd('tap', .4); }, { z: 52, pulse: 1 }); }
/* ── 상점: 꾸러미의 「지배자」 쪽 ── */
function scLord(Y0, N) {
  ldImg(); thImg(); snLoad(1); const s = ldS(), gh = (N - Y0 - 8) / 2;
  for (let k = 0; k < 2; k++) {
    const X = 20, Y = Y0 + k * gh, w = 824, h = gh - 14, own = s.o[k], pr = ldPrice(k), L = (S.tm || []).concat(['slime', 'bat', 'gobl']).filter((v, i, a) => MB[v] && a.indexOf(v) === i).slice(0, 3), sh = h - 176, sw = w - 28;
    at(X + w / 2, Y + h / 2, pp(k * .07), () => { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4 + .12 * Math.sin(UI.t * 3 + k); x.drawImage(glow(LDC[k]), -w / 2 - 30, -h / 2 - 40, w + 60, h + 80); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; sl('win', -w / 2, -h / 2, w, h); });
    /* 칸 위쪽: 왕좌 앞에 선 모습 그대로 */
    x.save(); RR(X + 14, Y + 14, sw, sh, 20); x.clip(); { const im = IM.home || IM.bg, z = sw / im.width; x.drawImage(im, 0, im.height * .36, im.width, sh / z, X + 14, Y + 14, sw, sh); x.fillStyle = k ? 'rgba(90,110,200,.18)' : 'rgba(20,8,70,.42)'; x.fillRect(X, Y, w, h); } const f = Y + 14 + sh - 24, kh = Math.min(sh * .62, 330), cx = X + w * .6; LGV = k; SNV = 3 + k; try { x.save(); x.translate(cx - W / 2 - 52, 0); ldHall(f, kh * 1.02); x.restore(); bigK(cx, f + 6, kh); L.forEach((id, i) => { const t = (UI.t + i * .8) % 2.6; ghost(id, X + [110, 250, 740][i], f + [-34, 4, 0][i], (HG[id] > 240 ? .62 : .46) * kh, t < .8 ? t / .8 : -1, UI.t + i, 1, 1, 3 + k); }); } finally { LGV = SNV = null; } sl('pill', X - 30, Y + 20, 520, 112); x.restore();
    tb(LDN[k], X + 40, Y + 58, 54, LDC[k], 'left'); tl(k ? '위의 모든 것에 천상의 것을 더해요' : '친구들이 검은 용의 군단이 돼요', X + 40, Y + 104, 30, '#fff', 'left', 420);
    const y = Y + h - 150; [['gx6', '신화 셋'], [1, fmt(LDD[k])], ['lw' + k, k ? '모습 둘' : '기사'], ['lc' + k, k ? '군단 둘' : '군단'], ['lt' + k, k ? '왕좌 둘' : '왕좌']].forEach(([i, t], n) => { const px = X + 62 + n * 96; pkIc(i, px, y + 42, 74); tb(t, px, y + 100, 27, '#fff', 'center', 94); });
    const op = own ? 2 : 1; if (own) { const on = s.lg === k; bt('ld' + k, on ? 'gray' : 'blue', X + w - 306, y + 6, 290, 104, on ? '군단을 입혔어요' : '군단 입히기', () => { s.lg = s.th = on ? -1 : k; snS().on = on ? -1 : 3 + k; snLoad(); if (HN()) tmSet(); snd('eq', .6); save(); }, { z: 34 }); } else { bt('ld' + k, 'yel', X + w - 306, y + 6, 290, 104, won(pr), () => { snd('tap', .3); UI.pk = PKG.findIndex(p => p[0] === 'lord' + k); open('pk'); }, { z: 42, pulse: 1 }); if (pr < LDP[k]) tl('이미 낸 ' + won(ldPaid()) + '을 뺐어요', X + w - 161, y - 14, 27, YE, 'center', 300); }
  }
}
/* 상품 그림 */
function ldIcon(k, X, Y, s) { const i = +k[k.length - 1]; if (k.startsWith('lord')) { thDraw(4 + i, X, Y + s * .46, s * .76); return 1; } if (k.startsWith('lw')) { ldPic(i ? 0 : 1, X, Y, s * .92); return 1; } if (k.startsWith('lc')) { ldPic(3 + i, X, Y, s); return 1; } if (k.startsWith('lt')) { thDraw(4 + i, X, Y + s * .5, s * .74); return 1; } return 0; }
/* ── 혼 전술: 별 다섯 친구만, 셋 가운데 하나를 공짜로 바꾼다. 같은 전술은 겹치지 않는다(챗GPT: 피해 5%까지) ── */
const HTN = ['돌격', '방어', '협공'], HTD = ['떼에게 주는 피해 +5%', '우리가 받는 피해 -5%', '대장과 보스에게 주는 피해 +5%'], HTI = ['atk', 'dex', 'crit'], htS = () => S.ht || (S.ht = {}), htOf = id => rank(id) > 4 ? (S.ht && S.ht[id] !== undefined ? S.ht[id] : [0, 2, 1][MRL[id]]) : -1;
let HTC = { k: '', v: [0, 0, 0] }; const htOn = i => { if (!S.tm) return 0; const k = S.tm.map(id => id + rank(id) + (S.ht ? S.ht[id] : '')).join(); if (HTC.k !== k) { HTC = { k, v: [0, 0, 0] }; if (HTV) S.tm.forEach(id => { const h = htOf(id); if (h >= 0) HTC.v[h] = 1; }); } return HTC.v[i]; };
let HTV = 1; const htA = m => stg() ? 1 + .05 * htOn(m.boss || m.el ? 2 : 0) : 1, htD = () => stg() ? 1 - .05 * htOn(1) : 1;
function htRow(id, X, Y, w) { const h = htOf(id), on = h >= 0; if (!on) { tl('별 다섯이 되면 혼 전술을 골라요', X + w / 2, Y + 44, 30, '#9fb4ee', 'center', w - 40); return; } tb('혼 전술', X + 4, Y + 44, 32, YE, 'left'); const bw = (w - 150) / 3; HTN.forEach((n, i) => bt('ht' + i, h === i ? 'blue' : 'tab', X + 150 + i * bw, Y, bw - 8, 86, n, () => { htS()[id] = i; HTC.k = ''; snd('eq', .5); toast(MNAME[id] + ': ' + HTD[i]); save(); }, { z: 34 })); }
