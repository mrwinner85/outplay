'use strict';
const ledgerKey='radura.simulazioni.v2';
const gameNames={roulette:'OUTPLAY Roulette',slot:'OUTPLAY Luna d’Oro',blackjack:'OUTPLAY Blackjack',baccarat:'OUTPLAY Baccarat'};
const isGame=k=>Object.hasOwn(gameNames,k);
const money=n=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(n/100);
const signed=n=>(n>0?'+':'')+money(n);
let stakes={roulette:100,slot:200,blackjack:200,baccarat:200},inMotion=false;
function ledger(){
 let l;try{l=JSON.parse(localStorage.getItem(ledgerKey))}catch{}
 l||={rows:[],seen:null};l.openExtras||={};
 if(l.pendingExtra){l.openExtras[l.pendingExtra.game]=l.pendingExtra;delete l.pendingExtra}
 return l;
}
function clearLedger(){localStorage.removeItem(ledgerKey);resetTables()}
const todayRows=()=>ledger().rows.filter(r=>r.date===day());
const gameIcon=(k)=>k==='roulette'?'◉':'▥';
const badge=(s,c='')=>'<span class="badge '+c+'">'+s+'</span>';
function studioHome(){
 const t=Physics.totals(todayRows()),p=s.profile, reason=pauseReminder();

 return LiveLab.tourCard()+lobbyIntro(reason)+extraCatalog()+btn('Collezione dei trucchi smontati','lc-collection','ghost')+
 '<section class="summarypanel"><div class="summaryhead"><div class="tile-icon">'+ic('journal')+'</div><div><h2>Il bilancio di oggi</h2><p>Importi simulati</p></div>'+btn('Vedi movimenti','history','textbtn')+'</div><div class="metrics">'+metric('Puntate',String(t.count))+metric('Totale puntato',money(t.stake))+metric('Totale restituito',money(t.returned))+metric('Risultato netto',signed(t.net),t.net<0?'negative':'accent')+'</div></section>'+
 '<div class="profileline"><div class="tile-icon">'+ic(p?'leaf':'person')+'</div><div><b>'+(p?'Il tuo esercizio di oggi':'Personalizza il tuo percorso')+'</b><p>'+(p?exList[recommended()].name:'PGSI e preferenze per il tuo percorso.')+'</p></div>'+btn(p?'Apri esercizio':'Inizia il questionario',p?'ex:'+recommended():'quiz','ghost')+'</div>'
}
function metric(label,value,cls=''){return '<div class="metric"><span>'+label+'</span><strong class="'+cls+'">'+value+'</strong></div>'}
function wheelColor(n){return {red:'rosso',black:'nero',green:'zero'}[Physics.color(n)]}
function resultLabel(r){if(r.summary)return r.summary;if(isCardGame(r.game))return cardResult(r);return r.game==='roulette'?r.outcome+(r.outcome===0?' · zero':' '+wheelColor(r.outcome)):r.outcome.map(n=>Physics.symbols[n]).join(' · ')}
function gambleDetails(r){
 if(r.explanation)return r.explanation;
 if(isCardGame(r.game))return cardExplanation(r);
 if(r.tickets)return rouletteExplanation(r);
 if(r.game==='roulette'){
  const chance=Object.hasOwn(Physics.names,r.bet)?(r.bet.startsWith('d')?12:18):1;
  return 'Hai scelto '+Physics.betName(r.bet)+'. La tua puntata copriva '+chance+' numer'+(chance===1?'o':'i')+' su 37. '+(r.returned?'Il numero uscito è coperto. Il ritorno lordo è '+r.returned/r.stake+' volte la posta, inclusa la puntata iniziale.':r.outcome===0?'È uscito lo zero, escluso dalla tua selezione. La posta è persa.':'Il numero uscito era fuori dalla tua selezione. La posta è persa.');
 }
 const [a,b,c]=r.outcome;
 if(r.free)return 'Tre lune: '+r.free.length+' giri gratis con vincite ×'+Physics.SLOT.mult+', in tutto '+money(r.returned-(r.lineReturned||0))+'. Succede in media 1 volta su '+Physics.SLOT.moon**3+' giri. Il loro valore medio è già incluso nel margine della slot: li hai pagati con le puntate di prima.';
 if(r.respin!=null)return 'Respin della Luna: il terzo rullo è ripartito. '+(a===c?'Questa volta ha completato il tris, con probabilità 1 su 6.':'Non ha completato il tris: succede 5 volte su 6. La coppia restituisce metà posta.');
 if(a===b&&b===c)return 'Tre '+Physics.symbols[a]+' sulla linea centrale. La tabella paga '+Physics.triples[a]+' volte la posta, puntata inclusa. Questo preciso tris ha probabilità 1 su 216.';
 if(a===b&&r.stake===1)return 'I primi due simboli coincidono. Metà di un centesimo viene arrotondata a un centesimo. La posta è restituita per intero.';
 if(a===b)return 'I primi due simboli coincidono. La regola restituisce metà della posta. L’altra metà è persa: un accredito può nascondere una perdita.';
 return 'La combinazione non paga. Per un ritorno servono due simboli uguali sui primi due rulli oppure un tris sulla linea centrale.';
}
function insight(r,prior){
 if(r.reveal)return ['Al tavolo',r.reveal];
 const delta=r.returned-r.stake,net=Physics.totals([...prior,r]).net;
 if(delta===0)return ['Un pareggio nel bilancio','Sono rientrati esattamente i '+money(r.stake)+' impegnati. Il saldo è identico a prima della mano.'];
 if(r.game==='blackjack')return ['Decisione e risultato','Puoi decidere se chiedere carta o stare. Questa scelta cambia gli esiti possibili, ma le carte future restano sconosciute. Una singola mano non misura la qualità della decisione.'];
 if(r.game==='baccarat')return ['Il richiamo delle serie','La scelta di Punto, Banco o Pareggio stabilisce il pagamento. Una serie passata può attirare l’attenzione, anche se la prossima mano parte da un sabot rimescolato.'];
 if(r.tickets?.some(t=>t.parts.length>1))return ['La sensazione di coprire il tavolo','Una chiamata distribuisce più fiches in un solo gesto. Tutte concorrono al costo di '+money(r.stake)+', anche quando solo una combinazione paga.'];
 if(r.game==='slot'&&r.returned>0&&delta<0)return ['Un accredito che sembra una vincita','Vedere comparire '+money(r.returned)+' può sembrare un premio. Il confronto con i '+money(r.stake)+' puntati mostra la perdita di '+money(-delta)+'.'];
 if(delta>0){
  if(net<0)return ['L’ultima vincita cattura l’attenzione','Questa mano aggiunge '+money(delta)+', ma il bilancio di oggi resta sotto di '+money(-net)+'. Ricordare solo l’ultimo esito può far sembrare conveniente l’intera sessione.'];
  return ['Il premio imprevedibile','Questa volta la vincita è reale nel saldo simulato. Un premio che arriva ogni tanto può invogliare a ripetere il gesto. Il prossimo giro avrà le stesse probabilità.'];
 }
 if(r.game==='slot'&&new Set(r.outcome).size===2)return ['La sensazione di esserci andato vicino','Due simboli uguali possono catturare lo sguardo. Nessun rullo conserva quel risultato: la probabilità di un tris al prossimo giro resta 1 su 36.'];
 const last=prior.at(-1);
 if(last&&last.returned<last.stake)return ['Il richiamo del recupero','Dopo due perdite può comparire il pensiero «mi rifaccio». Una puntata nuova espone un’altra somma: ciò che hai perso non alza la probabilità di vincere.'];
 if(r.game==='roulette'&&r.outcome===0)return ['Il costo dello zero','Lo zero è una casella in più. Una puntata sul rosso copre 18 numeri su 37 e restituisce il doppio quando vince. Questa asimmetria crea il margine del banco.'];
 if(r.game==='roulette')return ['L’idea che la ruota ricordi','Un colore o un numero appena uscito può orientare la scelta successiva. Ogni giro ricomincia dalle stesse 37 possibilità, indipendentemente da quello precedente.'];
 return ['L’attesa del prossimo giro','Il momento di attesa può spostare l’attenzione dalla posta persa a ciò che potrebbe uscire. Nessuno dei tre rulli tiene memoria della perdita.'];
}
function economicEffect(r){if(extraGames[r.game])return rateText(r);
 if(isCardGame(r.game))return r.game==='blackjack'?'La resa del blackjack dipende dalle regole e dalle decisioni prese. Questa mano ha modificato il saldo di '+signed(r.returned-r.stake)+'.':'Il pagamento dipende dal lato scelto. La commissione del Banco è già inclusa nel ritorno mostrato.';
 const rate=r.game==='roulette'?1/37:1-(186*r.stake+30*Math.round(r.stake/2))/(216*r.stake);
 return 'Perdita media teorica su questa posta: '+money(r.stake*rate)+' ('+((rate*100).toFixed(2)).replace('.',',')+'%). È una media su molte giocate; il risultato di questo giro è '+signed(r.returned-r.stake)+'.';
}
function report(r,rows){
 const index=rows.findIndex(x=>x.id===r.id),prev=rows.slice(0,index),before=Physics.totals(prev).net,delta=r.returned-r.stake,[title,body]=insight(r,prev);
 return payoutPanel(r)+'<div class="accountlines">'+ line('Saldo prima e dopo',money(capital(r.date,r.time)+before-(ledger().credits||[]).filter(c=>c.row===r.id).reduce((total,c)=>total+c.amount,0))+' → '+money(capital(r.date,r.time)+before+delta))+line('Bilancio netto di oggi',signed(before+delta))+(sessionCost(r)!=null?line('Costo atteso delle scelte in questa giocata',money(sessionCost(r))):'')+'</div><h3>Come si è formato l’esito</h3><p>'+esc(gambleDetails(r))+'</p>'+(r.tickets?ticketReceipt(r):'')+'<div class="mechanism"><b>'+title+'</b><p>'+esc(body)+'</p></div><p class="note">'+esc(economicEffect(r))+'</p>'+(sensoryNote(r)?'<details class="sensory"><summary>Smonta la scena</summary><p>'+sensoryNote(r)+'</p></details>':'');
}
function line(label,value){return '<div><span>'+label+'</span><b>'+value+'</b></div>'}
const reactions=['Mi fermerei qui','Vorrei recuperare','Ritenterei per curiosità','Vorrei ripetere la vincita'];
function reflectionBox(r){
 const texts=['Puoi uscire ora. Il registro conserva la puntata e il bilancio di oggi.','Una nuova puntata aggiunge una nuova posta a rischio. Puoi scegliere di lasciare il bilancio così com’è.','Puoi osservare la curiosità senza fare un altro giro. La distribuzione dei risultati resterà la stessa.','La vincita precedente è già compresa nel saldo. La puoi conservare nel bilancio chiudendo il tavolo.'];
 return '<details class="reflect" '+(r.reaction!=null?'open':'')+'><summary>Qual è il tuo primo pensiero?</summary><div class="reaction-list">'+reactions.map((x,i)=>'<button data-act="reaction:'+r.id+','+i+'" aria-pressed="'+(r.reaction===i)+'">'+x+'</button>').join('')+'</div>'+(r.reaction!=null?'<p>'+texts[r.reaction]+'</p>':'')+'</details>';
}
let lastOfferedReport='';
function offerUnreadReport(){
 if(lockRequired(page)||!s.adult||inMotion||!isGame(page)||document.hidden||$('#dialog').open)return;
 const l=ledger(),r=l.rows.at(-1);
 if(r&&r.date===day()&&r.game===page&&needsReview(l,r)&&r.id!==lastOfferedReport)showReport(r.id);
}
function showReport(id){
 const all=ledger().rows,r=all.find(x=>x.id===id);if(!r)return;
 lastOfferedReport=id;
 const rows=all.filter(x=>x.date===r.date),count=rows.findIndex(x=>x.id===id)+1,t=Physics.totals(rows.slice(0,count));
 let sequence='';
 if(count>=3)sequence='<p class="sequence">In '+count+' puntate hai mosso '+money(t.stake)+' e ricevuto '+money(t.returned)+'. Rispetto al credito assegnato hai '+money(Math.abs(t.net))+(t.net<0?' in meno.':t.net>0?' in più.':' di differenza.')+'</p>';
 openModal(gameNames[r.game]+' · puntata '+count,(capital(r.date,r.time)+t.net===0?'Bancarotta simulata':payoutHeadline(r)),(capital(r.date,r.time)+t.net===0?bankruptNote(r):'')+(r.events?.length?'<p class="key-event">'+esc(eventText(r))+'</p>':'')+(r.signals?.length?'<section class="mechanism"><b>Controvoce</b><p>'+esc(LiveLab.note(r))+'</p></section>':'')+report(r,rows)+sequence+reflectionBox(r)+'<div class="buttons">'+btn('Ho letto','ack:'+r.id)+btn('Esci dal tavolo','leavebet:'+r.id,'ghost')+'</div>');
 $('#modal .x').dataset.act='ack:'+r.id;
}
async function recordReaction(value){
 const [id,index]=value.split(',');
 if(!reactions[+index])return;
 try{await withLedger(()=>{const l=ledger(),r=l.rows.find(x=>x.id===id);if(!r)return;r.reaction=+index;localStorage.setItem(ledgerKey,JSON.stringify(l))});showReport(id);document.querySelector('[data-act="reaction:'+value+'"]')?.focus()}catch{notify('Riflessione non salvata.')}
}
function showHistory(){
 const rows=ledger().rows.slice().reverse(),total=Physics.totals(rows);
 openModal('Registro virtuale','Tutte le puntate','<p class="dialogtext">Risultato netto dall’inizio: <b>'+signed(total.net)+'</b>.</p>'+(rows.length?rows.map(r=>'<button class="historyrow" data-act="report:'+r.id+'"><span>'+gameNames[r.game]+'<small>'+new Date(r.time).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · puntata '+money(r.stake)+'</small></span><b>'+signed(r.returned-r.stake)+'</b></button>').join(''):'<p>Le puntate compariranno qui dopo la prima simulazione.</p>'));
}
function rules(k){
 if(k==='pioggia'){PioggiaRoom.rules();return}
 if(extraGames[k]){cabinetRules(k);return}
 if(k!=='slot'){tableRules(k);return}
 openModal('Regole del simulatore',gameNames[k],'<p class="dialogtext">Ogni rullo estrae uno dei sei simboli con la stessa probabilità. Le 216 combinazioni sono equiprobabili. Paga solo la linea centrale.</p><div class="accountlines">'+Physics.symbols.map((v,i)=>line('Tris di '+v,Physics.triples[i]+'×')).join('')+line('Primi due uguali, terzo diverso','0,5×')+line('Altri esiti','0×')+'</div><p>Le cifre indicano il ritorno lordo. Su 216 combinazioni, 6 danno un tris e 30 restituiscono metà posta.</p><div class="accountlines">'+line('Respin della Luna','Con due simboli uguali sui primi rulli, 1 volta su '+Physics.SLOT.respin+' il terzo rullo gira di nuovo')+line('Tre Lune (una per rullo, fuori linea)',Physics.SLOT.free+' giri gratis con vincite ×'+Physics.SLOT.mult+' · 1 volta su '+Physics.SLOT.moon**3)+'</div><p>Il valore medio di respin e giri gratis è già compreso nel ritorno medio qui sotto. I ritorni sono arrotondati al centesimo.</p>'+line('Ritorno medio sulla posta selezionata',pct(1-rateFor({game:k,unit:Tables.parseMoney(amountText[k])||stakes[k]})))+btn('Torna al tavolo','close'));
}
async function withLedger(f){
 if(navigator.locks){return navigator.locks.request(ledgerKey,f)}
 return f();
}
async function acknowledge(id,exit){
 try{await withLedger(()=>{const l=ledger();if(l.rows.at(-1)?.id===id){l.seen=id;localStorage.setItem(ledgerKey,JSON.stringify(l))}});closeModal();if(exit)go('laboratorio');else draw()}catch{notify('Impossibile registrare la lettura.')}
}
function handleStudio(a,v){
 if(tableAction(a,v))return true;
 switch(a){
 case 'table':go(v);break;
 case 'rules':rules(v);break;
 case 'report':showReport(v);break;
 case 'ack':void acknowledge(v,false);break;
 case 'leavebet':void acknowledge(v,true);break;
 case 'reaction':void recordReaction(v);break;
 case 'exitgame':closeModal();go('laboratorio');break;
 case 'history':showHistory();break;
 default:return false;
 }
 return true;
}

document.querySelector('#dialog').addEventListener('cancel',e=>{const action=document.querySelector('#modal .x')?.dataset.act;if(action?.startsWith('ack:')){e.preventDefault();void acknowledge(action.slice(4),false)}});
