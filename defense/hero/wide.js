'use strict';
/* ── 95판: 싸움터를 넓게 ──
   2027-01-01 17:12 대표님 「항상 틀에 갇히지 말고 큰 틀도 바꾸고 하란 말이야」. 잰 것(kit/wide95.py): 기사와 적이 화면 높이의 14%(1-3), 23%(2-2)만 쓰고 위쪽 절반은 배경이었다.
   땅을 끌어올리고, 기사는 가운데에, 적과 내 편은 위아래로 펼친다. 기사 크기는 그대로(10% 아래).
   싸움의 셈은 안 건드린다: 그리는 동안만 자리(Y)를 펼쳤다가 그리고 나면 되돌린다. 던전, 결투, 시련, 거인 싸움은 자기 틀이 있어 본편에만. 끄는 스위치 WDO = 0 */
let WDO = 1, WDQ = 0, WDA = 0; const WDU = .12, WDK = 1.55, WDT = 1.25, WDD = 120; /* 위로는 조금만(WDT): 1.7배로 똑같이 펼치니 내 편이 땅 뒤 나무 위에 섰다 */
const wdOn = () => WDO && typeof v3 === 'function' && v3() && stg() && !G.wq && !(typeof GT !== 'undefined' && GT) && G.st !== 'home';
/* 지금 그리는 자리로: 세계의 Y → 펼친 Y. 펼쳐 놓고 그리는 동안(WDA)에는 이미 옮겨져 있으니 그대로 */
const wdF = Y => WDQ > 0 ? Y + (GY + (Y - GY) * (Y < GY ? WDT : WDK) + WDD - Y) * WDQ : Y, wdU_ = () => H * WDU * cl((H - 1150) / 500, .45, 1) * WDQ, wdY = Y => WDA ? Y : wdF(Y), wdUp = () => WDA ? 0 : wdU_();
/* 발이 있는 것은 발로, 떠 있는 것(숫자, 효과)은 그 임자의 발만큼만 옮긴다: 높이까지 펼치면 숫자가 머리에서 떨어진다 */
let WDR = null;
/* 피해 숫자의 줄은 펼치기 전에 원래 자리에서 정한다(ui.js 의 숫자 그리기와 같은 셈). 그리면서 정하면 펼친 자리가 숫자에 남고, 싸움이 그것으로 겹침을 따져 난수 차례가 밀렸다(kit/rng95.py, leak95.py 로 찾음) */
function wdNum() {
  for (const n of NUM) {
    if (n.ln !== undefined || n.me || shHid() && (shNow() || !(G.mnT > G.t))) continue; const sq = snOn() >= 0 && (P.act && P.act.k === 'z' || FX.some(f => f.k === 'snf')); if ((sq || shBQ()) && !n.big) continue;
    const f = felLn(n); if (!f && (n.k || !(Math.abs(n.X - P.X) < 330 && n.Y > P.Y - 310 && n.Y < P.Y + 60))) continue; const u = NUM.filter(o => o !== n && o.ln >= 0 && o.t < .55).map(o => o.ln); let l = f; if (!f) n.by_ = P.Y - 305; if (felOn()) l = felRow(n, l); else while (l < 4 && u.includes(l)) l++; n.ln = l;
  }
}
function wdIn(f) {
  if (!(WDQ > 0) || WDA) return f(); if (f.wd) wdNum(); const A = [], D = new Set(), by = BY, set = (o, k, v) => { A.push([o, k, o[k]]); o[k] = v; }, sh = Y => wdF(Y) - Y, N_ = NUM.map(n => [n, n.me ? sh(P.Y) : n.m && typeof n.m.Y === 'number' ? sh(n.m.Y) : sh((n.Y || GY) + 170)]);
  const body = [P, ...MO, ...TN, ...TN.map(o => o.go), ...(typeof AR !== 'undefined' && AR ? AR : []), ...(P.trail || []), ...(typeof HD !== 'undefined' && HD ? HD : [])], air = [...FX, ...(typeof FELB !== 'undefined' ? FELB : []), ...(typeof FELC !== 'undefined' ? FELC : [])];
  for (const o of body) { if (!o || D.has(o)) continue; D.add(o); for (const k of ['Y', 'by']) if (typeof o[k] === 'number') set(o, k, wdF(o[k])); }
  for (const o of air) { if (!o || D.has(o)) continue; D.add(o); for (const k of ['Y', 'Y0', 'Y1']) if (typeof o[k] === 'number') set(o, k, o[k] + sh(o[k] + 90)); }
  for (const [n, d] of N_) if (!D.has(n) && typeof n.Y === 'number') { D.add(n); set(n, 'Y', n.Y + d); if (n.ln === undefined) set(n, 'ln', -1); else if (typeof n.by_ === 'number') set(n, 'by_', n.by_ + sh(P.Y)); }
  /* 기사가 아랫줄에 있으면 한 줄 더 아래(128)에 서는 친구의 발이 단추 쪽으로 내려갔다: 제가 섰던 자리와 단추 위 가운데 더 낮은 쪽까지만 */ { const L = (H - 590 - (by - wdU_())) / BS; for (const o of TN) if (o.Y0 !== undefined && !o.go && !o.boss && o.Y > L) set(o, 'Y', Math.min(o.Y, Math.max(L, wdF(o.Y0)))); }
  /* 99판: 돌아선 몬스터(TN)와 막 들어오는 친구의 출발 자리(fy)도. 95판에서 빠뜨려 빼앗는 순간 위로 39점(가장 큰 것 103점) 순간이동했다(kit/hop99.py) */ for (const p of POW) if (typeof p.fy === 'number' && p.in < .6) set(p, 'fy', wdF(p.fy));
  for (const g of GS) set(g, 1, wdF(GY + g[1]) - GY); WDA = 1; WDR = { A, by }; BY = by - wdU_();
  try { return f(); } finally { for (let i = A.length; i--;) { const [o, k, v] = A[i]; o[k] = v; } BY = by; WDA = 0; WDR = null; }
}
/* 그리는 도중에 불려도 원래 자리로 셈하게 잠깐 되돌린다 */
function wdRaw(f) {
  if (!WDA || !WDR) return f(); const { A, by } = WDR, now = A.map(([o, k]) => o[k]), b = BY; for (let i = A.length; i--;) { const [o, k, v] = A[i]; o[k] = v; } BY = by; WDA = 0;
  try { return f(); } finally { A.forEach(([o, k], i) => { o[k] = now[i]; }); BY = b; WDA = 1; }
}
{
  const r0 = render; render = function (dt) { /* 거인이 나오거나 사라질 때 툭 튀지 않게 */ const on = wdOn() ? 1 : 0; WDQ = on === WDQ ? WDQ : on ? Math.min(1, WDQ + dt * 3) : Math.max(0, WDQ - dt * 3); if (G.st === 'home' || G.dun || G.trial) WDQ = 0; r0(dt); };
  const w0 = world; w0.wd = 1; world = function () { wdIn(w0); };
  const h0 = hud; hud = function () { wdIn(h0); };
  /* 따라다니는 꼬마의 자리는 싸움의 셈과 그리기가 같이 쓴다. 펼친 자리로 부르면 저장된 자리가 장면마다 새로 잡혀 싸움이 달라졌다(kit/leak95.py 로 찾음) */
  const g0 = gtSpot; gtSpot = function (ex) { if (!WDA) return g0(ex); const q = wdRaw(() => g0(ex)); return q && typeof q[1] === 'number' ? [q[0], wdF(q[1]), ...q.slice(2)] : q; };
}
