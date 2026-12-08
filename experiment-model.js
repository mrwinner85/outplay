'use strict';
// Independent paths share rules, opening bankroll and jackpot. None writes to the live ledger.
function experimentShoe(decks){
 const cards=Array.from({length:52*decks},(_,i)=>i%52),swaps=[];let left=cards.length;
 return {pop(){const j=Physics.random(left);swaps.push(j);const next=cards[j];cards[j]=cards[--left];cards[left]=next;return next},
 reset(){while(swaps.length){const j=swaps.pop(),card=cards[left];cards[left++]=cards[j];cards[j]=card}}};
}
function experimentPath(cfg){
 const {game,unit,count,initial,raise,stop,policy}=cfg;
 const shoe=['blackjack','poker','baccarat'].includes(game)?experimentShoe(game==='blackjack'?6:game==='poker'?1:8):null;
 const samples=Array(201).fill(0),stride=count/200;
 let paid=0,total=0,baseTotal=0,expected=0,freeSpins=0,funds=initial,added=0,stake=unit,pot=cfg.pot;
 const rates=new Map();
 function selectedRate(u){
  if(!rates.has(u)){
   let rate=rateFor({game,unit:u,bet:cfg.bet,cash:cfg.cash,ticks:cfg.ticks});
   if(game==='poker'&&policy==='positions')rate=1-873304/2598960;
   if(game==='blackjack'&&policy==='stand17')rate=.0573815-.0453218*(Math.round(u*2.5)-u*2.5)/u;
   rates.set(u,rate);
  }
  return rates.get(u);
 }
 while(paid<count){
  if(funds<stake){
   if(stop)break;
   const topup=Math.max(0,initial-funds);funds+=topup;added+=topup;stake=unit;
  }
  let back=0,cost=stake,loss=stake*selectedRate(stake);
  switch(game){
   case 'roulette':{
    const n=Physics.random(37);let gross=cfg.payments[n];
    if(cfg.lightStraights){
     // Only one pocket is paid. Its chance of being one of three is 3/37,
     // independently of the wheel. Sampling its marginal gives identical pay.
     const extra=Physics.random(37)<3?37*(1+Physics.random(3)):0;
     gross+=(extra-6)*cfg.lightStraights[n];
    }
    back=gross*stake/unit;break;
   }
   case 'pioggia':back=Math.round(stake*Pioggia.play(Pioggia.seed(),{rec:false}).x);break;
   case 'slot':back=Physics.slotSpin(stake).returned;break;
   case 'baccarat':back=Tables.baccarat(stake,cfg.bet,shoe).returned;break;
   case 'blackjack':{
    const [player,bank]=Tables.deal(shoe),hand={stake,player,bank,actions:[],shoe};
    if(!Tables.natural(bank)&&!Tables.natural(player)){
     while(Tables.points(player)<21){
      const canDouble=player.length===2&&funds>=2*stake;
      const action=policy==='stand17'?(Tables.points(player)<17?'hit':'stand'):BjStrategy.action(player,bank[0],canDouble);
      if(policy!=='stand17'&&player.length===2&&!canDouble&&BjStrategy.action(player,bank[0],true)==='double'){
       const v=BjStrategy.evaluate(player,bank[0],true).values;loss+=stake*(v.double-Math.max(v.hit,v.stand));
      }
      if(action==='double')hand.stake*=2;
      if(action!=='stand')player.push(shoe.pop());
      if(action!=='hit')break;
     }
    }
    cost=hand.stake;back=Tables.finishBJ(hand).returned;break;
   }
   case 'orbita':{const sector=orbitDraw();back=orbitReturn(stake,sector,orbitDial[sector]==='bonus'?orbitPrizes[Physics.random(3)]:0);break}
   case 'lotto':back=lottoReturn(stake,Physics.random(90)<20);break;
   case 'scratch':back=scratchReturn(stake,Physics.random(10));break;
   case 'video':{
    const spin=auroraSpin(stake,pot,false);pot=spin.nextPot;back=spin.returned;
    loss=stake-(1+freeChance)*spin.expectedReturn;
    if(spin.freeNext){const bonus=auroraSpin(stake,pot,true);pot=bonus.nextPot;back+=bonus.returned;freeSpins++}
    break;
   }
   case 'sport':{const quote=quoteAt(stake,quotePath(),cfg.ticks);back=sportSettle(stake,quote,cfg.cash);break}
   case 'poker':{
    const hand=Array.from({length:5},()=>shoe.pop()),keep=policy==='positions'?cfg.held:PokerStrategy.hold(hand);
    back=pokerPay(hand.map((card,i)=>keep.includes(i)?card:shoe.pop()))*stake;break;
   }
  }
  if(shoe)shoe.reset();
  paid++;total+=cost;baseTotal+=stake;expected+=loss;funds+=Math.round(back)-cost;
  if(paid%stride===0)samples[paid/stride]=funds-initial-added;
  stake=raise&&back<cost?stake*2:unit;
 }
 const net=funds-initial-added;
 // A stopped player keeps the same balance through the end of the comparison.
 for(let j=Math.floor(paid/stride)+1;j<samples.length;j++)samples[j]=net;
 if(game==='video'&&!raise&&!stop)expected=cfg.horizon;
 return {samples,net,expected,paid,funds,added,total,baseTotal,freeSpins};
}
function summarizePlayers(paths){
 const n=paths.length,mean=paths[0].samples.map((_,i)=>paths.reduce((sum,p)=>sum+p.samples[i],0)/n);
 const net=paths.reduce((sum,p)=>sum+p.net,0),totalBase=paths.reduce((sum,p)=>sum+p.baseTotal,0);
 return {mean,losses:paths.filter(p=>p.net<0).length,wins:paths.filter(p=>p.net>0).length,
  best:Math.max(...paths.map(p=>p.net)),worst:Math.min(...paths.map(p=>p.net)),meanLoss:-net/n,
  observedRate:totalBase?-net/totalBase:null,expected:paths.reduce((sum,p)=>sum+p.expected,0)/n,
  stopped:paths.filter(p=>p.stopped).length};
}
