'use strict';

const AuroraRoom=(()=>{
 const titles=['Luna','Stella','Ametista','Corona','Pianeta'];
 const sample=[[3,1,4,0,2],[0,2,1,3,4],[2,4,0,2,1]];
 const denoms=[1,5,10,20,50,100,200,500,1000,2000,5000,10000];
 const chips=cents=>(cents/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const ray=()=>typeof Theatre!=='undefined'&&Theatre.xray();
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let motion=null, auto=null, autoTimer=0, musicTimer=0, frame=0;
 let lastCue=null, lastBoard=null, sequence=0;
 function selected(l=ledger()){
  const choices=[l.bonus?.unit,s.auroraUnit,l.rows.findLast(r=>r.game==='video')?.unit];
  return choices.find(n=>Number.isSafeInteger(n)&&n>0)||100;
 }
 function symbol(n){return '<img draggable="false" alt="'+titles[n]+'" src="media/aurora-'+n+'.webp">'}
 function styleIcon(name){
  const paths={spin:'M20 10a8 8 0 1 0-2.4 8.3M20 4v6h-6',menu:'M4 5h16M4 12h16M4 19h16',turbo:'m14 2-9 12h6l-1 8 9-13h-6z',audio:'m3 10 4 0 5-5v14l-5-5H3zM15 8q5 4 0 8m3-11q8 7 0 14',auto:'M4 9q2-7 10-5l3 1m0-4v4h-4M20 15q-2 7-10 5l-3-1m0 4v-4h4',stop:'M6 6h12v12H6z',table:'M3 5h18v14H3zM3 10h18M9 5v14'};
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
 }
 function renderCell(n,lit,dim){return '<div class="ar-cell'+(lit?' ar-paid':'')+(dim?' ar-dim':'')+'">'+symbol(n)+'</div>'}
 function fringeNote(r){return r?.fringe?'Il primo rullo contiene due lune valide. La terza, '+(r.fringe.side==='top'?'sopra':'sotto')+' la finestra, è scenografia: in tre casi su quattro con due lune il simulatore la mette su un bordo. Valgono solo le tre celle interne.':''}
 function decoy(row){
  if(!row.stake||row.grid.filter(line=>line[0]===0).length!==2||Physics.random(4)===0)return null;
  return {side:Physics.random(2)?'top':'bottom',symbol:0,moons:2};
 }
 function winTitle(row){
  if(row.jackpot)return 'Jackpot';
  if(row.returned>=row.unit*40)return 'Mega Win';
  if(row.returned>=row.unit*10)return 'Big Win';
  return 'Vincita';
 }
 function winPlaque(row,cue){
  if(!cue||!row.returned)return '';
  const tier=winTitle(row),age=Math.max(0,performance.now()-cue.start);
  const value=countValue(row.returned,age,cue.count);
  return '<div class="ar-win-plaquette'+(tier!=='Vincita'?' ar-win-grand':'')+'" aria-hidden="true" style="--ar-award-age:'+(-age)+'ms;--ar-award-ms:'+cue.hold+'ms">'+(tier!=='Vincita'&&typeof SlotFx!=='undefined'?SlotFx.overlay(tier==='Big Win'?'big':tier==='Mega Win'?'mega':'epic',age):'')+'<div class="ar-win-halo"></div><div class="ar-win-content"><span>'+tier+'</span><strong data-ar-win>'+chips(value)+'</strong><small>fiche</small></div></div>';
 }
 function drawReels(row,rolling,cue){
  const grid=row?.grid||sample,runs=row?.runs||[],won=runs.some(n=>n>=2);
  const elapsed=rolling?Math.max(0,performance.now()-motion.startAt):0;
  const reels=grid[0].map((_,col)=>{
   const cells=grid.map((line,r)=>renderCell(line[col],!rolling&&col<runs[r]&&runs[r]>=2,!rolling&&won&&!(col<runs[r]&&runs[r]>=2))).join('');
   const duration=rolling?motion.stops[col]:0;
   const moving=rolling&&elapsed<duration;
   const stream=moving?motion.strips[col].map(n=>renderCell(n,false,false)).join(''):'';
   const distance=moving?motion.strips[col].length/3*100:0;
   const lip=!moving&&col===0&&row?.fringe?'<span class="ar-fringe '+row.fringe.side+'" aria-label="Luna sul bordo">'+symbol(0)+'</span>':'';
   const expect=moving&&col===4&&motion.suspense;
   return '<div class="ar-reel '+(moving?'ar-in-motion':'')+(expect?' ar-expect':'')+'" data-ar-reel="'+col+'" style="--ar-duration:'+duration+'ms;--ar-elapsed:'+(-elapsed)+'ms;--ar-distance:'+(-distance)+'%;--ar-fast:'+(-distance*.88)+'%;--ar-order:'+col+(expect?';--ar-expect-delay:'+(motion.stops[3]-elapsed)+'ms':'')+'"><div class="ar-strip"'+(moving?' aria-hidden="true"':'')+'>'+stream+cells+'</div>'+lip+'</div>';
  }).join('');
  const lights=rolling?'':runs.map((n,i)=>n>=2?'<span class="ar-payline" style="--ar-line:'+i+';--ar-reach:'+(n*20)+'%" aria-hidden="true"></span>':'').join('');
  return '<div class="ar-frame"><div class="ar-reels" role="group" aria-label="Cinque rulli, tre linee di pagamento" aria-busy="'+rolling+'">'+reels+lights+'</div>'+winPlaque(row,cue)+'</div>';
 }
 function cabinetMessage(last,rolling,l){
  if(rolling)return motion.suspense&&performance.now()-motion.startAt>=motion.stops[3]?'Ultimo rullo':'Rulli in movimento';
  if(!last)return 'Tre linee attive';
  if(last.returned>0)return winTitle(last);
  return l.bonus?'Giro gratis disponibile':'Giro concluso';
 }
 function visibleMoons(row){
  return row.grid.reduce((n,line)=>n+line.slice(0,4).filter(symbol=>symbol===0).length,0);
 }
 function suspenseNote(row){
  if(!row?.auroraSuspense)return '';
  return 'I primi quattro rulli mostravano '+row.auroraSuspense.moons+' lune. L’ultimo ha rallentato per creare attesa. Il giro gratis si decide contando solo le lune sul primo rullo.';
 }
 function render(l){
  const activeId=s.labSession?.id;
  const rows=l.rows.filter(r=>r.game==='video'&&r.session===activeId),last=rows.at(-1);
  const rolling=!!(motion&&inMotion&&motion.session===activeId),out=rolling?motion.row:last;
  const free=rolling?motion.row.stake===0:!!l.bonus,unit=rolling?motion.row.unit:selected(l),ready=rolling||balance(l)>=unit||free;
  const msg=cabinetMessage(out,rolling,l);
  const settledWin=!rolling&&out?.returned>0;
  const canRefill=!free&&balance(l)<Math.min(unit,typeof LOW_CREDIT!=='undefined'?LOW_CREDIT:1);
  const pressed=(state)=>'aria-pressed="'+state+'"';
  const cue=!rolling&&lastCue&&out?.id===lastCue.row&&performance.now()-lastCue.start<lastCue.hold?lastCue:null;
  const freeIntro=free&&!rolling?'<div class="ar-award ar-free"'+(cue&&settledWin?' hidden':'')+'>'+(typeof SlotFx!=='undefined'&&!cue?SlotFx.overlay('intro',0):'')+'<small>Le lune di Iside</small><strong>Giro gratis</strong><button type="button" data-act="ar-spin">Gioca il giro gratis</button></div>':'';
  const locked=rolling||auto||free;
  const dark=ray()&&settledWin&&out.returned<out.stake;
  const currentBal=balance(l)-(rolling?motion.row.returned:0);
  const jackpot=rolling&&motion.row.jackpot?motion.row.potBefore+Math.round(motion.row.stake*.01):l.pot??seedPot;
  const stage='<div class="ar-body">'+drawReels(out,rolling,cue)+freeIntro+'</div>';
  const sub=ray()&&out&&!rolling?([fringeNote(out),suspenseNote(out)].filter(Boolean).join(' ')+(dark?' Accredito '+money(out.returned)+' su '+money(out.stake)+' di posta. Perdita netta '+money(out.stake-out.returned)+'.':'')):'';
  return '<section class="ar-room playpanel'+(rolling?' ar-spinning':'')+(settledWin&&cue?' ar-celebrate':'')+(ray()?' ar-rays':'')+(dark?' ar-loss':'')+'" aria-label="Aurora, le reliquie di Iside">'+
  '<header class="ar-crown"><div class="ar-logotype"><h1><small>OUTPLAY</small>Aurora</h1><span>Le reliquie di Iside</span></div><div class="ar-jackpot"><small>Jackpot</small><b data-ar-pot>'+chips(jackpot)+'</b></div></header>'+
  stage+'<div class="ar-status" role="status" aria-live="polite">'+(settledWin?'<span>'+msg+'</span> <b aria-hidden="true">'+chips(out.returned)+'</b><span class="ar-sr">'+chips(out.returned)+' fiche</span>':msg)+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+
  '<footer class="ar-controls"><div class="ar-wallet"><small>Saldo</small><strong>'+chips(Math.max(0,currentBal))+'</strong>'+(ray()?'<span>'+money(Math.max(0,currentBal))+'</span>':'')+'</div>'+
  '<div class="ar-bet"><button aria-label="Riduci puntata" type="button" data-act="ar-unit:minus" '+(locked?'disabled':'')+'>−</button><button type="button" class="ar-value" data-act="ar-custom" '+(locked?'disabled':'')+'><small>Puntata ⚙</small><b>'+chips(unit)+'</b>'+(ray()?'<span>'+money(unit)+'</span>':'')+'</button><button aria-label="Aumenta puntata" type="button" data-act="ar-unit:plus" '+(locked?'disabled':'')+'>+</button></div>'+
  '<button type="button" data-act="'+(canRefill&&!inMotion&&!auto?'refill':auto?'ar-stop':!ready?'ar-lower':'ar-spin')+'" class="ar-spin" '+(inMotion&&!auto?'disabled':'')+' aria-label="'+(auto?'Ferma autoplay':canRefill?'Ricarica virtuale':!ready?'Riduci la posta al saldo disponibile':free?'Gioca il giro gratis':'Gira i rulli')+'">'+styleIcon(auto?'stop':'spin')+'<span>'+(auto?'STOP':canRefill?'RICARICA':!ready?'RIDUCI':free?'FREE':'GIRA')+'</span></button>'+
  '<div class="ar-functions"><button data-act="ar-auto" type="button" aria-label="'+(auto?'Ferma autoplay':'Autoplay')+'" '+pressed(!!auto)+' '+((inMotion||free||!ready)&&!auto?'disabled':'')+'>'+styleIcon('auto')+'<span>'+(auto?'Stop · '+(auto.remaining===Infinity?'∞':auto.remaining):'Autoplay')+'</span></button><button data-act="ar-turbo" type="button" aria-label="Turbo" '+pressed(!!s.auroraTurbo)+' '+(inMotion?'disabled':'')+'>'+styleIcon('turbo')+'<span>Turbo</span></button></div>'+
  '<div class="ar-tools"><button type="button" data-act="ar-mixer" aria-label="Audio della sala">'+styleIcon('audio')+'<span>Audio</span></button><button type="button" data-act="rules:video" aria-label="Regole e pagamenti">'+styleIcon('table')+'<span>Pagamenti</span></button></div></footer></section>';
 }
 function active(){return page==='video'&&s.adult&&!document.hidden&&!lockRequired(page)&&!document.querySelector('#dialog')?.open}
 function stop(){clearTimeout(autoTimer);autoTimer=0;auto=null;sequence++}
 function leave(){stop();RoomSound.stopAuroraMusic?.();clearInterval(musicTimer);musicTimer=0;cancelAnimationFrame(frame);lastBoard=null;motion=null;lastCue=null}
 function batchValid(id){return !!auto&&auto.id===id&&s.labSession?.id===auto.session&&active()}
 function queueAuto(){
  if(!auto)return;
  if(!batchValid(auto.id)||auto.remaining<=0){stop();return}
  const id=auto.id;
  autoTimer=setTimeout(()=>{
   if(!batchValid(id)||inMotion){stop();draw();return}
   const l=ledger();if(!l.bonus&&balance(l)<auto.unit){stop();draw();return}
   void extraTransaction('start',{stake:String(auto.unit/100),auroraBatch:id});
  },Math.max(s.auroraTurbo?420:790,lastCue?lastCue.hold-(performance.now()-lastCue.start):0));
 }
 function begin(row){
  const turbo=!!s.auroraTurbo,quiet=reduce();
  const suspense=!quiet&&visibleMoons(row)>=2;
  const stops=quiet?[35,35,35,35,35]:turbo?[410,495,580,665,suspense?980:750]:[2040,2240,2440,2640,suspense?3460:2860];
  const previous=ledger().rows.findLast(r=>r.id!==row.id&&r.session===row.session&&r.game==='video')?.grid||sample;
  // Every moving strip starts on the previously displayed three cells and ends on the exact drawn cells.
  const strips=stops.map((ms,col)=>{
   const length=quiet?3:3*Math.ceil(ms/245);
   return Array.from({length},(_,i)=>i<3?previous[i][col]:(i*3+Math.floor(i/5)+col+row.grid[0][col])%titles.length);
  });
  motion={row,session:row.session,stops,strips,suspense,startAt:performance.now()};lastCue=null;
  if(auto&&auto.session===row.session)auto.remaining--;
  return stops[4]+(quiet?0:45);
 }
 function end(row){
  motion=null;
  if(page!=='video'||!row||row.session!==s.labSession?.id){lastCue=null;stop();return}
  const large=winTitle(row)!=='Vincita';
  lastCue=row.returned>0?{row:row.id,start:performance.now(),hold:large?2400:s.auroraTurbo?1050:1700,count:reduce()?0:s.auroraTurbo?480:large?1250:840}:null;
  if(auto&&(auto.remaining<=0||row.jackpot||!active()||balance(ledger())<auto.unit))stop();
 }
 function countValue(target,age,duration){
  const fraction=duration?Math.min(1,Math.max(0,age/duration)):1;
  return Math.round(target*(1-(1-fraction)**2));
 }
 function markSuspense(spin,age){
  if(spin.noted||!active()||age>=spin.stops[4])return;
  spin.noted=true;
  const marker={afterMs:Math.round(age),moons:visibleMoons(spin.row)};
  void withLedger(()=>{
   const l=ledger(),r=l.rows.findLast(item=>item.id===spin.row.id);
   if(!r||r.auroraSuspense)return;
   r.auroraSuspense=marker;
   if(typeof RevealBook!=='undefined'){
    const text=suspenseNote(r),near=r.signals?.find(event=>event.id==='reelnear');
    if(near)near.text+=' '+text;
    else RevealBook.add(r,'reelnear',text);
   }
   persist(l);
  }).catch(()=>notify('Il dispositivo non ha salvato il rallentamento nel replay.'));
 }
 function syncCounters(room){
  cancelAnimationFrame(frame);
  const pot=room.querySelector('[data-ar-pot]'),label=room.querySelector('[data-ar-win]'),status=room.querySelector('.ar-status');
  const spin=motion,cue=lastCue;
  if(!spin&&!label)return;
  const row=spin?.row||ledger().rows.findLast(r=>r.id===cue?.row),from=row?.potBefore??0;
  function paint(t){
   if(lastBoard!==room||!row)return;
   if(spin&&motion===spin){
    const age=t-spin.startAt,increment=Math.round(row.stake*.01);
    if(pot)pot.textContent=chips(from+countValue(increment,age,reduce()?0:550));
    if(spin.suspense&&age>=spin.stops[3]){
     if(status.textContent!=='Ultimo rullo')status.textContent='Ultimo rullo';
     markSuspense(spin,age);
    }
    if(age<spin.stops[4])frame=requestAnimationFrame(paint);
   }else if(cue&&lastCue===cue&&label){
    const age=t-cue.start;
    label.textContent=chips(countValue(row.returned,age,cue.count));
    if(age<cue.hold)frame=requestAnimationFrame(paint);
    else{
     room.querySelector('.ar-win-plaquette')?.remove();
     room.classList.remove('ar-celebrate');
     const free=room.querySelector('.ar-free');if(free)free.hidden=false;
    }
   }
  }
  paint(performance.now());
 }
 function attach(){
  const room=document.querySelector('.ar-room');if(!room)return;
  if(lastBoard!==room){lastBoard=room;syncCounters(room)}
  if(!musicTimer&&typeof setInterval==='function'){
   if(RoomSound.enabled())RoomSound.auroraMusic?.();
   musicTimer=setInterval(()=>{if(!active()||!document.querySelector('.ar-room'))return;if(RoomSound.enabled())RoomSound.auroraMusic?.()},5200);
  }
 }
 function paytable(){
  const unit=selected();
  const gallery=titles.map((t,i)=>'<div>'+symbol(i)+'<small>'+t+'</small></div>').join('');
  const rules=[[2,'0,4×'],[3,'10×'],[4,'40×'],[5,'200×']].map(([n,m])=>line(n+' simboli uguali',m+' la quota di linea')).join('');
  openModal('Aurora · Le reliquie di Iside','Regole e pagamenti','<div class="ar-symbol-key">'+gallery+'</div><p>Le tre righe pagano da sinistra. Ogni riga riceve un terzo della posta complessiva. I premi delle linee si sommano e il totale è arrotondato al centesimo di fiche.</p><div class="accountlines">'+rules+line('Tre lune sul primo rullo','Un giro gratis alla stessa posta')+line('Cinque stelle in mezzo','Jackpot e premio di linea')+line('Puntata corrente',chips(unit)+' fiche')+line('Ritorno al giocatore',pct(1-auroraRate(unit)))+'</div><p>La luna sul bordo esterno è fuori dalle tre righe. Un giro gratis non assegna altri giri. Il jackpot parte da 10 fiche e aumenta dell’1% delle poste pagate, arrotondato al centesimo.</p>'+btn('Torna ai rulli','close'));
 }
 function showCustom(){
  openModal('Aurora','Puntata libera',formBox('auroraunit',field('Fiche virtuali','unit',String(selected()/100),'number','required min=".01" step=".01"'),'Applica'));
 }
 function action(a,v){
  if(!a.startsWith('ar-'))return false;
  if(page!=='video'||!s.adult||lockRequired(page))return true;
  if(a==='ar-stop'||(auto&&a==='ar-auto')){stop();draw();return true}
  if(inMotion)return true;
  if(a==='ar-mixer'){openModal('Aurora','Audio della sala',RoomSound.controls());return true}
  if(a==='ar-spin'){if(!auto&&active())void extraTransaction('start',{stake:String(selected()/100)});return true}
  if(a==='ar-lower'){const unit=balance(ledger());if(unit>0){s.auroraUnit=unit;save();draw()}return true}
  if(a==='ar-turbo'){s.auroraTurbo=!s.auroraTurbo;save();draw();return true}
  if(a==='ar-auto'&&active()&&!ledger().bonus){openModal('Aurora','Autoplay','<p>Scegli quanti giri avviare sulla puntata attuale. Puoi interrompere la sequenza in qualsiasi momento.</p><div class="ar-batch">'+[10,25,50,100,'inf'].map(n=>btn(n==='inf'?'Senza limite':n+' giri','ar-start:'+n,'ghost')).join('')+'</div>');return true}
    if(a==='ar-start'&&(v==='inf'||[10,25,50,100].includes(+v))&&!ledger().bonus){closeModal();if(!active())return true;
   stop();auto={id:++sequence,remaining:v==='inf'?Infinity:+v,unit:selected(),session:s.labSession.id};const id=auto.id;void extraTransaction('start',{stake:String(auto.unit/100),auroraBatch:id});return true}
  if(ledger().bonus||auto)return true;
  if(a==='ar-custom'){BetPanel.open('video');return true}
  if(a==='ar-unit'){
   const cur=selected();s.auroraUnit=v==='plus'?(denoms.find(n=>n>cur)??cur):(denoms.filter(n=>n<cur).at(-1)??cur);save();RoomSound.chip();draw();return true;
  }
  return true;
 }
 document.addEventListener('submit',e=>{if(e.target.dataset.flow!=='auroraunit')return;
  const unit=Tables.parseMoney(new FormData(e.target).get('unit'));
  if(!unit||inMotion||page!=='video'||ledger().bonus||lockRequired(page))return;
  s.auroraUnit=unit;save();closeModal();draw()
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(page==='video')draw()}});
 window.addEventListener('pagehide',leave);
 return {autoOn:()=>!!auto,selected,paytable,render,attach,action,stop,leave,begin,end,queueAuto,batchValid,decoy,fringeNote,stopTimes:()=>motion?.stops};
})();

