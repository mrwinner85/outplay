'use strict';
function capital(date=day(),time=Infinity){return 10000+(ledger().credits||[]).filter(x=>x.date===date&&x.at<=time).reduce((a,x)=>a+x.amount,0)}
function reservedStakes(l,date=day()){
 return [l.hand,...Object.values(l.openExtras||{})].reduce((n,h)=>n+(h?.date===date?h.stake:0),0);
}
function balance(l=ledger(),date=day()){return capital(date)+Physics.totals(l.rows.filter(r=>r.date===date)).net-reservedStakes(l,date)}
function parkSession(persistChanges=true){
 const session=s.labSession;if(!session)return;
 session.suspended||=Date.now();s.parkedSessions||={};s.parkedSessions[session.game]=session;delete s.labSession;if(persistChanges)save();
}
function activateSession(k,persistChanges=true){
 if(s.labSession?.game===k&&!s.labSession.suspended)return;
 if(s.labSession?.game!==k)parkSession(false);
 const now=Date.now(),session=s.labSession||s.parkedSessions?.[k];
 if(session){if(session.suspended)session.at+=Math.max(0,now-session.suspended);delete session.suspended;s.labSession=session;if(s.parkedSessions)delete s.parkedSessions[k]}
 else {const l=ledger(),open=k==='blackjack'?l.hand:l.openExtras[k];s.labSession={id:open?.session||crypto.randomUUID(),at:now,game:k,emotion:'Preferisco non dirlo'}}
 if(persistChanges)save();
}
const sessionRows=()=>ledger().rows.filter(r=>r.session===s.labSession?.id&&r.session);
function sessionStats(l=ledger()){
 const rows=l.rows.filter(r=>r.session===s.labSession?.id&&r.session),t=Physics.totals(rows);let expected=0,choiceCost=0,missing=0;
 for(const r of rows){
  const cost=sessionCost(r);choiceCost+=cost||0;if(cost==null||r.partialCost)missing++;
  if(['blackjack','sport','baccarat'].includes(r.game))expected+=(r.unit||r.stake)*optimalRate(r)+(cost||0)+(r.creditCost||0);
  else if(r.expectedReturn!=null)expected+=r.stake-r.expectedReturn;
  else expected+=r.stake*optimalRate(r);
 }
 const current=l.hand;if(current?.session===s.labSession.id)choiceCost+=current.choiceCost||0;
 const coverage=missing?' · '+missing+' giocate con dati incompleti':'';
 const elapsedMs=Math.max(0,(s.labSession.suspended||Date.now())-s.labSession.at);
 return {...t,elapsedMs,incomplete:missing,expectedCents:expected,choiceCost:rows.length&&missing===rows.length&&!choiceCost?'Dati storici insufficienti':money(choiceCost)+coverage,expected:money(expected)+coverage,minutes:Math.floor(elapsedMs/60000)};
}
function sessionPage(k,persistChanges=true){
 if(!s.adult)return agePage();
 activateSession(k,persistChanges);
 queueMicrotask(tickSession);return Theatre.render(k);
}
function mobileObservation(r){
 if(!Theatre.xray()||!r||inMotion||r.session!==s.labSession?.id)return '';
 return '<p class="at-table-note" role="status"><b>'+signed(r.returned-r.stake)+' netti</b> · '+esc(liveMessage(r))+'</p>';
}
function liveMessage(r){
 const rows=sessionRows(),prev=rows.at(-2);
 if(r.events?.length)return eventText(r);
 if(r.game==='roulette'&&rows.length>=6){const tail=rows.slice(-6).map(x=>Physics.color(x.outcome));if(tail.every(c=>c===tail[0])&&tail[0]!=='green')return 'Sei esiti dello stesso colore. Al prossimo giro rosso e nero hanno ancora 18 possibilità su 37 ciascuno.'}
 if(r.returned>0&&r.returned<r.stake)return 'Accredito '+money(r.returned)+' su '+money(r.stake)+' puntati. La perdita effettiva è '+money(r.stake-r.returned)+'.';
 if(raisedAfterLoss(prev,r))return 'La posta è aumentata dopo una perdita. Aumenta anche la somma esposta.';
 return r.reveal||insight(r,rows.slice(0,-1))[1];
}
document.addEventListener('input',e=>{
 const input=e.target;if(input.name!=='stake'&&input.id!=='free-amount')return;
 const unit=Tables.parseMoney(input.value),out=document.querySelector('.current-edge');
 if(out&&unit&&isGame(page)){const last=sessionRows().at(-1);out.textContent=pct(optimalRate({...last,game:page,unit,bet:side}))}
});
function signalOnce(key,title,note){const session=s.labSession;if(!session||session.flags?.includes(key))return;session.flags=[...(session.flags||[]),key];log('signal',title,note,{game:session.game})}
function tickSession(){
 const session=s.labSession;if(!session||session.game!==page||document.hidden||lockRequired(page))return;
 if(LiveLab.xray())LiveLab.refreshRate();
 const realClock=$('#lc-clock');if(realClock)realClock.textContent=new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
 const compactClock=$('#th-compact-clock');if(compactClock&&realClock)compactClock.textContent=realClock.textContent;
 const price=$('#live-price');if(price){const bet=ledger().openExtras.sport;if(bet?.game==='sport'){const quote=currentQuote(bet);price.textContent=(.94/quote.prob).toFixed(2);const cash=$('[data-act="cashextra"]');if(cash)cash.textContent='Cash-out '+(Theatre.xray()?money(quote.offer):LoungeGames.chips(quote.offer))}}
 const min=Math.floor((Date.now()-session.at)/60000),clock=$('#lab-clock');if(clock)clock.textContent=new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+' · '+min+' min al tavolo';
 const hour=new Date().getHours();if(hour<6)signalOnce('night','Sessione notturna','Tra mezzanotte e le sei.');
 const timerEl=$('#th-elapsed');if(timerEl)timerEl.textContent=min+' min';
 if(min>=20){signalOnce('time','Tempo al tavolo','Sono trascorsi almeno venti minuti.');if($('#observation'))$('#observation').textContent='Sono passati '+min+' minuti. Puoi concludere qui la sessione.'}
 const rows=sessionRows(),r=rows.at(-1),p=rows.at(-2);if(raisedAfterLoss(p,r))signalOnce(r.id,'Posta aumentata dopo una perdita',liveMessage(r));
}
let leavingTo='oggi',exitWait=0;
function shouldDebrief(dest){return s.labSession&&dest!==s.labSession.game&&isGame(page)&&!isGame(dest)&&!['laboratorio','aiuto','protezioni'].includes(dest)}
function finishSession(dest){
 if(!s.labSession){closeModal();go(dest);return}
 Theatre.stopAuto();
 if(inMotion){
  const sid=s.labSession.id;clearTimeout(exitWait);
  const finishAfterRound=()=>{if(!s.labSession||s.labSession.id!==sid||!isGame(page))return;if(inMotion){exitWait=setTimeout(finishAfterRound,140);return}finishSession(dest)};
  exitWait=setTimeout(finishAfterRound,140);notify('Il replay si apre al termine della giocata.');return;
 }
 Theatre.beforeExit();leavingTo=dest;
 const t=sessionStats();
 if(typeof Checkin!=='undefined'){openModal('PRIMA DI ANDARE &nbsp;·&nbsp; 20 SECONDI','Com’è andata al tavolo?',Checkin.exit(t,RevealBook.replay(ledger(),s.labSession.id)));return}
 openModal('Debriefing · circa 1 minuto','Cosa porti via dal tavolo?',RevealBook.replay(ledger(),s.labSession.id)+line('Tempo',t.minutes+' min')+line('Totale puntato',money(t.stake))+line('Perdita attesa',t.expected)+line('Costo delle tue scelte',t.choiceCost)+line('Risultato reale',signed(t.net))+(s.labSession.checkin?.feel?.length?'':line('Prima',esc(s.labSession.emotion)))+(typeof Checkin!=='undefined'?Checkin.exit(t):formBox('debrief',field('Cosa provi adesso?','after','','text','required maxlength="120"')+area('Quale segnale hai riconosciuto?','trigger','',true),'Salva nel diario ed esci')));
}
function acceleration(){const last=sessionRows().at(-1);if(!last&&!(page==='roulette'&&ticket.length)){notify('Componi la puntata sul tappeto o completa una prima giocata.');return}
 openModal('Esperimento virtuale','Accelera il tempo',formBox('accelerate',choices('Numero di giocate','count',[1000,10000])+choices('Strategia','strategy',['Posta costante','Raddoppio dopo una perdita'])+(page==='blackjack'?choices('Decisioni sulle carte','play',['Strategia ottimale','Carta sotto 17, poi stai']):page==='poker'?choices('Decisioni sulle carte','play',['Strategia ottimale','Trattieni le posizioni dell’ultima mano']):'')+choices('Al termine del credito','limit',['Nuova sessione di 100 €','Ferma la prova'])+'<p>Confronta una prova individuale con 100 giocatori. Tutti partono da 100 € virtuali, o dalla posta iniziale se è più alta. Le ricariche sono escluse dal risultato.</p>','Simula'));
}
document.addEventListener('submit',async e=>{
 const id=e.target.dataset.flow,v=Object.fromEntries(new FormData(e.target));
 if(id==='extra'){await extraTransaction('start',v);return}
 if(id==='accelerate')runExperiment(v);
 if(id==='beforeemotion'&&s.labSession?.game===page&&!sessionRows().length){s.labSession.emotion=v.emotion;save();closeModal();draw()}
 if(id==='debrief'&&s.labSession){const session=s.labSession,t=sessionStats();log('debrief','Fine sessione · '+gameNames[session.game],t.minutes+' min · Puntato '+money(t.stake)+' · Perdita attesa '+t.expected+' · Risultato '+signed(t.net)+' · Prima: '+session.emotion+' · Dopo: '+v.after+' · Segnale: '+v.trigger,{game:session.game,session:session.id});delete s.labSession;save();closeModal();go(leavingTo)}
 if(id==='refill'){await doRefill(v.emotion||'')}
});


const LOW_CREDIT=500;
function lowCredit(l){let need=LOW_CREDIT;try{need=Math.max(need,page==='video'&&typeof AuroraRoom!=='undefined'?AuroraRoom.selected(l):page==='pioggia'?PioggiaRoom.selected():(stakes[page]||0))}catch(_){}return balance(l)<need}
async function doRefill(emotion){await withLedger(()=>{const l=ledger();if(!s.adult||!lowCredit(l))return;l.credits=[...(l.credits||[]),{date:day(),at:Date.now(),amount:10000,emotion}];persist(l);log('refill','Ricarica virtuale di 100 €',emotion,{game:page})});closeModal();draw()}
const REFILL_FEEL=['Voglio rifarmi','Sono nervoso','Mi sto annoiando','Sono curioso','Tutto tranquillo'];
