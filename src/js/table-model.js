'use strict';
// All monetary amounts use integer cents. Aggregate conditional EVs before formatting.
const linePay=[0,0,.4,10,40,200];
const seedPot=1000, jackpotChance=1/3125, freeChance=1/125;
const lineOdds=[[1,500],[2,100],[3,20],[4,4],[5,1]];
const baseReturns=new Map();
function auroraBase(unit){
 if(baseReturns.has(unit))return baseReturns.get(unit);
 let sum=0;
 for(const [a,p] of lineOdds)for(const [b,q] of lineOdds)for(const [c,r] of lineOdds)
  sum+=p*q*r*Math.round(linePay[a]*unit/3+linePay[b]*unit/3+linePay[c]*unit/3);
 const mean=sum/(625**3);baseReturns.set(unit,mean);return mean;
}
function auroraRate(unit){
 // Each paid spin buys one contribution. All such contributions are eventually paid.
 return 1-((1+freeChance)*(auroraBase(unit)+seedPot*jackpotChance)+Math.round(unit*.01))/unit;
}
function auroraHorizon(unit,pot,count){
 // Expected progressive balance immediately before each paid spin.
 const reset=jackpotChance*(1+freeChance),contribution=Math.round(unit*.01);
 let excess=pot-seedPot,loss=0;
 for(let i=0;i<count;i++){
  const active=seedPot+excess+contribution;
  loss+=unit-(1+freeChance)*(auroraBase(unit)+active*jackpotChance);
  excess=(excess+contribution)*(1-reset);
 }
 return loss;
}
// Gross multipliers around the actual dial, clockwise from the pointer.
const orbitDial=[0,1,0,3,0,0,1,0,3,0,1,0,'bonus',0,1,0,3,0,1,0,0,1,0,0];
const orbitPrizes=[3,7,14];
const orbitEdge=1-(orbitDial.reduce((sum,n)=>sum+(n==='bonus'?8:n),0)/orbitDial.length);
function orbitDraw(){return Physics.random(orbitDial.length)}
function orbitDoors(){
 const prizes=orbitPrizes.slice();
 for(let i=prizes.length-1;i>0;i--){const j=Physics.random(i+1);[prizes[i],prizes[j]]=[prizes[j],prizes[i]]}
 return prizes;
}
function orbitReturn(stake,sector,bonus){return stake*(orbitDial[sector]==='bonus'?bonus:orbitDial[sector])}
const scratchReturn=(unit,n)=>unit*(n===0?5:n<4?1:0);
const lottoReturn=(unit,hit)=>hit?unit*4:0;
function auroraSpin(unit,pot,free){
 const activePot=pot+(free?0:Math.round(unit*.01)),grid=slotLines(),pay=videoPay(grid,unit,activePot);
 return {...pay,grid,activePot,nextPot:pay.jackpot?seedPot:activePot,freeNext:!free&&pay.bonus,
 expectedReturn:auroraBase(unit)+activePot*jackpotChance};
}
function quotePath(){return {prob:Physics.random(2)?.65:.35,steps:Array.from({length:5},()=>Physics.random(2)?.04:-.04)}}
function quoteAt(stake,path,ticks){
 const steps=path.steps||[],prob=Math.round(100*(path.prob+steps.slice(0,ticks).reduce((a,b)=>a+b,0)))/100;
 return {prob,offer:Math.round(stake*1.88*prob*.94),ticks:Math.min(steps.length,ticks)};
}
function sportMean(stake,cash,ticks=0){
 if(!cash)return Math.round(stake*1.88)/2;
 let probs=[35,65];for(let i=0;i<Math.min(5,ticks);i++)probs=probs.flatMap(p=>[p-4,p+4]);
 return probs.reduce((a,p)=>a+Math.round(stake*1.88*(p/100)*.94),0)/probs.length;
}
function sportSettle(stake,quote,cash){
 return cash?quote.offer:Physics.random(100)<Math.round(100*quote.prob)?Math.round(stake*1.88):0;
}
function sportOption(unit,prob,tick,memo=new Map()){
 const key=tick*100+prob;if(memo.has(key))return memo.get(key);
 const settle=Math.round(unit*1.88)*prob/100,cash=Math.round(unit*1.88*(prob/100)*.94);
 const wait=tick>=5?settle:(sportOption(unit,prob-4,tick+1,memo).value+sportOption(unit,prob+4,tick+1,memo).value)/2;
 const value=Math.max(wait,cash,settle),result={value,wait,cash,settle};memo.set(key,result);return result;
}
const sportEdges=new Map();
function bestSportRate(u){
 if(!sportEdges.has(u)){const memo=new Map();sportEdges.set(u,1-(sportOption(u,35,0,memo).value+sportOption(u,65,0,memo).value)/(2*u))}
 return sportEdges.get(u);
}
function sportChoiceCost(bet,ticks,cash){
 let p=Math.round(100*bet.prob),cost=0;const memo=new Map();
 for(let i=0;i<ticks;i++){const q=sportOption(bet.stake,p,i,memo);cost+=q.value-q.wait;p+=Math.round(100*bet.steps[i])}
 const end=sportOption(bet.stake,p,ticks,memo);
 return cost+end.value-(cash?end.cash:end.settle);
}
function optimalRate(r){
 const u=r.unit||r.stake||100;
 if(r.game==='baccarat')return Math.min(...['bank','player','tie'].map(bet=>rateFor({...r,bet})));
 if(r.game==='sport')return bestSportRate(u);
 return rateFor(r);
}
function sessionCost(r){
 if(Number.isFinite(r.choiceCost))return r.choiceCost;
 if(r.game==='baccarat')return r.stake*(rateFor(r)-optimalRate(r));
 if(r.game==='poker'||r.game==='sport'||(r.game==='blackjack'&&r.outcome?.actions?.length))return null;
 return 0;
}
function rateFor(r){
 const u=r.unit||r.stake||100;
 switch(r.game){
 case 'video':return auroraRate(u);
 case 'pioggia':return r.buy?Pioggia.BUY_RATE:Pioggia.RATE;
 case 'roulette':return 1/37;
 case 'slot':return Physics.slotRate(u);
 case 'baccarat':{const p=.446246609344,b=.458597422633,t=1-p-b;return 1-({player:2*p+t,bank:b*Math.round(1.95*u)/u+t,tie:9*t}[r.bet||'player'])}
 case 'blackjack':return BjStrategy.edge(u);
 case 'poker':return PokerStrategy.edge;
 case 'sport':return 1-sportMean(u,r.cash,r.ticks)/u;
 case 'lotto':return 1-80/90;
 case 'scratch':return .2;
 case 'orbita':return orbitEdge;
 }
 return null;
}
const pct=n=>(100*n).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
function rateBasis(k){return ({pioggia:'Misurato su 6 milioni di giri simulati, cascate, sfere e giri gratis inclusi.',orbita:'24 spicchi equiprobabili. I tre portelli del bonus hanno lo stesso rendimento atteso.',video:'Lungo periodo a posta costante, inclusi giri gratis, jackpot e arrotondamenti.',poker:'Cambio ottimale per ciascuna mano, con scala reale pagata 250×.',blackjack:'Sei mazzi, banco fermo su 17 morbido, controllo del naturale, raddoppio iniziale e nessuna divisione. Margine per posta iniziale, con le migliori decisioni consentite.',baccarat:'Il riferimento usa il lato con il ritorno più alto alla posta indicata, inclusi gli arrotondamenti.',sport:'Prima del calcio d’inizio, scegliendo fra risultato e cash-out al valore atteso migliore tra quelli disponibili.'})[k]||'Media teorica sulla posta selezionata.'}
function openingPost(row){
 if(!row?.stake)return 0;
 if(row.game==='blackjack')return row.unit||(row.outcome?.actions?.includes('double')?row.stake/2:row.stake);
 return row.stake;
}
function raisedAfterLoss(previous,row){
 return !!previous&&previous.returned<previous.stake&&openingPost(row)>openingPost(previous);
}
function markFeedback(l,row){
 if(typeof LiveLab!=='undefined')LiveLab.settle(l,row);
 const prior=l.rows.filter(x=>x.session===row.session&&x.game===row.game);
 const previous=prior.at(-1),raised=raisedAfterLoss(previous,row);
 const near=row.near||(row.game==='slot'&&new Set(row.outcome).size===2);
 const events=[];
 if(near&&!prior.some(x=>x.events?.includes('near')))events.push('near');
 if(row.returned>0&&row.returned<row.stake&&!prior.some(x=>x.events?.includes('partial')))events.push('partial');
 if(raised)events.push('raise');
 row.events=events;
 if(!events.length)l.seen=row.id;
}
// At the live tables the counter-voice speaks inline (Controvoce): no blocking report.
const needsReview=(l,r)=>!!(r?.events?.length&&l.seen!==r.id&&r.phase!=='sala'&&(typeof Theatre==='undefined'||!Theatre.active()||(Theatre.xray()&&typeof Controvoce==='undefined')));
function eventText(r){return (r.events||[]).map(k=>({near:r.game==='roulette'?'La pallina si è fermata accanto a un tuo pieno. Al prossimo giro ciascun numero ha ancora una possibilità su 37.':'Prima quasi vincita. I simboli vicini a una combinazione non cambiano le probabilità del giro successivo.',partial:'Prima perdita travestita da vincita. Il ritorno lordo è inferiore alla posta.',raise:'Hai aumentato la posta dopo una perdita. Aumenta la somma esposta.'})[k]).join(' ')}
