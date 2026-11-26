const fs=require('fs'); const js=fs.readFileSync(process.argv[2],'utf8'); const noop=()=>{};
const grad={addColorStop:noop};
const ctx=new Proxy({},{get:(t,k)=>{ if(k in t) return t[k]; if(['createLinearGradient','createRadialGradient','createPattern'].includes(k)) return ()=>grad; if(k==='measureText') return s=>({width:String(s).length*8,actualBoundingBoxAscent:8,actualBoundingBoxDescent:2}); if(k==='getImageData') return ()=>({data:new Uint8ClampedArray(4)}); if(k==='getTransform') return ()=>({a:1,d:1,e:0,f:0}); return noop;}, set:(t,k,v)=>{t[k]=v;return true;}});
const L={}; const mk=id=>({getContext:()=>ctx,addEventListener:(n,f)=>{(L[id+':'+n]=L[id+':'+n]||[]).push(f)},focus:noop,blur:noop,setPointerCapture:noop,style:{},textContent:'',width:0,height:0});
const els={}; global.document={getElementById:id=>els[id]||(els[id]=mk(id)),createElement:()=>mk('x'),addEventListener:noop,hidden:false};
global.CanvasRenderingContext2D=function(){}; global.location={search:'',href:'http://x/',hostname:'x',pathname:'/',hash:'',reload:()=>{}}; global.history={replaceState:()=>{}}; global.window=global; global.innerWidth=450; global.innerHeight=800; global.devicePixelRatio=1; global.navigator={};
global.addEventListener=(n,f)=>{(L['win:'+n]=L['win:'+n]||[]).push(f)}; let store={}; global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};
let now=0; global.performance={now:()=>now}; let raf=null; global.requestAnimationFrame=f=>{raf=f}; global.setInterval=noop; const TQ=[]; global.setTimeout=(f,ms)=>{ if(typeof f==='function') TQ.push(f); return 0; };
global.Image=function(){return {addEventListener:noop,removeEventListener:noop,complete:false,naturalWidth:0,width:540,height:720};};
if(process.env.XA) global.__XA=+process.env.XA; if(process.env.R2) global.__R2=+process.env.R2; if(process.env.CM2) global.__CM2=+process.env.CM2;
eval(js);
for(const f of TQ){ try{ if(/ptPull|rlPull/.test(f.toString())) f(); }catch(e){} }
const G=__dh;
const step=()=>{now+=16.67; const f=raf;raf=null;f(now);};
const pd=(x,y)=>L['c:pointerdown'][0]({preventDefault:noop,pointerId:1,clientX:x,clientY:y});
const pm=(x,y)=>L['c:pointermove'][0]({pointerId:1,clientX:x,clientY:y});
const pu=()=>L['c:pointerup'][0]({pointerId:1});
const mode=process.argv[2]||'god', runs=+(process.argv[3]||1);
let joyOn=false;
function botDir(){
  const P=G.P; let vx=0, vy=0;
  for(const e of G.enemies){ const dx=P.x-e.x, dy=P.y-e.y, d=Math.hypot(dx,dy)||1; if(d<160){ vx+=dx/d*(160-d)/160*2; vy+=dy/d*(160-d)/160*2; } }
  if(G.boss){ const b=G.boss, dx=P.x-b.x, dy=P.y-b.y, d=Math.hypot(dx,dy)||1; if(d<220){ vx+=dx/d*2.5; vy+=dy/d*2.5; } }
  for(const b of G.ebul){ const dx=P.x-b.x, dy=P.y-b.y, d=Math.hypot(dx,dy)||1; if(d<70){ vx+=dx/d*(70-d)/70*3; vy+=dy/d*(70-d)/70*3; } }
  for(const h of G.hazards){ if(h.k==='circle'){ const dx=P.x-h.x, dy=P.y-h.y, d=Math.hypot(dx,dy)||1; if(d<h.r+25){ vx+=dx/d*4; vy+=dy/d*4; } } }
  // walls
  if(P.x<70) vx+=1; if(P.x>380) vx-=1; if(P.y<170) vy+=1; if(P.y>720) vy-=1;
  if(G.chest){ vx+=(G.chest.x-P.x)/50; vy+=(G.chest.y-P.y)/50; }
  if(G.door){ vx=(225-P.x)/30; vy=-1; }
  if(Math.hypot(vx,vy)<.2){ vx=Math.sin(now/900); vy=Math.cos(now/1300)*.5; }
  const m=Math.hypot(vx,vy)||1; return [vx/m, vy/m];
}
const PROF=process.argv[3], PLAY=+process.argv[4]||40, MAXD=+process.argv[5]||60, SECS=+process.argv[6]||560;
const M=G.meta; G.claimAtt();

let SPENT=0, DSPENT=0; const BUYLOG=[];
function pay(id){ const p0=M.paid||0; try{ G.payBuy(id); }catch(e){ console.log('payBuy실패',id,String(e).slice(0,80)); return 0; } const d=(M.paid||0)-p0; SPENT+=d; DSPENT+=d; return d; }
function payN(id,n){ for(let i=0;i<n;i++) pay(id); }
function daily1(){ pay('dday'); pay('dham'); }
function startPay(){
  if(PROF==='f2p') return;
  pay('first'); pay('starter');
  if(PROF==='s4400') return;
  pay('month'); pay('grow'); pay('d5'); pay('wall'); pay('pass'); daily1();
  if(PROF==='m100k') return;
  pay('month2');
  if(PROF==='b1m'){ payN('d7',8); }
  if(PROF==='w10m'){ payN('d7',89); }
  if(PROF==='d1m'){ payN('d7',9); }
}
function abyssPay(){ if(['b1m','w10m','d1m'].includes(PROF) && M.abyss && !(M.bought&&M.bought.abyss)) pay('abyss'); }
const BUD=/^D\d+$/.test(PROF)?+PROF.slice(1):0;
const PR={}; try{ for(const p of (G.PACKX?G.PACKX():[])) PR[p.id]=p.p; }catch(e){}
function budPay(){ let left=BUD; const has=id=>M.bought&&M.bought[id];
  const tryp=id=>{ const d=pay(id); left-=d; return d; };
  for(const id of ['first','starter','wall','pass']) if(!has(id) && left>0) tryp(id);
  if(left>0 && (!M.monthUntil || M.monthUntil<Date.now()+864e5)) tryp('month');
  if(M.best>=50 && !has('f50') && left>=11000) tryp('f50');
  if(M.best>=100 && !has('f100') && left>=33000) tryp('f100');
  if(M.abyss && !has('abyss') && left>=110000) tryp('abyss');
  if(left>=3300) tryp('btd'); if(left>=11000) tryp('btw');   if(left>=1100) tryp('dday'); 
  const D=[['d7',110000],['d6',55000],['d5',33000],['d4',11000],['d3',5900],['d2',3300],['d1',1100]];
  for(const [id,p] of D){ let k=0; while(left>=p && k<2000){ const d=tryp(id); if(!d) break; k++; } } }
function dayPay(day){ DSPENT=0; if(BUD){ budPay(); return; }
  if(day===1){ startPay(); return; }
  abyssPay();
  if(PROF!=='d1m') return;
  payN('d7',9); daily1(); if(day%7===1){ pay('wkup'); pay('wkdia'); }
  if(M.best>=50 && !(M.bought&&M.bought.f50)) pay('f50');
  if(M.best>=100 && !(M.bought&&M.bought.f100)) pay('f100');
  for(const id of ['avp1','avp2','avp3','avp4']) if(!(M.bought&&M.bought[id])) pay(id);
  if(!(M.bought&&M.bought.month) || day%30===1) pay('month');
}
let ROT=0, PSTOP={};
function pulls(){ // 펫·유물 뽑기 번갈아 (다이아 충분할 때)
  const f=ROT++%3; if(f===2) return false;
  const k=f===0?'rl':'pt'; if(PSTOP[k]||M.dia<1500) return false; const d0=M.dia;
  try{ if(k==='rl') G.rlPullX(10); else G.ptPullX(10); }catch(e){ PSTOP[k]=1; if(!PSTOP.err){PSTOP.err=1;console.log('뽑기오류',k,String(e).slice(0,100));} return false; }
  if(M.dia===d0){ PSTOP[k]=1; return false; } PULLN[k]++; return true; }
const PULLN={rl:0,pt:0};
function spend(){ G.autoEquip(); let n=0, stop={};
  const tryBuy=i=>{ if(stop[i]) return false; const d0=M.dia; G.buyD(i); if(M.dia===d0){ stop[i]=1; return false; } return true; };
  while(n<20000){ n++; let did=false; const mx=M.abyss?50:30, low=Math.min(M.eq.w,M.eq.a,M.eq.r);
  if(PROF!=='f2p' && pulls()){ did=true; continue; }
  const e=G.eqRecommend(); if(e){ const l=M.eq[e]; G.enhance(e, (M.hammer>0 && l>=9)?1:0); did=true; }
  else if(M.dia>=90 && low<mx && M.stone<60){ did=tryBuy(0); }
  if(!did && M.dia>=250){ did=tryBuy(2) || tryBuy(4); }
  if(!did && M.dia>=800){ did=tryBuy(3); if(did) G.autoEquip(); }
  if(!did && G.enh2 && G.enh2()){ did=true; }
  if(!did){ const a=G.recommend(); if(a){ G.buyUp(a); did=true; } }
  if(!did) break; } }
const BL={}, GL={}, DAY=[]; let cb=null, cbF=0, cbT=0, cbHp=0, cbDay=0, DAYN=0;
function bossEnd(fr){ if(!cb) return; const r=BL[cbF]=BL[cbF]||{n:0,win:0,hp:0,t:0,left:0,d0:DAYN,php:0}; r.n++; r.win+=cb.dead||cb.hp<=0?1:0; r.hp+=cbHp; r.t+=(fr-cbT)/60; r.left+=Math.max(0,cb.hp)/cb.maxHp; r.php+=G.P.maxHp; const pw=G.power(); if(cb.dead||cb.hp<=0){ r.pwW=(r.pwW||0)+pw; r.pwMin=Math.min(r.pwMin||1e18,pw); } else { r.pwL=(r.pwL||0)+pw; } cb=null; }
function bossLog(fr){ const b=G.boss; if(cb && (b!==cb || cb.dead || G.state!=='play')) bossEnd(fr); if(b && !cb && !b.dead && G.state==='play' && !b.final){ cb=b; cbF=G.floor; cbT=fr; cbHp=b.maxHp; } }
let FAILCP=0, FAILS=0, FARMRUNS=0; const FARM=process.argv[7]!=='nofarm'; const T0=Date.now(); let d200=0, d100=0, out=[];
for(let day=1; day<=MAXD; day++){ M.t0=Date.now()-(day-1)*864e5-1000;
  M.dbuy=null; M.dq=null; /* 하루 몫은 날마다 다시(로봇의 하루는 진짜 날짜가 안 바뀜) */ if(day>1){ M.att.day=''; G.claimAtt(); for(let c=0;c<2;c++){ M.idleT=Date.now()-20*3600e3; G.claimIdle(1); } }
  if(M.bt601){ M.bt601.id=''; M.bt601.d=''; } dayPay(day); if(G.btBuyX){ for(let i=0;i<2;i++){ if(PROF==='f2p' && M.dia<600) break; if(!G.btBuyX()) break; } }
  spend(); let fr=0; DAYN=day;
  while(fr<PLAY*3600){ G.setState('town'); const cp0=G.cp||1; if(FAILCP!==cp0){FAILCP=cp0;FAILS=0;} const sf=(FARM&&FAILS>=2)?Math.max(1,cp0-12):cp0; if(sf<cp0) FARMRUNS++; G.startRun(sf); const gR0=M.gold, fR0=fr, cR=cp0;
    while(fr<PLAY*3600){ fr++; if(G.state==='gear'){G.openLevelUp();continue;} if(G.state==='levelup'){step(); const o=G.offer; if(o.length) G.chooseCard(o[Math.random()*o.length|0]); continue;} if(G.state!=='play') break;
      const [dx,dy]=botDir(); if(!joyOn){pd(225,600);joyOn=true;} pm(225+dx*48,600+dy*48); step();  bossLog(fr); }
    bossEnd(fr); { const r=GL[cR]=GL[cR]||{g:0,m:0,n:0,c:0,d:DAYN}; r.g+=M.gold-gR0; r.m+=(fr-fR0)/3600; r.n++; r.c=G.upCostX('atk'); r.d1=DAYN; } if((G.cp||1)===cp0) FAILS++; if(G.state==='play') G.killMe(); pu(); joyOn=false; for(let i=0;i<3;i++) step();
    if(BUD && M.abyss && !(M.bought&&M.bought.abyss) && DSPENT===0) budPay(); else abyssPay(); if(M.abyss && !d100) d100=day; if(M.best>=200 && !d200) d200=day; spend(); if(M.best>=200 && (G.state==='victory'||d200)) break; }
  DAY.push([day,G.cp,M.gold,M.up.atk]); if(true) console.log(PROF, '일', day, '돌파석', M.bt601?M.bt601.n:'-', '쓴돈', SPENT, '그날쓴', DSPENT, '펫뽑', PULLN.pt, '유물뽑', PULLN.rl, '층', G.cp, '최고', M.best, 'atk', M.up.atk, 'hp', M.up.hp, '장비', M.eq.w+'/'+M.eq.a+'/'+M.eq.r, '등급', ['w','a','r'].map(k=>M.item[k]?M.item[k].g:'-').join(''), '💎', M.dia, 'vip', G.vip, '새칸', G.eq2Sum||0, '100층', d100||'-', '파밍판', FARMRUNS, ((Date.now()-T0)/1000|0)+'s');
  if(d200){ console.log(PROF,'200층 도달 일',d200); break; }
  if((Date.now()-T0)/1000 > SECS){ console.log(PROF, '시간 끝, 일', day, '층', G.cp, '100층', d100||'-'); break; } }
console.log('보스기록'); Object.keys(BL).map(Number).sort((a,b)=>a-b).forEach(f=>{const r=BL[f]; console.log('보스층',f,'도전',r.n,'승',r.win,'체력',Math.round(r.hp/r.n),'내체력',Math.round(r.php/r.n),'싸운초',Math.round(r.t/r.n),'졌을때남은%',r.n-r.win?Math.round((r.left)/(r.n-r.win)*100):0,'첫도전일',r.d0,'이긴전투력평균',r.win?Math.round(r.pwW/r.win):0,'이긴전투력최저',r.pwMin||0,'진전투력평균',r.n-r.win?Math.round(r.pwL/(r.n-r.win)):0);});

console.log('층별골드'); Object.keys(GL).map(Number).sort((a,b)=>a-b).forEach(f=>{const r=GL[f]; const gpm=r.g/Math.max(.01,r.m); console.log('층',f,'판',r.n,'분',r.m.toFixed(1),'분당골드',Math.round(gpm),'다음공격강화',r.c,'강화1번에분',(r.c/Math.max(1,gpm)).toFixed(1),'처음일',r.d,'마지막일',r.d1);});
console.log('날별'); DAY.forEach(d=>console.log('일',d[0],'층',d[1],'atk',d[3]));
