'use strict';
let experimentJob=null;
function cancelExperiment(){
 if(experimentJob){experimentJob.worker?.terminate();experimentJob.cancel?.();experimentJob=null}
}
function experimentConfig(v){
 const r=sessionRows().at(-1),game=page,slip=game==='roulette'?(ticket.length?ticket:r?.tickets):null;
 const unit=slip?Tables.price(slip):r?.unit||(game==='blackjack'&&r?.outcome?.actions?.includes('double')?r.stake/2:r?.stake);
 if(!unit)return null;
 const count=Number(v.count)===10000?10000:1000,pot=ledger().pot??seedPot;
 return {game,unit,count,initial:Math.max(10000,unit),pot,horizon:game==='video'?auroraHorizon(unit,pot,count):0,
  raise:v.strategy==='Raddoppio dopo una perdita',stop:v.limit==='Ferma la prova',
  policy:game==='blackjack'&&behindSeat()?'optimal':v.play==='Trattieni le posizioni dell’ultima mano'?'positions':v.play==='Carta sotto 17, poi stai'?'stand17':'optimal',
  lightStraights:slip&&lightningEnabled()?Tables.lightning.straights(slip):null,behind:game==='blackjack'?behindSeat():'',
  payments:slip?Array.from({length:37},(_,n)=>slip.reduce((sum,t)=>sum+Tables.pay(t,n),0)):null,
  bet:r?.bet,cash:!!r?.cash,ticks:r?.ticks||0,held:r?.held||[]};
}
function trajectoryChart(paths,mean,count,min,max,group){
 const width=520,height=185,pad=15,span=Math.max(1,max-min);
 const y=x=>pad+(height-2*pad)*(max-x)/span;
 const points=values=>values.map((v,i)=>(2+(width-4)*i/(values.length-1)).toFixed(1)+','+y(v).toFixed(1)).join(' ');
 const title=group?'Risultato netto di cento giocatori e media a ogni intervallo':'Risultato netto della singola traiettoria';
 return '<div class="trajectory-chart"><small>'+signed(max)+'</small><svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+title+'"><line class="zero-line" x1="0" x2="'+width+'" y1="'+y(0)+'" y2="'+y(0)+'"/>'+paths.map(p=>'<polyline class="'+(group?'thin-path':'solo-path')+'" points="'+points(p.samples)+'"/>').join('')+(mean?'<polyline class="mean-path" points="'+points(mean)+'"/>':'')+'</svg><small>'+signed(min)+'</small><div class="chart-axis"><span>0 giocate</span><span>'+count.toLocaleString('it-IT')+' giocate</span></div></div>';
}
function describeExperiment(c){
 const mode=c.raise?'Raddoppio dopo una perdita':'Posta costante';
 const decision=c.game==='blackjack'?(c.policy==='stand17'?'Carta sotto 17, poi stai':'Strategia di base ottimale'):c.game==='poker'?(c.policy==='positions'?'Posizioni dell’ultima mano':'Cambio ottimale su ogni mano'):c.game==='sport'?(c.cash?'Cash-out al medesimo intervallo':'Attesa del risultato'):c.game==='baccarat'?(sideNames[c.bet]||''):'';
 return [money(c.unit)+' di posta iniziale',mode,decision,c.lightStraights?'Variante Fulmini, tre nuovi numeri a ogni giro':'',c.behind?'Puntata dietro '+Tables.seatNames[c.behind]:'',c.stop?'Stop per credito insufficiente':'Ricarica e ripartenza dalla posta base'].filter(Boolean).join(' · ');
}
function showExperiment(c,data){
 const {single,paths,group:g}=data,n=paths.length;
 let min=0,max=0;for(const p of [single,...paths])for(const v of p.samples){min=Math.min(min,v);max=Math.max(max,v)}
 const netLabel=g.meanLoss<0?'Guadagno medio osservato':'Perdita media osservata';
 const singleCard='<section class="trajectory-card"><h3>La tua traiettoria</h3><p class="experiment-number">'+signed(single.net)+'</p>'+trajectoryChart([single],null,c.count,min,max,false)+'<div class="accountlines">'+line('Giocate a pagamento',single.paid.toLocaleString('it-IT'))+(c.game==='video'?line('Giri gratuiti aggiuntivi',single.freeSpins):'')+line('Puntato',money(single.total))+line('Perdita attesa sulle poste simulate',money(single.expected))+line('Saldo iniziale',money(c.initial))+line('Ricariche simulate',money(single.added))+line('Saldo residuo',money(single.funds))+'</div></section>';
 const groupCard='<section class="trajectory-card cohort"><h3>100 giocatori come te</h3><p class="experiment-number">'+g.losses+' <small>su '+n+' in perdita</small></p><p>'+g.wins+' in guadagno · '+(n-g.wins-g.losses)+' in pareggio</p>'+trajectoryChart(paths,g.mean,c.count,min,max,true)+'<p class="path-key"><i></i> Ogni giocatore <i></i> Media dei 100</p><div class="accountlines">'+line(netLabel,money(Math.abs(g.meanLoss)))+line('Perdita attesa media',money(g.expected))+line('Caso migliore',signed(g.best))+line('Caso peggiore',signed(g.worst))+line('Perdita osservata / poste iniziali',g.observedRate===null?'—':pct(g.observedRate))+(c.stop?line('Fermati prima del termine',g.stopped+' su 100'):'')+'</div></section>';
 openModal('Accelera il tempo',c.count.toLocaleString('it-IT')+' giocate a pagamento','<div class="experiment-results"><p>'+esc(describeExperiment(c))+'</p><div class="trajectory-grid">'+singleCard+groupCard+'</div><p>I 100 giocatori partono dalle stesse condizioni della tua prova e ricevono estrazioni indipendenti. La linea spessa segue il risultato netto medio, ricariche escluse. Una singola traiettoria può finire in guadagno anche con un margine del banco positivo.</p><p>Ripetendo molte prove la media tende al valore atteso della strategia. Con credito limitato, raddoppi o jackpot progressivo conta anche quanto si riesce a puntare.'+(c.stop?' Chi si ferma conserva il suo ultimo risultato fino alla fine del grafico.':'')+'</p>'+btn('Torna al tavolo','close')+'</div>');
}
async function runExperiment(v){
 const cfg=experimentConfig(v);if(!cfg)return;
 openModal('Accelera il tempo','100 giocatori come te','<p>'+esc(describeExperiment(cfg))+'</p><p role="status" id="cohort-progress">Calcolo delle traiettorie…</p>'+btn('Annulla','close','ghost'));
 const job={};experimentJob=job;
 const progress=n=>{const el=document.querySelector('#cohort-progress');if(el&&job===experimentJob)el.textContent=n+' di 100 traiettorie calcolate'};
 try{
  let data;
  if(typeof Worker==='function'){
   try{data=await new Promise((resolve,reject)=>{
    job.cancel=()=>resolve(null);const w=job.worker=new Worker('experiment-worker.js');
    w.onmessage=e=>{if(e.data.error)reject(Error(e.data.error));else if(e.data.single)resolve(e.data);else progress(e.data.progress)};
    w.onerror=()=>reject(Error('Il calcolo delle traiettorie è stato interrotto.'));
    w.postMessage(cfg);
   })}catch{job.worker?.terminate();job.worker=null}
  }
  if(!data&&experimentJob===job){
   const single=experimentPath(cfg),paths=[];
   for(let i=0;i<100&&job===experimentJob;i++){const p=experimentPath(cfg);p.stopped=p.paid<cfg.count;paths.push(p);if(i%4===3){progress(i+1);await new Promise(r=>setTimeout(r,0))}}
   if(job===experimentJob)data={single,paths,group:summarizePlayers(paths)};
  }
  if(data&&experimentJob===job)showExperiment(cfg,data);
 }catch(error){if(experimentJob===job)openModal('Accelera il tempo','Calcolo interrotto','<p>'+esc(error.message)+'</p>'+btn('Riprova','accelerate','ghost'))}
 finally{job.worker?.terminate();if(experimentJob===job)experimentJob=null}
}
