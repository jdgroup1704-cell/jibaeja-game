'use strict';
/* ── 74판: 나이와 약관, 처음 보는 계정, 계정 지우기 ──
   대표님 12-29 23:20 「이용약관, 구글하고 카카오 간편로그인, 연령」, 12-30 00:23 「(기록이 둘로 갈라지는 것) 이부분도 잘부탁」
   ① 나이는 태어난 날짜로 묻는다. 몇 살부터 된다고 미리 말하지 않는다(구글플레이 정책: 나이를 맞춰 적게 만들지 말 것). 날짜는 휴대폰 안에서 셈만 하고 어디에도 남기지 않는다
   ② 나이를 모를 때는 순위와 플레이 기록을 안 보내고, 14세보다 어리면 서버에 아무것도 안 보낸다. 게임은 그대로
   ③ 로그인과 채팅과 길드 앞에서는 약관 둘도 본다. 미리 켜 두지 않는다
   ④ 처음 보는 계정으로 들어오면 새 기록을 만들기 전에 묻는다. 지난번에 무엇으로 들어왔는지 보여 준다
   ⑤ 계정 지우기: 다시 로그인해 본인인지 보고 지운다. 서버 규칙이 기록 칸을 없애지 못하게 해서 속을 비우고, 로그인 정보는 없앤다 */
const AGV = 1, AGE = 14, PVN = { g: '구글', k: '카카오' }, KKO = 0;   /* KKO: 카카오 로그인. 두 계정을 잇는 시험(link_gate.py)을 통과하고 키가 온 뒤에 켠다 */
let AG = null, LGD = { sure: 0, busy: 0, msg: '', done: 0 };
function agS() { return NS('ag') || {}; }
function agA() { return agS().a === 1; }
function agOk() { return agA() && agS().t === 1 && agS().v === AGV; }
function agKid() { return agS().a === 0; }
/* f: 다 확인한 뒤 이어서 할 일, only: 나이만 */
function agAsk(f, only) { if (agKid() && Date.now() - agS().at < 864e5) return snd('no', .3), toast('만 14세부터 쓸 수 있어요. 게임은 그대로 해요'); if (only && agA()) return f && f(); AG = { f, only, c: [0, 0], b: /^(ag|age|acdel)$/.test(UI.s) ? '' : UI.s }; UI.s = agA() ? 'ag' : 'age'; UI.t = 0; snd('tap', .4); }
/* 여덟 숫자 → 만 나이. 없는 날짜면 -1 */
function agOf(v, now = new Date()) { const m = /^(\d{4})(\d\d)(\d\d)$/.exec(String(v).replace(/\D/g, '')); if (!m) return -1; const y = +m[1], o = +m[2], d = +m[3], t = new Date(y, o - 1, d); if (y < 1900 || t.getFullYear() !== y || t.getMonth() !== o - 1 || t.getDate() !== d || t > now) return -1; return now.getFullYear() - y - (now.getMonth() + 1 < o || now.getMonth() + 1 === o && now.getDate() < d ? 1 : 0); }
function agBirth(v) { const n = agOf(v); if (KB) KB.value = ''; if (n < 0 || n > 120) { snd('no', .3); return toast('날짜를 다시 봐 주세요'); } if (n < AGE) return agNo(); NS('ag', { a: 1, t: 0, v: AGV, at: Date.now() }); snd('tap', .4); if (!AG) { UI.s = ''; return; } if (AG.only) return agEnd(); UI.s = 'ag'; UI.t = 0; }
function agEnd() { const f = AG && AG.f; UI.s = AG && AG.b || ''; AG = null; if (f) f(); }
function agLater() { UI.s = AG && AG.b || ''; AG = null; GK.agl = 1; snd('tap', .3); }
function agYes() { NS('ag', { a: 1, t: 1, v: AGV, at: Date.now() }); snd('tap', .4); agEnd(); }
function agNo() { NS('ag', { a: 0, t: 0, v: AGV, at: Date.now() }); S.nolg = 1; save(); AG = null; snd('tap', .3); if (gkOn()) { LGD = { sure: 0, busy: 0, msg: '', done: 0 }; UI.s = 'acdel'; UI.t = 0; } else { UI.s = ''; NET.tok = null; NET.exp = 0; toast('확인했어요. 로그인 없이 그대로 해요'); } }
const agDoc = u => { snd('tap', .4); window.open(u, '_blank'); };
function ageSheet() {
  sheet('나이 확인', 800, (X, Y) => {
    bigK(W / 2, Y + 210, 262);
    tl('태어난 날짜를 알려 주세요', W / 2, Y + 262, 44, NAVY, 'center', 640); tl('이 휴대폰에서 나이만 세고 날짜는 안 남겨요', W / 2, Y + 316, 32, '#333c70', 'center', 640);
    bt('agb', 'red', W / 2 - 230, Y + 358, 460, 116, '날짜 적기', () => { snd('tap', .4); ask('태어난 날짜', 8, '', agBirth); TY.num = 1; KB.inputMode = 'numeric'; }, { z: 44, pulse: 1 });
  }, [['나중에', 'gray', agLater]]);
}
function agSheet() {
  if (!AG) { UI.s = ''; return; } const all = AG.c.every(v => v);
  sheet('약관 확인', 860, (X, Y) => {
    bigK(W / 2 - 118, Y + 186, 230); gd('mshd', W / 2 + 40, Y - 10, 155, 190); tl('로그인, 채팅, 길드에 필요해요', W / 2, Y + 234, 36, NAVY, 'center', 640);
    [['이용약관에 동의해요', 'terms.html'], ['개인정보 받기에 동의해요', 'privacy.html']].forEach(([t, u], i) => { const y = Y + 276 + i * 112, on = AG.c[i]; x.globalAlpha = on ? 1 : .28; gd('mshd', X + 68, y - 1, 73, 90); x.globalAlpha = 1; tl(t, X + 160, y + 44, 38, NAVY, 'left', 350); hit('ag' + i, X + 50, y - 4, 460, 98, () => { AG.c[i] = on ? 0 : 1; snd('tap', .4); }); bt('agv' + i, 'blue', X + 528, y - 2, 142, 90, '보기', () => agDoc(u), { z: 32 }); if (!i) { x.fillStyle = 'rgba(27,35,82,.2)'; x.fillRect(X + 62, y + 100, 598, 3); } });
    tl('동의하지 않아도 게임은 그대로 할 수 있어요', W / 2, Y + 528, 31, '#333c70', 'center', 640);
  }, [['나중에', 'gray', agLater], ['계속하기', all ? 'red' : 'gray', () => all ? agYes() : (snd('no', .3), toast('두 가지를 모두 골라 주세요')), all]]);
}
/* 지난번에 들어온 계정. 로그아웃해도 이름과 종류만 휴대폰에 남긴다(이메일은 안 남김) */
const luG = () => NS('lu'), luPut = () => { const a = gkA(); if (a && a.uid && !a.q) NS('lu', { uid: a.uid, n: a.n || '', p: a.p || 'g' }); };
const luT = () => { const l = luG(); return l && l.uid ? '지난번에는 ' + PVN[l.p] + (l.n ? '(' + l.n + ')' : '') + '로 들어왔어요' : ''; };
async function acNew() { const n = GK.N, a = gkA(); if (!n || !a) return; NS('acct', { ...a, q: 0 }); GK.N = null; UI.s = 'acct'; UI.t = 0; snd('tap', .4); await gkUp(n.rev + 1); luPut(); }
function acBack() { GK.N = null; NS('acct', null); NS('auth', NS('anon')); NET.tok = null; NET.exp = 0; NET.uid = null; snd('tap', .4); gkLogin(); }
function acAskSheet() {
  const a = gkA() || {}, l = luG() || {};
  sheet('처음 보는 계정이에요', 900, (X, Y) => {
    [[l, '지난번 계정', S.best > 1 ? ((S.best - 1) / 10 | 0) + 1 + '-' + ((S.best - 1) % 10 + 1) + '까지 했어요' : ''], [a, '지금 계정', '지킨 기록이 없어요']].forEach(([q, t, d], i) => { const cx = W / 2 + (i ? 172 : -172); if (i) x.globalAlpha = .45; gd('mshd', cx - 62, Y - 10, 124, 152); x.globalAlpha = 1; tl(t, cx, Y + 178, 32, '#333c70', 'center', 300); tl(q.n || PVN[q.p] || '구글', cx, Y + 224, 40, NAVY, 'center', 310); tl(d, cx, Y + 270, 30, i ? '#c2322f' : '#1d7a4a', 'center', 310); });
    tl('어느 쪽을 골라도 지난번 계정의 기록은 남아요', W / 2, Y + 336, 33, NAVY, 'center', 640);
    bt('acb', 'blue', W / 2 - 280, Y + 374, 560, 106, '지난번 계정으로 들어가기', acBack, { z: 36 }); bt('acn', 'blue', W / 2 - 280, Y + 492, 560, 106, '지금 기록을 이 계정에 지키기', acNew, { z: 36 });
  }, [['나중에', 'gray', () => { UI.s = ''; GK.lat = 1; snd('tap', .3); }]]);
}
/* 계정 지우기 */
let acKill = async tok => { try { const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: tok }) }); return r.ok ? 1 : 0; } catch (e) { return 0; } };
async function acDel() {
  if (LGD.busy) return; const a = gkA(); if (!a || !a.uid) return; LGD.busy = 1; LGD.msg = '구글 창에서 한 번 더 확인해 주세요'; NET.del = 1;
  try {
    let u; try { u = await gkPop(); } catch (e) { LGD.msg = '확인을 마치지 못했어요. 아무것도 안 지웠어요'; return; } if (!u || u.uid !== a.uid) { LGD.msg = '다른 계정이에요. 아무것도 안 지웠어요'; return; }
    LGD.msg = '지우는 중'; NS('auth', { refresh: u.tok }); NET.tok = null; NET.exp = 0; NET.uid = null; const g = await gkGet(a.uid); if (!g.ok) { LGD.msg = '서버에 안 이어져요. 조금 뒤에 다시 해 주세요'; return; }
    if (g.d && await gkPut(a.uid, { save: '', at: Date.now(), rev: g.d.rev + 1, dev: gkDev(), ep: EP, name: '지운기사', best: 0, pw: 0 }) !== 1) { LGD.msg = '지우지 못했어요. 다시 해 주세요'; return; }
    if (S.guild) { await fsReq('/guilds/' + S.guild + '/members/' + a.uid, { method: 'DELETE' }); S.guild = ''; }
    await fsReq('/playlogs/' + a.uid, { method: 'PATCH', body: JSON.stringify(fsF({ name: '지운기사', v: 0, ses: 0, at: 0, t0: 0, act: 0, last: 0, best: 0, pw: 0, up: 0, qk: 0, goal: 0, stM: 0, stA: 0, pf: 0, mn: 0, ab: 0, n: 0, cut: 0, log: '[]' })) });
    /* 순위와 도움 기사 칸은 없앨 수 없으니 이름만이라도 바로 바꾼다. 못 바꾼 것은 아래 요청으로 운영자가 지운다 */
    for (const q of ['/ranks/' + BP(WK()) + '/entries/', '/ranks/' + BA(WK()) + '/entries/', '/ranks/' + BG(WK()) + '/entries/', '/helpers/']) await fsReq(q + a.uid + '?updateMask.fieldPaths=name&currentDocument.exists=true', { method: 'PATCH', body: JSON.stringify(fsF({ name: '지운기사' })) });
    await fsReq('/inquiries?documentId=h' + Date.now(), { method: 'POST', body: JSON.stringify(fsF({ uid: a.uid, name: '지운기사', text: '[계정 지우기] 채팅과 순위에 남은 것을 지워 주세요 ' + a.uid })) });
    if (!(await acKill(NET.tok))) { LGD.msg = '기록은 지웠는데 로그인 정보가 남았어요. 한 번 더 눌러 주세요'; return; }
    NS('acct', null); NS('auth', null); NS('anon', null); NS('lu', null); NET.tok = null; NET.exp = 0; NET.uid = null; S.gka = 1; save(); LGD.done = 1; LGD.msg = ''; snd('win', .3);
  } finally { LGD.busy = 0; LGD.sure = 0; NET.del = 0; }
}
function acDelSheet() {
  sheet('계정 지우기', 800, (X, Y) => { x.globalAlpha = LGD.done ? .25 : .9; gd('mshd', W / 2 - 74, Y - 20, 148, 182); x.globalAlpha = 1;
    const L = LGD.done ? ['서버의 저장과 로그인 정보는 지웠어요', '채팅과 순위는 지워 달라고 요청했어요', '이 휴대폰에서 하던 게임은 그대로예요'] : !gkOn() ? ['지울 계정으로 먼저 로그인해 주세요', '이 휴대폰에만 있는 기록은 설정의', '「처음부터 다시」로 지울 수 있어요'] : ['서버에 지킨 기록과 로그인 정보를 지워요', '채팅과 순위는 운영자가 따로 지워요', '다른 휴대폰에서는 이어 할 수 없어요', '이 휴대폰에서 하던 게임은 그대로예요'];
    L.forEach((t, i) => tl(t, W / 2, Y + 210 + i * 50, 36, NAVY, 'center', 640)); if (LGD.msg) tl(LGD.msg, W / 2, Y + 446, 31, '#c2322f', 'center', 640); else if (LGD.sure) tl('한 번 더 누르면 되돌릴 수 없어요', W / 2, Y + 446, 33, '#c2322f', 'center', 640);
  }, LGD.done ? [['닫기', 'blue', () => { UI.s = ''; snd('tap', .3); }]] : !gkOn() ? [['닫기', 'gray', () => { UI.s = ''; snd('tap', .3); }], ['계정 고르기', 'blue', () => { UI.s = 'acct'; UI.t = 0; snd('tap', .4); }]] : [['그만두기', 'blue', () => { if (LGD.busy) return; UI.s = 'acct'; LGD.sure = 0; LGD.msg = ''; snd('tap', .3); }], [LGD.busy ? '지우는 중' : LGD.sure ? '정말 지우기' : '지우기', LGD.sure && !LGD.busy ? 'red' : 'gray', () => { if (LGD.busy) return; if (!LGD.sure) { LGD.sure = 1; LGD.msg = ''; return snd('no', .3); } acDel(); }]]);
}
function acDelGo() { LGD = { sure: 0, busy: 0, msg: '', done: 0 }; UI.s = 'acdel'; UI.t = 0; snd('tap', .4); }
/* 웹의 계정 지우기 안내에서 ?del=1 로 넘어옴 */
function acDelIn() { if (!/[?&]del=1/.test(location.search)) return; try { history.replaceState(null, '', location.pathname); } catch (e) { } let n = 0; const q = setInterval(() => { if (++n > 240) return clearInterval(q); if (typeof ready !== 'undefined' && ready && !UI.s && !UI.p) { clearInterval(q); acDelGo(); } }, 500); }
