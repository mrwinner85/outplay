'use strict';
// Luna d'Oro, presented like a premium online video slot: themed backdrop,
// DOM reels that spin with blur and stop one by one with a bounce, an
// anticipation spin on the last reel when the first two match, a counted-up
// win banner (also when the "win" is smaller than the bet), autoplay.
const SlotLive=(()=>{
 const N=6,BETS=[10,20,50,100,200,500,1000,2000,5000,10000];
 const fmt=new Intl.NumberFormat('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const ch=c=>fmt.format(c/100);
 const mod=(a,n)=>(a%n+n)%n;
 const spins=new Map(),shown=new Set();const AUTO=[10,25,50,100,Infinity];let busyUntil=0,auto=0,autoTimer=0,lastSettled='';
 const xr=()=>s.labSession?.studioPhase==='xray';

 const defs='<svg class="sl-defs" aria-hidden="true" width="0" height="0"><defs>'+
  '<radialGradient id="sl-red" cx="35%" cy="30%"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".45" stop-color="#e0152c"/><stop offset="1" stop-color="#7d0614"/></radialGradient>'+
  '<radialGradient id="sl-yel" cx="35%" cy="30%"><stop offset="0" stop-color="#fff7b0"/><stop offset=".5" stop-color="#ffd21f"/><stop offset="1" stop-color="#c98a00"/></radialGradient>'+
  '<radialGradient id="sl-grn" cx="35%" cy="30%"><stop offset="0" stop-color="#b6ff9a"/><stop offset=".5" stop-color="#2fbf3c"/><stop offset="1" stop-color="#0d6a1c"/></radialGradient>'+
  '<linearGradient id="sl-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f1c04a"/><stop offset="1" stop-color="#9a6410"/></linearGradient>'+
  '<linearGradient id="sl-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fbff"/><stop offset=".5" stop-color="#53c8ff"/><stop offset="1" stop-color="#1747c9"/></linearGradient>'+
  '<linearGradient id="sl-seven" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".5" stop-color="#d0021b"/><stop offset="1" stop-color="#6e0010"/></linearGradient>'+
  '<symbol id="sl-s0" viewBox="0 0 100 100"><path d="M50 14c-6 18-18 30-24 44M50 14c4 16 14 28 22 40" fill="none" stroke="#2c7a1f" stroke-width="5" stroke-linecap="round"/><path d="M50 14c10-8 26-8 32 2-12 6-24 4-32-2z" fill="url(#sl-grn)"/><circle cx="28" cy="68" r="19" fill="url(#sl-red)" stroke="#5a0410" stroke-width="2"/><circle cx="72" cy="64" r="19" fill="url(#sl-red)" stroke="#5a0410" stroke-width="2"/><ellipse cx="22" cy="61" rx="5" ry="3" fill="#fff" opacity=".7"/><ellipse cx="66" cy="57" rx="5" ry="3" fill="#fff" opacity=".7"/></symbol>'+
  '<symbol id="sl-s1" viewBox="0 0 100 100"><path d="M10 52C14 28 36 18 54 20c20 2 34 14 38 30-4 22-26 34-46 32C26 80 12 70 10 52z" fill="url(#sl-yel)" stroke="#8a5d00" stroke-width="2.5"/><path d="M8 52l-6-3M92 50l6-3" stroke="#8a5d00" stroke-width="5" stroke-linecap="round"/><ellipse cx="36" cy="38" rx="12" ry="5" fill="#fff" opacity=".55" transform="rotate(-18 36 38)"/></symbol>'+
  '<symbol id="sl-s2" viewBox="0 0 100 100"><g fill="url(#sl-grn)" stroke="#0b5216" stroke-width="2"><path d="M50 48C34 46 22 34 30 22s20-2 20 10c0-12 12-22 20-10s-4 24-20 26z"/><path d="M50 52c-16 2-28 14-20 26s20 2 20-10c0 12 12 22 20 10s-4-24-20-26z"/><path d="M48 50C46 34 34 22 22 30s-2 20 10 20c-12 0-22 12-10 20s24-4 26-20z"/><path d="M52 50c2-16 14-28 26-20s2 20-10 20c12 0 22 12 10 20s-24-4-26-20z"/></g><path d="M52 54c6 14 10 26 22 34" fill="none" stroke="#0b5216" stroke-width="5" stroke-linecap="round"/></symbol>'+
  '<symbol id="sl-s3" viewBox="0 0 100 100"><circle cx="50" cy="12" r="6" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2"/><path d="M50 16c-20 0-28 18-28 36 0 12-6 18-12 24h80c-6-6-12-12-12-24 0-18-8-36-28-36z" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2.5"/><circle cx="50" cy="84" r="8" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2"/><path d="M36 30c-6 8-7 18-7 26" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/></symbol>'+
  '<symbol id="sl-s4" viewBox="0 0 100 100"><path d="M24 18h52l20 24-46 50L4 42z" fill="url(#sl-blue)" stroke="#0d2f8a" stroke-width="2.5"/><path d="M4 42h92M24 18l14 24 12-24 12 24 14-24M38 42l12 50 12-50" fill="none" stroke="#e8fbff" stroke-width="1.6" opacity=".8"/><path d="M28 24l-10 14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></symbol>'+
  '<symbol id="sl-s5" viewBox="0 0 100 100"><text x="50" y="86" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="96" fill="url(#sl-seven)" stroke="url(#sl-gold)" stroke-width="5" paint-order="stroke">7</text></symbol>'+
  '<radialGradient id="sl-moonglow"><stop offset="0" stop-color="#fff3b8" stop-opacity=".9"/><stop offset=".6" stop-color="#f1c04a" stop-opacity=".25"/><stop offset="1" stop-color="#f1c04a" stop-opacity="0"/></radialGradient>'+
  '<symbol id="sl-s6" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="url(#sl-moonglow)"/><path d="M62 12A38 38 0 1 0 88 66 30 30 0 1 1 62 12z" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2.5"/><circle cx="40" cy="44" r="4" fill="#c58a1c" opacity=".55"/><circle cx="34" cy="62" r="3" fill="#c58a1c" opacity=".5"/><path d="M76 20l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff6c8"/></symbol>'+
  '</defs></svg>';
 const sym=i=>'<span class="sl-sym sl-sym-'+i+'"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sl-s'+i+'"/></svg></span>';

 // A round is a timeline of steps: the base spin, an optional Respin della
 // Luna (reels 1-2 held, reel 3 spins again), then, with three moons, a
 // free-spins sequence. Every step has absolute times so a redraw resumes it.
 function build(row,prev,start){
  const steps=[];let t=start,shownO=prev;
  const first=row.respin!=null?[row.outcome[0],row.outcome[1],row.respin]:row.outcome;
  const m=row.moons||[-1,-1,-1],moonTease=m[0]>=0&&m[1]>=0;
  const tease=(first[0]===first[1])||moonTease;
  const stops=[1050,1500,tease?3500:1950];
  steps.push({kind:'spin',t0:t,t1:t+stops[2]+320,from:shownO,to:first,stops,tease,moons:m,moonTease});t+=stops[2]+320;shownO=first;
  if(row.respin!=null){
   steps.push({kind:'banner',t0:t,t1:t+1700,show:first,moons:m,label:'respin'});t+=1700;
   steps.push({kind:'spin',t0:t,t1:t+2900,from:shownO,to:row.outcome,stops:[0,0,2600],hold:[1,1,0],tease:true,moons:m});t+=2900;shownO=row.outcome;
  }
  if(row.free){
   steps.push({kind:'banner',t0:t,t1:t+2300,show:shownO,moons:m,label:'moons'});t+=2300;
   steps.push({kind:'banner',t0:t,t1:t+3200,show:shownO,label:'intro'});t+=3200;
   row.free.forEach((f,i)=>{
    const fo=f.respin!=null?[f.outcome[0],f.outcome[1],f.respin]:f.outcome,fst=[650,900,fo[0]===fo[1]?1900:1150];
    steps.push({kind:'spin',t0:t,t1:t+fst[2]+250,from:shownO,to:fo,stops:fst,tease:fo[0]===fo[1],free:i});t+=fst[2]+250;shownO=fo;
    if(f.respin!=null){steps.push({kind:'banner',t0:t,t1:t+1150,show:fo,label:'respin',free:i});t+=1150;steps.push({kind:'spin',t0:t,t1:t+2100,from:fo,to:f.outcome,stops:[0,0,1850],hold:[1,1,0],tease:true,free:i});t+=2100;shownO=f.outcome}
    steps.push({kind:'banner',t0:t,t1:t+(f.returned?1100:450),show:shownO,label:f.returned?'fwin':'',free:i,win:f.returned});t+=f.returned?1100:450;
   });
  }
  return {steps,start,end:t};
 }
 const finalOutcome=r=>r.free?r.free.at(-1).outcome:r.outcome;
 function cell(i,moon){return moon?sym(6).replace('sl-sym ','sl-sym sl-moon '):sym(i)}
 function still(o,m){
  return o.map((end,i)=>{const mm=m?.[i]??-1;const items=[mod(end-1,N),end,mod(end+1,N)].map((v,k)=>cell(v,mm===k)).join('');
   return '<div class="sl-reel"><div class="sl-strip" style="--m:3">'+items+'</div></div>'}).join('');
 }
 function spinning(st,now){
  return st.to.map((end,i)=>{
   const stopAt=st.t0+st.stops[i];
   if(st.hold?.[i]||now>=stopAt+250){const mm=st.moons?.[i]??-1;const items=[mod(end-1,N),end,mod(end+1,N)].map((v,k)=>cell(v,mm===k&&now>=stopAt)).join('');
    return '<div class="sl-reel'+(st.hold?.[i]?' sl-held':'')+(st.moonTease&&i<2&&mm>=0?' sl-moon-land':'')+'"><div class="sl-strip" style="--m:3">'+items+'</div></div>'}
   const turns=(st.hold?6:3+i*2)+(st.tease&&i===2?5:0),m=3+turns*N+mod(st.from[i]-end,N);
   const mm=st.moons?.[i]??-1;
   const items=Array.from({length:m},(_,j)=>cell(mod(end-1+j,N),j===mm)).join('');
   const delay=Math.round(st.t0-now);
   const style=' style="--m:'+m+';--from:'+(-(m-3)/m*100)+'%;--dur:'+st.stops[i]+'ms;animation-delay:'+delay+'ms"';
   return '<div class="sl-reel'+(st.tease&&i===2?' sl-tease':'')+'" style="--blur-dur:'+st.stops[i]+'ms;--blur-delay:'+delay+'ms"><div class="sl-strip sl-spin"'+style+'>'+items+'</div></div>';
  }).join('');
 }
 function current(plan,now){return plan.steps.find(st=>now<st.t1)||plan.steps.at(-1)}
 let planFor=null,tick=0,lastFx='';
 function planOf(row,prev,spinningNow){
  if(!spinningNow)return null;
  if(!spins.has(row.id))spins.set(row.id,build(row,prev,performance.now()));
  const plan=spins.get(row.id);busyUntil=Math.max(busyUntil,plan.end);planFor=plan;return plan;
 }
 const pctTxt=n=>(100*n).toLocaleString('it-IT',{maximumFractionDigits:2})+'%';
 function render(l){
  const rows=l.rows.filter(r=>r.game==='slot'&&r.date===day());
  const last=rows.at(-1),prior=rows.at(-2);
  const spinningNow=inMotion&&!!last&&page==='slot';
  const unit=Tables.parseMoney(amountText.slot??String(stakes.slot/100))||0,avail=balance(l),x=xr();
  const now=performance.now(),plan=last?planOf(last,prior?finalOutcome(prior):[0,5,4],spinningNow):null;
  const st=plan?current(plan,now):null;
  const settled=!spinningNow&&last;
  const fresh=settled&&!shown.has(last.id)&&last.id===lastSettled;
  const win=settled&&last.returned>0;
  const big=win&&last.returned>=last.stake*15;
  const fo=last?finalOutcome(last):null;
  const line=win&&fo[0]===fo[1];
  let reelsHtml,banner='',hud='',fx='',shake='';const age=st?now-st.t0:0;
  if(st){
   reelsHtml=st.kind==='spin'?spinning(st,now):still(st.show,st.moons);
   const freeIdx=st.free;
   if(last.free&&(freeIdx!=null||st.label==='intro')){
    const done=last.free.filter((f,i)=>i<(freeIdx??0)||(i===freeIdx&&st.kind==='banner'&&st.label!=='respin')).reduce((a,f)=>a+f.returned,0);
    hud='<div class="sl-hud"><span>Giri gratis <b>'+(freeIdx==null?0:freeIdx+1)+'/'+last.free.length+'</b></span><span>Vincite <b>×'+Physics.SLOT.mult+'</b></span><span>Bonus <b>'+ch(done)+'</b></span></div>';
   }
   const note=t=>x?'<em>'+t+'</em>':'';
   if(st.label==='respin')banner='<div class="sl-feature sl-f-respin" role="status"><small>La Luna concede un</small><b>Respin</b>'+note('Il terzo rullo gira di nuovo, ma il tris resta 1 probabilità su 6. Il respin parte solo in 1 coppia su '+Physics.SLOT.respin+': il resto del tempo la coppia vale '+ch(Math.round(last.stake*.5))+' su '+ch(last.stake)+' puntati.')+'</div>';
   else if(st.label==='moons')banner='<div class="sl-feature sl-f-moons" role="status"><small>3 Lune</small><b>Bonus!</b>'+note('Tre lune: probabilità 1 su '+Physics.SLOT.moon**3+'. Il valore medio di questo bonus è già dentro il margine del '+pctTxt(Physics.slotRate(last.stake))+': lo stai pagando giro dopo giro.')+'</div>';
   else if(st.label==='intro')banner='<div class="sl-feature sl-f-intro" role="status"><small>Hai vinto</small><b>'+last.free.length+' giri gratis</b><span>Tutte le vincite ×'+Physics.SLOT.mult+'</span>'+note('“Gratis” è una parola di vetrina: questi giri li hai finanziati con le puntate precedenti.')+'</div>';
   else if(st.label==='fwin')banner='<div class="sl-fwin" role="status">+'+ch(st.win)+'</div>';
   if(!x&&st.kind==='banner'){const kind={respin:'respin',moons:'bonus',intro:'intro',fwin:'fwin'}[st.label];if(kind){fx=SlotFx.overlay(kind,age);if(kind==='respin'||kind==='bonus')shake=' sl-shake'}}
   if(banner){}
   else if(st.kind==='spin'&&st.moonTease&&now>=st.t0+st.stops[1]&&now<st.t0+st.stops[2])banner='<div class="sl-feature sl-f-tease" role="status"><small>Ancora una luna…</small>'+note('Il terzo rullo rallenta per farti sperare. La terza luna arriva 1 volta su '+Physics.SLOT.moon+': l’attesa più lunga non cambia nulla.')+'</div>';
  }else{
   reelsHtml=last?still(fo,last.free?null:last.moons):still([0,5,4]);
   if(win){
    const disguised=last.returned<last.stake;
    const tier=SlotFx.tier(last.returned,last.stake)||(last.free?'big':'');const realTier=SlotFx.tier(last.returned,last.stake);const bonusTxt=realTier?SlotFx.tierName[realTier]:last.free?'Vincita bonus':'Vincita';if(fresh&&!x){fx=SlotFx.overlay(tier||'win');if(tier)shake=' sl-shake'}
    banner=x&&disguised?'<div class="sl-win pg-truth" role="status"><small><s>Vincita '+ch(last.returned)+'</s></small><b>−'+ch(last.stake-last.returned)+'</b><em>Hai puntato '+ch(last.stake)+', ne sono tornati '+ch(last.returned)+'</em></div>':'<div class="sl-win'+(fresh?' sl-win-fresh':'')+(big||last.free?' sl-big sl-tier-'+tier:'')+'" role="status"><small>'+bonusTxt+'</small><b data-count="'+last.returned+'">'+ch(fresh?0:last.returned)+'</b>'+(x&&disguised?'<em>Hai puntato '+ch(last.stake)+': il saldo scende di '+ch(last.stake-last.returned)+'</em>':'')+(x&&last.free&&!disguised?'<em>Un bonus raro non cambia la media: su ogni euro puntato la slot trattiene '+pctTxt(Physics.slotRate(last.stake))+', bonus inclusi.</em>':'')+'</div>';
   }
   if(settled&&last.free)hud='<div class="sl-hud sl-hud-done"><span>Bonus concluso · '+last.free.length+' giri gratis</span><span>Totale <b>'+ch(last.returned-(last.lineReturned||0))+'</b></span></div>';
  }
  const coins='';
  const lower=BETS.filter(b=>b<unit).at(-1),higher=BETS.find(b=>b>unit);
  const freeMode=st&&last.free&&(st.free!=null||st.label==='intro');
  const autoBtn=auto?'<button type="button" class="sl-auto sl-auto-on" data-act="sl-auto:0" aria-label="Ferma il gioco automatico"><span>'+(auto===Infinity?'∞':auto)+'</span>Stop</button>':'<button type="button" class="sl-auto" data-act="sl-automenu"'+(spinningNow?' disabled':'')+' aria-label="Gioco automatico"><span>⟳</span>Auto</button>';
  return '<section class="playpanel sl-room'+(x?' sl-blueprint':'')+(freeMode?' sl-freemode':'')+shake+'" style="--fx-age:'+(-Math.round(age))+'ms" data-fx="'+(st?.kind==='banner'&&st.label?st.label+':'+Math.round(st.t0):'')+'" data-sl-room data-state="'+(spinningNow?'spin':'idle')+'" aria-label="Luna d’Oro">'+defs+
   '<div class="sl-bg" aria-hidden="true"></div>'+(freeMode&&!x?SlotFx.night():'')+
   '<div class="sl-cabinet"><div class="sl-logo" aria-hidden="true"><i>OUTPLAY</i><span>Luna</span><b>d’Oro</b></div>'+hud+
    '<div class="sl-window'+(line&&!spinningNow?' sl-line-win'+(fo[1]===fo[2]?' sl-triple':''):'')+'"><div class="sl-reels" role="img" aria-label="'+esc(last?fo.map(n=>Physics.symbols[n]).join(', '):'Rulli in attesa')+'">'+reelsHtml+'</div><span class="sl-payline" aria-hidden="true"></span></div>'+
    banner+coins+fx+
   '</div>'+
   '<div class="sl-bar"><div class="sl-meter"><small>Credito</small><b>'+ch(avail)+'</b></div>'+
    '<div class="sl-bet"><button type="button" data-act="denom:'+(lower??unit)/100+'" aria-label="Riduci la puntata"'+(spinningNow||auto||lower==null?' disabled':'')+'>−</button><button type="button" class="sl-meter sl-meter-btn" data-act="bp-open:slot" aria-label="Impostazioni della puntata"'+(spinningNow||auto?' disabled':'')+'><small>Puntata ⚙</small><b>'+ch(unit)+'</b></button><button type="button" data-act="denom:'+(higher??unit)/100+'" aria-label="Aumenta la puntata"'+(spinningNow||auto||higher==null?' disabled':'')+'>+</button></div>'+
    '<button type="button" class="sl-spin-btn" data-act="wager"'+(spinningNow||auto||!unit||unit>avail?' disabled':'')+' aria-label="Gira"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 20a15 15 0 1 0 1 9" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="M40 10v11H29" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
    autoBtn+
    '<div class="sl-meter sl-meter-win"><small>Vincita</small><b>'+(settled?ch(last.returned):'—')+'</b></div>'+
    '<button type="button" class="sl-info" data-act="rules:slot" aria-label="Tabella dei pagamenti">i</button>'+
   '</div></section>';
 }
 let celebrateUntil=0;
 function countUp(el,to){
  const t0=performance.now(),dur=el.closest('.sl-big')?3200:to>=2000?1600:900;
  const step=now=>{if(!el.isConnected)return;const k=Math.min(1,(now-t0)/dur);el.textContent=ch(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
 }
 function attach(){
  const room=document.querySelector('[data-sl-room]');if(!room)return;
  clearTimeout(tick);
  {const k=room.dataset.fx;if(k&&k!==lastFx){lastFx=k;SlotFx.sound({respin:'respin',moons:'bonus',intro:'intro',fwin:'fwin'}[k.split(':')[0]])}}
  if(inMotion&&planFor){const now=performance.now();const next=planFor.steps.map(st=>st.t0).concat(planFor.steps.flatMap(st=>st.moonTease?[st.t0+st.stops[1],st.t0+st.stops[2]]:[])).filter(t=>t>now+5).sort((a,b)=>a-b)[0];if(next&&next<planFor.end)tick=setTimeout(()=>{if(page==='slot'&&inMotion)draw()},next-now+10)}
  const l=ledger(),last=l.rows.filter(r=>r.game==='slot'&&r.date===day()).at(-1);
  if(!inMotion&&last&&!shown.has(last.id)&&last.id===lastSettled){
   shown.add(last.id);const b=room.querySelector('.sl-win-fresh b[data-count]');if(b)countUp(b,Number(b.dataset.count));
   const tr=SlotFx.tier(last.returned,last.stake)||(last.free?'big':'');if(tr){SlotFx.sound(tr);celebrateUntil=performance.now()+4200}
  }
  const unit=Tables.parseMoney(amountText.slot??String(stakes.slot/100))||0;
  if(auto&&(unit>balance(l)||document.querySelector('#dialog')?.open))auto=0;
  if(auto&&!inMotion){clearTimeout(autoTimer);autoTimer=setTimeout(()=>{if(!auto||inMotion||page!=='slot'||!document.querySelector('[data-sl-room]'))return;auto--;void transact('new').then(()=>{if(!auto)draw()})},Math.max(900,celebrateUntil-performance.now()))}
 }
 function settledRow(row){lastSettled=row.id}
 function action(a,v){
  if(a==='sl-automenu'){openModal('Luna d’Oro','Gioco automatico','<p class="dialogtext">Quanti giri vuoi avviare con la puntata attuale? Puoi fermarli in qualsiasi momento.</p><div class="sl-batch">'+AUTO.map(n=>btn(n===Infinity?'Senza limite':n+' giri','sl-auto:'+(n===Infinity?'inf':n),'ghost')).join('')+'</div>');return true}
  if(a!=='sl-auto')return false;
  if(document.querySelector('#dialog')?.open)closeModal();
  auto=v==='inf'?Infinity:Number(v)||0;clearTimeout(autoTimer);
  const unit=Tables.parseMoney(amountText.slot??String(stakes.slot/100))||0;
  if(auto&&(unit>balance(ledger())||document.querySelector('#dialog')?.open))auto=0;
  if(auto&&!inMotion){auto--;void transact('new')}else draw();
  return true;
 }
 function autoOn(){return auto>0}
 function leave(){auto=0;clearTimeout(autoTimer);clearTimeout(tick)}
 const busy=()=>Math.max(0,busyUntil-performance.now());
 return {render,attach,action,leave,busy,settledRow,autoOn};
})();
