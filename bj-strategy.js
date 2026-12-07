'use strict';
// Six fresh decks, dealer peeks and stands on all 17s. No splitting.
// EVs are net profit per unit of the initial stake, including double exposure.
const BjStrategy=(()=>{
 const counts=[0,24,24,24,24,24,24,24,24,24,96];
 const primes=[0,2,3,5,7,11,13,17,19,23,29];
 const rank=card=>Math.min(card%13+1,10);
 const score=(hard,aces)=>hard+(aces>0&&hard<=11?10:0);
 const memo=new Map();
 function dealerReturn(c,n,hard,aces,player){
  const points=score(hard,aces);
  if(points>=17)return points>21||player>points?1:player===points?0:-1;
  let ev=0;
  for(let x=1;x<=10;x++)if(c[x]){
   const p=c[x]/n;c[x]--;ev+=p*dealerReturn(c,n-1,hard+x,aces+(x===1),player);c[x]++;
  }
  return ev;
 }
 function solve(c,n,hard,aces,product,up){
  if(hard>21)return {stand:-1,hit:-1,double:-2};
  const key=product*11+up;
  if(memo.has(key))return memo.get(key);
  const points=score(hard,aces),banned=up===1?10:up===10?1:0,eligible=n-c[banned];
  let stand=0;
  for(let hole=1;hole<=10;hole++)if(hole!==banned&&c[hole]){
   const p=c[hole]/eligible;c[hole]--;
   stand+=p*dealerReturn(c,n-1,up+hole,(up===1)+(hole===1),points);c[hole]++;
  }
  let hit=-1,doubled=-2;
  if(points<21){
   hit=0;doubled=0;
   for(let x=1;x<=10;x++)if(c[x]){
    // The unseen hole is reserved. Given a negative peek its eligible ranks
    // have one card fewer on average, in proportion to their multiplicity.
    const p=c[x]*(1-(x===banned?0:1/eligible))/(n-1);
    if(p===0)continue;
    c[x]--;const next=solve(c,n-1,hard+x,aces+(x===1),product*primes[x],up);c[x]++;
    hit+=p*Math.max(next.stand,next.hit);doubled+=p*2*next.stand;
   }
  }
  const ev={stand,hit,double:doubled};memo.set(key,ev);return ev;
 }
 function bestOf(v,canDouble){return canDouble&&v.double>Math.max(v.stand,v.hit)?'double':v.hit>v.stand?'hit':'stand'}
 function evaluate(cards,dealerUpcard,canDouble){
  const c=counts.slice(),up=rank(dealerUpcard);c[up]--;
  let hard=0,aces=0,product=1;
  for(const card of cards){const x=rank(card);c[x]--;hard+=x;aces+=x===1;product*=primes[x]}
  const v=solve(c,311-cards.length,hard,aces,product,up),allowed=!!canDouble&&cards.length===2;
  return {values:{stand:v.stand,hit:v.hit,double:allowed?v.double:null},best:bestOf(v,allowed)};
 }
 // GENERATED_POLICY
 const baseMargin=0.009714135751596683,naturalWins=0.04532298771606422;
 const basic='0000000000000000000000000000000000000000111111111111111111111111111111111111111111111111111111111111111111111111111111111110001111100000111110000011111000001111100000111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000111111111111111111111111111111111111111111111111111111111111100000001100000000000000000000000000000000000000000000000000000000000000000000001111111111111111111111111111111111111111111111111111222211111222222221122222222211100011111000001111100000111110000011111000001111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001111121111111122111111112211111112221111111222111111222211111022220011000000000000000000000000000000';
 // Sparse composition-dependent deviations from the modal action for each total.
 const deviations=new Map([5767,5770,5946,6606,7134,7926,9510,10566,12678,23887,24943,25867,39529,47911,48967,51739,57481,65269,68371,68965,72991,78139,82033,87577,100447,111601,116749,133909,178525,193111,208555,231721,278053].map(v=>[Math.floor(v/3),v%3]));
 const actions=['stand','hit','double'];
 function action(cards,dealerUpcard,canDouble){
  let hard=0,aces=0,product=1;for(const card of cards){const x=rank(card);hard+=x;aces+=x===1;product*=primes[x]}
  const soft=aces>0&&hard<=11,points=score(hard,aces);if(points>=21)return 'stand';
  const up=rank(dealerUpcard),d=Number(!!canDouble&&cards.length===2);
  const key=product*22+2*up+d,index=(((d*2+Number(soft))*22+points)*10+up-1);
  return actions[deviations.get(key)??Number(basic[index])];
 }
 function edge(unit){return baseMargin-naturalWins*(Math.round(2.5*unit)-2.5*unit)/unit}
 return {evaluate,action,edge};
})();
