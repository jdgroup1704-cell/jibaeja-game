'use strict';
/* ── 61판: 구글로 지키기 ──
   12-28 11:59 대표님 「구글로그인이나 카카오 간편로그인」. 그 전에는 저장이 그 브라우저 안에만 있어서, 카톡 안에서 열거나 방문 기록을 지우면 처음부터였다.
   챗GPT: 로그인보다 저장이 안 사라지는 것이 먼저다. 그래서
   ① 처음에는 묻지 않는다. 1-10 을 이긴 뒤 한 번, 그리고 설정 안에 늘 ② 로그인하면 서버 저장을 먼저 보고, 다르면 손님이 고른다. 안 고른 것도 접어 둔다
   ③ 서버 저장에는 차례 번호(rev)가 있다. 내가 아는 번호 바로 다음만 올릴 수 있어, 옛 기기가 새 저장을 못 덮는다(서버 규칙도 막는다) ④ 표가 끊겨도 몰래 새 손님이 되지 않는다(다시 로그인해 달라고 한다)
   ⑤ 카카오톡 같은 앱 안에서는 구글 로그인이 막히므로, 저장을 주소에 실어 바깥 브라우저로 넘긴다 */
const GKW = { apiKey: FB.key, authDomain: FB.pid + '.firebaseapp.com', projectId: FB.pid, appId: '1:690947144970:web:d04c57a7573f0601d8cef3' }, GKD = 30;
let GK = { busy: 0, msg: '', R: null, t: 0 }, GKH = 0;   /* R 고를 때 다른 쪽 저장 · GKH 1이면 저장하지 않음(바꿔 끼우고 다시 여는 중) */
const gkA = () => NS('acct'), gkOn = () => !!(gkA() && gkA().uid), gkDev = () => NS('dev') || (NS('dev', Math.random().toString(36).slice(2, 12)), NS('dev'));
const gkKey = s => [s.best, s.plays, s.gold | 0, s.dia, s.stA || 0, s.stM || 0, s.gn || 0].join('_');   /* 마지막으로 올린 뒤 더 했는지 */
const gkApp = () => /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(navigator.userAgent), gkWeb = () => location.protocol === 'https:' || !!window.GKT;
const gkInfo = (s, pw, at) => ({ save: s, best: s.best || 1, pw: pw || 0, at: at || s.last || 0 });
/* 서버: 없음(404)과 안 됨을 가른다. 안 되는 것을 「없음」으로 보면 서버 저장을 덮어 버린다 */
let gkGet = async uid => { if (!(await netAuth()) || NET.uid !== uid) return { ok: 0 }; try { const r = await fetch(FS + '/heroes/' + uid, { headers: { Authorization: 'Bearer ' + NET.tok } }); if (r.status === 404) return { ok: 1, d: null }; if (!r.ok) return { ok: 0 }; const f = (await r.json()).fields || {}; return { ok: 1, d: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, fsg(v)])) }; } catch (e) { return { ok: 0 }; } };
let gkPut = async (uid, d) => { if (!(await netAuth()) || NET.uid !== uid) return 0; try { const r = await fetch(FS + '/heroes/' + uid, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + NET.tok }, body: JSON.stringify(fsF(d)) }); return r.ok ? 1 : r.status >= 500 || r.status === 429 ? 0 : -1; } catch (e) { return 0; } };
/* 올릴 글은 휴대폰에 저장된 그대로: 지난 판을 다시 하는 중이거나 밤 놀이 중이어도 save 가 바른 것을 적어 둔다 */
const gkNow = () => { save(); try { return localStorage.getItem(KEY); } catch (e) { return null; } };
/* 올리기: 내가 아는 번호의 다음으로만. -1 이면 다른 기기가 앞서 올린 것 */
async function gkUp(rev) {
  const a = gkA(); if (!a || !a.uid || window.NSV) return 0; const s = gkNow(); if (!s || s.length >= 60000) return 0; const k = gkKey(S), r = await gkPut(a.uid, { save: s, at: Date.now(), rev, dev: gkDev(), ep: EP, name: nick(), best: S.best, pw: Math.min(C.pw, 9e15) });
  if (r > 0) { NS('acct', { ...gkA(), rev, at: Date.now(), k }); luPut(); if (!S.gkr) { S.gkr = 1; S.dia += GKD; save(); toast('구글로 지켰어요! 다이아 ' + GKD); snd('win', .4); } } return r;
}
const gkRead = d => { try { const s = JSON.parse(d.save); return s && typeof s === 'object' && s.best >= 1 && Array.isArray(s.eq) ? s : null; } catch (e) { return null; } };
/* 맞추기: 서버를 먼저 본다 */
async function gkSync(first, re) {
  const a = gkA(); if (!a || !a.uid || GK.busy || GK.R || GK.N || window.NSV) return;   /* 도둑의 밤에는 S 가 잠깐 다른 것이라 안 올린다 */ GK.busy = 1; GK.t = Date.now();
  try {
    const g = await gkGet(a.uid); if (!g.ok) { GK.msg = '지금은 서버에 안 이어져요. 저장은 이 휴대폰에 그대로 있어요'; return; } GK.msg = ''; const d = g.d, sv = d && gkRead(d), old = d && !(d.ep >= EP);
    if (!d || !sv || old) { if (gkA().q) { GK.N = { rev: (d && d.rev) || 0 }; GK.lat = 0; gkAsk(); return; } /* 74판: 처음 보는 계정이면 새 기록을 만들기 전에 묻는다 */ await gkUp(((d && d.rev) || 0) + 1); return; } if (gkA().q) NS('acct', { ...gkA(), q: 0 });
    if (sv.gkr) S.gkr = 1; const mine = a.rev === d.rev, clean = a.k === gkKey(S);
    if (mine) { if (!clean) { if (await gkUp(d.rev + 1) < 0) { GK.busy = 0; if (!re) await gkSync(0, 1); else GK.msg = '서버에 올리지 못했어요. 조금 뒤에 다시 해 볼게요'; } } return; }
    if (gkKey(sv) === gkKey(S)) { NS('acct', { ...a, rev: d.rev, at: d.at, k: gkKey(S) }); return; }
    if (S.best === 1 && !(S.plays > 2) || !first && clean) { gkTake(sv, d.rev); return; }   /* 방금 깐 휴대폰이거나, 이 휴대폰에서 더 한 것이 없으면 묻지 않고 이어 간다 */
    GK.R = { ...gkInfo(sv, d.pw, d.at), rev: d.rev }; GK.lat = 0; gkAsk();
  } finally { GK.busy = 0; }
}
/* 고르는 창은 다른 창이나 던전을 끊지 않고, 빈 때에 뜬다 */
const gkIdle = () => !UI.s && !UI.p && !G.dun && G.st === 'run', gkAsk = () => { if ((GK.R || GK.N) && !GK.lat && (UI.s === 'acct' || gkIdle())) { UI.s = 'acct'; UI.t = 0; snd('warn', .3); } };
/* 다른 쪽 저장으로 바꿔 끼운다: 지금 것은 접어 두고, 다시 연다 */
let gkGo = () => location.reload();
function gkTake(sv, rev) { GKH = 1; try { localStorage.setItem('hero2d_side', JSON.stringify({ t: Date.now(), save: S })); localStorage.setItem(KEY, JSON.stringify({ ...sv, ep: EP })); } catch (e) { GKH = 0; return toast('저장할 자리가 모자라요'); } if (rev) NS('acct', { ...gkA(), rev, at: Date.now(), k: gkKey(sv) }); gkGo(); }
async function gkKeep() { const R = GK.R; if (!R) return; try { localStorage.setItem('hero2d_side', JSON.stringify({ t: Date.now(), save: R.save })); } catch (e) { } GK.R = null; UI.s = ''; if (R.rev) { const r = await gkUp(R.rev + 1); if (r > 0) toast('이 휴대폰의 기록으로 이어 가요'); else gkSync(); } }
/* 로그인 */
const gkLib = () => window.firebase && firebase.auth ? Promise.resolve() : ['app', 'auth'].reduce((p, n) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); })), Promise.resolve());
/* 디펜스와 같은 주소라서 이름을 따로 붙이고, 로그인도 기억시키지 않는다. 안 그러면 여기서 로그인한 것이 디펜스 로그인까지 바꾼다 */
let GKP = null; const gkReady = () => GKP || (GKP = gkLib().then(async () => { const q = firebase.apps.find(e => e.name === 'hero') || firebase.initializeApp(GKW, 'hero'); await q.auth().setPersistence('none'); return q.auth(); }).catch(e => { GKP = null; throw e; }));
let gkPop = async () => { const A_ = await gkReady(), P_ = new firebase.auth.GoogleAuthProvider(); P_.setCustomParameters({ prompt: 'select_account' }); const r = await A_.signInWithPopup(P_); return { uid: r.user.uid, tok: r.user.refreshToken, n: (r.user.displayName || '').slice(0, 12) }; };
async function gkLogin() {
  if (GK.busy) return; if (gkApp()) return gkOut(); if (!agOk()) return agAsk(gkLogin); if (!gkWeb()) return toast('이 주소에서는 로그인할 수 없어요'); GK.busy = 1; GK.msg = '구글 창을 여는 중'; let u = null;
  try { u = await gkPop(); } catch (e) { GK.msg = /popup-blocked/.test(e && e.code) ? '새 창이 막혀 있어요. 한 번 더 눌러 주세요' : /closed|cancel/.test(e && e.code) ? '' : '로그인을 마치지 못했어요. 다시 눌러 주세요'; } finally { GK.busy = 0; }
  if (!u || !u.uid) return; GK.msg = ''; const a = gkA(); if (!a || !a.uid) NS('anon', NS('auth')); if (!a || a.uid !== u.uid) { if (NET.uid) S.nu = NET.uid; if (S.guild && NET.uid) await fsReq('/guilds/' + S.guild + '/members/' + NET.uid, { method: 'DELETE' }); S.trS = ''; }   /* 옛 이름표로 길드에 남은 자리를 비운다 */
  NS('auth', { refresh: u.tok }); NET.tok = null; NET.exp = 0; NET.uid = null; { const l = luG(); NS('acct', a && a.uid === u.uid ? { ...a, n: u.n, x: 0 } : { uid: u.uid, n: u.n, p: u.p || 'g', rev: 0, at: 0, k: '', q: l && l.uid && l.uid !== u.uid ? 1 : 0 }); } await gkSync(1); if (S.guild && !GK.R && !GKH) putMember();
}
function gkBye() { NS('acct', null); NS('auth', NS('anon')); NET.tok = null; NET.exp = 0; NET.uid = null; toast('로그아웃했어요. 기록은 이 휴대폰에 그대로 있어요'); }
/* 앱 안 브라우저에서 바깥으로: 저장을 주소 뒤(#)에 싣는다. # 뒤는 서버로 안 간다 */
const gkUrl = () => location.origin + location.pathname + '#mv=' + btoa(unescape(encodeURIComponent(gkNow() || JSON.stringify(S)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let gkJump = u => { location.href = u; };
function gkOut() { save(); const u = gkUrl(); if (/KAKAOTALK/i.test(navigator.userAgent)) return gkJump('kakaotalk://web/openExternal?url=' + encodeURIComponent(u)); if (/Android/i.test(navigator.userAgent)) return gkJump('intent://' + u.replace(/^https?:\/\//, '').replace('#', '?go=1&') + '#Intent;scheme=https;end'); GK.msg = '오른쪽 위 메뉴에서 「다른 브라우저로 열기」를 눌러 주세요'; }
/* 바깥 브라우저로 넘어온 저장: 여기에 기록이 없으면 그대로, 있으면 고르게 */
function gkIn() { const m = (location.hash + '&' + location.search).match(/mv=([\w-]+)/); if (!m) return; try { history.replaceState(null, '', location.pathname); } catch (e) { } let sv = null; try { sv = gkRead({ save: decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))) }); } catch (e) { } if (!sv || !(sv.ep >= EP) || gkKey(sv) === gkKey(S)) return; if (S.best === 1 && !(S.plays > 2)) return gkTake(sv, 0); GK.R = { ...gkInfo(sv, 0), rev: 0 }; gkAsk(); }
/* 언제 올리나: 3분마다, 화면을 내릴 때, 새 판을 이겼을 때. 권하는 것은 1-10 뒤에 한 번 */
let gkB = 1; const gkTick = () => { if (window.NSV || GKH) return; if (GK.R || GK.N) return gkAsk(); /* 83판(12-31 00:43 대표님 「게임하다 생년월일 입력하는거는 왜나오고」): 노는 도중에는 묻지 않는다. 로그인, 채팅, 순위를 누를 때만 */ if (gkOn()) { if (S.best !== gkB || Date.now() - GK.t > 18e4) { gkB = S.best; if (gkA().k !== gkKey(S)) gkSync(); } } else if (S.best > 10 && !agS().at && !S.aga && gkIdle()) { S.aga = 1; save(); agAsk(null, 1); } else if (S.best > 10 && !agKid() && !S.gka && gkWeb() && gkIdle()) { S.gka = 1; save(); UI.s = 'acct'; UI.t = 0; } };
function gkBoot() { if (navigator.webdriver && !window.GKT) return; gkB = S.best; gkIn(); acDelIn(); if (gkOn() && !GK.R) gkSync().then(() => { if (gkA() && gkA().x) toast('구글 로그인이 풀렸어요. 설정에서 다시 해 주세요'); }); setInterval(gkTick, 5000); document.addEventListener('visibilitychange', () => { if (document.hidden && gkOn() && !GK.R && gkA().k !== gkKey(S)) gkSync(); }); }
/* 그리기: 작은 종이 창 */
const gkAgo = t => { const m = Math.max(0, (Date.now() - t) / 6e4 | 0); return !t ? '모름' : m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? (m / 60 | 0) + '시간 전' : (m / 1440 | 0) + '일 전'; };
function gkSheet() {
  const R = GK.R, a = gkA(), sN = b => ((b - 1) / 10 | 0) + 1 + '-' + ((b - 1) % 10 + 1);
  if (R) return sheet('어느 기록으로 할까요?', 850, (X, Y) => {
    const L = [['이 휴대폰', S.best, C.pw, S.last || Date.now(), '휴대폰 기록 쓰기', gkKeep], [R.rev ? '서버' : '옮겨 온 것', R.best, R.pw, R.at, R.rev ? '서버 기록 쓰기' : '옮겨 온 기록 쓰기', () => gkTake(R.save, R.rev)]], up = k => L[0][k] === L[1][k] ? -1 : L[0][k] > L[1][k] ? 0 : 1;
    const row = (y, n, k, f, z) => { tl(n, W / 2, y, 28, NAVY, 'center', 120); L.forEach((e, i) => tl(f(e[k]), W / 2 + (i ? 192 : -192), y, z, up(k) === i ? '#c2322f' : NAVY, 'center', 240)); };
    L.forEach((e, i) => tl(e[0], W / 2 + (i ? 192 : -192), Y + 4, 40, NAVY, 'center', 250)); row(Y + 84, '판', 1, sN, 58); if (R.pw) row(Y + 160, '전투력', 2, fmt, 40); row(Y + 226, '한 때', 3, gkAgo, 34);
    L.forEach((e, i) => bt('gk' + i, i ? 'blue' : 'yel', W / 2 + (i ? 14 : -314), Y + 276, 300, 108, e[4], () => { snd('tap', .4); e[5](); }, { z: 32 })); tl('붉은 글씨가 더 앞선 쪽이에요', W / 2, Y + 424, 28, '#c2322f', 'center', 600); tl('고르지 않은 기록도 이 휴대폰에 접어 둬요', W / 2, Y + 466, 28, NAVY, 'center', 620);
  }, [['나중에', 'gray', () => { UI.s = ''; GK.lat = 1; snd('tap', .3); }]]);
  if (GK.N) return acAskSheet();
  sheet('기록 지키기', 930, (X, Y) => { const on = a && a.uid; { const z = 176; gd('mshd', W / 2 - z / 2, Y - 34, z, z * 1.23); } Y += 214;
    if (!on) { if (!gkApp() && gkWeb() && !window.GKT) gkReady().catch(() => 0); ['휴대폰을 바꾸거나 방문 기록을 지워도', '하던 판부터 이어서 할 수 있어요'].forEach((t, i) => tl(t, W / 2, Y + 14 + i * 46, 34, NAVY, 'center', 640)); if (luT()) tl(luT(), W / 2, Y + 112, 32, '#1d7a4a', 'center', 640); else if (!S.gkr) tl('처음 지키면 다이아 ' + GKD + '개', W / 2, Y + 112, 36, '#c2322f', 'center', 600); bt('gl', 'yel', W / 2 - 250, Y + 148, 500, 116, gkApp() ? '다른 브라우저로 열기' : '구글로 로그인', gkLogin, { z: 42 }); }
    else { tl((a.n || '구글') + ' 님', W / 2, Y + 8, 42, NAVY, 'center', 640); if (a.x) { tl('로그인이 풀렸어요', W / 2, Y + 62, 34, '#c2322f', 'center', 640); bt('gl', 'yel', W / 2 - 250, Y + 100, 500, 112, '다시 로그인', gkLogin, { z: 42 }); }
      else { tl('저절로 저장하는 중', W / 2, Y + 62, 36, '#1d7a4a', 'center', 640); tl(a.at ? '마지막 저장 ' + gkAgo(a.at) : '아직 올리지 못했어요', W / 2, Y + 110, 30, NAVY, 'center', 640); bt('gl', 'tab', W / 2 - 312, Y + 150, 300, 88, '바로 저장', async () => { snd('tap', .4); await gkSync(); if (!GK.msg && !GK.R) toast('서버에 저장했어요'); }, { z: 32 }); bt('go', 'tab', W / 2 + 12, Y + 150, 300, 88, '로그아웃', () => { snd('tap', .3); gkBye(); }, { z: 32 }); } bt('gd', 'gray', W / 2 - 130, Y + 256, 260, 84, '계정 지우기', acDelGo, { z: 29 }); }
    if (GK.msg) tl(GK.msg, W / 2, Y + 370, 28, '#c2322f', 'center', 640); }, [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]]);
}
