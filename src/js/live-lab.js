'use strict';
// Monetary amounts in this module are virtual cents.
const LiveLab=(()=>{
 const names=['Luca','Ada','Nico','Viola','Milo','Lia','Amir','Iris','Tea','Dario','Mina','Leo'];
 const bets=['red','black','even','odd','low','high','d1','d2','d3'];
 let round=null, showAll=false, announced='',settlingId='';
 const xray=()=>typeof Theatre!=='undefined'?Theatre.xray():s.liveXray===true;
 const getLast=(l,k)=>l.rows.filter(r=>r.session===s.labSession?.id&&r.game===k).at(-1);
 const amount=n=>(n/100).toLocaleString('it-IT',{maximumFractionDigits:2});
 function crowd(row){
  if(!Number.isInteger(row?.crowdSeed)||row.game!=='roulette')return [];
  let seed=row.crowdSeed>>>0;
  function next(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  return names.map(name=>{
   const code=next(3)===0?String(next(37)):bets[next(bets.length)];
   const t={...Tables.simple(code),unit:[100,200,500,1000,2000][next(5)]};
   const returned=row.lightning?Tables.lightning.pay([t],row.outcome,row.lightning):Tables.pay(t,row.outcome);
   return {name,bet:t.name,unit:t.unit,returned,net:returned-t.unit};
  });
 }
 const groups=peers=>({won:peers.filter(p=>p.net>0).length,lost:peers.filter(p=>p.net<0).length,even:peers.filter(p=>!p.net).length});
 function breakdown(peers){const g=groups(peers);return g.won+' in guadagno, '+g.lost+' in perdita'+(g.even?', '+g.even+' in pareggio':'')+' su '+peers.length+' posti simulati.'}
 function feed(row){
  const peers=crowd(row),expanded=showAll||xray(),list=expanded?peers:peers.filter(p=>p.net>0);
  const stream=list.map(p=>'<li><i aria-hidden="true">'+p.name[0]+'</i><div><b>'+p.name+'</b> · '+esc(p.bet)+'<small>'+ (p.net>0?'«Ho vinto '+money(p.returned)+'!»':p.net===0?'«Sono in pari.»':'«Ho perso '+money(-p.net)+'.»')+(expanded?' · Netto '+signed(p.net):'')+'</small></div></li>').join('');
  return '<section class="lc-feed" tabindex="-1"><header><div><small>Sala simulata</small><h3>Voci dal tavolo</h3></div><span>12 posti</span></header>'+(peers.length?'<p>'+ (expanded?breakdown(peers):'Il feed mostra soltanto chi ha chiuso il giro in guadagno.')+'</p><ul>'+ (stream||'<li>Nessuna vincita in questo giro.</li>')+'</ul>'+(expanded?'':btn('Mostra anche chi ha perso','lc-feed','ghost')):'<p>Al primo esito vedrai cosa raccontano gli altri posti su questo stesso giro.</p>')+'</section>';
 }
 function observation(id,text,reaction){
  if(!s.labSession)return;
  const session={...s.labSession};
  return withLedger(()=>{const l=ledger();RevealBook.observe(l,session.id,id,text,reaction,session.game);persist(l)}).catch(()=>notify('Il dispositivo non ha salvato questa osservazione.'));
 }
 function timerNote(l,r){
  const paid=l.rows.filter(p=>p.session===r.session&&p.timed).concat(r);
  return 'Il conto alla rovescia riduce il tempo per decidere. Hai aggiunto fiche negli ultimi 3 secondi in '+paid.filter(p=>p.timed?.late>0).length+(paid.filter(p=>p.timed?.late>0).length===1?' giro su ':' giri su ')+paid.length+' giocati con il timer. In questo giro: '+r.timed.late+' aumenti.';
 }
 function visibleLedger(l){
  if(!inMotion||!settlingId||l.rows.at(-1)?.id!==settlingId)return l;
  return {...l,rows:l.rows.filter(r=>r.id!==settlingId)};
 }
 function settle(l,r){
  settlingId=r.id;
  RevealBook.enrich(l,r);
  if(r.game==='roulette'){
   r.crowdSeed=Physics.random(0x1000000);
   const peers=crowd(r);
   RevealBook.add(r,'feed','Il feed in vetrina seleziona soltanto le vincite. Nel tuo giro: '+breakdown(peers));
   if(round?.gameId===r.session){
    r.timed={late:round.late};RevealBook.add(r,'timer',timerNote(l,r));round=null;
   }
   if(r.lightning&&r.straightExposure>0){
    const hist=l.rows.filter(p=>p.session===r.session&&p.lightning).concat(r);
    const straight=hist.reduce((n,p)=>n+(p.straightExposure||0),0);
    RevealBook.add(r,'lightning','Il pieno base paga 29 a 1. In questo giro hai esposto '+money(r.straightExposure)+' sui pieni. La riduzione del premio base vale in media '+money(6*r.straightExposure/37)+' per questo giro; i lampi compensano in media la stessa cifra. Sui pieni della sessione il valore redistribuito è '+money(6*straight/37)+'.');
   }
   const b=l.welcomeBonus;
   if(b&&!b.unlocked&&b.day<=r.date){
    b.progress+=r.stake;
    if(b.progress>=b.target){
     b.unlocked=r.time;l.credits||=[];l.credits.push({date:r.date,at:r.time,amount:b.amount,source:'welcome',row:r.id});
     RevealBook.add(r,'bonus','Hai completato il requisito di '+money(b.target)+' e ricevuto '+money(b.amount)+' di credito virtuale.');
    }
   }
  }
  if(r.behind)RevealBook.add(r,'behind','Hai affidato '+money(r.unit||r.stake)+' al posto simulato. A parità di decisioni e credito il margine resta '+pct(BjStrategy.edge(r.unit||r.stake))+' per posta iniziale. La scelta del posto non cambia le carte.');
 }
 function cancelClock(){
  round=null;
  const count=document.querySelector('#lc-count'),toggle=document.querySelector('[data-act="lc-timer"]'),dock=document.querySelector('.lc-dock-time');
  if(count)count.textContent='10 s';if(toggle)toggle.textContent='Avvia giro con timer';if(dock)dock.hidden=true;
 }
 function chatLine(k,r,seconds){
  if(k!=='roulette')return '';
  if(seconds!=null){
   if(seconds<=3)return 'Lia · «Sta per chiudere. Mi è venuta voglia di aggiungere una fiche.»';
   if(seconds<=6)return 'Milo · «Guardo i numeri usciti. Quale uscirà adesso?»';
   return 'Ada · «Aspetto di vedere dove si ferma la pallina.»';
  }
  const vocal=crowd(r).find(p=>p.net>0);
  if(vocal)return vocal.name+' · «Ho vinto '+money(vocal.returned)+'!»';
  return r?'Lia · «Il giro è finito.»':'Lia · «Seguo questo giro dalla sala.»';
 }
 function stakeChange(before,after){
  if(!round||round.gameId!==s.labSession?.id||before>=after)return;
  const left=round.end-Date.now();
  if(left>0&&left<=3000){round.late++;const count=document.querySelector('#lc-late');if(count)count.textContent='Aumenti negli ultimi tre secondi: '+round.late}
 }
 function cue(host,counter,celebrate=false){if(typeof LiveStage!=='undefined'&&isGame(page))LiveStage.cue(page,{host,counter,xray:xray(),explain:xray(),celebrate})}
 function openWindow(end){if(s.labSession?.game==="roulette")round={gameId:s.labSession.id,end,late:0,studio:true}}
 function endWindow(){if(round?.studio)round=null}
 function tick(){
  if(!round||round.studio)return;
  if(page!=='roulette'||document.hidden||lockRequired(page)||s.labSession?.id!==round.gameId||document.querySelector('#dialog')?.open){cancelClock();return}
  if(inMotion)return;
  const remaining=Math.max(0,Math.ceil((round.end-Date.now())/1000));
  const out=document.querySelector('#lc-count');if(out)out.textContent=remaining?String(remaining):'Chiuse';
  if(remaining===3&&round.last!==3)cue('Ultimi tre secondi.','Puoi lasciare la puntata com’è o far passare il giro.');
  if(remaining!==round.last){
   const dock=document.querySelector('.lc-dock-time'),chat=document.querySelector('[data-lc-chat]');
   if(dock){dock.hidden=false;dock.textContent='Puntate chiuse tra '+remaining+' s'}
   if(chat)chat.textContent=chatLine('roulette',null,remaining);
  }
  round.last=remaining;
  if(!remaining){
   if(Tables.price(ticket)>0){round.closing=true;void transact('new').finally(()=>{if(round?.closing)cancelClock()})}
   else {cancelClock();draw();cue('Puntate chiuse.','Hai lasciato passare il giro. Il saldo è intatto.');observation('timer','Hai osservato il conto alla rovescia fino alla fine.','Nessuna fiche puntata.')}
  }
 }
 function pace(stats){
  const ready=stats.count>0&&stats.elapsedMs>=60000;
  const label=stats.expectedCents<0?'Guadagno atteso all’ora':'Perdita attesa all’ora';
  const value=ready?money(Math.abs(stats.expectedCents)*3600000/stats.elapsedMs)+'/ora':'—';
  let basis;
  if(!stats.count)basis='Dopo la prima giocata conclusa';
  else if(!ready)basis='Disponibile dal primo minuto';
  else basis='Stima su '+stats.count+(stats.count===1?' giocata in ':' giocate in ')+stats.minutes+' min';
  if(ready&&stats.incomplete)basis+=' · dati storici parziali';
  return {label,value,basis,result:signed(stats.net)};
 }
 function paceReadout(stats){
  const p=pace(stats);
  return '<div class="th-finances"><div class="th-expected"><span id="lc-rate-label">'+p.label+'</span><strong id="lc-hour-ev">'+p.value+'</strong><small id="lc-rate-basis">'+p.basis+'</small></div>'+
   '<div class="th-actual"><span>Risultato della sessione</span><strong id="lc-session-result">'+p.result+'</strong></div></div>';
 }
 function readout(l,stats){
  if(!xray())return '';
  const exposure=l.rows.filter(r=>r.session===s.labSession?.id&&r.lightning&&r.straightExposure).reduce((sum,r)=>sum+r.straightExposure,0);
  const elapsed=stats.elapsedMs/3600000;
  return paceReadout(stats)+'<div class="lc-xread"><div><small>Una fiche</small><b>1,00 € virtuale</b></div><div><small>Puntato al tavolo</small><b>'+money(stats.stake)+'</b></div><div><small>Ora reale</small><time id="lc-clock">'+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+'</time></div></div>'+(exposure?'<p class="lc-explain">Pieni fulminei · Riduzione media dei premi base al tuo ritmo: '+(elapsed>=1/60?money(6*exposure/37/elapsed)+'/ora':'disponibile dopo un minuto')+'. I lampi restituiscono in media lo stesso importo. Margine totale 2,70%.</p>':'');
 }
 function refreshRate(){
  const ev=document.querySelector('#lc-hour-ev');
  if(!xray()||!ev||!s.labSession)return;
  const p=pace(sessionStats(visibleLedger(ledger())));
  ev.textContent=p.value;
  document.querySelector('#lc-rate-label').textContent=p.label;
  document.querySelector('#lc-rate-basis').textContent=p.basis;
  document.querySelector('#lc-session-result').textContent=p.result;
 }
 function welcome(l){
  const b=l.welcomeBonus;
  if(b)return '<details class="lc-bonus"><summary>'+ (b.unlocked?'Bonus virtuale sbloccato':'Bonus virtuale in corso')+'</summary><p>Poste roulette conteggiate '+money(Math.min(b.progress,b.target))+' di '+money(b.target)+'. Credito '+money(b.amount)+'.</p></details>';
  return '<details class="lc-bonus"><summary>Offerta simulata · bonus 100% fino a 100 €</summary><p>La sala promette di raddoppiare fino a 100 € del tuo saldo virtuale disponibile. Il bonus entra nel saldo solo dopo avere puntato 35 volte il suo valore alla roulette.</p>'+btn('Svela i requisiti','lc-bonus','ghost')+'</details>';
 }
 function bonusDialog(){
  const l=ledger(),value=Math.min(10000,Math.max(0,balance(l)));
  if(l.welcomeBonus||!value){notify('Per la prova serve del credito virtuale disponibile.');return}
  const cost=value*35/37;
  observation('bonus','Hai aperto le condizioni di un bonus da '+money(value)+'. Il requisito è '+money(35*value)+'.','Hai controllato il costo medio prima di decidere.');
  openModal('Controvoce · promozione simulata','Quanto costa sbloccare il bonus?',line('Bonus promesso',money(value))+line('Puntate necessarie alla roulette',money(value*35))+line('Perdita attesa sul volume richiesto',money(cost))+'<p>Per 100 € di bonus sono 3.500 € di puntate. Al margine di 1/37 la perdita media è 94,59 €. Il risultato della tua sessione può essere diverso. Il bonus e il saldo sono virtuali.</p>'+btn('Prova il requisito simulato','lc-accept:'+value)+' '+btn('Lascia il bonus','lc-decline','ghost'));
 }
 async function acceptBonus(v){
  await withLedger(()=>{const l=ledger(),amount=Math.min(10000,Math.max(0,balance(l)));if(l.welcomeBonus||amount<=0||amount!==Number(v))return;
   l.welcomeBonus={amount,target:amount*35,progress:0,day:day()};RevealBook.observe(l,s.labSession.id,'bonus','Hai accettato '+money(amount)+' subordinati a '+money(amount*35)+' di puntate.','Requisito attivato.',page);persist(l)});
  closeModal();draw();
 }
 function controls(k,l,stats){
  const own=!!round&&k==='roulette'&&round.gameId===s.labSession?.id;
  return '<div class="lc-console"><div class="lc-bar"><div><small>Laboratorio live</small><b>Regia del tavolo</b></div><button type="button" id="lc-xray" role="switch" aria-checked="'+xray()+'" data-act="lc-xray"><i></i> Raggi X <strong>'+ (xray()?'ON':'OFF')+'</strong></button></div>'+readout(l,stats)+(k==='roulette'?'<div class="lc-timer"><div><small>Finestra di puntata</small><b id="lc-count">'+ (own?Math.max(0,Math.ceil((round.end-Date.now())/1000)):'10 s')+'</b></div>'+btn(own?'Annulla il timer':'Avvia giro con timer','lc-timer','ghost')+(own&&xray()?'<small id="lc-late">Aumenti negli ultimi tre secondi: '+round.late+'</small>':'')+'<p>'+(own?'Alla chiusura vengono giocate le fiche sul tappeto.':'Hai 10 secondi per comporre la posta. Senza fiche, il giro passa.')+'</p></div>':'')+'</div>';
 }
 function station(k,html,l,stats){
  // Convert only rendered text nodes in the play area. Labels and receipts retain precise amounts.
  function chips(s){return s.split(/(<[^>]+>)/g).map(p=>p.startsWith('<')?p:p.replace(/([-+]?\d[\d.,]*)[\s\u00a0]*€/g,(_,n)=> n+' fiche'+(xray()?' ('+n+' €)':'')).replace(/^ €$/,' fiche').replace('(€)','(fiche)').replace(/^€$/,'ƒ')).join('')}
  const settled=l.rows.filter(r=>r.game===k&&r.session===s.labSession?.id);
  const latest=settled.at(-1);
  const host=latest?(latest.returned?'Il tabellone annuncia '+amount(latest.returned)+' fiche.':'Il giro è concluso. '+resultLabel(latest)+'.'):undefined;
  const counter=latest?personalLine(latest):'Ogni posta è virtuale. Accendi i Raggi X per seguire il denaro dietro le fiche.';
  const stage=LiveStage.render(k,{host,counter,xray:xray(),explain:xray()&&!!latest});
  const chat=k==='roulette'?'<div class="lc-chat"><b>Chat simulata</b><span data-lc-chat>'+esc(chatLine(k,latest,round?Math.ceil((round.end-Date.now())/1000):null))+'</span>'+btn('Vedi il feed','lc-viewfeed','textbtn')+' '+btn('Vai al tappeto','lc-felt','textbtn')+'</div>':'';
  const board=chips(html).replace('<div class="dock-amount">','<div class="dock-amount"><small class="lc-dock-time" '+(round?'':'hidden')+'>Conto alla rovescia attivo</small>');
  return board.replace(/(<section class="playpanel[^"]*">)/,(_match,heading)=>heading+stage+controls(k,l,stats)+chat)+(k==='roulette'?feed(latest)+welcome(l):'');
 }
 function note(r){
  const preferred=['partial','near','tilt','timer','lightning','behind','reelnear','orbit','progressive','sector','cashout','draw','scratch','lotto','variable','double','sequence','gross','hot','feed'];
  const signal=preferred.map(id=>r.signals?.find(s=>s.id===id)).find(Boolean);
  return signal?.text||liveMessage(r);
 }
 function personalLine(r){
  return note(r)+' Posta '+money(r.stake)+', accredito '+money(r.returned)+', netto '+signed(r.returned-r.stake)+'.';
 }
 function outcome(row){
  if(row?.id===settlingId)settlingId='';
  if(!row||row.game!==page||document.hidden||lockRequired(page)||announced===row.id)return;
  announced=row.id;
  cue(row.returned?'Il tabellone annuncia '+amount(row.returned)+' fiche!':'Giro concluso. '+resultLabel(row)+'.',personalLine(row),row.returned>0);
  if(xray()&&typeof Theatre!=='undefined'&&typeof LiveStage.speak==='function')LiveStage.speak('Controvoce. '+personalLine(row),row.game==='roulette');
  if(s.liveTour?.step==='spin'&&s.liveTour.session===row.session){s.liveTour.step='read';s.liveTour.row=row.id;save();draw()}
 }
 function action(a,v){
  if(round&&!round.studio&&Date.now()>=round.end&&['tile','neighbour','unbet','clearbets','addgroup','double-slip','repeat','sector','wager'].includes(a)){
   tick();return true;
  }
  if(a==='lc-collection'||a==='lc-trick'){const [n,of]=RevealBook.count(ledger());openModal('Laboratorio',n?n+(n===1?' trucco scoperto':' trucchi scoperti')+' su '+of:'I '+of+' trucchi da scoprire',RevealBook.collection(ledger(),v));return true}
  if(a==='lc-replay'){openModal('Laboratorio','Rivedi la sessione',RevealBook.replay(ledger(),v||s.labSession?.id));return true}
  if(a.startsWith('tour-'))return tourAction(a);
  if(!a.startsWith('lc-'))return false;
  if(!s.adult||!isGame(page))return true;
  if(a==='lc-xray'){
   s.liveXray=!xray();save();draw();
   if(xray()){observation('chips','Con i Raggi X hai rivelato il cambio di una fiche in 1 € virtuale.','Hai reso visibile il denaro.');observation('clock','Hai rivelato l’orologio dopo '+sessionStats().minutes+' minuti al tavolo.','Hai controllato il tempo trascorso.')}
  }
  if(a==='lc-timer'&&page==='roulette'&&!inMotion){
   if(round){cancelClock();draw()}else{round={gameId:s.labSession.id,end:Date.now()+10000,late:0};draw();cue('Puntate aperte per dieci secondi.','Guarda se il conto alla rovescia cambia la tua scelta.')}
  }
  if(a==='lc-felt'){const felt=document.querySelector('.table-felt .pick');felt?.scrollIntoView?.({block:'center'});felt?.focus?.({preventScroll:true})}
  if(a==='lc-viewfeed'){const feed=document.querySelector('.lc-feed');feed?.focus?.({preventScroll:true});feed?.scrollIntoView?.({block:'center'})}
  if(a==='lc-feed'&&page==='roulette'){const r=getLast(ledger(),page);if(r){showAll=true;observation('feed','Hai aperto il feed completo. '+breakdown(crowd(r)),'Hai incluso anche chi ha perso.');draw()}}
  if(a==='lc-bonus'&&page==='roulette')bonusDialog();
  if(a==='lc-decline'&&page==='roulette'){observation('bonus','Hai letto il volume richiesto per sbloccare il bonus.','Hai scelto di lasciare il bonus.');closeModal()}
  if(a==='lc-accept'&&page==='roulette')void acceptBonus(v).catch(()=>notify('Il bonus non è stato attivato.'));
  return true;
 }
 function leave(){cancelClock();showAll=false}
 function tourCard(){
  const t=s.liveTour;
  if(t?.done||t?.skip)return '';
  if(!t||t.step==='intro')return '<section class="tour-card"><div><small>Guida interattiva</small><h2>Il tuo primo giro, al rallentatore.</h2><p>Prova una puntata virtuale sul rosso. Poi guarda quanto torna davvero nel saldo.</p></div><div>'+btn('Inizia il giro guidato','tour-start')+' '+btn('Salta la guida','tour-skip','textbtn')+'</div></section>';
  if(page!=='roulette')return '<section class="tour-card">'+btn('Riprendi il giro guidato','tour-start','ghost')+'</section>';
  const texts={bet:['La fiche','Tocca Rosso sul tappeto. Per il giro guidato proponiamo una fiche da 1 €. Puoi cambiare l’importo o scegliere un altro numero.'],spin:['La giocata','Controlla il totale. Premi Gira la ruota quando sei pronto.'],read:['Il conto del giro','Nel pannello Smontaggio confronta la posta, l’accredito e la differenza netta.'],xray:['Dietro la scena','Accendi i Raggi X. Accanto alle fiche compariranno gli euro e potrai vedere l’ora.'],exit:['Cosa porti via','Concludi la sessione per leggere il replay e salvare nel diario un segnale che hai riconosciuto.']};
  const [heading,desc]=texts[t.step]||texts.bet;
  return '<section class="tour-card" id="guided-step"><div><small>Giro guidato · '+ (Object.keys(texts).indexOf(t.step)+1)+' / 5</small><h2>'+heading+'</h2><p>'+desc+'</p></div><div>'+btn(({bet:'Mostra il tappeto',spin:'Mostra il comando',read:'Leggi il mio esito',xray:'Mostra Raggi X',exit:'Concludi e apri il replay'})[t.step]||'Continua','tour-next')+' '+btn('Esci dalla guida','tour-skip','textbtn')+'</div></section>';
 }
 const targets={bet:'[data-act="tile:red"]',spin:'[data-act="wager"],.spin-button',read:'#smontaggio',xray:'#lc-xray',exit:'[data-act="exitgame"]'};
 function spotlight(scroll=false){
  const t=s.liveTour;if(!t||t.done||t.skip||page!=='roulette')return;
  if(!targets[t.step])return;const el=document.querySelector(targets[t.step]);if(!el)return;
  el.classList.add('tour-lit');if(scroll){el.scrollIntoView?.({block:'center',behavior:'auto'});el.focus?.({preventScroll:true})}
 }
 function tourAction(a){
  if(a==='tour-skip'){s.liveTour={skip:true};save();draw();return true}
  if(a==='tour-start'){
   if(!s.adult){go('roulette');return true}
   closeModal();go('roulette');
   s.labSession.studioPhase='xray';s.liveTour={step:ticket.length?'spin':'bet',session:s.labSession.id};
   if(!ticket.length){amountText.roulette='1';stakes.roulette=100}
   save();draw();spotlight(true);return true;
  }
  if(a==='tour-next'){
   const t=s.liveTour;if(!t)return true;
   if(t.step==='read'){spotlight(true);const r=ledger().rows.find(r=>r.id===t.row);if(r)openModal('Il tuo giro guidato','Leggi il movimento del saldo',payoutPanel(r)+btn('Scopri i Raggi X','tour-rays'));return true}
   if(t.step==='exit'){s.liveTour={done:true};save();finishSession('laboratorio');return true}
   spotlight(true);return true;
  }
  if(a==='tour-rays'){closeModal();s.liveTour.step=xray()?'exit':'xray';save();draw();spotlight(true);return true}
  return false;
 }
 function guideStake(before,after){
  stakeChange(before,after);
  if(after>0&&s.liveTour?.step==='bet'&&page==='roulette'){s.liveTour.step='spin';save()}
 }
 function afterDraw(){
  if(s.liveTour?.session===s.labSession?.id&&s.liveTour?.step==='xray'&&xray()){s.liveTour.step='exit';save();queueMicrotask(()=>draw());return}
  spotlight();
 }
 return {openWindow,endWindow,note,visibleLedger,paceReadout,refreshRate,settle,station,controls,feed,crowd,groups,action,tick,outcome,leave,readout,xray,tourCard,afterDraw,guideStake,breakdown};
})();
function liveStakeChange(before,after){LiveLab.guideStake(before,after)}

