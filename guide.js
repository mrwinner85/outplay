'use strict';
// Guide: a short interactive tour when you sit at a table for the first time,
// then small, progressive "Lo sapevi?" tips while you play in Sala mode (no
// X-ray): one trick at a time, at the moment it happens, in the player's words.
const Guide=(()=>{
 const eur=c=>(c/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
 const pct=x=>(x*100).toLocaleString('it-IT',{maximumFractionDigits:1})+'%';
 const watch={
  slot:['Le “vincite” più piccole della puntata','I due simboli uguali con il terzo che scivola via','Il respin e i giri gratis'],
  video:['Le vincite che valgono meno della puntata','Le lune che si fermano “a un passo”','Autoplay e Turbo, che tolgono le pause'],
  roulette:['Lo zero, che fa guadagnare il banco','Le serie di rossi o neri sul tabellone','La voglia di alzare la puntata dopo una perdita'],
  blackjack:['Le decisioni che costano soldi senza che te ne accorga','L’assicurazione offerta quando il banco mostra un asso','Le serie di mani vinte o perse'],
  baccarat:['La puntata sul Pareggio che paga 8 volte','Il tabellone delle serie, che non prevede nulla','La commissione sul Banco'],
  def:['Quanto vale davvero una fiche','Il tempo che passa senza accorgertene','Le vincite che ti fanno dimenticare le perdite']
 };
 // ---------- entry tour ----------
 let tour=null;
 const layer=()=>{let el=document.getElementById('gg-layer');if(!el){el=document.createElement('div');el.id='gg-layer';document.body.appendChild(el)}return el};
 function steps(k){
  return [
   {head:'Benvenuto al tavolo',body:'Qui tutto è fatto come in un casinò online vero: grafica, suoni, velocità. Gioca come faresti di solito. Le fiche sono virtuali: non rischi un euro.'},
   {target:'#lc-xray',head:'I Raggi X',body:'Quando vuoi, premi qui: il tavolo si “spoglia” e vedi i soldi in euro, le probabilità vere e cosa sta succedendo davvero. Puoi accenderli e spegnerli quando vuoi.'},
   {head:'I trucchi, uno alla volta',body:'Anche senza Raggi X, mentre giochi ti faremo notare i trucchi del gioco nel momento esatto in cui succedono. Un piccolo avviso in basso: puoi ignorarlo, chiuderlo o approfondire.',demo:true},
   {head:'In questo gioco, tieni d’occhio…',list:watch[k]||watch.def,body:'Non te lo diciamo tutto subito: lo scoprirai giocando.'}
  ];
 }
 function show(){
  if(!tour)return;const st=steps(tour.k),i=tour.i,step=st[i],el=layer();
  const t=step.target&&document.querySelector(step.target);let ring='',pos='gg-center',style='';
  if(t){const r=t.getBoundingClientRect();ring='<div class="gg-ring" style="left:'+(r.left-6)+'px;top:'+(r.top-6)+'px;width:'+(r.width+12)+'px;height:'+(r.height+12)+'px"></div>';
   pos='gg-anchored';style=' style="top:'+Math.min(window.innerHeight-260,r.bottom+18)+'px;'+(r.left>window.innerWidth/2?'right:'+Math.max(12,window.innerWidth-r.right)+'px':'left:'+Math.max(12,r.left)+'px')+'"'}
  el.innerHTML='<div class="gg-shade'+(t?' gg-holed':'')+'"></div>'+ring+
   '<section class="gg-card '+pos+'"'+style+' role="dialog" aria-modal="true" aria-labelledby="gg-h"><small>GUIDA RAPIDA · '+(i+1)+' DI '+st.length+'</small><h3 id="gg-h">'+esc(step.head)+'</h3><p>'+esc(step.body)+'</p>'+
   (step.list?'<ul>'+step.list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
   (step.demo?'<div class="gg-demo">'+bubble({kicker:'Lo sapevi?',head:'Esempio di avviso',body:'Compare qui sotto, resta qualche secondo e poi sparisce.'},true)+'</div>':'')+
   '<div class="gg-nav"><span class="gg-dots">'+st.map((_,j)=>'<i class="'+(j===i?'on':'')+'"></i>').join('')+'</span>'+(i?btn('Indietro','gg-prev','ghost'):btn('Salta la guida','gg-skip','textbtn'))+btn(i===st.length-1?'Inizia a giocare':'Avanti','gg-next')+'</div></section>';
  el.className='gg-open';el.querySelector('.gg-card [data-act="gg-next"]')?.focus();
 }
 function start(k){if(!k)return;tour={k,i:0};show()}
 function end(){if(tour){s.guideSeen={...(s.guideSeen||{}),[tour.k]:Date.now()};save()}tour=null;const el=document.getElementById('gg-layer');if(el){el.innerHTML='';el.className=''}}
 function maybeIntro(k){if(!k||s.guideSeen?.[k]||page!==k||Theatre.xray())return;setTimeout(()=>{if(page===k&&!document.getElementById('dialog').open)start(k)},250)}
 window.addEventListener('resize',()=>{if(tour)show()});
 document.addEventListener('keydown',e=>{if(tour&&e.key==='Escape')end()});
 // ---------- progressive tips ----------
 const isWin=r=>r.returned>=r.stake;
 const streak=(rows,f)=>{let n=0;for(let i=rows.length-1;i>=0&&f(rows[i]);i--)n++;return n};
 const TIPS=[
  {id:'ldw',test:(r)=>r.returned>0&&r.returned<r.stake,
   make:r=>({head:'Quella “vincita” era una perdita',body:'Hai puntato '+eur(r.stake)+' e ne sono tornati '+eur(r.returned)+'. Luci e suoni festeggiano, ma ci hai rimesso '+eur(r.stake-r.returned)+'.',
    more:'Si chiama “perdita travestita da vincita”. Le slot moderne la usano di continuo: il cervello registra la festa, non il conto. Il risultato è che ricordi di aver vinto spesso anche quando il saldo scende. Un modo semplice per difenderti: guarda sempre il saldo, non la scritta “vincita”.'})},
  {id:'near',test:(r,rows,k)=>r.returned<=r.stake&&(r.near||(k==='slot'&&r.outcome?.[0]===r.outcome?.[1]&&r.outcome?.[1]!==r.outcome?.[2])||(k==='video'&&r.fringe)),
   make:(r,k)=>({head:'“Per un pelo”? Non esiste',body:k==='video'?'La luna che si ferma appena fuori dalla linea è messa lì apposta: sembra un quasi bonus, ma è un giro perso come gli altri.':'Due simboli uguali e il terzo che scivola via: sembra che tu ci sia andato vicino. Per la macchina è un giro perso come tutti gli altri.',
    more:'Ogni giro è indipendente: il rullo non sa cosa è uscito prima e non “si avvicina”. Il quasi-vincita però attiva nel cervello circuiti simili a quelli di una vincita vera, e la voglia di riprovare cresce. Per questo i giochi la fanno vedere più spesso di quanto il caso farebbe pensare.'})},
  {id:'respin',test:r=>r.respin!=null,
   make:()=>({head:'Il respin non ti avvicina al premio',body:'Il terzo rullo rigira e tu trattieni il fiato. Ma la probabilità di centrare il simbolo è la stessa di prima: 1 su 6.',
    more:'Il respin è un secondo tentativo già incluso nel conto della macchina: il suo valore medio è stato tolto dalle altre vincite. Ti regala un momento di suspense in più, non soldi in più.'})},
  {id:'free',test:r=>!!r.free,
   make:r=>({head:'I giri gratis li hai già pagati',body:'Sembrano un regalo, ma il loro valore medio è compreso nel margine della slot: li paghi un po’ alla volta con le giocate normali.',
    more:'Il bonus arriva raramente apposta: l’attesa ti tiene al tavolo. Quando arriva, la vincita sembra grande, ma va divisa per tutti i giri pagati per ottenerla. In questa slot i giri gratis escono in media una volta ogni '+(Physics.SLOT?.moon?Physics.SLOT.moon**3:125)+' giri.'})},
  {id:'zero',test:(r,rows,k)=>k==='roulette'&&r.outcome===0,
   make:()=>({head:'Lo zero è il guadagno del banco',body:'Quando esce lo zero perdono quasi tutte le puntate. È una casella su 37, e da sola basta al casinò per guadagnare sempre.',
    more:'Se la roulette avesse solo 36 numeri, a lungo andare né tu né il banco guadagnereste. Lo zero sposta il conto: su ogni euro puntato, in media il banco trattiene 2,7 centesimi. Non importa su cosa punti: il margine è lo stesso.'})},
  {id:'streak',test:(r,rows,k)=>{if(k!=='roulette'||typeof r.outcome!=='number'||r.outcome===0)return false;const c=Physics.color(r.outcome);return streak(rows,x=>typeof x.outcome==='number'&&x.outcome!==0&&Physics.color(x.outcome)===c)>=3},
   make:r=>({head:'Il '+(Physics.color(r.outcome)==='red'?'nero':'rosso')+' non è “in ritardo”',body:'Tre o più colori uguali di fila fanno pensare che l’altro “debba” uscire. La pallina non ricorda nulla: al prossimo giro è ancora 18 su 37.',
    more:'È la fallacia del giocatore. Il tabellone con gli ultimi numeri sta lì per farti vedere schemi che non esistono e spingerti a puntare. Nessun sistema basato sulle serie cambia il margine del banco.'})},
  {id:'chase',test:(r,rows)=>{const p=rows.at(-2);return p&&p.returned<p.stake&&r.stake>p.stake},
   make:(r,k,rows)=>({head:'Hai alzato la puntata dopo una perdita',body:'Da '+eur(rows.at(-2).stake)+' a '+eur(r.stake)+'. È normale volersi rifare, ma il gioco non ti deve nulla.',
    more:'Si chiama rincorsa. Puntare di più non aumenta la probabilità di vincere: aumenta solo quanto puoi perdere. I sistemi che raddoppiano dopo ogni perdita (come la Martingala) prima o poi incontrano una serie negativa che svuota il conto.'})},
  {id:'bjcost',test:(r,rows,k)=>k==='blackjack'&&Number.isFinite(r.choiceCost)&&r.choiceCost>=Math.max(5,r.stake*.04),
   make:r=>({head:'Questa scelta ti è costata',body:'Rispetto alla mossa migliore, questa decisione costa in media '+eur(r.choiceCost)+'. Anche quando va bene, alla lunga si paga.',
    more:'Nel blackjack le tue scelte contano: con la strategia ottimale il banco trattiene circa lo 0,5%, con scelte “a sensazione” anche il 2-4%. I casinò lo sanno e contano sul fatto che si gioca d’istinto.'})},
  {id:'tie',test:(r,rows,k)=>k==='baccarat'&&r.bet==='tie',
   make:()=>({head:'Il Pareggio paga tanto perché conviene al banco',body:'8 volte la puntata sembra molto. Ma il pareggio esce meno di una volta su 10, e su questa puntata il banco trattiene oltre il 14%.',
    more:'Sul Banco il margine è circa 1,06%, sul Giocatore 1,24%, sul Pareggio 14,4%. Le puntate con i premi più alti sono quasi sempre quelle in cui perdi di più.'})},
  {id:'bigwin',test:r=>r.returned>=r.stake*5,
   make:(r,k,rows)=>({head:'Questa la ricorderai. Le altre no',body:'Hai vinto '+eur(r.returned-r.stake)+'. È il momento in cui smettere sembra più difficile, ed è proprio per questo il momento migliore.',
    more:'La memoria tiene le vincite e cancella le perdite. Finora in questa sessione hai puntato '+eur(rows.reduce((a,x)=>a+x.stake,0))+' e ne sono tornati '+eur(rows.reduce((a,x)=>a+x.returned,0))+'. Le grandi vincite sono rare apposta: rendono indimenticabile un gioco che, in media, fa perdere.'})},
  {id:'lossrun',test:rows=>false,testRows:rows=>streak(rows,x=>!isWin(x))>=5,
   make:(r,k,rows)=>({head:'Il prossimo giro non “deve” pagare',body:'Sono '+streak(rows,x=>!isWin(x))+' giocate in perdita di fila. La voglia di recuperare è normale, ma il gioco non tiene il conto.',
    more:'Dopo una serie negativa ci si sente “in credito” con la fortuna. Non esiste: ogni giro riparte da zero, con lo stesso margine a favore del banco. Spesso la cosa migliore da fare è proprio fermarsi qui.'})},
  // background tips: appear in order when nothing else happens
  {id:'chips',bg:3,make:()=>({head:'Fiche, crediti, monete: sono soldi',body:'I giochi online mostrano “crediti” o “fiche” invece di euro. 100,00 qui vuol dire 100 €. Non è un caso.',
    more:'Gettoni e crediti allontanano il pensiero dei soldi veri: si punta più facilmente e più a lungo. Prova a leggere ogni numero sul tavolo come euro. Con i Raggi X accesi lo facciamo noi per te.'})},
  {id:'auto',test:()=>typeof SlotLive!=='undefined'&&SlotLive.autoOn?.()||typeof AuroraRoom!=='undefined'&&AuroraRoom.autoOn?.(),
   make:()=>({head:'Il gioco automatico toglie le pause',body:'Con l’autoplay i giri partono da soli, uno ogni pochi secondi. Non c’è più il momento in cui decidi se continuare.',
    more:'A questo ritmo si fanno centinaia di giri all’ora. Ogni giro trattiene una piccola parte della puntata, e le piccole parti si sommano in fretta. Le pause sono il tuo strumento di controllo: l’autoplay le cancella.'})},
  {id:'margin',bg:10,make:(r,k,rows)=>{const st=rows.reduce((a,x)=>a+x.stake,0),ret=rows.reduce((a,x)=>a+x.returned,0);return {head:'Il conto dopo '+rows.length+' giocate',body:'Hai messo sul tavolo '+eur(st)+' in tutto e ne sono tornati '+eur(ret)+'. Non hai “speso” '+eur(st)+': hai rigirato più volte gli stessi soldi.',
    more:'A ogni giro il banco trattiene in media una piccola percentuale della puntata. Su un giro non si vede, su cento sì. È così che un gioco “quasi pari” diventa una perdita sicura nel tempo: non serve sfortuna, basta giocare abbastanza.'}}},
  {id:'time',bg:25,make:()=>({head:'Hai guardato l’orologio?',body:'Nei casinò non ci sono orologi né finestre, e online il giro dopo parte in un attimo. Il tempo vola più di quanto pensi.',
    more:'Velocità e assenza di pause sono progettate per farti perdere la cognizione del tempo. Un trucco semplice: decidi prima quanto restare e metti una sveglia. Con i Raggi X vedi tempo al tavolo e ritmo di gioco.'})}
 ];
 const GAP_ROUNDS=3,GAP_MS=15000,SHOW=11000;
 let lastEval='',lastTipRow=-99,lastTipAt=0,hideTimer=0,current=null,sessionId='';
 function seen(id){return !!s.tipsSeen?.[id]}
 function markSeen(id,head){s.tipsSeen={...(s.tipsSeen||{}),[id]:{at:Date.now(),head}};save()}
 function pick(k,rows){
  const r=rows.at(-1);
  for(const t of TIPS){if(seen(t.id))continue;
   if(t.bg!=null){if(rows.length>=t.bg)return t;continue}
   const ok=t.testRows?t.testRows(rows):t.test(r,rows,k);if(ok)return t}
  return null;
 }
 function bubble(c,demo){
  return '<div class="gg-tip'+(demo?' gg-tip-demo':'')+'" role="status"><span class="gg-bulb" aria-hidden="true">💡</span><div><small>'+esc(c.kicker||'Lo sapevi?')+'</small><strong>'+esc(c.head)+'</strong><p>'+esc(c.body)+'</p>'+(demo?'':'<div class="gg-tip-act">'+btn('Approfondisci','gg-more','textbtn')+btn('Ok','gg-ok','textbtn')+'</div>')+'</div>'+(demo?'':'<button type="button" class="gg-x" data-act="gg-ok" aria-label="Chiudi">×</button>')+'</div>';
 }
 function coach(){let el=document.getElementById('gg-coach');if(!el){el=document.createElement('div');el.id='gg-coach';document.body.appendChild(el)}return el}
 function hide(){clearTimeout(hideTimer);const el=document.getElementById('gg-coach');if(el){el.classList.remove('on');el.innerHTML=''}}
 function present(c){
  current=c;const el=coach();el.innerHTML=bubble(c);el.classList.add('on');
  clearTimeout(hideTimer);const arm=()=>{clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!el.matches(':hover'))hide();else arm()},SHOW)};arm();
 }
 function attach(k){
  if(!Theatre.active()||Theatre.xray()||tour||!s.labSession){if(Theatre.xray())hide();return}
  if(sessionId!==s.labSession.id){sessionId=s.labSession.id;lastEval='';lastTipRow=-99;lastTipAt=0}
  const rows=sessionRows(),r=rows.at(-1);
  if(!r||r.id===lastEval||inMotion||document.getElementById('dialog').open)return;
  if(k==='slot'&&typeof SlotLive!=='undefined'&&SlotLive.busy()>0){setTimeout(()=>attach(k),SlotLive.busy()+60);return}
  lastEval=r.id;
  if(rows.length<3||rows.length-lastTipRow<GAP_ROUNDS||Date.now()-lastTipAt<GAP_MS)return;
  const t=pick(k,rows);if(!t)return;
  const c=t.make(r,k,rows);c.id=t.id;const n=Object.keys(s.tipsSeen||{}).length+1;c.kicker='Trucco '+n+' di '+TIPS.length;
  markSeen(t.id,c.head);lastTipRow=rows.length;lastTipAt=Date.now();present(c);
 }
 function action(a){
  if(!a.startsWith('gg-'))return false;
  const st=tour&&steps(tour.k);
  if(a==='gg-next'){if(!tour)return true;if(tour.i>=st.length-1)end();else{tour.i++;show()}return true}
  if(a==='gg-prev'){if(tour&&tour.i>0){tour.i--;show()}return true}
  if(a==='gg-skip'){end();return true}
  if(a==='gg-start'){closeModal();start(page);return true}
  if(a==='gg-ok'){hide();return true}
  if(a==='gg-more'){const c=current;hide();if(!c)return true;
   openModal('LO SAPEVI? &nbsp;·&nbsp; APPROFONDIMENTO',esc(c.head),'<p class="dialogtext">'+esc(c.body)+'</p><div class="gg-deep">'+esc(c.more)+'</div><div class="buttons">'+btn('Torna al gioco','close')+(Theatre.active()?btn('Vedilo con i Raggi X','gg-xray','ghost'):'')+btn('Tutti i trucchi scoperti','gg-list','textbtn')+'</div>');return true}
  if(a==='gg-xray'){closeModal();Theatre.enterPhase('xray');return true}
  if(a==='gg-list'){const got=TIPS.filter(t=>seen(t.id));
   openModal('LO SAPEVI?','Trucchi scoperti: '+got.length+' di '+TIPS.length,'<p class="dialogtext">Si sbloccano giocando, nel momento in cui succedono.</p><div class="accountlines">'+TIPS.map(t=>{const v=s.tipsSeen?.[t.id];return line(v?'✓':'·',esc(v?(v.head||'Scoperto'):'Ancora da scoprire'))}).join('')+'</div>'+btn('Chiudi','close','ghost'));return true}
  return false;
 }
 return {start,maybeIntro,attach,hide,action,end};
})();
