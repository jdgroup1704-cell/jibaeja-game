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
const setBtn = T => rb('sets', 'p_set', W - 64, T + 140, 43, () => { snd('tap', .3); open('sets'); });

/* 가방 저절로 합성: 같은 등급 셋이 모이면 바로 합친다. 안 눌러도 재료가 녹아 없어지지 않게(방치형). 장비 화면에서 끄고 켠다 */
const amgOn = () => S.amg !== 0;
function autoMerge() {
  if (!amgOn() || !mrgN()) return 0; const out = mergeRun(), b = out.slice().sort((a, c) => c.g - a.g)[0]; calc();
  if (b && (b.g >= 4 || b.up) && !(G.loot && G.loot.it.g >= b.g)) { const v = { it: b, t: 0, up: b.up, mg: 1 }; if (!hold('loot', v, GR[b.g].n + ' 장비로 합쳤어요')) G.loot = v; } return out.length;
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
/* ── 싸우는 동안에는 큰 알림을 미룬다 (12-24 19:35 챗GPT와 상의: 「싸움 한가운데의 획득 창이 캐릭터와 적의 공격을 가린다. 가장 먼저 없앨 것」) ──
   싸우는 중에 얻은 것은 위 한 줄(알림 글)로만 알리고, 큰 카드는 그 판의 마지막 파도를 깬 뒤에 보여 준다. 좋은 것일수록 먼저, 한 판에 둘까지 */
const busyF = () => (stg() || !!(G.dun && G.dun.k === 'ev')) && (G.st === 'fight' || G.st === 'run' || G.st === 'come' || G.st === 'clear' && G.wave < G.nw), HQP = { swu: 4, nm: 3, got: 2, loot: 1 };
let HQ = [];
function hold(k, v, tx) { if (!busyF()) return 0; HQ.push([k, v]); if (UI.p || UI.s) return 1; if (first1()) return 1; if (UI.ts && UI.ts.h && UI.ts.l > 1.2 && (UI.ts.t + tx).length < 30) UI.ts = { t: UI.ts.t + ', ' + tx, l: 1.9, h: 1 }; else { toast(tx, 1); if (UI.ts) UI.ts.h = 1; } return 1; }
function holdT() {
  if (!HQ.length || busyF() || G.loot || G.got || G.nm || G.swu || G.cut || G.ban || UI.s || !(G.st === 'clear' && G.wave >= G.nw || G.st === 'home' || !stg())) return;
  if (!HQ.srt) { HQ.sort((a, b) => HQP[b[0]] - HQP[a[0]] || ((b[1].it || {}).g || 0) - ((a[1].it || {}).g || 0)); const L = [], seen = {}; HQ.forEach(q => { if (!seen[q[0]] && L.length < 2) { seen[q[0]] = 1; L.push(q); } }); HQ = L; HQ.srt = 1; }
  const [k, v] = HQ.shift(); v.t = 0; v.q = 1; G[k] = v; if (!HQ.length) HQ = [];
}
const holdK = v => v && v.q && busyF() ? 4 : 1;   // 미뤄서 보여 준 카드는 다음 싸움이 시작되면 얼른 닫힌다
/* ── 싸움 화면에서 한 번에 모두 받기 (12-24 19:18 「일괄받기도 없고」, 챗GPT: 「받을 보상 모두 받기 단추 하나」) ──
   할 일(선물 포함), 업적, 기금 공짜 줄, 28일 여정. 던전 바로 받기는 열쇠를 쓰는 것이라 여기서는 안 건드린다(모험 화면의 단추로) */
const allL = () => [[dqCan(), dqAll], [achCan(), achAll], [fndDot(), fndAll], [jrOk(), jrGet]], allCan = () => allL().filter(q => q[0]).length;
function allGet() { const L = allL().filter(q => q[0]); if (!L.length) return snd('no', .3), toast('지금 받을 것이 없어요'); const g0 = S.gold, d0 = S.dia; L.forEach(q => q[1]()); UI.flash = .5; save(); toast('모두 받았어요.' + (S.gold > g0 ? ' 금화 ' + fmt(S.gold - g0) : '') + (S.dia > d0 ? ' 다이아 ' + fmt(S.dia - d0) : '')); }


/* ── 시험 기록(31판): 처음 온 사람이 무엇을 눌렀는지 기기 안에만 적는다. 서버로 보내지 않는다. 설정의 「시험 기록 복사」로 글로 꺼내 받는다 ──
   12-24 챗GPT와 상의: 새 손님 20명을 둘로 나눠(갈래 0: 첫 빼앗기 기회 1.3초, 1: 3.3초) 직접 빼앗은 비율과 이해를 견준다. 이름, 기기 정보 같은 것은 적지 않는다 */
function lg(k, v) { const L = S.lg = S.lg || { v: 43, ab: S.ab || 0, t0: Date.now(), e: [] }; if (L.e.length < 80) L.e.push([Math.round((Date.now() - L.t0) / 100) / 10, k, v === undefined ? '' : v]); }
const lgText = () => { const L = S.lg || { e: [] }; return '기사시험:' + JSON.stringify({ 판: 43, 강화단추: S.qkN || 0, 강화: upT(), 목표: (S.goal || {}).i || 0, 갈래: S.ab || 0, 닿은판: S.best, 논초: Math.round((Date.now() - (L.t0 || Date.now())) / 1000), 직접빼앗기: S.stM || 0, 저절로빼앗기: S.stA || 0, 완벽: S.pfN || 0, 기술직접: S.mnN || 0, 친구: ownL().length, 전투력: Math.round(C.pw), 기록: L.e }); };
function lgCopy() { const t = lgText(), ok = () => toast('복사했어요. 메신저에 붙여 보내 주세요'), no = () => { try { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); ok(); } catch (e) { toast('복사가 안 됐어요'); } }; snd('tap', .4); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, no); else no(); }
/* ── 서버 기록(32판 덧댐. 12-25 04:54 대표님 「우리 서버에 하면 그 기록 다 볼 수 있잖아」, 챗GPT와 상의) ──
   판이 끝날 때마다 한 줄을 적어 서버의 playlogs/내 아이디 에 통째로 덮어 올린다(같은 것을 다시 보내도 겹치지 않는다). 못 보낸 것은 기기에 남아 다음에 같이 간다.
   위의 lg(처음 몇 판, 80개, 「시험 기록 복사」)와는 따로다. 이름은 게임 별명뿐이고 기기 정보는 안 보낸다. 서버가 안 받아도 게임은 그대로 간다(모두 try 안).
   한 줄은 [처음 연 때부터의 초, 종류, 값]. o 열림[닿은 판, 몇 번째 접속] · h 화면을 가리거나 닫음 · v 다시 봄 · w 이김과 l 짐[판, 걸린 초, 강화 누적, 강화 단추 누적, 직접 빼앗기 누적, 저절로 누적, 목표 차례, 전투력, 이 판 동안 누른 횟수, 직접 빼앗은 평균 반응(0.01초, 없으면 -1)] · s 화면 · g 목표 받음[차례, 저절로면 1] · p 덜 된 목표를 눌러 감 · q 강화 단추 처음 세 번 · c 막힌 판 도전
   600줄이 차면 처음 200줄은 두고 그 뒤의 오래된 50줄을 민다(cut). 보내기는 가장 잦아도 30초에 한 번, 화면을 가릴 때는 바로 */
const PLK = 'hero2d_plog', PLN = 600, PLG = 90; let PLT = 0, PLL = 0, PLR = 0, PLRN = 0, PLS = 0, PLB = 0, PLV = Date.now(), PLVIS = 1;
const plD = () => { let L = null; try { L = JSON.parse(localStorage.getItem(PLK) || 'null'); } catch (e) { } return L && Array.isArray(L.e) ? L : { t0: Date.now(), e: [], ses: 0, act: 0, cut: 0, n: -1, last: 0 }; }, plPut = L => { try { localStorage.setItem(PLK, JSON.stringify(L)); } catch (e) { } };
const plAct = L => { const n = Date.now(); if (PLVIS) L.act = Math.round(((L.act || 0) + Math.max(0, Math.min(600, (n - PLV) / 1000))) * 10) / 10; PLV = n; if (PLL) L.last = Math.round((PLL - L.t0) / 1000); };
function plog(k, v) { try { const L = plD(); plAct(L); if (L.e.length >= PLN) { L.e.splice(200, 50); L.cut = (L.cut || 0) + 50; } L.e.push([Math.round((Date.now() - L.t0) / 1000), k, v === undefined ? '' : v]); plPut(L); } catch (e) { } }
function plEnd(k) { try { plog(k + (G.trial ? 't' : ''), [S.st, Math.round(G.time || 0), upT(), S.qkN || 0, S.stM || 0, S.stA || 0, (S.goal || {}).i || 0, Math.round(Math.min(C.pw || 0, 9e15)), PLT, PLRN ? Math.round(PLR / PLRN * 100) : -1, ...lfFpsOut(), (S.am || {}).c || 0, (S.am || {}).a || 0]); PLT = 0; PLR = PLRN = 0; plSend(); } catch (e) { } }
function plSend(f) { try { const n = Date.now(); if (S.nolg) return;   /* 설정에서 끄면 서버로 안 보낸다(기기 안의 기록은 그대로) */ if (PLB || !f && n - PLS < PLG * 1000) return; const L = plD(), sent = L.e.length + (L.cut || 0); if (!f && L.n === sent) return; PLS = n; PLB = 1; plAct(L); plPut(L);
  (async () => { try { if (!(await netAuth())) return; const r = await fetch(FS + '/playlogs/' + NET.uid, { method: 'PATCH', keepalive: !!f, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + NET.tok }, body: JSON.stringify(fsF({ name: nick(), v: 43, ses: L.ses || 0, at: Math.round(n / 1000), t0: Math.round(L.t0 / 1000), act: Math.round(L.act || 0), last: L.last || 0, best: S.best, pw: Math.round(Math.min(C.pw || 0, 9e15)), up: upT(), qk: S.qkN || 0, goal: (S.goal || {}).i || 0, stM: S.stM || 0, stA: S.stA || 0, pf: S.pfN || 0, mn: S.mnN || 0, ab: S.ab || 0, n: L.e.length, cut: L.cut || 0, log: JSON.stringify(L.e) })) }); if (r.ok) { const M = plD(); M.n = sent; plPut(M); } } catch (e) { } finally { PLB = 0; } })(); } catch (e) { PLB = 0; } }
document.addEventListener('pointerdown', () => { PLT++; PLL = Date.now(); }, true);
document.addEventListener('visibilitychange', () => { try { if (document.hidden) { plog('h'); PLVIS = 0; plSend(1); } else { PLV = Date.now(); PLVIS = 1; plog('v'); } } catch (e) { } });
setTimeout(() => { try { const L = plD(); L.ses = (L.ses || 0) + 1; plPut(L); plog('o', [S.best, L.ses]); plSend(1); } catch (e) { } }, 4000);
