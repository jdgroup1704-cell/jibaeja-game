'use strict';
/* 더 세지는 길: 합성, 옵션 바꾸기, 기술 반응, 판 공략, 추천, 업적, 좋은 것을 얻었을 때의 연출 */

/* ── 합성: 가방의 같은 등급 셋 → 한 등급 위 하나. 부위와 색은 셋 가운데 가장 센 것을 따른다 ── */
const mrgL = () => { const B = {}; S.bag.forEach(g => (B[g.g] = B[g.g] || []).push(g)); return B; }, mrgN = () => Object.entries(mrgL()).reduce((s, [k, L]) => s + (k < 10 ? L.length / 3 | 0 : 0), 0);
function mergeRun() {
  const out = []; let guard = 0;
  while (mrgN() && guard++ < 40) {
    const B = mrgL(), g = +Object.keys(B).filter(k => B[k].length >= 3 && k < 10).sort((a, b) => a - b)[0], T = B[g].sort((a, b) => b.p - a.p).slice(0, 3); S.bag = S.bag.filter(q => !T.includes(q));
    const st = Math.max(...T.map(q => q.st || 1)), n = { s: T[0].s, e: T[0].e, g: g + 1, p: Math.round((5 + 1.6 * st) * GR[g + 1].m * rnd(.96, 1.1)), st, o: opRoll(g + 1) }, o = S.eq[n.s]; S.mgN = (S.mgN || 0) + 1; S.mxg = Math.max(S.mxg || 0, n.g);
    if (starUp(o, n)) { n.st_ = 1; n.up = 1; } else if (better(o, n)) { S.eq[n.s] = n; if (o) S.bag.push(o); n.up = 1; } else S.bag.push(n); out.push(n);
  }
  return out;
}
function mergeAll() {
  if (!mrgN()) return snd('no', .3), toast('같은 등급 장비 셋이 있어야 합쳐져요');
  const d0 = C.pw, out = mergeRun(); calc(); save(); UI.w = { L: out.slice(-10), n: out.length, d: C.pw - d0, b: 0, k: -1, mg: 1 }; open('pull'); snd('open', .6);
}
/* ── 옵션 바꾸기: 빛가루로 그 장비의 옵션을 모두 새로 뽑는다 ── */
const orc = g => 3 + 3 * g;
function opRe(s) { const g = S.eq[s]; if (!g || !g.o || !g.o.length) return; const c = orc(g.g); if (S.dust < c) return snd('no', .3), toast('빛가루가 ' + (c - S.dust) + '개 모자라요'); const d = pwUp(() => { S.dust -= c; g.o = opRoll(g.g); }); snd('up', .5, 1.2); UI.flash = .3; toast('옵션이 바뀌었어요! 전투력 ' + (d >= 0 ? '▲ ' : '▼ ') + fmt(Math.abs(d))); }

/* ── 기술 반응: 색이 다른 기술을 4초 안에 이어 쓰면 터진다. [이름, 글자 색, 세기, 1이면 가장 센 적 하나] ── */
const RXN = { '01': ['감전!', 1, 300, 0], '02': ['녹임!', 2, 1100, 1], '12': ['폭발!', 2, 420, 0] }; let RXV = 1;
function react(el, lv) {
  const p = G.le, t0 = G.lt; G.le = el; G.lt = G.t; if (p === undefined || p === el || G.t - t0 > 4 || G.t < t0) return; const k = '' + Math.min(p, el) + Math.max(p, el), [n, c, v, one] = RXN[k];
  later(.7, () => afterShow(() => {
    const L = alive(); if (!L.length || G.st !== 'fight') return; const T = one ? [L.slice().sort((a, b) => b.hp - a.hp)[0]] : L; S.rxN = (S.rxN || 0) + 1; G.rx = { n, c, t: 1.1 }; snd(c === 1 ? 'bolt' : 'boom', .45, 1.2); G.shake = Math.max(G.shake, one ? 26 : 16);
    T.forEach((m, i) => { const X = m.X + m.kx, Y = m.Y; if (k === '01') { cel('bolt', X, Y + 16, 200, { l: .4, hk: 1.4 }); if (i) FX.push({ k: 'arc', X0: T[i - 1].X + T[i - 1].kx, Y0: T[i - 1].Y - T[i - 1].h * .5, X1: X, Y1: Y - m.h * .5, l: .3, m: .3, s: rnd(1, 99) }); if (!m.boss && !m.sig) stn(m, .5); } else if (k === '02') { cel('ice', X - 40, Y + 16, 260, { l: .5 }); cel('fire', X + 40, Y + 16, 300, { l: .55 }); FX.push({ k: 'ring', X, Y: Y - m.h * .4, r: 300, c: '#ffffff', l: .4, m: .4 }); } else { cel('fire', X, Y + 16, 230, { l: .45 }); bits(1, X, Y - m.h * .5, 5, .8, .8); } dmg(m, v * RXV * C.sk * lv, 1); });
    if (!S.rxT && S.best > 5 && HN() && !UI.p && !UI.s) { S.rxT = 1; toast('색이 다른 기술을 이어 쓰면 터져요: ' + n); }
  }));
}

/* ── 판 공략: 판 종류에 어울리는 친구와 기술 ── */
const KTIP = { N: '고르게 데려가면 돼요', R: '떼로 와요. 떼에 강한 친구와 넓게 때리는 기술로', S: '30초를 버텨요. 지켜 주는 친구가 있으면 든든해요', E: '정예는 단단해요. 대장에 강한 친구를 섞어요', D: '대장이 둘! 대장에 강한 친구 둘이 좋아요', B: '보스는 대장에 강한 친구와 한 놈만 패는 기술로', W: '관문은 세요. 강화하고 대장에 강한 친구로', T: '시간 안에 많이 때려요. 떼에 강한 친구가 좋아요' };
const gdTeam = st => { if (!S.tm) return []; const keep = S.tm.slice(); tmAuto(KRO[kd(st)]); const T = S.tm.slice(); S.tm = keep; return T; };
function gdSkills(st) { const boss = 'BWD'.includes(kd(st)) ? 1 : 0, fit = id => (SKW[id] ? 1 : 0) === boss ? 1 : 0; return S.skh.filter(id => SKD[id][1] < allies()).sort((a, b) => fit(b) - fit(a) || SKG(b) - SKG(a) || skL(b) - skL(a)).slice(0, slN()); }
function gdFit(st) { const K = gdSkills(st); for (let i = 0; i < slN(); i++) S.sks[i] = K[i] === undefined ? -1 : K[i]; if (S.tm) S.tm = gdTeam(st); S.gdH = 0; skSync(); if (HN()) tmSet(); calc(); save(); UI.s = ''; snd('eq', .6); UI.flash = .3; toast('이번 판에 맞게 바꿨어요!'); }

/* ── 추천: 지금 하면 세지는 일, 크게 세지는 순서로 ── */
function tipL() {
  const L = [], pgo = p => () => { UI.s = ''; UI.p = p; UI.t = 0; }, add = (i, t, d, f) => L.push([i, t, d, f]);
  const b = S.bag.find(g => better(S.eq[g.s], g)); if (b) add('gear', '더 좋은 장비 끼기', GR[b.g].n + ' ' + GSL[b.s] + (jong(GSL[b.s]) ? '이' : '가') + ' 가방에 있어요', pgo('gear'));
  if (canUp()) { const k = upBest(); add(k || 'up', '강화하기', k ? UP[k].n + '부터 올리면 가장 많이 세져요' : '금화가 모였어요', pgo('up')); }
  const shop = () => { UI.s = ''; UI.p = 'shop'; UI.sh = 0; UI.t = 0; }; if (S.gf !== TD()) add('gift', '공짜 뽑기', '하루 한 번 장비를 공짜로 뽑아요', shop); else if (S.dia >= GC * 10) add('gift', '장비 열 번 뽑기', '다이아 ' + GC * 10 + '개가 모였어요', shop);
  if (mrgN()) add('gear', '장비 합성', '같은 등급 셋을 합쳐 한 등급 위로', pgo('gear'));
  const sk = S.sks.filter(v => v >= 0 && S.sp >= skC(v))[0]; if (sk !== undefined) add('sk', '기술 키우기', SKD[sk][0] + (jong(SKD[sk][0]) ? '을 ' : '를 ') + (skL(sk) + 1) + '단계로', pgo('skill'));
  if (S.sks.some((v, i) => i < slN() && !(v >= 0)) && S.skh.some(id => !S.sks.includes(id))) add('sk', '빈 칸에 기술 끼우기', '배운 기술이 쉬고 있어요', pgo('skill'));
  if (S.dust >= Math.min(...S.sl.map((_, i) => slc(i)))) add('gear', '광채 올리기', '빛가루가 모였어요. 장비를 바꿔도 남아요', pgo('gear'));
  if (S.best > 3) { if (brOk()) add('dex', '친구 빌리기', '다른 기사의 친구와 30분 같이 싸워요', pgo('dex')); if (advOk()) add('r6', '모험 떠나기', '던전 열쇠가 남았어요', pgo('adv')); if (trLeft() > 0) add('kB', '주간 시련', '오늘 ' + trLeft() + '번 남았어요', () => { CP.tab = 'tr'; pgo('comp')(); }); }
  if (qyDot()) { add('r8', '오늘의 사냥', QYD[qyK(qyDay())][0] + '에 맞는 친구를 태워요', () => { UI.s = ''; qyOpen(); }); if (S.fm) L.unshift(L.pop()); }
  if (jobT() && !S.job) add('sk', '전직하기', '얼음, 번개, 불 가운데 하나를 골라요', pgo('job'));
  return L;
}
const tipHot = () => S.fm && qyDot() || achOk() || S.gdH === S.best || mrgN() > 0 || S.bag.some(g => { const o = S.eq[g.s]; return !o || g.p > o.p; });

/* ── 업적: 처음부터 끝까지 이어지는 목표. 다이아를 받는다 ── */
const ACH = [['st', '판 깨기', [5, 10, 20, 30, 50, 80, 120, 160, 200]], ['fr', '친구 모으기', [3, 6, 9, 12, 15, 17]], ['au', '금빛 친구', [1, 3, 6, 10, 17]], ['sk', '기술 배우기', [5, 8, 12, 16, 20, 23]], ['mg', '장비 합성', [1, 5, 20, 60, 150]], ['gr', '높은 등급 장비', [2, 4, 5, 6, 7, 8]], ['rx', '기술 반응', [10, 100, 500, 2000]], ['mn', '기술 직접 쓰기', [10, 100, 500, 2000]], ['pf', '완벽하게 빼앗기', [5, 30, 100, 400]], ['br', '친구 빌리기', [1, 5, 15, 40]]];
const achV = k => ({ st: S.best - 1, fr: ownL().length, au: auN(), sk: (S.skh || []).length, mg: S.mgN || 0, gr: S.mxg || 0, rx: S.rxN || 0, mn: S.mnN || 0, pf: S.pfN || 0, br: S.brN || 0 })[k], achT = k => (S.ach || {})[k] || 0, achOk = () => ACH.some(([k, , T]) => achT(k) < T.length && achV(k) >= T[achT(k)]);
function achGet(k) { const A = ACH.find(a => a[0] === k), t = achT(k); if (t >= A[2].length || achV(k) < A[2][t]) return snd('no', .3); S.ach = S.ach || {}; S.ach[k] = t + 1; const d = 10 + 10 * t; S.dia += d; save(); snd('win', .5); UI.flash = .4; toast('다이아 ' + d + '개를 받았어요!'); }

/* 모두 받기(12-24 19:18 「일괄받기도 없고」): 받을 수 있는 업적을 한 번에 */
const achCan = () => ACH.some(([k, , T]) => achT(k) < T.length && achV(k) >= T[achT(k)]);
function achAll() { let d = 0, n = 0; S.ach = S.ach || {}; ACH.forEach(([k, , T]) => { let t = achT(k); while (t < T.length && achV(k) >= T[t]) { d += 10 + 10 * t; S.ach[k] = ++t; n++; } }); if (!n) return snd('no', .3), toast('아직 받을 업적이 없어요'); S.dia += d; save(); snd('win', .5); UI.flash = .4; toast('업적 ' + n + '개, 다이아 ' + d + '개를 받았어요!'); }
/* ── 싸움 화면 위: 반응 이름과 좋은 장비를 얻은 순간 ── */
/* 36판: 반응 글씨(「폭발!」)가 적의 붉은 이름표를 덮으면 그 위로 비킨다: 나를 노리는 것이 먼저 읽혀야 한다 */
const rxY = () => { let y = BY + (P.Y - 330) * BS; const X = cl(sX(P.X) + 40, 220, W - 220); for (let k = 0; k < 2; k++) for (const m of MO) if (m.hp > 0 && m.bx !== undefined && (m.nm > 0 || m.sig)) { const Y = BY + (Math.max(m.by - (m.boss ? 40 : 58), 560) - 22) * BS; if (Math.abs(sX(m.bx) - X) < 290 && Math.abs(Y - y) < 74) y = Y - 78; } return Math.max(y, H * .2); };
function growHud() {
  const r = G.rx; if (r && !r.q) { const o = S.rxs = S.rxs || {}; r.q = !nt() || (o[r.n] = (o[r.n] || 0) + 1) > 2 ? 2 : 1; } if (r && r.q < 2 && !UI.p && !UI.s && !shHid() && !G.nm) { const a = Math.min(1, r.t * 4), z = 1 + .9 * Math.max(0, (r.t - .95) * 6); x.globalAlpha = a; const bs = MO.some(m => m.boss && m.hp > 0);   /* 39판: 보스가 있으면 작게, 기사 왼쪽 위로(챗GPT 눈 가린 시험: 「폭발! 글씨가 보스의 공격을 가린다」) */ at(cl(sX(P.X) + (bs ? -96 : 40), bs ? 150 : 220, W - 220), bs ? BY + (P.Y + 84) * BS : rxY(), bs ? .5 + z * .5 : z, () => tb(r.n, 0, 0, bs ? 46 : 66, FC[r.c], 'center', 400, NAVY)); x.globalAlpha = 1; }
  const lt = G.loot; if (lt && !(lt.it.g < 2 && (lt.sh = lt.sh || (tn3('lt') ? 1 : 2)) > 1) && !UI.p && !UI.s && !G.cut && !G.bossIn && !G.swu) {   /* 33판: 검이 자란 카드가 떠 있는 동안에는 장비 카드를 그 뒤로 미룬다(12-25 관문에서 찾음: 두 카드가 겹쳐 그려졌다) */
    const p = lt.t, a = Math.min(1, p * 6, (2.6 - p) * 3), c = GR[lt.it.g].c, Y0 = H * .41, z = 1 + 1.2 * Math.max(0, 1 - p * 5); if (a <= 0) return;
    x.globalAlpha = a * .6; x.fillStyle = '#060a34'; x.fillRect(0, Y0 - 150, W, 300); x.save(); x.beginPath(); x.rect(0, Y0 - 150, W, 300); x.clip(); rays(W / 2 - 190, Y0, c, .3 * a); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * .8; x.drawImage(glow(c), W / 2 - 480, Y0 - 290, 580, 580); x.restore(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a;
    at(W / 2 - 190, Y0, z, () => box(lt.it, -95, -95, 190)); tb(GR[lt.it.g].n + ' 장비!', W / 2 + 120, Y0 - 52, 62, c, 'center', 420); tl(GSL[lt.it.s] + '  ' + GST[lt.it.s] + ' +' + fmt(lt.it.p) + '%', W / 2 + 120, Y0 + 10, 32, '#fff', 'center', 420); (lt.it.o || []).slice(0, 2).forEach((q, i) => tl(opT(q), W / 2 + 120, Y0 + 50 + i * 36, 28, OPC[q[0]], 'center', 420)); if (!(lt.it.o || []).length) tl(lt.up ? '바로 꼈어요 ▲' : '가방에 넣었어요', W / 2 + 120, Y0 + 56, 28, lt.up ? GRN : SKY, 'center', 420); x.globalAlpha = 1;
  }
}

/* ── 업적: 전리품 방(77판) ── 76판까지는 똑같은 줄 열 개에 「받기」가 줄마다 하나씩인 표였다.
   선반 셋에 전리품 열 개. 물건을 누르면 받는다. 아직 못 채운 것은 돌빛, 받을 수 있는 것은 제 색으로 한 번 튀어 오르고 가만히 있는다(계속 흔들면 거슬린다)
   친구 둘은 정말 내가 빼앗은 친구가 선다 */
const ACP = [[240, 0], [515, 0], [788, 0], [179, 1], [400, 1], [627, 1], [848, 1], [238, 2], [515, 2], [790, 2]], ACY = [662, 976, 1322], ACO = ['st', 'fr', 'au', 'sk', 'mg', 'gr', 'rx', 'mn', 'pf', 'br'];
const ACI = { st: 'crown', sk: 'r9', mg: 'up', gr: 'gear', rx: 'gem1', mn: 'fist', pf: 'grab', br: 'mshd' }, ACH2 = { st: ['판을 ', '판까지 깨면'], fr: ['친구를 ', '마리 모으면'], au: ['금빛 친구를 ', '마리 모으면'], sk: ['기술을 ', '개 배우면'], mg: ['장비를 ', '번 합성하면'], gr: 0, rx: ['색이 다른 기술을 ', '번 이으면'], mn: ['기술을 직접 ', '번 쓰면'], pf: ['완벽하게 ', '번 빼앗으면'], br: ['친구를 ', '번 빌리면'] };
/* 돌빛 전리품: 색만 빼고 밝은 돌로. 물건마다 한 번만 만든다 */
const ACS = {}, acStone = n => { const [im, r] = PT(n); return ACS[n] && ACS[n].im === im ? ACS[n] : (ACS[n] = Object.assign(mk(r[2], r[3], g => { const d = () => g.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); d(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, r[2], r[3]); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .42; g.fillStyle = '#c9d2e6'; g.fillRect(0, 0, r[2], r[3]); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; d(); }), { im })); };
function acPic(k, X, Y, s, st) {   /* Y 는 물건의 발 */
  if (k === 'fr' || k === 'au') { const L = ownL(), id = k === 'au' ? L.find(v => isAu(v)) || L[0] || 'slime' : L.filter(v => !isAu(v)).sort((a, b) => rank(b) - rank(a))[0] || L[0] || 'gobl'; x.save(); if (st) x.globalAlpha = .5; ghost(id, X, Y - 10, s * .88, -1, st ? 0 : UI.t, 1, 1, k === 'au' ? 1 : 0, 1); x.restore(); x.globalAlpha = 1; return; }
  if (!st) return ic(ACI[k], X, Y - s * .5, s); const c = acStone(ACI[k]), q = s / Math.max(c.width, c.height); x.drawImage(c, X - c.width * q / 2, Y - s * .5 - c.height * q / 2, c.width * q, c.height * q);
}
/* 긴 화면에서는 선반 사이의 휘장만 늘린다: 둥근 창과 선반과 글 자리는 찌그러지지 않고, 전리품은 그만큼 커진다. [그림 줄, 남는 높이의 몫] */
/* 79판: 은 고리 벽감 열. 긴 화면에서는 벽돌뿐인 줄만 늘린다 */
const ACR = [[0, 426, 0], [426, 456, .28], [456, 774, 0], [774, 806, .26], [806, 1084, 0], [1084, 1112, .26], [1112, 1395, 0], [1395, 1536, .2]];
function acRoom() {
  if (window.__REC) __REC.push(['room', 'ach', RMS.ach]); const k = Math.max(.6, Math.min((W - 20) / 1000, (H - 190) / 1400)), lo = Math.max(0, 198 - 136 * k), ex = Math.max(0, H + 8 - 1536 * k - lo), ox = (W - 1024 * k) / 2, im = rmImg(RMS.ach), P_ = []; let y = 0;
  x.fillStyle = RMC[RMS.ach]; x.fillRect(0, 0, W, H); for (const [a, b, q] of ACR) { const h = (b - a) * k + ex * q + (b > 1535 ? lo : 0); P_.push([a, y, h / (b - a)]); if (im) { x.drawImage(im, 0, a, 1024, b - a, ox, y, 1024 * k, h + 1); if (ox > 0) { const w = Math.min(1024, ox / k + 1); for (const s of [0, 1]) { x.save(); x.translate(s ? ox + 1024 * k - 1 : ox + 1, 0); x.scale(-1, 1); x.drawImage(im, s ? 1024 - w : 0, a, w, b - a, s ? -w * k : 0, y, w * k, h + 1); x.restore(); } } } y += h; }
  return { k, X: v => ox + v * k, Y: v => { let q = P_[0]; for (const p of P_) if (p[0] <= v) q = p; return q[1] + (v - q[0]) * q[2]; } };
}
function scAch(T) {
  const { X, Y, k } = acRoom(), can = achCan(); HIT = []; tb('전리품', X(515), Math.max(T + 44, Y(240)), 56);
  ACO.forEach((id, i) => { const [ax, r] = ACP[i], A = ACH.find(a => a[0] === id), t = achT(id), v = achV(id), mx = t >= A[2].length, g = mx ? A[2][A[2].length - 1] : A[2][t], ok = !mx && v >= g, st = !ok && !t, cx = X(ax), fy = Y(ACY[r]), s = (r === 1 ? 154 : 184) * k, u = cl((UI.t - .2 - i * .05) / .4), gt = UI.acG && UI.acG[0] === id ? UI.t - UI.acG[1] : 9, hop = ok && u < 1 && gt > 1 ? Math.sin(u * Math.PI) * 34 : gt < .4 ? Math.sin(gt / .4 * Math.PI) * 46 : 0, w = (r === 1 ? 216 : 226) * k, py = Y([701, 1014, 1364][r]);
    shadow(cx, fy - 2, s * .36, .26); at(cx, fy - hop, prS('ac' + id, .92), () => { acPic(id, 0, 0, s, st); });
    tb(mx ? '모두' : Math.min(v, g) + ' / ' + g, cx, py, 31, ok || mx ? GRN : '#fff', 'center', 124 * k); tb(A[1], cx, py + 48 * k, 32, '#fff', 'center', w - 8);
    /* 받은 만큼 별이 붙는다: 돌빛(아직) / 제 색과 다이아(받을 것) / 제 색과 별(내 것) */
    if (t) { const q = gt < .5 ? 1 + 1.1 * (1 - gt / .5) : 1; at(cx - s * .5, fy - 14, q, () => { ic('star', 0, 0, 66); tb('' + t, 0, 4, 31, '#fff', 'center', 40); }); }
    if (ok) { const dx = Math.min(cx + s * .4, W - 72), dy = fy - s * 1.06 - hop; dia(dx - 8, dy, 21); tb('' + (10 + 10 * t), dx + 18, dy + 1, 36, '#fff', 'left', 90); }
    hit('ac' + id, cx - w / 2, fy - s, w, s + 130 * k, () => { if (ok) { UI.acG = [id, UI.t]; UI.acT = ''; return achGet(id); } snd('tap', .3); const q = ACH2[id]; UI.acT = mx ? '이 전리품은 다 채웠어요' : q ? q[0] + g + q[1] + ' 다이아 ' + (10 + 10 * t) + '개' : GR[g].n + ' 장비를 얻으면 다이아 ' + (10 + 10 * t) + '개'; }); });
  const by = H - 170; tb(UI.acT || (can ? '다이아가 뜬 것을 눌러 받아요' : '전리품을 누르면 무엇을 하면 되는지 알려 줘요'), X(515), Y(382), 34, UI.acT ? '#fff' : YE, 'center', 640 * k);
  bt('k1', can ? 'red' : 'gray', W / 2 - 330, by, 316, 128, '모두 받기', achAll, { z: 44, pulse: can }); bt('k0', 'gray', W / 2 + 14, by, 316, 128, '닫기', () => { UI.s = 'tips'; UI.t = 9; UI.acT = ''; snd('tap', .3); }, { z: 44 });
}
/* ── 창들 ── */
function growSheets() {
  if (UI.s === 'tips') scTips(Math.max(18, H * .012));
  if (UI.s === 'guide') {
    const st = UI.gs || CUR(), k = kd(st), R = RG[RI(st)], E = [...new Set((isB(st) ? [bossOf(st)] : []).concat(R.pool[0], R.pool[1], R.pool[2]))].slice(0, 6), T = gdTeam(st), K = gdSkills(st);
    sheet(SN_(st) + ' 공략', 1010, (X, Y, w) => {
      ic('k' + k, X + 86, Y + 34, 96); tb(KDN[k][0], X + 150, Y + 12, 44, YE, 'left'); tl(KDN[k][1], X + 150, Y + 60, 30, '#dbe8ff', 'left', w - 200); const lab = (t, y) => tb(t, X + 40, y, 32, SKY, 'left');
      lab('나오는 적', Y + 122); E.forEach((id, i) => { const cx = X + 86 + i * 110, cy = Y + 196; x.drawImage(icon(id), cx - 48, cy - 48, 96, 96);  });
      lab('어울리는 친구', Y + 290); T.forEach((id, i) => { const cx = X + 130 + i * 220, cy = Y + 362; x.drawImage(icon(id, 60, isAu(id)), cx - 50, cy - 50, 100, 100); tl(MRN[MRL[id]], cx, cy + 68, 25, MRC[MRL[id]], 'center', 200); }); if (!T.length) tl('아직 친구가 없어요. 빛나는 적을 빼앗아요', W / 2, Y + 366, 28, '#a9bdf0', 'center');
      lab('어울리는 기술', Y + 478); K.forEach((id, i) => skIc(id, X + 86 + i * 110, Y + 552, 46));
      sl('row', X + 30, Y + 622, w - 60, 96); tl(KTIP[k], W / 2, Y + 670, 30, '#fff', 'center', w - 110);
    }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }], ['이대로 맞추기', 'red', () => gdFit(st), 1]]);
  }
  if (UI.s === 'ach') scAch(Math.max(18, H * .012));
}
