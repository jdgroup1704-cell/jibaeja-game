'use strict';
/* 우리 게임의 한 가지: 맞받아 힘을 빼앗고, 셋을 섞어 터뜨리고, 여러 번 빼앗으면 내 기술이 된다 */
/* ── 몬스터가 가진 힘(0 얼음, 1 번개, 2 불)과 그 몬스터에게서 배우는 기술 ── */
const MEL = { slime: 0, skel: 0, bat: 1, bow: 1, gobl: 2, knight: 2, dino: 2, spider: 1, reap: 0, golem: 2, drag: 0, grif: 1 };
const MSK = { slime: [0, 1], skel: [2, 3], bat: [6, 7], bow: [8, 9], gobl: [12, 13], knight: [14, 15], dino: [16], spider: [10], drag: [4], reap: [5], grif: [11], golem: [17] };
/* 빼앗아야 하는 점수. 직접 맞받기 3점, 완벽 4점, 맡기기 1점. 대장은 두 배 */
const SKN = { 1: 9, 7: 9, 13: 9, 2: 18, 8: 18, 14: 24, 3: 60, 9: 60, 15: 60, 16: 60, 10: 24, 5: 24, 17: 24, 4: 24, 11: 24 };
const skFrom = id => Object.keys(MSK).find(k => MSK[k].includes(id)), midOf = m => m.id === 'rival' ? 'knight' : m.id, mel = m => m.sig && m.se !== undefined ? m.se : MEL[midOf(m)];
/* 약점: 불은 얼음을, 얼음은 번개를, 번개는 불을 이긴다. 정예와 대장에게만 있고, 섞은 힘에 약점이 둘 이상 들면 1.6배 */
const WEAK = [2, 0, 1], wkOf = m => m.boss || m.el ? WEAK[MEL[midOf(m)]] : -1, wkX = m => G.fw && wkOf(m) >= 0 && G.fw[wkOf(m)] >= 2 ? 1.6 : 1;
/* 대장은 신호마다 다른 힘을 쓴다: 제 힘 반, 다른 힘 반 */
const sigEl = m => { if (m.boss) m.se = Math.random() < .5 ? MEL[midOf(m)] : Math.random() * 3 | 0; };
function skMig() { if (S.skh) return; S.skh = [0, 6, 12]; S.skp = {}; S.fus = S.fus || {}; S.bk = 0; if (S.best > 1) for (const id of SKO) if (S.best >= SKU[id] && !S.skh.includes(id)) S.skh.push(id); }
function learn(id) { S.skh.push(id); const f = S.sks.findIndex((v, i) => i < slN() && !(v >= 0)); if (f >= 0) S.sks[f] = id; skSync(); calc(); G.got = { id, t: 0 }; snd('open', .5); buzz(60); save(); }
function skFeed(m, pf, au) {
  const k = midOf(m); let n = (au ? 2 : pf ? 4 : 3) * (m.boss ? 2 : 1); const id = MSK[k].find(v => !S.skh.includes(v));
  if (id === undefined) { S.bk = (S.bk || 0) + n; if (S.bk >= 12) { S.bk -= 12; S.sp++; } return; }
  S.skp[id] = Math.min(SKN[id], (S.skp[id] || 0) + n); G.sf = { id, t: 2.4 }; if (S.skp[id] >= SKN[id]) later(.7, () => S.skh.includes(id) || learn(id));
}
/* 신호를 보낼 몬스터: 이미 신호 중인 것과 다른 힘, 아직 못 배운 기술을 가진 쪽을 조금 더 자주 */
function sigPick(a) { const on = sigs().map(mel), w = a.map(m => (on.includes(mel(m)) ? .3 : 1) * (MSK[midOf(m)].some(v => !S.skh.includes(v)) ? 1.8 : 1)); let r = Math.random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < a.length; i++) if ((r -= w[i]) <= 0) return a[i]; return a[a.length - 1]; }
/* ── 섞은 힘 열 가지. 열쇠는 얼음, 번개, 불의 수 ── */
const FUS = {
  '300': ['빙하 왕관', '모두를 오래 얼려요', 0], '030': ['하늘 번개', '번개가 다섯 번 내리쳐요', 1], '003': ['불꽃 폭발', '가장 센 적을 불태워요', 2],
  '210': ['얼음 감옥', '모두 가두고 5초 동안 더 아프게 해요', 0], '120': ['서리 번개', '번개가 튀며 하나씩 얼려요', 1], '201': ['끓는 안개', '뜨거운 안개가 태우고 체력을 채워요', 0],
  '102': ['깨지는 불꽃', '꽁꽁 언 적을 깨뜨려요. 대장에게 세요', 2], '021': ['불타는 번개', '불기둥과 번개가 번갈아 꽂혀요', 1], '012': ['벼락 폭주', '6초 동안 빠르고 두 배로 세져요', 2], '111': ['세 힘의 심판', '얼음, 번개, 불이 차례로 덮쳐요', 1]
};
const FUK = ['300', '030', '003', '210', '201', '120', '021', '102', '012', '111'], fuKey = L => [0, 1, 2].map(e => L.filter(v => v === e).length).join(''), fuN = () => Object.keys(S.fus || {}).length;
/* 많이 섞을수록 그 힘이 세진다: 단계마다 +8% */
const FUR = [1, 15, 60, 200, 600, 2000], fuLv = k => FUR.filter(v => (S.fus[k] || 0) >= v).length, fuX = k => 1 + .08 * Math.max(0, fuLv(k) - 1);
/* 힘을 빼앗을 때. 셋이 모이면 참을 돌려준다 */
function bagAdd(m) { const e = m.le; G.bag = G.bag || []; G.bag.push(e); G.bp = 1; if (G.bag.length < 3) return 0; const L = G.bag; G.bag = []; G.fk = { L, t: -.46 }; return L; }
const ragOn = t => { G.rage = Math.max(G.rage, t); alive().forEach(m => { m.vx = m.boss ? 120 : 420; m.stun = Math.max(m.stun, .5); }); };
function fuse(L) { { const fw = G.fw = [0, 1, 2].map(e => L.filter(v => v === e).length), hit = alive().some(m => wkX(m) > 1); later(2.6, () => { if (G.fw === fw) G.fw = null; }); if (hit) later(.9, () => { say('약점을 찔렀어요!', .9, YE, .85); snd('hit', .6, .8); }); } const k = fuKey(L), [n, , el] = FUS[k]; G.fk = { L, t: 0, k }; if (G.st === 'win' || G.st === 'lose') return;
  const nw = !S.fus[k], l0 = fuLv(k); S.fus[k] = (S.fus[k] || 0) + 1; if (!nw && fuLv(k) > l0) later(1.5, () => toast(n + ' ' + fuLv(k) + '단계! 더 세졌어요')); if (nw) { calc(); later(1.5, () => toast('새로 섞은 힘: ' + n + '! 모든 피해 +2%')); }
  const i = Math.min(el, allies() - 1); if (k === '300' || k === '030' || k === '003') { G.uz = fuX(k); return ult(i, n + '!'); }
  const z = C.sk * C.set[i] * UL * C.ct * .85 * fuX(k); cutIn(i, n + '!'); G.slow = .42; cast(i, .6); snd('boom', .5, .8); buzz(50);
  const hitAll = (v, big, f) => alive().forEach(m => { dmg(m, v * z, big); if (f) f(m); }), cold = (m, t) => { if (!m.boss) { m.frz = m.stun = Math.max(m.stun, t); m.sig = null; } };
  const wv = (e, w, a) => { const X = HX + 210, Y = GY + 50; G.shake = 30; G.tint = [['170,225,255', '255,255,255', '255,70,20'][e], .34]; rayb(FC[e], X, Y - 150, 700, .6); FX.push({ k: 'ring', X, Y: Y - 60, r: a, c: FC[e], l: .5, m: .5 }); cel(FN[e], X, Y, w, { l: .9, hk: e === 1 ? 1.6 : 1.1 }); bits(e, X, Y - 180, 20, 1.2, 1.2); snd(['ice', 'bolt', 'boom'][e], .5); };
  later(.34, () => {
    if (k === '210') { wv(0, 760, 600); hitAll(1500, 1, m => { cold(m, 3); for (let q = 0; q < 2; q++) cel('bolt', m.X + m.kx, m.Y + 16, 200, { l: .4, d: .1 + q * .12, hk: 1.5 }); }); G.vul = 5; }
    else if (k === '120') { wv(1, 560, 520); for (let q = 0; q < 10; q++) later(q * .1, () => { const A = alive(); if (!A.length) return; const m = A[q % A.length]; cel('bolt', m.X + m.kx, m.Y + 16, 260, { l: .4, hk: 1.6 }); cel('ice', m.X + m.kx, m.Y + 16, 200, { l: .5, d: .05 }); G.shake = Math.max(G.shake, 16); snd('bolt', .3, .9 + q * .05); dmg(m, 950 * Math.min(1, .3 + .15 * A.length) * z, 1); cold(m, 1.4); }); }
    else if (k === '201') { heal(.16); for (let q = 0; q < 6; q++) later(q * .24, () => { const X = HX + rnd(80, 400); cel(q % 2 ? 'fire' : 'ice', X, GY + rnd(-40, 170), rnd(300, 420), { l: .6 }); G.tint = [q % 2 ? '255,120,60' : '190,230,255', .3]; snd(q % 2 ? 'boom' : 'ice', .25, 1.2); hitAll(330, q === 5, m => { m.vx = m.boss ? 30 : 130; }); }); }
    else if (k === '102') { const T = alive().sort((a, b) => b.hp - a.hp)[0]; if (!T) return; const X = T.X + T.kx; cel('ice', X, T.Y + 20, 620, { l: .6 }); snd('ice', .5); later(.34, () => { G.stop = .12; G.shake = 44; cel('fire', X, T.Y + 20, 760, { l: 1 }); rayb('#ff8a4a', X, T.Y - 130, 820, .8); bits(0, X, T.Y - 150, 24, 1.3, 1.3); bits(2, X, T.Y - 150, 20, 1.3, 1.3); snd('boom', .6); dmg(T, 4300 * z, 1); alive().forEach(m => m !== T && dmg(m, 1050 * z, 1)); }); }
    else if (k === '021') { for (let q = 0; q < 6; q++) later(q * .15, () => { const A = alive().sort((a, b) => a.X - b.X); if (!A.length) return; const m = A[q % A.length], X = m.X + m.kx; cel(q % 2 ? 'fire' : 'bolt', X, m.Y + 18, q % 2 ? 400 : 440, { l: .6, hk: q % 2 ? 1.2 : 1.7 }); FX.push({ k: 'ring', X, Y: m.Y, r: 230, c: FC[q % 2 ? 2 : 1], l: .36, m: .36 }); G.shake = 24; snd(q % 2 ? 'boom' : 'bolt', .35); alive().forEach(o => dmg(o, (o === m ? 850 : 240) * z, 1)); }); }
    else if (k === '012') { wv(2, 700, 600); hitAll(1100, 1); ragOn(6); }
    else for (const e of [0, 1, 2]) later(e * .42, () => { wv(e, 780, 520 + e * 90); hitAll(720, 1, m => e === 0 && cold(m, 1.2)); });
    if (!S.auto && !G.trial) later(.8, () => alive().forEach(m => { if (m.boss) { m.hp -= m.max * .04; dmg(m, 1, 1); } }));
  });
}
/* ── 그리기 ── */
const gem = (e, X, Y, z) => ic('gem' + e, X, Y, z);
/* 몬스터 머리 위: 가진 힘. 신호가 오면 크게, 둘을 모은 뒤에는 무엇이 터질지도 보여 준다 */
function powM(m) { if (m.hp <= 0 || m.bx < -30 || m.bx > W + 30 || m.bx === undefined || m.gold || G.trial && !m.sig) return; const e = mel(m), s = m.sig, X = cl(m.bx, 70, W - 70), y = m.by; if (!s) { if (!m.boss && !m.mini) gem(e, X - (m.el ? 90 : 60), y - 14, 34); if (m.el) { tx('약점', X + 104, y - 34, 22, '#ffb08a'); gem(wkOf(m), X + 104, y - 8, 34); } return; } const Y = Math.max(y - 62, (H * .2 - BY) / BS), z = 78 + 8 * Math.sin(G.t * 12); x.globalCompositeOperation = 'lighter'; x.drawImage(glow(FC[e]), X - 90, Y - 90, 180, 180); x.globalCompositeOperation = 'source-over'; gem(e, X, Y, z); const b = G.bag || []; if (b.length === 2) { const k = fuKey([...b, e]); const wk = alive().some(o => wkOf(o) >= 0 && +k[wkOf(o)] >= 2); tx(S.fus[k] ? FUS[k][0] : '새로운 힘?', X, Y - 62, 36, S.fus[k] ? '#fff' : YE); if (wk) tx('약점!', X, Y - 102, 34, '#ff9a6a', '#6a1010'); } }
/* 신호가 온 몬스터를 직접 누르면 그 힘을 고른다 */
function powHit() { if (G.st !== 'fight' || UI.s || UI.p) return; const T = sigs(); T.forEach(m => { const X = W / 2 + (m.bx - W / 2) * BS, Y = BY + m.by * BS, w = Math.max(130, m.h * .8 * BS), h = m.h * BS + 90; HIT.push([X - w / 2, Y - 80, w, h, () => { if (m.sig && G.st === 'fight') counter(mel(m), m); }, 90]); }); }
/* 빼앗은 힘 세 칸과 옆 글 */
function wkBar(m, X, Y) { tx('약점', X, Y, 24, '#ffb08a', NAVY, 'right'); gem(wkOf(m), X + 24, Y, 40); }
function bagBar(by) {
  const Y = by - 46, L = G.fk && G.fk.t < .8 ? G.fk.L : G.bag || [], fk = G.fk && G.fk.t < .8, x0 = 262; G.bp = Math.max(0, (G.bp || 0) - .07);
  for (let i = 0; i < 3; i++) { const X = x0 + i * 92, on = L[i] !== undefined, last = i === L.length - 1, z = on ? 74 * (1 + (last ? .5 * G.bp : 0)) : 0, q = fk ? cl(G.fk.t / .5) : 0, X_ = X + (x0 + 92 - X) * q; gd('round', X - 44, Y - 44, 88, 88); if (on) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 + .3 * Math.sin(G.t * 7 + i); x.drawImage(glow(FC[L[i]]), X_ - 74, Y - 74, 148, 148); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!fk || G.fk.t < .55) gem(L[i], X_, Y, z); } }
  const tX = x0 + 240; if (G.rage > 0) { tx('폭주! ' + Math.ceil(G.rage) + '초', tX, Y, 34, '#ffb06a', NAVY, 'left'); return; }
  const f = G.sf; if (f && f.t > 0) { x.globalAlpha = Math.min(1, f.t * 3); skIc(f.id, tX + 26, Y, 33); tb(SKD[f.id][0], tX + 70, Y - 14, 25, '#fff', 'left', 170); juice(tX + 70, Y + 6, 150, 16, (S.skp[f.id] || 0) / SKN[f.id], 0, '#ffe88a', '#ffb31f'); tx((S.skp[f.id] || 0) + ' / ' + SKN[f.id], tX + 145, Y + 15, 20, '#fff'); x.globalAlpha = 1; } else tl(L.length ? (3 - L.length) + '개 더 빼앗으면 섞여요' : '맞받아 힘을 빼앗아요', tX - 8, Y + 2, 25, '#dbe8ff', 'left', 250);
}
/* 기술을 빼앗은 순간 */
function gotHud() { const g = G.got; if (!g || G.cut || UI.p || UI.s) return; const p = g.t, a = Math.min(1, p * 6, (2.8 - p) * 4), Y = H * .33, z = 1 + .8 * Math.max(0, 1 - p * 5), e = SKD[g.id][1], k = skFrom(g.id); if (a <= 0) return; x.globalAlpha = a * .72; x.fillStyle = '#0a1040'; x.fillRect(0, Y - 200, W, 400); x.globalAlpha = a * .4; x.globalCompositeOperation = 'lighter'; x.save(); x.beginPath(); x.rect(0, Y - 200, W, 400); x.clip(); for (let i = 0; i < 3; i++) x.drawImage(glow(FC[e]), W / 2 - 330 - i * 90, Y - 260 - i * 30, 660 + i * 180, 520 + i * 60); x.restore(); x.globalAlpha = a; x.globalCompositeOperation = 'source-over'; const q = cl(p / .45); x.drawImage(icon(k), W / 2 - 230 * (1 - q * q) - 70, Y - 90, 140 * (1 - q * .99), 140 * (1 - q * .99)); if (q > .6) skIc(g.id, W / 2, Y - 34, 92 * z); tb('기술을 빼앗았어요!', W / 2, Y - 164, 48, YE); tb(SKD[g.id][0], W / 2, Y + 100, 66, '#fff'); tl(SKD[g.id][5], W / 2, Y + 158, 32, '#dbe8ff', 'center', 700); x.globalAlpha = 1; }
function stealT(dt) { if (G.fk) G.fk.t += dt; if (G.sf) G.sf.t -= dt; if (G.got && !G.cut && !(G.fk && G.fk.t < .4) && (G.got.t += dt) > 2.8) G.got = null; }
/* ── 어디서 만나나 ── */
const hasM = (st, k) => MB[k][5] || ['golem', 'reap', 'spider'].includes(k) ? isB(st) && bossOf(st) === k : !isB(st) && kd(st) !== 'T' && RG[RI(st)].pool[0].concat(RG[RI(st)].pool[1]).includes(k);
function whereM(k) { let a = 0, b = 0; for (let s = 1; s <= Math.max(60, S.best); s++) if (hasM(s, k)) { if (s <= S.best) a = s; else if (!b) b = s; } return [a, b]; }
function goSteal(k) { const [a] = whereM(k); if (!a) return; UI.s = ''; go(a); toast(MNAME[k] + '에게서 힘을 빼앗아요!'); }
/* 아직 못 빼앗은 기술의 창 */
function stealSheet() { if (UI.s !== 'skl') return; const id = UI.sk, d = SKD[id], k = skFrom(id), [a, b] = whereM(k), L = MSK[k], pre = L.slice(0, L.indexOf(id)).find(v => !S.skh.includes(v)), n = S.skp[id] || 0;
  sheet(d[0], 860, (X, Y, w) => { x.globalCompositeOperation = 'lighter'; x.drawImage(glow(FC[d[1]]), W / 2 - 300, Y - 60, 600, 400); x.globalCompositeOperation = 'source-over'; x.drawImage(icon(k), W / 2 - 240, Y + 30, 190, 190); x.save(); x.translate(W / 2, Y + 125); x.rotate(Math.PI); x.translate(0, Math.sin(UI.t * 5) * 3); x.restore(); tb('▶', W / 2, Y + 125, 60, YE); skIc(id, W / 2 + 146, Y + 125, 92); tb(MNAME[k] + '의 힘', W / 2 - 145, Y + 250, 36); tl(d[5], W / 2, Y + 312, 32, '#dbe8ff', 'center', w - 80); pgauge(W / 2 - 230, Y + 356, 460, 34, n, SKN[id], '#ffe88a', '#ffb31f'); tb(n + ' / ' + SKN[id], W / 2, Y + 374, 30); tl(pre !== undefined ? SKD[pre][0] + '부터 먼저 빼앗아야 해요' : '직접 맞받으면 3, 완벽하면 4, 맡기면 2씩 차요', W / 2, Y + 432, 29, pre !== undefined ? '#ffb0a0' : SKY, 'center', w - 70); tb(a ? SN_(a) + '에서 만나요' : SN_(b) + '까지 가면 만나요', W / 2, Y + 496, 38, YE); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }], [a ? '빼앗으러 가기' : '아직 못 가요', a ? 'red' : 'gray', () => a ? goSteal(k) : snd('no', .3), !!a]]); }
/* 섞은 힘 도감 */
function skTab(T) { const y0 = head('기술', T); ['내 기술', '섞은 힘'].forEach((n, i) => bt('fz' + i, (UI.fz || 0) === i ? 'blue' : 'tab', 24 + i * 214, y0 - 30, 204, 74, n, () => { snd('tap', .3); UI.fz = i; UI.t = 0; }, { z: 34 })); return y0; }
function scFuse(T) { scene(.4); const y0 = skTab(T), N = H - 196, Y1 = y0 + 62, h = (N - Y1 - 64) / 5; tb('찾은 힘 ' + fuN() + ' / 10', W - 30, y0 - 14, 34, '#fff', 'right'); tl('모든 피해 +' + fuN() * 2 + '%', W - 30, y0 + 26, 28, GRN, 'right'); tl('많이 섞을수록 단계가 올라 더 세져요', W / 2, Y1 + 10, 28, SKY, 'center', W - 60);
  FUK.forEach((k, i) => { const w = 410, X = 16 + i % 2 * 422, Y = Y1 + 38 + (i >> 1) * h, on = S.fus[k], L = [0, 1, 2].flatMap(e => Array(+k[e]).fill(e)), hh = h - 8; at(X + w / 2, Y + hh / 2, pp(i * .02), () => { x.translate(-w / 2, -hh / 2); sl('row_', 0, 0, w, hh); x.globalCompositeOperation = 'lighter'; x.globalAlpha = on ? .5 : .2; L.forEach((e, q) => x.drawImage(glow(FC[e]), -30 + q * 80, hh * .3 - 100, 200, 200)); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; const z = Math.min(66, hh * .4); L.forEach((e, q) => gem(e, 60 + q * (z + 6), hh * .3, z)); if (on) { const l = fuLv(k), nx = FUR[l], p0 = FUR[l - 1]; tb(l + '단계', w - 30, hh * .22, 30, YE, 'right'); juice(w - 140, hh * .38, 110, 14, nx ? (on - p0) / (nx - p0) : 1, 0, '#ffe88a', '#ffb31f'); } tb(on ? FUS[k][0] : '???', 30, hh * .62, 36, on ? '#fff' : '#a9bdf0', 'left', w - 50); tl(on ? FUS[k][1] : '아직 섞어 보지 않았어요', 30, hh * .84, 24, on ? '#d3e6ff' : '#8ea6d8', 'left', w - 50); }); }); }
