'use strict';
// Exact optimal play for a fresh 52-card deck and one five-card draw.
const PokerStrategy=(()=>{
 const draws=[1533939,178365,16215,1081,47,1]; // C(47, 5 - held)
 const denominator=7669695; // least common multiple of the six draw counts
 const factors=draws.map(n=>denominator/n);
 const choose=[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]];
 const size=new Uint8Array(32),bitIndex=new Uint8Array(32);
 for(let mask=1;mask<32;mask++){size[mask]=1+size[mask&(mask-1)];bitIndex[mask]=31-Math.clz32(mask)}
 let base,flush;
 function buildTables(){
  // Each cell sums the payouts of all complete hands containing these held ranks.
  // Rank-only payouts depend only on the multiset. Flush upgrades additionally
  // require that all held cards have the same suit.
  base=Array.from({length:6},(_,k)=>new Int32Array(13**k));
  flush=base.map(a=>new Int32Array(a.length));
  const ranks=[];
  function insert(){
   const groups=[];
   for(const r of ranks){
    if(groups.at(-1)?.rank===r)groups.at(-1).n++;
    else groups.push({rank:r,n:1});
   }
   const mixed=pokerPay(ranks.map((r,i)=>r+13*(i%4)));
   const upgrade=groups.length===5?pokerPay(ranks)-mixed:0;
   if(!mixed&&!upgrade)return;
   function subsets(g,key,count,ways){
    if(g===groups.length){
     base[count][key]+=mixed*ways;
     flush[count][key]+=upgrade*(count===0?4:1);
     return;
    }
    const {rank,n}=groups[g];
    for(let take=0;take<=n;take++){
     subsets(g+1,key,count+take,ways*choose[4-take][n-take]);
     key=key*13+rank;
    }
   }
   subsets(0,0,0,1);
  }
  function enumerate(first){
   if(ranks.length===5){insert();return}
   for(let rank=first;rank<13;rank++){
    if(ranks.length>=4&&ranks[ranks.length-4]===rank)continue;
    ranks.push(rank);enumerate(rank);ranks.pop();
   }
  }
  enumerate(0);
 }
 const rankKey=new Int32Array(32),suits=new Uint8Array(32),units=new Float64Array(32);
 const order=new Uint8Array(5),rank=new Uint8Array(5),suit=new Uint8Array(5);
 function solve(hand){
  if(!base)buildTables();
  for(let i=0;i<5;i++){
   rank[i]=hand[i]%13;suit[i]=1<<Math.floor(hand[i]/13);
   let j=i;
   while(j&&rank[order[j-1]]>rank[i]){order[j]=order[j-1];j--}
   order[j]=i;
  }
  units[0]=base[0][0]+flush[0][0];
  for(let mask=1;mask<32;mask++){
   const bit=bitIndex[mask],prev=mask^(1<<bit),i=order[bit];
   const key=rankKey[mask]=13*rankKey[prev]+rank[i];
   const suitSet=suits[mask]=suits[prev]|suit[i];
   units[mask]=base[size[mask]][key]+((suitSet&(suitSet-1))===0?flush[size[mask]][key]:0);
  }
  // Subtract complete hands containing any of the starting cards to discard.
  for(let bit=1;bit<32;bit*=2){
   for(let start=0;start<32;start+=2*bit)
    for(let j=start;j<start+bit;j++)units[j]-=units[j+bit];
  }
  let best=0;
  for(let mask=0;mask<32;mask++){
   units[mask]*=factors[size[mask]];
   if(units[mask]>units[best])best=mask;
  }
  return best;
 }
 function hold(hand){
  const mask=solve(hand),held=[];
  for(let bit=0;bit<5;bit++)if(mask&(1<<bit))held.push(order[bit]);
  return held;
 }
 function evaluate(hand,held){
  const best=solve(hand);let mask=0;
  for(let bit=0;bit<5;bit++)if(held.includes(order[bit]))mask|=1<<bit;
  return {best:units[best]/denominator,chosen:units[mask]/denominator};
 }
 // Exhaustive mean over C(52,5) deals, using integer units for all 32 holds.
 return {hold,evaluate,edge:1-19609007941272/19933230517200};
})();
