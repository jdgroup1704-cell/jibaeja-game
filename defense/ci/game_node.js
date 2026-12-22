'use strict';
// 방치형 디펜스 — 스테이지가 끊기지 않고 이어지는 싸움 (12-18 새로 짠 코드 · 12-19 「30초」 없앰 · 이어 하기)
// 그림 · 효과 · 단추는 전부 드리미나 그림(art/). 코드는 그림을 놓고 움직이기만 한다.
// 숫자(체력 · 공격력 · 대기 시간)는 시험용 — 확정은 대표님 허락 뒤.

const W = 450, H = 800;
const HEADLESS = typeof window === 'undefined';
const Q = HEADLESS ? new Map() : new URLSearchParams(location.search);
const qget = k => (HEADLESS ? (globalThis.__Q || {})[k] : Q.get(k));

let seed = +(qget('seed') || 7);
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

// ---------- 시험용 숫자 (대표님 허락 전엔 판에 올리지 않음) ----------
// 바깥 화면(뽑기 · 장비 · 강화)이 넣는 값 — 바깥 화면이 없으면(로봇) 1배
const META = { atkMul: 1, wallMul: 1, critAdd: 0, goldMul: 1, stage: 1, mercs: [] };
const NUM = {
  raidT: 60, raidHpX: 0.85, raidDmg: 1, raidUp: 2, raidBar: 90,   // [R19] 주간 레이드: 60초 · 보스 한 단계 체력 = 그 스테이지 보스 · 쓰러뜨리면 다음 단계(× 1.6) · 보스가 성벽에 주는 피해 × 0.45(시험값 · 로봇 관문 gate_raid.js)
  legP: 0.15,   // [R13] 전설 카드가 나올 확률(스테이지 8부터 · 판마다 하나 · 시험값)
  wallHp: 6000,             // 성벽 체력
  heroAtk: 1500,            // 기본 공격력
  heroAspd: 1.6,            // 기본 공격 횟수 / 초
  mobHp0: 3900, mobHpUp: 1.31,   // 시험용 · 12-18 16:42 대표님 「몬스터가 왜 저리 빨리 죽냐」 → 1700→3900(×2.3) · 몹 수는 줄임 — 한 마리 가운데값 4대 · 2.3초 버팀(옛 2대 · 36%가 한 방)
                                 // 근거(오늘 조사): 킹덤 러시 가장 약한 고블린 24 체력 vs 첫 궁수탑 한 발 4~6 · 3단 7~11 → 4~5대 / 1~2레벨 탑 기준
    // 파동마다 몹 체력 배수
  mobDmg: 150,               // 몹이 성벽을 한 번 칠 때
  bossHpMul: 22,            // 보스 체력 = 10파동 몹 체력 × 이 값
  bossDmg: 420,
  waveLen: 2.0,             // 파동 하나 길이(초)
  waveMobs: w => Math.round((4 + 1.5 * w) * HK()), hordeK: 1.6,     // 파동마다 나오는 몹 수(12-18 16:4x 6+2w → 4+1.5w · 한 판 173 → 130마리 · 대신 단단하게)
  xpNeed: lv => 3 + lv * 3, // 카드 한 장에 필요한 처치 수
  cardGap: 5.0, // 카드 사이 최소 간격(게임 초) — 12-18 16:40 대표님 「스킬이 너무 빨리빨리 나와 계속 고르게 됨」 → 처치가 차도 6초 지나야 뜸 · 한 판 4~5장(옛 9~10장이 끝 무렵 몰려 뜸)
  upCost: lv => 100 + lv * 60, upMul: 0.2,   // 시험용 0.3→0.2
  sumCost: n => 150 + 150 * n,   // (옛 값 · 이제 한 방은 새벽 종 게이지로 씀)
  bellNeed: 35,             // 새벽 종: 처치 35마리면 가득 → 눌러서 화면 덮는 한 방(기획서 「내 생각」 · 시험용)
  leadP: 0.55,   // [12-22 C2] 별이 가장 높은 용병(2성부터)의 동료가 따라올 몫 · 나머지는 출전 용병 고르게
  mercCost: n => 60 + 30 * n,   // 싸움 중 용병 소환 값(쓸 때마다 오름 · 러쉬 로얄 · 운빨존많겜식 · 시험용)
  ostarMul: 1.5,            // [12-19] 바깥 별 승급(로비 · 조각): 별마다 용병 힘 ×1.3(시험값)
  star5: 1.35,   // [12-22 C2] 5성은 한 번 더 세짐(판에서 가장 큰 목표)
  starMul: 1.65,             // [12-22 C2] 1.45 → 1.65: 합칠수록 전체 힘이 줄어 이김이 73 → 64% 로 떨어지던 것(1.65 = 72%) · 판 안 합성: 같은 용병 같은 별 2명 → 별 +1(둘 합 2배보다 조금 적게 · 러쉬 로얄과 같은 「칸을 얻고 힘을 조금 잃음」)
  reso: { 2: 0.2, 3: 0.5 }, // 속성 공명: 성벽에 같은 속성 2명 +20% · 3명 이상 +50%(그 속성 용병 + 영웅 스킬)   // 소환 값: 쓸 때마다 오름(시험용 · 허락 전) — 한 판에 2~3번 터지는 「한 방」으로
  luckP: [0.45, 0.40, 0.15],   // 운빨 한 방: 꽝 · 2성 · 3성(R33 확률 공개 — 여기만 고치면 창 · 누리집이 따라감)
  sumDmg: 1.8,                // 소환 빛줄기 한 줄 피해 = 공격력 × 이 값(시험용)
  boltCap: 0.45,   // 영웅 번개 한 번에 몹 체력 최대 비율(R89)
  weakX: 1.6,   // 보스 약점 속성 배수(R85 · 시험값)
  critP: 0.15, critX: 2,   // 치명타(조사: 같은 종류 게임 대부분 10~20% · 2배)
  eliteHpMul: 25,           // 5파동 정예 = 그 파동 몹 25배(조사: 10파동 판에서 5파동 중간 보스)
  mobGold: 15,   // 몹이 줄어든 만큼 한 마리 금화를 올려 강화 · 소환 횟수를 그대로(10→15)
  dailyHp: 1.38,   // [12-19] 몹이 돌길에 모여 범위 공격이 잘 맞게 된 만큼 올림(관문 ⑱ · 1.0 → 규칙 3개 성벽 86~89%)   // 오늘의 한 판(12-18 · 시험값 · 허락 전): 규칙 체력 배율에 곱하는 공통 값 · 목표(로봇 궁수 1명 · 규칙 5개 × 4판): 규칙마다 이긴 판 2판 이상 · 규칙마다 성벽 최저 평균 85% 이하(규칙이 실제로 위협) · 규칙 장치가 실제로 일어남
  rushBoss: 30, rushUp: 2.2, rushSpd: 2.5, rushDmg: 3.5,   // 보스 러시(12-18 · 시험값 · 허락 전): 첫 보스 체력 = 몹 기본 × 30 · 다음 보스마다 ×2.2 · 보스 2.5배 빠르게 · 성벽 피해 ×3.5(보스마다 +20%) · 목표(로봇 궁수 1명) 평균 3~7마리 · 0마리 판 0 · 12 넘는 판 0 · 잰 값: 1.5배 → 16마리 319초(너무 쉬움) · 지금 값 → 6마리 약 2분
  nightUp: 2.1, nightLen: 90, nightGap: 0.42, nightSpd: 0.32,   // [12-19 R75 기술 맞춤 뒤 끝까지 100% → 1.85 = 19% → 1.8] [12-19] 돌길에 모인 몹 때문에 1.6 → 끝까지 88%(관문 ⑯ 막힘) → 1.7 = 평균 84초 · 끝까지 25%(8판) → 16판으로 늘려 다시 재니 1.7 = 13% · 1.67 = 평균 86초 · 끝까지 31% · 밤의 추격(12-18 · 시험값 · 허락 전): 10초마다 몹 체력 ×1.6 · 15초마다 몹 +32% 빠르게 · 90초 버티면 새벽 · 로봇: 1.25 → 100% 버팀(너무 쉬움) · 1.6/0.32/0.42 → 평균 85.9초 · 끝까지 38% · 관문 tools/gate_night.js
  towerUp: 1.77, towerWaves: 3,   // 무한 탑(12-18 · 시험값 · 대표님 허락 전): 층마다 몹 체력 ×1.6(로봇: 1.2 → 41층 · 1.35 → 22 · 1.45 → 17 · 1.55 → 13.5) · 한 층 = 파동 3 · 목표(로봇 궁수 1명) 평균 6~15층 · 1층 쓰러짐 0 · 40층 넘는 판 0
  // [12-19 새 싸움 틀] 스테이지 = 한 전투 90~120초: 1막(1~5) → 정예 습격(6) → 2막(7~11 · 위기 사건 1개) → 보스(12 · 3단계 · 40초 넘으면 분노) · 성벽 20% 아래 = 결사의 종
  //   조사: 웨이브 생존은 「살아남을지 모르는 정점」을 쌓아야 짜릿(bugnet) · 큰 놈 예고가 「아차」 긴장(Siege of Centauri) · 5파동 보스 앞 2초 멈춤 + 경고(가챠 디펜스 개발기) · 럭키 디펜스 지옥 = 더 센 보스 무작위
  stHpMul: 1.5, stHpEarly: 1.0, stEarlyTo: 7, stEarlyBump: 1.18,   // [12-19 R81] 동료 힘을 올린 뒤 초반이 다시 지루해져(스릴 ⑧ 24%) 2~6 스테이지만 몹 체력 ×1.12 — 뒤 스테이지에는 안 쌓임
    // 스테이지 판만: 몹 체력 배수 · 초반(2~7) 추가 성장 — 실제 손님(성장 로봇)이 초반에 성벽 100% 로 지루하게 이기던 것(12-19 스릴 관문)
  furyT: 12, furyCd: 0.45, furyHeal: 0.25,   // 결사의 종(성벽 20% 아래 한 번): 용병 분노 시간 · 쏘는 간격 배수 · 성벽 회복
  dirElite: 4, dirRush: 1.0, dirBat: 0.6, dirBoss: 1.4,   // 감독: 정예 한 마리 · 돌격대 한 마리 · 박쥐 · 보스가 「우리 편 가장 센 초당 피해 × 몇 초」는 버팀
  eliteDmg: 5,   // 정예가 성벽을 한 번 칠 때 보통 몹의 몇 배
  stXp: 0.19,   // 스테이지 판이 90~120초로 길어져 카드가 10장 → 처치당 경험치 ×0.38 로 고정값 ①(한 판 3~6장) 지킴
  glM: 0.74, faM: 0.34,   // [12-22] 모래시계 · 빠른 손이 용병에게도 듦(공격력 카드 길만 세던 것 · 길마다 이김 차이 줄임)
  icePw: 1.8, boltPw: 1.6, whPw: 1.7, evLP: 0.3, judgPw: 0.6,   // [12-22] 진화가 늘어 레이저 길만 83% · 얼음 42%(탄탄함 관문 G-c) → 2단계부터 길마다 세기를 고르게
  st1Gold: 390, st1Hp: 1.35, st1Late: 0.8, st1Boss: 0.3, st1Mob: 0.55,   // [12-22] 첫 판은 맞는 소리가 1초에 0.87번뿐(손맛 관문) → 몹을 더 보내면 쌓여서 짐(30판에 16번 이김) → 금화를 주고 시작해 용병이 처음부터 여럿 쏘게
  stCrowd: 1.3, stCrowdHp: 1.1,   // [12-19 땡땡 마법사] 몹 떼: 파동마다 몹 수 배수 · 그만큼 한 마리 체력 나눔
  reachY: 405,   // 스테이지 사정거리(이 줄보다 아래 온 몹만 맞음 · 몹 출발 200 · 성벽 606)
  // [12-22 16시 대표님 「몬스터가 오는 것도 스릴이 없다」 · 챗GPT와 숫자로 합의] 앞 60초에 성벽이 1~5%만 닳고 뒤에 몰려 있던 것 → 고비 셋(3 돌격대 · 6 방패 정예 · 9 위기) + 3초 전 예고 + 고비 뒤 숨 돌림 · 7파동부터 몹 수를 덜어 냄
  surgeW: { 3: 3, 6: 1.5, 9: 0.5 }, surgePack: 8, surgeCalm: 0.5, surgeWarn: 3.2, lateMob: 0.55, stGold: 1.4,   // 집중 사격(몹 하나를 다 같이 때리기)은 재 보고 뺌: 잘 고르나 아무거나 고르나 성벽 닳음 38 · 39%p 로 같음
 
  stWaves: 12, stWaveLen: 7.2, stEliteW: 6, stCrisisW: [9, 9], crisisLen: 10, bossEnrage: 40,
  nextWin: 3, nextLose: 5,   // [12-19] 이긴 뒤 3초 · 진 뒤 5초 결과를 보여 주고 저절로 다음 판(조사: Idle Kingdom Defense 자동 진행 + 반복 · Blade Idle 반복 모드 · 「졌을 때는 잠깐 멈춰야」 이용자 글)
  stageHpUp: 1.42,          // 스테이지마다 몹 체력 배수(12-19 1.55 → 1.42 · 스릴 관문 · 성장 로봇이 한계 스테이지에서 떨리게)
  // 동작 시간(게임 박자) — 그림 판 길이와 떼어 둠: 그림을 새로 만들어도 밸런스가 안 바뀌게(12-18 판 값 그대로)
  cleaveN: 2, cleaveR: 62, cleaveK: 0.5,   // 칼바람 퍼짐(몇 마리 · 거리 · 피해 몫)
  T: { mobSpeed: 26, bossSpeed: 36, heroSpeed: 200, mobAtk: 1.1, bossAtk: 1.6, mobHit: 0.28, bossHit: 0.3, mobRoar: 1.2, bossRoar: 1.6, heroSkill: 0.8, heroHit: 0.45, heroAtk: 0.5, die: 0.52 },   // [12-21 20시 대표님 「슬로우 같고 부자연스럽다」] 옛 값 = 원본 영상 길이 그대로(맞으면 1.75초 굳음 · 쓰러짐 3.6초 · 한 번 때리기 3초) → 게임 박자
  atkK: 0.24, bossAtkK: 1.6 / 3.6,   // 때리는 박자가 빨라진 만큼 한 번 피해를 줄임(초당 피해 같음)
};
// 그림 판을 정해진 시간(sec)에 맞춰 돌리는 빠르기
const fitRate = (who, m, sec) => { const s = SHEET[who][m]; return s ? (s.n / s.fps) / sec : 1; };

// ---------- 카드 12장 ----------
const CARDS = [
  { id: 'laser', name: '레이저 폭발', ic: 'ic_01', col: 'pink', d: '레이저 3줄이 적을 꿰뚫는다', max: 3 },
  { id: 'laser2', name: '레이저 갈래', ic: 'ic_02', col: 'pink', d: '레이저 줄 +3', need: 'laser', max: 3 },
  { id: 'laser3', name: '레이저 증폭', ic: 'ic_03', col: 'pink', d: '레이저 피해 +50%', need: 'laser', max: 3 },
  { id: 'pow', name: '힘 모으기', ic: 'ic_04', col: 'pink', d: '공격력 +30%', max: 5 },
  { id: 'ice', name: '얼음 화살', ic: 'ic_05', col: 'blue', d: '얼음 화살 6발 발사', max: 3 },
  { id: 'ice2', name: '화살비', ic: 'ic_06', col: 'blue', d: '얼음 화살 +4발', need: 'ice', max: 3 },
  { id: 'ice3', name: '꽁꽁 얼음', ic: 'ic_07', col: 'blue', d: '맞은 적 느려짐 · 피해 +45%', need: 'ice', max: 2 },
  { id: 'glass', name: '모래시계', ic: 'ic_08', col: 'blue', d: '모든 스킬 대기 -25% · 용병도 빨라짐', max: 3 },
  { id: 'bolt', name: '번개', ic: 'ic_09', col: 'gold', d: '번개 3번 내리침', max: 3 },
  { id: 'bolt2', name: '연쇄 번개', ic: 'ic_10', col: 'gold', d: '번개가 2명에게 튐', need: 'bolt', max: 2 },
  { id: 'bolt3', name: '뇌우', ic: 'ic_11', col: 'gold', d: '번개 +3번 · 피해 +25%', need: 'bolt', max: 3 },
  { id: 'fast', name: '빠른 손', ic: 'ic_12', col: 'gold', d: '공격 속도 +35% · 용병도 빨라짐', max: 4 },
  // 진화 카드(조사: 서바이버류 「진화」 · 카드 합치기) — 기본 스킬 2단계 + 짝 카드 1장이면 나옴
  { id: 'evoL', name: '빛의 심판', ic: 'ic_03', col: 'evo', d: '진화 · 5초마다 빛줄기 24줄이 화면을 덮는다', req: n => n('laser') >= 2 && n('laser2') >= 1, max: 1 },
  { id: 'evoI', name: '눈보라', ic: 'ic_06', col: 'evo', d: '진화 · 얼음 화살 2배 · 맞으면 모두 느려짐', req: n => n('ice') >= 2 && n('ice2') >= 1, max: 1 },
  { id: 'evoB', name: '천벌', ic: 'ic_11', col: 'evo', d: '진화 · 번개가 옆 적 6명에게 튄다', req: n => n('bolt') >= 2 && n('bolt3') >= 1, max: 1 },
  // [12-19 로드맵 R72 · 근거: 서바이버.io 진화(EVO) = 무기 + 짝 패시브가 모이면 진화형 · 판마다 길이 갈림] 새 줄기 3개(유성 · 회오리 · 성벽 수호) + 진화 3 + 두 줄기 합체 3
  { id: 'meteor', name: '유성', ic: 'fx_sfire', col: 'pink', d: '유성 2개가 떨어져 둘레를 태운다', max: 3 },
  { id: 'meteor2', name: '유성우', ic: 'fx_i_fire', col: 'pink', d: '유성 +2개', need: 'meteor', max: 3 },
  { id: 'meteor3', name: '불바다', ic: 'fx_p_fire', col: 'pink', d: '유성 피해 +50% · 범위 +20%', need: 'meteor', max: 2 },
  { id: 'whirl', name: '회오리', ic: 'fx_i_tornado', col: 'blue', d: '회오리가 길을 거슬러 올라가며 친다', max: 3 },
  { id: 'whirl2', name: '쌍회오리', ic: 'fx_swind', col: 'blue', d: '회오리 +1개', need: 'whirl', max: 2 },
  { id: 'whirl3', name: '밀어내기', ic: 'fx_p_cloud', col: 'blue', d: '맞은 몹을 뒤로 밀어냄 · 피해 +30%', need: 'whirl', max: 2 },
  { id: 'aegis', name: '성벽 수호', ic: 'fx_p_shield', col: 'gold', d: '8초마다 성벽 2.6% 회복 · 성벽 앞 충격파', max: 3 },
  { id: 'aegis2', name: '축복', ic: 'fx_p_heart', col: 'gold', d: '회복 +1% · 회복할 때 금화', need: 'aegis', max: 2 },
  { id: 'evoM', name: '종말의 비', ic: 'fx_i_fire', col: 'evo', d: '진화 · 유성 10개가 화면을 덮는다', req: n => n('meteor') >= 2 && n('meteor2') >= 1, max: 1 },
  { id: 'evoW', name: '대폭풍', ic: 'fx_i_tornado', col: 'evo', d: '진화 · 회오리 2배 크기 · 2번 왕복', req: n => n('whirl') >= 2 && n('whirl3') >= 1, max: 1 },
  { id: 'evoA', name: '성역', ic: 'fx_p_shield', col: 'evo', d: '진화 · 회복할 때 모든 몹에게 빛 피해', req: n => n('aegis') >= 2 && n('aegis2') >= 1, max: 1 },
  { id: 'fuseS', name: '증기 폭발', ic: 'fx_i_ice', col: 'evo', d: '합체 · 느려진 몹에 유성 피해 2배', req: n => n('meteor') >= 2 && n('ice') >= 2, max: 1 },
  { id: 'fuseT', name: '번개 폭풍', ic: 'fx_i_bolt', col: 'evo', d: '합체 · 회오리가 번개를 뿌린다', req: n => n('whirl') >= 2 && n('bolt') >= 2, max: 1 },
  // [12-19 R72 2차] 무기 + 짝 패시브 진화 6 · 두 줄기 합체 8 → 진화 · 합체 모두 20쌍
  { id: 'evoLP', name: '분광 레이저', ic: 'ic_02', col: 'evo', d: '진화 · 레이저 피해 +30%', req: n => n('laser') >= 2 && n('pow') >= 2, max: 1 },
  { id: 'evoIG', name: '시간 정지', ic: 'ic_08', col: 'evo', d: '진화 · 얼음 맞은 몹이 거의 멈춤', req: n => n('ice') >= 2 && n('glass') >= 1, max: 1 },
  { id: 'evoBF', name: '번개 손', ic: 'ic_12', col: 'evo', d: '진화 · 번개 대기 -40%', req: n => n('bolt') >= 2 && n('fast') >= 2, max: 1 },
  { id: 'evoMP', name: '혜성', ic: 'fx_sfire', col: 'evo', d: '진화 · 유성 범위 +50%', req: n => n('meteor') >= 2 && n('pow') >= 2, max: 1 },
  { id: 'evoWG', name: '태풍의 눈', ic: 'fx_swind', col: 'evo', d: '진화 · 회오리가 한 번 더 왕복', req: n => n('whirl') >= 2 && n('glass') >= 1, max: 1 },
  { id: 'evoAF', name: '불굴', ic: 'fx_p_shield', col: 'evo', d: '진화 · 성벽 수호 대기 -40%', req: n => n('aegis') >= 2 && n('fast') >= 1, max: 1 },
  { id: 'fuseLI', name: '서리 레이저', ic: 'ic_05', col: 'evo', d: '합체 · 레이저에 맞으면 느려짐', req: n => n('laser') >= 2 && n('ice') >= 2, max: 1 },
  { id: 'fuseLB', name: '번개 레이저', ic: 'ic_10', col: 'evo', d: '합체 · 레이저가 맞힐 때 15% 번개', req: n => n('laser') >= 2 && n('bolt') >= 2, max: 1 },
  { id: 'fuseMW', name: '화염 회오리', ic: 'fx_p_fire', col: 'evo', d: '합체 · 회오리 피해 +80%', req: n => n('meteor') >= 2 && n('whirl') >= 2, max: 1 },
  { id: 'fuseBA', name: '정전기 방벽', ic: 'fx_i_bolt', col: 'evo', d: '합체 · 회복할 때 번개 6번', req: n => n('bolt') >= 2 && n('aegis') >= 2, max: 1 },
  { id: 'fuseIA', name: '서리 방벽', ic: 'fx_i_ice', col: 'evo', d: '합체 · 회복할 때 모든 몹 느려짐', req: n => n('ice') >= 2 && n('aegis') >= 2, max: 1 },
  { id: 'fuseMA', name: '불사조 깃', ic: 'fx_p_heart', col: 'evo', d: '합체 · 유성 하나마다 성벽 0.3% 회복', req: n => n('meteor') >= 2 && n('aegis') >= 2, max: 1 },
  { id: 'fuseIW', name: '눈폭풍', ic: 'fx_p_cloud', col: 'evo', d: '합체 · 회오리에 맞으면 느려짐', req: n => n('ice') >= 2 && n('whirl') >= 2, max: 1 },
  { id: 'fuseLM', name: '태양 불꽃', ic: 'fx_i_star', col: 'evo', d: '합체 · 유성이 떨어진 자리에 레이저 3줄', req: n => n('laser') >= 2 && n('meteor') >= 2, max: 1 },
  { id: 'fuseP', name: '빛의 방벽', ic: 'fx_p_star', col: 'evo', d: '합체 · 레이저가 맞힐 때마다 성벽 회복', req: n => n('laser') >= 2 && n('aegis') >= 2, max: 1 },
  // [12-20 R13 41 → 60장] 근거: 서바이버.io = 패시브 6~8종이 진화 짝이 됨 · 궁수의 전설 = 드물게 나오는 「전설 능력」 한 장이 판을 바꿈 · 우리 색: 용병 · 종 · 금화처럼 이 게임에만 있는 것에 붙는 패시브
  { id: 'crit', name: '치명 일격', ic: 'k_swords', col: 'gold', d: '치명타 확률 +6%', max: 3 },
  { id: 'drill', name: '용병 훈련', ic: 'ic_merc', col: 'pink', d: '용병 피해 +20%', max: 3 },
  { id: 'bellc', name: '종 공명', ic: 'k_bell', col: 'gold', d: '새벽 종이 25% 빨리 참', max: 2 },
  { id: 'gmag', name: '금화 자석', ic: 'fx_p_coin', col: 'gold', d: '몹 금화 +20%', max: 3 },
  { id: 'wallup', name: '두꺼운 성벽', ic: 'k_shield', col: 'blue', d: '성벽 최대 +15% · 바로 15% 회복', max: 3 },
  { id: 'evoCL', name: '분노의 일격', ic: 'k_swords', col: 'evo', d: '진화 · 레이저 · 치명타 +40%', req: n => n('crit') >= 2 && n('laser') >= 2, max: 1 },
  { id: 'evoCI', name: '얼음 송곳', ic: 'fx_i_ice', col: 'evo', d: '진화 · 얼음 피해 +50%', req: n => n('crit') >= 2 && n('ice') >= 2, max: 1 },
  { id: 'evoDB', name: '번개 군단', ic: 'fx_i_bolt', col: 'evo', d: '진화 · 번개 +40% · 용병 +20%', req: n => n('drill') >= 2 && n('bolt') >= 2, max: 1 },
  { id: 'evoGM', name: '황금 유성', ic: 'fx_p_coin', col: 'evo', d: '진화 · 유성 +40% · 금화 +20%', req: n => n('gmag') >= 2 && n('meteor') >= 2, max: 1 },
  { id: 'evoBW', name: '종의 바람', ic: 'fx_swind', col: 'evo', d: '진화 · 회오리 +50% · 종 +20%', req: n => n('bellc') >= 1 && n('whirl') >= 2, max: 1 },
  { id: 'evoWA', name: '철옹성', ic: 'fx_p_shield', col: 'evo', d: '진화 · 성벽 수호 회복 +1.5%', req: n => n('wallup') >= 2 && n('aegis') >= 2, max: 1 },
  // 전설 카드: 스테이지 8부터 · 카드 고를 때 15%로 한 장 · 판마다 하나(근거: 궁수의 전설 「전설 능력」)
  { id: 'legKing', name: '왕의 칼', ic: 'ic_crown', col: 'evo', leg: 1, d: '전설 · 공격력 +60%', max: 1 },
  { id: 'legHaste', name: '시간 가속', ic: 'ic_08', col: 'evo', leg: 1, d: '전설 · 모든 스킬 대기 -20%', max: 1 },
  { id: 'legArmy', name: '용병 총동원', ic: 'ic_merc', col: 'evo', leg: 1, d: '전설 · 용병 피해 +50%', max: 1 },
  { id: 'legGold', name: '황금 왕관', ic: 'ic_crown', col: 'evo', leg: 1, d: '전설 · 금화 +60%', max: 1 },
  { id: 'legWall', name: '불멸의 성벽', ic: 'k_shield', col: 'evo', leg: 1, d: '전설 · 성벽 +40% · 바로 회복', max: 1 },
  { id: 'legCrit', name: '운명의 일격', ic: 'fx_p_star', col: 'evo', leg: 1, d: '전설 · 치명 +15% · 치명타 +50%', max: 1 },
  { id: 'legDragon', name: '용의 심장', ic: 'fx_p_fire', col: 'evo', leg: 1, d: '전설 · 모든 스킬 피해 +30%', max: 1 },
  { id: 'legBell', name: '새벽의 종', ic: 'k_bell', col: 'evo', leg: 1, d: '전설 · 새벽 종이 60% 빨리 참', max: 1 },
];
const CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));

// ---------- 동작 판 정보(빌드 때 채움) ----------
const SHEET = {"hero": {"fx": 527.3, "fy": 676.9, "ch": 416.2, "stride": 0.9, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 224, "crop": [191, 193, 542]}, "run": {"n": 16, "fps": 24, "cols": 6, "cs": 240, "crop": [184, 178, 580]}, "attack": {"n": 33, "fps": 20, "cols": 6, "cs": 272, "crop": [85, 91, 651], "fx": 482.3, "fy": 578.1, "ch": 207.1}, "skill": {"n": 35, "fps": 8, "cols": 6, "cs": 320, "crop": [64, 0, 821], "fx": 482.2, "fy": 577.3, "ch": 236.0}, "hit": {"n": 23, "fps": 10, "cols": 6, "cs": 320, "crop": [0, 0, 960]}, "die": {"n": 35, "fps": 8, "cols": 6, "cs": 272, "crop": [98, 198, 640]}, "lobby": {"n": 25, "fps": 10, "cols": 6, "cs": 224, "crop": [-44, 240, 809], "fx": 302.7, "fy": 1002.0, "ch": 705.0}}, "mob": {"fx": 497.6, "fy": 608.6, "ch": 279.7, "stride": 0.65, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 144, "crop": [268, 284, 380]}, "run": {"n": 20, "fps": 24, "cols": 6, "cs": 160, "crop": [261, 279, 389]}, "attack": {"n": 25, "fps": 10, "cols": 6, "cs": 224, "crop": [137, 255, 570]}, "skill": {"n": 27, "fps": 8, "cols": 6, "cs": 224, "crop": [170, 110, 580]}, "hit": {"n": 23, "fps": 12, "cols": 6, "cs": 320, "crop": [0, 0, 960], "fx": 522.0, "fy": 885.0, "ch": 780.0}, "die": {"n": 29, "fps": 8, "cols": 6, "cs": 256, "crop": [107, 173, 626]}}, "boss": {"fx": 555.7, "fy": 710.1, "ch": 474.3, "stride": 0.55, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 288, "crop": [181, 147, 631]}, "run": {"n": 24, "fps": 24, "cols": 6, "cs": 320, "crop": [139, 121, 682]}, "attack": {"n": 23, "fps": 10, "cols": 6, "cs": 320, "crop": [69, 5, 830]}, "skill": {"n": 31, "fps": 8, "cols": 6, "cs": 320, "crop": [112, 24, 779]}, "hit": {"n": 26, "fps": 10, "cols": 6, "cs": 320, "crop": [70, 0, 890]}, "die": {"n": 37, "fps": 8, "cols": 6, "cs": 320, "crop": [0, 0, 960]}}, "archer": {"fx": 534.0, "fy": 794.8, "ch": 605.6, "stride": 0.9, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 192, "crop": [137, 101, 770]}, "run": {"n": 24, "fps": 24, "cols": 6, "cs": 176, "crop": [177, 127, 737]}, "attack": {"n": 20, "fps": 12, "cols": 6, "cs": 224, "crop": [0, 0, 960]}, "skill": {"n": 37, "fps": 10, "cols": 6, "cs": 208, "crop": [116, 32, 844]}, "hit": {"n": 27, "fps": 12, "cols": 6, "cs": 224, "crop": [0, 0, 960]}, "die": {"n": 23, "fps": 8, "cols": 6, "cs": 224, "crop": [0, 0, 960]}, "lobby": {"n": 37, "fps": 10, "cols": 6, "cs": 224, "crop": [-54, 290, 795], "fx": 457.1, "fy": 1028.2, "ch": 699.2}}, "fire": {"fx": 490.5, "fy": 734.3, "ch": 493.9, "stride": 0.9, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 192, "crop": [201, 145, 654]}, "run": {"n": 16, "fps": 24, "cols": 6, "cs": 192, "crop": [232, 136, 668]}, "attack": {"n": 23, "fps": 12, "cols": 6, "cs": 192, "crop": [215, 95, 658], "fx": 475.5, "fy": 605.6, "ch": 246.8}, "skill": {"n": 36, "fps": 8, "cols": 6, "cs": 176, "crop": [226, 128, 617], "fx": 473.2, "fy": 604.8, "ch": 245.4}, "hit": {"n": 27, "fps": 12, "cols": 6, "cs": 224, "crop": [101, 59, 765]}, "die": {"n": 32, "fps": 8, "cols": 6, "cs": 288, "crop": [0, 0, 960]}, "lobby": {"n": 20, "fps": 10, "cols": 6, "cs": 224, "crop": [3, 347, 746], "fx": 302.7, "fy": 1039.7, "ch": 649.4}}, "frost": {"fx": 452.5, "fy": 714.3, "ch": 467.9, "stride": 0.9, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 192, "crop": [168, 180, 607]}, "run": {"n": 30, "fps": 24, "cols": 6, "cs": 288, "crop": [9, 5, 923]}, "attack": {"n": 20, "fps": 12, "cols": 6, "cs": 224, "crop": [43, 83, 737]}, "skill": {"n": 39, "fps": 10, "cols": 6, "cs": 288, "crop": [0, 0, 960], "fx": 473.3, "fy": 593.3, "ch": 363.3}, "hit": {"n": 26, "fps": 12, "cols": 6, "cs": 288, "crop": [0, 0, 960]}, "die": {"n": 36, "fps": 8, "cols": 6, "cs": 288, "crop": [0, 0, 955]}, "lobby": {"n": 33, "fps": 10, "cols": 6, "cs": 224, "crop": [20, 294, 720], "fx": 383.2, "fy": 962.6, "ch": 626.8}}, "dwarf": {"fx": 379.3, "fy": 715.4, "ch": 442.3, "stride": 0.8, "idle": {"n": 26, "fps": 5, "cols": 6, "cs": 192, "crop": [127, 189, 598]}, "run": {"n": 10, "fps": 12, "cols": 6, "cs": 160, "crop": [202, 206, 528], "fx": 499.0, "fy": 595.4, "ch": 240.9}, "attack": {"n": 19, "fps": 12, "cols": 6, "cs": 304, "crop": [0, 0, 960]}, "skill": {"n": 32, "fps": 10, "cols": 6, "cs": 256, "crop": [0, 5, 830]}, "hit": {"n": 25, "fps": 12, "cols": 6, "cs": 304, "crop": [0, 0, 960]}, "die": {"n": 21, "fps": 8, "cols": 6, "cs": 304, "crop": [0, 0, 960]}, "lobby": {"n": 20, "fps": 10, "cols": 6, "cs": 224, "crop": [50, 286, 714], "fx": 403.8, "fy": 961.8, "ch": 618.4}}, "bat": {"fx": 359.5, "fy": 715.2, "ch": 157.5, "stride": 0.7, "idle": {"n": 7, "fps": 6, "cols": 6, "cs": 160, "crop": [153, 439, 413]}, "run": {"n": 7, "fps": 10, "cols": 6, "cs": 160, "crop": [153, 439, 413]}, "attack": {"n": 31, "fps": 12, "cols": 6, "cs": 160, "crop": [-70, 226, 858], "fx": 359.0, "fy": 783.7, "ch": 311.0}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 160, "crop": [-70, 226, 858], "fx": 359.0, "fy": 783.7, "ch": 311.0}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 160, "crop": [69, 336, 591]}, "die": {"n": 37, "fps": 10, "cols": 6, "cs": 160, "crop": [69, 336, 591]}, "fly": true}, "mage": {"fx": 371.1, "fy": 955.2, "ch": 600.9, "stride": 1.2, "idle": {"n": 17, "fps": 6, "cols": 6, "cs": 160, "crop": [-39, 259, 763]}, "run": {"n": 17, "fps": 20, "cols": 6, "cs": 160, "crop": [-39, 259, 763]}, "attack": {"n": 22, "fps": 12, "cols": 6, "cs": 160, "crop": [-265, 47, 1248]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 160, "crop": [-265, 47, 1248]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 160, "crop": [-41, 246, 801]}, "die": {"n": 39, "fps": 10, "cols": 6, "cs": 160, "crop": [-41, 246, 801]}}, "ghost": {"fx": 371.4, "fy": 994.1, "ch": 733.2, "stride": 0.6, "idle": {"n": 17, "fps": 6, "cols": 6, "cs": 160, "crop": [-74, 212, 869]}, "run": {"n": 17, "fps": 20, "cols": 6, "cs": 160, "crop": [-74, 212, 869]}, "attack": {"n": 26, "fps": 12, "cols": 6, "cs": 160, "crop": [-103, 178, 924]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 160, "crop": [-103, 178, 924]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 160, "crop": [-299, -19, 1316]}, "die": {"n": 42, "fps": 10, "cols": 6, "cs": 160, "crop": [-299, -19, 1316]}, "fly": true, "bob": 0.08}, "shield": {"fx": 320.2, "fy": 996.3, "ch": 731.7, "stride": 1.1, "idle": {"n": 22, "fps": 6, "cols": 6, "cs": 160, "crop": [-69, 196, 877]}, "run": {"n": 22, "fps": 20, "cols": 6, "cs": 160, "crop": [-69, 196, 877]}, "attack": {"n": 27, "fps": 12, "cols": 6, "cs": 160, "crop": [-125, 165, 968]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 160, "crop": [-125, 165, 968]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 160, "crop": [-96, 221, 911]}, "die": {"n": 42, "fps": 10, "cols": 6, "cs": 160, "crop": [-96, 221, 911]}}, "orc": {"fx": 351.9, "fy": 1048.6, "ch": 834.8, "stride": 0.75, "idle": {"n": 9, "fps": 6, "cols": 6, "cs": 160, "crop": [-119, 149, 966]}, "run": {"n": 9, "fps": 10, "cols": 6, "cs": 160, "crop": [-119, 149, 966]}, "attack": {"n": 26, "fps": 12, "cols": 6, "cs": 160, "crop": [-171, 128, 1087]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 160, "crop": [-171, 128, 1087]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 160, "crop": [-146, 136, 1011]}, "die": {"n": 39, "fps": 10, "cols": 6, "cs": 160, "crop": [-146, 136, 1011]}}, "golem": {"fx": 386.9, "fy": 881.3, "ch": 416.4, "stride": 0.7, "idle": {"n": 37, "fps": 10, "cols": 6, "cs": 176, "crop": [142, 435, 479]}, "attack": {"n": 24, "fps": 12, "cols": 6, "cs": 176, "crop": [55, 236, 727]}, "skill": {"n": 36, "fps": 12, "cols": 6, "cs": 176, "crop": [-44, 68, 807], "fx": 364.1, "fy": 742.0, "ch": 178.8}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-26, 245, 771]}, "die": {"n": 42, "fps": 10, "cols": 6, "cs": 176, "crop": [-26, 245, 771]}, "lobby": {"n": 39, "fps": 10, "cols": 6, "cs": 208, "crop": [39, 368, 566], "fx": 420.0, "fy": 895.9, "ch": 443.5}}, "falcon": {"fx": 390.2, "fy": 878.3, "ch": 448.7, "stride": 0.7, "idle": {"n": 19, "fps": 10, "cols": 6, "cs": 176, "crop": [93, 388, 523]}, "attack": {"n": 27, "fps": 12, "cols": 6, "cs": 176, "crop": [-30, 7, 915]}, "skill": {"n": 47, "fps": 12, "cols": 6, "cs": 176, "crop": [-127, -47, 965], "fx": 350.0, "fy": 716.7, "ch": 162.2}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "die": {"n": 39, "fps": 10, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "lobby": {"n": 20, "fps": 10, "cols": 6, "cs": 208, "crop": [49, 350, 589], "fx": 420.7, "fy": 899.4, "ch": 489.9}}, "axe": {"fx": 328.1, "fy": 880.6, "ch": 433.5, "stride": 0.7, "idle": {"n": 31, "fps": 10, "cols": 6, "cs": 176, "crop": [60, 410, 502]}, "attack": {"n": 33, "fps": 12, "cols": 6, "cs": 176, "crop": [34, 354, 575], "fx": 341.1, "fy": 801.6, "ch": 305.4}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [83, 379, 487], "fx": 337.6, "fy": 802.4, "ch": 290.5}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-103, 140, 924]}, "die": {"n": 36, "fps": 10, "cols": 6, "cs": 176, "crop": [-103, 140, 924]}, "lobby": {"n": 39, "fps": 10, "cols": 6, "cs": 208, "crop": [-66, 212, 731], "fx": 364.5, "fy": 897.3, "ch": 463.9}}, "goblin": {"fx": 396.2, "fy": 882.8, "ch": 431.8, "stride": 0.7, "idle": {"n": 16, "fps": 10, "cols": 6, "cs": 176, "crop": [132, 414, 500]}, "attack": {"n": 31, "fps": 12, "cols": 6, "cs": 176, "crop": [109, 247, 676]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-28, 71, 861], "fx": 378.0, "fy": 799.9, "ch": 283.7}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-221, 34, 1161]}, "die": {"n": 36, "fps": 10, "cols": 6, "cs": 176, "crop": [-221, 34, 1161]}, "lobby": {"n": 39, "fps": 10, "cols": 6, "cs": 208, "crop": [-112, 383, 903], "fx": 422.0, "fy": 1260.0, "ch": 807.5}}, "blade": {"fx": 331.8, "fy": 875.4, "ch": 448.7, "stride": 0.7, "idle": {"n": 21, "fps": 10, "cols": 6, "cs": 176, "crop": [100, 394, 523]}, "attack": {"n": 29, "fps": 12, "cols": 6, "cs": 176, "crop": [-32, 274, 754], "fx": 375.0, "fy": 796.7, "ch": 299.9}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-185, 56, 1089]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "die": {"n": 36, "fps": 10, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "lobby": {"n": 42, "fps": 10, "cols": 6, "cs": 208, "crop": [31, 288, 682], "fx": 424.5, "fy": 891.3, "ch": 482.0}}, "phoenix": {"fx": 364.8, "fy": 874.2, "ch": 422.7, "stride": 0.7, "idle": {"n": 39, "fps": 10, "cols": 6, "cs": 176, "crop": [114, 412, 496]}, "attack": {"n": 34, "fps": 12, "cols": 6, "cs": 176, "crop": [197, 367, 512], "fx": 352.6, "fy": 797.5, "ch": 288.0}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [191, 319, 557], "fx": 355.6, "fy": 796.9, "ch": 284.8}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-60, 195, 839]}, "die": {"n": 41, "fps": 10, "cols": 6, "cs": 176, "crop": [-60, 195, 839]}, "lobby": {"n": 46, "fps": 10, "cols": 6, "cs": 208, "crop": [63, 360, 578], "fx": 379.8, "fy": 893.5, "ch": 458.5}}, "storm": {"fx": 336.5, "fy": 882.4, "ch": 431.4, "stride": 0.7, "idle": {"n": 19, "fps": 10, "cols": 6, "cs": 176, "crop": [118, 423, 493]}, "attack": {"n": 22, "fps": 12, "cols": 6, "cs": 176, "crop": [-7, 330, 477], "fx": 356.2, "fy": 747.4, "ch": 190.5}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-253, -16, 1225]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-268, 3, 1255]}, "die": {"n": 37, "fps": 10, "cols": 6, "cs": 176, "crop": [-268, 3, 1255]}, "lobby": {"n": 37, "fps": 10, "cols": 6, "cs": 208, "crop": [73, 344, 593], "fx": 423.7, "fy": 894.2, "ch": 456.2}}, "dragon": {"fx": 331.5, "fy": 882.4, "ch": 449.4, "stride": 0.7, "idle": {"n": 41, "fps": 10, "cols": 6, "cs": 176, "crop": [90, 375, 538]}, "attack": {"n": 28, "fps": 12, "cols": 6, "cs": 176, "crop": [-36, 307, 602], "fx": 343.7, "fy": 803.0, "ch": 297.6}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-42, 231, 765]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-107, 188, 932]}, "die": {"n": 40, "fps": 10, "cols": 6, "cs": 176, "crop": [-107, 188, 932]}, "lobby": {"n": 27, "fps": 10, "cols": 6, "cs": 208, "crop": [-54, 219, 761], "fx": 341.1, "fy": 895.9, "ch": 475.6}}, "monk": {"fx": 339.1, "fy": 880.5, "ch": 429.6, "stride": 0.7, "idle": {"n": 20, "fps": 10, "cols": 6, "cs": 176, "crop": [88, 423, 491]}, "attack": {"n": 26, "fps": 12, "cols": 6, "cs": 176, "crop": [102, 434, 375], "fx": 349.2, "fy": 747.2, "ch": 191.8}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [18, 307, 683], "fx": 355.6, "fy": 745.5, "ch": 190.2}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [14, 286, 661]}, "die": {"n": 51, "fps": 10, "cols": 6, "cs": 176, "crop": [14, 286, 661]}, "lobby": {"n": 22, "fps": 10, "cols": 6, "cs": 208, "crop": [-11, 311, 627], "fx": 338.7, "fy": 898.8, "ch": 461.2}}, "snow": {"fx": 335.8, "fy": 886.9, "ch": 438.6, "stride": 0.7, "idle": {"n": 34, "fps": 10, "cols": 6, "cs": 176, "crop": [67, 420, 498]}, "attack": {"n": 28, "fps": 12, "cols": 6, "cs": 176, "crop": [-31, 136, 795]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-130, -3, 979]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-285, -18, 1288]}, "die": {"n": 45, "fps": 10, "cols": 6, "cs": 176, "crop": [-285, -18, 1288]}, "lobby": {"n": 40, "fps": 10, "cols": 6, "cs": 208, "crop": [-2, 344, 593], "fx": 371.5, "fy": 899.9, "ch": 464.7}}, "lancer": {"fx": 336.6, "fy": 878.1, "ch": 437.2, "stride": 0.7, "idle": {"n": 17, "fps": 10, "cols": 6, "cs": 176, "crop": [100, 384, 527]}, "attack": {"n": 28, "fps": 12, "cols": 6, "cs": 176, "crop": [-35, 295, 619]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-40, 164, 799]}, "die": {"n": 41, "fps": 10, "cols": 6, "cs": 176, "crop": [-40, 164, 799]}, "lobby": {"n": 29, "fps": 10, "cols": 6, "cs": 208, "crop": [-19, 331, 608], "fx": 343.5, "fy": 898.1, "ch": 470.6}}, "icequeen": {"fx": 364.0, "fy": 879.2, "ch": 432.8, "stride": 0.7, "idle": {"n": 21, "fps": 10, "cols": 6, "cs": 176, "crop": [109, 390, 525]}, "attack": {"n": 28, "fps": 12, "cols": 6, "cs": 176, "crop": [-187, -12, 1093]}, "skill": {"n": 44, "fps": 12, "cols": 6, "cs": 176, "crop": [-169, -51, 1057], "fx": 353.5, "fy": 741.8, "ch": 186.2}, "hit": {"n": 8, "fps": 16, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "die": {"n": 38, "fps": 10, "cols": 6, "cs": 176, "crop": [-299, -19, 1316]}, "lobby": {"n": 46, "fps": 10, "cols": 6, "cs": 208, "crop": [-18, 284, 655], "fx": 378.8, "fy": 891.8, "ch": 456.6}}, "imp": {"fx": 388.7, "fy": 890.1, "ch": 494.3, "stride": 0.7, "idle": {"n": 7, "fps": 6, "cols": 6, "cs": 176, "crop": [-76, 203, 870]}, "run": {"n": 7, "fps": 10, "cols": 6, "cs": 176, "crop": [-76, 203, 870]}, "attack": {"n": 20, "fps": 12, "cols": 6, "cs": 176, "crop": [-127, 172, 973]}, "skill": {"n": 26, "fps": 12, "cols": 6, "cs": 176, "crop": [-76, 182, 870]}, "hit": {"n": 5, "fps": 16, "cols": 6, "cs": 176, "crop": [-76, 223, 870]}, "die": {"n": 38, "fps": 10, "cols": 6, "cs": 176, "crop": [-76, 250, 870]}, "fly": true, "bob": 0.05}, "spider": {"fx": 512.3, "fy": 876.3, "ch": 487.5, "stride": 0.9, "idle": {"n": 11, "fps": 6, "cols": 6, "cs": 176, "crop": [-23, 267, 766]}, "run": {"n": 11, "fps": 10, "cols": 6, "cs": 176, "crop": [-23, 267, 766]}, "attack": {"n": 27, "fps": 12, "cols": 6, "cs": 176, "crop": [-121, 217, 961]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-87, 110, 894]}, "hit": {"n": 20, "fps": 16, "cols": 6, "cs": 176, "crop": [-23, 243, 764]}, "die": {"n": 42, "fps": 10, "cols": 6, "cs": 176, "crop": [-39, 238, 795]}}, "rider": {"fx": 353.0, "fy": 1038.1, "ch": 800.0, "stride": 1.3, "idle": {"n": 10, "fps": 6, "cols": 6, "cs": 176, "crop": [-197, 85, 1100]}, "run": {"n": 10, "fps": 10, "cols": 6, "cs": 176, "crop": [-197, 85, 1100]}, "attack": {"n": 31, "fps": 12, "cols": 6, "cs": 176, "crop": [-230, 60, 1237]}, "skill": {"n": 50, "fps": 12, "cols": 6, "cs": 176, "crop": [-192, 85, 1098]}, "hit": {"n": 5, "fps": 16, "cols": 6, "cs": 176, "crop": [-174, 99, 1078]}, "die": {"n": 34, "fps": 10, "cols": 6, "cs": 176, "crop": [-199, 100, 1117]}, "mount": 0.5}, "rock": {"fx": 277.8, "fy": 917.1, "ch": 533.5, "stride": 0.6, "idle": {"n": 14, "fps": 6, "cols": 6, "cs": 176, "crop": [-48, 223, 831]}, "run": {"n": 14, "fps": 11, "cols": 6, "cs": 176, "crop": [-48, 223, 831]}, "attack": {"n": 26, "fps": 12, "cols": 6, "cs": 176, "crop": [-146, 91, 1011]}, "skill": {"n": 48, "fps": 12, "cols": 6, "cs": 176, "crop": [-86, 139, 884]}, "hit": {"n": 5, "fps": 16, "cols": 6, "cs": 176, "crop": [-76, 192, 870]}, "die": {"n": 31, "fps": 10, "cols": 6, "cs": 176, "crop": [-76, 234, 870]}}, "lavaboss": {"fx": 412.0, "fy": 900.2, "ch": 532.5, "stride": 0.55, "idle": {"n": 15, "fps": 6, "cols": 6, "cs": 240, "crop": [48, 308, 652]}, "run": {"n": 15, "fps": 12, "cols": 6, "cs": 240, "crop": [48, 308, 652]}, "attack": {"n": 16, "fps": 12, "cols": 6, "cs": 240, "crop": [-10, 263, 739]}, "skill": {"n": 39, "fps": 12, "cols": 6, "cs": 240, "crop": [28, 291, 667]}, "hit": {"n": 5, "fps": 16, "cols": 6, "cs": 240, "crop": [45, 302, 657]}, "die": {"n": 40, "fps": 10, "cols": 6, "cs": 240, "crop": [17, 320, 702]}}, "lichboss": {"fx": 393.8, "fy": 941.0, "ch": 593.8, "stride": 0.6, "idle": {"n": 10, "fps": 6, "cols": 6, "cs": 240, "crop": [-16, 262, 758]}, "run": {"n": 10, "fps": 12, "cols": 6, "cs": 240, "crop": [-16, 262, 758]}, "attack": {"n": 26, "fps": 12, "cols": 6, "cs": 240, "crop": [-130, 141, 894]}, "skill": {"n": 39, "fps": 12, "cols": 6, "cs": 240, "crop": [-111, 64, 966]}, "hit": {"n": 17, "fps": 16, "cols": 6, "cs": 240, "crop": [7, 260, 758]}, "die": {"n": 40, "fps": 10, "cols": 6, "cs": 240, "crop": [-90, 260, 905]}, "fly": true, "bob": 0.05}, "knightboss": {"fx": 332.8, "fy": 930.3, "ch": 560.3, "stride": 0.55, "idle": {"n": 11, "fps": 6, "cols": 6, "cs": 240, "crop": [16, 282, 704]}, "run": {"n": 11, "fps": 12, "cols": 6, "cs": 240, "crop": [16, 282, 704]}, "attack": {"n": 22, "fps": 12, "cols": 6, "cs": 240, "crop": [-228, 181, 1104]}, "skill": {"n": 39, "fps": 12, "cols": 6, "cs": 240, "crop": [-9, 278, 745]}, "hit": {"n": 10, "fps": 16, "cols": 6, "cs": 240, "crop": [-28, 249, 756]}, "die": {"n": 19, "fps": 10, "cols": 6, "cs": 240, "crop": [-27, 297, 734], "fx": 333.9, "fy": 875.0, "ch": 449.6}}, "frostboss": {"fx": 381.7, "fy": 952.6, "ch": 623.5, "stride": 0.55, "idle": {"n": 10, "fps": 6, "cols": 6, "cs": 240, "crop": [-14, 269, 739]}, "run": {"n": 10, "fps": 12, "cols": 6, "cs": 240, "crop": [-14, 269, 739]}, "attack": {"n": 20, "fps": 12, "cols": 6, "cs": 240, "crop": [-94, 270, 853]}, "skill": {"n": 39, "fps": 12, "cols": 6, "cs": 240, "crop": [4, 268, 754]}, "hit": {"n": 5, "fps": 16, "cols": 6, "cs": 240, "crop": [-51, 271, 739]}, "die": {"n": 40, "fps": 10, "cols": 6, "cs": 240, "crop": [-30, 273, 775]}}};
const FXA = {"boom":{"n":42,"cw":192,"ch":192,"loop":0,"cut":0.018},"frost":{"n":16,"cw":192,"ch":192,"loop":0,"cut":0.016},"bolt":{"n":15,"cw":128,"ch":256,"loop":0,"cut":0.0},"hit":{"n":5,"cw":128,"ch":128,"loop":0,"cut":0.0},"ult":{"n":9,"cw":224,"ch":224,"loop":0,"cut":0.016},"laser":{"n":36,"cw":64,"ch":320,"loop":1,"cut":0.0}};   // 효과 영상 판(드리미나 · 12-18)

class Anim {
  constructor(who) { this.who = who; this.m = 'idle'; this.t = 0; this.loop = true; this.done = false; this.rate = 1; }
  play(m, loop = true, force = false, rate = 1) {
    if (!SHEET[this.who]) { this.m = m; this.t = 0; this.loop = loop; this.done = false; this.rate = rate; return; }   // 그림이 아직 없는 캐릭터(용병)도 박자는 돎
    if (!SHEET[this.who][m]) m = (m === 'skill' && SHEET[this.who].attack) ? 'attack' : 'idle';   // 그 동작 그림이 아직 없으면 비슷한 동작으로
    if (this.m === m && !force && !this.done) return;
    this.m = m; this.t = 0; this.loop = loop; this.done = false; this.rate = rate;
  }
  get dur() { const s = SHEET[this.who] && SHEET[this.who][this.m]; return s ? s.n / s.fps : 0.8; }
  get p() { return Math.min(1, this.t / this.dur); }
  step(dt) {
    this.t += dt * this.rate; const d = this.dur;
    if (this.t >= d) { if (this.loop) this.t %= d; else { this.t = d - 1e-4; this.done = true; } }
  }
  frame() { const s = SHEET[this.who][this.m]; return Math.min(s.n - 1, Math.floor(this.t * s.fps)); }
}

// ---------- 판 상태 ----------
let G;
function newGame() {
  seed = +(qget('seed') || 7);
  G = {
    mode: META.mode || 'stage', floor: 1, fw: 0, st: META.stage || 1, bn: 0, bk: 0, restT: 1.5, bdead: 0, rule: dailyRule(), wallMin: 1,
    t: 0, real: 0, wave: 0, waveT: 0, spawnLeft: 0, spawnT: 0, speed: META.spd || 1, paused: false,
    auto: qget('auto') === '1', gold: 0, upLv: 0, wall: NUM.wallHp * META.wallMul, wallMax: NUM.wallHp * META.wallMul,   // 스킬은 직접 고르기가 기본(12-18 15:57 말씀)
    xp: 0, lv: 0, cards: {}, cd: { laser: 1.2, ice: 0.6, bolt: 0.9, judg: 1 }, skillQ: [],
    mobs: [], shots: [], mshots: [], whirls: [], seen: {}, fx: [], nums: [], beams: [], pick: null, pickT: 0, state: 'play',
    berserk: false, banner: null, kills: 0, combo: 0, comboT: 0, boss: null, endT: 0, slow: 0, shake: 0,
    hero: { x: W / 2, y: 668, a: new Anim('hero'), face: 1, atkT: 0.4, tx: W / 2, hitCd: 0, fired: false, cast: null },
    log: { picks: [], pickT: [], maxBeams: 0, maxOnScreen: 0, wallMin: 1, clearT: 0, cards: 0, fxPeak: 0, dmg: { basic: 0, laser: 0, ice: 0, bolt: 0, sum: 0, judg: 0, merc: 0 }, combo: 0 },
  };
  G.hero.a.play('idle');
  // 용병(바깥 화면에서 팀에 넣은 것): 성벽 위 양옆 자리에 서서 같이 싸움
  if (G.mode === 'stage' && (META.stage || 1) === 1 && !PM.off) G.gold = NUM.st1Gold;
  G.slots = Array(PM.off ? 4 : MERC_X.length).fill(null);   /* 첫 화면(자동 사냥)은 그림의 금 고리 네 자리 */ G.reso = {}; G.bell = 0; G.mercN = 0;   // 팀 용병(최대 2명)은 1성으로 바깥쪽 칸에 서서 시작
  (META.mercs || []).slice(0, 2).forEach((mc, i) => { const k = i === 0 ? 0 : G.slots.length - 1; G.slots[k] = makeMerc(mc.id, k, 1, mc.lv); });
  if (META.helper && MERCS[META.helper.id] && (!META.mode || META.mode === 'stage')) { const k = G.slots.indexOf(null); if (k >= 0) { G.slots[k] = makeMerc(META.helper.id, k, 1, META.helper.lv || 1); G.slots[k].helper = 1; G.helpName = META.helper.name; } META.helper = null; }   // [R79] 친구 도움 용병(다음 스테이지 한 판)
  syncMercs();
  G.reward = null; if (G.mode === 'stage' && !PM.off) preMarch();
}
// [12-22] 재 보니 스테이지를 시작하고 17~20초 동안 맞는 몹이 하나도 없었음(멀리서 걸어오는 걸 구경만 · 12-21 23:09 대표님 「이 게임 보자마자 나였으면 지웠다」)
//   → 그 걸어오는 시간을 싸움이 열리기 전에 미리 넘김: 문을 열면 떼가 이미 길을 메우고 있고 2초 안에 첫 타격 · 조금 뒤 다음 떼가 이어짐(결과는 전과 같고 기다림만 빠짐) · 관문 gate_first_hit.js
const PM = { on: false, off: false };
function preMarch() {
  PM.on = true; const g0 = G.gold, a0 = G.auto; G.auto = true;
  for (let i = 0; i < 30 * 24; i++) { update(1 / 30); if (G.mobs.some(m => m.hp > 0 && m.y > reachY() - 26)) break; }
  PM.on = false; const T = G.t; G.t = 0; G.real = 0; G.auto = a0; G.gold = g0; G.bell = 0; G.banner = null; G.bq = []; G.bark = null; G.barkCd = 0; G.say = null; G.fx = []; G.nums = []; G.shake = 0; G.slow = 0;
  for (const k in G) if (/T$|Last$|^t[A-Z]/.test(k) && typeof G[k] === 'number' && G[k] > 0 && Math.abs(G[k] - T) < 1e-6) G[k] = 0;
  for (const m of G.mobs) { m.born = -1; if (m.hitT != null) m.hitT = null; }
}
// ---------- 용병 4명 (시험용 숫자 · 허락 전) ----------
// 조사(12-18): 용병쾅쾅단 · 매직 디펜스 · 서바이벌 랜덤 디펜스 = 뽑은 동료가 성벽 옆에서 자동으로 함께 싸움
const MERCS = {   // 속성 4 × 등급 4 = 16명(12-18 · 새 12명 수치는 시험값 · 대표님 허락 전) · n 발 수 · r 폭발 반경 · tg 폭발 곳 수 · pierce 꿰뚫음 · hits/chain 번개
  archer: { name: '엘프 궁수', grade: 0, kind: 'arrow', cd: 1.0, dmg: 1.1, d: '빠른 화살 연사' },
  fire: { name: '불꽃 마법사', grade: 1, kind: 'fire', cd: 2.4, dmg: 3.0, r: 70, d: '불덩이 · 주변까지 폭발' },
  frost: { name: '서리 마녀', grade: 2, kind: 'frost', cd: 2.2, dmg: 1.8, n: 5, pierce: 2, slow: 0.4, d: '얼음 화살 5발 · 느려짐' },
  dwarf: { name: '천둥 드워프', grade: 3, kind: 'thunder', cd: 3.0, dmg: 5.0, hits: 2, chain: 4, d: '번개 망치 · 4명 연쇄' },
  axe: { name: '불꽃 도끼병', grade: 0, kind: 'fire', cd: 1.8, dmg: 2.0, r: 55, d: '불 도끼 내려찍기' },
  snow: { name: '눈꽃 꼬마', grade: 0, kind: 'frost', cd: 1.3, dmg: 0.8, n: 2, pierce: 1, slow: 0.3, d: '눈덩이 2발 · 느려짐' },
  goblin: { name: '고블린 기술자', grade: 0, kind: 'thunder', cd: 1.6, dmg: 1.2, hits: 1, chain: 2, d: '전기 코일 · 2명 연쇄' },
  falcon: { name: '매사냥꾼', grade: 1, kind: 'arrow', cd: 1.1, dmg: 0.95, n: 2, d: '쇠뇌 2발 · 매와 함께' },
  lancer: { name: '얼음 창기사', grade: 1, kind: 'frost', cd: 1.9, dmg: 1.4, n: 3, pierce: 3, slow: 0.35, d: '얼음 창 3발 관통' },
  monk: { name: '번개 수도승', grade: 1, kind: 'thunder', cd: 2.0, dmg: 1.9, hits: 1, chain: 3, d: '번개 주먹 · 3명 연쇄' },
  blade: { name: '바람 쌍검사', grade: 2, kind: 'arrow', cd: 1.3, dmg: 1.0, n: 3, d: '바람 칼날 3갈래' },
  dragon: { name: '화염 용기사', grade: 2, kind: 'fire', cd: 2.6, dmg: 4.0, r: 90, d: '불 창 · 넓게 폭발' },
  golem: { name: '번개 골렘', grade: 2, kind: 'thunder', cd: 2.8, dmg: 3.2, hits: 2, chain: 5, d: '번개 망치 · 5명 연쇄' },
  storm: { name: '폭풍 천사', grade: 3, kind: 'arrow', cd: 1.5, dmg: 3.4, pierce: 99, d: '꿰뚫는 빛 화살' },
  phoenix: { name: '불사조 무희', grade: 3, kind: 'fire', cd: 2.8, dmg: 3.6, r: 80, tg: 3, d: '불깃털 3곳 폭발' },
  icequeen: { name: '얼음 여왕', grade: 3, kind: 'frost', cd: 2.6, dmg: 2.2, n: 7, pierce: 2, slow: 0.55, d: '얼음 7발 · 크게 느려짐' },
};
const MERC_X = [76, 113, 150, 300, 337, 374], MERC_Y = [664, 620, 664, 664, 620, 664];   // [12-22 02:38 대표님 「공간이 너무 좁고 답답하다」] 4칸 → 6칸(실제로 본 값: 러쉬 로얄 15칸 · 운빨존많겜 넓은 판) · 앞줄 둘 · 뒷줄 하나 세모꼴(긴 폰은 가로로 더 커져서 45~405 만 보임 → 그 안에)
//   옛 자리:   // 성벽 칸 4개(양쪽 2칸씩 · 가운데는 영웅) — 싸움터가 1.25배까지 커져도 안 잘리는 자리
const ELEM = { archer: 'wind', falcon: 'wind', blade: 'wind', storm: 'wind', axe: 'fire', fire: 'fire', dragon: 'fire', phoenix: 'fire', snow: 'ice', lancer: 'ice', frost: 'ice', icequeen: 'ice', goblin: 'bolt', monk: 'bolt', golem: 'bolt', dwarf: 'bolt' };   // 용병 속성 · 영웅 스킬 속성: 레이저 = 불 · 얼음 화살 = 얼음 · 번개 = 번개
const ELEM_NAME = { fire: '불', ice: '얼음', bolt: '번개', wind: '바람' };
const SKILL_ELEM = { laser: 'fire', ice: 'ice', bolt: 'bolt', judg: 'fire', sum: null, meteor: 'fire', whirl: 'wind' };
function makeMerc(id, slot, star = 1, lv = 1) { const m = { id, lv, star, ost: (META.mstar || {})[id] || 1, slot, x: MERC_X[slot], y: MERC_Y[slot], a: new Anim(id), cd: 0.5 + rnd() * 0.6, fireT: -1, pop: 0 }; m.a.play('idle'); m.a.t = rnd() * 2; return m; }
// 이름 붙은 조합 12개(12-18 19:19 대표님 「응」 · 수치는 시험값) — 성벽에 둘이 같이 서면 띠 + 효과
const COMBOS = [
  { n: '용과 불사조', need: ['dragon', 'phoenix'], fx: { fireR: 1.25 }, d: '불 폭발 범위 +25%' },
  { n: '얼음 왕실', need: ['icequeen', 'lancer'], fx: { iceSlow: 0.1, icePierce: 1 }, d: '느려짐 더 · 1명 더 꿰뚫음' },
  { n: '천둥 공방', need: ['dwarf', 'goblin'], fx: { chain: 2 }, d: '번개 2명 더 튐' },
  { n: '하늘 사냥', need: ['storm', 'falcon'], fx: { arrowDmg: 1.2 }, d: '화살 피해 +20%' },
  { n: '숲의 형제', need: ['archer', 'falcon'], fx: { arrowN: 1 }, d: '화살 1발 더' },
  { n: '칼바람', need: ['blade', 'axe'], fx: { cd: 0.87 }, d: '용병 공격 속도 +15%' },
  { n: '증기 폭발', el: ['fire', 'ice'], fx: { steam: 1.3 }, d: '느려진 몹에 불 피해 +30%' },
  { n: '번개 구름', el: ['bolt', 'wind'], fx: { chain: 1 }, d: '번개 1명 더 튐' },
  { n: '얼어붙은 번개', need: ['icequeen', 'golem'], fx: { boltDmg: 1.2 }, d: '번개 피해 +20%' },
  { n: '수행자의 길', need: ['monk', 'snow'], fx: { bell: 1.2 }, d: '새벽 종 충전 +20%' },
  { n: '전설의 만남', grade: [3, 2], fx: { all: 1.1 }, d: '용병 피해 +10%' },
  { n: '첫 동료', grade: [0, 2], fx: { gold: 1.1 }, d: '금화 +10%' },
  // [12-19 로드맵 R14] 12 → 28: 짝 10 + 셋 조합 4(출전 3칸 · 4칸이 열리면 노릴 목표) + 원소 2 — 근거: 러시 로얄 · 운빨존많겜 = 모으는 조합이 「다음에 누구를 뽑고 키울까」를 만듦
  { n: '불꽃 형제', need: ['axe', 'fire'], fx: { fireR: 1.15 }, d: '불 폭발 범위 +15%' },
  { n: '눈사람 친구', need: ['snow', 'frost'], fx: { iceSlow: 0.08 }, d: '느려짐 더' },
  { n: '고블린 수도원', need: ['goblin', 'monk'], fx: { chain: 1 }, d: '번개 1명 더 튐' },
  { n: '바람 검무', need: ['blade', 'storm'], fx: { arrowDmg: 1.15 }, d: '화살 피해 +15%' },
  { n: '불과 얼음의 노래', need: ['dragon', 'icequeen'], fx: { steam: 1.2 }, d: '느려진 몹에 불 피해 +20%' },
  { n: '불사조 날개', need: ['phoenix', 'falcon'], fx: { arrowN: 1 }, d: '화살 1발 더' },
  { n: '골렘 대장간', need: ['golem', 'dwarf'], fx: { boltDmg: 1.15 }, d: '번개 피해 +15%' },
  { n: '창과 도끼', need: ['lancer', 'axe'], fx: { cd: 0.92 }, d: '용병 공격 속도 +8%' },
  { n: '첫 사냥', need: ['archer', 'snow'], fx: { gold: 1.05 }, d: '금화 +5%' },
  { n: '두 마녀', need: ['fire', 'frost'], fx: { steam: 1.2 }, d: '느려진 몹에 불 피해 +20%' },
  { n: '불의 군단', need: ['axe', 'fire', 'dragon'], fx: { all: 1.12 }, d: '셋 · 용병 피해 +12%' },
  { n: '겨울 왕국', need: ['snow', 'lancer', 'icequeen'], fx: { iceSlow: 0.15 }, d: '셋 · 느려짐 크게' },
  { n: '폭풍 사냥단', need: ['archer', 'falcon', 'storm'], fx: { arrowN: 2 }, d: '셋 · 화살 2발 더' },
  { n: '천둥 공장', need: ['goblin', 'golem', 'dwarf'], fx: { chain: 3 }, d: '셋 · 번개 3명 더 튐' },
  { n: '불과 번개', el: ['fire', 'bolt'], fx: { boltDmg: 1.1 }, d: '번개 피해 +10%' },
  { n: '네 원소', el: ['fire', 'ice', 'bolt', 'wind'], fx: { all: 1.15 }, d: '넷 · 용병 피해 +15%' },
];
function comboOn(C, ids) {
  if (C.need) return C.need.every(k => ids.includes(k));
  if (C.el) return C.el.every(e => ids.some(k => ELEM[k] === e));
  return ids.filter(k => MERCS[k] && MERCS[k].grade === C.grade[0]).length >= C.grade[1];
}
// 오늘의 한 판 규칙 5개(날짜로 하나 · META.drule 로 정할 수 있음) — hp 몹 체력 · cnt 몹 수 · sp 빠르기 · gold 금화 · kind 섞어 넣는 몹(70%)
// 잰 값(12-18 21:0x · 로봇 궁수 1명 4판): 거인 2.4 → 1/4 이김(보스도 단단해져서) · 1.7 → 2/4 · 성벽 최저 42% → 1.6 · 빠른 밤 1.2/1.6 → 성벽 96%(안 무서움) → 1.4/1.8 = 71% · 방패 1.5 → 92% → 1.9 = 67% · 금화 1.8 → 93% → 2.1 = 75%
const DAILY = [
  { id: 'giant', n: '거인의 날', d: '몹이 두 배 단단해요 · 수는 반', hp: 1.6, cnt: 0.5, sp: 0.85, gold: 1.6 },
  { id: 'bats', n: '박쥐 떼', d: '박쥐가 하늘을 덮어요 · 빠르고 많아요', hp: 1.7, cnt: 1.8, sp: 1.2, gold: 1, kind: 'bat' },
  { id: 'rush', n: '빠른 밤', d: '모두 1.8배 빨라요', hp: 1.4, cnt: 1, sp: 1.8, gold: 1.2 },
  { id: 'shield', n: '방패의 벽', d: '방패 해골이 줄지어 와요 · 레이저 · 번개가 답', hp: 1.55, cnt: 1, sp: 1, gold: 1.3, kind: 'shield' },
  { id: 'gold', n: '금화 비', d: '처치 금화 두 배 · 몹도 단단해요', hp: 2.4, cnt: 1, sp: 1, gold: 2 },
];
// [12-20 R19 시련의 탑] 3층부터 층마다 규칙 하나(근거: 궁수의 전설 「시련」 · 서바이버.io 「끝없는 길」 층마다 조건 · 우리 무한 탑이 15층 근처에서 같은 판이 되풀이돼 지루함) · 정예 층(5의 배수)은 규칙 없음
const TOWER_RULE = [
  { n: '떼 지은 층', d: '몹이 많지만 약해요', cnt: 1.5, hp: 0.75, ic: 'ic_skull' },
  { n: '바람의 층', d: '몹이 빨라요', sp: 1.35, ic: 'fx_swind' },
  { n: '바위의 층', d: '몹이 단단해요 · 수는 적게', hp: 1.4, cnt: 0.8, ic: 'k_shield' },
  { n: '박쥐의 층', d: '박쥐가 몰려와요', kind: 'bat', sp: 1.15, ic: 'fx_i_bolt' },
  { n: '방패의 층', d: '방패 해골 · 레이저 · 번개가 답', kind: 'shield', hp: 1.15, ic: 'k_shield' },
  { n: '황금의 층', d: '금화 두 배 · 몹도 단단해요', gold: 2, hp: 1.3, ic: 'fx_p_coin' },
];
// [12-20 R19 주간 레이드] 이번 주 보스 한 마리 · 60초 동안 넣은 피해가 점수 · 하루 3번 · 한 주 합이 주간 순위(월요일 새 판) · 근거: 궁수의 전설 「주간 보스」 · 서머너즈 워 「월드 보스」(정해진 시간에 넣은 피해 = 점수 · 보상은 피해 구간) · 원신 「주간 보스」(한 주 횟수 제한)
const RAID_WK = () => Math.floor((Math.floor((typeof NOW === 'function' ? NOW() : Date.now()) / 86400000) + 3) / 7);
function raidBoss() { const L = BOSSES.filter(b => SHEET[b.k]); const A = L.length ? L : BOSSES; return A[RAID_WK() % A.length]; }
const towerRule = () => G && G.mode === 'tower' && G.floor >= 3 && G.floor % 5 ? TOWER_RULE[(G.floor - 3) % TOWER_RULE.length] : null;
const dailyRule = () => DAILY[(META.drule != null ? META.drule : Math.floor(Date.now() / 86400000)) % DAILY.length];
// 지역 보스(12-18 22:4x): 지역 5곳마다 다른 보스 · 그림이 없으면 수정 골렘 왕 · 보스 러시는 차례로 돌아가며 나옴
// 보스 기술(12-18 24:0x · 시험값 · 허락 전): sk = [종류, 몇 초마다, 이름] — guard 3초 동안 받는 피해 절반 · raise 해골 2마리 소환 · freeze 10초마다 용병 1명 1.5초 얼림 · lava 성벽 2% 피해(처음 값 2초 · 3% → 스테이지 4 로봇 2판 더 짐 → 낮춤)
// [12-19 로드맵 R85] 보스마다 약점 속성: 영웅 기술 중 그 속성(얼음 화살 · 번개 · 유성=불 · 회오리=바람)이 보스에게 ×1.6 — 카드 길을 보스에 맞춰 고르는 이유(G-c 여섯 갈래가 모두 쓰이게) · 근거: 궁수의 전설 · 운빨존많겜 보스 약점(옛 기록)
const HIT_EL = { ice: 'ice', bolt: 'bolt', meteor: 'fire', whirl: 'wind' }, EL_NM = { fire: '불', ice: '얼음', bolt: '번개', wind: '바람' }, WEAK_IC = { fire: 'fx_i_fire', ice: 'fx_i_ice', bolt: 'fx_i_bolt', wind: 'fx_i_tornado' };
const BOSSES = [
  { k: 'boss', weak: 'bolt', n: '수정 골렘 왕', a: '새벽은… 오지 않는다!', h: '종을 부숴라!', d: '빛이… 돌아오는가…' },
  { k: 'knightboss', weak: 'wind', sk: ['guard', 8, '방패 태세'], n: '타락한 성문 기사', a: '이 문은 아무도 지나가지 못한다!', h: '성문이… 흔들린다!', d: '문을… 지키지 못했군…' },
  { k: 'lichboss', weak: 'fire', sk: ['raise', 7, '망자 소환'], n: '리치 왕', a: '망자들이여, 일어나라!', h: '내 영혼은 죽지 않는다!', d: '잠들… 수 없다니…' },
  { k: 'frostboss', weak: 'fire', sk: ['freeze', 10, '얼음 숨결'], n: '서리 거인', a: '모두 얼어붙어라!', h: '추위가… 더 깊어진다!', d: '녹는다… 내 겨울이…' },
  { k: 'lavaboss', weak: 'ice', sk: ['lava', 8, '용암 분출'], n: '용암 골렘', a: '모두 불타 버려라!', h: '불길이 솟는다!', d: '불이… 꺼진다…' },
  // [12-20 R7 · R8] 지역 6~20 보스(그림이 들어오면 그 지역부터 열림 · 그림 없으면 앞 5지역만 돌아감) · 기술 2개씩(종류: 치유 · 소환 · 순간이동 · 폭풍 · 운석 · 돌진 · 분열 · 보호막 + 옛 넷)
  //   근거(오늘 조사): 아처로2 챕터마다 50스테이지 · 10스테이지마다 보스 / 더 타워 보스 = 보통 몹 체력 20배 · 30% 빠르기 · 10파동마다 / 터렛 디펜스 몹 19종을 파동마다 하나씩 열고 「죽으면 3마리」 · 「초당 치유」 · 「순간이동 회피」
  { k: 'hydraboss', weak: 'fire', sk: [['heal', 9, '늪의 재생', 0.08], ['summon', 11, '두꺼비 부르기', 'toad']], n: '늪 여왕 히드라', a: '늪이 너희를 삼킨다!', h: '머리가… 다시 자란다!', d: '늪이… 마른다…' },
  { k: 'pharaohboss', weak: 'wind', sk: [['blink', 8, '모래 숨기', 70], ['summon', 10, '미라 깨우기', 'mummy']], n: '해골 파라오', a: '내 무덤을 밟은 자, 저주받으리!', h: '모래 폭풍이여!', d: '영원한… 잠으로…' },
  { k: 'griffonboss', weak: 'bolt', sk: [['storm', 9, '폭풍 날개', 0.5], ['dash', 12, '급강하', 2.6]], n: '폭풍 그리폰', a: '하늘은 내 것이다!', h: '바람아, 찢어라!', d: '날개가… 꺾였다…' },
  { k: 'captainboss', weak: 'ice', sk: [['meteor', 8, '대포 일제 사격', 0.025], ['summon', 12, '선원 집합', 'gunner']], n: '해골 선장', a: '닻을 올려라! 저 성을 털자!', h: '모두 대포 앞으로!', d: '내 보물은… 바다에…' },
  { k: 'mushboss', weak: 'fire', sk: [['split', 0, '포자 분열', 3], ['heal', 10, '포자 비', 0.06]], n: '거대 버섯왕', a: '숲이 자라는 소리를 들어라!', h: '포자가 퍼진다!', d: '시들어… 간다…' },
  { k: 'steelboss', weak: 'bolt', sk: [['guard', 8, '강철 덮개'], ['meteor', 10, '증기 포탄', 0.025]], n: '강철 거인', a: '분쇄 시작!', h: '과열! 과열!', d: '작동… 정지…' },
  { k: 'admiralboss', weak: 'fire', sk: [['blink', 7, '안개 걸음', 60], ['freeze', 10, '망령의 손']], n: '망령 제독', a: '이 배는 침몰하지 않는다!', h: '선원들이여, 깨어나라!', d: '드디어… 항구에…' },
  { k: 'gateboss', weak: 'ice', sk: [['lava', 8, '지옥불'], ['summon', 11, '지옥견 풀기', 'hound']], n: '지옥 문지기', a: '문은 열렸다!', h: '불길을 더 높여라!', d: '문이… 닫힌다…' },
  { k: 'thunderboss', weak: 'wind', sk: [['storm', 8, '먹구름', 0.5], ['meteor', 9, '벼락', 0.03]], n: '천둥 거인', a: '하늘이 울린다!', h: '번개가 나를 부른다!', d: '천둥이… 그친다…' },
  { k: 'shadowboss', weak: 'bolt', sk: [['blink', 6, '그림자 걸음', 80], ['raise', 10, '그림자 부르기']], n: '그림자 군주', a: '빛은 여기까지다.', h: '어둠이 짙어진다!', d: '빛이… 눈부시다…' },
  { k: 'vampboss', weak: 'fire', sk: [['heal', 8, '피의 향연', 0.07], ['summon', 10, '박쥐 떼', 'bat']], n: '흡혈 백작', a: '오늘 밤 성벽의 피를 마시리라.', h: '피가… 끓는다!', d: '새벽이… 왔는가…' },
  { k: 'voidboss', weak: 'wind', sk: [['ward', 10, '공허의 막', 0.5], ['blink', 8, '틈 건너기', 70]], n: '공허의 눈', a: '보인다… 너희의 끝이.', h: '틈이 넓어진다!', d: '눈이… 감긴다…' },
  { k: 'archboss', weak: 'bolt', sk: [['heal', 9, '타락한 빛', 0.07], ['storm', 11, '날개 바람', 0.5]], n: '타락 대천사', a: '심판의 시간이다.', h: '빛이 나를 버렸어도!', d: '용서… 받을 수…' },
  { k: 'dragonboss', weak: 'ice', sk: [['meteor', 8, '용의 숨결', 0.03], ['dash', 11, '날개 돌진', 2.8]], n: '고대 흑룡', a: '천 년 만의 먹잇감이로군.', h: '비늘이 타오른다!', d: '내가… 지다니…' },
  { k: 'kingboss', weak: '', sk: [['summon', 10, '군단 소환', 'royal'], ['meteor', 9, '마왕의 불', 0.03], ['ward', 14, '어둠의 막', 0.5]], n: '마왕', a: '마지막 성벽이라… 부숴 주마.', h: '이제야 재미있어지는군!', d: '성벽이… 이겼다…' },
];
// 지역 이름(지역 0~4 는 옛 다섯)
const REGION_NAME = ['수정 동굴', '무너진 성문', '망자의 묘지', '얼음 협곡', '용암 대장간', '독안개 늪', '모래 무덤', '하늘 섬', '해적 항구', '버섯 숲', '태엽 공장', '유령선', '지옥문', '천둥 봉우리', '그림자 숲', '피의 성', '공허 틈', '천공 신전', '용의 둥지', '마왕성'];
// 앞에서부터 그림(보스 움직임 + 싸움터)이 다 들어온 지역 수 — 6개 이상이면 「5스테이지마다 새 지역」, 아니면 옛 방식(스테이지마다 다섯 지역 돌기)
function regionsReady() { let n = 0; for (let i = 0; i < BOSSES.length; i++) { if (!SHEET[BOSSES[i].k]) break; if (i && typeof IMG !== 'undefined' && IMG && !IMG['bg_r' + i]) break; n++; } return Math.max(1, n); }
function regionIdx() { if (!G) return 0; return G.mode === 'raid' ? Math.max(0, BOSSES.indexOf(raidBoss())) : G.mode === 'night' ? 2 : G.mode === 'rush' ? Math.max(0, (G.bn || 1) - 1) % 5 : G.mode === 'tower' ? Math.floor(((G.floor || 1) - 1) / 5) % 5 : G.mode === 'daily' ? Math.floor(Date.now() / 86400000) % 5 : (regionsReady() >= 6 ? Math.floor(((G.st || 1) - 1) / 5) % regionsReady() : ((G.st || 1) - 1) % 5); }
// [12-19 로드맵 R84] 지역 규칙(스테이지 판 · 지역은 스테이지마다 돌아감): 판마다 무엇이 다른지 한 줄로 — 같은 판 되풀이 느낌을 줄임 · 근거: 궁수의 전설 챕터 특성 · 운빨존많겜 맵 규칙(옛 기록) · 값은 시험값(로봇 관문이 막으면 고침)
const REGION_RULE = [
  { n: '수정 빛', d: '치명 +10% · 몹도 단단해요', ic: 'k_star', crit: 0.10, hp: 1.12 },
  { n: '돌격 길', d: '몹이 빨라요', ic: 'ic_skull', sp: 1.15 },
  { n: '망자의 밤', d: '몹 체력 +10% · 금화 +20%', ic: 'ic_crown', hp: 1.1, gold: 1.2 },
  { n: '얼음 길', d: '몹이 느리지만 단단해요', ic: 'fx_i_ice', sp: 0.9, hp: 1.25 },
  { n: '불 바닥', d: '10초마다 용암 · 몹도 성벽도 뜨거워요', ic: 'fx_i_fire', lava: 0.04, lavaWall: 0.02 },
  { n: '독안개', d: '몹이 천천히 나아요 · 불이 답', ic: 'fx_i_fire', regen: 0.01 },
  { n: '모래바람', d: '몹이 빨라요 · 금화 +20%', ic: 'ic_skull', sp: 1.1, gold: 1.2 },
  { n: '높은 하늘', d: '나는 몹이 많아요', ic: 'fx_i_bolt', fly: 1 },
  { n: '대포 소리', d: '몹이 단단해요 · 금화 +30%', ic: 'ic_crown', hp: 1.15, gold: 1.3 },
  { n: '포자 비', d: '쪼개지는 몹이 많아요', ic: 'k_star', hp: 1.05 },
  { n: '증기', d: '몹이 느리지만 아주 단단해요', ic: 'fx_i_ice', sp: 0.88, hp: 1.3 },
  { n: '물안개', d: '몹이 가끔 흐려져요', ic: 'ic_skull', hp: 1.1 },
  { n: '지옥불', d: '10초마다 불 · 몹도 성벽도 뜨거워요', ic: 'fx_i_fire', lava: 0.05, lavaWall: 0.02 },
  { n: '먹구름', d: '치명 +10% · 몹이 빨라요', ic: 'fx_i_bolt', crit: 0.1, sp: 1.12 },
  { n: '그림자', d: '몹 체력 +15% · 금화 +20%', ic: 'ic_crown', hp: 1.15, gold: 1.2 },
  { n: '붉은 달', d: '몹이 천천히 나아요 · 빨라요', ic: 'ic_skull', regen: 0.01, sp: 1.08 },
  { n: '공허', d: '몹이 단단해요', ic: 'k_star', hp: 1.25 },
  { n: '빛의 신전', d: '치명 +15% · 몹이 아주 단단해요', ic: 'k_star', crit: 0.15, hp: 1.3 },
  { n: '용의 숨', d: '10초마다 불 · 금화 +30%', ic: 'fx_i_fire', lava: 0.05, lavaWall: 0.025, gold: 1.3 },
  { n: '마왕의 땅', d: '몹이 빠르고 단단해요', ic: 'ic_crown', sp: 1.1, hp: 1.2 },
];
function regionRule() { return G && G.mode === 'stage' ? REGION_RULE[regionIdx()] : null; }
function bossOf() { const B = BOSSES[regionIdx()]; return SHEET[B.k] ? B : BOSSES[0]; }
const RUSH_SAY = ['하나쯤 쓰러뜨렸다고 끝일 것 같으냐!', '내 형제들이 줄을 서 있다!', '성벽이 떨고 있구나…', '어둠은 끝이 없다!', '이번엔 진짜다!'];   // 보스 러시 등장 대사(design/시나리오.md)
// [12-19 14:43 대표님 「용병 대사 말풍선 · 12자 틀 없애」 · 근거: AFK 아레나 · 서머너즈 워 = 궁극기 쓸 때 짧은 외침 · 클래시 로얄 = 감정 말풍선 1.5초 · 한 번에 하나] 용병 말풍선: 한 번에 하나 · 1.6초 · 7초에 한 번
const BARKS = { fire: ['불태워라!', '타올라라!', '재가 되어라!'], ice: ['얼어붙어라!', '멈춰!', '차갑지?'], bolt: ['번개다!', '튀어라!', '찌릿!'], wind: ['베어라!', '바람이여!', '빠르게!'] };
function bark(m, txt, force) { if (!m || (!force && (G.barkCd || 0) > 0)) return; G.bark = { m, txt, t: 0 }; G.barkCd = force ? 4 : 7; }
const VOICE = { '큰 놈이다!': 'v_big', '모두 집중!': 'v_focus', '저게 대장이야!': 'v_leader', '조심해!': 'v_careful', '뭔가 온다!': 'v_coming', '버텨!': 'v_hold', '끝까지 버텨!': 'v_last', '종을 울려!': 'v_bell', '포기 못 해!': 'v_never' };
function barkAny(list) { const who = G.hero || (G.mercs || [])[0]; if (!who) return; const t = list[Math.floor(Math.random() * list.length)]; bark(who, t, true); if (VOICE[t]) sfx(VOICE[t]); }   // 큰 일(보스 · 위기 · 마지막 버팀)은 영웅이 외침 + 목소리(일레븐랩스)
function bossSay(who, line) { G.say = { who, line, t: 0 }; }   // 보스 대사 자막(design/시나리오.md)
function pushBanner(b) { if (G.banner && G.banner.t < 1.6) { (G.bq = G.bq || []).push(b); if (G.bq.length > 3) G.bq.shift(); } else G.banner = b; }   // 띠가 겹치면 줄 세움(앞 띠를 지우지 않음)
function syncCombos() {
  const ids = [...new Set(G.mercs.map(m => m.id))], on = COMBOS.filter(C => comboOn(C, ids)), S = {};
  for (const C of on) for (const [k, v] of Object.entries(C.fx)) S[k] = (k === 'chain' || k === 'arrowN' || k === 'iceSlow' || k === 'icePierce') ? (S[k] || 0) + v : (S[k] || 1) * v;
  const before = new Set(G.combos || []); G.combos = on.map(C => C.n); G.syn = S;
  const fresh = on.filter(C => !before.has(C.n)); if (fresh.length && G.t > 0) { pushBanner({ txt: '조합 · ' + fresh[0].n, sub: fresh[0].d, icon: 'ic_combo', t: 0 }); sfx('u_combo'); G.log.combos = (G.log.combos || 0) + 1; }
}
function syncMercs() { G.mercs = G.slots.filter(Boolean); const c = {}; for (const m of G.mercs) { const e = ELEM[m.id]; c[e] = (c[e] || 0) + 1; } const r = {}; for (const [e, n] of Object.entries(c)) r[e] = n >= 3 ? NUM.reso[3] : n >= 2 ? NUM.reso[2] : 0;
  for (const e of Object.keys(r)) if (r[e] > (G.reso[e] || 0) && e !== 'wind' && G.t > 0) { pushBanner({ txt: ELEM_NAME[e] + (r[e] >= NUM.reso[3] ? ' 대공명!' : ' 공명!'), icon: 'ic_combo', t: 0 }); G.log.reso = (G.log.reso || 0) + 1; }
  G.reso = r; syncCombos(); }
function mercLvOf(id) { const t = (META.mercs || []).find(x => x.id === id); return t ? t.lv : 1; }
function deck() { const d = (META.deck && META.deck.length) ? META.deck : (META.mercs || []).map(x => x.id); return d.length ? d : ['archer']; }
// 싸움 중 용병 소환: 빈 칸에 덱에서 무작위 1성
function doMerc(at) {
  if (G.state !== 'play') return false; const c = NUM.mercCost(G.mercN || 0); const i = at != null && at >= 0 && !G.slots[at] ? at : G.slots.indexOf(null);
  if (G.gold < c || i < 0) return false; G.gold -= c; G.mercN = (G.mercN || 0) + 1;
  const D = deck(), tp = G.slots.filter(x => x && x.star < 5 && x.star > 1 && D.includes(x.id)).sort((a, b) => b.star - a.star)[0]; const id = tp && rnd() < NUM.leadP ? tp.id : D[Math.floor(rnd() * D.length)]; const m = makeMerc(id, i, 1, mercLvOf(id)); m.pop = 0.5; G.slots[i] = m; syncMercs();
  addFx('spark', m.x, m.y - 40, 120, 0.5); G.log.summons = (G.log.summons || 0) + 1; sfx('summon'); sfx('vo_' + id + '_in'); return true;
}
// [12-19 근거: 운빨존많겜 「운빨로 큰 거 한 방」 룰렛 · 기댓값이 그냥 소환보다 조금 낮고(0.93) 한 번에 크게] 운빨 한 방: 소환 값의 1.5배 · 꽝 45% · 2성 40% · 3성 15%
function luckCost() { return Math.round(NUM.mercCost(G.mercN || 0) * 1.5); }
function doLuck() {
  if (G.state !== 'play') return false; const i = G.slots.indexOf(null), c = luckCost(); if (typeof tipDone === 'function' && i >= 0 && G.gold >= c) tipDone('luck'); if (i < 0 || G.gold < c) return false; G.gold -= c; G.log.luck = (G.log.luck || 0) + 1;
  const r = Math.random(), LP = NUM.luckP, st = r < LP[0] ? 0 : r < LP[0] + LP[1] ? 2 : 3;   // 확률은 NUM.luckP 한 곳(확률 창 · 확률 누리집이 같은 값을 읽음) const x = 92 + i * 0, fx = MERC_X[i];
  if (!st) { pushBanner({ txt: '꽝!', icon: 'ic_skull', t: 0 }); addFx('msplash', fx, 640, 90, 0.45); sfx('luck_fail'); return true; }
  const D = deck(), id = D[Math.floor(Math.random() * D.length)], m = makeMerc(id, i, st, mercLvOf(id)); sfx('vo_' + id + '_in'); m.pop = 0.8; G.mercN = (G.mercN || 0) + 1; G.slots[i] = m; syncMercs();
  addFx('luck', m.x, m.y - 50, st === 3 ? 260 : 190, 0.8); G.shake = Math.max(G.shake || 0, st === 3 ? 0.3 : 0.15); pushBanner({ txt: st === 3 ? '대박! 3성' : '2성 당첨', icon: 'ic_combo', t: 0 }); if (st === 3) G.log.luck3 = (G.log.luck3 || 0) + 1; bark(m, st === 3 ? '운명이다!' : '왔다!', true); sfx('luck_win'); return true;
}
// [12-19 근거: 그로우 캐슬 · 영웅 전쟁 = 기운이 차면 영웅을 눌러 기술 · 나머지는 저절로] 용병 기운: 쏠 때마다 차고 가득 차면 빛남 → 누르면(자동이면 저절로) 속성 큰 기술
const MSK = { fire: ['fx_i_fire', 1.0], ice: ['fx_i_ice', 0.9], bolt: ['fx_i_bolt', 1.0], wind: ['fx_i_tornado', 0.9] };
// [12-19 로드맵 R12] 용병 16명 고유 기술 — 같은 속성이라도 쓰는 맛이 다르게(근거: 운빨존많겜 · 러시 로얄 = 유닛마다 다른 궁극기 · 다음에 누구를 키울지 고르는 이유) · 값은 바탕 기술 근처(시험값)
const near = (live, x, y, r) => live.filter(o => o.hp > 0 && o.state !== 'die' && Math.hypot(o.x - x, o.y - y) < r);
const MSKU = {
  archer: { n: '화살비', f: (m, t, L, d) => { for (let i = 0; i < 5; i++) { const o = L[Math.floor(rnd() * L.length)]; if (o && o.hp > 0) hurt(o, d * 0.45, 'merc', 'white'); } } },
  falcon: { n: '급강하', f: (m, t, L, d) => { const o = L.reduce((a, b) => (b.hp > a.hp ? b : a)); hurt(o, d * 1.6, 'merc', 'white'); addFx('boom', o.x, o.y - o.h * 0.4, 90, 0.3); } },
  blade: { n: '칼바람', f: (m, t, L) => near(L, t.x, t.y, 140).forEach(o => { if (!o.boss) o.y = Math.max(TOP_Y, o.y - 28); }) },
  storm: { n: '폭풍', x: 0.8, f: (m, t, L) => L.forEach(o => { if (!o.boss) o.y = Math.max(TOP_Y, o.y - 18); }) },
  axe: { n: '도끼 회전', R: 1.45 },
  fire: { n: '불기둥', R: 1.25 },
  dragon: { n: '용의 숨결', x: 1.45 },
  phoenix: { n: '불사조 깃', f: () => { G.wall = Math.min(G.wallMax, G.wall + G.wallMax * 0.03); } },
  snow: { n: '눈보라', x: 0.8, f: (m, t, L) => L.forEach(o => { o.slowT = Math.max(o.slowT || 0, 1.5); }) },
  lancer: { n: '얼음창', f: (m, t, L, d) => L.filter(o => Math.abs(o.x - t.x) < 40 && o !== t).forEach(o => hurt(o, d * 0.7, 'merc', 'ice')) },
  frost: { n: '서리 폭풍', R: 1.5, f: (m, t, L) => near(L, t.x, t.y, 180).forEach(o => { o.slowT = Math.max(o.slowT || 0, 3.5); }) },
  icequeen: { n: '절대 영도', f: (m, t, L) => L.forEach(o => { o.slowT = Math.max(o.slowT || 0, 2.2); }) },
  goblin: { n: '폭탄 셋', f: (m, t, L, d) => { for (let i = 0; i < 2; i++) { const c = L[Math.floor(rnd() * L.length)]; if (!c) continue; near(L, c.x, c.y, 90).forEach(o => hurt(o, d * 0.5, 'merc', 'white')); addFx('boom', c.x, c.y - 20, 120, 0.3); } } },
  monk: { n: '연쇄 번개', f: (m, t, L, d) => castBolt({ hits: 4, chain: 2, dmg: 0.4 }, d, 'merc', { x: m.x, y: m.y - 60 }) },
  golem: { n: '번개 방벽', f: () => { G.wall = Math.min(G.wallMax, G.wall + G.wallMax * 0.02); } },
  dwarf: { n: '천둥 망치', x: 1.2, f: (m, t, L) => near(L, t.x, t.y, 130).forEach(o => { o.slowT = Math.max(o.slowT || 0, 1.8); }) },
};
function mercSkill(m) {
  if (!m || (m.en || 0) < 100 || G.state !== 'play') return false; if (typeof tipDone === 'function' && !G.auto) tipDone('msk'); m.en = 0; const live = G.mobs.filter(o => o.hp > 0 && o.state !== 'die' && o.y > 120); if (!live.length) { m.en = 100; return false; }
  const t = live.reduce((a, b) => (b.y > a.y ? b : a)), e = ELEM[m.id] || 'wind', U = MSKU[m.id] || {}, R = 120 * (U.R || 1), dmg = (m.pot || 50) * 3.2 * MSK[e][1] * (U.x || 1);
  for (const o of live) if (Math.hypot(o.x - t.x, o.y - t.y) < R) { hurt(o, dmg, 'merc', e === 'ice' ? 'ice' : 'white'); if (e === 'ice') o.slowT = Math.max(o.slowT || 0, 2.5); }
  if (U.f) U.f(m, t, live, dmg);   // [R12] 용병마다 고유 기술(바탕 범위 공격 + 그 용병만의 덤)
  addFx('msk', t.x, t.y - t.h * 0.4, 230, 0.6); G.fx[G.fx.length - 1].ic = MSK[e][0]; G.shake = Math.max(G.shake || 0, 0.2); bark(m, (MSKU[m.id] && MSKU[m.id].n ? MSKU[m.id].n + '!' : (BARKS[e] || BARKS.wind)[0]), true); G.log.msk = (G.log.msk || 0) + 1; sfx('msk'); sfx('vo_' + m.id + '_sk'); hitStop(FEEL.glob.msk, 'msk'); feelBuzz(FEEL.vib.msk, 'msk'); slowMo(FEEL.slowBig, 'msk'); if (m.star >= 5 && !m.dbl) { m.dbl = 1; m.en = 100; mercSkill(m); m.dbl = 0; } return true;
}
function castMeteor(S, atk) { if (!S) return; const live = G.mobs.filter(o => o.hp > 0 && o.state !== 'die' && o.y > TOP_Y); if (!live.length) return; sfx('laser');
  for (let j = 0; j < Math.round(S.n); j++) { const t = live[Math.floor(rnd() * live.length)]; G.fx.push({ k: 'orb', x0: t.x + (rnd() - 0.5) * 120, y0: -40, m: t, tx: t.x, ty: t.y - t.h * 0.4, t: -j * 0.09, life: 0.5, r: S.r, big: 1.3, dmg: S.dmg * atk, steam: S.steam, done: false, met: 1, heal: S.heal, sun: (S.sun && j === 0) ? atk : 0 }); } }
function castWhirl(S, atk) { if (!S) return; sfx('swing'); for (let j = 0; j < Math.round(S.n); j++) G.whirls.push({ x: W / 2 + (j - (Math.round(S.n) - 1) / 2) * 90 + (rnd() - 0.5) * 30, y: WALL_Y - 20, vy: -260, t: 0, dmg: S.dmg * atk, push: S.push, big: S.big, back: S.back, zap: S.zap, hit: new Map() }); }
// [12-19 G-c] 성벽 길이 회복만 있어 이기지 못함(56%) → 성벽 앞 충격파(pulse)
function castAegis(S, atk) { if (!S || G.state !== 'play') return; const h = G.wallMax * S.heal; G.wall = Math.min(G.wallMax, G.wall + h); if (S.pulse) { for (const o of G.mobs) if (o.hp > 0 && o.state !== 'die' && o.y > WALL_Y - 190) hurt(o, S.pulse * atk, 'aegis', 'gold'); addFx('boom', W / 2, WALL_Y - 40, 230, 0.35); } if (S.gold) G.gold += S.gold; addFx('msk', G.hero.x, G.hero.y - 40, 160, 0.6); G.fx[G.fx.length - 1].ic = 'fx_p_shield'; addNum(G.hero.x, G.hero.y - 110, Math.round(h), 'white', false);
  if (S.holy) for (const o of G.mobs) if (o.hp > 0 && o.state !== 'die') hurt(o, S.holy * atk, 'judg', 'gold');
  if (S.zap) castBolt({ hits: 6, chain: 1, dmg: 3 }, atk, null, { x: G.hero.x, y: G.hero.y - 60 });
  if (S.frost) for (const o of G.mobs) if (o.hp > 0 && o.state !== 'die') o.slowT = Math.max(o.slowT || 0, 1.5); }
// 판 안 합성: a 를 b 위로(같은 용병 · 같은 별) → b 별 +1 · a 칸 비움
// [12-22 02:38 대표님 「별이 오르면 뭐 더 좋아져야 되는 것도 있어야 되는 거 아니야?」] 별마다 눈에 보이는 새 능력 하나씩(전엔 힘 숫자만 1.8배) — 힘은 1.8 → 1.45배로 내려 전체 세기는 그대로
const SHOT_NM = { arrow: '화살', fire: '불덩이', frost: '얼음 화살', thunder: '번개' };
const starShots = m => (m.star >= 2 ? 1 : 0) + (m.star >= 4 ? 1 : 0);   // 2성 · 4성: 한 번에 하나 더
function starPerk(m, s) { const N = SHOT_NM[MERCS[m.id].kind] || '공격'; return s === 2 ? N + ' 1개 더!' : s === 3 ? '기술이 2배 빨리 차요!' : s === 4 ? N + ' 또 1개 더!' : '기술을 두 번 써요!'; }
// [12-22 C2] 5성은 1성 16명이 들어 120판에 0번(한 판 부름 평균 12.7명) → 마지막 한 칸만 4성 + 3성으로도 오름(12명)
const lastStar = (a, b) => Math.max(a.star, b.star) === 4 && Math.min(a.star, b.star) === 3;
function canMerge(a, b) { return a && b && a !== b && a.id === b.id && b.star < 5 && (a.star === b.star || lastStar(a, b)); }
function mergeMerc(a, b) {
  if (!canMerge(a, b)) return false; if (typeof tipDone === 'function') tipDone('merge'); G.mg = { x0: a.x, y0: a.y, a: a.a, id: a.id, x1: b.x, y1: b.y, t0: G.real || 0, star: Math.max(a.star, b.star) + 1 }; G.slots[a.slot] = null; b.star = Math.max(a.star, b.star) + 1; b.pop = 0.7; b.cd = Math.min(b.cd, 0.3); syncMercs();
  addFx('boom', b.x, b.y - 40, 170, 0.55); addFx('spark', b.x, b.y - 70, 90, 0.7); if (typeof buzz === 'function') buzz(25); G.shake = Math.max(G.shake, 0.15); G.log.merges = (G.log.merges || 0) + 1; sfx('merge'); return true;
}
// [12-19 대표님 「1성 · 2성 있으면 자리가 없어서 합성도 못 하고」] 칸이 막혔을 때 빠져나갈 길: 팔기(돌려받기 50%) · 약한 용병 바꾸기 · 자동이면 저절로 합치기
//   근거(오늘 조사 · 옛 기록): 운빨존많겜(럭키 디펜스) 「판매」 · 러쉬 로얄 「합칠 짝이 없으면 막힘 → 칸이 다섯 개 넘게」
const sellVal = m => Math.round(NUM.mercCost(Math.max(0, (G.mercN || 1) - 1)) * 0.5 * Math.pow(2, m.star - 1));
function sellMerc(m) { if (!m || G.slots[m.slot] !== m || G.state !== 'play') return false; const v = sellVal(m); G.gold += v; G.slots[m.slot] = null; syncMercs(); addFx('coin', m.x, m.y - 50, 40, 0.6); addNum(m.x, m.y - 90, v, 'gold', false); if (G.sel === m) G.sel = null; sfx('coin'); return true; }
function canAnyMerge() { for (const b of G.slots) for (const a of G.slots) if (canMerge(a, b)) return true; return false; }
function weakMerc() { return G.slots.filter(Boolean).sort((a, b) => a.star - b.star || MERCS[a.id].grade - MERCS[b.id].grade)[0]; }
function replaceWeak() { const w = weakMerc(); if (!w || G.slots.includes(null)) return false; const c = NUM.mercCost(G.mercN || 0) - sellVal(w); if (G.gold < c) return false; G.gold += sellVal(w); G.slots[w.slot] = null; return doMerc(); }
// [12-22 02:38 대표님 「바꾸는데 누가 뭘로 바뀌는지 · 첫 번째가 바뀌는지 두 번째가 바뀌는지 모르겠고」] 바꾸기 = 싸움을 멈추고 내가 고른 용병이 나가고 새 용병이 들어옴(같은 용병은 안 나옴) · 나간 용병 → 온 용병을 자리 위에 보여 줌
const swapCost = m => Math.max(0, NUM.mercCost(G.mercN || 0) - sellVal(m));
function swapOpen() { if (G.state !== 'play' || G.slots.includes(null)) return false; if (!G.slots.some(m => G.gold >= swapCost(m))) return false; if (!G.nx) { const c = deck().filter(k => !G.slots.every(m => m.id === k && m.star === 1)); G.nx = (c.length ? c : deck())[Math.floor(rnd() * (c.length || deck().length))]; } const ws = G.slots.filter(m => !(m.id === G.nx && m.star === 1)).sort((a, b) => a.star - b.star || (a.lv || 1) - (b.lv || 1)); const have = [...new Set(G.slots.map(m => m.id))], C = COMBOS.find(C => !comboOn(C, have) && comboOn(C, [...have, G.nx])) || null, mate = C ? G.slots.filter(m => (C.need || []).includes(m.id) || (C.el || []).includes(ELEM[m.id])) : [], twin = G.slots.filter(m => m.id === G.nx && m.star === 1);
  const free = ws.filter(m => !mate.includes(m)); G.swap = { t: 0, weak: free[0] || ws[0] || weakMerc(), id: G.nx, a: new Anim(G.nx), C, mate, twin }; return true; }   // 올 용병을 먼저 정해 보여 줌(닫았다 다시 열어도 같은 용병)
function swapDo(m) {
  if (!m || G.slots[m.slot] !== m || G.gold < swapCost(m)) return false; G.gold -= swapCost(m); G.mercN = (G.mercN || 0) + 1; const id = G.nx || deck()[0]; G.nx = null;
  const n = makeMerc(id, m.slot, 1, mercLvOf(id)); n.pop = 0.7; G.slots[m.slot] = n; syncMercs(); G.swap = null; G.sw = { t0: G.real || 0, x: n.x, y: n.y, a: m.a, from: MERCS[m.id].name, to: MERCS[id].name, slot: m.slot }; addFx('spark', n.x, n.y - 40, 120, 0.5); G.log.swaps = (G.log.swaps || 0) + 1; sfx('summon'); sfx('vo_' + id + '_in'); return true;
}
function autoMerge() { for (const b of G.slots) for (const a of G.slots) if (canMerge(a, b)) { mergeMerc(a, b); return true; } return false; }
// 새벽 종: 가득 차면 화면 덮는 한 방
function doSum() {
  if (G.state !== 'play' || G.bell < NUM.bellNeed || G.skillQ.includes('sum')) return false;
  if (typeof tipDone === 'function') tipDone('bell'); G.bell = 0; G.sumN = (G.sumN || 0) + 1; G.skillQ.unshift('sum'); sfx('bell'); return true;   // 한 방은 줄 맨 앞에(지금 동작이 끝나면 바로)
}
// 로봇 손: 종이 차면 한 방 · 합칠 수 있으면 합침 · 빈 칸이면 용병 소환 · 아니면 강화(사람이 하는 순서를 흉내)
function botStep() { doSum(); autoMerge(); if (G.slots.includes(null) ? !doMerc() : true) { if (!(G.slots.includes(null) && G.gold < NUM.mercCost(G.mercN || 0))) doUp(); } }
const sfx = (k) => { if (!HEADLESS && !PM.on && !(G && G.home) && typeof playSfx === 'function') playSfx(k); };
const sfxAt = (k, w) => { if (!HEADLESS && !(G && G.home) && typeof playSfx === 'function') playSfx(k, w); };   // [12-21 손맛] 겹 소리(늦게 울림)   // [12-20] 첫 화면 성벽 싸움은 소리 끔
function mercStep(dt, st, live) {
  for (const m of G.mercs) {
    m.pop = Math.max(0, m.pop - dt);
    if (m.frozenT > 0) { m.frozenT -= dt; continue; }   // 서리 거인 기술: 얼어붙은 용병은 그동안 못 쏨
    m.cd -= dt; m.a.step(dt);
    if (m.a.done) m.a.play('idle');
    if (m.cd <= 0 && live.length) {
      const D = MERCS[m.id]; m.cd = D.cd * Math.pow(NUM.glM, G.cards.glass || 0) / (1 + NUM.faM * (G.cards.fast || 0)) * ((G.syn || {}).cd || 1) * (G.crisis && G.crisis.k === 'fog' ? 1.6 : 1) * (G.fury > 0 ? NUM.furyCd : 1); m.fireT = 0.3; m.shots = (m.shots || 0) + 1; m.sk = m.shots % 5 === 0 && SHEET[m.id] && SHEET[m.id].skill; const mo = m.sk ? 'skill' : 'attack';
      if (SHEET[m.id] && SHEET[m.id][mo]) { const A = SHEET[m.id][mo]; m.a.play(mo, false, true, (A.n / A.fps) / Math.min(m.sk ? 0.9 : 0.55, D.cd * (m.sk ? 1.6 : 0.85))); if (m.sk) m.fireT = 0.5; }
    }
    if (m.fireT >= 0) { m.fireT -= dt; if (m.fireT < 0) { if (live.length) mercFire(m, st, live); else { m.shots = Math.max(0, (m.shots || 1) - 1); m.cd = Math.min(m.cd, 0.25); } } }   // 휘두르는 사이 과녁이 사라지면 허공에 쏘지 않고 곧 다시 노림
  }
}
function mercFire(m, st, live) {
  const D = MERCS[m.id], Y0 = G.syn || {}, CM = G.cards || {}; const dmg = (1 + 0.2 * (CM.drill || 0) + 0.2 * (CM.evoDB || 0) + 0.5 * (CM.legArmy || 0)) * (Y0.all || 1) * (D.kind === 'arrow' ? Y0.arrowDmg || 1 : D.kind === 'thunder' ? Y0.boltDmg || 1 : 1) * (META.mercMul || 1) * ((META.elMul || {})[D.kind] || 1) * st.atk * D.dmg * (1 + 0.35 * (m.lv - 1)) * Math.pow(NUM.starMul, m.star - 1) * (m.star >= 5 ? NUM.star5 : 1) * Math.pow(NUM.ostarMul, (m.ost || 1) - 1) * (1 + (G.reso[ELEM[m.id]] || 0)); const hy = m.y - 50;
  const SX = starShots(m); m.en = Math.min(100, (m.en || 0) + (NUM.mskGain == null ? 5 : NUM.mskGain) * (m.star >= 3 ? 2 : 1)); if (m.en >= 100 && G.auto) mercSkill(m);
  if (Math.random() < 0.06) bark(m, (BARKS[ELEM[m.id]] || BARKS.wind)[Math.floor(Math.random() * 3)]);
  m.dir = m.star >= 5 ? 1 / (NUM.star5 * NUM.starMul) : 1;   // [12-22 C2] 정예 · 보스 체력은 5성을 4성으로 셈 — 5성을 만들수록 적도 세지던 것
  m.pot = dmg * (D.kind === 'arrow' ? (D.n || 1) + (Y0.arrowN || 0) : D.kind === 'thunder' ? (D.hits || 2) : D.kind === 'frost' ? 2 : (D.tg || 1)) / (D.cd * (Y0.cd || 1));   // 감독용: 이 용병이 한 마리에게 낼 수 있는 초당 피해
  const near = live.slice().sort((a, b) => b.y - a.y);
  const big = m.sk ? 1.35 : 1, Y = G.syn || {};   // 다섯 번째 공격 = 기술 동작(그림 · 효과만 크게 · 피해는 같음 — 숫자 안 바꿈)
  if (D.kind === 'arrow') { const n = (D.n || 1) + (Y.arrowN || 0) + SX; for (let i = 0; i < n; i++) { const t = near[Math.min(i, near.length - 1)]; if (!t) break; const ang = Math.atan2(t.y - t.h * 0.5 - hy, t.x - m.x) + (i - (n - 1) / 2) * 0.06; G.shots.push({ k: 'arrow', x: m.x, y: hy, vx: Math.cos(ang) * 820, vy: Math.sin(ang) * 820, dmg, t: 0, src: 'merc', ...(D.pierce ? { pierce: D.pierce, hit: new Set() } : {}) }); } }
  else if (D.kind === 'fire') { const r = (D.r || 70) * (Y.fireR || 1); for (let j = 0; j < (D.tg || 1) + SX; j++) { const t = near[Math.floor(rnd() * Math.min(4, near.length))]; if (!t) return; G.fx.push({ k: 'orb', x0: m.x, y0: m.y - 50, m: t, tx: t.x, ty: t.y - t.h * 0.4, t: -j * 0.06, life: 0.34, r, big, dmg, steam: Y.steam || 1, done: false }); } }   // [12-19] 불 마법사가 불덩이를 던짐(쏜 사람 → 날아감 → 터짐)
  else if (D.kind === 'frost') { const n = (D.n || 5) + SX * 2; for (let i = 0; i < n; i++) { const t = near[i % Math.max(1, Math.min(8, near.length))]; if (!t) break; const ang = Math.atan2(t.y - t.h * 0.5 - hy, t.x - m.x) + (i - (n - 1) / 2) * 0.05; G.shots.push({ k: 'ice', x: m.x, y: hy, vx: Math.cos(ang) * 640, vy: Math.sin(ang) * 640, dmg, slow: (D.slow || 0.4) + (Y.iceSlow || 0), t: 0, pierce: (D.pierce || 2) + (Y.icePierce || 0), hit: new Set(), src: 'merc' }); } }
  else if (D.kind === 'thunder') { addFx('spark', m.x, m.y - 46, 64, 0.25); castBolt({ hits: (D.hits || 2) + SX, chain: (D.chain || 4) + (Y.chain || 0), dmg: dmg / st.atk }, st.atk, 'merc', { x: m.x, y: m.y - 46 }); }
  if (m.sk) addFx('spark', m.x, m.y - 60, 150, 0.45);
}
function stats() {
  const n = k => G.cards[k] || 0;
  const S = {
    atk: NUM.heroAtk * META.atkMul * (1 + 0.3 * n('pow')) * (1 + NUM.upMul * G.upLv) * (1 + 0.6 * n('legKing')),
    aspd: NUM.heroAspd * (1 + 0.35 * n('fast')) * (META.aspdMul || 1),
    cdMul: Math.pow(0.75, n('glass')) * (META.cdMulT || 1) * (n('legHaste') ? 0.8 : 1),
    // [12-19 R75 G-c 관문이 찾음] 같은 저장 비교: 레이저 100% · 유성 95% · 번개 52% · 얼음 67% · 회오리 73% → 레이저 증폭 60→50% · 얼음 2.8→3.2 · 꽁꽁 30→45% · 번개 대기 2.2→1.9 · 뇌우 피해 +25% · 회오리 0.6→0.75
    //   2차(피해 나눠 재기): 새벽 종이 어느 길이든 피해의 40~48% · 유성 5% · 회오리 1% = 카드가 거의 상관없음 → 종 2.5→1.8 · 얼음 4.4 · 번개 9 · 유성 2.6→6.5 · 회오리 →2.2
    //   3차(한 판 속 보기): 레이저 한 줄이 몹 여럿을 꿰뚫어 번개 피해의 6배 → 번개 16 · 기본 1번 튐 · 얼음 6 · 유성 9 · 회오리 4
    laser: n('laser') ? { beams: 3 * n('laser') + 3 * n('laser2'), dmg: 2 * (1 + 0.5 * n('laser3')) * (n('evoLP') ? 1 + NUM.evLP : 1), cd: 2.4 } : null,
    ice: n('ice') ? { arrows: (6 + 3 * (n('ice') - 1) + 4 * n('ice2')) * (n('evoI') ? 2 : 1), dmg: 6.0 * (1 + 0.45 * n('ice3')) * (n('ice') >= 2 ? NUM.icePw : 1), slow: n('evoIG') ? 0.85 : (n('ice3') || n('evoI')) ? 0.4 : 0, cd: 2.0 } : null,   // 얼음 피해 1.3→2.8 · 번개 3.0→6.0 (시험용 · 허락 전: 레이저만 쓰이던 것 고침)
    bolt: n('bolt') ? { hits: 3 + 2 * (n('bolt') - 1) + 3 * n('bolt3'), chain: n('evoB') ? 6 : 1 + 2 * n('bolt2'), dmg: 12.5 * (1 + 0.25 * n('bolt3')) * (n('bolt') >= 2 ? NUM.boltPw : 1), cd: 1.9 * (n('evoBF') ? 0.6 : 1) } : null,
    judg: n('evoL') ? { cd: 5 } : null,
    meteor: n('meteor') ? { n: (2 + 2 * n('meteor2') + (n('meteor') - 1)) * (n('evoM') ? 2.5 : 1), dmg: 9 * (1 + 0.5 * n('meteor3')), r: 66 * (1 + 0.2 * n('meteor3')) * (n('evoMP') ? 1.5 : 1), cd: 3.0, steam: n('fuseS') ? 2 : 1, heal: n('fuseMA') ? 0.003 : 0, sun: n('fuseLM') ? 1 : 0 } : null,
    whirl: n('whirl') ? { n: 1 + n('whirl2') + (n('whirl') - 1) * 0.5, dmg: 6.8 * (1 + 0.3 * n('whirl3')) * (n('whirl') >= 2 ? NUM.whPw : 1) * (n('fuseMW') ? 1.8 : 1), push: n('whirl3') ? 12 : 0, big: n('evoW') ? 2 : 1, back: (n('evoW') ? 2 : 1) + (n('evoWG') ? 1 : 0), cd: 4.0, zap: n('fuseT') ? 1 : 0, slow: n('fuseIW') ? 1 : 0 } : null,
    aegis: n('aegis') ? { pulse: 8 * (1 + 0.4 * (n('aegis') - 1)), heal: 0.026 + 0.005 * (n('aegis') - 1) + 0.01 * n('aegis2'), gold: n('aegis2') ? 20 : 0, holy: n('evoA') ? 1.5 : 0, cd: 8.0 * (n('evoAF') ? 0.6 : 1), zap: n('fuseBA') ? 1 : 0, frost: n('fuseIA') ? 1 : 0 } : null,
    healHit: n('fuseP') ? 0.0015 : 0,
  };
  for (const k of ['laser', 'ice', 'bolt', 'meteor', 'whirl']) if (S[k]) S[k].dmg *= 1 + ((G.reso || {})[SKILL_ELEM[k]] || 0);   // 속성 공명이 영웅 스킬에도
  { const X = { laser: 1 + 0.4 * n('evoCL'), ice: 1 + 0.5 * n('evoCI'), bolt: 1 + 0.4 * n('evoDB'), meteor: 1 + 0.4 * n('evoGM'), whirl: 1 + 0.5 * n('evoBW') }; for (const k of Object.keys(X)) if (S[k]) S[k].dmg *= X[k] * (1 + 0.3 * n('legDragon')); }   // [R13] 새 진화 · 전설
  if (S.aegis && n('evoWA')) S.aegis.heal += 0.015;
  return S;
}

// [12-20 18:3x 구도 시험 2] ?cam=성벽화면높이,몹크기,싸움터길이 (예: ?cam=0.8,1.2,1.1) · 성벽 높이는 화면만(카메라) · 몹 크기는 그림 · 싸움터 길이는 몹이 나오는 자리(빠르기 같음 = 성벽까지 시간이 길이만큼) · 고른 값(12-20 18:5x): 성벽 화면 76%(그대로 · 74% 는 당긴 만큼 몹 나오는 자리가 위 알림 판에 붙음) · 몹 그림 1.2배 · 길이 1(로봇: 길이 1.2 는 빈틈 7.4~7.6초로 늘고 0.85 는 성벽 최저 40~44%로 어려워짐 · 크기 · 카메라는 숫자 같음 → 화면으로 고름: 용병 · 몹이 커 보이고 가운데 빈 들이 줄어듦)
const CAM = (() => { const a = String(qget('cam') || '').split(',').map(Number); return { f: a[0] > 0 ? a[0] : 0.7575, s: a[1] > 0 ? a[1] : 1.2, l: a[2] > 0 ? a[2] : 1 }; })();
const WALL_Y = 606, TOP_Y = Math.round(WALL_Y - 406 * CAM.l);   // [12-19] 몹 출발 150 → 200(돌길 끝 다리 · 제목 띠 · 파동 띠 · 왼쪽 단추에서 떨어지게) · 성벽까지 걸리는 시간은 같게 빠르기를 456/406 만큼 줄임
// [12-19 대표님 「몬스터가 배경 그림 위를 그냥 밟고 옴」] 지역 배경마다 돌길을 재서(그림 900×1600 → 싸움터 450×800 · 격자 사진으로 잼) 걷는 몹은 돌길 안에서만 걷게 함
//   [12-21 17시] 두 점 직선 → 높이 아홉 곳의 꺾은 줄(새 배경은 멀수록 길이 좁아져 직선 둘로는 풀밭 · 물 위를 걸음)
// [12-20 15:0x] 넓은 들판으로 몹이 퍼지자(화살 · 범위 기술이 한 번에 맞히는 몹이 줄어) 밤의 추격 끝까지 38% → 0% · 오늘의 한 판 이김 ↓ → 옛 난이도로 되돌림: nightUp 1.8 → 1.67(끝까지 44% · 옛 38%) · dailyHp 1.2 → 0.92 · 박쥐 떼는 날아서 길 넓이와 상관없으니 hp 1.6 → 2.1(옛 실제 체력 1.6×1.2 ≈ 2.1×0.92 유지) · 같은 관문 · 같은 목표로 확인
const ROAD = [[[160,164,158,134,114,90,60,18,6],[262,280,303,320,333,357,412,440,446]],[[91,78,61,46,31,16,6,6,6],[365,380,392,407,419,433,444,444,444]],[[100,94,84,74,58,53,46,24,12],[346,353,361,368,376,403,414,424,438]],[[105,106,106,95,82,74,72,70,46],[342,344,346,353,366,380,402,430,446]],[[153,114,112,78,62,60,50,40,28],[303,343,378,398,399,400,398,394,390]],[[148,126,112,94,75,57,40,20,8],[307,324,346,363,378,400,418,432,442]],[[194,169,147,123,103,83,61,39,16],[262,282,306,328,348,370,391,413,435]],[[191,172,153,134,114,91,67,43,25],[259,278,301,325,346,369,394,417,435]],[[168,152,131,107,83,60,35,15,10],[279,300,324,347,367,390,414,434,440]],[[183,160,137,116,96,68,52,30,20],[272,298,320,347,366,384,400,412,412]],[[188,170,148,124,102,80,56,32,12],[265,288,305,328,350,370,392,416,438]],[[92,76,68,34,16,9,8,6,6],[340,372,388,408,425,438,440,442,444]]];   // [12-21 17시] 지역마다 [왼쪽 끝 9개, 오른쪽 끝 9개] · 높이 200~600 을 50칸마다 · 정본 design/길_정본.json · 도구 tools/mk_road.py · 관문 tools/gate_road.js(몹 발이 길 안)
// [12-20 14:5x] 첫 화면 넓은 광장(그림에서 잰 광장 폭: 성벽 앞 82% · 위 70%) → 몹 걷는 폭 위 69% · 성벽 앞 84%(관문 ≥80%)
function roadAt(y) { const HR = G && G.home && typeof IMG !== 'undefined' && IMG.lobby_home_wall ? [229, 112, 225, 196] : null; if (HR) { const k = Math.max(0, Math.min(1, (y - 150) / 450)); return [HR[0] + (HR[2] - HR[0]) * k, HR[1] + (HR[3] - HR[1]) * k]; }
  if (regionIdx() === 1 && y < 200 && !(G && G.home)) { const k = Math.max(0, (y - 104) / 96), l = 192 + (91 - 192) * k, r = 262 + (365 - 262) * k; return [(l + r) / 2, (r - l) / 2]; }
  const R = ROAD[regionIdx()] || ROAD[0], q = Math.max(0, Math.min(8, (y - 200) / 50)), i = Math.min(7, Math.floor(q)), k = q - i, l = R[0][i] + (R[0][i + 1] - R[0][i]) * k, r = R[1][i] + (R[1][i + 1] - R[1][i]) * k; return [(l + r) / 2, (r - l) / 2]; }
// [12-21 17시] 멀리 있는 몹은 작게(길이 멀수록 좁아지는 새 배경과 같은 원근) — 그림만 · 싸움 계산의 키는 그대로
const FAR = { k0: 0.38, v0: 0.36, big: 1.36 };   // [12-21 20:28 대표님 「탑 게임은 멀리서 오는 것 같은데 우리는 왜 이래 · 시간도 충분하고」] 조사(붐 캐슬 · 에버캐슬 실제 화면을 잼): 몹 키 화면의 4~5% · 성벽까지 30초 넘음 / 옛 우리: 8.5% · 10.5초 · 길은 끝에서 4분의 1로 좁아지는데 몹은 60%
const farQ = y => Math.max(0, Math.min(1, (y - topY()) / (600 - topY())));
const farK = m => (FAR.k0 + (1 - FAR.k0) * farQ(m.y)) * (m.boss ? 1.05 : FAR.big);   // 배경 길이 좁아지는 만큼 똑같이 작아짐
const topY = () => (typeof G !== 'undefined' && G && !G.home && regionIdx() === 1) ? 112 : TOP_Y;   // 지역 2 는 돌문 밑에서 나옴
// 나는 몹(박쥐 · 임프)은 길 밖 하늘도 날 수 있음 · 임프는 좌우로 흔들림 · 걷는 몹은 길 안
function onRoad(m) { if (m.boss) return; if (m.K && m.K.fly) { if (m.K.zig) { if (m.x0 == null) { m.x0 = m.x; m.ph = rnd() * 6.28; } m.x = Math.max(60, Math.min(W - 60, m.x0 + Math.sin(G.t * 2.4 + m.ph) * m.K.zig)); } return; } const [c, hw] = roadAt(m.y); const e = Math.max(4, hw - 0.27 * m.h * farK(m)); if (m.u == null) m.u = Math.max(-1, Math.min(1, (m.x - c) / e)); let off = m.u * e; if (m.K && m.K.zig) { if (m.ph == null) m.ph = rnd() * 6.28; off = Math.max(-e, Math.min(e, off + Math.sin(G.t * 2.4 + m.ph) * m.K.zig)); } m.x = c + off; }
if (typeof location !== 'undefined') { const q = /[?&]horde=([\d.]+)/.exec(location.search); if (q) NUM.hordeK = +q[1]; }   // 구도 시험: ?horde=1.6
const HK = () => { if (typeof G === 'undefined' || !G || G.mode !== 'stage') return 1; const st = G.st || META.stage || 1; return 1 + ((NUM.hordeK || 1) - 1) * Math.max(0, Math.min(1, (st - 1) / 4)); };   // 첫 스테이지는 옛 떼 · 5스테이지부터 1.6배(처음 10분은 지지 않게 · 모바일 잔존 조사)   // 떼 배율은 본 스테이지에만(모드들은 저마다 잰 난이도 그대로)
const mobHp = w => mobHp1(w) / HK();   // [12-20 구도 시험] 떼 배율: 수 × K · 한 마리 체력 ÷ K(전체 체력은 같게)
const mobHp1 = w => (G && G.mode === 'daily') ? NUM.mobHp0 * Math.pow(NUM.mobHpUp, w - 1) * Math.pow(NUM.stageHpUp, (META.dst || 1) - 1) * G.rule.hp * NUM.dailyHp : (G && G.mode === 'rush') ? NUM.mobHp0 * Math.pow(NUM.mobHpUp, Math.min(9, w) - 1) * 0.6 : (G && G.mode === 'night') ? NUM.mobHp0 * Math.pow(NUM.nightUp, G.t / 10) : (G && G.mode === 'tower') ? NUM.mobHp0 * Math.pow(NUM.towerUp, G.floor - 1) * Math.pow(1.08, (G.fw || 1) - 1) : NUM.mobHp0 * NUM.stHpMul / NUM.stCrowdHp * Math.pow(NUM.mobHpUp, Math.min(10, w) - 1) * Math.pow(NUM.stageHpUp, (META.stage || 1) - 1) * Math.pow(NUM.stHpEarly, Math.min(NUM.stEarlyTo, META.stage || 1) - 1) * (((META.stage || 1) >= 2 && (META.stage || 1) <= 6) ? NUM.stEarlyBump : 1) * ((META.stage || 1) === 1 ? NUM.st1Hp : 1);   // 스테이지가 오를수록 몹 체력 ×1.22(시험용)

// 몹 종류(12-18 대표님 「몬스터 움직임 하나하나 디테일하게」 · 조사: 랜덤 다이스 · 운빨존많겜 · 킹덤 러시 = 파동마다 새 몹이 하나씩 · 몹마다 다른 대처법)
//   hp · sp = 해골 병사 대비 배수(시험값 · 대표님 허락 전) · 성질: guard 앞막이(화살 반감) · fly 하늘(그림자만 땅) · phase 흐려짐(그동안 30%만 맞음) · charge 돌진 · range 멀리서 쏨
const MOBK = {
  mob:    { hp: 1,    sp: 1,    h: 38, name: '해골 병사' },
  shield: { hp: 1.8,  sp: 0.72, h: 41, name: '방패 해골', guard: 0.5 },
  bat:    { hp: 0.45, sp: 1.7,  h: 30, name: '동굴 박쥐', fly: 30 },
  ghost:  { hp: 0.85, sp: 1.0,  h: 40, name: '망령', phase: [4.0, 1.3], fly: 10 },
  orc:    { hp: 1.5,  sp: 0.9,  h: 44, name: '오크 돌격병', charge: [360, 2.4, 1.1] },
  mage:   { hp: 0.8,  sp: 0.9,  h: 39, name: '해골 주술사', range: 165 },
  // 12-18 21:4x 새 몹 4종(드리미나 그림 · 영상) — 스테이지가 오를수록 하나씩 · 수치는 시험값(허락 전)
  spider: { hp: 1.1,  sp: 1.05, h: 34, name: '독거미', split: 2, st: 2 },             // 죽으면 새끼 거미 2마리(체력 22% · 빠름)
  imp:    { hp: 0.45, sp: 1.35, h: 33, name: '불꽃 임프', fly: 26, zig: 34, st: 3 },  // 좌우로 흔들며 날아옴(조준 어려움) · 12-18 22:2x 잰 값: 0.55/46 폭 → 스테이지 4 로봇 2판 더 짐 → 0.45/34
  rock:   { hp: 2.4,  sp: 0.55, h: 50, name: '바위 거인', armor: 0.6, st: 4 },      // 단단함: 번개 말고는 60%만 · 번개는 140% · 체력 3.0 → 2.4(위와 같은 까닭)
  rider:  { hp: 1.3,  sp: 1.2,  h: 46, name: '해골 늑대 기수', charge: [334, 2.8, 1.0], st: 5 },   // 가까이 오면 돌진
  // [12-20 R9] 지역 6~20 새 몹 30(지역마다 2 · reg = 처음 나오는 지역 · 그림이 들어와야 나옴) · 새 특성 7: 폭발 boom · 치유 heal · 재생 regen · 순간이동 blink · 땅속 burrow · 보호막 ward · 소환 summon
  //   boom [성벽 피해 배수, 죽을 때 주변 몹 피해 비율] · heal [반경, 주기, 비율] · regen 초당 비율 · blink [주기, 거리] · burrow [땅속 초, 위 초] · ward [반경, 받는 피해 배수] · summon [주기, 종류, 수]
  toad:      { hp: 1.0, sp: 0.95, h: 36, name: '독 두꺼비', boom: [4, 0.25], reg: 5 },
  shaman:    { hp: 0.9, sp: 0.85, h: 42, name: '늪 주술사', heal: [95, 3.0, 0.12], reg: 5 },
  mummy:     { hp: 1.6, sp: 0.8, h: 44, name: '미라', regen: 0.04, reg: 6 },
  worm:      { hp: 1.2, sp: 1.0, h: 40, name: '모래 벌레', burrow: [2.6, 1.6], reg: 6 },
  harpy:     { hp: 0.6, sp: 1.3, h: 36, name: '하피', fly: 28, charge: [320, 2.4, 0.9], reg: 7 },
  wisp:      { hp: 0.7, sp: 1.0, h: 34, name: '바람 정령', fly: 20, blink: [3.2, 70], reg: 7 },
  gunner:    { hp: 0.9, sp: 0.85, h: 40, name: '해골 포수', range: 180, reg: 8 },
  keg:       { hp: 0.8, sp: 1.1, h: 38, name: '화약통 해골', boom: [5, 0.35], reg: 8 },
  shroom:    { hp: 1.2, sp: 0.95, h: 34, name: '버섯 꼬마', split: 3, reg: 9 },
  spore:     { hp: 0.9, sp: 0.85, h: 42, name: '포자 마녀', heal: [100, 2.8, 0.1], reg: 9 },
  clock:     { hp: 2.0, sp: 0.7, h: 44, name: '태엽 병사', armor: 0.6, reg: 10 },
  bomber:    { hp: 0.9, sp: 1.15, h: 38, name: '자폭 로봇', boom: [5, 0.3], reg: 10 },
  sailor:    { hp: 0.9, sp: 1.0, h: 40, name: '유령 선원', phase: [3.6, 1.4], fly: 8, reg: 11 },
  anchor:    { hp: 2.2, sp: 0.75, h: 50, name: '닻 거인', charge: [330, 3.0, 1.0], reg: 11 },
  hound:     { hp: 0.9, sp: 1.5, h: 36, name: '지옥견', charge: [300, 2.2, 0.8], reg: 12 },
  summoner:  { hp: 1.0, sp: 0.8, h: 42, name: '악마 소환사', summon: [5.0, 'imp', 2], reg: 12 },
  spark:     { hp: 0.6, sp: 1.2, h: 32, name: '번개 정령', fly: 22, blink: [2.8, 60], reg: 13 },
  thrower:   { hp: 1.4, sp: 0.75, h: 48, name: '거인 투석병', range: 190, reg: 13 },
  assassin:  { hp: 0.8, sp: 1.25, h: 40, name: '그림자 자객', phase: [3.0, 1.2], blink: [4.0, 60], reg: 14 },
  wolfman:   { hp: 1.7, sp: 1.05, h: 46, name: '늑대인간', regen: 0.05, reg: 14 },
  vampire:   { hp: 1.0, sp: 1.0, h: 42, name: '흡혈귀 귀족', fly: 18, heal: [90, 3.2, 0.1], reg: 15 },
  bloodknight: { hp: 1.8, sp: 0.85, h: 46, name: '혈기사', ward: [90, 0.6], reg: 15 },
  tentacle:  { hp: 1.3, sp: 0.95, h: 44, name: '공허 촉수', burrow: [2.2, 1.8], reg: 16 },
  voidpriest: { hp: 1.0, sp: 0.8, h: 42, name: '공허 사제', summon: [5.5, 'tentacle', 1], reg: 16 },
  angel:     { hp: 0.9, sp: 1.05, h: 40, name: '타락 천사', fly: 24, heal: [100, 3.0, 0.1], reg: 17 },
  paladin:   { hp: 2.0, sp: 0.8, h: 46, name: '타락 성기사', guard: 0.5, ward: [80, 0.7], reg: 17 },
  drake:     { hp: 0.8, sp: 1.25, h: 36, name: '새끼 용', fly: 24, boom: [4, 0.3], reg: 18 },
  dragonkin: { hp: 2.2, sp: 0.85, h: 48, name: '용인 전사', armor: 0.65, reg: 18 },
  royal:     { hp: 2.2, sp: 0.85, h: 48, name: '마왕 근위병', guard: 0.5, armor: 0.75, reg: 19 },
  hexer:     { hp: 1.0, sp: 0.85, h: 42, name: '저주술사', ward: [100, 0.55], heal: [100, 3.5, 0.08], reg: 19 },
};
// 처음 나올 때 띠 다음 줄 = 약점 한 줄(새 · 숨은 기능은 처음 한 번 안내)
const MOB_TIP = { shield: '앞 화살 · 칼은 반만 · 레이저로', bat: '빠르고 약함 · 번개 연쇄로', ghost: '가끔 투명 · 기다렸다 쏘기', orc: '가까이 오면 돌진 · 얼음으로', mage: '멀리서 쏨 · 먼저 잡기', spider: '죽으면 새끼 2마리 · 폭발로', imp: '좌우로 흔들림 · 꿰뚫는 화살로', rock: '아주 단단함 · 번개에 약함', rider: '가까이 오면 돌진 · 얼음으로', toad: '성벽에 닿으면 터짐 · 먼저 잡기', shaman: '주변 몹을 고침 · 먼저 잡기', mummy: '천천히 나음 · 한 번에 세게', worm: '땅속에선 안 맞음 · 나올 때 쏘기', harpy: '날다 급강하 · 얼음으로', wisp: '앞으로 순간이동 · 번개 연쇄로', gunner: '멀리서 쏨 · 먼저 잡기', keg: '성벽에 닿으면 크게 터짐', shroom: '죽으면 셋으로 · 폭발로', spore: '주변 몹을 고침 · 먼저 잡기', clock: '아주 단단함 · 번개에 약함', bomber: '성벽에 닿으면 크게 터짐', sailor: '가끔 흐려짐 · 기다렸다 쏘기', anchor: '가까이 오면 돌진 · 얼음으로', hound: '아주 빠른 돌진 · 얼음으로', summoner: '임프를 부름 · 먼저 잡기', spark: '앞으로 순간이동 · 번개 연쇄로', thrower: '멀리서 큰 돌 · 먼저 잡기', assassin: '흐려지고 순간이동 · 넓게 쏘기', wolfman: '빨리 나음 · 한 번에 세게', vampire: '날면서 고침 · 먼저 잡기', bloodknight: '곁의 몹을 지킴 · 먼저 잡기', tentacle: '땅속에선 안 맞음 · 나올 때 쏘기', voidpriest: '촉수를 부름 · 먼저 잡기', angel: '날면서 고침 · 먼저 잡기', paladin: '앞은 반만 · 곁을 지킴 · 레이저로', drake: '날다가 성벽에 터짐', dragonkin: '아주 단단함 · 번개에 약함', royal: '앞은 반만 · 단단함 · 번개로', hexer: '곁을 지키고 고침 · 먼저 잡기' };
// 파동마다 나오는 몹(새 몹은 그 파동에서 처음 · 이름 알림) — [종류, 무게]
const MOB_ST = () => G && G.mode === 'tower' ? 1 + Math.floor((G.floor || 1) / 2) : G && (G.mode === 'daily' || G.mode === 'night' || G.mode === 'rush' || G.mode === 'raid') ? (META.dst || 1) : (META.stage || 1);   // 새 몹이 나오는 스테이지 기준(도전 모드는 깬 가장 높은 스테이지 · 12-18 22:3x 밤의 추격에 새 몹이 한꺼번에 들어와 관문 ⑯이 막음)
const WAVE_MIX = w => [['mob', 6], ...(w >= 2 ? [['shield', 2]] : []), ...(w >= 3 ? [['bat', 3]] : []), ...(w >= 4 ? [['orc', 2]] : []), ...(w >= 6 ? [['ghost', 2]] : []), ...(w >= 7 ? [['mage', 2]] : []), ...(w >= 3 && MOB_ST() >= MOBK.spider.st ? [['spider', 2]] : []), ...(w >= 4 && MOB_ST() >= MOBK.imp.st ? [['imp', 2]] : []), ...(w >= 5 && MOB_ST() >= MOBK.rock.st ? [['rock', 1.5]] : []), ...(w >= 4 && MOB_ST() >= MOBK.rider.st ? [['rider', 1.5]] : []), ...Object.entries(MOBK).filter(([k, K]) => K.reg != null && w >= 2 && (regionIdx() === K.reg || MOB_ST() > K.reg * 5 + 5)).map(([k, K]) => [k, regionIdx() === K.reg ? (w >= 4 ? 3 : 2) : 0.6])].filter(([k]) => k === 'mob' || SHEET[k]);   // [12-20 R9] 새 몹: 제 지역에서 많이 · 지난 지역 몹은 가끔
function pickKind(w) { if (G && G.mode === 'daily' && G.rule.kind && SHEET[G.rule.kind] && rnd() < 0.7) return G.rule.kind; { const TR = towerRule(); if (TR && TR.kind && SHEET[TR.kind] && rnd() < 0.6) return TR.kind; } const L = WAVE_MIX(w); let r = rnd() * L.reduce((a, b) => a + b[1], 0); for (const [k, q] of L) { r -= q; if (r <= 0) return k; } return 'mob'; }

function spawnMob(boss, kind) {
  kind = boss ? bossOf().k : (kind || 'mob'); const K = MOBK[kind] || MOBK.mob;
  const sh = SHEET[kind];
  const m = {
    boss, kind, who: kind, a: new Anim(kind), K,
    x: boss ? W / 2 : 95 + rnd() * 260, y: topY() - (boss ? 4 : rnd() * 8), u: boss ? 0 : (rnd() * 2 - 1) * 0.92,
    h: boss ? 112 : K.h, hp: 0, max: 0, state: 'walk', atkT: 0, hitCd: 0, flash: 0, slowT: 0, dieT: 0, roared: false, berserk: false,
  };
  m.max = m.hp = boss ? (G.mode === 'raid' ? mobHp(10) * NUM.bossHpMul * NUM.raidHpX : G.mode === 'rush' ? NUM.mobHp0 * NUM.rushBoss * Math.pow(NUM.rushUp, G.bn - 1) : mobHp(10) * NUM.bossHpMul) : mobHp(G.wave) * K.hp;
  { const RR = regionRule(); if (RR && !boss && RR.hp) m.max = m.hp = m.hp * RR.hp; }
  // 걷는 박자 = 내려온 거리: 한 주기(두 발)에 키의 stride 배만큼 나아감
  const run = sh.run; m.cycle = run.n / run.fps; m.speed = boss ? NUM.T.bossSpeed : NUM.T.mobSpeed * K.sp; m.baseRate = m.speed * m.cycle / (sh.stride * m.h);   // 걷는 박자 = 내려온 거리(발 빠르기를 속도에 맞춤)
  if (G.mode === 'daily' && !boss) { m.speed *= G.rule.sp; m.baseRate *= G.rule.sp; }
  { const TR = towerRule(); if (TR && !boss && !m.elite) { if (TR.sp) { m.speed *= TR.sp; m.baseRate *= TR.sp; } if (TR.hp) m.max = m.hp = m.hp * TR.hp; } }   // 시련의 탑 규칙
  { const RR = regionRule(); if (RR && !boss && RR.sp) { m.speed *= RR.sp; m.baseRate *= RR.sp; } }   // 지역 규칙 빠르기   // 오늘의 한 판: 규칙 빠르기
  if (G.mode === 'rush' && boss) { m.speed *= NUM.rushSpd; m.baseRate *= NUM.rushSpd; }   // 보스 러시: 보스가 빨리 내려옴
  if (G.mode === 'night') { const ph = Math.floor(G.t / 15); m.speed *= 1 + NUM.nightSpd * ph; m.baseRate *= 1 + NUM.nightSpd * ph; }   // 밤이 짙어질수록 빨라짐
  m.a.play('run'); m.a.t = rnd() * m.cycle; if (K.fly) m.a.noShadow = true; else if (!boss) onRoad(m);
  G.mobs.push(m); if (boss) { G.boss = m; const B = BOSSES.find(b => b.k === kind) || BOSSES[0]; G.bossIntro = { t: 0, k: kind, n: B.n }; sfx('b_' + kind + '_in'); if (typeof buzz === 'function') buzz([60, 40, 120]); barkAny(['큰 놈이다!', '모두 집중!', '저게 대장이야!']); G.slow = Math.max(G.slow || 0, 1.1); G.shake = 0.4; }   // 보스 등장 연출 1.6초(12-18 23:5x)
  return m;
}

// [12-19] 위기 사건(판마다 하나 · 2막 8~10파동): 돌격대 · 성벽 균열 · 박쥐 떼 · 저주 안개 — 「아차」 순간
const CRISIS = [['rush', '돌격대가 몰려온다!', 'ic_skull'], ['crack', '성벽 균열! 피해 2배', 'tl_1'], ['bats', '박쥐 떼가 하늘을 덮는다!', 'ic_skull'], ['fog', '저주 안개! 용병이 느려진다', 'tl_5']];
const CR_TIP = { rush: ['곧 돌격대!', '새벽 종을 아껴 두세요'], bats: ['곧 박쥐 떼!', '빨리 쏘는 용병이 좋아요'], crack: ['곧 성벽 균열!', '지금 금화를 다 쓰세요'], fog: ['곧 저주 안개!', '영웅 강화가 좋아요'] };
function surgeTip(w) { return w === 3 ? ['곧 돌격대!', '빈칸을 채워 두세요'] : w === 6 ? ['곧 방패 정예!', '용병을 합쳐 두세요'] : CR_TIP[(G.crN || ['rush'])[0]] || CR_TIP.rush; }
function surge(w) {   // 고비마다 다른 적: 3 = 빠른 돌격대 · 6 = 방패벽(정예와 함께) · 9 = 위기에 섞이는 돌격대
  const n = Math.round(NUM.surgePack * (w === 3 ? 1 : w === 6 ? 0.8 : 0.7)), st1 = (META.stage || 1) === 1 ? 0.75 : 1; G.log.surge = (G.log.surge || 0) + 1;
  if (w === 3) { G.slow = Math.max(G.slow || 0, 0.35); G.shake = 0.25; }
  for (let j = 0; j < n; j++) { const k = w === 6 && SHEET.shield ? 'shield' : SHEET.rider && MOB_ST() >= 3 ? 'rider' : 'mob', m = spawnMob(false, k), v = w === 6 ? 1.35 : 2; m.u = -0.85 + 1.7 * j / Math.max(1, n - 1); m.y = TOP_Y - (j % 3) * 9; m.speed *= v; m.baseRate *= v; m.max = m.hp = Math.max(m.max, dirHp(NUM.surgeW[w]) * st1); } }
function startCrisis() { sfx('warn_crisis'); barkAny(['조심해!', '뭔가 온다!', '버텨!']); const C = G.crN || CRISIS[Math.floor(rnd() * CRISIS.length)]; G.crN = null; G.crisis = { k: C[0], t: NUM.crisisLen }; G.log.crisis = C[0]; G.slow = Math.max(G.slow || 0, 0.5); G.shake = 0.3; pushBanner({ txt: C[1], icon: C[2], t: 0 }); sfx('bell');
  if (C[0] === 'rush') for (let j = 0; j < 8; j++) { const k = SHEET.rider && MOB_ST() >= 3 ? 'rider' : 'mob', m = spawnMob(false, k); m.u = -0.9 + j * 0.26; m.y = TOP_Y - j * 6; m.speed *= 1.7; m.baseRate *= 1.7; m.max = m.hp = Math.max(m.max * 0.7, dirHp(NUM.dirRush)); }
  if (C[0] === 'bats' && SHEET.bat) for (let j = 0; j < 10; j++) { const m = spawnMob(false, 'bat'); m.x = 70 + j * 31; m.y = TOP_Y - rnd() * 30; m.max = m.hp = Math.max(m.max * 0.6, dirHp(NUM.dirBat)); } }
// [12-19] 감독(Left 4 Dead 의 AI 감독처럼): 우리 편이 너무 세서 성벽이 한 번도 안 맞는 판이 「다 이기거나 다 지는」 두 갈래였음(성장 로봇 st1~5 성벽 100%).
//   정예 · 위기 · 보스만 「우리 편 초당 피해 × 초」 아래로는 안 내려가게 → 센 팀도 마지막엔 버텨야 함. 보상 · 보통 몹은 그대로(강화한 보람은 남음)
const dirHp = sec => G.mode === 'stage' ? Math.max(G.dpk || 0, G.mercs.reduce((a, m) => a + (m.pot || 0) * (m.dir || 1), 0)) * sec : 0;
const wallMul = () => (G.crisis && G.crisis.k === 'crack' ? 2 : 1);
// ---------- [12-21 손맛] 정본 design/화면/손맛.md · 관문 tools/gate_feel.js ----------
// 근거(오늘 조사): 스마시 브라더스 = 피해에 비례해 멈춤 · 멈춘 동안 옆으로 떨림 / 하데스 = 칠 때마다 30~50ms / 손맛 안내서 = 4~8프레임 · 20프레임 넘으면 고장처럼 보임
// 방치형은 1초에 수십 번 맞으므로: 보통 맞음 = 맞은 몹만 3프레임(그림만) · 화면 전체 멈춤 = 큰 한 방에만(간격 0.5초) · 느린 화면 0.3초 = 2.5초에 한 번까지
const HOME_MAX = 9;   // [12-21] 첫 화면 싸움 몹 상한(05:40 사진: 몹 떼가 화면을 덮음)
const FEEL = { mobStop: [3, 5], glob: { big: 3, msk: 5, elite: 5, boss: 6 }, gapGlob: 0.5, slowBig: 0.3, gapSlow: 25, vib: { big: 18, msk: 30, elite: 35, boss: [60, 40, 120], wall: 25 }, vibGap: 0.25, vibBigGap: 1.2, mobGap: 0.1, sndGap: 0.07, bigCut: 0.25 };   // FEEL_LINE
const FR = 1 / 60;
function feelLog(k, v) { if (!G.log) return; const L = G.log.feel || (G.log.feel = []); if (L.length < 20000) L.push([+(G.real || 0).toFixed(4), k, v]); }
function hitStop(fr, why) { if (G.home && why !== 'tap') return; if ((G.real || 0) - (G.hsLast == null ? -9 : G.hsLast) < FEEL.gapGlob && fr < 6) { feelLog('stop_skip', why); return; } G.hsLast = G.real || 0; G.hs = Math.max(G.hs || 0, fr * FR); feelLog('stop', [fr, why]); }
function slowMo(sec, why) { if (G.home) return; if ((G.real || 0) - (G.smLast == null ? -9 : G.smLast) < FEEL.gapSlow) { feelLog('slow_skip', why); return; } G.smLast = G.real || 0; G.slowFx = sec; G.slow = Math.max(G.slow || 0, (!HEADLESS || globalThis.__FEELREAL) ? sec : 0); feelLog('slow', [sec, why]); }
function feelBuzz(p, why) { if (G.home && why !== 'tap') return; if (why !== 'boss' && (G.real || 0) - (G.vbLast == null ? -9 : G.vbLast) < FEEL.vibGap) { feelLog('vib_skip', why); return; } G.vbLast = G.real || 0; feelLog('vib', [p, why]); if (typeof buzz === 'function') buzz(p); }
// [12-21 18시] 길이 좁아져 여럿이 한꺼번에 맞으면 소리가 한 번만 나 심심하던 것 → 몰아 맞을 땐 바로 뒤에 한 번 더(퍽퍽)
function hitSnd(big) { let ec = 0; const gp = (G.real || 0) - (G.sndLast == null ? -9 : G.sndLast); if (gp < FEEL.sndGap) { if (G.sndEcho === G.sndLast) { feelLog('snd_skip', 0); return; } G.sndEcho = G.sndLast; ec = FEEL.sndGap + 0.03 - gp; } else G.sndLast = G.real || 0;   // 소리 3겹: 때림(쇳소리) · 몸(둔탁) · 꼬리(울림) — 0 · 8 · 35ms
  const L = big ? [['hl_atk', 0], ['hl_cbody', 0.008], ['hl_ctail', 0.035]] : [['hl_atk', 0], ['hl_body', 0.008], ['hl_tail', 0.035]];   // SND_LINE
  for (const [k, w] of L) sfxAt(k, w + ec); feelLog('snd', L.map(x => x[0] + '@' + (x[1] + ec).toFixed(3))); }
function feelHit(m, d, crit, kind) {
  const big = crit && (m.boss || m.elite || d >= m.max * FEEL.bigCut || kind === 'tap');
  if (!(m.hs > 0) && (G.real || 0) >= (m.hsNext || 0)) { const f = crit ? FEEL.mobStop[1] : FEEL.mobStop[0]; m.hs = f * FR; m.hsNext = (G.real || 0) + m.hs + FEEL.mobGap; m.flash = Math.max(m.flash || 0, m.hs + 0.03); feelLog('mob', [f, kind]); }   // 멈춘 동안 또 맞아도 늘리지 않음(계속 맞는 몹이 굳어 보이지 않게) · 풀린 뒤 0.1초는 쉼
  if (G.home && kind !== 'tap') return;
  if (big) { hitStop(FEEL.glob.big, kind === 'tap' ? 'tap' : 'big'); if (kind === 'tap' || m.boss || m.elite || (G.real || 0) - (G.vbLast == null ? -9 : G.vbLast) >= FEEL.vibBigGap) feelBuzz(FEEL.vib.big, kind === 'tap' ? 'tap' : 'big'); slowMo(FEEL.slowBig, 'big'); }
}
function hurt(m, dmg, kind, col) { if (HEADLESS && globalThis.__DMG) globalThis.__DMG[kind] = (globalThis.__DMG[kind] || 0) + Math.min(dmg, Math.max(0, m.hp));   // 로봇 측정용(어느 기술이 얼마나 때렸나)
  if (G.mode === 'stage' && !G.home && kind !== 'sum' && kind !== 'judg' && m.y < reachY() - 60) return;   // [12-21 23:07 대표님 「너무 작은 거 아니냐」] 번지는 스킬이 아직 먼 몹까지 때려 저 위에서 싸움이 끝나던 것 → 가까이 온 몹만 맞음
  if (m.guardT > 0) dmg *= 0.5;   // 성문 기사 방패 태세
  if (m.K && m.K.armor) dmg *= /bolt|thunder/.test(kind || '') ? 1.4 : m.K.armor;   // 바위 거인: 번개에 약함
  if (m.K && m.K.guard && (kind === 'merc' || kind === 'basic') && m.state === 'walk') dmg *= m.K.guard;   // 방패 해골: 앞에서 오는 화살 · 칼은 반만(번개 · 얼음 · 레이저는 그대로 → 스킬 고르는 이유)
  if (m.phased) dmg *= 0.3;   // 망령이 흐려진 동안
  if (m.under) dmg *= 0.1;   // [12-20] 땅속(모래 벌레 · 공허 촉수)
  if (G.wardAll > 0 && !m.boss) dmg *= 0.5;   // 보스 「보호막」 기술
  if (!m.K || !m.K.ward) for (const o of G.mobs) if (o !== m && o.K && o.K.ward && o.hp > 0 && o.state !== 'die' && Math.hypot(o.x - m.x, o.y - m.y) < o.K.ward[0]) { dmg *= o.K.ward[1]; break; }   // 곁의 보호막 몹(혈기사 · 성기사 · 저주술사)
  if (m.boss || m.elite) dmg *= META.bossMul || 1;   // 재능 「보스 사냥꾼」
  if (m.boss && HIT_EL[kind] && HIT_EL[kind] === bossOf().weak) { dmg *= NUM.weakX; col = 'crit'; if (G.log) G.log.weakHit = (G.log.weakHit || 0) + 1; }   // 약점
  if (m.hp <= 0) return;
  const CN = G.cards || {}, crit = rnd() < NUM.critP + (META.critAdd || 0) + ((regionRule() || {}).crit || 0) + 0.06 * (CN.crit || 0) + 0.15 * (CN.legCrit || 0); const d = Math.round(dmg * (0.9 + rnd() * 0.2) * (crit ? NUM.critX + (META.critDmg || 0) + 0.4 * (CN.evoCL || 0) + 0.5 * (CN.legCrit || 0) : 1)); if (crit) col = 'crit';
  { const el = HIT_EL[kind] || (kind === 'merc' && G.hEl) || (kind === 'laser' ? 'laser' : 'cut'); m.el = el; if (el === 'fire') m.burnT = 2.6; else if (el === 'bolt') m.shockT = 0.42; else if (el === 'wind') m.windT = 0.5; else if (el === 'laser') m.lasT = 0.4; }   // [12-21 21:12 대표님 「땡땡 마법사는 특색 맞게 하던데」] 맞은 속성이 몸에 남음(불 = 달아오름 · 얼음 = 얼어붙음 · 번개 = 감전) — 그림만 · 피해는 그대로
  m.hp -= d; m.flash = 0.07; m.sq = 0.16; m.kx = (Math.random() < 0.5 ? -1 : 1) * (m.boss ? 1 : 5); if (!m.boss && !m.elite && m.state === 'walk' && m.y > TOP_Y) m.y -= 1.2; G.log.dmg[kind] = (G.log.dmg[kind] || 0) + d; G.dacc = (G.dacc || 0) + d * (kind === 'merc' ? G.mdir || 1 : 1);   // [12-19 살아 있게] 맞으면 찌그러짐 + 살짝 밀림
  m.hits = (m.hits || 0) + 1; m.hitT = G.t; if (kind !== 'sum' && kind !== 'judg') { hitSnd(crit); feelLog('hit', kind); } feelHit(m, d, crit, kind); if (m.fh == null) m.fh = G.t;   // 몇 대 · 몇 초 버텼나(12-18 「몹이 너무 빨리 죽음」 재는 값)
  const showN = m.boss || crit || (kind !== 'sum' && kind !== 'judg') || rnd() < 0.3;   // 한 방 때는 숫자를 30%만(화면이 숫자로 덮이지 않게 · 치명타 · 보스는 늘 보임)
  if (showN && !(m.numT > G.t - 0.25)) { m.numT = G.t; addNum(m.x + (rnd() - 0.5) * 20, m.y - m.h * 0.9, d, col, crit || m.boss); }   // 같은 몹 숫자는 0.25초에 하나만
  if (m.hp <= 0 && m.boss && G.mode === 'raid') { G.raidSum = (G.raidSum || 0) + m.max; G.raidPh = (G.raidPh || 1) + 1; m.max = Math.round(m.max * NUM.raidUp); m.hp = m.max; pushBanner({ txt: '보스 ' + G.raidPh + '단계!', icon: 'ic_skull', t: 0, next: '더 단단해졌어요' }); sfx('b_' + m.kind + '_sk'); return; }   // [R19] 레이드 보스는 쓰러지지 않고 단계가 오름(넣은 피해 = 점수)
  if (m.hp <= 0) { kill(m); return; }
  if (m.hitCd <= 0 && m.state === 'walk') { m.state = 'hit'; m.hitAt = G.real || 0; m.a.play('hit', false, true, fitRate(m.who, 'hit', m.boss ? NUM.T.bossHit : NUM.T.mobHit)); m.hitCd = m.boss ? 2.2 : m.elite ? 3.5 : 0.9; }   // 정예는 덜 움찔함(12-19 · 맞을 때마다 멈춰 성벽까지 못 옴)
}

function bossSkill(m, B, K2) { const t = K2[0]; G.log.bsk = (G.log.bsk || 0) + 1; (G.log.bskK = G.log.bskK || {})[t] = ((G.log.bskK || {})[t] || 0) + 1; pushBanner({ txt: B.n + ' · ' + K2[2], icon: 'ic_skull', t: 0 }); sfx('b_' + m.kind + '_sk'); addFx('spark', m.x, m.y - m.h * 0.5, 120, 0.5);
  if (t === 'guard') m.guardT = 3;
  else if (t === 'raise') for (let j = 0; j < 2; j++) { const c = spawnMob(false, 'mob'); c.x = Math.max(70, Math.min(W - 70, m.x + (j ? 40 : -40))); c.y = m.y + 10; c.u = null; }
  else if (t === 'freeze' || t === 'storm') { const L = G.mercs.filter(x => !(x.frozenT > 0)); for (let j = 0; j < (t === 'storm' ? 2 : 1) && L.length; j++) { const x = L.splice(Math.floor(rnd() * L.length), 1)[0]; x.frozenT = t === 'storm' ? 1.2 : 1.5; addFx('spark', x.x, x.y - 30, 80, 0.5); } }
  else if (t === 'lava') { G.wall -= G.wallMax * 0.02; G.shake = 0.3; addFx('boom', W / 2, WALL_Y + 10, 160, 0.5); }
  else if (t === 'meteor') { G.wall -= G.wallMax * (K2[3] || 0.025) * wallMul(); G.shake = 0.35; addFx('boom', W / 2 + (rnd() - 0.5) * 160, WALL_Y, 150, 0.5); }
  else if (t === 'heal') { m.hp = Math.min(m.max, m.hp + m.max * (K2[3] || 0.06)); addFx('spark', m.x, m.y - m.h * 0.6, 150, 0.6); }
  else if (t === 'summon') { const k = SHEET[K2[3]] ? K2[3] : 'mob'; for (let j = 0; j < 2; j++) { const c = spawnMob(false, k); c.x = Math.max(70, Math.min(W - 70, m.x + (j ? 44 : -44))); c.y = m.y + 12; c.u = null; } }
  else if (t === 'blink') { addFx('spark', m.x, m.y - m.h * 0.5, 120, 0.4); m.y = Math.min(WALL_Y - 40, m.y + (K2[3] || 60)); addFx('spark', m.x, m.y - m.h * 0.5, 120, 0.4); }
  else if (t === 'dash') m.dashT = 1.2;
  else if (t === 'split') for (let j = 0; j < (K2[3] || 3); j++) (G.spawnQ = G.spawnQ || []).push({ kind: 'mob', x: m.x + (j - 1) * 30, y: m.y + 10, hp: m.max * 0.04 });
  else if (t === 'ward') G.wardAll = 4; }
function upFx(k, x, y, life) { if (G.fx.filter(f => f.k === k && f.t < f.life * 0.6).length < 5) addFx(k, x, y, 1, life); }   // [12-21 21시 「스킬 특색」] 카드 스킬은 땅에서 솟는 물건처럼(얼음 수정 · 불기둥 · 번개 꽃) · 한 번에 5개까지
function kill(m) { if (G.home) { (G.fly = G.fly || []).push({ x: m.x, y: m.y - 20, t0: G.real || 0 }); if (G.fly.length > 12) G.fly.shift(); }   /* 첫 화면 자동 사냥: 금화가 상자로 날아감 */
  if (!m.boss) { const e = m.el || 'cut', k = 0.45 + 0.55 * farQ(m.y); m.dEl = e; const r1 = Math.abs(m.x * 7.31 + m.y * 3.7) % 1, r2 = Math.abs(m.x * 2.77 + m.y * 5.1) % 1, sd = r1 < 0.5 ? -1 : 1; m.dvx = sd * (e === 'ice' ? 0 : e === 'wind' ? 30 : e === 'laser' ? 12 : 60 + r2 * 70) * k; m.dvh = (e === 'ice' ? 0 : e === 'wind' ? 85 : e === 'fire' ? 34 : e === 'laser' ? 10 : 46 + r1 * 26) * k; m.drot = sd * (e === 'wind' ? 9 : e === 'ice' || e === 'fire' ? 0 : 1.1);   // 칼 · 화살 = 튕겨 나감 / 회오리 = 떠올라 빙글 / 얼음 = 그 자리에서 깨짐 / 불 = 타서 재 / 번개 = 까맣게 번쩍
    if (e === 'ice') { addFx('frost', m.x, m.y - m.h * 0.35, 64, 0.4); m.dieFast = 1; } else if (e === 'bolt') addFx('iBolt', m.x, m.y - m.h * 0.3, 56, 0.3); else if (e === 'fire') addFx('iFire', m.x, m.y - m.h * 0.35, 60, 0.35); }
  m.hp = 0; m.state = 'die'; m.a.play('die', false, true, fitRate(m.who, 'die', m.boss ? 1.3 : NUM.T.die)); m.dieL = m.boss ? 1.3 : NUM.T.die; G.kills++; if (!m.boss) { const KK = G.log.kk || (G.log.kk = {}); KK[m.kind] = (KK[m.kind] || 0) + 1; }
  if (m.K && m.K.boom && !m.boomed) { m.boomed = 1; addFx('boom', m.x, m.y - m.h * 0.4, 110, 0.4); for (const o of G.mobs) if (o !== m && o.hp > 0 && o.state !== 'die' && Math.hypot(o.x - m.x, o.y - m.y) < 70) { o.hp -= m.max * m.K.boom[1]; if (o.hp <= 0) (G.boomQ = G.boomQ || []).push(o); } G.log.booms = (G.log.booms || 0) + 1; }   // [12-20] 먼저 잡으면 둘레 몹이 다침
  if (m.K && m.K.split && !m.small && G.state === 'play') for (let j = 0; j < m.K.split; j++) (G.spawnQ = G.spawnQ || []).push({ kind: m.kind, x: m.x + (j ? 18 : -18), y: m.y, hp: m.max * 0.22 });   // 독거미: 새끼 2마리
  if (m.boss) { const B = BOSSES.find(b => b.k === m.kind) || BOSSES[0]; bossSay(B.n, B.d); sfx('vo_' + m.kind + '_d'); } if (m.elite && G.mode === 'tower') bossSay('탑 지기', '더 높이… 올 수 있겠나?');
  sfx(m.boss ? 'b_' + m.kind + '_die' : 'md_' + m.kind); if (!m.boss && !m.elite) { (G.log.ttk = G.log.ttk || []).push([m.hits || 1, +(G.t - (m.fh == null ? G.t : m.fh)).toFixed(2)]); } G.gold += Math.round(((towerRule() || {}).gold || 1) * (1 + 0.2 * ((G.cards || {}).gmag || 0) + 0.2 * ((G.cards || {}).evoGM || 0) + 0.6 * ((G.cards || {}).legGold || 0)) * (META.goldHour || 1) * (m.boss ? 300 : m.elite ? 80 : NUM.mobGold / HK()) * (G.mode === 'stage' ? NUM.stGold : 1) * (META.goldMul || 1) * (G.mode === 'daily' ? G.rule.gold : 1) * ((G.syn || {}).gold || 1));   // 재능 「금화 주머니」
  G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 1.2; G.log.combo = Math.max(G.log.combo || 0, G.combo);
  if (!m.boss) addFx('coin', m.x, m.y - m.h * 0.6, 22, 0.6);
  if (!m.boss) { G.xp += (META.xpMul || 1) * (G.mode === 'stage' ? NUM.stXp / NUM.stCrowd : 1) / (m.elite ? 1 : HK()); G.bell = Math.min(NUM.bellNeed, G.bell + (m.elite ? 8 : 1 / HK()) * (META.bellMul || 1) * ((G.syn || {}).bell || 1) * (1 + 0.25 * ((G.cards || {}).bellc || 0) + 0.2 * ((G.cards || {}).evoBW || 0) + 0.6 * ((G.cards || {}).legBell || 0))); }   // 카드는 update 에서 간격을 보고 띄움 · 새벽 종 충전
  if (m.boss) G.bossDown = 1;
  if (m.boss || m.elite) { hitStop(m.boss ? FEEL.glob.boss : FEEL.glob.elite, m.boss ? 'boss' : 'elite'); feelBuzz(m.boss ? FEEL.vib.boss : FEEL.vib.elite, m.boss ? 'boss' : 'elite'); addFx('boom', m.x, m.y - m.h * 0.5, m.boss ? 340 : 200, 0.9); G.shake = 0.5; G.slow = m.boss ? 0.6 : 0.3; if (m.boss) G.kz = { x: m.x, y: m.y - m.h * 0.5, t: 0.9 }; }   // [12-20 💡] 보스 쓰러질 때 그 자리로 살짝 다가감(0.9초 · 최대 10%)
  else if (rnd() < 0.25) addFx('boom', m.x, m.y - m.h * 0.4, 70, 0.35);
}

function numCap() { const B = G.nums.filter(n => n.big); for (let i = 0; i < B.length - 4; i++) B[i].big = false; }   // [12-21 18시] 합쳐진 숫자도 큰 숫자 4개 제한을 거치게
function addNum(x, y, v, col, big) {   // 가까이 막 뜬 같은 색 숫자는 하나로 합침(겹쳐 안 읽힘 → 12-18 19:19)
  const o = G.nums.find(n => n.t < 0.35 && Math.abs(n.x - x) < 52 && Math.abs(n.y - y) < 30);   // [12-19 「숫자가 겹쳐 보여」] 색이 달라도 가까우면 하나로(큰 쪽 색)
  if (o) { if (v > o.v) o.col = col; o.v += v; o.big = o.big || big; o.t = Math.min(o.t, 0.08); numCap(); return; }
  for (let k = 0; k < 4 && G.nums.some(n => n.t < 0.6 && Math.abs(n.x - x) < 56 && Math.abs(n.y - y) < 24); k++) y -= 24;   // 아직 떠 있는 숫자와 겹치면 위로 비킴
  G.nums.push({ x, y, v, col, big, t: 0 }); if (G.nums.length > 10) G.nums.shift(); numCap(); }   // [12-21 깔끔함] 큰 숫자는 한 화면 4개까지(오래된 것부터 작게)
function addFx(k, x, y, s, life, rot = 0) { G.fx.push({ k, x, y, s, life, t: 0, rot }); }

// ---------- 카드 고르기 ----------
function cardPool() {
  const n = k => G.cards[k] || 0;
  const OFF = G.mode === 'night' ? ['gmag', 'bellc'] : [];   // [R13] 90초 버티기에선 금화 · 종 카드가 쓸모없어 빼 둠
  return CARDS.filter(c => !c.leg && !OFF.includes(c.id) && n(c.id) < c.max && (!c.need || G.cards[c.need]) && (!c.req || c.req(n)) && !(NUM.noCards || []).includes(c.id));
}
function recommend(opts) {   // [생각-293] 추천 표시: 새 스킬 > 가진 스킬 키우기 > 공격력
  const sc = c => {
    const n = G.cards[c.id] || 0; let s = 0;
    if (c.col === 'evo') s = 20;   // 진화는 늘 먼저
    else if (['laser', 'ice', 'bolt'].includes(c.id)) s = n ? 6 : 10;
    else if (c.need) s = 8 - n; else s = 5 - n;
    if (c.id === 'glass' && Object.keys(G.cards).filter(k => ['laser', 'ice', 'bolt'].includes(k)).length >= 2) s += 3;
    if (c.col !== 'evo') { const r = recFor(c.id); if (r && recHave(r, c.id) >= recAll(r)) s += 6; }   // 이 카드로 진화가 완성되면 먼저 추천
    return s;
  };
  let b = 0; opts.forEach((c, i) => { if (sc(c) > sc(opts[b])) b = i; });
  return b;
}
function openPick() {
  sfx('card');
  G.xp = 0; G.lv++; G.pickAt = G.t; G.log.pickT.push(+G.t.toFixed(2));
  let pool = cardPool(), opts = [];
  if (G.lv === 1) opts = [CARD.laser, CARD.ice, CARD.bolt];   // 첫 장은 큰 스킬 셋 중에서
  else {
    const evo = pool.filter(c => c.col === 'evo'); if (evo.length) { opts.push(evo[0]); pool.splice(pool.indexOf(evo[0]), 1); }   // 진화가 열리면 한 장은 꼭 보여 줌
    if (!opts.length) { const ids = new Set(pool.map(c => c.id)); for (const r of recNear(6)) { const k = r.need.filter(([k, n]) => (G.cards[k] || 0) < n && ids.has(k)).sort((a, b) => (G.cards[b[0]] || 0) - (G.cards[a[0]] || 0))[0]; if (k) { const c = CARD[k[0]]; opts.push(c); pool.splice(pool.indexOf(c), 1); break; } } }   // [12-22] 진화가 60판 중 37%에서만 일어남(「조합이 없는 것 같다」) → 세 장 중 한 장은 가장 가까운 진화의 재료
    { const legs = CARDS.filter(c => c.leg && !G.cards[c.id] && !(NUM.noCards || []).includes(c.id)); if (G.mode === 'stage' && (META.stage || 1) >= 8 && !Object.keys(G.cards).some(k => CARD[k] && CARD[k].leg) && legs.length && rnd() < NUM.legP) opts.push(legs[Math.floor(rnd() * legs.length)]); }   // [R13] 전설 한 장(판마다 하나)
    while (opts.length < 3 && pool.length) { const i = Math.floor(rnd() * pool.length); opts.push(pool.splice(i, 1)[0]); }
  }
  G.pick = { opts, rec: recommend(opts), t: 0 }; G.state = 'pick';
}
// [12-22 02:38 대표님 「조합 이런 것도 없어갖고 뭔지 생기는지도 모르겠고」] 진화 · 합체 20여 가지가 있는데 화면에 안 보였음 → 재료를 표로 읽어 카드 아래와 싸움 왼쪽에 보여 줌
const RECIPE = CARDS.filter(c => c.req && c.col === 'evo').map(c => ({ c, need: [...c.req.toString().matchAll(/n\('(\w+)'\)\s*>=\s*(\d+)/g)].map(x => [x[1], +x[2]]) })).filter(r => r.need.length > 1);
const recHave = (r, add) => r.need.reduce((s, [k, n]) => s + Math.min(n, (G.cards[k] || 0) + (add === k ? cStep(CARD[k]) : 0)), 0), recAll = r => r.need.reduce((s, x) => s + x[1], 0);
function recFor(id) { return RECIPE.filter(r => !G.cards[r.c.id] && r.need.some(x => x[0] === id && (G.cards[id] || 0) < x[1])).sort((a, b) => recHave(b, id) / recAll(b) - recHave(a, id) / recAll(a) || recAll(a) - recAll(b))[0]; }   // 이 카드를 집으면 가장 가까워지는 진화
function recNear(n) { return RECIPE.filter(r => !G.cards[r.c.id] && recHave(r) > 0).sort((a, b) => recHave(b) / recAll(b) - recHave(a) / recAll(a)).slice(0, n); }
const cStep = c => G.mode !== 'stage' || c.col === 'evo' || c.leg || !G.log.cards ? 1 : Math.max(1, Math.min(2, (c.max || 9) - (G.cards[c.id] || 0)));   // [12-22 챗GPT와 정함] 스테이지 판: 카드 횟수는 절반 · 한 장이 두 단계(고르느라 멈추는 때를 줄임 · 72판 잼: 처음 5판 100% · 그 뒤 83%)
function choose(i) { if (typeof tipDone === 'function') tipDone('pick');
  const c = G.pick.opts[i]; G.cards[c.id] = (G.cards[c.id] || 0) + cStep(c); G.log.picks.push(c.id); G.log.cards++; if (c.col === 'evo') G.evoFx = { t0: G.real || 0, c };
  if (c.id === 'laser' || c.id === 'ice' || c.id === 'bolt') G.cd[c.id] = Math.min(G.cd[c.id], 0.3);
  if (c.id === 'wallup' || c.id === 'legWall') { const f = c.id === 'legWall' ? 0.4 : 0.15; G.wallMax *= 1 + f; G.wall = Math.min(G.wallMax, G.wall + G.wallMax * f); }   // [R13] 성벽 카드
  G.pick = null; G.state = 'play';
}

// ---------- 스킬 ----------
const reachY = () => G.mode === 'stage' ? NUM.reachY : TOP_Y - 40;
function targets(n, nearFirst) {
  const live = G.mobs.filter(m => m.hp > 0 && m.y > reachY());
  if (nearFirst === 'big') live.sort((a, b) => b.hp - a.hp);   // 번개 = 큰 놈 사냥(정예 · 보스 · 체력 많은 몹) — 레이저 = 떼, 얼음 = 묶기와 역할이 겹치지 않게
  else if (nearFirst) live.sort((a, b) => b.y - a.y);
  else live.sort(() => rnd() - 0.5);
  return live.slice(0, n);
}
function castLaser(L, atk, big, nBig = 40, dBig = 4) {
  if (!big) sfx('laser');
  const hx = G.hero.x, hy = G.hero.y - 70; const n = big ? nBig : L.beams; const tg = targets(n, false);
  for (let i = 0; i < n; i++) {
    let tx, ty; const m = tg[i % Math.max(1, tg.length)];
    // 12-18 18:01 대표님 「스킬을 쓰는데 몬스터가 이 위치에 없는데 왜」 → 큰 한 방도 빈 곳(위 가운데)이 아니라 살아 있는 몹을 겨눔 · 줄이 몹보다 많으면 같은 몹을 여러 줄이 조금씩 비껴 겨눔
    if (m) { const j = i < tg.length ? 0 : (rnd() - 0.5) * 26; tx = m.x + j; ty = m.y - m.h * 0.5 + j * 0.5; } else { tx = W / 2; ty = TOP_Y; }
    const ox = big ? (rnd() - 0.5) * W * 0.5 : 0;
    const ang = Math.atan2(ty - hy, tx - (hx + ox)); const sn = Math.sin(ang); const len = sn < -0.05 ? Math.min(1100, (hy - (TOP_Y - 24)) / -sn) : 1100;   // 12-18 19:19 대표님 사진: 광선이 화면 위 바깥까지 → 싸움터 꼭대기에서 끝남(몹은 그 위에 없음 · 피해 범위 같음)
    G.beams.push({ x: hx + ox, y: hy, ang, a0: ang, sweep: big ? (rnd() - 0.5) * 0.08 : 0, len, t: big ? -i * 0.004 : 0, life: big ? 0.7 : 0.32, w: big ? 18 + rnd() * 10 : 30, hit: new Set(), dmg: (big ? dBig : L.dmg) * atk, kind: big ? (nBig === 40 ? 'sum' : 'judg') : 'laser' });
  }
}
function castIce(I, atk) {
  sfx('ice');
  const hx = G.hero.x, hy = G.hero.y - 60; const tg = targets(I.arrows, true);
  for (let i = 0; i < I.arrows; i++) {
    const m = tg[i % Math.max(1, tg.length)];
    const spread = (i - (I.arrows - 1) / 2) * 0.09;
    const ang = (m ? Math.atan2(m.y - m.h * 0.5 - hy, m.x - hx) : -Math.PI / 2) + spread * 0.4;
    G.shots.push({ k: 'ice', x: hx + spread * 60, y: hy, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620, dmg: I.dmg * atk, slow: I.slow, t: 0, pierce: 3, hit: new Set() });   // 얼음 화살은 3명까지 꿰뚫음(시험용 · 레이저만 쓰이던 것 고침)
  }
}
function castBolt(B, atk, src, from) {   // [12-19 12:3x 대표님 「수도승 공격은 누굴 공격하는지 모르겠고」] from = 쏜 용병 손 자리 → 번개가 손에서 몹으로 이어짐
  sfx('bolt');
  const tg = targets(B.hits, false);
  tg.forEach((m, i) => {
    G.fx.push({ k: 'bolt', x: m.x, y: m.y - m.h * 0.3, s: 1, life: 0.32, t: -i * 0.05, m, dmg: B.dmg * atk, chain: B.chain, done: false, src, from });
  });
}

function heroCast(kind) {
  const h = G.hero; h.cast = kind; h.fired = false; h.a.play('skill', false, true, fitRate('hero', 'skill', NUM.T.heroSkill));
}

// ---------- 한 걸음 ----------
function update(dtReal) {
  G.real += dtReal;
  if (G.swap) { G.swap.t += dtReal; return; }   // 누구를 바꿀지 고르는 동안 싸움 멈춤
  if (G.state === 'pick') {
    G.pick.t += dtReal;
    if (G.auto && G.pick.t > 0.7) choose(G.pick.rec);
    return;
  }
  if (!G.paused && (G.state === 'win' || G.state === 'lose') && G.hs > 1e-4 && (!HEADLESS || globalThis.__FEELREAL)) { G.hs -= dtReal; if (G.hs < 1e-4) G.hs = 0; G.shake = Math.max(0, G.shake - dtReal * 0.3); return; }   // [12-21 손맛] 보스 마무리 멈춤은 끝 화면 앞에서도 지킴
  if (!G.paused && (G.state === 'win' || G.state === 'lose') && (G.holdT || 0) < endHold()) { G.holdT = (G.holdT || 0) + dtReal; if (G.slow > 0) G.slow -= dtReal; const dh = dtReal * (G.slow > 0 ? 0.35 : 1); stepAnims(dh, false); for (const f of G.fx) f.t += dh; G.fx = G.fx.filter(f => f.t < f.life); for (const n of G.nums) n.t += dtReal; G.nums = G.nums.filter(n => n.t < 0.9); G.shake = Math.max(0, G.shake - dtReal); if (G.kz && G.kz.t > 0) G.kz.t -= dtReal; return; }   // [12-21 손맛] 마무리 장면을 다 보여 준 뒤 결과 창(보스 1.3초 · 짐 0.7초 · 그 밖 0.9초) — 창이 바로 떠 보스가 쓰러지는 순간을 덮던 것
  if (G.paused || G.state === 'win' || G.state === 'lose') { if (G.state !== 'play') G.endT += dtReal; stepAnims(dtReal, true); const F = G.reward && G.reward.fate; if (F && !F.done) { if (G.endT >= 8 && typeof fateOpen === 'function') fateOpen(Math.floor(rnd() * 3)); return; }   // 운명의 상자: 고를 때까지 기다림(8초 지나면 저절로)
    if (META.autoNext && G.mode === 'stage' && !G.paused && G.endT >= (G.state === 'win' ? NUM.nextWin : NUM.nextLose) + (F ? F.t + 2 : 0)) META.autoNext(); return; }   // [12-19 「30초밖에 못 하냐」] 스테이지는 끝나도 로비로 안 빠지고 다음 스테이지(이김) · 같은 스테이지 다시(짐)로 저절로 이어짐
  for (const o of G.mobs) if (o.hs > 0) { o.hs -= dtReal; if (o.hs < 1e-4) o.hs = 0; }
  if (G.hs > 1e-4) { G.hs -= dtReal; if (G.hs < 1e-4) G.hs = 0; if (!HEADLESS || globalThis.__FEELREAL) { G.shake = Math.max(0, G.shake - dtReal * 0.3); return; } }   // [12-21 손맛] 화면 전체 멈춤(그동안 게임 시간이 안 감 · 흔들림만 조금)
  let dt = dtReal * G.speed; if (G.slow > 0) { G.slow -= dtReal; dt *= 0.35; } if (G.kz && G.kz.t > 0) G.kz.t -= dtReal;
  G.t += dt; G.shake = Math.max(0, G.shake - dtReal);
  const st = stats();

  if (G.auto && G.state === 'play') { G.amT = (G.amT || 0) - dt; if (G.amT <= 0) { G.amT = 0.6; if (canAnyMerge()) { G.amW = (G.amW || 0) + 1; if (G.amW >= 3) { G.amW = 0; autoMerge(); } } } }   // 자동 = 카드 + 합치기
  if (G.state === 'play' && ((G.lv === 0 && G.t >= 1.0) || (G.lv > 0 && G.xp >= NUM.xpNeed(G.lv) && G.t - G.pickAt >= NUM.cardGap))) openPick();   // 첫 카드는 싸움 시작 1초에 바로(시작 스킬 고르기) · 그다음은 처치 + 5초 간격
  // 파동
  G.waveT -= dt;
  // [12-19 로드맵 R3] 처음 한 판 첫 30초: 성벽 위 외침 → 종 · 떼가 몰려옴 알림 → 「첫 카드로 한 방」 안내(처음 하는 손님만 · 근거: 궁수의 전설 · 탕탕특공대 첫 판 = 3초 안에 쏘고 맞히는 맛)
  if (G.mode === 'stage' && G.st === 1 && typeof SAVE !== 'undefined' && !(SAVE.best > 0) && !G.introDone && typeof HEADLESS !== 'undefined' && !HEADLESS) { G.introT = (G.introT || 0) + dt;
    if (!G.intro1 && G.introT > 0.4) { G.intro1 = 1; pushBanner({ txt: '성벽을 지켜라!', icon: 'ic_battle', t: 0, next: '새벽까지 버티면 이겨요' }); if (G.hero) bark(G.hero, '모두 집중!', true); sfx('v_focus'); G.shake = Math.max(G.shake || 0, 0.25); }
    if (!G.intro2 && G.introT > 3.2) { G.intro2 = 1; barkAny(['뭔가 온다!']); sfx('bell'); }
    if (G.introT > 6) G.introDone = 1; }
  { const RR = regionRule(); if (RR && !G.ruleShown && G.t > 0.6) { G.ruleShown = 1; pushBanner({ txt: '지역 · ' + RR.n, icon: RR.ic, t: 0, next: RR.d }); }
    if (RR && RR.lava && G.state === 'play') { G.lavaT = (G.lavaT || 0) + dt; if (G.lavaT >= 10) { G.lavaT = 0; for (const o of G.mobs) if (o.hp > 0 && o.state !== 'die' && !o.boss) hurt(o, o.max * RR.lava, 'lava', 'pink'); if (RR.lavaWall) G.wall = Math.max(1, G.wall - G.wallMax * RR.lavaWall); addFx('boom', W / 2, (TOP_Y + WALL_Y) / 2, 300, 0.4); G.shake = Math.max(G.shake || 0, 0.1); } } }
  if (G.mode === 'daily' && !G.ruleShown) { G.ruleShown = 1; pushBanner({ txt: '오늘 · ' + G.rule.n, icon: 'ic_daily', t: 0, next: G.rule.d }); }
  G.wallMin = Math.min(G.wallMin, G.wall / G.wallMax);
  if (G.mode === 'raid') {   // [R19] 주간 레이드: 1초 뒤 이번 주 보스 · 호위 몹 파동 · 60초가 끝나면(또는 보스를 잡으면) 끝 · 성벽이 무너져도 넣은 피해는 남음
    if (!G.boss && G.t > 1 && G.state === 'play') { G.wave = 3; spawnMob(true); G.boss.x = W / 2; G.boss.dmgMul = NUM.raidDmg;  G.spawnLeft = NUM.waveMobs(4); G.spawnT = 0; G.waveT = NUM.waveLen; pushBanner({ txt: '주간 레이드!', icon: 'ic_skull', t: 0, next: '60초 동안 최대한 많이' }); }
    if (G.boss && !G.raidCal && G.t >= 9 && (G.raidPh || 1) === 1) { G.raidCal = 1; const done = G.boss.max - G.boss.hp; if (done > 0) { G.boss.max = Math.round(Math.max(done * 1.3, done / (G.t - 1) * NUM.raidBar)); G.boss.hp = G.boss.max - done; } }   // 첫 8초 동안 넣은 피해로 한 단계 크기를 맞춤(스테이지마다 초당 피해가 10배 넘게 달라서 · 점수는 넣은 피해 그대로)
    if (G.boss) { G.log.raidDmg = Math.round((G.raidSum || 0) + G.boss.max - Math.max(0, G.boss.hp)); G.log.raidPh = G.raidPh || 1; if (G.boss.hp > 0 && G.waveT <= 0) { G.waveT = NUM.waveLen; G.spawnLeft += NUM.waveMobs(Math.min(6, 3 + Math.floor(G.t / 20))); } }
    if (G.state === 'play' && G.boss && G.t >= NUM.raidT + 1) { G.state = 'win'; G.mobs.forEach(m => { if (m.hp > 0 && !m.boss) { m.hp = 0; m.state = 'die'; m.a.play('die', false, true); } }); sfx('win'); G.log.clearT = G.t; G.log.clearReal = G.real; pushBanner({ txt: '시간 끝! · ' + (G.raidPh || 1) + '단계', icon: 'ic_crown', t: 0 }); if (META.onEnd && !G.home) META.onEnd('win'); }
  } else if (G.mode === 'rush') {   // 보스 러시: 보스가 쉬지 않고 옴 · 잡으면 3.5초 쉼(성벽 25% 회복) → 더 센 보스 · 호위 몹이 파동마다 따라옴
    if (G.boss && G.boss.hp <= 0 && !G.bdead) { G.bdead = 1; G.bk++; G.restT = 3.5; G.wall = Math.min(G.wallMax, G.wall + G.wallMax * 0.25); pushBanner({ txt: '보스 ' + G.bk + ' 처치!', icon: 'ic_crown', t: 0 }); }
    if ((!G.boss || G.bdead) && G.state === 'play') { G.restT -= dt; if (G.restT <= 0) { G.bn = G.bk + 1; G.bdead = 0; G.wave = Math.min(9, 2 + G.bn); spawnMob(true); G.boss.x = W / 2; G.spawnLeft = NUM.waveMobs(G.wave); G.spawnT = 0; G.waveT = NUM.waveLen; G.berserk = G.bn >= 3; pushBanner({ txt: G.bn + '번째 보스!', icon: 'ic_skull', t: 0 }); bossSay(bossOf().n, RUSH_SAY[(G.bn - 1) % RUSH_SAY.length]); } }
    else if (G.boss && G.boss.hp > 0 && G.waveT <= 0) { G.waveT = NUM.waveLen; G.spawnLeft += NUM.waveMobs(G.wave); }
  } else   if (G.mode === 'night') {   // 밤의 추격: 몹이 끊이지 않고 옴 · 15초마다 「밤이 짙어진다」 · 90초 버티면 새벽(승리)
    const ph = Math.floor(G.t / 15); if (ph > (G.nph || 0)) { G.nph = ph; if (G.t < NUM.nightLen) pushBanner({ txt: '밤이 짙어진다 · ' + ph + '단계', icon: 'ic_skull', t: 0 }); }
    G.wave = Math.min(9, 1 + Math.floor(G.t / 10)); G.spawnT -= dt;
    if (G.t < NUM.nightLen && G.spawnT <= 0) { spawnMob(false, pickKind(G.wave)); G.spawnT = NUM.nightGap / (1 + 0.15 * ph); }
    if (G.t >= NUM.nightLen && G.state === 'play') { G.state = 'win'; G.mobs.forEach(m => { if (m.hp > 0) { m.hp = 0; m.state = 'die'; m.a.play('die', false, true); } }); sfx('win'); G.log.clearT = G.t; G.log.clearReal = G.real; pushBanner({ txt: '새벽이 왔다!', icon: 'ic_crown', t: 0 }); if (META.onEnd && !G.home) META.onEnd('win'); }
  } else   if (G.mode === 'tower') {   // 무한 탑: 층마다 파동 3 → 다 잡으면 다음 층(성벽 20% 회복) · 5층마다 마지막 파동에 정예
    if (G.fw >= NUM.towerWaves && G.spawnLeft <= 0 && !G.mobs.some(m => m.hp > 0 && m.state !== 'die') && G.state === 'play') { G.floor++; G.fw = 0; G.waveT = 1.2; G.wall = Math.min(G.wallMax, G.wall + G.wallMax * 0.2); G.log.floor = G.floor; { const TR = towerRule(); pushBanner(TR ? { txt: G.floor + '층 · ' + TR.n, icon: TR.ic, t: 0, next: TR.d } : { txt: '탑 ' + G.floor + '층', icon: 'ic_crown', t: 0 }); } }
    if (G.fw < NUM.towerWaves && G.waveT <= 0) { G.fw++; G.wave = Math.min(9, G.floor + G.fw - 1); G.waveT = NUM.waveLen; G.spawnLeft = Math.max(1, Math.round(NUM.waveMobs(Math.min(9, 1 + G.floor)) * ((towerRule() || {}).cnt || 1))); G.spawnT = 0;
      if (G.floor % 5 === 0 && G.fw === NUM.towerWaves) { const e = spawnMob(false, SHEET.orc ? 'orc' : 'mob'); e.elite = true; e.h = 70; e.max = e.hp = mobHp(5) * NUM.eliteHpMul * 0.6; e.speed *= 70 / 38 * 0.7; e.x = W / 2; e.u = 0; pushBanner({ txt: '탑 지기 등장!', icon: 'ic_skull', t: 0 }); bossSay('탑 지기', '여기서부터는 못 지나간다!'); } }
  } else if (G.mode === 'stage') {   // [12-19 새 틀] 스테이지 한 전투
    if (G.wave < NUM.stWaves && G.waveT > 1.2 && G.spawnLeft <= 0 && !G.mobs.some(m => m.hp > 0 && m.state !== 'die')) G.waveT = NUM.surgeW[G.wave + 1] && G.warnW !== G.wave + 1 ? NUM.surgeWarn : 1.2;   // 다 잡으면 다음 파동을 앞당김(고비 앞에서는 예고 볼 틈)
    if (NUM.surgeW[G.wave + 1] && G.warnW !== G.wave + 1 && G.waveT <= NUM.surgeWarn) { G.warnW = G.wave + 1; if (G.warnW === 9) G.crN = CRISIS[Math.floor(rnd() * CRISIS.length)]; const Q = surgeTip(G.warnW); pushBanner({ txt: Q[0], sub: Q[1], icon: 'ic_skull', t: 0 }); sfx('bell'); }
    if (G.wave < NUM.stWaves && G.waveT <= 0) {
      G.wave++; G.waveT = NUM.stWaveLen; G.spawnLeft = Math.max(1, Math.round(NUM.waveMobs(Math.min(10, G.wave)) * NUM.stCrowd * ((META.stage || 1) === 1 && G.wave >= 9 ? NUM.st1Late : 1) * (NUM.surgeW[G.wave - 1] ? NUM.surgeCalm : 1) * (G.wave >= 7 ? NUM.lateMob : 1))); G.spawnT = 0; if (G.wave !== NUM.stEliteW) sfx('u_wave'); if (NUM.surgeW[G.wave]) surge(G.wave);
      if (G.wave === NUM.stEliteW) { G.slow = Math.max(G.slow || 0, 0.6); pushBanner({ txt: '정예 습격!', icon: 'ic_skull', t: 0 }); sfx('elite'); for (let j = 0; j < 2; j++) { const e = spawnMob(false, SHEET.orc ? 'orc' : 'mob'); e.elite = true; e.h = 66; e.max = e.hp = Math.max(mobHp(6) * NUM.eliteHpMul * 0.6, dirHp(NUM.dirElite)); e.speed *= 0.9; e.x = W / 2 + (j ? 40 : -40); e.u = j ? 0.4 : -0.4; } }
      if (!G.crisisW) G.crisisW = NUM.stCrisisW[0] + Math.floor(rnd() * (NUM.stCrisisW[1] - NUM.stCrisisW[0] + 1));
      if (G.wave === G.crisisW) startCrisis();
      if (G.wave === NUM.stWaves) { spawnMob(true); G.bossT = 0; if (G.boss) G.boss.max = G.boss.hp = Math.max(G.boss.max, dirHp(NUM.dirBoss)); pushBanner({ txt: '보스 등장!', icon: 'ic_skull', t: 0, next: bossOf().weak ? '약점: ' + EL_NM[bossOf().weak] : '몬스터 광폭화!', nextIc: bossOf().weak ? WEAK_IC[bossOf().weak] : null }); G.berserk = true; bossSay(bossOf().n, bossOf().a); }
    }
  } else if (G.wave < 10 && G.waveT <= 0) {
    G.wave++; G.waveT = NUM.waveLen; G.spawnLeft = Math.max(1, Math.round(NUM.waveMobs(G.wave) * (G.mode === 'daily' ? G.rule.cnt : 1))); G.spawnT = 0;
    if (G.wave === 5) { const e = spawnMob(false, SHEET.orc ? 'orc' : 'mob'); e.elite = true; e.h = 70; e.max = e.hp = mobHp(5) * NUM.eliteHpMul; e.speed *= 70 / 38 * 0.7; e.x = W / 2; e.u = 0; pushBanner({ txt: '정예 몬스터!', icon: 'ic_skull', t: 0 }); }
    if (G.wave === 10) { spawnMob(true); pushBanner({ txt: '보스 등장!', icon: 'ic_skull', t: 0, next: bossOf().weak ? '약점: ' + EL_NM[bossOf().weak] : '몬스터 광폭화!', nextIc: bossOf().weak ? WEAK_IC[bossOf().weak] : null }); G.berserk = true; bossSay(bossOf().n, bossOf().a); }
  }
  if (!G.cbS && !PM.on && !G.home && G.t > 1.2 && G.mode === 'stage') { G.cbS = 1; const C = COMBOS.find(C => (G.combos || []).includes(C.n)); if (C) { pushBanner({ txt: '조합 · ' + C.n, sub: C.d, icon: 'ic_combo', t: 0 }); sfx('u_combo'); G.log.combos = (G.log.combos || 0) + 1; } }   // [12-22 C3] 처음부터 켜져 있는 조합은 알림이 없어 있는 줄도 몰랐음
  { let a = 0, b = 0; for (const m of G.mercs) { a += m.pot || 0; b += (m.pot || 0) * (m.dir || 1); } G.mdir = a > 0 ? b / a : 1; }   // 용병이 실제로 낸 피해도 5성 몫은 4성만큼만 감독에게 알림
  G.dwT = (G.dwT || 0) + dt; if (G.dwT >= 2) { G.dpk = Math.max(G.dpk || 0, (G.dacc || 0) / G.dwT); G.dacc = 0; G.dwT = 0; }   // 감독: 우리 편이 2초 동안 낸 가장 큰 초당 피해
  if (G.crisis) { G.crisis.t -= dt; if (G.crisis.t <= 0) G.crisis = null; }
  if (G.mode === 'stage' && G.state === 'play' && !G.lastStand && G.wall / G.wallMax < 0.2) { G.lastStand = 1; sfx('wall_low'); barkAny(['끝까지 버텨!', '종을 울려!', '포기 못 해!']); G.bell = NUM.bellNeed; G.slow = Math.max(G.slow || 0, 0.5); G.shake = 0.4; G.fury = NUM.furyT; G.wall = Math.min(G.wallMax, G.wall + G.wallMax * NUM.furyHeal); pushBanner({ txt: '결사의 종! 용병 분노', icon: 'ic_bell', t: 0 }); G.log.lastStand = 1; }
  if (G.fury > 0) G.fury -= dt;   // 마지막 버팀: 성벽 20% 아래면 종이 가득(한 번)
  if (G.mode === 'stage' && G.boss && G.boss.hp > 0) { const b = G.boss; G.bossT = (G.bossT || 0) + dt;
    if (!b.ph3 && b.hp < b.max * 0.3) { b.ph3 = 1; b.speed *= 1.4; b.baseRate *= 1.4; G.shake = 0.4; pushBanner({ txt: '보스 광폭화!', icon: 'ic_skull', t: 0 }); }
    if (!b.enr && G.bossT > NUM.bossEnrage) { b.enr = 1; b.speed *= 1.5; b.baseRate *= 1.5; b.dmgMul = 1.5; pushBanner({ txt: '보스가 분노했다!', icon: 'ic_skull', t: 0 }); } }
  // [12-21 05:49 깔끔함] 첫 화면 싸움은 살아 있는 몹 HOME_MAX 마리까지만(장식 싸움 · 밸런스 관문 밖)
  if (G.spawnLeft > 0 && !(G.home && G.mobs.filter(o => o.hp > 0 && o.state !== 'die').length >= HOME_MAX)) { G.spawnT -= dt; if (G.spawnT <= 0) { { const k = pickKind(G.wave); if (k !== 'mob' && !G.seen[k]) { G.seen[k] = 1; pushBanner({ txt: '새 몬스터 · ' + MOBK[k].name, icon: 'ic_skull', t: 0 , next: MOB_TIP[k] }); } spawnMob(false, k); } G.spawnLeft--; G.spawnT = ((G.mode === 'stage' ? NUM.stWaveLen * 0.7 / NUM.stCrowd : NUM.waveLen * 0.8)) / NUM.waveMobs(Math.min(10, G.wave)); } }

  // [12-22] 길 앞쪽이 비어 1.2초 넘게 때릴 몹이 없으면 뒤따르던 떼가 달려옴(첫 판 조용한 틈 6.5초 → 관문 gate_first_hit 「6초」)
  if (G.mode === 'stage' && !G.home) G.quietT = G.mobs.some(o => o.hp > 0 && o.state !== 'die' && o.y > NUM.reachY) ? 0 : (G.quietT || 0) + dt;
  // 몹
  for (const m of G.mobs) {
    m.hitCd -= dt; m.flash -= dt; m.slowT -= dt; if (m.burnT > 0) m.burnT -= dt; if (m.shockT > 0) m.shockT -= dt; if (m.windT > 0) m.windT -= dt; if (m.lasT > 0) m.lasT -= dt; if (m.healFx > 0) m.healFx -= dt; if (m.upFx > 0) m.upFx -= dt; if (m.sumFx > 0) m.sumFx -= dt; if (m.sq > 0) m.sq -= dt;
    if (m.state === 'die') { m.dieT += dt; if (m.dvx && m.dieT < 0.5) m.x += m.dvx * dt; continue; }
    if (m.state !== 'walk' && m.K && !m.K.fly && !m.K.zig) onRoad(m);   // [12-21 17시] 밀려나 · 멈춰 있을 때도 길 안
    if (G.berserk && !m.berserk && m.state === 'walk' && m.y > TOP_Y) { m.berserk = true; m.state = 'roar'; m.a.play('skill', false, true, fitRate(m.who, 'skill', m.boss ? NUM.T.bossRoar : NUM.T.mobRoar)); }
    const sp = m.speed * (m.berserk ? 1.35 : 1) * (m.dashT > 0 ? 2.6 : 1) * (m.slowT > 0 && !m.elite ? 0.6 : 1);   // 정예는 느려지지 않음(12-19 · 얼음에 묶여 성벽까지 못 오던 것)
    const K = m.K || {};
    // [12-20 R9] 새 특성 7: 재생 · 치유 · 순간이동 · 땅속 · 소환(폭발은 성벽 닿을 때 · 죽을 때 / 보호막은 hurt)
    if (K.regen && m.hp > 0 && m.hp < m.max) { const h0 = m.hp; m.hp = Math.min(m.max, m.hp + m.max * K.regen * dt); if (!(m.upFx > 0) && ((G.t + m.x) % 2.2) < dt) m.upFx = 0.7; G.log.regen = (G.log.regen || 0) + (m.hp - h0); }
    if (K.heal) { m.healT = (m.healT == null ? K.heal[1] * 0.5 : m.healT) - dt; if (m.healT <= 0) { m.healT = K.heal[1]; m.healFx = 0.9; let n = 0; for (const o of G.mobs) if (o !== m && !o.boss && o.hp > 0 && o.state !== 'die' && o.hp < o.max && Math.hypot(o.x - m.x, o.y - m.y) < K.heal[0]) { o.upFx = 0.7; o.hp = Math.min(o.max, o.hp + o.max * K.heal[2]); n++; addFx('spark', o.x, o.y - o.h * 0.5, 40, 0.3); } if (n) G.log.heals = (G.log.heals || 0) + n; } }
    if (K.blink && m.state === 'walk') { m.blT = (m.blT == null ? K.blink[0] : m.blT) - dt; if (m.blT <= 0) { m.blT = K.blink[0]; addFx('iMag', m.x, m.y - m.h * 0.3, 54, 0.35); m.y = Math.min(WALL_Y - 30, m.y + K.blink[1]); addFx('iMag', m.x, m.y - m.h * 0.3, 54, 0.35); G.log.blinks = (G.log.blinks || 0) + 1; } }
    if (K.burrow) { const ph = (G.t + (m.x % 5)) % (K.burrow[0] + K.burrow[1]); m.under = m.state === 'walk' && ph < K.burrow[0]; }
    if (K.summon && m.y > TOP_Y && G.state === 'play') { m.smT = (m.smT == null ? K.summon[0] * 0.6 : m.smT) - dt; if (m.smT <= 0) { m.smT = K.summon[0]; m.sumFx = 0.9; if (SHEET[K.summon[1]] && G.mobs.length < 40) { for (let j = 0; j < K.summon[2]; j++) (G.spawnQ = G.spawnQ || []).push({ kind: K.summon[1], x: m.x + (j ? 22 : -22), y: m.y + 6, hp: m.max * 0.35 }); G.log.summons = (G.log.summons || 0) + 1; } } }
    // [12-20 R8] 보스 기술: 한 개(옛 다섯) 또는 여러 개 · 기술마다 따로 시간 · 종류 12(옛 4 + 치유 · 소환 · 순간이동 · 폭풍 · 운석 · 돌진 · 분열 · 보호막)
    if (m.boss && m.hp > 0 && m.state !== 'die') { const B = BOSSES.find(b => b.k === m.kind); if (B && B.sk) { const SK = Array.isArray(B.sk[0]) ? B.sk : [B.sk]; m.bskA = m.bskA || SK.map(k => k[1] * 0.35); if (m.guardT > 0) m.guardT -= dt; if (m.dashT > 0) m.dashT -= dt;
      SK.forEach((K2, si) => { if (K2[0] === 'split') { if (!m.splitDone && m.hp < m.max * 0.5) { m.splitDone = 1; bossSkill(m, B, K2); } return; } m.bskA[si] -= dt; if (m.bskA[si] <= 0) { m.bskA[si] = K2[1]; bossSkill(m, B, K2); } }); } }
    if (K.phase) { const ph = (G.t + (m.x % 7)) % K.phase[0]; m.phased = m.state === 'walk' && ph < K.phase[1]; }
    let spx = sp; if (K.charge && m.state === 'walk') { if (!m.charged && m.y > K.charge[0]) { m.charged = G.t; addFx('spark', m.x, m.y - m.h * 0.3, 60, 0.3); sfx('hit'); } if (m.charged && G.t - m.charged < K.charge[2]) spx = sp * K.charge[1]; }
    const stopY = K.range ? WALL_Y - K.range + (m.u || 0) * 26 + ((m.id0 = m.id0 == null ? (m.x * 7) % 1 : m.id0) - 0.5) * 34 : 0;   // [12-21 20시] 멀리서 쏘는 몹이 한 줄로 자로 잰 듯 서던 것 → 앞뒤로 흩어짐
    if (m.state === 'walk') {
      m.a.rate = (spx / m.speed) * m.baseRate;
      if (K.range && m.y >= stopY) { m.state = 'atk'; m.a.play('attack', false, true, fitRate(m.who, 'attack', NUM.T.mobAtk)); m.atkT = 0; continue; }
      { const ps = FAR.v0 + (1 - FAR.v0) * farQ(m.y), st0 = spx * dt * ps * (G.quietT > 1.2 && m.y < NUM.reachY && !m.boss ? 2 : 1); m.y += st0; m.wph = (m.wph == null ? Math.random() : m.wph) + st0 / Math.max(6, 0.32 * m.h * 1.8 * farK(m)); }   // [12-21 20시] 걸음 바퀴 = 나아간 거리 ÷ (그림 키의 40% · 몹을 키우며 62 → 40, 굼떠 보이지 않게) · 미끄러짐 없음
      if (m.a.m !== 'run') m.a.play('run');
      onRoad(m);   // 돌길 안에서만(불꽃 임프 좌우 흔들림도 길 안에서)
      if (m.y >= WALL_Y - (m.boss ? 8 : rnd() * 10)) { m.state = 'atk'; m.a.play('attack', false, true, fitRate(m.who, 'attack', m.boss ? NUM.T.bossAtk : NUM.T.mobAtk)); m.atkT = 0; }
    } else if (m.state === 'hit') { if (m.a.done || (!m.boss && (G.real || 0) - (m.hitAt || 0) > 0.42)) {   // [12-22] 여러 발이 겹쳐 맞으면 0.7초까지 굳던 것 → 0.42초까지만
      m.state = 'walk'; m.a.play('run'); } }
    else if (m.state === 'roar') { if (m.a.done) { m.state = m.y >= WALL_Y - 10 ? 'atk' : 'walk'; m.a.play(m.state === 'atk' ? 'attack' : 'run', m.state !== 'atk', true, m.state === 'atk' ? fitRate(m.who, 'attack', m.boss ? NUM.T.bossAtk : NUM.T.mobAtk) : m.baseRate); } }
    else if (m.state === 'atk') {
      if (K.range) { if (m.a.p > 0.55 && !m.dealt) { m.dealt = true; G.mshots.push({ x: m.x, y: m.y - m.h * 0.7, x0: m.x, y0: m.y - m.h * 0.7, ty: WALL_Y + 4, t: 0 }); sfx('m_' + m.kind); addFx('spark', m.x, m.y - m.h * 0.7, 46, 0.2); } if (m.a.done) { m.dealt = false; m.a.play('attack', false, true, fitRate(m.who, 'attack', NUM.T.mobAtk)); } continue; }
      if (m.a.p > 0.55 && !m.dealt) { if (!m.boss) sfx('m_' + m.kind); m.dealt = true; G.wall -= (m.boss ? NUM.bossDmg * (G.mode === 'stage' && (META.stage || 1) === 1 ? NUM.st1Boss : 1) * (G.mode === 'rush' ? NUM.rushDmg * (1 + 0.2 * (G.bn - 1)) : 1) * (m.dmgMul || 1) * NUM.bossAtkK : NUM.mobDmg * NUM.atkK * (G.mode === 'stage' && (META.stage || 1) === 1 ? NUM.st1Mob : 1) * (m.elite ? NUM.eliteDmg : 1)) * wallMul(); if (m.boss) { G.shake = 0.25; addFx('boom', m.x, WALL_Y + 10, 120, 0.4); feelBuzz(FEEL.vib.wall, 'wall'); } heroHit(); }
      if (m.K && m.K.boom && m.dealt && !m.boomed && m.hp > 0 && !m.boss) { G.wall -= NUM.mobDmg * (m.K.boom[0] - 1) * wallMul(); G.shake = 0.3; addFx('boom', m.x, WALL_Y, 150, 0.5); G.log.wallBooms = (G.log.wallBooms || 0) + 1; m.boomed = 1; kill(m); continue; }   // [12-20] 성벽에 닿으면 크게 터짐
      if (m.a.done) { m.dealt = false; m.a.play('attack', false, true, fitRate(m.who, 'attack', m.boss ? NUM.T.bossAtk : NUM.T.mobAtk)); }
    }
    if (m.boss && !m.roared && m.hp < m.max * 0.5 && m.state !== 'die') { { const B = BOSSES.find(b => b.k === m.kind) || BOSSES[0]; bossSay(B.n, B.h); sfx('vo_' + m.kind + '_h'); } m.roared = true; m.state = 'roar'; m.a.play('skill', false, true, fitRate(m.who, 'skill', NUM.T.bossRoar)); for (let i = 0; i < 6; i++) spawnMob(false).y = m.y - 20 - rnd() * 40; }
  }
  for (const q of G.mshots) { q.t += dt; q.y += 260 * dt; if (q.y >= q.ty && !q.done) { q.done = true; G.wall -= NUM.mobDmg * NUM.atkK * wallMul(); addFx('spark', q.x, q.ty, 50, 0.35); addFx('msplash', q.x, q.ty - 10, 70, 0.4); heroHit(); } }   // 주술사 해골불: 성벽에 맞으면 보통 몹 한 번 치기만큼
  G.mshots = G.mshots.filter(q => !q.done);
  if (G.boomQ && G.boomQ.length) for (const o of G.boomQ.splice(0)) if (o.state !== 'die') kill(o);   // 폭발에 쓰러진 몹
  if (G.wardAll > 0) G.wardAll -= dt;
  if (G.spawnQ && G.spawnQ.length) { for (const q of G.spawnQ.splice(0)) { const c = spawnMob(false, q.kind); c.small = 1; c.h *= 0.6; c.x = Math.max(70, Math.min(W - 70, q.x)); c.y = q.y; c.u = null; c.max = c.hp = q.hp; c.speed *= 1.25; c.baseRate *= 1.25 / 0.6; G.log.splits = (G.log.splits || 0) + 1; } }
  G.mobs = G.mobs.filter(m => !(m.state === 'die' && (m.dieL || m.a.done) && m.dieT > (m.dieL || m.a.dur) + 0.18));
  G.log.maxOnScreen = Math.max(G.log.maxOnScreen, G.mobs.length);

  // 영웅
  const h = G.hero; h.hitCd -= dt;
  const live = G.mobs.filter(m => m.hp > 0 && m.y > reachY());   // [12-19] 사정거리: 스테이지에선 몹이 길 가운데까지 와야 맞음(꼭대기에서 다 죽어 길이 텅 비던 것)
  const near = live.slice().sort((a, b) => b.y - a.y)[0];
  const hx0 = 208; if (near && Math.abs(near.x - h.tx) > 40) h.tx = Math.max(hx0, Math.min(W - hx0, near.x));   // 영웅은 성벽 가운데(양쪽 칸 4개는 용병 자리)
  mercStep(dt, st, live);
  const busy = h.a.m === 'skill' || h.a.m === 'attack' || h.a.m === 'hit';
  if (h.a.m === 'die') { /* 쓰러짐 */ }
  else if (busy && !h.a.done) { /* 동작 끝날 때까지 */ }
  else if (Math.abs(h.tx - h.x) > 6) {
    const dir = Math.sign(h.tx - h.x); h.face = dir;
    const hs = SHEET.hero.run; const cyc = hs.n / hs.fps; const spd = NUM.T.heroSpeed;
    h.x += dir * Math.min(Math.abs(h.tx - h.x), spd * dt); h.a.play('run', true, false, spd * cyc / (SHEET.hero.stride * 80));
  } else h.a.play('idle');
  // 스킬 대기
  for (const k of ['laser', 'ice', 'bolt', 'judg', 'meteor', 'whirl']) { if (st[k]) { G.cd[k] = (G.cd[k] == null ? 0.5 : G.cd[k]) - dt; if (G.cd[k] <= 0 && !G.skillQ.includes(k)) G.skillQ.push(k); } }
  if (st.aegis) { G.cd.aegis = (G.cd.aegis == null ? st.aegis.cd : G.cd.aegis) - dt; if (G.cd.aegis <= 0) { G.cd.aegis = st.aegis.cd * st.cdMul; castAegis(st.aegis, st.atk); } }
  const free = !(h.a.m === 'skill' && !h.a.done) && h.a.m !== 'die';
  if (free && G.skillQ.length && live.length) { const k = G.skillQ.shift(); heroCast(k); if (k === 'sum') { G.shake = 0.35; G.slow = Math.max(G.slow, 0.15); } else G.cd[k] = st[k].cd * st.cdMul; }
  else if (free && live.length && !(h.a.m === 'attack' && !h.a.done)) {
    h.atkT -= dt;
    if (h.atkT <= 0) { { const A0 = SHEET.hero.attack || SHEET.hero.idle, d0 = A0.n / A0.fps, w0 = 1 / st.aspd; h.atkT = Math.max(0.05, w0 + Math.min(d0, w0) - Math.min(NUM.T.heroAtk, w0)); } h.cast = 'basic'; h.fired = false; const A = SHEET.hero.attack || SHEET.hero.idle; const d = A.n / A.fps; h.a.play('attack', false, true, d / Math.min(NUM.T.heroAtk, 1 / st.aspd)); }
  }
  if ((h.a.m === 'skill' || h.a.m === 'attack') && !h.fired && h.a.p >= (h.a.m === 'skill' ? 0.72 : 0.40)) {
    h.fired = true;
    if (h.cast === 'laser') castLaser(st.laser, st.atk);
    else if (h.cast === 'ice') castIce(st.ice, st.atk);
    else if (h.cast === 'bolt') castBolt(st.bolt, st.atk);
    else if (h.cast === 'sum') { castLaser(st.laser || { beams: 0, dmg: 0 }, st.atk, true, 40, NUM.sumDmg); addFx('ult', h.x, h.y - 60, 420, 1.1); }   // 새벽 종 한 방: 금빛 충격파(드리미나 효과 영상)
    else if (h.cast === 'judg') castLaser(st.laser, st.atk, true, 24, 3 * NUM.judgPw);
    else if (h.cast === 'meteor') castMeteor(st.meteor, st.atk);
    else if (h.cast === 'whirl') castWhirl(st.whirl, st.atk);
    else if (h.cast === 'basic' && near) { sfx('swing'); const ang = Math.atan2(near.y - near.h * 0.5 - (h.y - 60), near.x - h.x); G.shots.push({ k: 'basic', x: h.x, y: h.y - 60, vx: Math.cos(ang) * 760, vy: Math.sin(ang) * 760, dmg: st.atk, t: 0 }); }
  }
  if (G.wall <= 0 && G.state === 'play') { G.wall = 0; G.state = 'lose'; sfx('lose'); if (!HEADLESS && G.mercs && G.mercs.length) { const vm = G.mercs[Math.floor(Math.random() * G.mercs.length)]; setTimeout(() => sfx('vo_' + vm.id + '_lose'), 900); } h.a.play('die', false, true); if (META.onEnd && !G.home) META.onEnd('lose'); }

  // 탄
  for (const w of G.whirls || []) { w.t += dt; w.y += w.vy * dt; { const [c, hw] = roadAt(w.y); if (w.u == null) w.u = (w.x - W / 2) / 190; w.x = c + w.u * hw; }   /* [12-21 18시] 길이 좁아지면 회오리도 모임(길 밖에서 헛돌던 것) */ if (w.y < TOP_Y && w.vy < 0) { if (--w.back > 0) w.vy = -w.vy; else w.dead = true; } if (w.y > WALL_Y && w.vy > 0) w.vy = -w.vy; const R = 46 * w.big;
    for (const o of G.mobs) { if (o.hp <= 0 || o.state === 'die') continue; if (Math.abs(o.x - w.x) < R && Math.abs((o.y - o.h * 0.4) - w.y) < R) { const last = w.hit.get(o) || -9; if (w.t - last > 0.5) { w.hit.set(o, w.t); hurt(o, w.dmg, 'whirl', 'white'); if (w.slow) o.slowT = Math.max(o.slowT || 0, 1.2); if (w.push && !o.boss) o.y = Math.max(TOP_Y, o.y - w.push); if (w.zap && rnd() < 0.25) castBolt({ hits: 1, chain: 2, dmg: 2 }, w.dmg / 1.1, null, { x: w.x, y: w.y }); } } } }
  G.whirls = (G.whirls || []).filter(w => !w.dead);
  for (const s of G.shots) {
    s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    for (const m of G.mobs) {
      if (m.hp <= 0 || (s.hit && s.hit.has(m))) continue;
      if (Math.abs(m.x - s.x) < m.h * 0.35 && s.y < m.y && s.y > m.y - m.h) {
        if (s.k === 'ice' && s.pierce && !s.up) { s.up = 1; upFx('upIce', m.x, m.y + 4, 0.75); } G.hEl = s.k === 'ice' ? 'ice' : null; hurt(m, s.dmg, s.src || (s.k === 'ice' ? 'ice' : 'basic'), s.k === 'ice' ? 'ice' : 'white'); G.hEl = null; if (s.slow) m.slowT = 1.5; if (s.k === 'basic') { let left = NUM.cleaveN; for (const o of G.mobs) { if (left <= 0) break; if (o === m || o.hp <= 0 || o.state === 'die' || Math.abs(o.x - m.x) > NUM.cleaveR || Math.abs(o.y - m.y) > NUM.cleaveR * 0.8) continue; left--; hurt(o, s.dmg * NUM.cleaveK, 'basic', 'white'); addFx('spark', o.x, o.y - o.h * 0.5, 34, 0.2); } }   // [12-21 20시 「타격감 없음」] 칼바람이 곁의 몹 둘까지 같이 벰
        addFx(s.k === 'ice' ? 'frost' : 'spark', s.x, s.y, s.k === 'ice' ? 60 : 40, 0.22); addFx(s.k === 'ice' ? 'hitI' : s.k === 'arrow' ? 'hitA' : 'hitS', s.x, s.y, s.k === 'ice' ? 54 : 44, 0.25); if (s.hit) { s.hit.add(m); if (--s.pierce > 0) break; } s.dead = true; break;
      }
    }
    if (s.y < -40 || s.x < -40 || s.x > W + 40 || s.t > 2) s.dead = true;
  }
  G.shots = G.shots.filter(s => !s.dead);

  // 레이저
  for (const b of G.beams) {
    b.t += dt; if (b.sweep) b.ang = b.a0 + b.sweep * Math.max(0, b.t) / b.life;   // 소환 줄은 천천히 쓸고 지나감
    if (b.t >= 0 && b.t < b.life * 0.7) {
      const cx = Math.cos(b.ang), cy = Math.sin(b.ang);
      for (const m of G.mobs) {
        if (m.hp <= 0 || b.hit.has(m)) continue;
        const px = m.x - b.x, py = (m.y - m.h * 0.5) - b.y; const along = px * cx + py * cy; const across = Math.abs(-px * cy + py * cx);
        if (along > 0 && across < b.w * 0.5 + m.h * 0.3) { b.hit.add(m); hurt(m, b.dmg, b.kind, 'pink'); if (G.cards.fuseP && G.state === 'play') G.wall = Math.min(G.wallMax, G.wall + G.wallMax * 0.0015); if (G.cards.fuseLI) m.slowT = Math.max(m.slowT || 0, 1.0); if (G.cards.fuseLB && rnd() < 0.15) castBolt({ hits: 1, chain: 1, dmg: 2 }, b.dmg / 2.4, null, { x: m.x, y: m.y - m.h }); }   // 합체 「빛의 방벽」
      }
    }
  }
  G.log.maxBeams = Math.max(G.log.maxBeams, G.beams.length);
  G.beams = G.beams.filter(b => b.t < b.life);

  // 효과(번개는 내려친 순간 피해)
  for (const f of G.fx) {
    f.t += dt;
    if (f.k === 'orb' && !f.done) { if (f.m.hp > 0) { f.tx = f.m.x; f.ty = f.m.y - f.m.h * 0.4; } if (f.t >= f.life) { f.done = true; f.t = f.life; addFx('boom', f.tx, f.ty, f.r * 1.05 * f.big, 0.4); if (f.met) upFx('upFire', f.tx, f.ty + f.m.h * 0.4, 0.6); G.shake = Math.max(G.shake || 0, 0.06); if (f.heal && G.state === 'play') G.wall = Math.min(G.wallMax, G.wall + G.wallMax * f.heal); if (f.sun) castLaser({ beams: 3, dmg: 1.2 }, f.sun); G.hEl = 'fire'; for (const o of G.mobs) if (o.hp > 0 && Math.hypot(o.x - f.tx, o.y - (f.ty + f.m.h * 0.4)) < f.r) hurt(o, f.dmg * (o.slowT > 0 ? f.steam : 1), f.met ? 'meteor' : 'merc', 'pink'); G.hEl = null; } }
    if (f.k === 'bolt' && !f.done && f.t >= 0.05) {
      // [12-19 R89] 영웅 번개(16)가 작은 몹을 한 방에 죽여 고정 ②(한 방 15% 이하)에 걸리던 것 → 보스 · 정예가 아니면 한 번에 몹 체력 45% 까지만, 남는 힘은 가장 가까운 다른 몹으로 튐(넘침 번개)
      f.done = true; if (f.m.hp > 0) { f.x = f.m.x; f.y = f.m.y - f.m.h * 0.3; let d = f.dmg; if (!f.src && !f.m.boss && !f.m.elite && f.m.max) { const cap = f.m.max * NUM.boltCap; if (d > cap && (f.over || 0) < 2) { const nb = G.mobs.filter(o => o.hp > 0 && o !== f.m && o.state !== 'die').sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (nb) G.fx.push({ k: 'bolt', x: nb.x, y: nb.y - nb.h * 0.3, s: 0.7, life: 0.26, t: -0.05, m: nb, dmg: d - cap, chain: 0, done: false, over: (f.over || 0) + 1, from: { x: f.x, y: f.y } }); } d = Math.min(d, cap); } G.hEl = 'bolt'; hurt(f.m, d, f.src || 'bolt', 'gold'); G.hEl = null; }
      addFx('boom', f.x, f.y, 56, 0.25); if (!f.src && !f.over) upFx('upBolt', f.x, f.y + f.m.h * 0.3, 0.38);
      if (f.chain) { const nb = G.mobs.filter(o => o.hp > 0 && o !== f.m).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y)).slice(0, f.chain); nb.forEach((o, i) => G.fx.push({ k: 'bolt', x: o.x, y: o.y - o.h * 0.3, s: 0.8, life: 0.28, t: -0.06 * (i + 1), m: o, dmg: f.dmg * 0.6, chain: 0, done: false, src: f.src, from: { x: f.x, y: f.y } })); }   // 연쇄 = 앞 몹에서 다음 몹으로 튐
    }
  }
  G.log.fxPeak = Math.max(G.log.fxPeak, G.fx.length + G.beams.length);
  G.fx = G.fx.filter(f => f.t < f.life);
  for (const n of G.nums) n.t += dtReal; G.nums = G.nums.filter(n => n.t < 0.9);
  if (G.barkCd > 0) G.barkCd -= dtReal; if (G.bark) { G.bark.t += dtReal; if (G.bark.t > 1.6 || (G.bark.m !== G.hero && !(G.mercs || []).includes(G.bark.m))) G.bark = null; }
  if (G.say && !G.bossIntro) { G.say.t += dtReal; if (G.say.t > 2.6) G.say = null; }
  if (G.bossIntro) { G.bossIntro.t += dtReal; if (G.bossIntro.t > 2) { const B = BOSSES.find(b => b.k === G.bossIntro.k); G.bossIntro = null; if (B && B.a) { bossSay(B.n, B.a); sfx('vo_' + B.k + '_a'); } } }   // [12-19 22시] 등장 대사(있던 글인데 쓰이지 않던 것) + 목소리
  if (G.banner) { G.banner.t += dtReal * ((G.bq && G.bq.length) ? 1.4 : 1); if (G.banner.t > 2.2) G.banner = G.banner.next ? { txt: G.banner.next, icon: G.banner.nextIc || 'ic_combo', t: 0 } : ((G.bq && G.bq.shift()) || null); }
  G.comboT -= dt; if (G.comboT <= 0) G.combo = 0;

  stepAnims(dt, false);
  G.log.wallMin = Math.min(G.log.wallMin, G.wall / G.wallMax);
  if (G.wave >= (G.mode === 'stage' ? NUM.stWaves : 10) && G.boss && G.boss.hp <= 0 && !G.mobs.some(m => m.hp > 0) && G.state === 'play') { if (G.bossT) G.log.bossT = G.bossT; G.state = 'win'; sfx('win'); G.log.clearT = G.t; G.log.clearReal = G.real; if (META.onEnd && !G.home) META.onEnd('win'); }
}

function heroHit() {
  const h = G.hero; if (h.hitCd > 0 || h.a.m === 'skill' || h.a.m === 'die') return;
  h.hitCd = 1.4; h.a.play('hit', false, true, fitRate('hero', 'hit', NUM.T.heroHit)); G.shake = Math.max(G.shake, 0.12);
}

function endHold() { return HEADLESS && !globalThis.__FEELREAL ? 0 : G.state === 'lose' ? 0.7 : G.bossDown ? 1.3 : 0.9; }
function stepAnims(dt, endOnly) {
  G.hero.a.step(dt);
  if (endOnly) return;
  for (const m of G.mobs) m.a.step(dt);
}

// 손님 손: 단추
function doUp() { const c = NUM.upCost(G.upLv); if (G.gold < c) return false; G.gold -= c; G.upLv++; addFx('boom', G.hero.x, G.hero.y - 50, 90, 0.35); return true; }

if (HEADLESS) { module.exports = { newGame, update, get G() { return G; }, choose, doUp, doSum, doMerc, botStep, mergeMerc, autoMerge, canMerge, NUM, CARDS, stats, META, MERCS, MOBK, hurt, BOSSES, SHEET, spawnMob, kill, REGION_NAME, regionsReady }; }

// ---------- 바깥 화면(방치형 키우기) — 저장 · 용병 뽑기 · 장비 · 강화 · 방치 보상 · 스테이지 ----------
// 숫자는 전부 시험용 · 대표님 허락 전. 조사(12-18): MIR4 소환 89.998/9.8/0.2% · 클래시 로얄 상자 · TFT 50회 천장 ·
//   라인 레인저스 1회 50 / 6+1회 300(10연 할인) · 운빨존많겜(신화 조합) · 용병쾅쾅단(용병 소환 · 조합) · 땡땡 마법사(장비 강화 · 성벽 강화)
const GRADES = [
  { name: '일반', col: '#e4e6f2', p: 0.60 }, { name: '희귀', col: '#8fd0ff', p: 0.30 },
  { name: '영웅', col: '#dba6ff', p: 0.085 }, { name: '전설', col: '#ffd860', p: 0.015 },
];
const GEAR_GRADE_P = [0.70, 0.24, 0.055, 0.005];   // 싸움 이기면 떨어지는 장비 등급 확률
const PITY = 50;                                    // 50번 안에 전설이 안 나오면 50번째는 전설
const COST = { merc1: 100, merc10: 900, gear1: 60, gear10: 540 };
// [12-19] 장비 4칸(무기 · 갑옷 · 반지 · 목걸이) × 속성 세트 3(불꽃 · 서리 · 번개) · 그림 = 드리미나 장비 그림 g_<속성>_<칸>(12장)
//   근거(옛 기록 · 기획서 조사 줄): 궁수의 전설 · 탕탕특공대 = 무기 · 갑옷 · 반지 · 목걸이 등 칸 + 같은 세트 2 · 4개 효과 / 메이플 · 로스트아크 세트 2 · 4피스
const SLOTS = {
  weapon: { name: '무기', what: '공격력', base: [8, 14, 24, 40] },
  armor: { name: '갑옷', what: '성벽 체력', base: [10, 18, 30, 50] },
  ring: { name: '반지', what: '치명타', base: [2, 3.5, 6, 10] },
  neck: { name: '목걸이', what: '보상 금화', base: [6, 10, 16, 26] },   // 새 칸(시험값 · 12-19 밸런스 허락): 스테이지 · 반복 사냥 보상 금화 +%
};
const GSL = ['weapon', 'armor', 'ring', 'neck'], GSL_K = { weapon: 'w', armor: 'a', ring: 'r', neck: 'n' };
const GEL = { fire: { n: '불꽃', merc: 'fire', col: '#ff9a6a', four: '공격 +15%' }, ice: { n: '서리', merc: 'frost', col: '#9fe6ff', four: '성벽 +20%' }, bolt: { n: '번개', merc: 'thunder', col: '#ffe680', four: '치명타 +6%' } };
const GNAME = { fire: { weapon: '불꽃 검', armor: '불사조 갑옷', ring: '화염 반지', neck: '불새 목걸이' }, ice: { weapon: '서리 검', armor: '빙결 갑옷', ring: '얼음 반지', neck: '눈꽃 목걸이' }, bolt: { weapon: '천둥 망치', armor: '뇌전 갑옷', ring: '번개 반지', neck: '번개 날개 목걸이' } };
const gearIcon = it => it && it.el ? 'g_' + it.el + '_' + GSL_K[it.slot] : 'eq_' + (it ? it.ic : 0);
function gearEls() { const E = SAVE.equip || {}, c = { fire: 0, ice: 0, bolt: 0 }; for (const k of GSL) if (E[k] && E[k].el) c[E[k].el]++; return c; }   // 낀 장비 속성 수(세트 2 · 4개)
const STAGE_NAMES = ['수정 폐허', '보랏빛 성문', '해골 묘지', '얼어붙은 탑', '골렘의 굴'];
const IDLE_CAP_H = 8;

let SAVE;
const STORE = (() => { try { return window.localStorage; } catch (e) { return null; } })();
const SKEY = (typeof location !== 'undefined' && /[?&]ptest=/.test(location.search)) ? 'def_meta_ptest' : 'def_meta_v1';   // [12-20 ② 사람 시험판] 시험 손님은 저장을 따로 · 열 때마다 처음부터(대표님 진짜 저장은 그대로)
if (SKEY === 'def_meta_ptest') try { STORE && STORE.removeItem(SKEY); } catch (e) {}
const RB_MIN = 9, RB_PER = 0.02, RB_K = 6;   // [12-19 R81 30일 로봇] 0.15 → 0.02: 첫 환생 한 번에 공격 ×11.8 · 7일 뒤 ×67 → 환생이 모든 성장을 덮어 보석 · 동료 · 장비가 거의 안 보임(고래 7일 61 vs 무과금 52). 0.02 = 첫 환생 ×2.4 · 이후 차곡차곡
//   // 환생: 9스테이지부터 · 넘은 스테이지마다 환생석 6개 · 1개 = 공격 · 성벽 +15%(시험용 · 허락 전)
function freshSave() {
  return { v: 1, gold: 500, gem: 1000, stage: 1, best: 0, atkLv: 0, wallLv: 0, pity: 0,
    mercs: { archer: { lv: 1, sh: 0 } }, team: ['archer'],
    equip: { weapon: null, armor: null, ring: null, neck: null }, bag: [], uid: 1, last: Date.now(), idleT: Date.now(), seen: {} };
}
function loadSave() {
  SAVE = null;
  try { const t = STORE && STORE.getItem(SKEY); if (t) SAVE = JSON.parse(t); } catch (e) { SAVE = null; }
  if (!SAVE || SAVE.v !== 1) SAVE = freshSave();
  { const F = freshSave(); for (const k of Object.keys(F)) if (SAVE[k] === undefined || (typeof F[k] === 'number' && !Number.isFinite(SAVE[k]))) SAVE[k] = F[k]; }   // [12-19] 빠진 칸 · 숫자 아닌 값은 처음 값으로(NaN 이 화면에 「NaN%」로 나오던 것 · 옛 저장 지킴)
  migrateGear(); migrateMerc();
  if (teamCap() > (SAVE.capSeen || 2)) { SAVE.capSeen = teamCap(); while (SAVE.team.length < teamCap()) { const id = bestMate(SAVE.team); if (!id) break; SAVE.team.push(id); } }   // [12-22 C3] 출전 칸이 새로 열리면 한 번만 짝이 맞는 용병으로 채워 줌
  applyMeta();
}
// [12-19] 옛 저장(장신구 1칸 · 속성 없음) → 반지 칸 · 속성 붙임(직원 기록 지키기 · staff 저장 키 그대로)
function migrateMerc() { for (const m of Object.values(SAVE.mercs || {})) if (!m.star) m.star = 1; }
function migrateGear() { const E = SAVE.equip = SAVE.equip || {}; if ('acc' in E) { if (!E.ring) E.ring = E.acc; delete E.acc; } if (!('neck' in E)) E.neck = null; if (!('ring' in E)) E.ring = null;
  const fix = it => { if (!it) return; if (it.slot === 'acc') it.slot = 'ring'; if (!it.el) { it.el = ['fire', 'ice', 'bolt'][(it.uid || 0) % 3]; it.name = GNAME[it.el][it.slot]; } };
  GSL.forEach(k => fix(E[k])); (SAVE.bag || []).forEach(fix); }
function saveNow() { SAVE.last = Date.now(); try { STORE && STORE.setItem(SKEY, JSON.stringify(SAVE)); } catch (e) {} }

// 장비 한 개의 효과(%) — 강화 1단계마다 +10%
function gearVal(it) { return it ? SLOTS[it.slot].base[it.g] * (1 + 0.1 * (it.lv - 1)) : 0; }
function gearUpCost(it) { return Math.round(80 * Math.pow(1.35, it.lv - 1) * (1 + it.g)); }
function heroUpCost(lv) { return Math.round(60 * Math.pow(1.15, lv)); }
// [12-19] 용병 별 승급: 같은 용병 조각 1 · 2 · 3 · 5 · 8개 → 1성에서 6성 · 별마다 힘 ×1.3(시험값) · 레벨업(조각 = 레벨 · 금화 100×레벨)은 그대로
//   근거(옛 기록 · 기획서): 서머너즈 워 · 세븐나이츠 = 중복 카드로 성급(별) · 조각 수 1 · 2 · 3 · 5 · 8 = 점점 많이
//   잰 값(성장 로봇 30판 × 4): 레벨을 금화만으로 바꾸고 별이 한도를 여는 판 → 평균 9.0 스테이지(옛 12.8 · 금화가 용병 레벨로 새서 영웅 강화가 멈춤) → 버림 · 레벨 규칙은 그대로 둠
const STAR_NEED = [1, 2, 3, 5, 8], STAR_MAX = 6;
function mercNeed(lv) { return lv; }                 // 레벨업에 드는 조각(같은 용병 중복) 수
function mercGold(lv) { return 100 * lv; }
const mStar = m => (m && m.star) || 1, lvCap = m => 999;
function starMerc(id) { const m = SAVE.mercs[id]; if (!m) return false; const s = mStar(m); if (s >= STAR_MAX || m.sh < STAR_NEED[s - 1]) return false; m.sh -= STAR_NEED[s - 1]; m.star = s + 1; applyMeta(); saveNow(); return true; }
function idleRate() { return Math.round(15 * Math.pow(1.3, SAVE.stage - 1) * (1 + 0.1 * (SAVE.tal ? SAVE.tal.lv[7] : 0) + (typeof relicSum === 'function' ? relicSum('idle') : 0)) * (typeof monthOn === 'function' && monthOn() ? 1.2 : 1)); }  // 꺼 둔 동안 1분에 쌓이는 금화
function idleGold(now) { if (SAVE.idleT > (now || 0) + 600000) SAVE.idleT = now;   // [R58] 시계를 뒤로 돌려 생긴 미래 기록은 지금으로(앞으로 돌려 받은 만큼은 이미 상한 안)
  const min = Math.min((IDLE_CAP_H + (typeof rbt === 'function' ? rbt('cap') : 0)) * 60, (now - SAVE.idleT) / 60000); return Math.floor(min * idleRate()); }

// ---------- 재능(강화 화면 · 12-18 아처로식 무작위 재능 뽑기) — 효과 숫자는 모두 시험값(대표님 허락 전) ----------
//   [이름, 아이콘 번호, 레벨당 효과 글, 최대, 풀리는 뽑기 수]
// [12-20 R67] 공격력 · 성벽 체력 두 칸 = 「영웅 훈련」: 금화로 바로 +1(끝 없음 · 값 60×1.15^레벨) · 뽑기에는 안 나옴. 30일 로봇이 쓰던 영웅 강화(upHero)가 화면에 없어
//   실제 손님은 공격 ×1.1^10 에서 막히던 것(로봇 실제 길만: 이김 36% · 스테이지 6~10 에서 멈춤)을 바로잡음. 근거(오늘 조사): 더 타워 작업장(코인으로 공격 · 체력 끝없이) · 아처로(재능 뽑기 + 장비 강화가 금화 주 사용처)
const TRAIN_I = [0, 1];
const TALENTS = [
  ['공격력', 0, '+10%', 999, 0], ['성벽 체력', 1, '+10%', 999, 0], ['치명타', 2, '+2%', 10, 0], ['공격 속도', 3, '+3%', 10, 3],
  ['금화 주머니', 4, '+5%', 10, 6], ['재사용 단축', 5, '-2%', 10, 9], ['용병 피해', 6, '+5%', 10, 12], ['방치 보상', 7, '+10%', 10, 15],
  ['카드 공부', 8, '+5%', 10, 18], ['종 충전', 9, '+5%', 10, 21], ['보스 사냥꾼', 10, '+6%', 10, 24], ['환생 축복', 11, '+20%', 10, 27]];
function talLv(i) { const T = SAVE.tal || (SAVE.tal = { lv: [SAVE.atkLv || 0, SAVE.wallLv || 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], n: (SAVE.atkLv || 0) + (SAVE.wallLv || 0), pity: 0 }); return T.lv[i]; }   // 옛 저장의 공격 · 성벽 레벨을 그대로 옮김
function talCost() { talLv(0); return Math.round(60 * Math.pow(1.12, SAVE.tal.n)); }
function talOpen(i) { talLv(0); return SAVE.tal.n >= TALENTS[i][4]; }
function talRoll(pick) {   // 무작위(또는 확정 칸 pick) 재능 +1 · 돌려줌: 오른 칸 번호 · 못 하면 -1
  const c = talCost(); if (SAVE.gold < c) return -1;
  const can = TALENTS.map((t, i) => i).filter(i => !TRAIN_I.includes(i) && talOpen(i) && SAVE.tal.lv[i] < TALENTS[i][3]); if (!can.length) return -1;
  const i = pick != null && can.includes(pick) ? pick : can[Math.floor(rnd() * can.length)];
  SAVE.gold -= c; SAVE.tal.lv[i]++; SAVE.tal.n++; SAVE.tal.pity = pick != null ? 0 : Math.min(10, (SAVE.tal.pity || 0) + 1); SAVE.atkLv = SAVE.tal.lv[0]; SAVE.wallLv = SAVE.tal.lv[1]; applyMeta(); saveNow(); return i;
}
// 장비 세트(12-18 24:1x · 시험값 · 허락 전): 세 칸(무기 · 갑옷 · 장신구)이 모두 같은 등급 이상이면 그 등급 세트 효과
//   근거(옛 기록 · 기획서 조사 줄): 탕탕특공대 · 궁수의 전설 — 같은 등급 맞추기 보너스 · 3장 합성과 함께 「다 맞추고 싶게」
const GEAR_SET = [null, { n: '희귀 세트', atk: 0.05, wall: 0 }, { n: '영웅 세트', atk: 0.10, wall: 0.05 }, { n: '전설 세트', atk: 0.20, wall: 0.10 }];
function gearSet() { const E = SAVE.equip || {}; const gs = GSL.map(k => E[k] ? E[k].g : -1); const g = Math.min(...gs); return g >= 1 && GEAR_SET[g] ? Object.assign({ g }, GEAR_SET[g]) : null; }
// [12-19 근거: 궁수의 전설 · 레전드 오브 머쉬룸 = 정해진 시간대 보상 2배(점심 · 저녁 접속 습관)] 황금 시간: 하루 두 번 한 시간씩 금화 2배
const GOLD_HOURS = [12, 20];
// [12-19 22시 R37 · R82 · R58] 서버 설정(LIVE) + 시계 지킴(CLK) — 앱을 다시 내지 않고 이벤트 · 황금 시간 · 시즌 시작 · 알림 글을 켜고 끔(파이어베이스 config/live 문서)
//   근거: 라이브 게임 공통 「원격 설정」(파이어베이스 Remote Config 류) · 시간 조작 막기 = 서버가 준 시각과 폰 시각 차이를 빼서 씀(하루 보상 · 방치 보상 · 주간 판)
const LIVE = { ev: null, gold: null, season0: null, notice: null, at: 0 };
const CLK = { off: 0, srv: false };
function NOW() { return Date.now() + CLK.off; }
function liveApply(c) { if (!c || typeof c !== 'object') return; LIVE.ev = c.ev || null; LIVE.gold = Array.isArray(c.gold) ? c.gold : null; LIVE.season0 = c.season0 != null ? +c.season0 : null; LIVE.notice = c.notice || null; LIVE.at = Date.now(); }
// [12-19 20:0x] 로봇 관문이 시계에 따라 달라지던 것(저녁 8시 = 황금 시간 → 금화 2배 → 스릴 관문 막힘) → 로봇(HEADLESS)은 시간 흉내(__MOCKTIME)를 켠 경제 로봇만 시계를 따르고, 나머지 관문은 황금 시간 · 주간 이벤트 없이 잼
const REALCLOCK = () => !HEADLESS || !!globalThis.__MOCKTIME;
function goldHour(t) { if (!REALCLOCK()) return false; const h = new Date(t).getHours(); return (LIVE.gold || GOLD_HOURS).includes(h); }
function goldHourLeft(t) { const d = new Date(t); if (goldHour(t)) return (60 - d.getMinutes()) * 60 - d.getSeconds(); const h = d.getHours(), nx = (LIVE.gold || GOLD_HOURS).find(x => x > h); const n = new Date(d); n.setHours(nx == null ? GOLD_HOURS[0] + 24 : nx, 0, 0, 0); return Math.round((n - d) / 1000); }
function applyMeta() {
  talLv(0); const L = SAVE.tal.lv;
  const E = SAVE.equip;
  const RB = rbMul(SAVE.rb || 0);   // 환생석 1개 = 공격 · 성벽 +8%(영구)
  META.atkMul = Math.pow(1.1, SAVE.atkLv) * (1 + gearVal(E.weapon) / 100) * RB;
  META.wallMul = Math.pow(1.1, SAVE.wallLv) * (1 + gearVal(E.armor) / 100) * RB;
  META.critAdd = gearVal(E.ring) / 100 + 0.02 * L[2];
  META.rewardMul = 1 + gearVal(E.neck) / 100;
  { const c = gearEls(); META.elMul = {}; for (const [k, v] of Object.entries(c)) { if (v >= 2) META.elMul[GEL[k].merc] = 1.2; if (v >= 4) { if (k === 'fire') META.atkMul *= 1.15; if (k === 'ice') META.wallMul *= 1.2; if (k === 'bolt') META.critAdd += 0.06; } } META.gearEls = c; }   // 속성 세트(시험값): 2개 = 그 속성 용병 +20% · 4개 = 불꽃 공격 +15% · 서리 성벽 +20% · 번개 치명 +6%
  { const S = gearSet(); if (S) { META.atkMul *= 1 + S.atk; META.wallMul *= 1 + S.wall; } META.gearSet = S; }
  META.critDmg = Math.min(1.5, 0.02 * Object.values(SAVE.mercs || {}).reduce((a, x) => a + Math.max(0, (x.lv || 1) - 1), 0));   // [12-19 근거: 러시 로얄 — 카드 레벨이 오를 때마다 계정 치명 피해가 쌓임(일반 카드 최대 +45%)] 용병 레벨 1 오를 때마다 치명 피해 +2%(최대 +150%)
  META.goldHour = goldHour(Date.now()) ? 2 : 1;
  META.aspdMul = 1 + 0.03 * L[3]; META.goldMul = 1 + 0.05 * L[4]; META.cdMulT = 1 - 0.02 * L[5]; META.mercMul = 1 + 0.05 * L[6];
  META.xpMul = 1 + 0.05 * L[8]; META.bellMul = 1 + 0.05 * L[9]; META.bossMul = (1 + 0.06 * L[10]) * (weekEv().boss || 1);
  try { if (typeof titleCount === 'function') META.atkMul *= 1 + titleCount() * TITLE_ATK; } catch (e) {}   // 처음 불릴 때는 칭호 표가 아직 없음(그때는 0)
  if (typeof gResBonus === 'function') { META.atkMul *= 1 + gResBonus('atk'); META.wallMul *= 1 + gResBonus('wall'); META.rewardMul = (META.rewardMul || 1) * (1 + gResBonus('gold')); }   // [R77] 길드 연구
  if (typeof dexBonus === 'function') { const DB = dexBonus(); META.atkMul *= 1 + DB.atk; META.wallMul *= 1 + DB.wall; META.rewardMul = (META.rewardMul || 1) * (1 + DB.gold); }   // [R23] 도감 등록 영구 능력   // [R78] 칭호 보유 효과(하나에 +0.5%)
  if (SAVE.relics) { META.atkMul *= 1 + relicSum('atk'); META.wallMul *= 1 + relicSum('wall'); META.critAdd += relicSum('crit'); META.rewardMul *= 1 + relicSum('gold'); META.bellMul *= 1 + relicSum('bell'); META.cdMulT *= 1 - relicSum('cd'); META.mercMul *= 1 + relicSum('merc'); META.bossMul *= 1 + relicSum('boss'); }   // 유물(R16)
  META.stage = SAVE.stage;
  META.mercs = SAVE.team.filter(id => SAVE.mercs[id]).map(id => ({ id, lv: SAVE.mercs[id].lv }));
  META.mstar = {}; for (const [id, m] of Object.entries(SAVE.mercs || {})) META.mstar[id] = mStar(m);
  META.onEnd = onBattleEnd;
}

// ---------- 뽑기 ----------
function rollGrade(P) { let r = rnd(), a = 0; for (let g = 0; g < P.length; g++) { a += P[g]; if (r < a) return g; } return 0; }
const MERC_POOL = g => Object.keys(MERCS).filter(k => MERCS[k].grade === g && (typeof SHEET === 'undefined' || (SHEET[k] && SHEET[k].attack)));   // 판(동작)이 들어온 용병만 뽑힘
const MERC_ALL = () => Object.keys(MERCS).sort((a, b) => MERCS[a].grade - MERCS[b].grade);
function pullMerc(n) {
  if (typeof sideCount === 'function' && SAVE.gem >= (n === 10 ? COST.merc10 : COST.merc1 * n)) sideCount('pulls', 1);
  const cost = n === 10 ? COST.merc10 : COST.merc1 * n; if (SAVE.gem < cost) return null;
  SAVE.gem -= cost; const out = [];
  const NB = n + (n === 10 && (weekEv().sum || 0) ? 1 : 0);   // [R35] 소환 주간: 10번에 1번 더
  for (let i = 0; i < NB; i++) {
    SAVE.pity++; let g = rollGrade(GRADES.map(x => x.p));
    if (SAVE.pity >= PITY) g = 3;
    if (g === 3) { SAVE.pity = 0; if (typeof offerAdd === 'function' && !SAVE.legOnce) { SAVE.legOnce = 1; offerAdd('leg'); } }
    if (n === 10 && i === n - 1 && !SAVE.first10 && !out.some(x => x.g >= 2)) g = Math.max(g, 2);   // [12-19 로드맵 R2 · 근거: AFK 저니 · 대부분 뽑기 게임 = 첫 10연 영웅 이상 확정] 처음 10연은 마지막 칸이 영웅 이상
    const P = MERC_POOL(g); const id = P[Math.floor(Math.random() * P.length)] || MERC_POOL(0)[0]; const had = !!SAVE.mercs[id];
    if (had) SAVE.mercs[id].sh++; else SAVE.mercs[id] = { lv: 1, sh: 0, isNew: 1 };
    out.push({ kind: 'merc', id, g, isNew: !had });
  }
  if (n === 10) SAVE.first10 = 1;
  if (SAVE.team.length < teamCap()) while (SAVE.team.length < teamCap()) { const id = bestMate(SAVE.team); if (!id) break; SAVE.team.push(id); }
  applyMeta(); saveNow(); return out;
}
function makeGear(g, slot, el) {
  const sl = slot || GSL[Math.floor(rnd() * GSL.length)]; const e = el || ['fire', 'ice', 'bolt'][Math.floor(rnd() * 3)];
  return { uid: SAVE.uid++, slot: sl, g, lv: 1, el: e, name: GNAME[e][sl] };
}
function pullGear(n) {
  if (typeof sideCount === 'function' && SAVE.gem >= (n === 10 ? COST.gear10 : COST.gear1 * n)) sideCount('pulls', 1);
  const cost = n === 10 ? COST.gear10 : COST.gear1 * n; if (SAVE.gem < cost) return null;
  SAVE.gem -= cost; const out = [];
  for (let i = 0; i < n; i++) { const it = makeGear(rollGrade(GRADES.map(x => x.p))); addGear(it); out.push({ kind: 'gear', it, g: it.g }); }
  applyMeta(); saveNow(); return out;
}
// 새 장비: 그 칸이 비었거나 더 좋으면 바로 낌(옛것은 가방으로)
function addGear(it) {
  if (it && it.slot && it.el != null) (SAVE.gearDex || (SAVE.gearDex = {}))[it.slot + '_' + it.el + '_' + it.g] = 1;   // [R23] 장비 도감(얻은 칸)
  const cur = SAVE.equip[it.slot];
  if (!cur || gearVal(it) > gearVal(cur)) { if (cur) SAVE.bag.push(cur); SAVE.equip[it.slot] = it; it.auto = true; }
  else if (SAVE.autoDis && it.g === 0) { const v = 40 + 20 * (SAVE.best || 1); SAVE.gold += v; SAVE.disGold = (SAVE.disGold || 0) + v; }   // [12-19 근거: 궁수의 전설 · 서바이버.io 자동 분해 — 가방이 차서 멈추지 않게] 일반 등급만 금화로
  else SAVE.bag.push(it);
  if (SAVE.bag.length > 30) SAVE.bag.sort((a, b) => gearVal(b) - gearVal(a)).length = 30;
}
function equipFromBag(uid) {
  const i = SAVE.bag.findIndex(x => x.uid === uid); if (i < 0) return; const it = SAVE.bag[i];
  const cur = SAVE.equip[it.slot]; SAVE.bag.splice(i, 1); if (cur) SAVE.bag.push(cur); SAVE.equip[it.slot] = it; applyMeta(); saveNow();
}
// 장비 합치기(12-18 [생각-301] · 아처로식): 같은 칸 · 같은 등급 3개 → 다음 등급 1개(전설은 안 합침) · 낀 것은 재료로 안 씀
function gearMerges() { const c = {}; for (const it of SAVE.bag) if (it.g < 3) { const k = it.slot + it.g; c[k] = (c[k] || 0) + 1; } return Object.values(c).reduce((a, n) => a + Math.floor(n / 3), 0); }
function mergeAllGear() {
  const made = []; let again = true;
  while (again) { again = false;
    for (const sl of GSL) for (let g = 0; g < 3; g++) {
      const L = SAVE.bag.filter(it => it.slot === sl && it.g === g).sort((a, b) => a.lv - b.lv);
      while (L.length >= 3) { const use = L.splice(0, 3); SAVE.bag = SAVE.bag.filter(it => !use.includes(it)); const ec = {}; use.forEach(u => ec[u.el] = (ec[u.el] || 0) + 1); const el = Object.keys(ec).sort((a, b) => ec[b] - ec[a])[0];   // 합친 장비 속성 = 재료에 많은 속성
        const nw = makeGear(g + 1, sl, el); nw.lv = Math.max(...use.map(x => x.lv)); addGear(nw); made.push(nw); again = true; }
    }
  }
  if (made.length) { applyMeta(); saveNow(); } return made;
}
function upGear(slot) { const it = SAVE.equip[slot]; if (!it) return false; const c = gearUpCost(it); if (SAVE.gold < c) return false; SAVE.gold -= c; it.lv++; applyMeta(); saveNow(); return true; }
function upHero(k) { talLv(0); const lv = SAVE[k] || 0; const c = heroUpCost(lv); if (SAVE.gold < c) return false; SAVE.gold -= c; SAVE[k] = lv + 1; SAVE.tal.lv[k === 'atkLv' ? 0 : 1] = SAVE[k]; applyMeta(); saveNow(); return true; }   // 영웅 훈련(재능 칸 0 · 1 과 같은 레벨)
function upMerc(id) { const m = SAVE.mercs[id]; if (!m) return false; const sh = mercNeed(m.lv), go = mercGold(m.lv); if (m.lv >= lvCap(m) || m.sh < sh || SAVE.gold < go) return false; m.sh -= sh; SAVE.gold -= go; m.lv++; applyMeta(); saveNow(); return true; }
// [12-19 로드맵 R71 · 근거: 러시 로얄 덱 5칸 · 운빨존많겜 = 들고 가는 동료 조합이 판을 바꿈] 출전 칸이 자라는 성장 줄: 2칸 → 스테이지 5에서 3칸 → 15에서 4칸(12-22 C3 · 전엔 10 · 25)
// [12-22 C3] 빈 출전 칸은 지금 동료와 조합이 켜지는 용병 가운데 등급 높은 쪽부터(조합 수만 보면 약한 용병이 들어와 이김 73 → 62%)
const comboN = ids => COMBOS.filter(C => comboOn(C, ids)).length;
function bestMate(team) { let best = null, bs = -1; for (const id of MERC_ALL().reverse()) if (SAVE.mercs[id] && !team.includes(id)) { const s = (comboN([...team, id]) > 0 ? 10 : 0) + MERCS[id].grade; if (s > bs) { bs = s; best = id; } } return best; }
function teamCap() { const b = SAVE.best || 0; return b >= 15 ? 4 : b >= 5 ? 3 : 2; }
function toggleTeam(id) {
  if (!SAVE.mercs[id]) return; const i = SAVE.team.indexOf(id);
  if (i >= 0) SAVE.team.splice(i, 1); else { if (SAVE.team.length >= teamCap()) SAVE.team.shift(); SAVE.team.push(id); }
  applyMeta(); saveNow();
}
// ---------- 환생(12-18 · 시험용 숫자 · 허락 전): 스테이지 · 금화 · 영웅 강화는 처음으로, 용병 · 장비 · 보석은 그대로 → 환생석으로 영구 배율
//   근거(오늘 조사): 방치형 「환생 = 처음으로 되돌리고 영구 배율」(Cookie Clicker · AdVenture Capitalist) · 첫 환생은 빨리(15~20분 · Doomscroll 2077 개발 글) → 9스테이지부터
function rbMul(rb) { return 1 + RB_PER * (1 + 0.2 * (SAVE.tal ? SAVE.tal.lv[11] : 0)) * rb; }   // 환생석 rb 개일 때 공격 · 성벽 배율(환생 창이 전후를 보여 줌)
// [12-19 로드맵 R21] 환생 특성: 환생할 때마다 「환생 별」 1개(+ 20스테이지마다 1개 더) → 5갈래 특성에 씀 — 환생이 「처음부터 다시」가 아니라 「더 빠른 새 출발」이 되게(근거: 탭 타이탄 2 · 애드벤처 캐피털리스트 환생 업그레이드, 옛 기록)
//   [이름, 키, 레벨마다 값(3단계), 그림]  · 단계 값 = 1 · 2 · 3 별
const RBTREE = [['빠른 출발', 'skip', [3, 6, 10], 'k_ff'], ['시작 금화', 'gold0', [3000, 15000, 80000], 'fx_p_coin'], ['방치 상한', 'cap', [2, 4, 8], 'k_chest'], ['환생석 더', 'rbx', [0.1, 0.2, 0.35], 'k_portal'], ['빠른 사냥', 'qh', [1, 2, 3], 'k_auto']];
function rbt(k) { const i = RBTREE.findIndex(r => r[1] === k), lv = ((SAVE.rbt || {})[k] || 0); return lv ? RBTREE[i][2][lv - 1] : 0; }
function rbtBuy(k) { SAVE.rbt = SAVE.rbt || {}; const lv = SAVE.rbt[k] || 0, cost = lv + 1; if (lv >= 3 || (SAVE.rbStar || 0) < cost) return false; SAVE.rbStar -= cost; SAVE.rbt[k] = lv + 1; applyMeta(); saveNow(); return true; }
function rbGain() { return Math.max(0, Math.round((SAVE.stage - (RB_MIN - 1)) * RB_K * (1 + rbt('rbx')))); }   // (지금 스테이지 - 8) × 6개 · 근거: 첫 환생은 8~10단계에서 큰 배율(스팀 방치형 이용자 셈 183%) · 로봇 40판: 환생 안 함 최고 12.3 → 환생 14.3
function rebirth() { const g = rbGain(); if (g <= 0) return 0; SAVE.rbStar = (SAVE.rbStar || 0) + 1 + Math.floor(SAVE.stage / 20); SAVE.rb = (SAVE.rb || 0) + g; SAVE.rbN = (SAVE.rbN || 0) + 1; SAVE.stage = 1 + rbt('skip'); SAVE.gold = 500 + rbt('gold0'); SAVE.atkLv = 0; SAVE.wallLv = 0; SAVE.tal = null; SAVE.idleT = Date.now(); applyMeta(); saveNow(); return g; }
// [12-19 로드맵 R25 · 근거: AFK 아레나 · AFK 저니 「빠른 사냥」 = 하루 몇 번 2시간치 방치 보상을 바로] 빠른 사냥: 하루 3번(1번째 무료 · 2 · 3번째 보석 50 · 100)
function mercProb(id) { const g = MERCS[id].grade, P = MERC_POOL(g); return P.includes(id) ? GRADES[g].p / P.length : 0; }
// [12-19 로드맵 R33 · R76] 확률 공개 표 한 곳 — 법(게임산업법 · 2024-03-22 시행): 직 · 간접으로 유료 구매할 수 있는 확률형 아이템은 확률을 백분율로 게임 · 누리집에 표시.
//   게임 안 확률 창과 누리집(prob.html · 빌드가 이 표로 만듦)이 모두 이 함수만 읽음 → 값이 어긋날 수 없음(관문 gate_prob 이 확인)
function probTable() {
  const T = [];
  T.push({ k: 'merc', nm: '용병 소환', pay: '보석 ' + COST.merc1 + ' · 10번 ' + COST.merc10, grades: GRADES.map(g => [g.name, g.p]), items: MERC_ALL().map(id => [MERCS[id].name + ' (' + GRADES[MERCS[id].grade].name + ')', mercProb(id)]).filter(x => x[1] > 0),
    notes: ['천장: ' + PITY + '번째까지 전설이 안 나오면 그 번은 전설 확정 · 전설이 나오면 0부터 다시', '처음 한 번 10번 소환은 마지막 한 칸이 영웅 이상 확정'] });
  const gi = []; GSL.forEach(sl => Object.keys(GEL).forEach(e => gi.push([SLOTS[sl].name + ' · ' + GNAME[e][sl], 1 / GSL.length / Object.keys(GEL).length])));
  T.push({ k: 'gear', nm: '장비 상자', pay: '보석 ' + COST.gear1 + ' · 10번 ' + COST.gear10, grades: GRADES.map(g => [g.name, g.p]), items: gi, notes: ['등급과 종류는 따로 뽑음(종류는 모두 같은 확률)'] });
  T.push({ k: 'drop', nm: '스테이지 첫 승리 장비', pay: '무료(싸움 보상)', grades: GRADES.map((g, i) => [g.name, GEAR_GRADE_P[i]]), items: gi, notes: ['종류는 모두 같은 확률'] });
  T.push({ k: 'luck', nm: '운빨 한 방', pay: '싸움 안 금화(용병값의 1.5배)', grades: [['꽝', NUM.luckP[0]], ['2성 용병', NUM.luckP[1]], ['3성 용병', NUM.luckP[2]]], items: [], notes: ['나오는 용병은 출전한 동료 중 같은 확률', '그냥 부르기(싸움 안 금화): 2~4성이 있으면 ' + Math.round(NUM.leadP * 100) + '%는 별이 가장 높은 용병과 같은 용병 · 나머지는 출전한 동료 중 같은 확률'] });
  { const open = TALENTS.map((t, i) => i).filter(i => !TRAIN_I.includes(i) && talOpen(i) && SAVE.tal.lv[i] < TALENTS[i][3]);
    T.push({ k: 'tal', nm: '재능 돌리기', pay: '금화', grades: [], items: open.map(i => [TALENTS[i][0], 1 / open.length]), notes: ['열린 재능 중 같은 확률(재능 수에 따라 바뀜)', '10번 돌리면 다음 한 번은 원하는 재능을 고름'] }); }
  T.push({ k: 'relic', nm: '보스 유물', pay: '무료(5스테이지마다 처음 깰 때)', grades: [['일반', RELIC_P[0]], ['희귀', RELIC_P[1]], ['전설', RELIC_P[2]]], items: RELICS.map((r, i) => [r[0] + ' (' + ['일반', '희귀', '전설'][r[2]] + ')', RELIC_P[r[2]] / RELICS.filter(x => x[2] === r[2]).length]), notes: ['등급 안에서는 같은 확률 · 최대 레벨(5)이 된 유물은 빼고 뽑음'] });
  return T;
}
const QUICK_COST = [0, 50, 100];
// [12-19 로드맵 R87] 월정액 혜택(시험판: 결제는 꺼 둠 · 혜택 계산만) — 30일 로봇에서 하루 보석 300 만으로는 무과금과 같은 스테이지(7일 43 대 43)
//   근거: 궁수의 전설 2 월정액 = 즉시 500 + 하루 400 보석 · 평생 카드 = 빠른 사냥 여러 번 · AFK 저니 월정액 = 방치 보상 증가 → 금화 줄(지수로 크는 성장)에 닿아야 체감됨
// [12-19 로드맵 R35] 주간 이벤트(월요일마다 바뀜 · 서버 없이 날짜로): 금화 주간 · 보석 주간 · 보스 주간 — 근거: 대부분 방치형의 주간 순환 이벤트(옛 기록) · 뽑기 확률을 바꾸는 이벤트는 확률 공개 표까지 고쳐야 해서 넣지 않음
const WEEK_EV = [{ n: '금화 주간', d: '스테이지 금화 +30%', gold: 1.3, ic: 'fx_p_coin' }, { n: '보석 주간', d: '스테이지 보석 2배', gem: 2, ic: 'ic_gem' }, { n: '보스 주간', d: '보스 피해 +20%', boss: 1.2, ic: 'ic_crown' }, { n: '보스 러시 주간', d: '보스 러시 보석 2배', rush: 2, ic: 'ic_battle' }, { n: '소환 주간', d: '10번 소환에 1번 더', sum: 1, ic: 'ic_merc' }];   // [12-20 R35] 5주 돌림 · 소환 주간은 확률을 바꾸지 않고 한 번 더(확률 표 그대로)
function weekEv(t) { if (!REALCLOCK()) return {};
  const tt = t || NOW(); if (LIVE.ev) { if (LIVE.ev.off) return {}; if (LIVE.ev.n && (!LIVE.ev.from || tt >= LIVE.ev.from) && (!LIVE.ev.to || tt < LIVE.ev.to)) return LIVE.ev; }   // 서버가 정한 이벤트가 먼저
  const wk = Math.floor((Math.floor((tt - new Date(tt).getTimezoneOffset() * 60000) / 86400000) + 3) / 7); /* 지역 월요일 0시에 바뀜 */ return WEEK_EV[wk % WEEK_EV.length]; }
// [12-19 로드맵 R16] 유물 30: 보스를 처음 깰 때(5스테이지마다) 하나 · 같은 유물은 레벨 업(최대 5) · 영구 능력 — 근거: 궁수의 전설 유물 · 버섯커 키우기 보물(옛 기록) · 값은 시험값(로봇 관문이 막으면 고침)
//   [이름, 그림, 등급(0 일반 · 1 희귀 · 2 전설), 능력, 레벨마다 값]
const RELICS = [
  ['낡은 검자루', 'k_swords', 0, 'atk', 0.02], ['금이 간 방패', 'k_shield', 0, 'wall', 0.03], ['행운 동전', 'fx_p_coin', 0, 'gold', 0.03], ['작은 종', 'k_bell', 0, 'bell', 0.03], ['모래시계', 'k_ff', 0, 'cd', 0.015],
  ['깃털 장식', 'fx_p_cloud', 0, 'merc', 0.03], ['별 조각', 'fx_p_star', 0, 'crit', 0.01], ['방치 주머니', 'k_chest', 0, 'idle', 0.05], ['부적 목걸이', 'k_neck', 0, 'boss', 0.03], ['불씨', 'fx_p_fire', 0, 'atk', 0.02],
  ['서리 조각', 'fx_i_ice', 0, 'wall', 0.03], ['번개 조각', 'fx_i_bolt', 0, 'cd', 0.015], ['바람 조각', 'fx_i_tornado', 0, 'merc', 0.03], ['작은 보석', 'fx_p_gem', 0, 'gold', 0.03], ['오래된 반지', 'k_ring', 0, 'crit', 0.01],
  ['용사의 투구', 'k_gear', 1, 'atk', 0.04], ['성벽의 돌', 'k_shield', 1, 'wall', 0.06], ['황금 저울', 'fx_p_coin', 1, 'gold', 0.06], ['새벽의 종', 'k_bell', 1, 'bell', 0.06], ['시간의 모래', 'k_ff', 1, 'cd', 0.03],
  ['동료의 깃발', 'fx_p_up', 1, 'merc', 0.06], ['별빛 눈', 'fx_i_star', 1, 'crit', 0.02], ['사냥꾼 표식', 'k_skull', 1, 'boss', 0.06], ['요정 가루', 'fx_i_spark', 1, 'idle', 0.1],
  ['불사조 깃털', 'fx_p_heart', 2, 'wall', 0.1], ['용의 심장', 'fx_p_fire', 2, 'atk', 0.07], ['폭풍의 눈', 'fx_i_tornado', 2, 'merc', 0.1], ['왕관 조각', 'ic_crown', 2, 'boss', 0.1], ['운명의 별', 'k_star', 2, 'crit', 0.03], ['새벽의 문', 'k_portal', 2, 'gold', 0.1]];
const RELIC_P = [0.70, 0.25, 0.05], REL_MAX = 5, REL_NM = { atk: '공격', wall: '성벽', gold: '금화', bell: '종 충전', cd: '재사용 단축', merc: '용병 피해', crit: '치명', idle: '방치 보상', boss: '보스 피해' };
function relicSum(k) { let v = 0; for (const [id, lv] of Object.entries(SAVE.relics || {})) { const R = RELICS[id]; if (R && R[3] === k) v += R[4] * lv; } return v; }
function relicDrop() { const g = rollGrade(RELIC_P), L = RELICS.map((r, i) => i).filter(i => RELICS[i][2] === g && ((SAVE.relics || {})[i] || 0) < REL_MAX), P = L.length ? L : RELICS.map((r, i) => i).filter(i => ((SAVE.relics || {})[i] || 0) < REL_MAX); if (!P.length) return -1;
  const id = P[Math.floor(Math.random() * P.length)]; SAVE.relics = SAVE.relics || {}; SAVE.relics[id] = (SAVE.relics[id] || 0) + 1; SAVE.newRelic = id; applyMeta(); return id; }
function monthOn() { return (SAVE.monthUntil || 0) > Date.now(); }
function quickLeft() { const d = Math.floor(Date.now() / 86400000); if (SAVE.qhDay !== d) { SAVE.qhDay = d; SAVE.qhN = 0; } return (monthOn() ? 5 : 3) + rbt('qh') - (SAVE.qhN || 0); }
function quickHunt() { if (quickLeft() <= 0) return -1; const c = monthOn() ? 0 : (QUICK_COST[SAVE.qhN || 0] != null ? QUICK_COST[SAVE.qhN || 0] : 150); if (SAVE.gem < c) return -2; SAVE.gem -= c; SAVE.qhN = (SAVE.qhN || 0) + 1; const g = Math.floor(120 * idleRate()); SAVE.gold += g; saveNow(); return g; }
function collectIdle() { const g = idleGold(NOW()); if (g <= 0) return 0; SAVE.gold += g; SAVE.idleT = NOW(); saveNow(); return g; }

// ---------- [12-19] 운명의 상자 3개: 지역 보스 스테이지(5 · 10 · 15 …)를 처음 깨면 엎어 둔 상자 3개 중 하나를 고름 · 고른 뒤 나머지도 열어 보여 줌(아쉬움 → 다음 보스)
//   근거(오늘 조사 · 옛 기록): 궁수의 전설 「행운의 룰렛 · 천사 상자」 · 탕탕특공대 보스 상자 · 기획서 「운명의 상자 3개」 · 시험값(허락 12-19 「밸런스도 해라」)
function fateOpts(st) { const own = Object.keys(SAVE.mercs || {}); const A = [{ k: 'gem', n: 100, t: '보석 100' }, { k: 'gold', n: Math.round(600 * Math.pow(1.3, st - 1)), t: '금화 큰 주머니' }, { k: 'gear', g: 2, t: '영웅 장비' }, { k: 'shard', id: own[Math.floor(rnd() * own.length)] || 'archer', n: 3, t: '용병 조각 3' }, { k: 'gem', n: 50, t: '보석 50' }];
  for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A.slice(0, 3); }
function fateOpen(i) { const F = G && G.reward && G.reward.fate; if (!F || F.done) return false; const o = F.opts[i]; F.pick = i; F.done = true; F.t = G.endT;
  if (o.k === 'gem') SAVE.gem += o.n; else if (o.k === 'gold') SAVE.gold += o.n; else if (o.k === 'gear') { o.it = makeGear(o.g); addGear(o.it); } else if (o.k === 'shard') { const m = SAVE.mercs[o.id]; if (m) m.sh += o.n; else SAVE.mercs[o.id] = { lv: 1, sh: o.n - 1, isNew: 1 }; }
  applyMeta(); saveNow(); return true; }
// [12-19 생각] 자동 강화(멈춤 창에서 켬 · 처음엔 꺼짐): 스테이지가 끝날 때마다 모은 금화를 가장 싼 강화(재능 뽑기 · 낀 장비 강화)에 씀 — 이어 하기 · 반복 사냥 동안 로비에 안 가도 조금씩 강해짐
function autoSpend() { if (!SAVE.autoUp) return 0; let n = 0;
  for (let k = 0; k < 40; k++) { const c = [];
    if (TALENTS.some((t, i) => !TRAIN_I.includes(i) && talOpen(i) && SAVE.tal.lv[i] < t[3])) c.push(['t', null, talCost()]);
    c.push(['h', 'atkLv', heroUpCost(SAVE.atkLv || 0)], ['h', 'wallLv', heroUpCost(SAVE.wallLv || 0)]);
    for (const sl of GSL) if (SAVE.equip[sl]) c.push(['g', sl, gearUpCost(SAVE.equip[sl])]);
    c.sort((a, b) => a[2] - b[2]); const o = c[0]; if (!o || SAVE.gold < o[2]) break;
    if (o[0] === 't') { if (talRoll() < 0) break; } else if (o[0] === 'h') { if (!upHero(o[1])) break; } else if (!upGear(o[1])) break; n++; }
  return n; }
// ---------- 싸움이 끝나면 보상 ----------
function onBattleEnd(res) {
  { if (res === 'lose') SAVE.loseRun = (SAVE.loseRun || 0) + 1; else if (res === 'win') SAVE.loseRun = 0; const st0 = (G && G.mode === 'stage' && G.st) || 0;   // R30 한정 상품 조건
    if (typeof offerAdd === 'function') { if (SAVE.loseRun >= 3) offerAdd('lose3'); if (res === 'win' && st0 && st0 % 10 === 0 && st0 > (SAVE.best || 0)) offerAdd('st10'); } }
  if (res === 'lose' && typeof metNote === 'function') { const M = metNote(), st = (G && G.mode === 'stage' && G.st) || SAVE.stage; if (M) M.lose[st] = (M.lose[st] || 0) + 1; }   // R59 막히는 스테이지
  const st = (G && G.mode === 'stage' && G.st) || SAVE.stage; const R = { res, gold: 0, gem: 0, item: null, first: false, stage: st };
  if (G.mode === 'daily') {   // 오늘의 한 판: 이기면 하루 한 번 보석 30 · 금화는 스테이지 보상의 1.5배 · 지면 처치만큼 금화
    const day = Math.floor(Date.now() / 86400000), win = res === 'win'; R.gold = Math.round((win ? 1.5 : 0.4) * 120 * Math.pow(1.3, Math.min(SAVE.stage, 10) - 1));
    if (win && SAVE.dailyDay !== day) { SAVE.dailyDay = day; R.gem = 30; R.first = true; SAVE.dailyWins = (SAVE.dailyWins || 0) + 1; }
    if (typeof sideCount === 'function') { sideCount('battles', 1); sideCount('kills', G.kills || 0); }
    SAVE.gold += R.gold; SAVE.gem += R.gem; G.reward = R; META.mode = 'stage'; applyMeta(); saveNow(); return;
  }
  if (G.mode === 'rush') {   // 보스 러시: 잡은 보스마다 금화 · 새 기록이면 넘은 마리 × 보석 15
    const k = G.bk || 0; R.gold = Math.round(150 * Math.pow(k, 1.3) * Math.pow(1.3, Math.min(SAVE.stage, 10) - 1)); if (k > (SAVE.rushBest || 0)) { R.first = true; R.gem = 15 * (k - (SAVE.rushBest || 0)); SAVE.rushBest = k; }
    R.gem = Math.round(R.gem * (weekEv().rush || 1));   // [R35] 보스 러시 주간
    if (typeof sideCount === 'function') { sideCount('battles', 1); sideCount('kills', G.kills || 0); }
    SAVE.gold += R.gold; SAVE.gem += R.gem; G.reward = R; META.mode = 'stage'; applyMeta(); saveNow(); return;
  }
  if (G.mode === 'raid') {   // [R19] 주간 레이드: 넣은 피해를 이번 주 합에 더함 · 단계만큼 금화 · 보석 = 단계 × 5(최대 30) · 한 판 최고면 「새 기록」 · 주간 순위 wraid = 이번 주 합
    const d = G.log.raidDmg || 0, ph = G.log.raidPh || 1, RS = raidSave(); RS.sum += d; RS.n++; if (d > RS.best) { RS.best = d; R.first = true; } RS.topPh = Math.max(RS.topPh || 0, ph);
    R.gold = Math.round(120 * ph * Math.pow(1.3, Math.min(SAVE.stage, 10) - 1)); R.gem = Math.min(30, 5 * ph); if (typeof wkSubmit === 'function') setTimeout(() => wkSubmit('wraid', RS.sum), 60);
    if (typeof sideCount === 'function') { sideCount('battles', 1); sideCount('kills', G.kills || 0); }
    SAVE.gold += R.gold; SAVE.gem += R.gem; G.reward = R; META.mode = 'stage'; applyMeta(); saveNow(); return;
  }
  if (G.mode === 'night') {   // 밤의 추격: 버틴 초만큼 금화 · 끝까지 버티면 보석 · 최고 기록
    const sec = Math.floor(Math.min(G.t, NUM.nightLen)); if (typeof wkSubmit === 'function') setTimeout(() => wkSubmit('wnight', sec), 60); R.gold = Math.round(8 * sec * Math.pow(1.3, Math.min(SAVE.stage, 10) - 1)); if (res === 'win') R.gem = 40; if (sec > (SAVE.nightBest || 0)) { R.first = true; SAVE.nightBest = sec; if (typeof rankSubmit === 'function') setTimeout(() => rankSubmit('night', sec), 50); }
    if (typeof sideCount === 'function') { sideCount('battles', 1); sideCount('kills', G.kills || 0); }
    SAVE.gold += R.gold; SAVE.gem += R.gem; G.reward = R; META.mode = 'stage'; applyMeta(); saveNow(); return;
  }
  if (G.mode === 'tower') {   // 무한 탑: 오른 층만큼 금화 · 최고 기록 넘으면 보석 · 순위 「tower」
    const f = G.floor; R.gold = Math.round(60 * Math.pow(f, 1.4)); if (f > (SAVE.towerBest || 0)) { R.first = true; R.gem = 10 * (f - (SAVE.towerBest || 0)); SAVE.towerBest = f; }
    if (typeof rankSubmit === 'function') setTimeout(() => { rankSubmit('tower', f); wkSubmit('wtower', f); }, 50);
    if (typeof sideCount === 'function') { sideCount('battles', 1); sideCount('kills', G.kills || 0); }
    SAVE.gold += R.gold; SAVE.gem += R.gem; G.reward = R; META.mode = 'stage'; applyMeta(); saveNow(); return;
  }
  // [12-19 이어 하기 · 반복 사냥] 도전(지금 스테이지)에서 이기면 다음 스테이지 · 지면 바로 아래 스테이지를 반복 사냥(금화를 모음) → 3판 이기면 저절로 다시 도전
  //   근거(오늘 조사): Idle Kingdom Defense 「자동 진행 + 반복 전투」 · Blade Idle 「반복 모드(쉬운 스테이지를 계속 돌며 모음)」 · 이용자 글 「보스에 지면 몇 파동 뒤로 가서 다시」
  const farm = st < SAVE.stage;
  if (res === 'win' && !farm) {
    R.gold = Math.round(200 * Math.pow(1.3, st - 1) * (((typeof regionRule === 'function' && regionRule()) || {}).gold || 1)); R.gem = 10; if (st > SAVE.best) { R.first = true; R.gem += 20;   // [12-19 R81 30일 로봇] 스테이지 첫 깸 보석 100 → 30: 무과금 보석의 대부분이 첫 깸이라 월정액(하루 100)이 1%도 차이를 못 냄 · 근거 궁수의 전설 2 월정액 500 + 하루 400 · 실버 앤 블러드 330 + 하루 180
      SAVE.best = st; if (st % 5 === 0) R.relic = relicDrop(); if (st % 5 === 0) R.fate = { opts: fateOpts(st), pick: -1, done: false }; }
    R.gold = Math.round(R.gold * (META.rewardMul || 1)); R.item = makeGear(rollGrade(GEAR_GRADE_P)); addGear(R.item); SAVE.stage++; SAVE.farm = 0; SAVE.farmN = 0; SAVE.pouch = null;
  } else if (res === 'win') {   // 반복 사냥 승리: 금화 80% · 보석 5 · 장비 25%(시험값 · 허락 전)
    R.gold = Math.round(160 * Math.pow(1.3, st - 1) * (META.rewardMul || 1)); R.gem = 5; R.farm = true; SAVE.farmN = (SAVE.farmN || 0) + 1; { const P = SAVE.pouch = SAVE.pouch || { g: 0, gem: 0, n: 0 }; P.g += R.gold; P.gem += R.gem; P.n++; } if (rnd() < 0.25) { R.item = makeGear(rollGrade(GEAR_GRADE_P)); addGear(R.item); }   // [생각-303] 사냥 주머니: 반복 사냥으로 모은 양(보상은 그대로 바로 들어감 · 보여 주기만)
  } else { R.gold = Math.round(80 * Math.pow(1.3, st - 1) * Math.max(0.2, G.wave / 10)); if (st > 1) { SAVE.farm = 1; SAVE.farmN = 0; R.toFarm = true; if (!SAVE.pouch || !SAVE.farm) SAVE.pouch = { g: 0, gem: 0, n: 0 }; } }
  if (typeof onBattleRank === 'function') setTimeout(onBattleRank, 50);   // 순위 서버(이긴 뒤 최고 스테이지 · 전투력)
  if (typeof sideCount === 'function') { sideCount('battles', 1); sideCount('kills', G.kills || 0); }   // 임무 · 패스(로비 양옆 화면)
  if (G && G.mode === 'stage' && res === 'win') { const E = weekEv(); R.gold = Math.round(R.gold * (E.gold || 1)); R.gem = Math.round(R.gem * (E.gem || 1)); }   // 주간 이벤트(R35)
  if (monthOn()) R.gold = Math.round(R.gold * 1.15);   // 월정액: 싸움 금화 +15%(R87 · 로봇 셋에서 월정액 앞섬이 +1~3 스테이지로 기준 경계라 체감 늘림)
  SAVE.gold += R.gold; SAVE.gem += R.gem; G.reward = R; R.auto = autoSpend(); applyMeta(); saveNow();
}
if (HEADLESS) { Object.defineProperty(module.exports, 'SAVE', { get: () => SAVE }); Object.assign(module.exports, { rbt, rbtBuy, RBTREE, RELICS, relicDrop, relicSum, probTable, mercProb, monthOn, mercGold, mercNeed, lvCap, starMerc, STAR_NEED, talRoll, talCost, TALENTS, rebirth, rbGain, loadSave, pullMerc, pullGear, upHero, upGear, upMerc, toggleTeam, collectIdle, idleGold, applyMeta, GRADES, SLOTS, gearVal, heroUpCost, gearUpCost, freshSave, setSave(s) { SAVE = s; applyMeta(); } }); }

// [R19] 주간 레이드 기록: 주(월요일)가 바뀌면 새로 · 하루 3번(오늘 친 횟수는 날짜와 함께)
const RAID_TRY = 3;
function raidSave() { const wk = RAID_WK(); if (!SAVE.raid || SAVE.raid.wk !== wk) SAVE.raid = { wk, sum: 0, best: 0, n: 0, day: -1, dn: 0, topPh: 0 }; return SAVE.raid; }
function raidLeft() { const R = raidSave(), d = Math.floor(NOW() / 86400000); return R.day === d ? Math.max(0, RAID_TRY - R.dn) : RAID_TRY; }
function raidUse() { const R = raidSave(), d = Math.floor(NOW() / 86400000); if (R.day !== d) { R.day = d; R.dn = 0; } R.dn++; }

// [12-20 R35] 이벤트 달력: 이번 주부터 4주(월요일 0시에 바뀜) · 서버가 정한 이벤트(LIVE.ev)가 있으면 그 주는 그것
function evCalendar() { const t = NOW(), day = 86400000, L = []; const d0 = new Date(t); const dow = (d0.getDay() + 6) % 7; const mon = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - dow).getTime();
  for (let w = 0; w < 4; w++) { const at = mon + w * 7 * day + day / 2; const E = weekEv(at); const dd = new Date(mon + w * 7 * day); L.push({ E, w, label: w === 0 ? '이번 주' : w === 1 ? '다음 주' : (dd.getMonth() + 1) + '월 ' + dd.getDate() + '일부터' }); } return L; }
