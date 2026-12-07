'use strict';
const ProfileJourney=(()=>{
 const playerSteps=['role','weight','hours','spend','game','triggers','goal','prediction','profile'];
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
  j.step=Number.isInteger(j.step)&&j.step>=0&&j.step<=8?j.step:0;
  j.signals=Array.isArray(j.signals)?[...new Set(j.signals.filter(k=>Object.hasOwn(signals,k)))].slice(0,3):[];
  return j
 }
 function signalOptions(j){
  const a=j.answers;let order;
  if(a.role==='family')order=a.concern==='money'?['debt','hidden','conflict','pay','withdraw','talk','evening']:['withdraw','talk','conflict','evening','debt','hidden','pay'];
  else order=[...(a.game==='sport'?['match']:a.game==='video'||a.game==='slot'?['win','quiet']:a.game==='roulette'?['loss','win']:[]),'evening','conflict','pay','loss','win','ping','quiet'];
  return [...new Set(order)];
 }
 const gravity=j=>({light:0,worry:1,heavy:2,crisis:3})[j.answers.weight]??1;
 const last=j=>steps(j).length-1;
 const WHY={
  role:'Così ti mostriamo solo ciò che serve a te: chi gioca e chi sta accanto hanno bisogno di cose diverse.',
  weight:'Per usare il tono giusto con te e, se serve, metterti subito davanti l’aiuto.',
  hours:'Per farti vedere quanto tempo ti torna indietro a ogni passo avanti.',
  spend:'Per tradurre il gioco in cose concrete: bollette, spesa, progetti. La cifra resta solo su questo dispositivo.',
  game:'Per farti trovare nel Laboratorio proprio quei giochi, e smontarne i trucchi uno per uno.',
  triggers:'Per proteggerti proprio in quei momenti: promemoria, pause e un piano pronto prima che arrivi la voglia.',
  goal:'Perché il percorso lo costruiamo sul tuo obiettivo, non sul nostro.',
  prediction:'Per mettere a confronto quello che ci si aspetta dal gioco con quello che succede davvero.',
  concern:'Per partire da un fatto concreto invece che da un’accusa.',
  moment:'Per aiutarti a scegliere quando parlare, non solo cosa dire.',
  boundary:'Perché chi sta accanto ha diritto a proteggere anche sé.',
  support:'Per non lasciarti da solo in questo: anche i familiari hanno bisogno di sostegno.',
  phrase:'Per provare le parole prima della conversazione vera.'
 };
 function question(j,key){const a=j.answers;
  switch(key){
  case 'role':return ['Da quale parte inizi?','Scegli chi racconta questa storia.',options([['player','Gioco io'],['family','Sono un familiare']])];
  case 'weight':return ['Quanto pesa il gioco sulla tua vita, oggi?','Non c’è una risposta giusta. Scegli quella che senti più vera.',options([['light','Poco: voglio capire come funziona'],['worry','Comincia a preoccuparmi'],['heavy','Mi sta creando problemi seri'],['crisis','Non ce la faccio più']])];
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
  case 'weight':return ({
   light:['Il momento migliore per guardarci dentro','Capire come sono costruiti questi giochi prima che pesino è il modo più semplice per restarne fuori. Niente prediche: te lo facciamo vedere.'],
   worry:['Hai fatto bene a fermarti qui','Accorgersene è il passo che molti rimandano per anni. Qui trovi strumenti concreti e nessun giudizio.'],
   heavy:['Non è questione di forza di volontà','Questi giochi sono progettati da professionisti per essere difficili da lasciare. Se ti stanno creando problemi non è perché sei debole: è perché funzionano come devono. Se ne esce, e non devi farlo da solo.'],
   crisis:['Siamo qui, adesso','Quello che stai portando è pesante davvero, e ha senso sentirsi così. Non devi sistemare tutto oggi: basta un passo alla volta. Se in questo momento stai male, puoi parlare subito con qualcuno.',typeof emergencyBox==='function'?emergencyBox():'']
  })[v]||['Grazie','Useremo questa risposta per accompagnarti nel modo giusto.'];
  case 'hours':return v==='skip'?['Possiamo scoprirlo','Nel Laboratorio potrai confrontare la tua stima del tempo con la durata misurata.']:[fmt(Number(v)*52/24)+' giorni','A '+v+' ore a settimana sono '+fmt(Number(v)*52)+' ore all’anno, contando 52 settimane.'];
  case 'spend':return v==='skip'?['Un dato da ritrovare','La sezione Soldi permette di aggiornare la cifra quando avrai controllato le spese.']:[fmt(Number(v)*12)+' €','In un anno, con la tua stima mensile. In cinque anni diventano '+fmt(Number(v)*60)+' €. '+(gravity(j)>=2?'Non serve colpevolizzarsi per quello che è già uscito: serve per decidere cosa proteggere da oggi.':'Quale progetto avresti voglia di finanziare?')];
  case 'game':{const list=(a.games||[]).filter(g=>g!=='skip'&&byGame()[g]);
   if(list.length>1){const rows=list.map(g=>{const r=optimalRate({game:g,unit:100,stake:100});return {g,r}}).sort((x,y)=>(Number.isFinite(y.r)?y.r:-1)-(Number.isFinite(x.r)?x.r:-1));
    return [list.length+' giochi','Ogni gioco ha il suo margine: su ogni euro puntato, in media, il banco trattiene questa quota. Giocarne più di uno non lo riduce, lo somma nel tempo.','<ul class="journey-games">'+rows.map(({g,r})=>'<li><span>'+esc(byGame()[g][0])+'</span><b>'+(Number.isFinite(r)?pct(r):'—')+'</b><small>'+esc(byGame()[g][1])+'</small></li>').join('')+'</ul>']}
   if(list.length===1&&v!==list[0])return reveal({...j,answers:{...a,game:list[0],games:undefined}},key);
   if(v==='skip')return ['Scegli con calma','Nel Laboratorio ogni tavolo mostra il proprio margine.'];const rate=optimalRate({game:v,unit:100,stake:100});return [Number.isFinite(rate)?pct(rate):byGame()[v]?.[0]||'Il tuo gioco',(Number.isFinite(rate)?'Margine teorico di '+byGame()[v][0]+' a 1 € per puntata iniziale, con le migliori decisioni consentite. ':'')+(byGame()[v]?.[1]||'')]}
  case 'triggers':return j.signals.length?[signals[j.signals[0]],'Il primo momento che hai scelto. '+(j.signals.length>1?'Terremo conto anche degli altri.':'Potrai aggiungerne altri quando li riconoscerai.')]:['Uno spazio aperto','Puoi aggiungere un momento anche più avanti.'];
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
 const headline=j=>j.answers.role==='family'?'Accanto a chi gioca':({stop:'Voglio smettere di giocare',reduce:'Voglio ridurre il gioco',observe:'Voglio capire cosa mi succede'})[j.answers.goal]||'Il mio percorso';
 function persona(j){const p=personaRaw(j);return {...p,name:headline(j)}}
 function personaRaw(j){const a=j.answers,first=j.signals[0];
  if(a.role==='family')return {name:({money:'Chi protegge i confini',time:'Chi ritrova il tempo',silence:'Chi apre il dialogo',help:'Chi cammina accanto'})[a.concern]||'Chi cammina accanto',title:a.boundary==='bills'?'Proteggere le spese di casa':'Preparare una conversazione',route:a.boundary==='bills'?'soldi':'famiglia'};
  if(first==='loss')return {name:'Chi cerca il recupero',title:'Riconoscere la rincorsa',route:'mappa'};
  if(a.goal==='reduce')return {name:'Chi cerca la misura',title:'Proteggere una spesa concreta',route:'soldi'};
  if(first==='evening')return {name:'Chi si ferma la sera',title:'Preparare il prossimo momento serale',route:'protezioni'};
  if(['poker','blackjack','sport','roulette'].includes(a.game))return {name:'Lo Stratega',title:'Misurare il margine del banco',route:'capitoli'};
  if(['win','quiet','ping'].includes(first))return {name:'Chi segue la scintilla',title:'Riconoscere ciò che innesca la voglia',route:'mappa'};
  return {name:'Chi cambia passo',title:'Preparare la prima pausa',route:'esercizi'};
 }
 function cardHTML(j){const p=persona(j);return '<div class="journey-id"><div class="journey-foil" aria-hidden="true"></div><small>OUTPLAY &nbsp;/&nbsp; '+(j.answers.role==='family'?'FAMILIARI':'IL MIO PUNTO DI PARTENZA')+'</small><strong>'+esc(p.name)+'</strong><div class="journey-tags">'+(j.signals.length?j.signals.map(id=>'<span>'+esc(nice(id))+'</span>').join(''):'<span>Momenti ancora da esplorare</span>')+'</div><p>Il tuo primo passo<br><b>'+esc(p.title)+'</b></p></div>'}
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
  }s.journeyCard={answers:{...j.answers},signals:[...j.signals],pledged:j.pledged};persist(j)}
 function profilePanel(){
  const j=s.journey,completed=j?.complete?j:s.journeyCard;
  return card(completed?'La tua carta OUTPLAY':'Il tuo percorso iniziale',completed?cardHTML(completed)+'<div class="buttons">'+btn('Apri la mia carta','journeycard')+' '+btn(j?.complete?'Aggiorna le risposte':'Riprendi le modifiche',j?.complete?'journeyedit':'journeyopen','ghost')+'</div>':'<p>Tempo, abitudini e momenti che contano per te.</p>'+btn(j?.answers?.role?'Riprendi il percorso':'Inizia il percorso','journeyopen'))
 }
 function renderCard(j){return cardHTML(j)+'<p class="journey-note">'+(j.pledged?'Impegno preso il '+new Date(j.pledged).toLocaleDateString('it-IT',{day:'numeric',month:'long'})+'. ':'')+'Da qui parte il tuo percorso: un passo al giorno, al tuo ritmo. Puoi cambiare le risposte dal profilo.</p><div class="journey-actions">'+btn('Apri il mio primo passo','nav:'+persona(j).route)+' '+btn('Condividi la carta','journeyshare','ghost')+(j.answers.role==='player'?' '+btn('Questionario PGSI','pgsi','ghost'):'')+' '+btn('Aggiorna le risposte','journeyedit','textbtn')+'</div>'}
 function open(j,heading,body){const count=steps(j).length,step=Math.max(0,Math.min(j.step,count-1));const progress='<div class="journey-track" aria-label="Passo '+(step+1)+' di '+count+'">'+Array.from({length:count},(_,i)=>'<i class="'+(i<=step?'is-done':'')+'"></i>').join('')+'</div>';
  openModal('OUTPLAY &nbsp; / &nbsp; '+(j.answers.role==='family'?'PERCORSO FAMILIARI':'PERCORSO PERSONALE')+' &nbsp; · &nbsp; '+(step+1)+' DI '+count,esc(heading),'<section class="profile-journey">'+progress+body+'</section>');
  $('#modal-title')?.setAttribute('tabindex','-1');$('#modal-title')?.focus();
 }
 function pitch(j){
  openModal('BENVENUTO IN OUTPLAY','Qui il gioco lo smonti tu.','<section class="profile-journey journey-pitch"><p class="journey-hint">OUTPLAY è il posto dove puoi guardare in faccia il gioco d’azzardo <b>senza rimetterci un euro</b>. E capire, finalmente, perché è così difficile smettere.</p>'+
   '<div class="journey-sell"><div><b>Giochi veri, soldi finti</b><span>Slot, roulette e blackjack identici a quelli dei casinò online. Giochi quanto vuoi: non rischi nulla.</span></div><div><b>Vedi i trucchi mentre succedono</b><span>Accendi i Raggi X e il tavolo ti mostra cosa c’è dietro luci, suoni e «quasi vincite».</span></div><div><b>Un percorso fatto su di te</b><span>Poche domande, poi esercizi, protezioni e aiuto vero quando serve. Anche per chi sta accanto a un giocatore.</span></div></div>'+
   '<button type="button" class="journey-video" data-act="journeyvideo"><img src="media/outplay-intro.webp" alt=""><span><b>Guarda come funziona</b><small>Video · 1 minuto e mezzo</small></span></button>'+
   '<p class="journey-trust">Gratis · Anonimo · I tuoi dati restano su questo dispositivo</p>'+
   '<div class="journey-actions">'+btn('Cominciamo · 2 minuti','journeypitch')+btn('Prima do un’occhiata','journeypause','ghost')+'</div></section>');
 }
 function pledge(j){
  const a=j.answers,fam=a.role==='family',g=gravity(j),rows=[];
  if(!fam){
   if(a.hours&&a.hours!=='skip'&&Number(a.hours))rows.push(['Tempo',fmt(Number(a.hours)*52)+' ore l’anno']);
   if(a.spend&&a.spend!=='skip'&&Number(a.spend))rows.push(['Soldi',fmt(Number(a.spend)*12)+' € l’anno']);
   const gl=(a.games||[a.game]).filter(x=>x&&x!=='skip'&&byGame()[x]);if(gl.length)rows.push(['Giochi',gl.map(x=>byGame()[x][0]).join(', ')]);
   if(j.signals.length)rows.push(['Momenti difficili',j.signals.map(nice).join(', ')]);
   if(a.goal)rows.push(['Obiettivo',headline(j)]);
  }else{if(a.concern)rows.push(['Da dove parti',question(j,'concern')[2].find(o=>o.id===a.concern)?.label||'']);if(a.boundary)rows.push(['Cosa proteggi',question(j,'boundary')[2].find(o=>o.id===a.boundary)?.label||'']);if(j.signals.length)rows.push(['Momenti difficili',j.signals.map(nice).join(', ')])}
  const lead=fam?'Stare accanto a chi gioca consuma. OUTPLAY può darti strumenti e parole, ma funziona se ti prendi sul serio anche tu.':g>=2?'Hai già fatto la parte più difficile: guardare le cose come stanno. Da qui non ti chiediamo di essere perfetto. Ti chiediamo di esserci.':'OUTPLAY non fa miracoli da solo: funziona se ci metti del tuo. Non ti chiediamo di essere perfetto. Ti chiediamo di essere sincero.';
  const vows=fam?['Mi prendo cura anche di me, non solo di chi gioca','Parlo di fatti, senza accuse e senza coprire i debiti','Chiedo aiuto quando da solo non basta']:['Sarò sincero con me stesso su soldi e tempo','Userò il Laboratorio per capire, non per giocare','Quando arriva la voglia, prima apro OUTPLAY'];
  open(j,'Prima di iniziare: il tuo impegno','<p class="journey-hint">'+esc(lead)+'</p>'+(rows.length?'<div class="journey-start"><small>Il tuo punto di partenza</small>'+rows.map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>':'')+
   '<ul class="journey-vows">'+vows.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>'+
   '<button type="button" class="journey-hold" id="journey-hold" aria-label="Tieni premuto per prendere l’impegno"><i></i><span>Tieni premuto per impegnarti</span></button>'+
   '<div class="journey-foot">'+btn('Indietro','journeyback','textbtn')+btn('Per ora voglio solo esplorare','journeynopledge','textbtn')+'</div>');
 }
 let holdTimer=0;
 function holdStart(e){const b=e.target.closest?.('#journey-hold');if(!b||b.classList.contains('is-holding'))return;if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;e.preventDefault();
  b.classList.add('is-holding');clearTimeout(holdTimer);
  holdTimer=setTimeout(()=>{const j=get();j.pledged=Date.now();persist(j);b.classList.add('is-done');b.querySelector('span').textContent='Impegno preso';try{navigator.vibrate?.([30,40,80])}catch(_){}
   if(typeof log==='function')log('pledge','Ho preso il mio impegno con OUTPLAY','');setTimeout(show,900)},1800);
 }
 function holdEnd(){const b=document.getElementById('journey-hold');if(!b||b.classList.contains('is-done'))return;if(b.classList.contains('is-holding')){b.classList.remove('is-holding');clearTimeout(holdTimer);const sp=b.querySelector('span');sp.textContent='Continua a tenere premuto…';setTimeout(()=>{if(sp.isConnected&&!b.classList.contains('is-done')&&!b.classList.contains('is-holding'))sp.textContent='Tieni premuto per impegnarti'},1400)}}
 document.addEventListener('pointerdown',holdStart);document.addEventListener('keydown',holdStart);
 for(const ev of ['pointerup','pointercancel','keyup'])document.addEventListener(ev,holdEnd,true);
 document.addEventListener('contextmenu',e=>{if(e.target.closest?.('#journey-hold'))e.preventDefault()});
 function show(){const j=get(),key=steps(j)[j.step];
  if(!j.pitched&&j.step===0&&!j.answers.role&&!j.complete){pitch(j);return}
  if(key==='profile'&&j.pledged===undefined&&!j.complete){pledge(j);return}
  if(key==='profile'){if(!j.complete||j.active)finish(j);open(j,j.answers.role==='family'?'Il tuo percorso di sostegno':'Il tuo percorso',renderCard(j));return}
  const [heading,sub,opts]=question(j,key);
  const skip=btn('Riprendi più tardi','journeypause','textbtn')+' '+btn('Vai al Laboratorio','journeylab','textbtn');
  if(j.revealed){const [big,note,figure]=reveal(j,key);open(j,heading,'<div class="journey-reveal" aria-live="polite"><strong>'+esc(big)+'</strong><p>'+esc(note)+'</p>'+(figure||'')+'</div><div class="journey-actions">'+btn(j.step===last(j)-1?'Ultimo passo':'Continua','journeynext')+btn('Cambia risposta','journeyundo','ghost')+'</div><div class="journey-foot">'+skip+'</div>');return}
  let controls;
  if(key==='game'){const sel=j.answers.games||[];controls='<div class="journey-choices">'+opts.map(o=>'<button class="journey-opt" aria-pressed="'+sel.includes(o.id)+'" data-act="journeygame:'+o.id+'">'+esc(o.label)+(sel.includes(o.id)&&o.id!=='skip'?'<b>✓</b>':'')+'</button>').join('')+'</div>'+btn(sel.length?(sel.includes('skip')?'Continua':'Conferma '+(sel.length===1?'il gioco':'i '+sel.length+' giochi')):'Seleziona almeno una voce','journeygames');}
  else if(key==='triggers'){controls='<div class="journey-choices">'+opts.map(o=>'<button class="journey-opt" aria-pressed="'+j.signals.includes(o.id)+'" data-act="journeysignal:'+o.id+'">'+esc(o.label)+(j.signals.includes(o.id)?'<b>'+String(j.signals.indexOf(o.id)+1)+'</b>':'')+'</button>').join('')+'</div>'+btn(j.signals.length?'Conferma i miei momenti':'Non saprei ancora','journeysignals');}
  else if(key==='prediction'&&!s.adult){controls='<p class="journey-note">La simulazione è riservata ai maggiorenni.</p><div class="journey-actions">'+btn('Ho almeno 18 anni · Prova la simulazione','journeyage')+' '+btn('Prosegui senza simulazione','journeynomodel','ghost')+'</div>'}
  else if(key==='prediction'){const guess=Number(j.answers.prediction)||0;const val=j.answers.prediction===undefined?60:guess;controls='<label class="journey-range" for="journey-estimate">La tua previsione <output id="journey-value" for="journey-estimate">'+esc(euros(val))+'</output></label><input id="journey-estimate" type="range" min="0" max="250" value="'+val+'" step="1"><div class="journey-scale"><span>0 €</span><span>250 €</span></div>'+btn('Simula quest’ora','journeysim');}
  else if(j.adjusting&&['hours','spend'].includes(key)){const val=Number(j.answers[key])||(key==='hours'?5:350),suffix=key==='hours'?' ore':' €';controls='<label class="journey-range" for="journey-custom">La tua stima <output id="journey-custom-value" for="journey-custom">'+fmt(val)+suffix+'</output></label><input id="journey-custom" type="range" min="0" max="'+(key==='hours'?168:20000)+'" step="'+(key==='hours'?1:10)+'" value="'+val+'"><div class="journey-actions">'+btn('Conferma la stima','journeyexact')+btn('Torna alle scelte','journeyadjust','ghost')+'</div>'}
  else controls='<div class="journey-choices">'+opts.map(o=>btn(esc(o.label),'journeypick:'+o.id,'journey-opt'+(j.answers[key]===o.id?' selected':''))).join('')+'</div>'+(['hours','spend'].includes(key)?btn('Scegli un altro valore','journeyadjust','ghost'):'');
  open(j,heading,'<p class="journey-hint">'+esc(sub)+'</p>'+controls+(WHY[key]?'<p class="journey-why"><b>A cosa serve</b>'+esc(WHY[key])+'</p>':'')+'<div class="journey-foot">'+(j.step?btn('Indietro','journeyback','textbtn'):'')+skip+'</div>');
 }
 function begin(restart=false){const j=get();j.adjusting=false;if(restart){j.step=0;j.revealed=false;j.complete=false;delete j.pledged}j.active=true;persist(j);show()}
 function share(j){const p=persona(j),family=j.answers.role==='family',text='La mia carta OUTPLAY · '+p.name+'\n'+j.signals.map(id=>nice(id)).join(' · ')+'\nIl mio primo passo: '+p.title;
  open(j,'Condividi la tua carta',cardHTML(j)+'<p>La carta contiene il tuo obiettivo, i momenti selezionati e il primo passo. Importi e risposte al PGSI restano privati.</p><div class="journey-actions">'+(navigator.share?btn('Scegli a chi inviarla','journeysend'):'')+' '+btn('Scarica la carta','journeydownload','ghost')+' '+btn('Torna alla carta','journeycard','textbtn')+'</div>');return {text,title:family?'La mia carta di sostegno OUTPLAY':'Il mio percorso OUTPLAY'};
 }
 function imageFile(j){const p=persona(j),tags=j.signals.map(nice);const art='<svg xmlns="http://www.w3.org/2000/svg" width="840" height="620" viewBox="0 0 840 620"><defs><linearGradient id="bg"><stop stop-color="#172a2d"/><stop offset="1" stop-color="#171e38"/></linearGradient></defs><rect width="840" height="620" rx="40" fill="url(#bg)"/><g fill="none" stroke="#d2ff8a" opacity=".3" stroke-width="2"><ellipse cx="710" cy="102" rx="170" ry="60" transform="rotate(-40 710 102)"/><ellipse cx="710" cy="102" rx="197" ry="74" transform="rotate(-40 710 102)"/></g><g fill="white" font-family="Arial,sans-serif"><text x="54" y="73" fill="#d2ff8a" font-size="24" font-weight="bold">OUTPLAY</text><text x="54" y="142" font-size="23">'+(j.answers.role==='family'?'Il mio percorso di sostegno':'Il mio percorso')+'</text><text x="50" y="225" font-size="48" font-weight="bold">'+esc(p.name)+'</text>'+tags.map((v,i)=>'<text x="55" y="'+(300+i*46)+'" font-size="27">• '+esc(v)+'</text>').join('')+'<text x="54" y="488" font-size="21" fill="#d2ff8a">IL MIO PRIMO PASSO</text><text x="54" y="542" font-size="34">'+esc(p.title)+'</text></g></svg>';return new Blob([art],{type:'image/svg+xml'})}
 async function sendCard(j){const g=share(j);try{const file=new File([imageFile(j)],'outplay-la-mia-carta.svg',{type:'image/svg+xml'});if(navigator.canShare?.({files:[file]}))await navigator.share({...g,files:[file]});else await navigator.share(g)}catch(e){if(e.name!=='AbortError')notify('Puoi salvare la carta con Scarica la carta.')}}
 function action(a,v){if(!a.startsWith('journey'))return false;const j=get(),key=steps(j)[j.step];
  switch(a){
   case 'journeyopen':begin();break;
   case 'journeypitch':j.pitched=true;persist(j);show();break;
   case 'journeyvideo':j.pitched=true;persist(j);if(typeof Onboard!=='undefined')Onboard.open(true);break;
   case 'journeynopledge':j.pledged=0;persist(j);show();break;
   case 'journeyedit':begin(true);break;
   case 'journeycard':if(j.complete){j.step=last(j);show()}else if(s.journeyCard){const saved={...s.journeyCard,step:last(s.journeyCard)};open(saved,saved.answers.role==='family'?'Il tuo percorso di sostegno':'Il tuo percorso',renderCard(saved))}else begin();break;
   case 'journeyadjust':if(['spend','hours'].includes(key)){j.adjusting=!j.adjusting;persist(j);show()}break;
   case 'journeyexact':if(['spend','hours'].includes(key))pick(j,key,String($('#journey-custom')?.value),true);break;
   case 'journeypick':pick(j,key,v);break;
   case 'journeysignal':if(key==='triggers'&&signalOptions(j).includes(v)){if(j.signals.includes(v))j.signals=j.signals.filter(x=>x!==v);else if(j.signals.length<3)j.signals.push(v);else{notify('Puoi scegliere tre momenti. Tocca uno di quelli selezionati per sostituirlo.');break}persist(j);show()}break;
   case 'journeygame':if(key==='game'&&question(j,'game')[2].some(o=>o.id===v)){let sel=(j.answers.games||[]).filter(x=>x!=='skip');if(v==='skip')sel=(j.answers.games||[]).includes('skip')?[]:['skip'];else sel=sel.includes(v)?sel.filter(x=>x!==v):[...sel,v];j.answers.games=sel;j.answers.game=sel[0]||undefined;persist(j);show()}break;
   case 'journeygames':if(key==='game'){if(!(j.answers.games||[]).length){notify('Scegli almeno un gioco, oppure «Non ne ho uno».');break}j.answers.game=j.answers.games[0];j.revealed=true;persist(j);show()}break;
   case 'journeysignals':if(key==='triggers'){j.revealed=true;persist(j);show()}break;
   case 'journeyage':if(key==='prediction'){s.adult=true;persist(j);show()}break;
   case 'journeynomodel':case 'journeysim':if(key==='prediction'){if(a==='journeysim'&&!s.adult)break;if(a==='journeysim'){j.answers.prediction=String($('#journey-estimate')?.value??60);j.sim=forecast(j)}else{j.answers.prediction='skip';delete j.sim}j.revealed=true;persist(j);show()}break;
   case 'journeynext':if(j.revealed&&j.step<last(j)){j.step++;j.revealed=false;persist(j);show()}break;
   case 'journeyundo':j.revealed=false;persist(j);show();break;
   case 'journeyback':if(j.step){j.adjusting=false;j.step--;j.revealed=false;persist(j);show()}break;
   case 'journeylab':case 'journeypause':j.active=false;persist(j);closeModal();go(a==='journeylab'?'laboratorio':'oggi');break;
   case 'journeyshare':if(s.journeyCard||j.complete)share(j.complete?j:{...s.journeyCard,step:last(s.journeyCard)});break;
   case 'journeysend':if(s.journeyCard||j.complete)void sendCard(j.complete?j:{...s.journeyCard,step:last(s.journeyCard)});break;
   case 'journeydownload':if(s.journeyCard||j.complete){const url=URL.createObjectURL(imageFile(j.complete?j:s.journeyCard)),link=document.createElement('a');link.href=url;link.download='outplay-la-mia-carta.svg';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}break;
   default:return false;
  }return true
 }
 document.addEventListener('input',e=>{if(e.target.id==='journey-custom'){const el=$('#journey-custom-value');if(el)el.textContent=fmt(e.target.value)+(steps(get())[get().step]==='hours'?' ore':' €')}if(e.target.id==='journey-estimate'){const el=$('#journey-value');if(el)el.textContent=euros(e.target.value)}});
 return {begin,action,profilePanel,forecast};
})();
