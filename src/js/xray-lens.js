'use strict';
// XLens: the visual side of X-ray mode. Instead of describing the tricks in a
// side panel, it shows them on the game itself:
//  - a flow bar: how much you put on the table, how much came back, how much stayed with the house
//  - "già deciso": the result, shown the instant you press, while the animation still plays
//  - numbered pins on the real controls, each naming the trick built into that control
//  - "dove porta": out of 100 players like you, how many are still ahead as the hours add up
//  - fast forward: 1,000 rounds of this very game played in five seconds
const XLens=(()=>{
 const eur=c=>(c<0?'−':'')+Math.abs(c/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
 const eur0=c=>(c<0?'−':'')+Math.round(Math.abs(c)/100).toLocaleString('it-IT',{useGrouping:'always'})+' €';
 const PACE={slot:500,video:500,pioggia:450,roulette:40,blackjack:60,baccarat:60,scratch:120,lotto:30,poker:200,sport:6,orbita:60};
 const SD={slot:5.8,video:5,pioggia:9.2,blackjack:1.15,baccarat:.95,scratch:1.47,lotto:1.66,poker:4.4,sport:1,orbita:1.9,roulette:1};
 const RNG=new Set(['slot','video','pioggia','scratch','lotto','orbita']);
 const UNIT={slot:'giri',video:'giri',pioggia:'giri',blackjack:'mani',baccarat:'mani',poker:'mani'};
 const rowsOf=l=>l.rows.filter(r=>r.session===s.labSession?.id);
 const fresh=new Map();
 // ---------- normal distribution ----------
 function phi(z){const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2);const p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
 function spread(k,rows){
  const r=rows.at(-1);
  if(k==='roulette'&&r?.tickets){try{const st=r.stake;let m=0,q=0;for(let n=0;n<37;n++){const x=r.tickets.reduce((a,t)=>a+Tables.pay(t,n),0)/st;m+=x;q+=x*x}m/=37;return Math.max(.3,Math.sqrt(q/37-m*m))}catch(e){}}
  if(k==='baccarat'&&r?.bet==='tie')return 2.7;
  return SD[k]||1.5;
 }
 // ---------- 1. flow bar + "already decided" ----------
 function flow(k,l){
  const rows=rowsOf(l),st=sessionStats(l);
  if(!rows.length)return '<div class="xl-flow xl-empty"><p><b>Raggi X accesi.</b> Gioca: qui vedi dove finiscono i soldi, giocata dopo giocata.</p></div>';
  const t=Physics.totals(rows),staked=t.stake,net=t.net,back=staked+net,kept=Math.max(0,-net);
  const r=rows.at(-1),min=Math.floor(st.elapsedMs/60000);
  if(!fresh.has(r.id))fresh.set(r.id,performance.now());
  const age=performance.now()-fresh.get(r.id),lost=r.returned<r.stake&&age<1600&&!inMotion;
  const pBack=Math.max(0,Math.min(100,staked?back/staked*100:0));
  let rate=0;try{rate=optimalRate({...r,game:k})}catch(e){}
  const avg=staked/rows.length,per=avg*rate;
  const coins=lost?Array.from({length:6},(_,i)=>'<em style="animation-delay:'+Math.round(i*70-age)+'ms"></em>').join(''):'';
  const up=net>0?'<span class="g">Tornati '+eur(back)+'</span><span class="w">Sei sopra di '+eur(net)+'. '+(per>0?'Al banco bastano in media '+Math.max(1,Math.round(net/per)).toLocaleString('it-IT')+' '+(UNIT[k]||'giocate')+' così per riprenderseli.':'')+'</span>':'<span class="g">Tornati '+eur(back)+'</span><span class="r">Al banco '+eur(kept)+'</span>';
  return '<div class="xl-flow'+(net>0?' xl-up':'')+(lost?' xl-lost':'')+'" role="status" aria-label="Hai puntato '+eur(staked)+', sono tornati '+eur(back)+'">'+
   '<div class="xl-side"><small>Hai puntato</small><b>'+eur(staked)+'</b><i>'+min+' min · '+rows.length+' '+(UNIT[k]||'giocate')+'</i></div>'+
   '<div class="xl-mid"><div class="xl-bar"><i style="width:'+pBack.toFixed(1)+'%"></i>'+coins+'</div><div class="xl-legend">'+up+'</div></div>'+
   '<div class="xl-bank'+(lost?' xl-bump':'')+'" style="animation-delay:'+Math.round(-age)+'ms"><small>Il banco</small><b>'+(net>0?'−'+eur(net).replace('−',''):'+'+eur(kept))+'</b></div></div>';
 }
 function decided(k){
  if(!inMotion||!RNG.has(k))return '';
  const r=ledger().rows.at(-1);if(!r||r.game!==k||r.session!==s.labSession?.id)return '';
  const d=r.returned-r.stake;
  return '<div class="xl-decided '+(d>0?'xl-d-up':d<0?'xl-d-down':'')+'" role="status"><small>Già deciso nell’istante in cui hai toccato</small><b>'+(d>0?'+':'')+eur(d)+'</b><span>Quello che vedi adesso è solo il filmato.</span></div>';
 }
 function stage(k,l){
  if(!s.labSession)return '';
  let pop='';
  if(typeof Controvoce!=='undefined')pop=Controvoce.pop(k,l);
  return '<div class="cv-layer xl-layer">'+flow(k,l)+decided(k)+pop+'</div>';
 }
 // ---------- 2. where this table leads ----------
 let ff=null;
 function future(k,rows,stats,rate){
  const n=rows.length,min=stats.elapsedMs/60000,measured=n>=5&&min>=1;
  const perHour=measured?Math.max(6,Math.round(n/min*60)):PACE[k]||60;
  const avg=n?stats.stake/n:(Tables.parseMoney(amountText[k])||stakes[k]||100);
  const sd=spread(k,rows),u=UNIT[k]||'giocate';
  const H=[[1,'1 ora','una serata'],[10,'10 ore','un mese di serate'],[100,'100 ore','un anno così'],[1000,'1.000 ore','qualche anno']];
  const cols=H.map(([h,label,sub])=>{const plays=perHour*h,ahead=Math.round(100*phi(-rate*Math.sqrt(plays)/sd)),loss=avg*rate*plays;
   return '<div class="xl-col"><div class="xl-people" role="img" aria-label="'+ahead+' su 100 ancora in attivo"><i style="height:'+ahead+'%"></i><b>'+ahead+'</b></div><strong>'+label+'</strong><small>'+sub+'</small><em>'+eur0(-loss)+'</em></div>'}).join('');
  let run='';
  if(ff&&ff.session===s.labSession?.id&&ff.game===k){
   const dur=5200,age=performance.now()-ff.t0,done=age>=dur;
   const pts=ff.samples,lo=Math.min(0,...pts),hi=Math.max(0,...pts),span=Math.max(1,hi-lo),W=300,Hh=110;
   const y=v=>6+(Hh-12)*(hi-v)/span;
   const line=pts.map((v,i)=>(W*i/(pts.length-1)).toFixed(1)+','+y(v).toFixed(1)).join(' ');
   run='<div class="xl-ff'+(done?' xl-ff-done':'')+'" data-xl-ff data-net="'+ff.net+'" data-count="'+ff.count+'"><svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="'+W+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'"/><polyline pathLength="100" points="'+line+'" style="animation-delay:'+Math.round(-age)+'ms"/></svg>'+
    '<div class="xl-ff-read"><span><b data-xl-n>'+(done?ff.count.toLocaleString('it-IT',{useGrouping:'always'}):'0')+'</b> '+u+'</span><strong class="'+(ff.net<0?'xl-neg':'xl-pos')+'" data-xl-net>'+(done?(ff.net>0?'+':'')+eur(ff.net):'0,00 €')+'</strong></div>'+
    (done?'<p>'+(ff.net<0?'Stessa puntata, stesso gioco, '+ff.count.toLocaleString('it-IT',{useGrouping:'always'})+' '+u+': <b>'+eur(ff.net)+'</b>. In tutto hai puntato '+eur0(ff.total)+'.':'Questa volta è finita a '+(ff.net>0?'+':'')+eur(ff.net)+'. Riprova: su 100 tentativi, la maggior parte finisce sotto.')+'</p>':'')+'</div>';
  }
  return '<section class="xl-future"><small>Dove porta questo tavolo</small><h3>Su 100 persone che giocano come te, quante sono ancora in attivo?</h3>'+
   '<div class="xl-cols">'+cols+'</div>'+
   '<p class="xl-note">Verde: ancora in attivo. In rosso, quanto si perde in media '+(measured?'al tuo ritmo ('+perHour+' '+u+' l’ora, '+eur(Math.round(avg))+' a giocata)':'a un ritmo normale ('+perHour+' '+u+' l’ora, '+eur(Math.round(avg))+' a giocata)')+'. Più ore, meno verde: non è sfortuna, è il '+(rate*100).toLocaleString('it-IT',{maximumFractionDigits:2})+'% che il banco trattiene a ogni giocata.</p>'+
   run+(n?'<button type="button" class="xl-ffbtn" data-act="xl-ff">▶ '+(ff&&ff.game===k?'Rifai':'Guarda')+' 1.000 '+u+' in 5 secondi</button>':'<p class="xl-note">Fai una giocata: poi puoi mandare avanti il tempo di 1.000 '+u+'.</p>')+'</section>';
 }
 function runFF(){
  let cfg=null;try{cfg=experimentConfig({count:1000})}catch(e){}
  if(!cfg){notify('Fai prima una giocata a questo tavolo.');return}
  let p;try{p=experimentPath(cfg)}catch(e){notify('Simulazione non disponibile per questo tavolo.');return}
  ff={session:s.labSession.id,game:page,samples:p.samples,net:p.net,total:p.total,count:p.paid,t0:performance.now()};
  draw();document.querySelector('[data-xl-ff]')?.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 let ffRaf=0;
 function animateFF(){
  cancelAnimationFrame(ffRaf);
  const el=document.querySelector('[data-xl-ff]');if(!el||!ff||el.classList.contains('xl-ff-done'))return;
  const n=el.querySelector('[data-xl-n]'),net=el.querySelector('[data-xl-net]'),dur=5200;
  const step=()=>{if(!el.isConnected||!ff)return;const k=Math.min(1,(performance.now()-ff.t0)/dur),i=Math.min(ff.samples.length-1,Math.floor(k*(ff.samples.length-1))),v=ff.samples[i];
   n.textContent=Math.round(ff.count*k).toLocaleString('it-IT');net.textContent=(v>0?'+':'')+eur(v);net.className=v<0?'xl-neg':'xl-pos';
   if(k<1)ffRaf=requestAnimationFrame(step);else if(page===ff.game)draw()};
  ffRaf=requestAnimationFrame(step);
 }
 // ---------- 3. pins on the real controls ----------
 const spinPin={id:'spin',sel:'.sl-spin-btn,.ar-spin',tag:'Velocità',head:'Un giro ogni 3 secondi',body:'Il tasto è grande e il giro è corto apposta: si arriva a 500 giri l’ora. Con 1 € a giro sono 500 € che passano dal banco ogni ora, e a ogni passaggio ne trattiene una parte.'};
 const winPin={id:'win',sel:'.sl-meter-win,.ar-status',tag:'«Vincita»',head:'Conta l’incasso, non il guadagno',body:'Punti 2 € e ne tornano 0,50: qui leggi «Vincita 0,50», con luci e suono. In realtà hai perso 1,50 €. È il trucco più usato dalle slot moderne.'};
 const autoPin={id:'auto',sel:'.sl-auto,[data-act="ar-automenu"]',tag:'Autoplay',head:'Toglie l’unico freno che hai',body:'Tra un giro e l’altro c’è un attimo in cui puoi dire basta. Il gioco automatico cancella quell’attimo: i soldi escono senza che tu decida niente.'};
 const creditPin={id:'credit',sel:'.sl-bar .sl-meter:first-child,.ar-wallet',tag:'Crediti',head:'Manca il simbolo dell’euro',body:'«100,00» sono 100 euro. Senza il simbolo sembrano punti di un videogioco, e si spendono più facilmente.'};
 const reelPin=(sel)=>({id:'reel',sel,tag:'Rulli',head:'I rulli sono un filmato',body:'Il computer sceglie il risultato nell’istante in cui tocchi. Rallentamenti, simboli che «quasi» si allineano e attese servono solo a tenerti lì. Con i Raggi X vedi il risultato prima che l’animazione finisca.',ay:.5});
 const PINS={
  slot:[reelPin('.sl-window'),winPin,spinPin,autoPin,creditPin],
  video:[reelPin('.ar-frame'),{id:'jackpot',sel:'.ar-jackpot',tag:'Jackpot',head:'Cresce con i soldi di chi perde',body:'Quel numero che sale è l’1% di ogni puntata di tutti. Serve a farti pensare al premio e non al conto: la probabilità di prenderlo a ogni giro è minuscola.'},winPin,spinPin,autoPin,creditPin],
  pioggia:[reelPin('.pg-frame'),{id:'buy',sel:'.pg-buy',tag:'Compra bonus',head:'Cento giri in un solo tocco',body:'Paghi 100 volte la puntata per saltare l’attesa. Due volte su tre il bonus rende meno di quanto è costato. In diversi Paesi questo tasto è vietato.'},winPin,spinPin,autoPin,creditPin],
  roulette:[
   {id:'timer',sel:'.ev-timer',tag:'Timer',head:'La fretta è costruita',body:'Pochi secondi per decidere: chi ha fretta ragiona meno e punta di più. Nessuno ti obbliga a puntare a ogni giro, ma il conto alla rovescia te lo fa dimenticare.'},
   {id:'zero',sel:'.ev-n[data-n="0"]',tag:'Lo zero',head:'Qui guadagna il banco',body:'I numeri sono 37, ma un numero pieno paga come se fossero 36. Quella casella in più vale il 2,7% di ogni euro puntato, su qualsiasi puntata: rosso, dozzine, pieni.',ay:.3},
   {id:'stats',sel:'.ev-stats,.ev-history',tag:'Statistiche',head:'Numeri che non servono a niente',body:'Caldi, freddi, ultimi usciti: la ruota non ricorda nulla. Queste tabelle esistono per farti vedere schemi che non ci sono e convincerti che «adesso tocca» a qualcosa.'},
   {id:'chat',sel:'.ev-chat',tag:'Chat',head:'Si vedono solo quelli che vincono',body:'Il tavolo mostra chi ha incassato. Chi ha perso, cioè quasi tutti a ogni giro, non compare mai. Così sembra che vincere sia normale.'},
   {id:'bolt',sel:'.pr-variant[aria-pressed="true"],.ev-struck',tag:'Fulmini',head:'500× in vetrina, 30× nel conto',body:'I moltiplicatori fanno sognare, ma per pagarli il pieno normale scende da 36 a 30 volte la puntata. Il banco non regala niente: sposta i soldi dai giri normali a quelli rari.'},
   {id:'chips',sel:'.ev-tray',tag:'Fiche',head:'Colori al posto degli euro',body:'Una fiche da 25 è una banconota da 20 più una da 5. Impilarle è un gesto leggero: è fatto apposta.',ay:.1}],
  blackjack:[
   {id:'side',sel:'.bj-seats',tag:'Tavolo pieno',head:'La compagnia è finta',body:'Altri giocatori al tavolo fanno sembrare normale restare. Sono parte della scena: ognuno gioca solo contro il banco.',ay:.2},
   {id:'act',sel:'.bj-decide,.bj-betbar',tag:'Le tue scelte',head:'Scegliere ti fa sentire bravo',body:'Carta o stai: sembra abilità. Anche giocando alla perfezione il banco trattiene circa mezzo centesimo per euro; giocando a istinto, 4 o 5 volte tanto.'},
   {id:'pace',sel:'.bj-dealer,.bj-shoe',tag:'Ritmo',head:'60 mani l’ora',body:'Una mano dura un minuto. Con 10 € a mano passano 600 € l’ora sul tavolo: il margine è piccolo, ma si applica 60 volte.'}],
  baccarat:[
   {id:'tie',sel:'[data-act="side:tie"]',tag:'Pareggio',head:'Paga tanto perché conviene al banco',body:'8 volte la puntata sembra un affare. Esce meno di una volta su dieci e il banco trattiene oltre il 14%: dieci volte più che sulle altre puntate.'},
   {id:'road',sel:'.lg-roads,.bc-roads,.road',tag:'Tabellone',head:'Le serie non dicono niente',body:'Il tabellone con le serie di Punto e Banco invita a «seguire la striscia». Ogni mano è indipendente: è decorazione che fa puntare.'}]
 };
 let open='';
 const pinsFor=k=>PINS[k]||[];
 function place(){
  const play=document.querySelector('.th-play');
  if(!play||typeof Theatre==='undefined'||!Theatre.xray()){document.querySelector('.xl-pins')?.remove();return}
  let layer=play.querySelector('.xl-pins');if(!layer){layer=document.createElement('div');layer.className='xl-pins';play.appendChild(layer)}
  for(const el of play.querySelectorAll('.xl-target'))el.classList.remove('xl-target');
  const box=play.getBoundingClientRect(),vis=[];
  for(const p of pinsFor(page)){const el=[...play.querySelectorAll(p.sel)].find(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&r.bottom>box.top+4&&r.top<box.bottom-4&&r.right>box.left&&r.left<box.right});if(el)vis.push({p,el,r:el.getBoundingClientRect()})}
  const seen=s.xlSeen?.[page]||[];let h='',card='';
  for(const v of vis){v.x=Math.max(16,Math.min(box.width-16,v.r.left-box.left+v.r.width*(v.p.ax??.5)));v.y=Math.max(16,Math.min(box.height-16,v.r.top-box.top+v.r.height*(v.p.ay??0)))}
  vis.forEach(({p,el,r,x,y},i)=>{
   const tight=vis.some(o=>o.p!==p&&Math.abs(o.y-y)<30&&o.x>x&&o.x-x<130);
   h+='<button type="button" class="xl-pin'+(tight?' tight':'')+(open===p.id?' on':'')+(seen.includes(p.id)?' seen':'')+'" style="left:'+x.toFixed(0)+'px;top:'+y.toFixed(0)+'px" data-act="xl-pin:'+p.id+'" aria-label="Trucco: '+esc(p.tag)+'"><b>'+(i+1)+'</b><span>'+esc(p.tag)+'</span></button>';
   if(open===p.id){el.classList.add('xl-target');
    const w=Math.min(340,box.width-20),left=Math.max(10,Math.min(box.width-w-10,x-w/2)),below=y<box.height*.5;
    card='<div class="xl-card" role="dialog" aria-label="'+esc(p.head)+'" style="left:'+left.toFixed(0)+'px;width:'+w+'px;'+(below?'top:'+(y+24).toFixed(0)+'px':'bottom:'+(box.height-y+24).toFixed(0)+'px')+'"><small>Trucco '+(i+1)+' di '+vis.length+' · '+esc(p.tag)+'</small><strong>'+esc(p.head)+'</strong><p>'+esc(p.body)+'</p><div><button type="button" data-act="xl-pin:close">Chiudi</button>'+(vis.length>1?'<button type="button" class="xl-next" data-act="xl-pin:'+vis[(i+1)%vis.length].p.id+'">Prossimo trucco ›</button>':'')+'</div></div>';
   }
  });
  const left=vis.filter(v=>!seen.includes(v.p.id)).length;
  const hint=!open&&vis.length&&left?'<button type="button" class="xl-hint" data-act="xl-pin:'+vis.find(v=>!seen.includes(v.p.id)).p.id+'">'+(left===vis.length?(vis.length===1?'Un trucco su questo schermo: toccalo':vis.length+' trucchi su questo schermo: toccali'):'Ancora '+left+' da scoprire')+'</button>':'';
  layer.innerHTML=h+card+hint;
 }
 function attach(){place();animateFF()}
 if(typeof window!=='undefined')window.addEventListener('resize',()=>{if(document.querySelector('.xl-pins'))place()});
 function action(a,v){
  if(a==='xl-ff'){runFF();return true}
  if(a!=='xl-pin')return false;
  open=v==='close'||v===open?'':v;
  if(open){const cur=s.xlSeen?.[page]||[];if(!cur.includes(open)){s.xlSeen={...(s.xlSeen||{}),[page]:[...cur,open]};save()}}
  place();return true;
 }
 function reset(){open='';ff=null}
 return {stage,future,attach,action,reset,place};
})();
