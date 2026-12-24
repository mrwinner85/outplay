'use strict';
const ProfileJourney=(()=>{
 const playerSteps=['role','weight','spend','game','triggers','goal','profile'];
 // Answers that say something back. The others move straight on.
 const TELLS=['weight','spend','game','concern','boundary','phrase'];
 const familySteps=['role','concern','moment','boundary','triggers','support','phrase','profile'];
 const signals={
  evening:'La sera in solitudine',conflict:'Dopo una discussione',pay:'Dopo lo stipendio',
  loss:'Dopo una perdita',win:'Dopo una vincita',ping:'Quando arriva una notifica',
  quiet:'Nei tempi vuoti',match:'Durante una partita',debt:'Una richiesta di denaro',
  hidden:'Una spesa inspiegata',withdraw:'Quando si isola',talk:'Quando parliamo di gioco'
 };
 const gameInfo={
  video:['Slot online','Tre linee possono accreditare qualcosa anche quando il saldo scende.'],
  roulette:['Roulette','I numeri recenti restano sullo schermo. Il prossimo giro conserva le stesse probabilità.'],
  blackjack:['Blackjack','Una decisione ben giocata può comunque chiudersi in perdita.'],
  scratch:['Gratta e vinci','Scoprire i simboli uno alla volta prolunga l’attesa di un esito già fissato.'],
  lotto:['10eLotto','Vedere il proprio numero vicino a uno estratto rende memorabile anche una perdita.'],
  poker:['Videopoker','La scelta delle carte cambia il ritorno, ma anche il cambio migliore ha un costo medio.'],
  sport:['Scommesse sportive','La quota cambia mentre decidi. La fretta rende meno evidente il costo del cash-out.'],
  slot:['Slot da bar','Due simboli uguali attirano lo sguardo anche quando il ritorno è inferiore alla posta.'],
  baccarat:['Baccarat','Le sequenze sul tabellone invitano a cercare uno schema. La fila precedente non decide la mano.']
 };
 function options(pairs){return pairs.map(([id,label])=>({id,label}))}
 function labels(pairs){return options(pairs.map(x=>[String(x),String(x)]))}
 const fmt=n=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:1,useGrouping:'always'});
 const euros=n=>Number(n).toLocaleString('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:2});
 const nice=x=>x==='none'?'Non lo so ancora':signals[x]||'';
 const byGame=()=>({...gameInfo,...(typeof gameNames!=='undefined'?Object.fromEntries(Object.entries(gameNames).filter(([k])=>!(k in gameInfo)&&!['pioggia','orbita'].includes(k)).map(([k,n])=>[k,[n,'La successione degli esiti può far sembrare prevedibile una ruota casuale.']])):{})});
 const steps=j=>j.answers.role==='family'?familySteps:playerSteps;
 function defaults(){return {version:1,rev:2,active:true,step:0,revealed:false,answers:{},signals:[]}}
 function get(){
  let j=s.journey;if(!j||j.version!==1||!j.answers||typeof j.answers!=='object')j=s.journey=defaults();
  if(j.rev!==2){j.rev=2;const st=steps(j);if(j.complete)j.step=st.length-1;else{const i=st.findIndex(k=>k==='triggers'?!j.signals?.length:j.answers[k]===undefined);j.step=i<0?st.length-1:i}j.revealed=false}
  j.step=Number.isInteger(j.step)&&j.step>=0&&j.step<steps(j).length?j.step:0;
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
  spend:'Per tradurre il gioco in cose concrete: bollette, spesa, progetti. La cifra resta solo su questo dispositivo.',
  game:'Per metterteli in cima nel Laboratorio e smontarne i trucchi uno per uno.',
  triggers:'Per accendere quelle ore sul tuo orologio e avvisarti prima che arrivino.',
  goal:'Perché l’obiettivo è tuo, non nostro.',
  concern:'Per partire da un fatto concreto invece che da un’accusa.',
  moment:'Per aiutarti a scegliere quando parlare, non solo cosa dire.',
  boundary:'Perché chi sta accanto ha diritto a proteggere anche sé.',
  support:'Perché anche chi sta accanto ha bisogno di sostegno.',
  phrase:'Per provare le parole prima della conversazione vera.'
 };
 function question(j,key){const a=j.answers;
  switch(key){
  case 'role':return ['Da quale parte inizi?','Scegli chi racconta questa storia.',options([['player','Gioco io'],['family','Sono un familiare']])];
  case 'weight':return ['Quanto pesa il gioco sulla tua vita, oggi?','Non c’è una risposta giusta. Scegli quella che senti più vera.',options([['light','Poco: voglio capire come funziona'],['worry','Comincia a preoccuparmi'],['heavy','Mi sta creando problemi seri'],['crisis','Non ce la faccio più']])];
  case 'spend':return ['Quanto ti costa il gioco in un mese?','Quello che metti, meno quello che riprendi. Va bene anche a occhio.',options([0,50,100,250,400,800,1500].map(n=>[String(n),fmt(n)+' €']).concat([['skip','Non saprei']]))];
  case 'game':return ['Quali giochi ti richiamano?','Anche più di uno.',options([...Object.entries(byGame()).map(([k,v])=>[k,v[0]]),['skip','Non ne ho uno']])];
  case 'triggers':return [a.role==='family'?'Quando ti sembra più difficile parlarne?':'Quando arriva la voglia?','Fino a tre momenti. Il primo è quello che pesa di più.',options(signalOptions(j).map(k=>[k,signals[k]]))];
  case 'goal':return ['Cosa vuoi fare?','Puoi cambiare idea quando vuoi.',options([['stop','Smettere di giocare'],['reduce','Ridurre il gioco'],['observe','Capire cosa mi succede']])];
  case 'concern':return ['Che cosa ti ha portato qui?','Partiamo da un fatto che hai osservato.',options([['money','Spese che non capisco'],['silence','È difficile parlarne'],['time','Il tempo che manca'],['help','Vorrei capire come aiutare']])];
  case 'moment':return [a.concern==='money'?'Quando emergono i dubbi sulle spese?':'Quando riesci a trovare spazio per parlarne?', 'Scegli la situazione più vicina a te.',options([['alone','Quando siamo soli'],['bill','All’arrivo di una spesa'],['fight','Durante una discussione'],['never','Non ho trovato il momento']])];
  case 'boundary':return [a.concern==='money'?'Quale confine sui soldi vuoi proteggere?':'Quale spazio vuoi proteggere per primo?','È una tua decisione.',options([['bills','Le spese essenziali'],['sleep','Il mio riposo'],['space','Il tempo per me'],['trust','Un dialogo tranquillo']])];
  case 'support':return ['Chi può sostenerti nel primo passo?','Puoi chiedere aiuto anche come familiare.',options([['person','Una persona di fiducia'],['service','Un servizio del territorio'],['group','Altri familiari'],['alone','Non l’ho ancora deciso']])];
  case 'phrase':return ['Come inizieresti la conversazione?',a.concern==='money'?'C’è una spesa che non capisci. Immagina un momento tranquillo.':'Hai notato che il gioco occupa tempo. Immagina di avere un minuto insieme.',options([['fact','«Ho notato una cosa. Possiamo parlarne?»'],['promise','«Promettimi che smetti oggi.»'],['pay','«Se vuoi ci penso io questa volta.»']])];
  }
 }
 function reveal(j,key){
  const a=j.answers,v=a[key],chosen=(question(j,key)?.[2]||[]).find(x=>x.id===v)?.label||'';
  switch(key){
  case 'role':return v==='family'?['Il tuo spazio','Qui parti da ciò che osservi e dai confini che desideri proteggere.']:['Il tuo punto di vista','Guarderemo insieme il tempo, il denaro e i momenti in cui il gioco ti richiama.'];
  case 'weight':return ({
   light:['Il momento migliore per guardarci dentro','Capire come sono costruiti questi giochi prima che pesino è il modo più semplice per restarne fuori. Niente prediche: te lo facciamo vedere.'],
   worry:['Hai fatto bene a fermarti qui','Accorgersene è il passo che molti rimandano per anni. Qui trovi strumenti concreti e nessun giudizio.'],
   heavy:['Non è questione di forza di volontà','Questi giochi sono progettati da professionisti per essere difficili da lasciare. Se ti stanno creando problemi non è per debolezza: è perché funzionano come devono. Se ne esce, e non devi farlo senza aiuto.'],
   crisis:['Siamo qui, adesso','Quello che stai portando è pesante davvero, e ha senso sentirsi così. Non devi sistemare tutto oggi: basta un passo alla volta. Se in questo momento stai male, puoi parlare subito con qualcuno.',typeof emergencyBox==='function'?emergencyBox():'']
  })[v]||['Grazie','Useremo questa risposta per accompagnarti nel modo giusto.'];
  case 'spend':return v==='skip'?['Un dato da ritrovare','In Soldi puoi caricare l’estratto conto: la cifra la troviamo noi.']:[fmt(Number(v)*12)+' € l’anno','In cinque anni '+fmt(Number(v)*60)+' €. '+(gravity(j)>=2?'Quello che è uscito è uscito, e non serve fartene una colpa. Conta cosa metti al sicuro da oggi.':'Prova a pensare a cosa ci avresti fatto.')];
  case 'game':{const list=(a.games||[]).filter(g=>g!=='skip'&&byGame()[g]);
   if(list.length>1){const rows=list.map(g=>{const r=optimalRate({game:g,unit:100,stake:100});return {g,r}}).sort((x,y)=>(Number.isFinite(y.r)?y.r:-1)-(Number.isFinite(x.r)?x.r:-1));
    return ['Su 100 € puntati','Quanto si tiene il banco, in media, in ciascuno.','<ul class="journey-games">'+rows.map(({g,r})=>'<li><span>'+esc(byGame()[g][0])+'</span><b>'+(Number.isFinite(r)?euros(r*100):'—')+'</b><small>'+esc(byGame()[g][1])+'</small></li>').join('')+'</ul>']}
   if(list.length===1&&v!==list[0])return reveal({...j,answers:{...a,game:list[0],games:undefined}},key);
   if(v==='skip')return ['Va bene così','Nel Laboratorio li trovi tutti.'];const rate=optimalRate({game:v,unit:100,stake:100});return [Number.isFinite(rate)?euros(rate*100)+' su 100':byGame()[v]?.[0]||'Il tuo gioco',(Number.isFinite(rate)?'Quello che il banco si tiene, in media, ogni 100 € puntati. ':'')+(byGame()[v]?.[1]||'')]}
  case 'triggers':return j.signals.length?[signals[j.signals[0]],'Il primo momento che hai scelto. '+(j.signals.length>1?'Terremo conto anche degli altri.':'Potrai aggiungerne altri quando li riconoscerai.')]:['Uno spazio aperto','Puoi aggiungere un momento anche più avanti.'];
  case 'goal':return [({stop:'Una pausa',reduce:'Un limite',observe:'Una domanda'})[v],({stop:'Scegli prima del prossimo impulso un gesto concreto per interrompere il gioco.',reduce:'Decidi quale spesa vuoi proteggere prima di aprire un tavolo.',observe:'Al prossimo richiamo, prova a riconoscere cosa è successo nei cinque minuti precedenti.'})[v]];
  case 'concern':return [chosen,({money:'Una singola transazione è un fatto concreto da cui partire, senza dover spiegare ogni comportamento.',silence:'Puoi preparare una frase breve e scegliere un momento tranquillo.',time:'Un impegno mancato può essere più facile da raccontare di una stima generica delle ore.',help:'Puoi chiedere un confronto anche per te, a prescindere dalle scelte dell’altra persona.'})[v]];
  case 'moment':return [chosen,({alone:'Scegli dieci minuti in cui entrambi possiate lasciare il telefono da parte.',bill:'Puoi annotare la spesa e parlarne quando avrete il tempo per ascoltarvi.',fight:'Se i toni salgono, puoi rimandare il confronto a un momento più calmo.',never:'Un primo colloquio con qualcuno di fiducia può aiutarti a scegliere quando iniziare.'})[v]];
  case 'boundary':return [chosen,({bills:'Annota la prossima scadenza condivisa e chi se ne occuperà.',sleep:'Puoi concordare un momento diurno per le conversazioni difficili.',space:'Scegli un impegno tuo che vuoi mantenere questa settimana.',trust:'Parti da una cosa che hai visto e da cosa hai provato.'})[v]];
  case 'support':return [chosen,({person:'Prepara una frase semplice per chiedere ascolto.',service:'Il SerD della tua ASL riceve anche i familiari.',group:'Gam-Anon offre gruppi di auto-aiuto per i familiari.',alone:'In «Per chi sta accanto» trovi i contatti, per quando ti va.'})[v]];
  case 'phrase':return [v==='fact'?'Un fatto, una domanda':v==='promise'?'Una promessa pesa':'Un confine sui soldi',v==='fact'?'Hai lasciato spazio a una risposta. Puoi aggiungere cosa hai provato.':v==='promise'?'Una richiesta immediata può lasciare poco spazio al racconto. Prova con «Ho notato un cambiamento, come stai?»':'Coprire un debito può esporti ad altre richieste. Puoi offrire ascolto e cercare insieme un aiuto indipendente.'];
  }
 }
 const headline=j=>j.answers.role==='family'?'Accanto a chi gioca':({stop:'Voglio smettere di giocare',reduce:'Voglio ridurre il gioco',observe:'Voglio capire cosa mi succede'})[j.answers.goal]||'Il mio percorso';
 function persona(j){const a=j.answers;return {name:headline(j),...(a.role==='family'?{title:'Preparare la prima frase',route:'famiglia'}:({heavy:1,crisis:1})[a.weight]?{title:'Chiudere la porta principale: l’autoesclusione',route:'protezioni'}:{title:'Decidere cosa fare quando arriva la voglia',route:'piano'})}}
 function cardHTML(j){const p=persona(j);return '<div class="journey-id"><div class="journey-foil" aria-hidden="true"></div><small>OUTPLAY &nbsp;/&nbsp; '+(j.answers.role==='family'?'FAMILIARI':'IL MIO PUNTO DI PARTENZA')+'</small><strong>'+esc(p.name)+'</strong><div class="journey-tags">'+(j.signals.length?j.signals.map(id=>'<span>'+esc(nice(id))+'</span>').join(''):'<span>Momenti ancora da esplorare</span>')+'</div><p>Il tuo primo passo<br><b>'+esc(p.title)+'</b></p></div>'}
 function persist(j){s.journey=j;save()}
 function pick(j,key,value,custom=false){if(key==='triggers'||key==='game'||key==='profile'||key==='prediction')return;const opts=question(j,key)[2];if(!opts.some(o=>o.id===value)&&!(custom&&['hours','spend'].includes(key)&&/^\d+$/.test(value)&&Number(value)<=(key==='hours'?168:20000)))return;
  if(key==='role'&&j.answers.role&&j.answers.role!==value){j.answers={};j.signals=[];delete j.sim}
  j.answers[key]=value;j.adjusting=false;advance(j,key)}
 function advance(j,key){if(TELLS.includes(key)&&j.answers[key]!=='skip')j.revealed=true;else if(j.step<last(j)){j.step++;j.revealed=false}persist(j);show()}
 function finish(j){j.active=false;j.complete=true;s.role=j.answers.role;s.introduced=true;
  if(s.role==='player'){const a=j.answers,p={...(s.prefs||{})};const goal={stop:'Smettere',reduce:'Ridurre',observe:'Capire i miei meccanismi'}[a.goal];
   if(goal)p.goal=goal;const gl=(a.games||[a.game]).filter(g=>g&&g!=='skip'&&byGame()[g]);if(gl.length)p.games=gl.map(g=>byGame()[g][0]).join(' · ');
   if(j.signals.length)p.risk=j.signals.map(k=>signals[k]).join(' · ');
   p.lab=p.lab||'Esercizi';s.prefs=p;
   if(a.spend!==undefined&&a.spend!=='skip')s.monthly=Number(a.spend);
   s.profile=[...(s.profile||[0,0,3,0])];const hints={conflict:0,quiet:1,evening:2,ping:3};if(Object.hasOwn(hints,j.signals[0]))s.profile[1]=hints[j.signals[0]];if(a.goal==='reduce')s.profile[0]=3;else if(a.goal==='stop')s.profile[0]=0;
  }s.journeyCard={answers:{...j.answers},signals:[...j.signals],pledged:j.pledged};persist(j)}
 function renderCard(j){return cardHTML(j)+'<p class="journey-note">'+(j.pledged?'Impegno preso il '+new Date(j.pledged).toLocaleDateString('it-IT',{day:'numeric',month:'long'})+'. ':'')+'Un passo alla volta. Le risposte le cambi quando vuoi, dal profilo.</p><div class="journey-actions">'+btn('Vai al primo passo','nav:'+persona(j).route)+' '+btn('Vedi il tuo orologio','nav:oggi','ghost')+'</div>'}
 function open(j,heading,body){const count=steps(j).length,step=Math.max(0,Math.min(j.step,count-1));const progress='<div class="journey-track" role="img" aria-label="Passo '+(step+1)+' di '+count+'">'+Array.from({length:count},(_,i)=>'<i class="'+(i<=step?'is-done':'')+'"></i>').join('')+'</div>';
  openModal((step+1)+' di '+count,esc(heading),'<section class="profile-journey">'+progress+body+'</section>');
  $('#modal-title')?.setAttribute('tabindex','-1');$('#modal-title')?.focus();
 }
 function pledge(j){
  const a=j.answers,fam=a.role==='family',g=gravity(j),rows=[];
  if(!fam){
   if(a.spend&&a.spend!=='skip'&&Number(a.spend))rows.push(['Soldi',fmt(Number(a.spend)*12)+' € l’anno']);
   const gl=(a.games||[a.game]).filter(x=>x&&x!=='skip'&&byGame()[x]);if(gl.length)rows.push(['Giochi',gl.map(x=>byGame()[x][0]).join(', ')]);
   if(j.signals.length)rows.push(['Momenti difficili',j.signals.map(nice).join(', ')]);
   if(a.goal)rows.push(['Obiettivo',headline(j)]);
  }else{if(a.concern)rows.push(['Da dove parti',question(j,'concern')[2].find(o=>o.id===a.concern)?.label||'']);if(a.boundary)rows.push(['Cosa proteggi',question(j,'boundary')[2].find(o=>o.id===a.boundary)?.label||'']);if(j.signals.length)rows.push(['Momenti difficili',j.signals.map(nice).join(', ')])}
  const lead=fam?'Stare accanto a chi gioca consuma. OUTPLAY può darti strumenti e parole, ma funziona se ti prendi sul serio anche tu.':g>=2?'Hai già fatto la parte più difficile: guardare le cose come stanno. Da qui non serve essere perfetti. Basta tornare.':'OUTPLAY non fa miracoli da solo: funziona se ci metti del tuo. Non serve essere perfetti. Serve dirsi la verità.';
  const vows=fam?['Mi prendo cura anche di me, non solo di chi gioca','Parlo di fatti, senza accuse e senza coprire i debiti','Chiedo aiuto quando non basto']:['Mi dico la verità su soldi e tempo','Uso il Laboratorio per capire, non per giocare','Quando arriva la voglia, prima apro OUTPLAY'];
  open(j,'Il tuo impegno','<p class="journey-hint">'+esc(lead)+'</p>'+(rows.length?'<div class="journey-start"><small>Il tuo punto di partenza</small>'+rows.map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>':'')+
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
  if(key==='profile'&&j.pledged===undefined&&!j.complete){pledge(j);return}
  if(key==='profile'){if(!j.complete||j.active)finish(j);open(j,j.answers.role==='family'?'Il tuo percorso di sostegno':'Il tuo percorso',renderCard(j));return}
  const [heading,sub,opts]=question(j,key);
  const skip=btn('Riprendo più tardi','journeypause','textbtn');
  if(j.revealed){const [big,note,figure]=reveal(j,key);open(j,heading,'<div class="journey-reveal" aria-live="polite"><strong>'+esc(big)+'</strong><p>'+esc(note)+'</p>'+(figure||'')+'</div><div class="journey-actions">'+btn('Avanti','journeynext')+btn('Cambia risposta','journeyundo','ghost')+'</div><div class="journey-foot">'+skip+'</div>');return}
  let controls;
  if(key==='game'){const sel=j.answers.games||[];controls='<div class="journey-choices">'+opts.map(o=>'<button class="journey-opt" aria-pressed="'+sel.includes(o.id)+'" data-act="journeygame:'+o.id+'">'+esc(o.label)+(sel.includes(o.id)&&o.id!=='skip'?'<b>✓</b>':'')+'</button>').join('')+'</div>'+btn('Avanti','journeygames');}
  else if(key==='triggers'){controls='<div class="journey-choices">'+opts.map(o=>'<button class="journey-opt" aria-pressed="'+j.signals.includes(o.id)+'" data-act="journeysignal:'+o.id+'">'+esc(o.label)+(j.signals.includes(o.id)?'<b>'+String(j.signals.indexOf(o.id)+1)+'</b>':'')+'</button>').join('')+'</div>'+btn(j.signals.length?'Avanti':'Non saprei','journeysignals');}
  else if(j.adjusting&&['hours','spend'].includes(key)){const val=Number(j.answers[key])||(key==='hours'?5:350),suffix=key==='hours'?' ore':' €';controls='<label class="journey-range" for="journey-custom">La tua stima <output id="journey-custom-value" for="journey-custom">'+fmt(val)+suffix+'</output></label><input id="journey-custom" type="range" min="0" max="'+(key==='hours'?168:20000)+'" step="'+(key==='hours'?1:10)+'" value="'+val+'"><div class="journey-actions">'+btn('Conferma la stima','journeyexact')+btn('Torna alle scelte','journeyadjust','ghost')+'</div>'}
  else controls='<div class="journey-choices">'+opts.map(o=>btn(esc(o.label),'journeypick:'+o.id,'journey-opt'+(j.answers[key]===o.id?' selected':''))).join('')+'</div>'+(['hours','spend'].includes(key)?btn('Scegli un altro valore','journeyadjust','ghost'):'');
  open(j,heading,'<p class="journey-hint">'+esc(sub)+'</p>'+controls+(WHY[key]?'<p class="journey-why"><b>A cosa serve</b>'+esc(WHY[key])+'</p>':'')+'<div class="journey-foot">'+(j.step?btn('Indietro','journeyback','textbtn'):'')+skip+'</div>');
 }
 function begin(restart=false){const j=get();j.adjusting=false;if(restart){j.step=0;j.revealed=false;j.complete=false;delete j.pledged}j.active=true;persist(j);show()}
 function action(a,v){if(!a.startsWith('journey'))return false;const j=get(),key=steps(j)[j.step];
  switch(a){
   case 'journeyopen':begin();break;
   case 'journeynopledge':j.pledged=0;persist(j);show();break;
   case 'journeyedit':begin(true);break;
   case 'journeycard':if(j.complete){j.step=last(j);show()}else if(s.journeyCard){const saved={...s.journeyCard,step:last(s.journeyCard)};open(saved,saved.answers.role==='family'?'Il tuo percorso di sostegno':'Il tuo percorso',renderCard(saved))}else begin();break;
   case 'journeyadjust':if(['spend','hours'].includes(key)){j.adjusting=!j.adjusting;persist(j);show()}break;
   case 'journeyexact':if(['spend','hours'].includes(key))pick(j,key,String($('#journey-custom')?.value),true);break;
   case 'journeypick':pick(j,key,v);break;
   case 'journeysignal':if(key==='triggers'&&signalOptions(j).includes(v)){if(j.signals.includes(v))j.signals=j.signals.filter(x=>x!==v);else if(j.signals.length<3)j.signals.push(v);else{notify('Puoi scegliere tre momenti. Tocca uno di quelli selezionati per sostituirlo.');break}persist(j);show()}break;
   case 'journeygame':if(key==='game'&&question(j,'game')[2].some(o=>o.id===v)){let sel=(j.answers.games||[]).filter(x=>x!=='skip');if(v==='skip')sel=(j.answers.games||[]).includes('skip')?[]:['skip'];else sel=sel.includes(v)?sel.filter(x=>x!==v):[...sel,v];j.answers.games=sel;j.answers.game=sel[0]||undefined;persist(j);show()}break;
   case 'journeygames':if(key==='game'){if(!(j.answers.games||[]).length){notify('Scegli almeno un gioco, oppure «Non ne ho uno».');break}j.answers.game=j.answers.games[0];advance(j,key)}break;
   case 'journeysignals':if(key==='triggers')advance(j,key);break;
   case 'journeyrole':{const q=get();q.active=true;if(q.answers.role!==v){q.answers={};q.signals=[]}q.answers.role=v;q.step=1;q.revealed=false;persist(q);show();break}
   case 'journeynext':if(j.revealed&&j.step<last(j)){j.step++;j.revealed=false;persist(j);show()}break;
   case 'journeyundo':j.revealed=false;persist(j);show();break;
   case 'journeyback':if(j.step){j.adjusting=false;j.step--;j.revealed=false;persist(j);show()}break;
   case 'journeylab':case 'journeypause':j.active=false;persist(j);closeModal();go(a==='journeylab'?'laboratorio':'oggi');break;
   default:return false;
  }return true
 }
 document.addEventListener('input',e=>{if(e.target.id==='journey-custom'){const el=$('#journey-custom-value');if(el)el.textContent=fmt(e.target.value)+' €'}});
 return {begin,action};
})();
