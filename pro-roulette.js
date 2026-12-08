'use strict';
const ProRoulette=(()=>{
 const autoMode=()=>s.rouletteVariant==='auto';
 const WINDOW_LIVE=15000,WINDOW_AUTO=10000,cameras={regia:'Regia',total:'Studio',top:'Dall’alto',ball:'Pallina'};
 const panels={track:'Circuito e settori',stats:'Statistiche',chat:'Chat di sala',chips:'Fiche e puntata libera',bets:'Le tue puntate',board:'Tappeto completo',audio:'Audio di sala'};
 const symbols={
  track:'<rect x="2" y="6" width="20" height="12" rx="6"/><rect x="6" y="10" width="12" height="4" rx="2"/>',
  stats:'<path d="M3 20h18M6 16v-4m6 4V5m6 11V9"/>',chat:'<path d="M3 4h18v12H10l-5 4v-4H3z"/>',
  switch:'<path d="m13 2-7 12h6l-1 8 8-13h-6z"/>',camera:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',undo:'<path d="m9 5-5 5 5 5m-5-5h10a6 6 0 0 1 0 12"/>',
  repeat:'<path d="M5 9a7 7 0 0 1 12-3l2 3m0-5v5h-5M19 15a7 7 0 0 1-12 3l-2-3m0 5v-5h5"/>',
  spin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="m6 6 4.5 4.5M18 6l-4.5 4.5M6 18l4.5-4.5m3 0L18 18"/>',
  zoom:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M2 19v-2q1-5 7-5t7 5v2m0-13q5 1 2 5m0 3q4 0 4 5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'
 };
 let undoStack=[];
 let session='',camera='regia',panel='',deadline=0,frame=0,paidMotion=null,receipt=null,spectator=null,seenSpectators=[],lastAnnounce='',counterFrame=0,lastFocus='',closing=false;
 let lastHostCue='',hostUtterance=null,spinStart=0,spinLength=0;
 const xr=()=>typeof Theatre!=='undefined'&&Theatre.xray();
 const value=n=>(n/100).toLocaleString('it-IT',{maximumFractionDigits:2});
 const chipText=n=>value(n)+(xr()?' · '+money(n):'');
 const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[k]+'</svg>';
 const disabled=flag=>flag?' disabled':'';
 const moving=()=>!!paidMotion||!!spectator||inMotion;
 function control(name,action,icon,off=false){return '<button type="button" class="pr-tool" data-act="'+action+'" aria-label="'+esc(name)+'" title="'+esc(name)+'"'+disabled(off)+'>'+svg(icon)+'<span>'+esc(name)+'</span></button>'}
 function pocket(n,extra=''){return '<b class="pr-pocket '+Physics.color(n)+' '+extra+'">'+n+'</b>'}
 const compact=n=>(n/100).toLocaleString('it-IT',{notation:n>=100000?'compact':'standard',maximumFractionDigits:2});
 function buttonChip(n){
  return n?'<i class="pr-betchip" aria-label="'+esc(value(n)+' fiche')+'"><b>'+compact(n)+'</b></i>':'';
 }
 function cell(code,label,tone,attrs,stacks){
  const spec=Tables.simple(String(code)),entry=stacks.get(spec.parts[0][0].join('-'));
  const bulb=paidMotion?.lightning?.find(b=>b.n===code)||spectator?.lightning?.find(b=>b.n===code);
  return '<button type="button" class="pr-cell '+tone+(entry?' pr-occupied':'')+(bulb?' pr-struck':'')+'" data-act="tile:'+code+'" aria-label="'+esc(spec.name)+(entry?', '+value(entry.amount)+' fiche':'')+'" '+attrs+disabled(moving())+'>'+label+buttonChip(entry?.amount)+(bulb?'<small class="pr-number-bolt">'+(bulb.extra+30)+'×</small>':'')+'</button>';
 }
 function board(expanded=false){
  const groups=circuitStacks(ticket),lookup=new Map(groups.map(t=>[t.numbers.join('-'),t]));
  const cells=Array.from({length:36},(_,i)=>i+1).map(n=>cell(n,String(n),Physics.color(n),'style="--column:'+(2+Math.floor((n-1)/3))+';--row:'+(3-(n-1)%3)+'"',lookup)).join('');
  const markers=groups.filter(g=>g.numbers.length>1&&g.numbers.length<=6).map(g=>{
   const ns=g.numbers,nonzero=ns.filter(Boolean),col=n=>1.5+Math.floor((n-1)/3),row=n=>2.5-(n-1)%3;
   const columns=nonzero.map(col),rows=nonzero.map(row);
   const x=ns.includes(0)?1:(Math.max(...columns)+Math.min(...columns))/2;
   const y=ns.length===3&&new Set(columns).size===1||ns.length===6?2.9:(Math.max(...rows)+Math.min(...rows))/2;
   return '<span class="pr-seamchip" style="left:'+(100*x/14)+'%;top:'+(100*y/3)+'%" title="'+esc(ns.join('/')+' · '+value(g.amount))+'">'+buttonChip(g.amount)+'</span>';
  }).join('');
  return '<div class="pr-felt'+(expanded?' pr-large-felt':'')+'"><div class="pr-numbers">'+cell(0,'0','green pr-zero','',lookup)+cells+
   [3,2,1].map((col,i)=>cell('col'+col,'2:1','pr-column','style="--row:'+(i+1)+'"',lookup)).join('')+markers+'</div><div class="pr-dozens">'+['1–12','13–24','25–36'].map((v,i)=>cell('d'+(i+1),v,'','',lookup)).join('')+'</div><div class="pr-chances">'+
   [['low','1–18'],['even','Pari'],['red','<i class="pr-diamond red"></i><span class="pr-a11y">Rosso</span>'],['black','<i class="pr-diamond black"></i><span class="pr-a11y">Nero</span>'],['odd','Dispari'],['high','19–36']].map(([c,v])=>cell(c,v,'','',lookup)).join('')+'</div></div>';
 }
 function chips(){
  const n=Tables.parseMoney(amountText.roulette??String(stakes.roulette/100));
  return '<div class="pr-tray" role="group" aria-label="Valore delle fiche">'+[1,2,5,10,25].map((x,i)=>'<button data-act="denom:'+x+'" class="pr-chip pr-ink-'+i+'" type="button" aria-pressed="'+(n===x*100)+'" aria-label="Fiche da '+x+'"'+disabled(moving())+'><b>'+x+'</b></button>').join('')+'<button type="button" data-act="pr-panel:chips" class="pr-chip pr-custom" aria-label="Puntata libera">'+(n&&![100,200,500,1000,2500].includes(n)?compact(n):'⋯')+'</button></div>';
 }
 function stream(row){
  const peers=LiveLab.crowd(row),visible=xr()?peers:peers.filter(p=>p.net>0);
  return {peers,visible,won:peers.filter(p=>p.net>0)};
 }
 function chat(row){
  const {peers,visible}=stream(row);
  return '<div class="pr-messages">'+(xr()&&peers.length?'<p class="pr-chat-count">'+esc(LiveLab.breakdown(peers))+'</p>':'')+
   (visible.length?visible.map(p=>'<article><i>'+p.name[0]+'</i><span><b>'+p.name+'</b><small>'+esc(p.bet)+'</small></span><strong class="'+(p.net<0?'pr-down':'')+'">'+(xr()?signed(p.net):(p.returned?'+'+value(p.returned):'0'))+'</strong></article>').join(''):'<p>'+ (row?'Nessuna vincita in questo giro.':'Ada è al tavolo. Il giro sta per iniziare.')+'</p>')+'</div>';
 }
 function historyRows(l){
  // Spectator spins are actual draws for this studio, kept separate from the player's ledger.
  const paid=l.rows.filter(r=>r.game==='roulette'&&r.id!==paidMotion?.id);
  return paid.concat(seenSpectators).sort((a,b)=>a.time-b.time);
 }
 function currentResult(l){return historyRows(l).at(-1)}
 function hotCold(rows){
  const freq=Array(37).fill(0);for(const r of rows)freq[r.outcome]++;
  const ranking=Physics.order.slice().sort((a,b)=>freq[b]-freq[a]);
  return '<div class="pr-temp">'+[['Caldi',ranking.slice(0,3)],['Freddi',ranking.slice(-3).reverse()]].map(([t,ns])=>'<div><b>'+t+'</b>'+ns.map(n=>pocket(n)+'<small>'+freq[n]+'×</small>').join('')+'</div>').join('')+'</div>';
 }
 function combination(){
  return '<div class="pr-combo"><label>Puntata combinata<select id="group-type">'+[['split','Cavallo'],['street','Terzina'],['corner','Carré'],['six','Sestina']].map(([v,n])=>'<option value="'+v+'" '+(groupType===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Numeri<select id="group-nums">'+Tables.groups(groupType).map(ns=>'<option value="'+ns.join('-')+'">'+ns.join(' / ')+'</option>').join('')+'</select></label>'+btn('Aggiungi','addgroup','pr-apply')+'</div>';
 }
 function drawer(l){
  if(!panel)return '';
  const latest=currentResult(l),rows=historyRows(l);
  let inner='';
  if(panel==='track')inner=racetrack().replace(/€/g,xr()?'€':'fiche').replace(/<div class="chip-legend"[\s\S]*?<\/div>/,'')+combination();
  if(panel==='bets')inner= ticket.length?basket().replace(/\s*€/g,xr()?' €':' fiche'):'<p>Il tappeto è libero.</p>';
  if(panel==='stats')inner=(rows.length?hotCold(rows):'')+rouletteStats(rows);
  if(panel==='chat')inner=chat(latest);
  if(panel==='audio')inner=RoomSound.controls()+btn(s.liveVoice?'Voce del croupier attiva':'Attiva voce del croupier','pr-voice','pr-apply');
  if(panel==='board')inner=board(true)+combination();
  if(panel==='chips')inner='<label class="pr-free">Valore della fiche<input id="pr-free" type="text" inputmode="decimal" maxlength="14" value="'+esc(amountText.roulette??String(stakes.roulette/100))+'" autocomplete="off"></label>'+btn('Usa questa fiche','pr-free','pr-apply');
  return '<div class="pr-sheet-back" data-act="pr-close" aria-hidden="true"></div><section role="dialog" aria-modal="false" aria-label="'+panels[panel]+'" class="pr-sheet pr-sheet-'+panel+'"><header><h2>'+panels[panel]+'</h2>'+control('Chiudi','pr-close','close')+'</header><div class="pr-sheet-body">'+inner+'</div></section>';
 }
 function ticker(row){
  const {won}=stream(row);
  return won.length?won.map(p=>p.name+' +'+value(p.returned)).join('　 ·　 '):row?'Giro concluso':'La sala è aperta';
 }
 function showReceipt(r){
  if(!r)return '';
  const net=r.returned-r.stake,ratio=r.stake?r.returned/r.stake:0;
  const label=r.spectator?'Numero uscito':r.returned>0?ratio>=40?'Vincita enorme':ratio>=10?'Grande vincita':'Vincita':'Numero uscito';
  const actual=xr()&&!r.spectator?'<small class="'+(net<0?'pr-down':'')+'">Netto '+signed(net)+'</small>':'';
  return '<div class="pr-result '+(ratio>=40?'pr-huge':ratio>=10?'pr-big':'')+' '+(r.returned?'pr-paid':'')+'" role="status">'+pocket(r.outcome)+'<div><small>'+label+'</small><strong>'+(r.returned>0?'<span data-pr-counter>'+value(r.returned)+'</span> <i>fiche</i>':esc(wheelColor(r.outcome)))+'</strong>'+actual+'</div></div>';
 }
 function bars(row){
  if(!row?.lightning)return '';
  return '<div class="pr-bolts" aria-label="Moltiplicatori del giro">'+row.lightning.map(({n,extra})=>'<span>'+svg('switch')+'<b>'+n+'</b><small>'+(30+extra)+'×</small></span>').join('')+'</div>';
 }
 function angle(){
  if(autoMode()){const sp=paidMotion||spectator;return sp&&(Date.now()-spinStart)/spinLength>=.55?'ball':'top'}
  if(camera!=='regia')return camera;
  const spin=paidMotion||spectator;if(!spin)return 'total';
  const p=(Date.now()-spinStart)/spinLength;
  return p<.3?'total':p<.62?'top':'ball';
 }
 // The camera, presenter and wheel share the timestamp of the actual spin.
 function dealerCue(now=Date.now()){
  const spin=paidMotion||spectator;
  if(spin){
   const p=(now-spinStart)/spinLength;
   return {key:'close:'+spin.id,age:now-spinStart,pose:p<.23?'launch':'watch',text:'Niente più puntate.'};
  }
  if(receipt&&now<receipt.until){
   const row=receipt.r;
   const name=row.outcome===0?'È uscito lo zero.':'È uscito il numero '+row.outcome+', '+wheelColor(row.outcome)+'.';
   return {key:'result:'+row.id,age:now-(receipt.until-(row.spectator?2500:3600)),pose:'result',text:name};
  }
  return {key:'open:'+deadline,pose:'idle',text:'Fate il vostro gioco.'};
 }
 function dealerSet(){
  // All four photographic plates use the same coordinates as the studio master.
  // Register the breathing to a continuous clock so placing a chip does not reset the movement.
  const offset=-(Date.now()%6800);
  return '<div class="pr-set" aria-hidden="true"><div class="pr-plate-frame"><div class="pr-performer" style="--pr-breath-offset:'+offset+'ms"><div class="pr-pose pr-idle"></div><div class="pr-pose pr-launch"></div><div class="pr-pose pr-watch"></div><div class="pr-pose pr-salute"></div></div></div></div>';
 }
 function stopHostVoice(){
  if(hostUtterance&&typeof window!=='undefined'&&window.speechSynthesis)window.speechSynthesis.cancel();
  hostUtterance=null;
 }
 function directDealer(root,cue){
  if(root.dataset.dealerPose!==cue.pose)root.dataset.dealerPose=cue.pose;
  const subtitle=root.querySelector('[data-pr-caption]');
  if(subtitle&&subtitle.textContent!==cue.text)subtitle.textContent=cue.text;
  if(lastHostCue===cue.key||document.hidden||document.querySelector('#dialog')?.open)return;
  lastHostCue=cue.key;
  if(!s.liveVoice||!RoomSound.enabled()||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return;
  const synth=window.speechSynthesis;
  // Leave the educational commentary time to finish when the next window opens in X-ray.
  if(xr()&&cue.pose==='idle'&&synth.speaking)return;
  stopHostVoice();
  const line=new SpeechSynthesisUtterance(cue.text);
  line.lang='it-IT';line.rate=1.02;line.volume=RoomSound.effectLevel();
  const voice=synth.getVoices?.().find(v=>v.lang.toLowerCase().startsWith('it'));
  if(voice)line.voice=voice;
  line.onend=line.onerror=()=>{if(hostUtterance===line)hostUtterance=null};
  hostUtterance=line;synth.speak(line);
 }
 function render(l){
  const rows=historyRows(l),r=currentResult(l),total=Tables.price(ticket);
  const settling=paidMotion&&l.rows.some(entry=>entry.id===paidMotion.id);
  const pendingCredit=settling?(l.credits||[]).filter(c=>c.row===paidMotion.id).reduce((sum,c)=>sum+c.amount,0):0;
  const free=balance(l)-(settling?paidMotion.returned+pendingCredit:0);
  const drawRow=paidMotion||spectator||r;
  const shot=angle(),last=lastRouletteSlip(),open=!moving(),win=receipt&&Date.now()<receipt.until?receipt.r:null;
  const cue=dealerCue(),spin=paidMotion||spectator;
  const bolts=spin?.lightning||(win?.lightning)||null;
  const peers=r?stream(r):null;
  const feed=peers?.won?.length?peers.won.slice(0,3).map(p=>'<p><b>'+esc(p.name)+'</b> '+esc(p.bet)+' <strong>+'+value(p.returned)+'</strong></p>').join(''):'<p><b>Lia</b> buonasera a tutti 🍀</p><p><b>Marco_88</b> dai che stasera gira</p>';
  return '<section class="pr-room playpanel ev '+(autoMode()?'pr-auto ':'')+(lightningEnabled()?'pr-electric ':'')+(xr()?'pr-blueprint':'')+'" data-pr-room data-camera="'+shot+'" data-phase="'+(open?'open':'closed')+'" data-dealer-pose="'+cue.pose+'" aria-label="Roulette Privé">'+
   '<div class="ev-slot" data-ev-slot></div><div class="ev-shade" aria-hidden="true"></div>'+
   '<div class="pr-lens ev-lens">'+RouletteRender.markup(drawRow,shot)+'</div>'+
   '<div class="ev-head"><div class="ev-title"><span class="ev-live"><i></i>'+(autoMode()?'AUTO':'LIVE')+'</span><h2>OUTPLAY <em>Roulette'+(autoMode()?' Auto':lightningEnabled()?' Fulmini':'')+'</em></h2><small>'+(autoMode()?'Senza croupier · un giro ogni 30 secondi · 24 ore su 24':'Puntate 0,10 – 500 · Tavolo 07')+'</small></div>'+
    '<div class="ev-headtools">'+(autoMode()?'':'<button class="pr-variant ev-pill" data-act="rvariant:'+(lightningEnabled()?'classic':'light')+'" aria-pressed="'+lightningEnabled()+'"'+disabled(!open||ticket.length)+'>'+svg('switch')+(lightningEnabled()?'Fulmini attivi':'Fulmini')+'</button>')+'<span class="ev-pill">'+svg('users')+' '+(180+((rows.length*7)%40))+'</span>'+(autoMode()?'':'<button class="ev-pill" data-act="pr-camera" aria-label="Cambia inquadratura">'+svg('camera')+'</button>')+'</div></div>'+
   '<button type="button" class="ev-chat" data-act="pr-panel:chat" aria-label="Apri la chat del tavolo">'+feed+'</button>'+
   '<div class="pr-subtitle ev-caption" role="status" aria-live="polite" aria-atomic="true"><span data-pr-caption>'+esc(cue.text)+'</span></div>'+
   bars(spin)+showReceipt(win)+
   '<div class="ev-closed-banner" aria-hidden="true">NIENTE PIÙ PUNTATE</div>'+
   EvoRoulette.track(open)+EvoRoulette.stats(rows)+
   '<div class="ev-tablewrap">'+EvoRoulette.timer(open)+'<div class="ev-persp">'+EvoRoulette.board({open,win:win?win.outcome:null,bolts})+'</div></div>'+
   '<div class="ev-dock"><div class="ev-wallet"><span>Saldo<b>'+chipText(free)+'</b></span><button type="button" data-act="pr-panel:bets">Puntata totale<b>'+chipText(total)+'</b></button></div>'+
    '<div class="ev-tray">'+control('Annulla','pr-undo','undo',!open||(!ticket.length&&!undoStack.length))+chips()+'<button type="button" class="pr-tool" data-act="double-slip" aria-label="Raddoppia"'+disabled(!open||(!ticket.length&&!last.length))+'><b>×2</b><span>Raddoppia</span></button>'+control('Ripeti','repeat','repeat',!open||!!ticket.length||!last.length)+AutoPlay.button('roulette',!open||(!ticket.length&&!last.length))+'</div>'+
    '<nav class="ev-mobile-tools" aria-label="Pannelli del tavolo">'+control('Circuito','pr-panel:track','track')+control('Statistiche','pr-panel:stats','stats')+'</nav></div>'+
   EvoRoulette.history(rows)+drawer(l)+'</section>';
 }
 function openWindow(){
  deadline=Date.now()+(autoMode()?WINDOW_AUTO:WINDOW_LIVE);
  LiveLab.openWindow(deadline);
 }
 function remember(){if(page==='roulette'){undoStack.push({slip:ticket.slice(),phase:ticketPhase});if(undoStack.length>100)undoStack.shift()}}
 function begin(row,prior,ms){
  if(page!=='roulette')return;
  AutoPlay.spent('roulette');closing=false;undoStack=[];deadline=0;paidMotion=row;receipt=null;spinStart=Date.now();spinLength=ms;
  if(typeof RouletteRender!=='undefined')RouletteRender.start(row,prior);
 }
 function finish(row){
  if(!paidMotion||paidMotion.id!==row.id)return;
  paidMotion=null;closing=false;
  if(page!=='roulette'||s.labSession?.id!==row.session)return;
  receipt={r:row,until:Date.now()+3600};openWindow();
 }
 function resultSound(row){
  if(lastAnnounce===row.id||document.hidden||document.querySelector('#dialog')?.open)return;
  lastAnnounce=row.id;
  if(row.returned&&RoomSound.enabled()){RoomSound.payout();if(row.returned>=row.stake*10)RoomSound.applause()}

 }
 function paintClock(root){
  const cueNow=dealerCue();directDealer(root,cueNow);EvoRoulette.cue(cueNow.pose);
  const shot=angle();
  if(root.dataset.camera!==shot){root.dataset.camera=shot;RouletteRender.attach(paidMotion||spectator||currentResult(ledger()),!!(paidMotion||spectator),shot)}
  const clock=root.querySelector('.pr-timing'),left=moving()?0:Math.max(0,deadline-Date.now());
  const phase=moving()?'closed':left<=3000?'last':'open';
  if(root.dataset.phase!==phase)root.dataset.phase=phase;
  if(clock.dataset.state!==phase){
   clock.dataset.state=phase;clock.querySelector('strong').textContent=phase==='closed'?'NIENTE PIÙ PUNTATE':phase==='last'?'ULTIME PUNTATE':'FATE IL VOSTRO GIOCO';
  }
  clock.querySelector('[data-pr-seconds]').textContent=phase==='closed'?'':String(Math.ceil(left/1000));
  clock.style.setProperty('--pr-time',String(left/(autoMode()?WINDOW_AUTO:WINDOW_LIVE)));
 }
 function closeWindow(root){
  if(closing||moving())return;
  if(ticket.length){
   closing=true;
   void transact('new').finally(()=>{if(closing&&!paidMotion){closing=false;if(page==='roulette')openWindow()}});
   return;
  }
  LiveLab.endWindow();deadline=0;
  const previous=currentResult(ledger());
  spectator={id:crypto.randomUUID(),time:Date.now(),game:'roulette',phase:typeof Theatre!=='undefined'?Theatre.phase():'sala',outcome:Physics.random(37),crowdSeed:Physics.random(0x1000000),spectator:true,stake:0,returned:0};
  if(lightningEnabled())spectator.lightning=Tables.lightning.draw();
  spinStart=spectator.time;spinLength=TableRoom.spinDuration('roulette');
  RouletteRender.start(spectator,previous);RoomSound.round('roulette',spinLength);draw();
 }
 function recordSpectator(row){
  const sessionId=s.labSession?.id;if(!sessionId||row.phase!=='sala')return;
  void withLedger(()=>{
   const l=ledger();
   if(l.liveObservations?.some(o=>o.session===sessionId&&o.spectator))return;
   const peers=LiveLab.crowd(row);
   RevealBook.observe(l,sessionId,'timer','Il conto alla rovescia si è chiuso mentre osservavi il tavolo.','In quel giro non hai messo fiche.', 'roulette',row.time);
   const entry=l.liveObservations.at(-1);entry.spectator=true;entry.phase=row.phase;
   RevealBook.add(entry,'feed','Il ticker ha mostrato soltanto le vincite. Nel giro osservato: '+LiveLab.breakdown(peers),'Eri al tavolo senza una puntata personale.');
   persist(l);
  }).catch(()=>{});
 }
 function pulse(){
  frame=0;const root=document.querySelector('[data-pr-room]');if(!root||page!=='roulette')return;
  if(document.hidden||document.querySelector('#dialog')?.open){
   deadline=0;LiveLab.endWindow();return;
  }
  if(!moving()&&!deadline)openWindow();
  if(spectator&&Date.now()-spinStart>=spinLength){
   recordSpectator(spectator);seenSpectators.push(spectator);if(seenSpectators.length>120)seenSpectators.shift();
   receipt={r:spectator,until:Date.now()+2500};spectator=null;openWindow();draw();return;
  }
  if(AutoPlay.on('roulette')&&!moving()&&deadline&&!closing){
   if(!ticket.length){scaleRoulette(false);if(!ticket.length){AutoPlay.stop();draw();return}}
   if(deadline-Date.now()>2500){deadline=Date.now()+2500;LiveLab.openWindow(deadline)}
  }
  if(deadline&&Date.now()>=deadline&&!moving()){closeWindow(root);return}
  if(receipt&&Date.now()>receipt.until){receipt=null;root.querySelector('.pr-result')?.remove()}
  paintClock(root);frame=setTimeout(pulse,100);
 }
 function countUp(root,row){
  const out=root.querySelector('[data-pr-counter]');if(!out||!row||!receipt)return;
  const origin=receipt.until-3600;
  const update=()=>{if(!out.isConnected)return;const p=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(Date.now()-origin)/900);out.textContent=value(Math.round((1-(1-p)**3)*row.returned));if(p<1)counterFrame=requestAnimationFrame(update)};
  update();
 }
 function attach(){
  const root=document.querySelector('[data-pr-room]');if(!root)return;
  if(session!==s.labSession?.id){session=s.labSession?.id;deadline=0;seenSpectators=[];receipt=null;spectator=null;panel='';}
  if(!deadline&&!moving())openWindow();
  EvoRoulette.mount();
  const l=ledger(),r=paidMotion||spectator||currentResult(l);
  RouletteRender.attach(r,!!(paidMotion||spectator),angle());
  if(receipt&&Date.now()<receipt.until){resultSound(receipt.r);cancelAnimationFrame(counterFrame);countUp(root,receipt.r)}
  paintClock(root);clearTimeout(frame);frame=setTimeout(pulse,100);
 }
 function action(a,v){
  if(page!=='roulette'||!document.querySelector('[data-pr-room]'))return false;
  const changes=['tile','addgroup','neighbour','unbet','denom','double-slip','repeat','wager','rvariant','pr-undo','pr-free'];
  if(changes.includes(a)&&(moving()||closing))return true;
  if(changes.includes(a)&&deadline&&Date.now()>=deadline){closeWindow(document.querySelector('[data-pr-room]'));return true}
  if(a==='pr-panel'&&Object.hasOwn(panels,v)){
   lastFocus='[data-act="pr-panel:'+v+'"]';panel=panel===v?'':v;draw();
   document.querySelector('.pr-sheet header button')?.focus({preventScroll:true});
   return true;
  }
  if(a==='pr-close'){panel='';draw();if(lastFocus)document.querySelector(lastFocus)?.focus({preventScroll:true});return true}
  if(a==='pr-camera'){const all=Object.keys(cameras);camera=all[(all.indexOf(camera)+1)%all.length];draw();return true}
  if(a==='pr-voice'){s.liveVoice=!s.liveVoice;if(s.liveVoice&&!RoomSound.enabled())RoomSound.toggle();if(!s.liveVoice)stopHostVoice();else lastHostCue='';save();draw();return true}
  if(a==='pr-undo'){
   const previous=undoStack.pop();if(previous){const total=Tables.price(ticket);ticket=previous.slip;changedTicket(total);ticketPhase=previous.phase;selectedStack='';draw()}
   else if(ticket.length){const total=Tables.price(ticket);ticket.pop();changedTicket(total);draw()}
   return true;
  }
  if(a==='pr-free'){const raw=document.querySelector('#pr-free')?.value,unit=Tables.parseMoney(raw||'');if(!unit){notify('Inserisci una fiche positiva con al massimo due decimali.');return true}stakes.roulette=unit;amountText.roulette=value(unit).replaceAll('.','');panel='';draw();return true}
  if(a==='ev-radius'){radius=Math.max(1,Math.min(9,radius+Number(v)));draw();return true}
  if(a==='ev-radius'){radius=Math.max(1,Math.min(9,radius+Number(v)));draw();return true}if(a==='lc-timer')return true;
  return false;
 }
 function leave(){EvoRoulette.unmount();lastHostCue='';stopHostVoice();clearTimeout(frame);cancelAnimationFrame(counterFrame);session='';undoStack=[];deadline=0;spectator=null;paidMotion=null;receipt=null;panel='';closing=false;seenSpectators=[];LiveLab.endWindow();if(typeof RouletteRender!=='undefined')RouletteRender.leave?.();if(typeof window!=='undefined'&&window.speechSynthesis)window.speechSynthesis.cancel()}
 document.addEventListener('visibilitychange',()=>{if(page==='roulette'){if(document.hidden){stopHostVoice();deadline=0;clearTimeout(frame);LiveLab.endWindow()}else attach()}});
 document.addEventListener('toggle',e=>{if(e.target?.id==='dialog'&&e.target.open)stopHostVoice()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&page==='roulette'&&panel&&!document.querySelector('#dialog')?.open){e.preventDefault();action('pr-close')}});
 document.addEventListener('close',()=>{if(page==='roulette'&&!document.hidden)attach()},true);
 return {render,attach,action,remember,begin,finish,leave};
})();

