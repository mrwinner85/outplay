'use strict';
// OUTPLAY Pioggia d'Oro: a 6x5 "pay anywhere" slot with tumbling wins,
// multiplier orbs and free spins. A round is fully determined by its seed,
// so the ledger stores the seed and the room replays the same round.
const Pioggia=(()=>{
 const COLS=6,ROWS=5,N=COLS*ROWS,SCAT=8,ORB=9,CAP=5000;
 const NAMES=['Zaffiro','Smeraldo','Ametista','Rubino','Anello','Clessidra','Calice','Corona','Sole','Sfera'];
 // returns in multiples of the total bet for 8-9, 10-11, 12+ symbols anywhere
 const PAY=[[.15,.5,1.25],[.25,.6,2.5],[.35,.7,3.5],[.5,.8,5],[.7,1,7],[1,1.4,8],[1.4,3.5,10],[7,16,35]];
 const SCATPAY={4:3,5:5,6:100};
 const W_BASE=[158,146,134,120,104,90,76,60,16,9];
 const W_FREE=[190,166,142,120,98,80,62,46,16,55];
 const ORBS=[[2,300],[3,220],[4,160],[5,120],[6,80],[8,60],[10,40],[12,25],[15,18],[20,12],[25,8],[50,4],[100,1]];
 const FREE=10,RETRIG=5,BUY=100;
 const cum=w=>{let t=0;const c=w.map(x=>t+=x);return {c,t}};
 const CB=cum(W_BASE),CF=cum(W_FREE),CO=cum(ORBS.map(o=>o[1]));
 function rng(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
 function pick(C,r){const x=r*C.t;let i=0;while(C.c[i]<=x)i++;return i}
 function cell(rand,free){const k=pick(free?CF:CB,rand());return k===ORB?{s:ORB,v:ORBS[pick(CO,rand())][0]}:k}
 const sym=c=>typeof c==='object'?c.s:c;
 // one spin: grid, tumbles, orbs. grid is column-major: index = col*ROWS+row, row 0 on top.
 function spin(rand,free,rec,acc){
  let g=Array.from({length:N},()=>cell(rand,free));
  const steps=[];let win=0,tumbles=0;
  for(;;){
   const count=Array(8).fill(0);for(const c of g){const k=sym(c);if(k<8)count[k]++}
   const wins=[];for(let k=0;k<8;k++)if(count[k]>=8){const pay=PAY[k][count[k]>=12?2:count[k]>=10?1:0];wins.push({sym:k,count:count[k],pay});win+=pay}
   if(rec)steps.push({grid:g.slice(),wins});
   if(!wins.length)break;
   tumbles++;
   const hit=new Set(wins.map(w=>w.sym)),next=Array(N);
   const fall=rec?Array(N).fill(0):null;
   for(let c=0;c<COLS;c++){
    const keep=[];for(let r=0;r<ROWS;r++){const v=g[c*ROWS+r];if(!hit.has(sym(v)))keep.push([v,r])}
    const gone=ROWS-keep.length;
    for(let r=0;r<ROWS;r++){
     if(r<gone){next[c*ROWS+r]=cell(rand,free);if(rec)fall[c*ROWS+r]=gone}
     else{const [v,from]=keep[r-gone];next[c*ROWS+r]=v;if(rec)fall[c*ROWS+r]=r-from}
    }
   }
   if(rec)steps.at(-1).fall=fall;
   g=next;
  }
  let scat=0,mult=0;const orbs=[];
  g.forEach((c,i)=>{const k=sym(c);if(k===SCAT)scat++;else if(k===ORB){mult+=c.v;orbs.push({i,v:c.v})}});
  // in free spins the orbs that land on a winning spin join a multiplier that keeps growing
  let applied=win&&mult?mult:0;
  if(free&&acc){if(applied){acc.m+=mult;applied=acc.m}}
  const total=win*(applied||1);
  return {steps,win,mult:win?mult:0,applied,orbs,scat,total,tumbles};
 }
 // a whole paid round. opts.buy: skip the base spin and start the free spins.
 function play(seed,opts={}){
  const rand=rng(seed),rec=opts.rec!==false;
  let x=0,base=null,free=null,trigger=opts.buy;
  if(!opts.buy){
   base=spin(rand,false,rec);x+=base.total;
   if(base.scat>=4){x+=SCATPAY[Math.min(6,base.scat)];trigger=true}
  }
  if(trigger){
   free=[];let left=FREE;const acc={m:0};
   while(left>0&&free.length<60){
    left--;const f=spin(rand,true,rec,acc);
    if(f.scat>=3){left+=RETRIG;f.retrig=true}
    free.push(f);x+=f.total;
   }
  }
  x=Math.min(CAP,Math.round(x*100)/100);
  return {x,base,free,capped:x>=CAP,near:!!base&&base.scat===3};
 }
 const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
 const RATE=0.04,BUY_RATE=0.04; // measured, see pioggia-sim (overwritten below)
 return {COLS,ROWS,N,SCAT,ORB,NAMES,PAY,SCATPAY,FREE,RETRIG,BUY,CAP,ORBS,W_BASE,W_FREE,play,spin,rng,seed,sym,RATE,BUY_RATE};
})();
if(typeof module!=='undefined')module.exports=Pioggia;
