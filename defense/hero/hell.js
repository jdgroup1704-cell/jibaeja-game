'use strict';
/* ── 49판: 지옥의 땅 (101판부터) ──
   45판부터 지옥은 규칙 둘이 따로 놀았다. 이제 둘이 서로 만난다. 챗GPT와 정함: 악몽은 익숙한 땅이 변한 어두운 밤, 지옥은 땅 자체가 무너진 밝은 낮. 색이 아니라 장소의 모양을 바꾼다(art/hbg*.jpg).
   다섯 가지 모두 「빼앗으면 뒤집힌다」는 우리 규칙을 지킨다 */
const HLN = ['묘비 성', '얼음 감옥', '불타는 대장간', '깨진 수정 틈', '끊어진 하늘다리'];
const HLR = [['무덤 불', '쓰러진 적이 불붙은 채 일어나요', '빼앗으면 무덤 불이 한꺼번에 터져요'], ['거울 얼음', '얼음 거울에 비친 가짜가 섞여 있어요', '진짜를 빼앗으면 거울이 모두 깨져요'], ['불사슬', '불이 사슬을 타고 옆으로 달려요', '빼앗으면 불이 거꾸로 달려가요'], ['그림자 무덤', '쓰러지면 그림자를 삼키고 일어나요', '빼앗으면 그림자가 사라져요'], ['갇힌 번개', '얼음 껍질 안에 번개가 갇혀 있어요', '껍질이 깨지면 번개가 적에게 가요']];
let HLO = 1;   /* 0 이면 48판의 지옥(견주기) */
const hl_ = () => HLO && nmT_() >= 2, hlK = () => hl_() ? RI(S.st) : -1, hlBg = st => { if (!HLO || NMT(st) < 2) return null; const k = 'h' + RG[RI(st)].bg; if (!IM[k]) { hlLoad(); return null; } return IM[k]; };
function hlLoad() { for (const r of RG) { const k = 'h' + r.bg; if (!IM[k] && !LDN_[k]) { LDN_[k] = 1; load(k, 'art/' + k + '.jpg').catch(() => { LDN_[k] = 0; }); } } }
const hlNear = (m, n, f = () => 1) => alive().filter(o => o !== m && !o.gold && Math.abs(o.ox) < 5 && f(o)).sort((a, b) => Math.hypot(a.X - m.X, a.Y - m.Y) - Math.hypot(b.X - m.X, b.Y - m.Y)).slice(0, n);
/* 파도가 설 때: 거울 얼음의 가짜는 껍질을 두른 반투명한 얼음 */
function hlWave() { if (hlK() === 1) MO.forEach(m => { if (m.sd) m.mi = 1; }); }
/* 쓰러질 때. 참을 돌려주면 악몽의 되살아나기를 대신한다 */
function hlRise(m) {
  if (hlK() !== 3 || !m.nr || m.tk) return 0; const s = alive().find(o => o.sd); if (!s) return 1; const X0 = s.X + s.kx, Y0 = s.Y - s.h * .5; s.gone = 1; s.hp = 0; s.dead = 9; s.tk = 1; for (let i = 0; i < 7; i++) FX.push({ k: 'crs', X0: X0 + rnd(-30, 30), Y0: Y0 + rnd(-40, 40), b: rnd(-90, 90), h: rnd(30, 90), r: rnd(20, 30), d: i * .03, l: .34, m: .34 }); snd('mon', .35, .6); return 0; }
/* 되살아난 몸: 무덤 불이면 불이 붙어 있다 */
function hlBorn(s) { if (hlK() === 0) { s.nfb = 1; s.dm *= 1.1; } }
/* 불이 옮겨 갈 때: 불사슬이면 둘에게, 사슬을 타고 */
const hlFire = () => hlK() === 2 ? 2 : 1;
/* 껍질이 깨질 때: 갇힌 번개가 둘레의 적 둘에게 */
function hlCrack(m) { if (hlK() !== 4) return; const X = m.X + m.kx, Y = m.Y - m.h * .5, L = hlNear(m, 2).concat([]); if (!L.length) return; snd('bolt', .4, 1.1); L.forEach((o, i) => later(.05 + i * .06, () => { if (o.hp <= 0) return; FX.push({ k: 'arc', X0: X, Y0: Y, X1: o.X + o.kx, Y1: o.Y - o.h * .5, l: .34, m: .34, s: rnd(1, 99) }); cel('bolt', o.X + o.kx, o.Y + 12, 180, { l: .36 }); NLK = 1; try { dmg(o, o.max * (o.boss ? .012 : .07), 1, 0, 1); } finally { NLK = 0; } })); }
/* 빼앗는 순간 */
function hlSteal(m) {
  const k = hlK(); if (k < 0) return 0; const X = m.X + m.kx, Y = m.Y - m.h * .5;
  if (k === 0) { const L = alive().filter(o => o !== m && (o.nfb || o.gh)); L.forEach((o, i) => later(.3 + i * .1, () => { if (o.hp <= 0) return; boomAt(o.X + o.kx, o.Y - o.h * .5, 210, '#9be03a', .34); cel('fire', o.X + o.kx, o.Y + 16, 300, { l: .5 }); dmg(o, o.max * (o.boss ? .03 : .3), 1, 0, 1); })); if (L.length) { later(.3, () => { snd('boom', .6, .9); say('무덤 불이 펑!', .8, '#d8ff8a', 1.1); G.shake = Math.max(G.shake, 28); }); return 1; } }
  if (k === 2) { const L = hlNear(m, 6); let px = X, py = Y; L.forEach((o, i) => later(.2 + i * .09, () => { const ox = o.X + o.kx, oy = o.Y - o.h * .5; FX.push({ k: 'lance', el: 2, X0: px, Y0: py, X1: ox, Y1: oy, l: .26, m: .26 }); px = ox; py = oy; if (o.hp <= 0) return; cel('fire', ox, o.Y + 14, 260, { l: .45 }); o.nfb = 0; NLK = 1; try { dmg(o, o.max * (o.boss ? .02 : .1), 1, 0, 1); } finally { NLK = 0; } })); if (L.length) { later(.2, () => { snd('boom', .5, 1.1); say('불이 거꾸로!', .8, '#ffb45a', 1.1); G.shake = Math.max(G.shake, 24); }); return 1; } }
  return 0;
}
/* 빼앗았을 때 그림자의 끝: 거울은 깨지며 옆을 베고, 그림자 무덤은 사라진다(가짜까지 내 편이 되면 무엇을 얻었는지 헷갈린다: 챗GPT) */
function hlShade(L) {
  const k = hlK(); if (k !== 1 && k !== 3) return 0; L.forEach((o, i) => { const X = o.X + o.kx, Y = o.Y - o.h * .5; o.gone = 1; o.hp = 0; o.dead = 9; o.tk = 1; later(.2 + i * .1, () => { if (k === 1) { cel('ice', X, o.Y + 14, 240, { l: .45 }); bits(0, X, Y, 10, 1, 1); hlNear(o, 2).forEach(q => { FX.push({ k: 'lance', el: 0, X0: X, Y0: Y, X1: q.X + q.kx, Y1: q.Y - q.h * .5, l: .24, m: .24 }); dmg(q, q.max * (q.boss ? .02 : .16), 1, 0, 1); }); } else puff(X, o.Y, 6, 110, .7); }); });
  later(.25, () => { snd(k === 1 ? 'ice' : 'mon', .5, k === 1 ? 1 : .5); say(k === 1 ? '거울이 와장창!' : '그림자가 사라졌다!', .9, k === 1 ? '#d8f6ff' : '#e0c8ff', 1); G.shake = Math.max(G.shake, 20); }); return 1;
}
/* 덧그림: 거울 얼음의 가짜(각진 얼음판), 갇힌 번개(껍질 안의 지그재그) */
function hlDraw(m) {
  const k = hlK(); if (k < 0) return; const X = m.X + m.kx + (m.ox || 0), Y = m.Y, h = m.h;
  if (m.mi) { const w = h * 1.15; x.globalAlpha = .5; x.fillStyle = '#d8f8ff'; x.beginPath(); x.moveTo(X - w * .4, Y); x.lineTo(X - w * .5, Y - h * .8); x.lineTo(X - w * .1, Y - h * 1.2); x.lineTo(X + w * .42, Y - h * 1.02); x.lineTo(X + w * .5, Y - h * .2); x.lineTo(X + w * .3, Y + 6); x.closePath(); x.fill(); x.globalAlpha = 1; x.lineWidth = 6; x.strokeStyle = '#0f8ea0'; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(X - w * .3, Y - h * .35); x.lineTo(X - w * .06, Y - h * .92); x.moveTo(X - w * .14, Y - h * .28); x.lineTo(X + w * .06, Y - h * .74); x.stroke(); }
  if (k === 4 && m.ih > 0) { const s = Math.floor(G.t * 9) % 3, w = h * .5; x.lineJoin = 'miter'; for (const [lw, c] of [[13, NAVY], [6, '#ffe14a']]) { x.lineWidth = lw; x.strokeStyle = c; x.beginPath(); x.moveTo(X - w * .5 + s * 14, Y - h * .92); x.lineTo(X + w * .12 - s * 10, Y - h * .62); x.lineTo(X - w * .2 + s * 8, Y - h * .52); x.lineTo(X + w * .4 - s * 12, Y - h * .16); x.stroke(); } }
}
