'use strict';
const Tables=(()=>{
 const sectors={
  voisins:{name:'Vicini dello zero',parts:[[[0,2,3],2],[[4,7],1],[[12,15],1],[[18,21],1],[[19,22],1],[[25,26,28,29],2],[[32,35],1]]},
  orphans:{name:'Orfanelli à cheval',parts:[[[1],1],[[6,9],1],[[14,17],1],[[17,20],1],[[31,34],1]]},
  pleins:{name:'Orfanelli en plein',parts:[1,6,9,14,17,20,31,34].map(n=>[[n],1])},
  tiers:{name:'Terzo del cilindro',parts:[[[5,8],1],[[10,11],1],[[13,16],1],[[23,24],1],[[27,30],1],[[33,36],1]]},
  zero:{name:'Jeu zéro',parts:[[[0,3],1],[[12,15],1],[[26],1],[[32,35],1]]}
 };
 const range=(n,start=0)=>Array.from({length:n},(_,i)=>start+i);
 const selection=(name,numbers)=>({name,parts:[[numbers,1]]});
 function neighbours(n,radius){
  const i=Physics.order.indexOf(n);return {name:'Vicini del '+n+' (±'+radius+')',parts:range(2*radius+1,-radius).map(d=>[[Physics.order[(i+d+37)%37]],1])}
 }
 function simple(b){
  if(Object.hasOwn(sectors,b))return sectors[b];
  if(b.startsWith('grp-')){const numbers=b.slice(4).split('-').map(Number);return selection(({2:'Cavallo',3:'Terzina',4:'Carré',6:'Sestina'})[numbers.length]+' '+numbers.join('/'),numbers)}
  if(b.startsWith('col')){const col=+b[3];return selection('Colonna '+col,range(12).map(i=>col+3*i))}
  if(Object.hasOwn(Physics.names,b))return selection(Physics.names[b],range(37).filter(n=>Physics.wheelPay(b,n)>0));
  return selection('Pieno '+b,[Number(b)]);
 }
 const cost=t=>t.unit*t.parts.reduce((sum,[,w])=>sum+w,0);
 const pay=(t,n)=>t.parts.reduce((sum,[ns,w])=>sum+(ns.includes(n)?t.unit*w*36/ns.length:0),0);
 const price=ts=>ts.reduce((v,t)=>v+cost(t),0);
 // Three distinct boosted pockets are drawn only after wagers close. Without a
 // boost a straight returns 30 units gross. Each pocket averages 6 bonus units:
 // (3/37) × (37+74+111)/3 = 6, bringing its conditional gross back to 36.
 const lightning={
  draw(random=Physics.random){
   const numbers=range(37),lights=[];
   for(let i=0;i<3;i++){const at=i+random(37-i);[numbers[i],numbers[at]]=[numbers[at],numbers[i]];lights.push({n:numbers[i],extra:37*(1+random(3))})}
   return lights;
  },
  gross(n,lights){return lights?30+(lights.find(b=>b.n===n)?.extra||0):36},
  straights(tickets){
   const stakes=Array(37).fill(0);for(const t of tickets)for(const [ns,w] of t.parts)if(ns.length===1)stakes[ns[0]]+=w*t.unit;
   return stakes;
  },
  part(ns,stake,n,lights){return ns.includes(n)?stake*(ns.length===1?this.gross(n,lights):36/ns.length):0},
  pay(tickets,n,lights){return tickets.reduce((total,t)=>total+t.parts.reduce((sum,[ns,w])=>sum+this.part(ns,t.unit*w,n,lights),0),0)},
  nearNumbers(straights,n){
   const i=Physics.order.indexOf(n);
   return [-1,1].map(d=>Physics.order[(i+37+d)%37]).filter(number=>straights[number]>0);
  }
 };
 function groups(type){
  if(type==='street')return [[0,1,2],[0,2,3],...range(12).map(i=>range(3,i*3+1))];
  if(type==='six')return range(11).map(i=>range(6,i*3+1));
  if(type==='corner')return [[0,1,2,3],...range(32,1).filter(n=>n%3!==0).map(n=>[n,n+1,n+3,n+4])];
  return [[0,1],[0,2],[0,3],...range(36,1).filter(n=>n%3!==0).map(n=>[n,n+1]),...range(33,1).map(n=>[n,n+3])];
 }
 function deck(decks){
  const cards=range(52*decks).map(n=>n%52);
  for(let i=cards.length-1;i>0;i--){const j=Physics.random(i+1);[cards[i],cards[j]]=[cards[j],cards[i]]}return cards;
 }
 const faces=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],suits=['♠','♥','♦','♣'];
 const cardName=c=>faces[c%13]+suits[Math.floor(c/13)];
 function points(cards){let total=0,aces=0;for(const c of cards){const n=c%13+1;total+=Math.min(n,10);if(n===1)aces++}return aces&&total<=11?total+10:total}
 const natural=cards=>cards.length===2&&points(cards)===21;
 const baccaratValue=c=>Math.min(c%13+1,10)%10;
 const baccaratTotal=cs=>cs.reduce((s,c)=>s+baccaratValue(c),0)%10;
 function bankerDraw(total,third){
  if(third==null)return total<=5;
  if(total<=2)return true;
  if(total===3)return third!==8;
  if(total===4)return third>=2&&third<=7;
  if(total===5)return third>=4&&third<=7;
  return total===6&&(third===6||third===7);
 }
 function deal(shoe){const a=[shoe.pop()],b=[shoe.pop()];a.push(shoe.pop());b.push(shoe.pop());return [a,b]}
 function baccarat(stake,bet,shoe=deck(8)){
  const [player,bank]=deal(shoe);const naturalHand=Math.max(baccaratTotal(player),baccaratTotal(bank))>=8;
  if(!naturalHand){let third=null;if(baccaratTotal(player)<=5){player.push(shoe.pop());third=baccaratValue(player[2])}if(bankerDraw(baccaratTotal(bank),third))bank.push(shoe.pop())}
  const p=baccaratTotal(player),b=baccaratTotal(bank),winner=p===b?'tie':p>b?'player':'bank';
  const percent=winner===bet?({player:200,bank:195,tie:900}[bet]):winner==='tie'?100:0;
  return {outcome:{player,bank,winner,naturalHand},returned:Math.round(stake*percent/100)};
 }
 function startBJ(stake,shoe=deck(6)){
  const [player,bank]=deal(shoe);return {id:crypto.randomUUID(),date:day(),time:Date.now(),game:'blackjack',bet:'main',stake,shoe,player,bank,actions:[],version:0};
 }
 function finishBJ(hand){
  const {player,bank,stake}=hand,p=points(player),pn=natural(player),bn=natural(bank);
  if(p<=21&&!pn&&!bn){while(points(bank)<17)bank.push(hand.shoe.pop())}
  const b=points(bank);let type,ratio;
  if(pn&&bn){type='push';ratio=1}else if(pn){type='natural';ratio=2.5}else if(p>21||bn){type='lose';ratio=0}else if(b>21||p>b){type='win';ratio=2}else if(p===b){type='push';ratio=1}else{type='lose';ratio=0}
  const {id,date,time,game,bet,actions}=hand;
  return {id,date,time,game,bet,stake,returned:Math.round(stake*ratio),outcome:{player,bank,actions,type}};
 }
 function playBJ(hand,action){
  hand.actions.push(action);hand.version++;if(action==='double')hand.stake*=2;
  if(action!=='stand')hand.player.push(hand.shoe.pop());
  return action==='hit'&&points(hand.player)<21?null:finishBJ(hand);
 }
 // Peers use the same shuffled six-deck shoe and face this round’s dealer.
 // Their cards stay face down during the user’s decisions, preserving the
 // information set used by the verified single-hand strategy.
 const seatNames={alba:'Alba',ivo:'Ivo',mira:'Mira'};
 function sitPeers(hand,behind){
  if(behind)hand.behind=behind;
  hand.guests=Object.keys(seatNames).filter(id=>id!==behind).map(id=>({id,cards:[hand.shoe.pop(),hand.shoe.pop()]}));
 }
 function finishPeers(row,hand){
  if(!hand.guests)return row; // An open hand from an older installation.
  const bank=hand.bank,nat=natural(bank);
  for(const seat of hand.guests){
   seat.actions=[];
   if(nat)continue;
   while(points(seat.cards)<21){
    const act=BjStrategy.action(seat.cards,bank[0],seat.cards.length===2);
    seat.actions.push(act);if(act!=='stand')seat.cards.push(hand.shoe.pop());if(act!=='hit')break;
   }
  }
  if(!nat&&hand.guests.some(seat=>!natural(seat.cards)&&points(seat.cards)<=21))while(points(bank)<17)bank.push(hand.shoe.pop());
  const total=points(bank);
  row.peers=hand.guests.map(seat=>{
   const p=points(seat.cards),pn=natural(seat.cards);
   const result=(pn&&nat)?'push':pn?'natural':nat||p>21?'lose':total>21||p>total?'win':p===total?'push':'lose';
   return {id:seat.id,cards:seat.cards,actions:seat.actions,result};
  });
  if(hand.behind)row.behind=hand.behind;
  return row;
 }
 function followSeat(hand,available){
  const unit=hand.stake;let creditCost=0,row;
  if(natural(hand.player)||natural(hand.bank))row=finishBJ(hand);
  while(!row){
   const canDouble=hand.player.length===2&&available>=unit*2;
   const act=BjStrategy.action(hand.player,hand.bank[0],canDouble);
   if(hand.player.length===2&&!canDouble&&BjStrategy.action(hand.player,hand.bank[0],true)==='double'){
    const v=BjStrategy.evaluate(hand.player,hand.bank[0],true).values;creditCost=unit*(v.double-Math.max(v.hit,v.stand));
   }
   row=playBJ(hand,act);
  }
  return finishPeers(Object.assign(row,{unit,choiceCost:0,creditCost}),hand);
 }
 function parseMoney(value){const str=String(value).trim().replace(',','.');if(!/^\d+(?:\.\d{1,2})?$/.test(str))return null;const [eu,cent='']=str.split('.');const n=Number(eu)*100+Number(cent.padEnd(2,'0'));return Number.isSafeInteger(n)&&n>0?n:null}
 return {lightning,seatNames,sitPeers,finishPeers,followSeat,sectors,cost,pay,price,groups,neighbours,simple,deck,faces,suits,cardName,points,natural,deal,baccaratValue,baccaratTotal,bankerDraw,baccarat,startBJ,finishBJ,playBJ,parseMoney};
})();
