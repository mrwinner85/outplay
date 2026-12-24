'use strict';
// Controvoce: with X-ray on, OUTPLAY speaks over the table while you play.
// A live strip keeps money and time in euros, and after each round a large
// callout names the trick that just happened, at the moment it happens.
const Controvoce=(()=>{
 const eur=c=>(c<0?'−':'')+Math.abs(c/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
 const signedEur=c=>(c>0?'+':'')+eur(c);
 const seen=new Map();let spoken='';
 const SHOW=7000;
 const odds={slot:'1 su 6',roulette:'1 su 37'};
 const rowsOf=(l,id)=>l.rows.filter(r=>r.session===id);
 function hud(k,l){
  const rows=rowsOf(l,s.labSession.id),st=sessionStats(l);
  const net=st.net||0,min=Math.max(1,st.elapsedMs/60000);
  const perHour=rows.length>=3?Math.round(rows.length/min*60):null;
  const hourCost=perHour&&rows.length?Math.round(st.expectedCents/rows.length*perHour):null;
  return '<div class="cv-hud" aria-label="Conto reale">'+
   '<div class="cv-cell"><small>Saldo in euro</small><b>'+eur(balance(l))+'</b></div>'+
   '<div class="cv-cell '+(net<0?'cv-neg':net>0?'cv-pos':'')+'"><small>Bilancio della sessione</small><b>'+signedEur(net)+'</b></div>'+
   '<div class="cv-cell"><small>Al tavolo</small><b>'+Math.floor(st.elapsedMs/60000)+' min · '+rows.length+' giocate</b></div>'+
   (hourCost!=null?'<div class="cv-cell cv-rate"><small>A questo ritmo</small><b>'+perHour+' giocate/ora = '+eur(-hourCost)+' l’ora</b></div>':'')+
  '</div>';
 }
 function streak(rows,test){let n=0;for(let i=rows.length-1;i>=0&&test(rows[i]);i--)n++;return n}
 function callout(k,l){
  const rows=rowsOf(l,s.labSession.id),r=rows.at(-1);if(!r)return null;
  const prev=rows.slice(0,-1),net=Physics.totals(rows).net,staked=Physics.totals(rows).stake;
  const lossRun=streak(rows,x=>x.returned<x.stake);
  // most important first
  if(r.free)return {tone:'warn',kicker:'Bonus',head:'I giri gratis non sono gratis',body:'Li hai pagati con le giocate di prima: il loro valore medio è già dentro il margine della slot. Escono in media 1 volta su '+Physics.SLOT.moon**3+' giri. Bilancio della sessione: '+signedEur(net)+'.'};
  if(r.returned>0&&r.returned<r.stake)return {tone:'alarm',kicker:'Perdita travestita da vincita',head:'Ti ha detto «vincita». Hai perso '+eur(r.stake-r.returned)+'.',body:'Hai puntato '+eur(r.stake)+' e ne sono tornati '+eur(r.returned)+'. Luci e suono di una vincita, saldo in calo.'};
  if(r.respin!=null&&r.returned<=r.stake)return {tone:'warn',kicker:'Respin',head:'Il secondo tentativo era '+odds.slot+', come il primo.',body:'Il respin dà l’impressione di essere “vicino”. Il rullo non sa cosa è uscito prima.'};
  const near=r.near||(r.game==='slot'&&r.outcome?.[0]===r.outcome?.[1]&&r.outcome?.[1]!==r.outcome?.[2]);
  if(near&&r.returned<=r.stake)return {tone:'warn',kicker:'Quasi vincita',head:'“Ci sei andato vicino”? No.',body:(odds[k]?'La probabilità era '+odds[k]+' e lo resta al prossimo giro. ':'')+'Il “quasi” non esiste per la macchina: esiste solo per il tuo cervello, che lo vive come un invito a riprovare.'};
  if(r.game==='blackjack'&&Number.isFinite(r.choiceCost)&&r.choiceCost>=Math.max(5,r.stake*.04))return {tone:'warn',kicker:'Scelta costosa',head:'Questa decisione ti costa in media '+eur(r.choiceCost)+'.',body:'Rispetto alla mossa migliore. Anche quando una scelta sbagliata va bene, alla lunga la paghi.'};
  const p=prev.at(-1);
  if(p&&p.returned<p.stake&&r.stake>p.stake)return {tone:'alarm',kicker:'Rincorsa',head:'Hai alzato la puntata dopo una perdita.',body:'Da '+eur(p.stake)+' a '+eur(r.stake)+'. Il gioco non ti deve nulla: puntare di più aumenta solo la perdita attesa.'};
  if(r.returned>=r.stake*5)return {tone:'calm',kicker:'Vincita vera',head:'+'+eur(r.returned-r.stake)+'. Ricordati anche il resto.',body:'Questa giocata la ricorderai. Le altre '+(rows.length-1)+' no. Bilancio della sessione: '+signedEur(net)+'. È il momento in cui smettere costa di più, per questo conviene farlo adesso.'};
  if(k==='roulette'&&typeof r.outcome==='number'&&rows.length>=4){
   const col=n=>n===0?'zero':Physics.color(n);const c=col(r.outcome);const run=streak(rows,x=>typeof x.outcome==='number'&&col(x.outcome)===c);
   if(run>=3&&c!=='zero')return {tone:'warn',kicker:'Serie',head:run+' '+(c==='red'?'rossi':'neri')+' di fila. Il '+(c==='red'?'nero':'rosso')+' non è “in ritardo”.',body:'Al prossimo giro la probabilità resta 18 su 37. La pallina non ha memoria: il tabellone sì, ed è lì per farti puntare.'};
  }
  if(lossRun>=5)return {tone:'alarm',kicker:lossRun+' perdite di fila',head:'Il prossimo giro non “deve” pagare.',body:'Hai perso '+eur(rows.slice(-lossRun).reduce((a,x)=>a+x.stake-x.returned,0))+' in queste '+lossRun+' giocate. La voglia di recuperare è il motore della rincorsa.'};
  const at=s.labSession.at,tm=x=>Math.floor(((x?.time||0)-at)/600000);
  if(p&&tm(r)>tm(p)&&tm(r)>0)return {tone:'calm',kicker:'Orologio',head:'Sei al tavolo da '+tm(r)*10+' minuti.',body:'Nei casinò non ci sono orologi né finestre, e online il giro dopo parte da solo. In questo tempo hai puntato '+eur(staked)+' e il bilancio è '+signedEur(net)+'.'};
  if(rows.length%20===0)return net<0?{tone:'alarm',kicker:rows.length+' giocate',head:'Hai puntato '+eur(staked)+'. Te ne sono tornati '+eur(staked+net)+'.',body:'La differenza, '+eur(-net)+', è rimasta al banco. Più giochi, più questa cifra cresce.'}:{tone:'calm',kicker:rows.length+' giocate',head:'Per ora sei sopra di '+eur(net)+'.',body:'Il banco conta sul fatto che continui: a ogni giocata si riprende in media un pezzetto.'};
  return null;
 }
 function pop(k,l){
  if(!s.labSession)return '';
  const rows=rowsOf(l,s.labSession.id),r=rows.at(-1);
  let pop='';
  if(r&&!inMotion){
   const c=callout(k,l);
   if(c){
    if(!seen.has(r.id))seen.set(r.id,performance.now());
    const age=performance.now()-seen.get(r.id);
    if(age<SHOW){
     pop='<div class="cv-pop cv-'+c.tone+'" role="status" style="animation-delay:'+Math.round(-age)+'ms,'+Math.round(SHOW-600-age)+'ms"><small>'+esc(c.kicker)+'</small><strong>'+esc(c.head)+'</strong><p>'+esc(c.body)+'</p></div>';
     if(spoken!==r.id){spoken=r.id;if(typeof LiveStage!=='undefined')LiveStage.speak(c.head+' '+c.body)}
    }
   }
  }
  return pop;
 }
 const render=(k,l)=>'<div class="cv-layer">'+hud(k,l)+pop(k,l)+'</div>';
 return {render,callout,pop};
})();
