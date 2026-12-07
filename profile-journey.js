'use strict';
const ProfileJourney=(()=>{
 const playerSteps=['role','hours','spend','game','triggers','goal','prediction','profile'];
 const familySteps=['role','concern','moment','boundary','triggers','support','phrase','profile'];
 const signals={
  evening:'La sera in solitudine',conflict:'Dopo una discussione',pay:'Dopo lo stipendio',
  loss:'Dopo una perdita',win:'Dopo una vincita',ping:'Quando arriva una notifica',
  quiet:'Nei tempi vuoti',match:'Durante una partita',debt:'Una richiesta di denaro',
  hidden:'Una spesa inspiegata',withdraw:'Quando si isola',talk:'Quando parliamo di gioco'
 };
 const gameInfo={
  video:['Aurora · Video slot','Tre linee possono accreditare qualcosa anche quando il saldo scende.'],
  roulette:['Roulette','I numeri recenti restano sullo schermo. Il prossimo giro conserva le stesse probabilità.'],
  blackjack:['Blackjack','Una decisione ben giocata può comunque chiudersi in perdita.'],
  scratch:['Gratta e vinci','Scoprire i simboli uno alla volta prolunga l’attesa di un esito già fissato.'],
  lotto:['10eLotto rapido','Vedere il proprio numero vicino a uno estratto rende memorabile anche una perdita.'],
  poker:['Videopoker','La scelta delle carte cambia il ritorno, ma anche il cambio migliore ha un costo medio.'],
  sport:['Sport live','La quota cambia mentre decidi. La fretta rende meno evidente il costo del cash-out.'],
  slot:['Slot classica','Due simboli uguali attirano lo sguardo anche quando il ritorno è inferiore alla posta.'],
  baccarat:['Baccarat','Le sequenze sul tabellone invitano a cercare uno schema. La fila precedente non decide la mano.']
 };
 function options(pairs){return pairs.map(([id,label])=>({id,label}))}
 function labels(pairs){return options(pairs.map(x=>[String(x),String(x)]))}
 const fmt=n=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:1,useGrouping:'always'});
 const euros=n=>Number(n).toLocaleString('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:2});
 const nice=x=>x==='none'?'Non lo so ancora':signals[x]||'';
 const byGame=()=>({...gameInfo,...(typeof gameNames!=='undefined'?Object.fromEntries(Object.entries(gameNames).filter(([k])=>!(k in gameInfo)).map(([k,n])=>[k,[n,'La successione degli esiti può far sembrare prevedibile una ruota casuale.']])):{})});
 const steps=j=>j.answers.role==='family'?familySteps:playerSteps;
 function defaults(){return {version:1,active:true,step:0,revealed:false,answers:{},signals:[]}}
 function get(){
  let j=s.journey;if(!j||j.version!==1||!j.answers||typeof j.answers!=='object')j=s.journey=defaults();
  j.step=Number.isInteger(j.step)&&j.step>=0&&j.step<=7?j.step:0;
  j.signals=Array.isArray(j.signals)?[...new Set(j.signals.filter(k=>Object.hasOwn(signals,k)))].slice(0,3):[];
  return j
 }
 function signalOptions(j){
  const a=j.answers;let order;
  if(a.role==='family')order=a.concern==='money'?['debt','hidden','conflict','pay','withdraw','talk','evening']:['withdraw','talk','conflict','evening','debt','hidden','pay'];
  else order=[...(a.game==='sport'?['match']:a.game==='video'||a.game==='slot'?['win','quiet']:a.game==='roulette'?['loss','win']:[]),'evening','conflict','pay','loss','win','ping','quiet'];
  return [...new Set(order)];
 }
 function question(j,key){const a=j.answers;
  switch(key){
  case 'role':return ['Da quale parte inizi?','Scegli chi racconta questa storia.',options([['player','Gioco io'],['family','Sono un familiare']])];
  case 'hours':return ['Quante ore giochi in una settimana tipica?','Tocca la stima più vicina.',options([0,1,4,8,15,30].map(n=>[String(n),n===1?'1 ora':n+' ore']).concat([['skip','Preferisco saltare']]))];
  case 'spend':return ['Quanto ti costa il gioco in un mese?',Number(a.hours)>=8?'Pensa al denaro uscito in una settimana intensa e in una più tranquilla.':'Considera quanto versi meno quanto ritiri. Scegli la cifra più vicina.',options([0,50,100,250,400,800,1500].map(n=>[String(n),fmt(n)+' €']).concat([['skip','Non saprei']]))];
  case 'game':return ['Quali giochi ti richiamano?','Puoi sceglierne quanti vuoi. Vedrai il margine della versione simulata di OUTPLAY per ciascuno.',options([...Object.entries(byGame()).map(([k,v])=>[k,v[0]]),['skip','Non ne ho uno']])];
  case 'triggers':return [a.role==='family'?'Quando ti sembra più difficile parlarne?':'Quando arriva la voglia?','Scegli fino a tre momenti, nell’ordine che senti tuo.',options(signalOptions(j).map(k=>[k,signals[k]]))];
  case 'goal':return [j.signals.includes('loss')?'Dopo una perdita, cosa vuoi riuscire a fare?':'Che cambiamento vuoi provare?', 'La prima tappa si adatterà alla tua scelta.',options([['stop','Smettere di giocare'],['reduce','Ridurre il gioco'],['observe','Capire cosa mi succede']])];
  case 'prediction':{const g=simGames(j),names=g.map(x=>short[x]);return ['Entri con 100 €. Quanto rimane dopo un’ora?',(g.length>1?'Un’ora divisa tra '+listIt(names):'Un’ora di '+names[0])+', 1 € a giocata, al ritmo reale di un casinò online: '+g.map(x=>Math.round(pace[x]/g.length)+' giocate di '+short[x]).join(', ')+'. Se il saldo finisce prima, la prova si ferma.',[]]}
  case 'concern':return ['Che cosa ti ha portato qui?','Partiamo da un fatto che hai osservato.',options([['money','Spese che non capisco'],['silence','È difficile parlarne'],['time','Il tempo che manca'],['help','Vorrei capire come aiutare']])];
  case 'moment':return [a.concern==='money'?'Quando emergono i dubbi sulle spese?':'Quando riesci a trovare spazio per parlarne?', 'Scegli la situazione più vicina a te.',options([['alone','Quando siamo soli'],['bill','All’arrivo di una spesa'],['fight','Durante una discussione'],['never','Non ho trovato il momento']])];
  case 'boundary':return [a.concern==='money'?'Quale confine sui soldi vuoi proteggere?':'Quale spazio vuoi proteggere per primo?','È una tua decisione.',options([['bills','Le spese essenziali'],['sleep','Il mio riposo'],['space','Il tempo per me'],['trust','Un dialogo tranquillo']])];
  case 'support':return ['Chi può sostenerti nel primo passo?','Puoi chiedere aiuto anche come familiare.',options([['person','Una persona di fiducia'],['service','Un servizio del territorio'],['group','Altri familiari'],['alone','Non l’ho ancora deciso']])];
  case 'phrase':return ['Come inizieresti la conversazione?',a.concern==='money'?'C’è una spesa che non capisci. Immagina un momento tranquillo.':'Hai notato che il gioco occupa tempo. Immagina di avere un minuto insieme.',options([['fact','«Ho notato una cosa. Possiamo parlarne?»'],['promise','«Promettimi che smetti oggi.»'],['pay','«Se vuoi ci penso io questa volta.»']])];
  }
 }
 // One hour at 1 € a round, split evenly among the games the player chose.
 // Rounds per hour follow each game's real pace.
 const pace={video:120,slot:120,poker:120,roulette:50,blackjack:60,baccarat:60,scratch:60,orbita:60,lotto:12};
 const short={video:'video slot',slot:'slot',poker:'videopoker',roulette:'roulette',blackjack:'blackjack',baccarat:'baccarat',scratch:'gratta e vinci',orbita:'ruota',lotto:'10eLotto'};
 function simGames(j){const g=(j.answers?.games||[j.answers?.game]).filter(x=>pace[x]);return g.length?g:['video']}
 const listIt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
 function oneRound(game,wallet,pot){
  if(game==='video'){const t=auroraSpin(100,pot,false);let back=t.returned,np=t.nextPot,free=0;if(t.freeNext){const g=auroraSpin(100,np,true);np=g.nextPot;back+=g.returned;free=1}return {back,pot:np,free,cost:100}}
  const cfg={game,unit:100,count:1,initial:wallet,stop:true,raise:false,pot,bet:'bank',policy:'best',payments:Array.from({length:37},(_,n)=>n&&Physics.color(n)==='red'?200:0)};
  const r=experimentPath(cfg);return {back:r.net+r.total,pot,free:r.freeSpins||0,cost:r.total}
 }
 function forecast(j){
  const games=simGames(j);let wallet=10000,pot=seedPot,paid=0,free=0,staked=0;const points=[wallet],per={};
  const plan=games.flatMap(g=>Array(Math.round(pace[g]/games.length)).fill(g));
  // interleave so the chart mixes the games like a real evening
  for(let i=plan.length-1;i>0;i--){const k=Physics.random(i+1);[plan[i],plan[k]]=[plan[k],plan[i]]}
  for(const g of plan){if(wallet<100)break;const r=oneRound(g,wallet,pot);if(r.cost>wallet)break;wallet+=r.back-r.cost;pot=r.pot;free+=r.free;paid++;staked+=r.cost;per[g]=(per[g]||0)+1;points.push(wallet)}
  const rate=staked?games.reduce((a,g)=>a+(per[g]||0)*rateFor({game:g,unit:100,stake:100,bet:'bank'}),0)/Math.max(1,paid):0;
  return {points,paid,free,wallet,staked,games,per,rate,planned:plan.length}
 }
 function chart(r){
  const points=r.points,top=Math.max(10000,...points),w=500,h=102;
  const y=n=>(h-10-(h-20)*n/top).toFixed(1);
  const line=points.map((n,i)=>(6+(w-12)*i/Math.max(1,r.planned||120)).toFixed(1)+','+y(n)).join(' ');
  return '<svg class="journey-chart" viewBox="0 0 500 102" role="img" aria-label="Andamento della simulazione. Da 100 euro a '+esc(euros(r.wallet/100))+'"><line x1="0" y1="'+y(10000)+'" x2="500" y2="'+y(10000)+'"/><polyline pathLength="1" points="'+line+'"/></svg>';
 }
 function reveal(j,key){
  const a=j.answers,v=a[key],chosen=(question(j,key)?.[2]||[]).find(x=>x.id===v)?.label||'';
  switch(key){
  case 'role':return v==='family'?['Il tuo spazio','Qui parti da ciò che osservi e dai confini che desideri proteggere.']:['Il tuo punto di vista','Guarderemo insieme il tempo, il denaro e i momenti in cui il gioco ti richiama.'];
  case 'hours':return v==='skip'?['Possiamo scoprirlo','Nel Laboratorio potrai confrontare la tua stima del tempo con la durata misurata.']:[fmt(Number(v)*52/24)+' giorni','A '+v+' ore a settimana sono '+fmt(Number(v)*52)+' ore all’anno, contando 52 settimane.'];
  case 'spend':return v==='skip'?['Un dato da ritrovare','La sezione Soldi permette di aggiornare la cifra quando avrai controllato le spese.']:[fmt(Number(v)*12)+' €','In un anno, con la tua stima mensile. In cinque anni diventano '+fmt(Number(v)*60)+' €: quale progetto avresti voglia di finanziare?'];
  case 'game':{const list=(a.games||[]).filter(g=>g!=='skip'&&byGame()[g]);
   if(list.length>1){const rows=list.map(g=>{const r=optimalRate({game:g,unit:100,stake:100});return {g,r}}).sort((x,y)=>(Number.isFinite(y.r)?y.r:-1)-(Number.isFinite(x.r)?x.r:-1));
    return [list.length+' giochi','Ogni gioco ha il suo margine: su ogni euro puntato, in media, il banco trattiene questa quota. Giocarne più di uno non lo riduce, lo somma nel tempo.','<ul class="journey-games">'+rows.map(({g,r})=>'<li><span>'+esc(byGame()[g][0])+'</span><b>'+(Number.isFinite(r)?pct(r):'—')+'</b><small>'+esc(byGame()[g][1])+'</small></li>').join('')+'</ul>']}
   if(list.length===1&&v!==list[0])return reveal({...j,answers:{...a,game:list[0],games:undefined}},key);
   if(v==='skip')return ['Scegli con calma','Nel Laboratorio ogni tavolo mostra il proprio margine.'];const rate=optimalRate({game:v,unit:100,stake:100});return [Number.isFinite(rate)?pct(rate):byGame()[v]?.[0]||'Il tuo gioco',(Number.isFinite(rate)?'Margine teorico di '+byGame()[v][0]+' a 1 € per puntata iniziale, con le migliori decisioni consentite. ':'')+(byGame()[v]?.[1]||'')]}
  case 'triggers':return j.signals.length?[signals[j.signals[0]],'Il primo momento che hai scelto. '+(j.signals.length>1?'Gli altri ti aspettano sulla tua carta.':'Potrai aggiungerne altri quando li riconoscerai.')]:['Uno spazio aperto','Puoi aggiungere un momento anche più avanti.'];
  case 'goal':return [({stop:'Una pausa',reduce:'Un limite',observe:'Una domanda'})[v],({stop:'Scegli prima del prossimo impulso un gesto concreto per interrompere il gioco.',reduce:'Decidi quale spesa vuoi proteggere prima di aprire un tavolo.',observe:'Al prossimo richiamo, prova a riconoscere cosa è successo nei cinque minuti precedenti.'})[v]];
  case 'prediction':{if(!j.sim)return ['La prova può aspettare','Come primo passo puoi usare gli esercizi e la mappa dei tuoi momenti.'];const m=j.sim,g=m.games||['video'],names=g.map(x=>short[x]),rate=m.rate??auroraRate(100),staked=m.staked??m.paid*100;
   return [euros(m.wallet/100),'Avevi previsto '+euros(Number(v))+'. In un’ora di '+listIt(names)+' hai fatto '+m.paid+' giocate'+(m.free?' (più '+(m.free===1?'un giro gratis':m.free+' giri gratis')+')':'')+' e puntato '+euros(staked/100)+' in tutto: il tuo stesso denaro rigirato più volte. '+(m.paid<(m.planned||120)?'Il saldo è finito prima dell’ora. ':'')+'Una singola ora può anche chiudersi in attivo, ma '+(g.length>1?'questi giochi trattengono':'questo gioco trattiene')+' in media '+pct(rate)+' di ogni euro puntato: la perdita attesa di un’ora così è '+euros(staked*rate/100)+', e si ripete ogni volta che torni.',chart(m)]}
  case 'concern':return [chosen,({money:'Una singola transazione è un fatto concreto da cui partire, senza dover spiegare ogni comportamento.',silence:'Puoi preparare una frase breve e scegliere un momento tranquillo.',time:'Un impegno mancato può essere più facile da raccontare di una stima generica delle ore.',help:'Puoi chiedere un confronto anche per te, a prescindere dalle scelte dell’altra persona.'})[v]];
  case 'moment':return [chosen,({alone:'Scegli dieci minuti in cui entrambi possiate lasciare il telefono da parte.',bill:'Puoi annotare la spesa e parlarne quando avrete il tempo per ascoltarvi.',fight:'Se i toni salgono, puoi rimandare il confronto a un momento più calmo.',never:'Un primo colloquio con qualcuno di fiducia può aiutarti a scegliere quando iniziare.'})[v]];
  case 'boundary':return [chosen,({bills:'Annota la prossima scadenza condivisa e chi se ne occuperà.',sleep:'Puoi concordare un momento diurno per le conversazioni difficili.',space:'Scegli un impegno tuo che vuoi mantenere questa settimana.',trust:'Parti da una cosa che hai visto e da come ti sei sentito.'})[v]];
  case 'support':return [chosen,({person:'Prepara una frase semplice per chiedere ascolto.',service:'Il SerD della tua ASL riceve anche i familiari.',group:'Gam-Anon offre gruppi di auto-aiuto per i familiari.',alone:'Nell’area Familiari trovi contatti da consultare quando ti va.'})[v]];
  case 'phrase':return [v==='fact'?'Un fatto, una domanda':v==='promise'?'Una promessa pesa':'Un confine sui soldi',v==='fact'?'Hai lasciato spazio a una risposta. Puoi aggiungere come ti sei sentito.':v==='promise'?'Una richiesta immediata può lasciare poco spazio al racconto. Prova con «Ho notato un cambiamento, come stai?»':'Coprire un debito può esporti ad altre richieste. Puoi offrire ascolto e cercare insieme un aiuto indipendente.'];
  }
 }
 function persona(j){const a=j.answers,first=j.signals[0];
  if(a.role==='family')return {name:({money:'Chi protegge i confini',time:'Chi ritrova il tempo',silence:'Chi apre il dialogo',help:'Chi cammina accanto'})[a.concern]||'Chi cammina accanto',title:a.boundary==='bills'?'Proteggere le spese di casa':'Preparare una conversazione',route:a.boundary==='bills'?'soldi':'famiglia'};
  if(first==='loss')return {name:'Chi cerca il recupero',title:'Riconoscere la rincorsa',route:'mappa'};
  if(a.goal==='reduce')return {name:'Chi cerca la misura',title:'Proteggere una spesa concreta',route:'soldi'};
  if(first==='evening')return {name:'Chi si ferma la sera',title:'Preparare il prossimo momento serale',route:'protezioni'};
  if(['poker','blackjack','sport','roulette'].includes(a.game))return {name:'Lo Stratega',title:'Misurare il margine del banco',route:'capitoli'};
  if(['win','quiet','ping'].includes(first))return {name:'Chi segue la scintilla',title:'Riconoscere ciò che innesca la voglia',route:'mappa'};
  return {name:'Chi cambia passo',title:'Preparare la prima pausa',route:'esercizi'};
 }
 function cardHTML(j){const p=persona(j);return '<div class="journey-id"><div class="journey-foil" aria-hidden="true"></div><small>OUTPLAY &nbsp;/&nbsp; '+(j.answers.role==='family'?'FAMILIARI':'PROFILO DI GIOCO')+'</small><strong>'+esc(p.name)+'</strong><div class="journey-tags">'+(j.signals.length?j.signals.map(id=>'<span>'+esc(nice(id))+'</span>').join(''):'<span>Momenti ancora da esplorare</span>')+'</div><p>Il tuo primo passo<br><b>'+esc(p.title)+'</b></p></div>'}
 function persist(j){s.journey=j;save()}
 function pick(j,key,value,custom=false){if(key==='triggers'||key==='game'||key==='profile'||key==='prediction')return;const opts=question(j,key)[2];if(!opts.some(o=>o.id===value)&&!(custom&&['hours','spend'].includes(key)&&/^\d+$/.test(value)&&Number(value)<=(key==='hours'?168:20000)))return;
  if(key==='role'&&j.answers.role&&j.answers.role!==value){j.answers={};j.signals=[];delete j.sim}
  j.answers[key]=value;j.adjusting=false;j.revealed=true;persist(j);show()}
 function finish(j){j.active=false;j.complete=true;s.role=j.answers.role;s.introduced=true;
  if(s.role==='player'){const a=j.answers,p={...(s.prefs||{})};const goal={stop:'Smettere',reduce:'Ridurre',observe:'Capire i miei meccanismi'}[a.goal];
   if(goal)p.goal=goal;const gl=(a.games||[a.game]).filter(g=>g&&g!=='skip'&&byGame()[g]);if(gl.length)p.games=gl.map(g=>byGame()[g][0]).join(' · ');
   if(j.signals.length)p.risk=j.signals.map(k=>signals[k]).join(' · ');
   p.lab=p.lab||'Esercizi';s.prefs=p;
   if(a.spend!==undefined&&a.spend!=='skip')s.monthly=Number(a.spend);
   s.profile=[...(s.profile||[0,0,3,0])];const hints={conflict:0,quiet:1,evening:2,ping:3};if(Object.hasOwn(hints,j.signals[0]))s.profile[1]=hints[j.signals[0]];if(a.goal==='reduce')s.profile[0]=3;else if(a.goal==='stop')s.profile[0]=0;
  }s.journeyCard={answers:{...j.answers},signals:[...j.signals]};persist(j)}
 function profilePanel(){
  const j=s.journey,completed=j?.complete?j:s.journeyCard;
  return card(completed?'La tua carta OUTPLAY':'Il tuo profilo in otto passi',completed?cardHTML(completed)+'<div class="buttons">'+btn('Apri la mia carta','journeycard')+' '+btn(j?.complete?'Aggiorna le risposte':'Riprendi le modifiche',j?.complete?'journeyedit':'journeyopen','ghost')+'</div>':'<p>Tempo, abitudini e momenti che contano per te.</p>'+btn(j?.answers?.role?'Riprendi il percorso':'Inizia il percorso','journeyopen'))
 }
 function renderCard(j){return cardHTML(j)+'<p class="journey-note">La carta raccoglie le tue risposte. Puoi cambiarle dal profilo.</p><div class="journey-actions">'+btn('Apri il mio primo passo','nav:'+persona(j).route)+' '+btn('Condividi la carta','journeyshare','ghost')+(j.answers.role==='player'?' '+btn('Questionario PGSI','pgsi','ghost'):'')+' '+btn('Aggiorna le risposte','journeyedit','textbtn')+'</div>'}
 function open(j,heading,body){const count=8,step=Math.max(0,Math.min(j.step,7));const progress='<div class="journey-track" aria-label="Passo '+(step+1)+' di 8">'+Array.from({length:count},(_,i)=>'<i class="'+(i<=step?'is-done':'')+'"></i>').join('')+'</div>';
  openModal('OUTPLAY &nbsp; / &nbsp; '+(j.answers.role==='family'?'PERCORSO FAMILIARI':'PERCORSO PERSONALE')+' &nbsp; · &nbsp; '+(step+1)+' DI 8',esc(heading),'<section class="profile-journey">'+progress+body+'</section>');
  $('#modal-title')?.setAttribute('tabindex','-1');$('#modal-title')?.focus();
 }
 function show(){const j=get(),key=steps(j)[j.step];if(key==='profile'){if(!j.complete||j.active)finish(j);open(j,j.answers.role==='family'?'Il tuo profilo di sostegno':'Il tuo profilo di gioco',renderCard(j));return}
  const [heading,sub,opts]=question(j,key);
  const skip=btn('Riprendi più tardi','journeypause','textbtn')+' '+btn('Vai al Laboratorio','journeylab','textbtn');
  if(j.revealed){const [big,note,figure]=reveal(j,key);open(j,heading,'<div class="journey-reveal" aria-live="polite"><strong>'+esc(big)+'</strong><p>'+esc(note)+'</p>'+(figure||'')+'</div><div class="journey-actions">'+btn(j.step===6?'Scopri la tua carta':'Continua','journeynext')+btn('Cambia risposta','journeyundo','ghost')+'</div><div class="journey-foot">'+skip+'</div>');return}
  let controls;
  if(key==='game'){const sel=j.answers.games||[];controls='<div class="journey-choices">'+opts.map(o=>'<button class="journey-opt" aria-pressed="'+sel.includes(o.id)+'" data-act="journeygame:'+o.id+'">'+esc(o.label)+(sel.includes(o.id)&&o.id!=='skip'?'<b>✓</b>':'')+'</button>').join('')+'</div>'+btn(sel.length?(sel.includes('skip')?'Continua':'Conferma '+(sel.length===1?'il gioco':'i '+sel.length+' giochi')):'Seleziona almeno una voce','journeygames');}
  else if(key==='triggers'){controls='<div class="journey-choices">'+opts.map(o=>'<button class="journey-opt" aria-pressed="'+j.signals.includes(o.id)+'" data-act="journeysignal:'+o.id+'">'+esc(o.label)+(j.signals.includes(o.id)?'<b>'+String(j.signals.indexOf(o.id)+1)+'</b>':'')+'</button>').join('')+'</div>'+btn(j.signals.length?'Conferma i miei momenti':'Non saprei ancora','journeysignals');}
  else if(key==='prediction'&&!s.adult){controls='<p class="journey-note">La simulazione è riservata ai maggiorenni.</p><div class="journey-actions">'+btn('Ho almeno 18 anni · Prova la simulazione','journeyage')+' '+btn('Prosegui senza simulazione','journeynomodel','ghost')+'</div>'}
  else if(key==='prediction'){const guess=Number(j.answers.prediction)||0;const val=j.answers.prediction===undefined?60:guess;controls='<label class="journey-range" for="journey-estimate">La tua previsione <output id="journey-value" for="journey-estimate">'+esc(euros(val))+'</output></label><input id="journey-estimate" type="range" min="0" max="250" value="'+val+'" step="1"><div class="journey-scale"><span>0 €</span><span>250 €</span></div>'+btn('Simula quest’ora','journeysim');}
  else if(j.adjusting&&['hours','spend'].includes(key)){const val=Number(j.answers[key])||(key==='hours'?5:350),suffix=key==='hours'?' ore':' €';controls='<label class="journey-range" for="journey-custom">La tua stima <output id="journey-custom-value" for="journey-custom">'+fmt(val)+suffix+'</output></label><input id="journey-custom" type="range" min="0" max="'+(key==='hours'?168:20000)+'" step="'+(key==='hours'?1:10)+'" value="'+val+'"><div class="journey-actions">'+btn('Conferma la stima','journeyexact')+btn('Torna alle scelte','journeyadjust','ghost')+'</div>'}
  else controls='<div class="journey-choices">'+opts.map(o=>btn(esc(o.label),'journeypick:'+o.id,'journey-opt'+(j.answers[key]===o.id?' selected':''))).join('')+'</div>'+(['hours','spend'].includes(key)?btn('Scegli un altro valore','journeyadjust','ghost'):'');
  open(j,heading,'<p class="journey-hint">'+esc(sub)+'</p>'+controls+'<div class="journey-foot">'+(j.step?btn('Indietro','journeyback','textbtn'):'')+skip+'</div>');
 }
 function begin(restart=false){const j=get();j.adjusting=false;if(restart){j.step=0;j.revealed=false;j.complete=false}j.active=true;persist(j);show()}
 function share(j){const p=persona(j),family=j.answers.role==='family',text='La mia carta OUTPLAY · '+p.name+'\n'+j.signals.map(id=>nice(id)).join(' · ')+'\nIl mio primo passo: '+p.title;
  open(j,'Condividi la tua carta',cardHTML(j)+'<p>La carta contiene il nome del profilo, i momenti selezionati e il primo passo. Importi e risposte al PGSI restano privati.</p><div class="journey-actions">'+(navigator.share?btn('Scegli a chi inviarla','journeysend'):'')+' '+btn('Scarica la carta','journeydownload','ghost')+' '+btn('Torna alla carta','journeycard','textbtn')+'</div>');return {text,title:family?'La mia carta di sostegno OUTPLAY':'Il mio profilo di gioco OUTPLAY'};
 }
 function imageFile(j){const p=persona(j),tags=j.signals.map(nice);const art='<svg xmlns="http://www.w3.org/2000/svg" width="840" height="620" viewBox="0 0 840 620"><defs><linearGradient id="bg"><stop stop-color="#172a2d"/><stop offset="1" stop-color="#171e38"/></linearGradient></defs><rect width="840" height="620" rx="40" fill="url(#bg)"/><g fill="none" stroke="#d2ff8a" opacity=".3" stroke-width="2"><ellipse cx="710" cy="102" rx="170" ry="60" transform="rotate(-40 710 102)"/><ellipse cx="710" cy="102" rx="197" ry="74" transform="rotate(-40 710 102)"/></g><g fill="white" font-family="Arial,sans-serif"><text x="54" y="73" fill="#d2ff8a" font-size="24" font-weight="bold">OUTPLAY</text><text x="54" y="142" font-size="23">'+(j.answers.role==='family'?'Il mio profilo di sostegno':'Il mio profilo di gioco')+'</text><text x="50" y="225" font-size="48" font-weight="bold">'+esc(p.name)+'</text>'+tags.map((v,i)=>'<text x="55" y="'+(300+i*46)+'" font-size="27">• '+esc(v)+'</text>').join('')+'<text x="54" y="488" font-size="21" fill="#d2ff8a">IL MIO PRIMO PASSO</text><text x="54" y="542" font-size="34">'+esc(p.title)+'</text></g></svg>';return new Blob([art],{type:'image/svg+xml'})}
 async function sendCard(j){const g=share(j);try{const file=new File([imageFile(j)],'outplay-la-mia-carta.svg',{type:'image/svg+xml'});if(navigator.canShare?.({files:[file]}))await navigator.share({...g,files:[file]});else await navigator.share(g)}catch(e){if(e.name!=='AbortError')notify('Puoi salvare la carta con Scarica la carta.')}}
 function action(a,v){if(!a.startsWith('journey'))return false;const j=get(),key=steps(j)[j.step];
  switch(a){
   case 'journeyopen':begin();break;
   case 'journeyedit':begin(true);break;
   case 'journeycard':if(j.complete){j.step=7;show()}else if(s.journeyCard){const saved={...s.journeyCard,step:7};open(saved,saved.answers.role==='family'?'Il tuo profilo di sostegno':'Il tuo profilo di gioco',renderCard(saved))}else begin();break;
   case 'journeyadjust':if(['spend','hours'].includes(key)){j.adjusting=!j.adjusting;persist(j);show()}break;
   case 'journeyexact':if(['spend','hours'].includes(key))pick(j,key,String($('#journey-custom')?.value),true);break;
   case 'journeypick':pick(j,key,v);break;
   case 'journeysignal':if(key==='triggers'&&signalOptions(j).includes(v)){if(j.signals.includes(v))j.signals=j.signals.filter(x=>x!==v);else if(j.signals.length<3)j.signals.push(v);else{notify('Puoi scegliere tre momenti. Tocca uno di quelli selezionati per sostituirlo.');break}persist(j);show()}break;
   case 'journeygame':if(key==='game'&&question(j,'game')[2].some(o=>o.id===v)){let sel=(j.answers.games||[]).filter(x=>x!=='skip');if(v==='skip')sel=(j.answers.games||[]).includes('skip')?[]:['skip'];else sel=sel.includes(v)?sel.filter(x=>x!==v):[...sel,v];j.answers.games=sel;j.answers.game=sel[0]||undefined;persist(j);show()}break;
   case 'journeygames':if(key==='game'){if(!(j.answers.games||[]).length){notify('Scegli almeno un gioco, oppure «Non ne ho uno».');break}j.answers.game=j.answers.games[0];j.revealed=true;persist(j);show()}break;
   case 'journeysignals':if(key==='triggers'){j.revealed=true;persist(j);show()}break;
   case 'journeyage':if(key==='prediction'){s.adult=true;persist(j);show()}break;
   case 'journeynomodel':case 'journeysim':if(key==='prediction'){if(a==='journeysim'&&!s.adult)break;if(a==='journeysim'){j.answers.prediction=String($('#journey-estimate')?.value??60);j.sim=forecast(j)}else{j.answers.prediction='skip';delete j.sim}j.revealed=true;persist(j);show()}break;
   case 'journeynext':if(j.revealed&&j.step<7){j.step++;j.revealed=false;persist(j);show()}break;
   case 'journeyundo':j.revealed=false;persist(j);show();break;
   case 'journeyback':if(j.step){j.adjusting=false;j.step--;j.revealed=false;persist(j);show()}break;
   case 'journeylab':case 'journeypause':j.active=false;persist(j);closeModal();go(a==='journeylab'?'laboratorio':'oggi');break;
   case 'journeyshare':if(s.journeyCard||j.complete)share(j.complete?j:{...s.journeyCard,step:7});break;
   case 'journeysend':if(s.journeyCard||j.complete)void sendCard(j.complete?j:{...s.journeyCard,step:7});break;
   case 'journeydownload':if(s.journeyCard||j.complete){const url=URL.createObjectURL(imageFile(j.complete?j:s.journeyCard)),link=document.createElement('a');link.href=url;link.download='outplay-la-mia-carta.svg';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}break;
   default:return false;
  }return true
 }
 document.addEventListener('input',e=>{if(e.target.id==='journey-custom'){const el=$('#journey-custom-value');if(el)el.textContent=fmt(e.target.value)+(steps(get())[get().step]==='hours'?' ore':' €')}if(e.target.id==='journey-estimate'){const el=$('#journey-value');if(el)el.textContent=euros(e.target.value)}});
 return {begin,action,profilePanel,forecast};
})();
