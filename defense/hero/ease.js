'use strict';
/* ── 편하게 해 주는 것(29판): 세팅 저장 셋, 가방 저절로 합성, 진 까닭 한 줄 ── */

/* 세팅 저장: 친구 셋과 기술 칸을 세 군데에 담아 두고 한 번에 바꾼다(다른 게임의 프리셋). 판마다 저절로 바꾸지는 않는다: 고르는 재미는 남긴다 */
const STN = ['첫째 세팅', '둘째 세팅', '셋째 세팅'], setD = () => S.sv || (S.sv = [null, null, null]);
const setSame = i => { const q = setD()[i]; return !!q && q.tm.join() === (S.tm || []).join() && q.sks.join() === S.sks.join(); };
function setSave(i) { setD()[i] = { tm: (S.tm || []).slice(), sks: S.sks.slice() }; save(); snd('eq', .5); UI.flash = .3; toast(STN[i] + '에 담았어요'); }
function setUse(i) {
  const q = setD()[i]; if (!q) return snd('no', .3), toast('먼저 지금 친구와 기술을 담아요'); if (setSame(i)) return snd('tap', .3), toast('지금 쓰고 있어요');
  const tm = q.tm.filter(owned); if (tm.length) S.tm = tm.slice(0, 3); const n = slN(); S.sks = S.sks.map((_, k) => k < n && q.sks[k] >= 0 && S.skh.includes(q.sks[k]) ? q.sks[k] : -1);
  const off = S.tmA; S.tmA = 0; S.gdH = 0; skSync(); if (HN()) tmSet(); calc(); save(); snd('eq', .6); UI.flash = .3; toast(STN[i] + '으로 바꿨어요' + (off ? '. 알아서 고르기는 껐어요' : ''));
}
const setBtn = T => rb('sets', 'p_set', W - 64, T + 140, 42, () => { snd('tap', .3); open('sets'); });

/* 가방 저절로 합성: 같은 등급 셋이 모이면 바로 합친다. 안 눌러도 재료가 녹아 없어지지 않게(방치형). 장비 화면에서 끄고 켠다 */
const amgOn = () => S.amg !== 0;
function autoMerge() {
  if (!amgOn() || !mrgN()) return 0; const out = mergeRun(), b = out.slice().sort((a, c) => c.g - a.g)[0]; calc();
  if (b && (b.g >= 4 || b.up) && !(G.loot && G.loot.it.g >= b.g)) G.loot = { it: b, t: 0, up: b.up, mg: 1 }; return out.length;
}
function amgTog() { S.amg = amgOn() ? 0 : 1; save(); snd('tap', .4); if (amgOn()) { const n = mrgN() ? mergeRun().length : 0; calc(); save(); toast(n ? '저절로 합성을 켰어요. 바로 ' + n + '번 합쳤어요' : '같은 등급 셋이 모이면 저절로 합쳐요'); } else toast('이제 「모두 합성」을 눌러야 합쳐져요'); }

/* 진 까닭: 누구에게, 큰 한 방에 얼마나 맞았는지 모아 두었다가 한 줄로 알려 준다 */
function whyAdd(v, m, big) { if (!(v > 0)) return; const h = G.hb || (G.hb = { t: 0, b: 0, by: {} }), id = m && m.id || '?'; h.t += v; if (big) h.b += v; h.by[id] = (h.by[id] || 0) + v; }
function whySet() { const h = G.hb; if (!h || !h.t) return S.why = null; const [id, v] = Object.entries(h.by).sort((a, b) => b[1] - a[1])[0]; S.why = { id, p: Math.round(v / h.t * 100), b: Math.round(h.b / h.t * 100), st: S.st }; }
/* [까닭, 처방, 처방 단추 글, 처방] 처방은 셋 가운데 가장 먼저 맞는 것: 친구가 판에 안 맞음 → 큰 한 방에 많이 맞음 → 힘이 모자람 */
function whyT() {
  const w = S.why; if (!w) return null; const st = w.st, n = MNAME[w.id] || '적', a = n + '에게 가장 많이 맞았어요 (' + w.p + '%)', mis = S.tm && gdTeam(st).some(id => !S.tm.includes(id));
  if (mis) return [a, '이 판에는 다른 친구가 어울려요', '공략', () => { UI.gs = st; open('guide'); }];
  if (w.b >= 45) return [a, '큰 한 방이 아팠어요. 빛날 때 빼앗으면 끊겨요', '', null];
  return [a, C.pw < recS(st) ? '힘이 모자라요. 강화가 먼저예요' : '체력을 올리면 더 버텨요', '강화', () => home('up')];
}

function easeSheets() {
  if (UI.s !== 'sets') return; const D = setD();
  sheet('세팅', 292 + 3 * 212, (X, Y, w) => {
    D.forEach((q, i) => {
      const y = Y - 8 + i * 212, on = setSame(i); sl('row', X + 24, y, w - 48, 200); tb(STN[i], X + 54, y + 48, 36, on ? YE : '#fff', 'left'); if (on) tl('쓰는 중', X + 232, y + 50, 27, GRN, 'left');
      bt('su' + i, q && !on ? 'red' : 'gray', X + w - 372, y + 12, 172, 76, '바꾸기', () => setUse(i), { z: 32 }); bt('ss' + i, 'blue', X + w - 192, y + 12, 148, 76, '담기', () => setSave(i), { z: 32 });
      if (!q) return tl('비어 있어요. 지금 친구와 기술을 담아 봐요', X + 54, y + 142, 28, '#a9c0ee', 'left', w - 110);
      q.tm.forEach((id, k) => x.drawImage(icon(id, 60, isAu(id)), X + 48 + k * 82, y + 102, 76, 76)); q.sks.forEach((id, k) => { const cx = X + 344 + k * 62, cy = y + 140; if (id >= 0) skIc(id, cx, cy, 28); else { x.globalAlpha = .5; gd('round', cx - 26, cy - 26, 52, 52); x.globalAlpha = 1; } });
    });
  }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]);
}
