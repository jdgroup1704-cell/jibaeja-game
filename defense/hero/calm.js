'use strict';
/* ── 53판: 싸움 화면을 단순하게 ──
   12-27 19:27 대표님 「뭐가 뭔지 하나도 모르겠어 … 한꺼번도 생기고 뭐가 누르는 것도 생기고」, 19:42 「너무 복잡한 거 이것만 좀 어떻게 심플하게 해줘」.
   사진 한 장에 누르는 것 27개, 떠 있는 글 11개였다. 옆 단추 여덟은 「메뉴」 하나로 접고, 받을 것이 있을 때만 「받기」가 옆에 선다. 저절로 나가는 기술과 친구의 이름, 연속 수, 축복 표시는 싸움터에서 뺀다.
   보스와 싸울 때는 목표 줄과 강화 단추도 비켜서 보스와 나와 가운데 단추만 남는다. 위험을 알리는 붉은 이름표는 그대로. 견주기 스위치 CMO = 0 */
let CMO = 1, CMM = 0, CMT = 0, CMK = 0, CMQ = 0, CMB = 0; const cmBs = () => CMO && HN() && G.st === 'fight' && !UI.p && !UI.s && MO.some(m => m.boss && m.hp > 0), cmBoss = () => cmBs() && !CMB;
/* 보스와 싸우는 동안: 아래 메뉴 줄이 내려가고(저절로 싸울 때는 기술 줄도 사라짐) 체력 막대와 가운데 단추가 그 자리로 내려온다. 보스가 쓰러지거나 「메뉴」를 누르면 돌아온다. CMK 0 에서 1 */
function cmTick(dt) { if (UI.tb && !cmBoss() && !UI.p && !UI.s) { const t = UI.tb; UI.tb = ''; toast(t); } if (!cmBs()) CMB = 0; const t = cmBoss() ? 1 : 0; if (UI.p || UI.s) CMK = 0; else CMK += cl(t - CMK, -dt * 5, dt * 3); }
/* 81판: 싸움터를 넓힌다. 저절로 싸울 때는 기술 줄을 따로 두지 않고 체력 막대 옆에 작게 붙인다(싸움터가 화면의 60%에서 70%로). CMV = 비운 높이 */
const CMV = () => CMO && HN() && S.auto && !window.NSV ? 128 : 0, cmDn = () => CMV() + (CMK ? ease(CMK) * (NVH - 24 + (S.auto ? 130 - CMV() : 0)) : 0);
/* 작은 기술 줄: 본디 줄을 줄여 그리고 누르는 자리도 같이 옮긴다 */
function skMini(Y) { let n = 0; for (let i = 0; i < 6; i++) if (SK[i] && !cmLk(i)) n = i + 1; if (!n) return 0; const g = 147, k = Math.min(.72, 440 / (n * g)), x0 = cmRow(6, g), x1 = x0 + (n - 1) * g + 62, tx_ = W - 34 - x1 * k, h0 = HIT.length; x.save(); x.translate(tx_, Y); x.scale(k, k); SKM = 1; skRow(0, []); SKM = 0; x.restore(); for (let i = h0; i < HIT.length; i++) { const h = HIT[i]; HIT[i] = [h[0] * k + tx_, h[1] * k + Y, h[2] * k, h[3] * k, ...h.slice(4)]; } return ((n - 1) * g + 134) * k; }
const skMw = () => { if (!CMV() || CMK > .5) return 0; let n = 0; for (let i = 0; i < 6; i++) if (SK[i] && !cmLk(i)) n = i + 1; return n ? ((n - 1) * 147 + 134) * Math.min(.72, 440 / (n * 147)) + 28 : 0; };
/* 「메뉴」 단추: 흰 줄 셋 */
function cmIc(n, d, y, f) { sideH('mnu', 'quest', n, 56, y, d, f); }
/* 옆 단추: L 과 R 을 받아 접는다. 돌려주는 값 1 이면 그렸음 */
function cmSide(L, R, T, by) {
  if (!CMO) return 0; if (cmBoss()) { CMM = 0; cmIc('메뉴', 0, T + 262, () => { CMB = 1; }); return 1; } const A = [...L, ...R]; if (!A.length) return 1; const get = L.find(q => q[1] === 'gift' && String(q[2]).startsWith('받기')), hot = A.some(q => q[3] && q !== get), y0 = T + 262;
  if (get && !CMM && !G.swu && !G.got && !G.ban && !G.loot) { sideH('day', 'gift', get[2], 164, y0, 1, get[4]); }
  cmIc(CMM ? '접기' : '메뉴', hot && !CMM, y0, () => { CMM = CMM ? 0 : 1; CMT = UI.t; });
  if (!CMM) return 1; const n = A.length, u = ease(cl((UI.t - CMT) / .16)), cols = 4, cw = 176, rh = 168, w = cols * cw + 44, h = Math.ceil(n / cols) * rh + 40, X = (W - w) / 2, Y = y0 + 84;
  HIT.push([0, 0, W, H, () => { CMM = 0; snd('tap', .3); }, 'mnx', 1]); HIT.push([X, Y, w, h, () => { }, 'mnb', 1]); x.fillStyle = 'rgba(10,16,60,' + .45 * u + ')'; x.fillRect(0, T + 196, W, H); x.globalAlpha = u; sl('cardL', X - 30, Y - 26 - 20 * (1 - u), w + 60, h + 60);
  A.forEach((q, i) => { const cx = X + 22 + cw * (i % cols + .5), cy = Y + 74 + rh * (i / cols | 0) - 20 * (1 - u); at(cx, cy, PR === q[0] ? .9 : 1, () => { gd('round', -54, -54, 108, 108); if (typeof q[1] === 'string') ic(q[1], 0, 0, 74); else q[1](54); tk(q[2], 0, 74, 34, INK, 'center', cw - 10); }); if (q[3]) ic('badge', cx + 40, cy - 38, 40); HIT.push([cx - cw / 2 + 4, cy - 62, cw - 8, rh - 8, () => { CMM = 0; q[4](); }, q[0], 1]); }); x.globalAlpha = 1;
  HIT.push([4, y0 - 44, 104, 102, () => { snd('tap', .4); CMM = 0; }, 'mnu', 1]); sideH('mnu', 'xx', '접기', 56, y0, 0, () => { CMM = 0; }); return 1;
}
/* 잠긴 기술 칸은 싸움에서 안 보이고, 남은 칸이 가운데로 모인다 */
const cmLk = i => CMO && !window.NSV && SK[i] && SK[i].id < 0 && i >= slN(), cmRow = (n, g) => { let k = 0; for (let i = 0; i < n; i++) if (SK[i] && !cmLk(i)) k = i + 1; return CMO && k ? W / 2 - (k - 1) * g / 2 : 64; };
/* 노란 세모는 한 번에 하나만 */
let CMTR = -1; const cmTri = () => { if (!CMO) return 0; if (amRdy() || CMTR === UI.t) return 1; CMTR = UI.t; return 0; };
/* 버티기의 남은 시간: 막대에 가리지 않게 그 아래에 */
function cmSrv(T) { if (!CMO || !HN()) return 0; if (SAY) saySrv(T + 227); else if (G.srv > 0) { sl('pill', W / 2 - 122, T + 190, 244, 76); tb(Math.ceil(G.srv) + '초 버티기', W / 2, T + 227, 40, G.srv < 6 ? YE : '#fff', 'center', 216); } return 1; }
