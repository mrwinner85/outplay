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
  {id:'margin',bg:10,make:(r,k,rows)=>{const st=rows.reduce((a,x)=>a+x.stake,0),ret=rows.reduce((a,x)=>a+x.returned,0),d=ret-st;let rate=0;try{rate=optimalRate({...r,game:k})}catch(e){}const per=rate?(rate*100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €':'una parte';
   return d>0?{head:'Dopo '+rows.length+' giocate sei sopra di '+eur(d),body:'All’inizio capita spesso. Ma su ogni 100 € puntati il banco se ne tiene in media '+per+': se continui, il conto gira dalla sua parte.',
    more:'Chi vince all’inizio tende a restare di più e a puntare di più: è il momento in cui il gioco aggancia. I soldi che hai in più adesso sono tuoi solo se smetti. Se continui, li stai solo prestando al banco.'}
   :{head:'Dopo '+rows.length+' giocate sei sotto di '+eur(-d),body:'Hai puntato '+eur(st)+' in tutto e ti sono tornati '+eur(ret)+'. Non è sfortuna: su ogni 100 € puntati il banco se ne tiene in media '+per+'.',
    more:'Questa cifra non si recupera continuando: più giocate fai, più volte il banco prende la sua parte. Può andarti bene per un po’, ma il conto finale va in una direzione sola.'}}},
  {id:'time',bg:25,make:()=>({head:'Hai guardato l’orologio?',body:'Nei casinò non ci sono orologi né finestre, e online il giro dopo parte in un attimo. Il tempo vola più di quanto pensi.',
    more:'Velocità e assenza di pause sono progettate per farti perdere la cognizione del tempo. Un trucco semplice: decidi prima quanto restare e metti una sveglia. Con i Raggi X vedi tempo al tavolo e ritmo di gioco.'})}
 ];
 const GAP_ROUNDS=3,GAP_MS=15000,SHOW=11000,LINE_SHOW=9000;let retry=0;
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
 // ---------- one line per round ----------
 const MORE={
  ldw:'Si chiama “perdita travestita da vincita”. Luci, suoni e la scritta “vincita” partono anche quando incassi meno di quanto hai puntato. Il cervello registra la festa, non il conto: per questo sembra di vincere spesso mentre il saldo scende. Guarda sempre il saldo, non la scritta.',
  near:'Ogni giro è indipendente: la macchina non “si avvicina” al premio. Il quasi-vincita però accende nel cervello gli stessi circuiti di una vincita vera, e la voglia di riprovare cresce. I giochi lo mostrano spesso proprio per questo.',
  edge:'A ogni giocata il banco trattiene in media una piccola percentuale della puntata. Su un giro non si vede, su cento sì. Non serve sfortuna per perdere: basta giocare abbastanza a lungo.',
  churn:'Con 100 € in tasca si può arrivare a puntarne 1.000 in una sera, perché ogni volta rigiochi quello che ti torna. Il banco prende la sua parte su ogni puntata, non sui 100 € iniziali. Per questo si perde molto più in fretta di quanto sembri.',
  pace:'La velocità è il vero moltiplicatore delle perdite. Un gioco con un margine “piccolo”, giocato centinaia di volte l’ora, costa più di un gioco con un margine grande giocato di rado.',
  memory:'Dadi, palline e rulli non hanno memoria. Dopo dieci perdite la probabilità è identica a quella del primo giro. La sensazione che “adesso deve uscire” ha un nome: fallacia del giocatore.',
  win:'Le vincite restano impresse, le perdite scivolano via. È il motivo per cui si ricorda “quella sera che ho vinto” e non quanto è costato arrivarci. Il momento in cui sei sopra è quello in cui fermarsi conviene di più.',
  gross:'Il tavolo ti mostra l’incasso lordo, che comprende la tua puntata. Il guadagno vero è solo la differenza. È un modo semplice per far sembrare le vincite più grandi.',
  cover:'Coprire tanti numeri fa vincere più spesso, ma vincite più piccole; coprirne pochi fa vincere di rado, ma di più. Il margine del banco è identico: 2,7% su ogni euro, qualunque combinazione scegli.',
  choice:'Nel blackjack le decisioni contano: con la strategia ottimale il banco trattiene circa lo 0,5%, giocando “a sensazione” anche il 2-4%. Ogni scelta lontana dalla migliore ha un costo medio preciso.',
  chase:'Alzare la puntata per rifarsi si chiama rincorsa. Non aumenta la probabilità di vincere: aumenta solo quanto puoi perdere al prossimo giro.'
 };
 function narrate(k,r,rows){
  const n=rows.length,net=r.returned-r.stake,staked=rows.reduce((a,x)=>a+x.stake,0),back=rows.reduce((a,x)=>a+x.returned,0),tot=back-staked;
  let rate=0;try{rate=optimalRate({...r,game:k})}catch(e){}
  const p=rows.at(-2),ms=Math.max(1,Date.now()-(s.labSession?.at||Date.now())),perHour=Math.round(n/(ms/3600000));
  const L=(tone,head,text,more)=>({tone,head,text,more});
  const lost='Hai perso '+eur(-net),won='Hai vinto '+eur(net);
  const sofar=tot<0?'Dall’inizio sei sotto di '+eur(-tot)+'.':tot>0?'Dall’inizio sei ancora sopra di '+eur(tot)+'.':'Dall’inizio sei in pari.';
  const slotty=k==='slot'||k==='video'||k==='pioggia';
  if(p&&p.returned<p.stake&&r.stake>p.stake&&net<0)return L('bad',lost,'Avevi alzato la puntata da '+eur(p.stake)+' a '+eur(r.stake)+' per recuperare. Puntare di più non fa vincere di più: fa solo perdere più in fretta.','chase');
  if(r.returned>0&&net<0)return L('bad',lost+', anche se il gioco festeggia','Hai puntato '+eur(r.stake)+' e te ne ha ridati '+eur(r.returned)+'. La scritta «vincita» conta solo quello che torna, non quello che hai messo.','ldw');
  if(k==='roulette'&&typeof r.outcome==='number'){
   const num='Esce il '+r.outcome+' '+(r.outcome===0?'verde':Physics.color(r.outcome)==='red'?'rosso':'nero')+'. ';
   let cover=0;try{cover=new Set((r.tickets||[]).flatMap(t=>t.parts.flatMap(([ns])=>ns))).size}catch(e){}
   if(r.outcome===0&&net<0)return L('bad',lost,'È uscito lo zero. Con lo zero perdono quasi tutte le puntate: è la casella con cui il banco guadagna.','edge');
   if(net>0)return L('good',won,num+'Il tavolo scrive «'+eur(r.returned)+'» perché ci mette dentro anche la tua puntata. '+sofar,'gross');
   if(net===0)return L('calm','Né vinto né perso',num+'Ti torna esattamente quello che avevi puntato.','churn');
   const v=[
    cover?num+'Avevi coperto '+cover+' numeri su 37: vuol dire che perdi '+(37-cover)+' volte su 37.':null,
    num+'Su ogni 100 € puntati alla roulette il banco se ne tiene in media 2,70, qualunque puntata tu scelga.',
    num+'Finora hai puntato '+eur(staked)+' e ti sono tornati '+eur(back)+'. '+sofar,
    num+'Il prossimo giro non dipende da questo: ogni numero ha sempre 1 probabilità su 37.'
   ],m=['cover','edge','churn','memory'];
   let i=n%v.length;while(!v[i])i=(i+1)%v.length;
   return L('bad',lost,v[i],m[i]);
  }
  if(k==='blackjack'&&Number.isFinite(r.choiceCost)&&r.choiceCost>=1)return L(net>0?'good':'bad',net>0?won:net<0?lost:'Mano pari','Con la mossa migliore, in mani come questa avresti in media '+eur(r.choiceCost)+' in più. Giocare a istinto costa.','choice');
  if(slotty&&net<0&&(r.near||r.fringe||(k==='slot'&&r.outcome?.[0]===r.outcome?.[1])))return L('bad',lost,'Sembrava quasi fatta? Un «quasi» vale zero. Il prossimo giro riparte da capo, con le stesse probabilità di prima.','near');
  if(net>0){
   if(tot<0)return L('good',won,'Però d'+sofar.slice(1)+' Una vincita si ricorda, le perdite di prima no.','win');
   return L('good',won,'Ora sei sopra di '+eur(tot)+'. Se continui a giocare, in media il gioco se li riprende: è fatto per questo.','win');
  }
  if(net===0)return L('calm','Né vinto né perso','Ti torna esattamente quello che avevi puntato.','churn');
  const unit=slotty?'giri':k==='blackjack'||k==='baccarat'||k==='poker'?'mani':'giocate';
  const v=[
   'Finora hai puntato '+eur(staked)+' in tutto e ti sono tornati '+eur(back)+'. '+sofar,
   rate?'Su ogni 100 € puntati a questo gioco, il banco se ne tiene in media '+(rate*100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'. Sempre, a ogni giocata.':null,
   sofar+' Il gioco non «deve» ridarteli: ogni giocata è slegata da quelle di prima.',
   n>=5&&ms>60000&&rate?'Stai facendo circa '+perHour+' '+unit+' l’ora. A questo ritmo si perdono in media '+eur(Math.round(staked/n*rate*perHour))+' ogni ora.':null
  ],m=['churn','edge','memory','pace'];
  let i=n%v.length;while(!v[i])i=(i+1)%v.length;
  return L('bad',lost,v[i],m[i]);
 }
 function linePill(c){
  return '<div class="gg-line gg-'+c.tone+'" role="status"><i aria-hidden="true"></i><p><b>'+esc(c.head)+'</b>'+esc(c.text)+'</p><button type="button" data-act="gg-why" aria-label="Perché? Approfondisci">Perché?</button></div>';
 }
 function attach(k){
  if(!Theatre.active()||tour||!s.labSession){return}
  if(sessionId!==s.labSession.id){sessionId=s.labSession.id;lastEval='';lastTipRow=-99;lastTipAt=0;hide()}
  const rows=sessionRows(),r=rows.at(-1);
  if(!r||r.id===lastEval||inMotion||document.getElementById('dialog').open)return;
  if(k==='slot'&&typeof SlotLive!=='undefined'&&SlotLive.busy()>0){clearTimeout(retry);retry=setTimeout(()=>{if(page===k)attach(k)},SlotLive.busy()+60);return}
  lastEval=r.id;
  const x=Theatre.xray();
  if(x){hide();return}
  if(!x&&rows.length>=3&&rows.length-lastTipRow>=GAP_ROUNDS&&Date.now()-lastTipAt>=GAP_MS){
   const t=pick(k,rows);
   if(t){const c=t.make(r,k,rows);c.id=t.id;const n=Object.keys(s.tipsSeen||{}).length+1;c.kicker='Trucco '+n+' di '+TIPS.length;
    markSeen(t.id,c.head);lastTipRow=rows.length;lastTipAt=Date.now();present(c);return}
  }
  if(document.querySelector('#gg-coach .gg-tip')&&Date.now()-lastTipAt<5000)return;
  const c=narrate(k,r,rows);if(!c)return;
  current={head:'Perché?',body:c.head+'. '+c.text,more:MORE[c.more]||MORE.edge};
  const el=coach();el.innerHTML=linePill(c);el.classList.add('on');
  clearTimeout(hideTimer);const arm=()=>{clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!el.matches(':hover'))hide();else arm()},LINE_SHOW)};arm();
 }
 function action(a){
  if(!a.startsWith('gg-'))return false;
  const st=tour&&steps(tour.k);
  if(a==='gg-next'){if(!tour)return true;if(tour.i>=st.length-1)end();else{tour.i++;show()}return true}
  if(a==='gg-prev'){if(tour&&tour.i>0){tour.i--;show()}return true}
  if(a==='gg-skip'){end();return true}
  if(a==='gg-start'){closeModal();start(page);return true}
  if(a==='gg-ok'){hide();return true}
  if(a==='gg-more'||a==='gg-why'){const c=current;hide();if(!c)return true;
   openModal('LO SAPEVI? &nbsp;·&nbsp; APPROFONDIMENTO',esc(a==='gg-why'?'Cosa è successo davvero':c.head),'<p class="dialogtext">'+esc(c.body)+'</p><div class="gg-deep">'+esc(c.more)+'</div><div class="buttons">'+btn('Torna al gioco','close')+(Theatre.active()?btn('Vedilo con i Raggi X','gg-xray','ghost'):'')+btn('Tutti i trucchi scoperti','gg-list','textbtn')+'</div>');return true}
  if(a==='gg-xray'){closeModal();Theatre.enterPhase('xray');return true}
  if(a==='gg-list'){const got=TIPS.filter(t=>seen(t.id));
   openModal('LO SAPEVI?','Trucchi scoperti: '+got.length+' di '+TIPS.length,'<p class="dialogtext">Si sbloccano giocando, nel momento in cui succedono.</p><div class="accountlines">'+TIPS.map(t=>{const v=s.tipsSeen?.[t.id];return line(v?'✓':'·',esc(v?(v.head||'Scoperto'):'Ancora da scoprire'))}).join('')+'</div>'+btn('Chiudi','close','ghost'));return true}
  return false;
 }
 return {start,maybeIntro,attach,hide,action,end};
})();
