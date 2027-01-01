'use strict';
/* ── 49판: 약점 훔치기 (12-27 챗GPT와 정함) ──
   잰 것(kit/long.py, 30일 로봇 둘): 141판 뒤 싸움의 62%가 앞 판에서 금화를 모으는 되풀이였다. 막히면 「더 세지기」 말고 할 일이 없었다.
   보스에게 두 번 잇달아 지면, 그 보스의 가장 성가신 기술을 진 열쇠 몬스터를 노릴 수 있다. 짧은 싸움 한 번에 꼭 나오고(첫 파도, 3초 안), 빼앗으면 창 없이 바로 보스 앞에 선다.
   보스가 그 기술을 쓰려는 순간 훔친 표식이 빛나며 기술이 깨지고 보스가 비틀거린다. 표식은 그 판을 깰 때까지 남는다. 안 훔쳐도 싸움은 전과 똑같고, 파는 것은 없다 */
const WKN = { spider: [0, '새끼 거미 떼', 'gobl', 'sum'], reap: [1, '혼 빨아들이기', 'skel', 'drain'], golem: [2, '바위 방패', 'knight', 'shield'], drag: [3, '수정 갑옷', 'garg', 'shield'], grif: [4, '폭주', 'storm', 'rage'] };
let WKC = 2, WKL = 40, WKD = .06, WKO = 1;   /* WKC: 몇 번 잇달아 지면 / WKL: 싸움 길이 / WKD: 깨질 때 보스가 잃는 체력 / WKO: 0 이면 끔(견주기) */
const wkS = () => S.wkn || (S.wkn = { st: 0, n: 0, got: 0 }), wkB = st => WKO && isB(st) && st > 4 ? WKN[bossOf(st)] : null, wkHas = (st = S.best) => !!(S.wkn && S.wkn.got === st && wkB(st)), wkCan = () => !!(S.wkn && S.wkn.st === S.best && S.wkn.n >= WKC && !wkHas() && wkB(S.best)), wkOn = () => stg() && !G.wq && S.st === S.best && wkHas();
/* 졌을 때(hunt.js showLose): 가장 앞 판의 보스에게 잇달아 진 수 */
function wkLose(st) { if (st !== S.best || !wkB(st)) return; const w = wkS(); if (w.st !== st) S.wkn = { st, n: 1, got: 0 }; else w.n++; if (wkCan() && w.n === WKC) later(.1, () => toast(MNAME[bossOf(st)] + '의 약점을 훔칠 수 있어요!')); }
/* 가기: 단추 하나로. 창이 없다 */
function wkGo() { if (!wkCan()) return snd('no', .3); const st = S.best, b = bossOf(st); plog('wk', st); UI.s = UI.p = ''; S.fm = 0; S.nofw = 0; snd('tap', .5); start(st); G.wq = { st, b, k: WKN[b], t: 0, ok: 0 }; G.nw = 1; G.run = .25; say(MNAME[b] + '의 약점을 훔쳐라!', 1.5, YE); save(); }
/* 싸움: 열쇠 몬스터 하나와 졸개 셋. 열쇠는 보스의 그 기술만 되풀이하고, 빼앗기 전에는 쓰러지지 않는다 */
function wkWave() {
  const q = G.wq, id = q.k[2], R = RG[RI(S.st)], pl = R.pool[0]; G.wave++; G.sg = .8;
  const m = mob(id, 620, GY + 20, { boss: 1, cap: 1, ox: 300 }); m.h *= .92; m.z *= .92; m.wkk = 1; m.hp = m.max = m.show = Math.round(m.hp * 30); m.dm = .5;
  MO = [m, ...[[780, -150], [800, 40], [770, 180]].map(([X, Y], i) => { const o = mob(pl[i % pl.length], X, GY + Y, { ox: 330 + i * 40, w: 1 + i * .5 }); o.dm = .5; return o; })];
  FX.push({ k: 'aura', mo: m, c: '#ffe14a', l: 99, m: 99 }); G.st = 'come'; snd('big', .5, .9); G.shake = 12; buzz(50);
}
const wkKit = m => [BSK[G.wq.b].find(s => s[0] === G.wq.k[1])];
/* 빼앗는 순간(game.js counter): 표식이 검으로 날아온다 */
function wkSteal(m) {
  const q = G.wq; if (!q || !m.wkk || q.ok) return; q.ok = 1; q.t1 = 0; S.wkn = { st: q.st, n: WKC, got: q.st }; save(); suck(m.X + m.kx, m.Y - m.h * .5, 16, m.h); G.wkF = { t: 0, i: q.k[0], X: m.X + m.kx, Y: m.Y - m.h * .55, d: 1 }; G.slow = Math.max(G.slow || 0, .3); buzz(120); snd('join', .6); plog('wg', q.st);
  alive().forEach(o => { o.wait = 9; o.stun = 9; }); G.grd = G.pool = null; later(.55, () => say(q.k[1] + (jong(q.k[1]) ? '을' : '를') + ' 훔쳤다!', 1.1, YE, 1.15)); later(1.5, wkBoss);
}
/* 창 없이 이어서 보스에게 */
function wkBoss() { const q = G.wq; if (!q || !q.ok) return; const st = q.st; G.wq = null; start(st); G.run = .3; }
/* 표식이 있으면 지름길: 마지막 부하 한 무리만 뚫고 보스 앞에 선다(start 끝에서 부름).
   잰 값(kit/wkbal.py, 힘 0.3배, 240싸움씩): 표식 없이 47%, 기술만 깨면 49%, 보스 앞에 바로 서면 93%, 한 무리를 뚫고 서면 68%. 바로 서는 것은 너무 쉬워서(+46%p) 한 무리를 둔다(+21%p, 챗GPT와 정한 15~25%p) */
function wkIn() { if (!G.wq && wkOn()) G.wave = Math.max(0, G.nw - 2); }
/* 놓침: 40초가 지나거나 쓰러짐. 잃는 것이 없고 다시 노릴 수 있다 */
function wkMiss() { G.wq = null; G.end = 1; S.fm = Math.max(1, S.best - 1 - (kd(S.best - 1 || 1) === 'S' ? 1 : 0)); S.fw = C.pw; G.st = 'lose'; G.hz = .9; toast('놓쳤어요. 빛나는 순간을 다시 노려 봐요'); snd('no', .4); save(); }
function wkT(dt) {
  if (G.wkF && (G.wkF.t += dt) > 1.6) G.wkF = null; if (G.wkI > 0) G.wkI -= dt; const q = G.wq; if (!q) return; if (G.st === 'fight') q.t += dt; if (!q.ok && q.t > WKL) wkMiss();
}
/* 보스가 훔친 기술을 쓰려는 순간(foe.js castTick): 표식이 빛나며 깨진다 */
const wkHit = (m, s) => wkOn() && m.boss && !m.cap && s[0] === WKN[m.id]?.[1];
function wkBreak(m) {
  m.cast = null; G.grd = G.bsay = null; m.act = 0; m.rs = 0; m.sr = 0; stn(m, 1.7); m.stun = Math.max(m.stun, 1.7); G.wkX = (G.wkX || 0) + 1; const X = m.X + m.kx, Y = m.Y - m.h * .55; G.wkF = { t: 0, i: WKN[m.id][0], X, Y, d: 0 }; G.wkI = 1.1; G.slow = Math.max(G.slow || 0, .22); G.shake = Math.max(G.shake, 34); buzz(90);
  snd('ice', .6, .8); snd('boom', .5, .8); bits(0, X, Y, 14, 1, 1); FX.push({ k: 'ring', X, Y, r: m.h * 1.1, c: '#ffe14a', l: .4, m: .4 });  say(WKN[m.id][1] + (jong(WKN[m.id][1]) ? '이' : '가') + ' 깨졌다!', 1.1, YE, 1.15); dmg(m, m.max * WKD, 1, 0, 1); G.evG = .7; G.evK = 'S';
}
/* 표식 그림: 위 줄은 성한 것, 아래 줄은 깨진 것 */
const wkImg = () => { if (!IM.wkm && !LDN_.wkm) { LDN_.wkm = 1; load('wkm', 'art/wkm.webp').catch(() => { LDN_.wkm = 0; }); } return IM.wkm; };
function wkM(i, br, X, Y, s, r = 0) { const im = wkImg(); if (!im) return; const c = im.width / 5; x.save(); x.translate(X, Y); x.rotate(r); x.drawImage(im, i * c, br ? c : 0, c, c, -s / 2, -s / 2, s, s); x.restore(); }
function wkHud(T, by) {
  const need = G.wq || G.wkF || wkOn() || S.wkn && S.wkn.st === S.best; if (!need || !wkImg() || UI.p || UI.s) return;
  const y_ = Y => BY + Y * BS, q = G.wq;
  if (q && G.st === 'fight' && !q.ok) { const m = MO.find(m => m.wkk); if (m) wkM(q.k[0], 0, sX(m.X + m.kx + (m.ox || 0)), y_(m.Y - m.h) - 74 + Math.sin(G.t * 5) * 6, 104); const w = 640, X = W / 2 - w / 2 + 20, Y = T + 262, z = Math.max(0, WKL - q.t); if (!SAY) sl('pill', X, Y - 42, w, 84); wkM(q.k[0], 0, X + 6, Y, 92); tb(q.k[1] + (jong(q.k[1]) ? '을' : '를') + ' 훔쳐라!', X + 62, Y - 1, 37, YE, 'left', 430); tb(Math.ceil(z) + '초', X + w - 26, Y - 1, 38, z < 10 ? '#ff9aa6' : '#fff', 'right'); }
  else if (wkOn() && !G.wkF && ['run', 'come', 'fight'].includes(G.st)) wkM(WKN[bossOf(S.st)][0], 0, sX(P.X) - 8, y_(P.Y - 262) + Math.sin(G.t * 3) * 5, 78 + (G.wkI > 0 ? 20 : 0));
  const f = G.wkF; if (f) { if (f.d) { const p = ease(cl((f.t - .12) / .5)), X = sX(f.X) + (sX(P.X) - sX(f.X)) * p, Y = y_(f.Y) + (y_(P.Y - 262) - y_(f.Y)) * p - Math.sin(p * Math.PI) * 120; wkM(f.i, 0, X, Y, 130 + 60 * Math.sin(Math.min(1, f.t / .3) * Math.PI) - 50 * p, (1 - p) * -6); } else { const p = cl(f.t / .16), a = cl((1.2 - f.t) * 3), X = sX(P.X) + (sX(f.X) - sX(P.X)) * p, Y = y_(P.Y - 262) + (y_(f.Y) - y_(P.Y - 262)) * p; x.globalAlpha = a; wkM(f.i, f.t > .16, X, Y + (f.t > .16 ? (f.t - .16) * 60 : 0), f.t > .16 ? 190 + 60 * Math.max(0, 1 - (f.t - .16) * 5) : 110); x.globalAlpha = 1; } }
}
