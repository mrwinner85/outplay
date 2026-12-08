'use strict';
const extraGames={
 video:['OUTPLAY Aurora','5 rulli · 3 linee','Tre linee orizzontali, un terzo della posta ciascuna. Da sinistra, 2, 3, 4 o 5 simboli uguali pagano 0,4×, 10×, 40× o 200× la quota di linea. Tre lune sul primo rullo assegnano un giro gratis sulla stessa posta. Cinque stelle sulla linea centrale assegnano anche il jackpot.'],
 scratch:['OUTPLAY Carta dorata','Biglietto istantaneo','Scopri il valore sotto la patina. Su dieci esiti equiprobabili, uno paga cinque volte la posta, tre la restituiscono e sei pagano zero.'],
 lotto:['OUTPLAY Lotto rapido','Variante didattica · 1 numero','Scegli un numero da 1 a 90. Il simulatore estrae 20 numeri distinti. Un centro restituisce quattro volte la posta.'],
 poker:['OUTPLAY Videopoker','5 carte · un cambio','Trattieni le carte che desideri e cambia le altre una volta. Ritorno lordo in multipli della posta: coppia di fanti o superiore 1, doppia coppia 2, tris 3, scala 4, colore 6, full 9, poker 25, scala colore 50, scala reale 250.'],
 sport:['OUTPLAY Partita live','Evento immaginario · cash-out','Scegli chi vincerà. Le quote decimali incorporano un margine. Durante la partita puoi accettare il cash-out proposto o aspettare il risultato.'],
 pioggia:['OUTPLAY Pioggia d’Oro','Video slot · 6×5 · paga ovunque','Griglia 6×5: almeno 8 simboli uguali pagano ovunque si trovino. I simboli vincenti esplodono e ne cadono di nuovi. Le sfere moltiplicano la vincita. Con 4 Soli partono 10 giri gratis con moltiplicatore crescente.'],
 orbita:['OUTPLAY Orbita','Game show · round bonus','La ruota ha 24 spicchi di uguale ampiezza. Quattordici pagano zero, sei restituiscono la posta, tre pagano il triplo e uno apre i portelli. Nel bonus scegli un portello senza puntare di nuovo. I premi lordi 3×, 7× e 14× sono mescolati a ogni bonus.']
};
function extraCatalog(){return '<section class="cataloghead"><h2>Altri tavoli</h2></section><div class="new-catalog">'+Object.entries(extraGames).map(([k,[name,sub]],i)=>k==='video'||k==='pioggia'?'':'<button class="cab-tile cab-'+k+'" data-act="table:'+k+'"><span aria-hidden="true">'+({video:jewel(0)+jewel(1)+jewel(4),scratch:'<i class="mini-foil"></i>',lotto:'<i class="mini-ball">20</i>',poker:'<i class="mini-card">A♠</i>',sport:'<i class="mini-field"></i>',orbita:'<i class="orbit-mini"></i>'})[k]+'</span><small>'+sub+'</small><strong>'+name+'</strong></button>').join('')+'</div>'}
function rateText(r){return 'Margine di riferimento '+pct(optimalRate(r))+'. '+rateBasis(r.game)}
function extraBoard(k){
 const l=ledger(),open=l.openExtras[k],last=l.rows.filter(x=>x.game===k).at(-1);
 const stake=open?.stake??(k==='video'?l.bonus?.unit:null)??last?.unit??100;
 const scene=cabinetScene(k,open,last,l);let controls='';
 if(k==='orbita'&&open)controls=orbitBonusControls(open);
 else if(open)controls='<div class="buttons">'+btn(({sport:'Attendi il risultato',poker:'Cambia e valuta',scratch:'Gratta e scopri'})[k]||'Scopri','resolveextra')+(k==='sport'?btn('Cash-out '+money(currentQuote(open).offer),'cashextra','ghost'):'')+'</div>';
 else controls=formBox('extra',k==='video'&&l.bonus?'<p>Giro bonus sulla posta precedente di '+money(l.bonus.unit)+'</p>':field('Posta virtuale (€)','stake',stake/100,'number','required min=".01" step=".01"')+(k==='lotto'?field('Il tuo numero','pick',1,'number','required min="1" max="90" step="1"'):'')+(k==='sport'?choices('Squadra','team',['Porto Blu','Valle Oro']):''),k==='video'&&l.bonus?'Usa il giro gratis':({video:'Gira i rulli',scratch:'Prendi il biglietto',poker:'Distribuisci',lotto:'Estrai 20 numeri',sport:'Apri la scommessa',orbita:'Gira la ruota'})[k]);
 return '<div class="studio-heading"><h1>'+gameNames[k]+'</h1>'+btn('Esci dal tavolo','exitgame','ghost')+'</div><section class="playpanel extra-board cab-'+k+'">'+scene+RoomSound.controls()+'<div class="controls">'+controls+mobileObservation(last)+'<p>Saldo disponibile '+money(balance(l))+'</p>'+btn('Regole e pagamenti','rules:'+k,'ghost')+'</div></section>';
}
function buildExtra(k,values,l){
 const bonus=k==='video'&&l.bonus,unit=bonus?bonus.unit:Tables.parseMoney(values.stake);
 if(!unit||(!bonus&&unit>balance(l)))throw Error('La posta deve rientrare nel saldo disponibile.');
 const row={id:crypto.randomUUID(),game:k,time:Date.now(),date:day(),stake:bonus?0:unit,unit,session:s.labSession.id,returned:0};
 if(typeof Theatre!=='undefined')row.phase=Theatre.phase();
 if(k==='pioggia'){
  const buy=!!values.buy,cost=buy?unit*Pioggia.BUY:unit;
  if(cost>balance(l))throw Error('Il saldo non basta per questa giocata.');
  const seed=Pioggia.seed(),res=Pioggia.play(seed,{buy,rec:false});
  Object.assign(row,{stake:cost,seed,buy,returned:Math.round(unit*res.x),bonus:!!res.free});
  if(res.free)row.freeSpins=res.free.length;
  row.near=res.near&&row.returned<cost;
  row.summary=(buy?'Bonus acquistato':res.free?'Giri gratis':'Giro')+' · '+money(row.returned);
  row.explanation=buy?'Hai pagato '+money(cost)+' per entrare subito nei giri gratis. In media questo bonus rende poco meno di quanto costa; due volte su tre rende meno.':res.free?'Quattro Soli: '+res.free.length+' giri gratis. Escono in media 1 volta ogni 316 giri e il loro valore è già compreso nel margine della slot.':row.returned>0&&row.returned<cost?'Sono tornati '+money(row.returned)+' su '+money(cost)+' puntati: la cascata festeggia, il saldo scende.':row.near?'Tre Soli su quattro. Il giro è perso come tutti gli altri: il prossimo riparte da zero.':'L’esito era deciso nell’istante in cui hai premuto. La caduta dei simboli è solo il modo di mostrarlo.';
  row.reveal=row.explanation;return row;
 }
 if(k==='orbita'){
  row.orbitSector=orbitDraw();
  if(orbitDial[row.orbitSector]==='bonus')return {...row,open:true,doors:orbitDoors()};
  finishOrbit(row);return row;
 }
 if(k==='poker'){const deck=shuffled(52);return {...row,open:true,hand:deck.splice(0,5),deck,held:[]}}
 if(k==='sport')return {...row,open:true,...quotePath(),team:values.team};
 if(k==='scratch')return {...row,open:true,draw:Physics.random(10)};
 if(k==='lotto'){const pick=Number(values.pick);if(!Number.isInteger(pick)||pick<1||pick>90)throw Error('Scegli un numero da 1 a 90.');row.balls=shuffled(90).slice(0,20).map(n=>n+1);row.pick=pick;row.returned=lottoReturn(unit,row.balls.includes(pick));row.summary='Numero scelto '+pick+' · '+(row.returned?'centrato':'assente');row.explanation='Venti numeri distinti su novanta. Ogni numero ha la stessa probabilità di uscire.'}
 if(k==='video'){
  if(bonus)delete l.bonus;
  const pay=auroraSpin(unit,l.pot??seedPot,!!bonus);l.pot=pay.nextPot;
  Object.assign(row,{grid:pay.grid,runs:pay.runs,returned:pay.returned,near:pay.near,jackpot:pay.jackpot,potBefore:pay.activePot-(bonus?0:Math.round(unit*.01)),expectedReturn:pay.expectedReturn});
  if(pay.freeNext){l.bonus={unit};row.freeNext=true}
  if(typeof AuroraRoom!=='undefined'){
   const fringe=AuroraRoom.decoy(row);if(fringe)row.fringe=fringe;
  }
  row.summary=(bonus?'Giro gratis':'Tre linee')+(pay.jackpot?' · Jackpot':'')+(pay.freeNext?' · Giro gratis ottenuto':'');
  row.explanation=pay.near?'Quattro simboli uguali sulla linea. La quinta posizione ha le stesse probabilità di tutte le altre.':'La frenata dei rulli rivela un esito già estratto.';
 }
 row.reveal ||=row.explanation;return row;
}
async function extraTransaction(mode,data={}){
 if(inMotion||!s.adult||!extraGames[page])return;
 const game=page;let settled=null,opened=null;inMotion=true;
 try{await withLedger(()=>{s=read();if(!s.adult||page!==game)throw Error('Riapri il tavolo per riprendere la sessione.');if(data.auroraBatch!=null&&!AuroraRoom.batchValid(data.auroraBatch))return;activateSession(game);const l=ledger(),open=l.openExtras[game];if(l.rows.at(-1)?.game===page&&l.rows.at(-1)?.date===day()&&needsReview(l,l.rows.at(-1)))throw Error('Leggi il resoconto della giocata precedente.');
 let row;
 if(mode==='start'){if(open)throw Error('Hai già una giocata aperta.');row=buildExtra(page,data,l);if(row.open){l.openExtras[page]=row;persist(l);opened=row;return}}
 else {if(!open||open.game!==page)throw Error('Giocata già conclusa.');if(mode==='hold'){const i=+data.index;open.held=open.held.includes(i)?open.held.filter(n=>n!==i):[...open.held,i];persist(l);return}
 if(page==='orbita'&&(mode!=='door'||!['0','1','2'].includes(String(data.index))))throw Error('Scegli uno dei tre portelli.');
 row=open;delete l.openExtras[page];delete row.open;
 if(page==='orbita'){row.door=Number(data.index);finishOrbit(row)}

 if(page==='scratch'){row.returned=scratchReturn(row.stake,row.draw);row.summary='Sotto la patina · '+money(row.returned);row.explanation='L’esito era già assegnato al biglietto prima di grattare.'}
 if(page==='poker'){const ev=PokerStrategy.evaluate(row.hand,row.held);row.initialHand=row.hand.slice();row.choiceCost=Math.max(0,(ev.best-ev.chosen)*row.stake);row.expectedReturn=ev.chosen*row.stake;row.hand=row.hand.map((c,i)=>row.held.includes(i)?c:row.deck.pop());row.returned=row.stake*pokerPay(row.hand);row.summary=row.hand.map(face).join(' ');row.explanation='Hai tenuto '+row.held.length+' carte. Le altre provengono dal mazzo residuo.';delete row.deck}
 if(page==='sport'){const quote=currentQuote(row);row.cash=mode==='cash';row.choiceCost=sportChoiceCost(row,quote.ticks,row.cash);Object.assign(row,quote);row.expectedReturn=sportMean(row.stake,row.cash,row.ticks);row.returned=sportSettle(row.stake,row,row.cash);row.summary=row.team+' · '+(row.cash?'cash-out':row.returned?'vittoria':'sconfitta');row.explanation='La quota iniziale include il margine del 6%. Il cash-out applica un ulteriore sconto al valore aggiornato.'}
 row.reveal=row.explanation;
 }
 markFeedback(l,row);
 if(row.fringe&&typeof RevealBook!=='undefined'){
  const text=AuroraRoom.fringeNote(row),same=row.signals?.find(e=>e.id==='reelnear');
  if(same)same.text+=' '+text;else RevealBook.add(row,'reelnear',text);
 }
 l.rows.push(row);persist(l);settled=row;});
 if(game==='orbita'&&mode==='start'&&(settled||opened)){
  orbitTurning=(settled||opened).id;draw();
  const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?35:1500;
  RoomSound.round('roulette',ms);await new Promise(resolve=>setTimeout(resolve,ms));orbitTurning=null;
 }else if(settled?.game==='pioggia'){
  const ms=PioggiaRoom.begin(settled);draw();await new Promise(done=>setTimeout(done,ms));
 }else if(settled?.game==='video'){
  const ms=typeof AuroraRoom!=='undefined'?AuroraRoom.begin(settled):1430;
  draw();RoomSound.round('slot',ms,typeof AuroraRoom!=='undefined'?AuroraRoom.stopTimes():undefined);await new Promise(done=>setTimeout(done,ms));
 }else if(mode!=='hold')RoomSound.round(game==='orbita'?'roulette':'blackjack',400);
 }catch(err){notify(err.message)}finally{
  inMotion=false;
  if(game==='video'&&typeof AuroraRoom!=='undefined')AuroraRoom.end(settled);
  if(game==='pioggia')PioggiaRoom.end();
  draw();showRoundNotice(settled);
  if(settled?.returned&&page===settled.game&&s.labSession?.id===settled.session){
   if(settled.game==='video')RoomSound.payout('aurora',settled.returned>=settled.unit*10);
   if(settled.game==='orbita')RoomSound.payout();
  }
  if(game==='video'&&typeof AuroraRoom!=='undefined')AuroraRoom.queueAuto();
 }
}

function pokerExpectation(row){
 const held=row.held.map(i=>row.hand[i]),kept=new Set(held);
 const available=Array.from({length:13},()=>[0,1,2,3]);
 for(const card of row.hand){const rank=card%13;available[rank]=available[rank].filter(s=>s!==Math.floor(card/13))}
 const counts=new Uint8Array(13),chosen=new Uint8Array(13);
 for(const c of kept)counts[c%13]++;
 const suitOptions=[0,1,2,3].filter(s=>held.every(c=>Math.floor(c/13)===s));
 const choose=[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]];
 let total=0,payout=0;
 function visit(rank,left,weight){
  if(!left){
   let mask=0,pairs=0,triple=false,four=false,high=false;
   for(let i=0;i<13;i++){const n=counts[i];if(n)mask|=1<<i;if(n===2){pairs++;high||=i===0||i>=10}triple||=n===3;four||=n===4}
   const royal=mask===7681,lowBit=mask&-mask,straight=royal||mask===31*lowBit;
   const base=four?25:triple&&pairs?9:straight?4:triple?3:pairs===2?2:Number(high);
   let flushes=0;
   if(!pairs&&!triple&&!four)for(const suit of suitOptions){
    let ok=true;for(let i=0;i<13;i++)if(chosen[i]&&!available[i].includes(suit)){ok=false;break}
    if(ok)flushes++;
   }
   payout+=weight*base+flushes*((royal?250:straight?50:6)-base);total+=weight;return;
  }
  for(let i=rank;i<13;i++)for(let take=1;take<=Math.min(left,available[i].length);take++){
   counts[i]+=take;chosen[i]=take;visit(i+1,left-take,weight*choose[available[i].length][take]);counts[i]-=take;chosen[i]=0;
  }
 }
 visit(0,5-held.length,1);return row.unit*payout/total;
}
function currentQuote(bet){
 const ticks=Math.max(0,Math.floor((Date.now()-bet.time)/5500));
 return quoteAt(bet.stake,bet,ticks);
}
let scratchStart=null;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-scratch]'))return;scratchStart={id:e.pointerId,x:e.clientX,y:e.clientY};e.target.setPointerCapture?.(e.pointerId)});
document.addEventListener('pointermove',e=>{
 if(!scratchStart||e.pointerId!==scratchStart.id||!e.target.closest('[data-scratch]'))return;
 const progress=Math.hypot(e.clientX-scratchStart.x,e.clientY-scratchStart.y);
 e.target.style.setProperty('--scratched',Math.min(100,progress*2)+'%');
 if(progress>=50){scratchStart=null;void extraTransaction('resolve')}
});
document.addEventListener('pointerup',()=>{scratchStart=null});
document.addEventListener('pointercancel',()=>{scratchStart=null});
