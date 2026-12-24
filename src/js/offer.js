'use strict';
// Offer: what a bonus really asks for. Expected cost plus a simulation.
const Offer=(()=>{
 const GAMES={slot:['Slot online',.05,600],roulette:['Roulette',1/37,45],live:['Blackjack, a istinto',.02,60],bar:['Slot da bar',.3,900]};
 // A medium-volatility slot: 28% of spins pay something, few pay well.
 const TABLE=[[.0005,300],[.0055,50],[.018,12],[.045,4],[.09,1.5],[.12,.5]],EV=TABLE.reduce((a,[p,m])=>a+p*m,0);
 function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 function cost({deposit,bonus,times,base,game}){const [,edge,pace]=GAMES[game]||GAMES.slot,volume=times*(base==='both'?deposit+bonus:bonus);return {volume,edge,loss:volume*edge,pace}}
 function simulate(o,players=400,seed=7){
  const {volume,edge}=cost(o),bet=Math.max(.1,o.bet||1),r=rng(seed),k=(1-edge)/EV,spins=Math.min(6000,Math.ceil(volume/bet)),step=volume/spins;let made=0,ahead=0;const ends=[];
  for(let i=0;i<players;i++){let w=o.deposit+o.bonus,j=0;
   for(;j<spins&&w>=step;j++){w-=step;let x=r();
    if(o.game==='roulette'||o.game==='live'){if(x<(1-edge)/2)w+=2*step}else for(const [p,m] of TABLE){if(x<p){w+=m*k*step;break}x-=p}}
   const done=j>=spins;if(done)made++;const end=done?w:0;if(end>o.deposit)ahead++;ends.push(end)}
  ends.sort((a,b)=>a-b);return {players,made,ahead,median:ends[players>>1]};
 }
 return {GAMES,cost,simulate};
})();
if(typeof module!=='undefined')module.exports=Offer;
