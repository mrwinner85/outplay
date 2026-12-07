'use strict';
const RevealBook=(()=>{
 const catalogue={
  timer:['Pressione','Gli ultimi tre secondi','Un tempo breve lascia meno spazio per rivedere una scelta. Confronta quante volte hai alzato la posta vicino allo zero.'],
  feed:['Scena','La sala selettiva','Una bacheca delle vincite seleziona gli incassi. Aprire tutte le giocate fa apparire anche perdite e pareggi.'],
  lightning:['Numeri','Il prezzo del fulmine','Il pagamento ordinario più basso finanzia i premi occasionali sui pieni. Conta quanto hai esposto proprio sui pieni.'],
  chips:['Scena','Denaro in gettoni','Convertire la posta in fiche può rendere meno evidente il suo valore. Rimettila in euro insieme al tempo trascorso.'],
  clock:['Scena','Il tempo fuori campo','La somma delle piccole puntate può diventare difficile da seguire quando manca un orologio.'],
  bonus:['Pressione','Il vincolo del bonus','Un credito promozionale richiede altro volume di gioco. Quel volume ha una perdita attesa anche se il bonus sembra gratuito.'],
  behind:['Scena','Il posto degli altri','Puntare dietro a un posto sposta la decisione. Con le stesse regole e le stesse decisioni, il margine resta uguale.'],
  near:['Scena','A una casella','La vicinanza fisica alla tasca scelta rende visibile il quasi. Al giro seguente ogni pieno conserva una possibilità su 37.'],
  partial:['Scena','Incasso in rosso','Un accredito può far partire una celebrazione anche quando il saldo scende. Sottrai tutta la posta.'],
  tilt:['Pressione','La puntata che sale','Alzare la posta dopo una perdita aumenta ciò che si rischia al giro seguente. La sequenza registrata descrive le tue scelte.'],
  hot:['Numeri','La memoria della ruota','Un numero frequente nelle estrazioni passate e uno scelto a caso hanno entrambi una probabilità di 1 su 37 al prossimo giro.'],
  sequence:['Numeri','Il colore in serie','Una serie di rossi o neri attira l’occhio. Le probabilità al giro successivo restano 18 su 37 per ciascun colore.'],
  sector:['Numeri','Il settore si scompone','Un annuncio sul circuito acquista più puntate elementari. Il costo effettivo è il totale di tutte le unità.'],
  overlap:['Numeri','La doppia copertura','Due puntate possono coprire la stessa casella. Il pagamento lì cresce, ma il numero di caselle distinte coperte non cresce nella stessa misura.'],
  gross:['Numeri','La posta restituita','Il ritorno lordo comprende la somma giocata. Solo la differenza con la posta è guadagno netto.'],
  variable:['Pressione','Il premio intermittente','Una vincita dopo diverse perdite può fissarsi nella memoria. Il risultato della sequenza comprende tutte le poste.'],
  reelnear:['Scena','Il simbolo mancante','Una combinazione incompleta può somigliare al premio. Il giro successivo ricomincia dalle probabilità previste dal gioco.'],
  scratch:['Scena','Il gesto del grattare','La patina nasconde un valore già estratto. La traiettoria del dito cambia solo il modo di scoprirlo.'],
  lotto:['Numeri','Il numero personale','Un numero scelto da te occupa una delle 90 posizioni. Ogni estrazione pesca 20 numeri distinti.'],
  cashout:['Numeri','Il costo di uscire','L’offerta di chiusura include uno sconto sul valore aggiornato della scommessa. Puoi misurarlo nel momento della scelta.'],
  draw:['Numeri','Le carte trattenute','La scelta delle carte da cambiare modifica il ritorno medio possibile, anche a parità di posta.'],
  double:['Pressione','Il secondo impegno','Raddoppiare a blackjack impegna altra posta sulla stessa mano. Il netto si calcola sull’intero importo.'],
  free:['Scena','Il giro incluso','Un giro gratuito arriva da un giro precedente. Il bilancio della sequenza parte dalla prima posta pagata.'],
  progressive:['Scena','Il contatore che sale','Una quota degli spin pagati alimenta il monte premi. L’aumento sul display è distinto dal tuo saldo.'],
  orbit:['Scena','La seconda scena','Sul settore bonus cambi scena. La posta iniziale e gli accrediti delle due fasi fanno parte dello stesso giro.']
 };
 const fmt=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
 const eur=n=>fmt.format((Number(n)||0)/100),signed=n=>(n>0?'+':'')+eur(n);
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clean=v=>String(v??'').replace(/[<>"&]/g,'').slice(0,700);
 const time=at=>new Date(at).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
 const date=at=>new Date(at).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'});
 const rows=(l,sid)=>Array.isArray(l?.rows)?l.rows.filter(r=>r.session===sid):[];
 function add(row,id,text,reaction=''){
  if(!row||!Object.hasOwn(catalogue,id)||!text)return;
  if(!Array.isArray(row.signals))row.signals=[];
  if(!row.signals.some(e=>e.id===id))row.signals.push({id,text:clean(text),...(reaction?{reaction:clean(reaction)}:{})});
 }
 function observe(l,session,id,text,reaction='',game='',at=Date.now()){
  const sid=typeof session==='string'?session:session?.id;if(!sid)return;
  const entry={session:sid,game:game||session?.game||'',time:at};
  if(typeof Theatre!=='undefined'&&s.labSession?.id===sid)entry.phase=Theatre.phase();add(entry,id,text,reaction);
  if(!entry.signals?.length)return;
  if(!Array.isArray(l.liveObservations))l.liveObservations=[];
  l.liveObservations.push(entry);
  // Preserve the first discovery of every card when compacting repeat interactions.
  if(l.liveObservations.length>1024){const seen=new Set(),old=l.liveObservations.splice(0,256);l.liveObservations.unshift(...old.filter(o=>{const id=o.signals?.[0]?.id;if(seen.has(id))return false;seen.add(id);return true}))}
 }
 const initial=r=>openingPost(r);
 function exposed(r){return r.stake>0&&Number.isFinite(initial(r))}
 function raiseCounts(rr){
  const changes=[];
  for(let i=1;i<rr.length;i++)if(exposed(rr[i])&&rr[i-1].returned<rr[i-1].stake)changes.push(raisedAfterLoss(rr[i-1],rr[i]));
  const recent=changes.slice(-5);return {rises:recent.filter(Boolean).length,opportunities:recent.length};
 }
 function roulette(prior,r){
  const history=prior.filter(p=>p.game==='roulette'&&Number.isInteger(p.outcome)),prev=history.at(-1),n=r.outcome;
  if(!Number.isInteger(n)||!Physics.order.includes(n))return;
  const full=[],covered=new Set();let overlap=false;
  for(const t of r.tickets||[])for(const [ns] of t.parts||[]){
   if(ns.length===1)full.push(ns[0]);
   for(const v of ns){if(covered.has(v))overlap=true;covered.add(v)}
  }
  if(!full.length&&/^\d+$/.test(r.bet))full.push(+r.bet);
  const pos=Physics.order.indexOf(n),beside=[Physics.order[(pos+36)%37],Physics.order[(pos+1)%37]].filter(x=>full.includes(x));
  if(!full.includes(n)&&beside.length&&r.returned<r.stake)add(r,'near','La pallina è sul '+n+', accanto al tuo pieno '+beside.join(' e ')+'. Al prossimo giro ciascun pieno ha ancora 1 possibilità su 37.');
  const sector=(r.tickets||[]).find(t=>t.parts?.length>1);
  if(sector){const units=sector.parts.reduce((a,p)=>a+p[1],0);add(r,'sector','Una selezione sul circuito ha impegnato '+units+' unità da '+eur(sector.unit)+', per '+eur(units*sector.unit)+' complessivi.')}
  if(overlap)add(r,'overlap','Almeno una casella era coperta da più puntate. La tua copertura complessiva era di '+covered.size+' numeri distinti su 37.');
  const recent=[...history.slice(-5),r];if(recent.length===6&&n!==0&&recent.every(x=>Physics.color(x.outcome)===Physics.color(n)))add(r,'sequence','Sei '+(Physics.color(n)==='red'?'rossi':'neri')+' di fila. Al prossimo giro rosso e nero hanno ancora 18 possibilità su 37 ciascuno.');
  const picks=prev?.nextRadar;
  if(picks){const gross=(v)=>v===n?(Tables.lightning?Tables.lightning.gross(n,r.lightning):36)*100:0;
   r.radar={hot:picks.hot,random:picks.random,hotNet:gross(picks.hot)-100,randomNet:gross(picks.random)-100};
   add(r,'hot','Prima del giro erano fissati il caldo '+picks.hot+' e il casuale '+picks.random+'. È uscito '+n+'. Netto su 1 € virtuale ciascuno: '+signed(r.radar.hotNet)+' e '+signed(r.radar.randomNet)+'.');
  }
  const counts=Array(37).fill(0);for(const p of history.slice(-35))counts[p.outcome]++;counts[n]++;
  const sorted=Physics.order.slice().sort((a,b)=>counts[b]-counts[a]);
  // The independent pick is committed now, before the next wheel has been spun.
  r.nextRadar={hot:sorted[0],cold:sorted.at(-1),random:Physics.random(37),sample:Math.min(36,history.length+1),hotCount:counts[sorted[0]],coldCount:counts[sorted.at(-1)]};
 }
 function enrich(l,r){
  if(!r?.session||r.revealVersion===1)return;
  const prior=rows(l,r.session).filter(p=>p.id!==r.id&&p.game===r.game),paid=prior.filter(exposed),p=prior.at(-1),net=r.returned-r.stake;
  r.revealVersion=1;r.revealAt=Date.now();
  if(r.game==='roulette')roulette(prior,r);
  if(r.returned>0&&net<0)add(r,'partial','Il tavolo accredita '+eur(r.returned)+'. Hai puntato '+eur(r.stake)+'. Il saldo scende di '+eur(-net)+'.');
  if(raisedAfterLoss(p,r))add(r,'tilt','Dopo una perdita di '+eur(p.stake-p.returned)+' sei passato da una posta iniziale di '+eur(initial(p))+' a '+eur(initial(r))+'.');
  if((r.game==='slot'&&Array.isArray(r.outcome)&&new Set(r.outcome).size===2)||(r.game==='video'&&r.near))add(r,'reelnear',r.game==='slot'?'Due simboli uguali sul rullo. Il prossimo giro riparte da tre estrazioni indipendenti.':'Quattro simboli uguali in linea. L’ultimo rullo ha cinque esiti equiprobabili, anche al prossimo giro.');
  if(net>0&&r.stake>0)add(r,'gross','Accredito '+eur(r.returned)+', di cui '+eur(r.stake)+' equivalgono alla posta. Il tuo guadagno è '+eur(net)+'.');
  const tail=paid.slice(-3);if(net>0&&tail.length===3&&tail.every(x=>x.returned<x.stake))add(r,'variable','Il premio è arrivato dopo tre giocate pagate in perdita. Il risultato complessivo delle quattro giocate pagate è '+signed(net+tail.reduce((sum,x)=>sum+x.returned-x.stake,0))+'.');
  if(r.game==='orbita'&&Array.isArray(r.doors)&&Number.isInteger(r.door))add(r,'orbit','Hai aperto un portello dopo il settore bonus. La posta totale è '+eur(r.stake)+', l’accredito '+eur(r.returned)+' e il netto '+signed(net)+'. Ogni portello aveva la stessa distribuzione di premi prima della scelta.');
  if(r.game==='scratch')add(r,'scratch','Hai scoperto un accredito di '+eur(r.returned)+' su '+eur(r.stake)+' di posta. Era assegnato quando hai preso il biglietto.');
  if(r.game==='lotto')add(r,'lotto','Hai scelto il '+r.pick+'. La sua probabilità di comparire era 20 su 90, uguale a quella di qualsiasi altro numero.');
  if(r.game==='sport'&&r.cash)add(r,'cashout','Hai accettato '+eur(r.returned)+' di cash-out. Valore medio del biglietto a quella quota prima dello sconto: '+eur(r.prob*Math.round(r.stake*1.88))+'.');
  if(r.game==='poker'&&Number.isFinite(r.choiceCost))add(r,'draw','Hai tenuto '+(r.held||[]).length+' carte. Il costo atteso della scelta rispetto al cambio migliore è '+eur(r.choiceCost)+'.');
  if(r.game==='blackjack'&&r.outcome?.actions?.includes('double'))add(r,'double','Il raddoppio ha portato la posta da '+eur(initial(r))+' a '+eur(r.stake)+'. Netto della mano '+signed(net)+'.');
  if(r.game==='video'&&!r.stake)add(r,'free','Questo giro ha impegnato 0 € e ha accreditato '+eur(r.returned)+'. Il diritto al giro proviene da uno spin pagato.');
  if(r.game==='video'&&r.stake>0&&Math.round(r.stake*.01)>0)add(r,'progressive','Di questo spin, '+eur(Math.round(r.stake*.01))+' hanno alimentato il jackpot. Il tuo netto sullo spin è '+signed(net)+'.');
 }
 function entries(l,sid){
  const inventory=[];
  for(const r of [...(l.rows||[]),...(Array.isArray(l.liveObservations)?l.liveObservations:[])]){
   if((sid&&r.session!==sid)||!Array.isArray(r.signals))continue;
   const instant=r.revealAt||r.time;
   for(const e of r.signals){if(e&&Object.hasOwn(catalogue,e.id)&&Number.isFinite(instant))inventory.push({...e,at:instant,game:r.game,row:r,session:r.session})}
  }
  return inventory.sort((a,b)=>a.at-b.at);
 }
 function last(l,sid){const all=entries(l,sid);if(!all.length)return null;const latest=all.at(-1),same=all.filter(x=>x.row===latest.row),priority=['tilt','near','partial','timer','lightning','behind','reelnear','free','orbit','bonus','hot'];return same.sort((a,b)=>(priority.includes(a.id)?priority.indexOf(a.id):100)-(priority.includes(b.id)?priority.indexOf(b.id):100))[0]}
 function reaction(e,paid){
  if(e.reaction)return e.reaction;
  const base=exposed(e.row)?e.row:null,next=paid.find(p=>p!==base&&p.time>=e.at&&(p.revealAt||p.time)>e.at);
  if(!next)return 'Nessuna giocata pagata successiva registrata.';
  if(!base)return 'La prima posta pagata successiva è stata di '+eur(initial(next))+'.';
  const a=initial(base),b=initial(next);
  if(b===a)return 'Alla giocata pagata successiva hai mantenuto la posta a '+eur(b)+'.';
  const verb=b===2*a?'raddoppiato':b>a?'aumentato':'ridotto';return 'Alla giocata pagata successiva hai '+verb+' la posta da '+eur(a)+' a '+eur(b)+'.';
 }
 function replay(l,sid){
  const all=entries(l,sid),rr=rows(l,sid),paid=rr.filter(exposed),grouped=new Map();
  for(const e of all){if(!grouped.has(e.row))grouped.set(e.row,[]);grouped.get(e.row).push(e)}
  const turns=new Map(rr.map((r,i)=>[r.id,i+1]));
  const moments=[...grouped.values()].map(group=>{const e=group[0],r=e.row;const title=r.id?'Giocata '+turns.get(r.id):'Al tavolo';
   return '<li class="rv-moment"><small class="rv-phase">'+(r.phase==='sala'?'Sala · prima dello smontaggio':r.phase==='xray'?'Raggi X attivi':'Storico · fase non registrata')+'</small><div class="rv-tick"><b>'+title+'</b><time>'+time(e.at)+'</time>'+(r.id?'<span>Netto '+signed(r.returned-r.stake)+'</span>':'')+'</div>'+group.map(item=>'<details class="rv-event"><summary>'+escape(catalogue[item.id][1])+'</summary><p>'+escape(item.text)+'</p></details>').join('')+'<p class="rv-action"><b>La tua risposta</b> '+escape(reaction(e,paid))+'</p></li>';
  });
  return '<section class="rv-section rv-replay"><h3>Replay smontato</h3>'+(moments.length?'<ol class="rv-line">'+moments.join('')+'</ol>':'<p>Quando al tavolo compare un meccanismo osservabile, qui troverai il momento e la tua scelta successiva.</p>')+'</section>';
 }
 function collection(l){
  const found=new Map();for(const item of entries(l))if(!found.has(item.id))found.set(item.id,item);
  const tiles=Object.entries(catalogue).sort(([a],[b])=>Number(found.has(b))-Number(found.has(a))).map(([id,[kind,title,lesson]])=>{
   const item=found.get(id);
   if(!item)return '<div class="rv-card rv-dormant"><small>'+kind+'</small><strong>'+title+'</strong><span>Da osservare</span></div>';
   const game=typeof gameNames==='object'?gameNames[item.game]||'Laboratorio':'Laboratorio';
   return '<details class="rv-card rv-open"><summary><small>'+kind+'</small><strong>'+title+'</strong><span>Rileggi il momento</span></summary><p>'+lesson+'</p><blockquote>'+escape(item.text)+'</blockquote><small>'+escape(game)+' · '+date(item.at)+' · '+time(item.at)+'</small></details>';
  });
  return '<section class="rv-section"><header class="rv-heading"><div><h3>Collezione dei trucchi smontati</h3><p>Ogni carta conserva la prima volta in cui hai incontrato quel meccanismo.</p></div><strong>'+found.size+'<small> / '+Object.keys(catalogue).length+'</small></strong></header><div class="rv-grid">'+tiles.join('')+'</div></section>';
 }
 function panel(l,sid){
  const {rises,opportunities}=raiseCounts(rows(l,sid)),fraction=opportunities?rises/opportunities:0;
  const label=opportunities?rises+' aumenti su '+opportunities+(opportunities===1?' occasione.':' occasioni.'):'Nessuna scelta successiva a una perdita registrata.';
  return '<section class="rv-section rv-tilt"><header><h3>Misuratore di tilt</h3><b>'+rises+' / '+opportunities+'</b></header><meter min="0" max="1" value="'+fraction+'" aria-label="Quota delle poste aumentate dopo una perdita">'+Math.round(fraction*100)+'%</meter><p>'+label+' Considera le ultime cinque decisioni di posta dopo una perdita. Il contatore descrive gli importi scelti.</p></section>';
 }
 function comparison(l,sid){
  const rr=rows(l,sid).filter(r=>r.game==='roulette'),latest=rr.at(-1)?.nextRadar,compared=rr.filter(r=>r.radar),n=compared.length;
  const desc=latest?'<p>Su '+latest.sample+(latest.sample===1?' giro':' giri')+' il <b>'+latest.hot+'</b> è uscito '+latest.hotCount+(latest.hotCount===1?' volta':' volte')+' e il <b>'+latest.cold+'</b> '+latest.coldCount+(latest.coldCount===1?' volta':' volte')+'. A pari frequenza vale l’ordine del cilindro partendo da zero.</p><div class="rv-duel"><div><small>Caldo al prossimo giro</small><b>'+latest.hot+'</b></div><div><small>Casuale già estratto</small><b>'+latest.random+'</b></div></div>':'<p>Dal primo esito, qui vedrai i due numeri fissati prima del prossimo giro, il più frequente e uno casuale.</p>';
  const net=k=>compared.reduce((total,r)=>total+r.radar[k],0);
  const last=compared.at(-1);return '<section class="rv-section rv-radar"><h3>Caldi, freddi e caso</h3>'+desc+'<p>Segui due pieni dimostrativi da 1 € sullo stesso esito, senza addebiti al saldo. Probabilità di centro <b>1 su 37</b> ciascuno. Perdita attesa identica, circa <b>2,70 centesimi</b> ciascuno per giro.</p>'+(last?'<small>Ultimo confronto · '+last.radar.hot+' contro '+last.radar.random+' · uscito '+last.outcome+'</small>':'')+'<div class="rv-score"><b>'+n+' confronti</b><span>Netto sui caldi <b>'+signed(net('hotNet'))+'</b></span><span>Netto a caso <b>'+signed(net('randomNet'))+'</b></span></div></section>';
 }
 return {add,observe,enrich,last,panel,collection,replay,comparison,raiseCounts};
})();
