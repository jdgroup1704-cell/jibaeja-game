'use strict';
/* ── 73판: 바닥이 비어 보이지 않게, 땅마다 바닥 물건 ──
   잰 것(12-29): 주인공 키는 버섯커 7%, 슬라임 4.7%, 세븐나이츠 5%, 우리 8.4%. 작아서가 아니라 바닥이 비어서 허전했다(그 게임들은 통나무, 뼈, 울타리가 놓여 있다).
   챗GPT와 정한 규칙: 한 화면에 셋이나 넷, 기사 키의 20~50%, 싸우는 줄은 비우고 위아래 가장자리에만, 배경과 같이 흐르고 스스로 움직이지 않음, 땅 색을 섞어 흐리게. 견주기 스위치 GNDO = 0 */
let GNDO = 1, GNDL = 0; const GNDP = [[0,0,147,113],[150,0,121,161],[274,0,148,110],[425,0,152,118],[0,164,150,96],[153,164,139,96],[295,164,118,121],[416,164,147,94],[0,288,141,113],[144,288,130,117],[277,288,127,85],[407,288,150,112],[0,408,112,108],[115,408,99,97],[217,408,117,105],[337,408,144,98],[484,408,125,96],[0,519,125,87],[128,519,144,122],[275,519,121,104]];
/* 땅마다 쓰는 것(갈색이 도는 방패 3번은 뺌). 줄: [바닥 높이, 크기, 첫 자리, 고르는 차례] */
const GNDK = [[0, 2, 1, 2], [4, 6, 5, 7], [8, 10, 11, 9], [12, 15, 13, 14], [16, 19, 18, 17]], GNDS = [[1012, .82, 140, 0], [1046, .74, 830, 1], [1022, .86, 1460, 2], [1618, 1.12, 430, 3], [1652, 1.2, 1090, 0], [1606, 1.06, 1800, 1]], GNDW = 1980;
const grImg = () => { if (IM.props) return IM.props; if (!GNDL) { GNDL = 1; load('props', 'art/props.webp').catch(() => { GNDL = 0; }); } return null; };
/* 배경을 깐 바로 뒤에 부른다. r: 땅 번호, kb: 배경 배율(같은 빠르기로 흐르게) */
/* 78판: 물감 느낌의 돌무더기와 풀은 새 배경과 따로 놀아 안 놓는다(짙은 선 기사 15%, 돌무더기 0~4%) */
const GN78 = 1;
function ground(r, kb) {
  if (!GNDO || GN78) return; const im = grImg(); if (!im) return; const lap = Math.floor(G.cam * kb / GNDW);
  for (const [i, [Y, z, x0, k]] of GNDS.entries()) { const p = x0 - G.cam * kb, n = Math.floor(p / GNDW), X = p - n * GNDW - 470, g = GNDP[GNDK[r][(k - n + i * 3 & 3)]], w = g[2] * z, h = g[3] * z; if (X < -430 - w || X > 1420) continue; x.drawImage(im, g[0], g[1], g[2], g[3], X - w / 2, Y - h, w, h); }
}
/* 적의 발밑: 작은 붉은 세모. 붉은 원(맞기 전 위험)과 헷갈리지 않게 모양부터 다르다 */
let GNDM = [];
const gndTop = () => { for (const f of GNDM) f(); GNDM = []; };
const foeMark = (X, Y, h, a = 1) => { if (typeof V3 === 'number' && V3 && a !== .99) return; /* 83판: 적은 모두 오른쪽에서 오고 내 편은 푸른 고리에 선다. 붉은 세모는 군더더기 */ if (GNDO && a > 0) GNDM.push(() => foeMk_(X, Y, h, a)); }, shMark = (X, Y, w, a) => GNDM.push(() => { x.globalAlpha = a; gd('star', X - w * .55, Y - w * .5, w * 1.1, w * 1.1); x.globalAlpha = 1; });
function foeMk_(X, Y, h, a) { const w = Math.max(34, Math.min(54, h * .24)); x.globalAlpha = a; gd('foet', X - w / 2, Y - w * .1, w, w); x.globalAlpha = 1; }
