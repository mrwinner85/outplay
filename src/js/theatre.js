'use strict';
// The phase belongs to the table session. Older sessions open on the floor.
const Theatre=(()=>{
 let expanded=false, activeId='', lastGame='';
 const phase=()=>s.labSession?.studioPhase==='xray'?'xray':'sala';
 const xray=()=>phase()==='xray';
 const active=()=>s.adult&&isGame(page)&&!!s.labSession&&!lockRequired(page);
 const chips=n=>Number(n/100).toLocaleString('it-IT',{maximumFractionDigits:2});
 const latest=(l,id)=>l.rows.filter(r=>r.session===id).at(-1);
 const glyph={exit:'<path d="m13 6-6 6 6 6"/>',scan:'<path d="M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4M2 12h5l2-4 4 8 2-4h7"/>',settings:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>'};
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyph[k]+'</svg>';
 function head(){
  return '<header class="th-head"><button type="button" class="th-icon" data-act="exitgame" title="Esci dal tavolo" aria-label="Esci dal tavolo">'+icon('exit')+'</button><div class="th-brand"><img src="icon.svg" alt=""><span>OUTPLAY</span></div><span class="th-virtual">fiche virtuali</span><div class="th-controls"><button type="button" id="lc-xray" data-act="lc-xray" role="switch" aria-checked="'+xray()+'" title="Raggi X">'+icon('scan')+'<span>Raggi X</span></button><button type="button" class="th-icon th-sound'+(RoomSound.enabled()?'':' is-off')+'" data-act="roomsound" aria-pressed="'+RoomSound.enabled()+'" aria-label="Audio" title="'+(RoomSound.enabled()?'Audio acceso: tocca per spegnere':'Audio spento: tocca per accendere')+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path class="th-wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="th-mute" d="m15.5 9.5 5 5m0-5-5 5"/></svg></button><button type="button" class="th-help" data-act="impulse"><span>Ho voglia di giocare</span></button><button type="button" class="th-icon" data-act="th-menu" aria-label="Opzioni del tavolo">'+icon('settings')+'</button></div></header>';
 }
 function explanation(k,l,stats){
  const last=latest(l,s.labSession.id);
  const loss=last&&last.returned>0&&last.returned<last.stake;
  const ref={...last,game:k,unit:(['baccarat','slot','blackjack'].includes(k)?Tables.parseMoney(amountText[k])||stakes[k]:last?.unit)||100,bet:k==='baccarat'?side:last?.bet};
  const observed=last?LiveLab.note(last):'Ora vedi quanto vale una fiche, il tempo trascorso e il costo delle tue scelte.';
  const fringe=k==='video'&&last?.fringe?'<p class="th-evidence">'+esc(AuroraRoom.fringeNote(last))+'</p>':'';
  const actual=last?'<div class="th-last '+(loss?'th-loss':'')+'"><small>'+ (loss?'Perdita travestita da vincita':'Ultima giocata')+'</small><strong>'+signed(last.returned-last.stake)+'</strong><span>Posta '+money(last.stake)+' · Accredito '+money(last.returned)+'</span></div>':'';
  return '<div role="complementary" aria-label="Smontaggio" id="smontaggio" tabindex="-1" class="th-analysis '+(expanded?'th-open':'')+'"><button type="button" data-act="th-panel" class="th-panelhandle" aria-expanded="'+expanded+'"><span>'+icon('scan')+' Dove porta questo tavolo</span><span class="th-quickcontext"><time id="th-compact-clock">'+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+'</time> · 1 fiche = 1 €</span><small>'+ (expanded?'Riduci':'Dettagli')+ '</small></button><div class="th-sheet">'+XLens.future(k,l.rows.filter(r=>r.session===s.labSession.id),stats,optimalRate(ref))+'<div class="th-sectionhead"><small>Raggi X</small><h2>Ultima giocata</h2></div><p id="observation">'+esc(observed)+'</p>'+actual+fringe+'<details class="dk-numbers"><summary>Tutti i numeri della sessione</summary>'+
   '<div class="th-readouts">'+line('Una fiche','1,00 €')+line('Ora reale','<time id="lc-clock">'+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+'</time>')+line('Tempo al tavolo','<span id="th-elapsed">'+stats.minutes+' min</span>')+line('Puntato',money(stats.stake))+line('Perdita attesa nella sessione',stats.expected)+line('Margine con strategia ottimale','<span class="current-edge">'+pct(optimalRate(ref))+'</span>')+line('Costo delle tue scelte',stats.choiceCost)+'</div><p class="th-basis">'+rateBasis(k)+'</p></details>'+
   (k==='roulette'?'<details class="th-detail"><summary>Timer e feed completo</summary><p>Il conto alla rovescia accorcia il tempo per decidere. '+esc(last?.signals?.find(x=>x.id==='timer')?.text||'Gli aumenti negli ultimi tre secondi si contano sui tuoi giri a tempo.')+'</p>'+LiveLab.feed(last)+'</details>'+RevealBook.comparison(l,s.labSession.id):'')+
   RevealBook.panel(l,s.labSession.id)+'<div class="th-links">'+(last?btn('Dettaglio della giocata','report:'+last.id,'ghost'):'')+btn('Accelera il tempo','accelerate','ghost')+btn('Rivedi la sessione','lc-replay','ghost')+btn('Trucchi scoperti','lc-collection','ghost')+btn('Concludi la sessione','exitgame','ghost')+'</div>'+(s.chapter?'<details><summary>Le tue tappe</summary>'+chapters.slice(0,s.chapter).map(c=>'<p>'+esc(c[3])+'</p>').join('')+'</details>':'')+'</div></div>';
 }
 function render(k){
  const session=s.labSession;
  if(activeId!==session.id){activeId=session.id;expanded=false}
  const l=ledger(),visible=LiveLab.visibleLedger(l);
  const table=k==='roulette'?ProRoulette.render(l):k==='video'?AuroraRoom.render(l):k==='blackjack'&&typeof BjLive!=='undefined'?BjLive.render(l):k==='slot'&&typeof SlotLive!=='undefined'?SlotLive.render(l):k==='pioggia'?PioggiaRoom.render(l):LoungeGames.render(k,l);
  const poor=typeof lowCredit==='function'?lowCredit(l):balance(l)<=0;
  const credit=poor?'<div class="th-credit"><b>'+ (balance(l)>0?'Saldo quasi finito':reservedStakes(l)?'Credito impegnato':'Saldo esaurito')+'</b>'+btn('Ricarica fiche','refill','ghost')+'</div>':'';
  const guide=xray()&&s.liveTour?.session===session.id&&s.liveTour.step&&!s.liveTour.done&&!s.liveTour.skip?LiveLab.tourCard():'';
  return '<section class="theatre th-'+k+(xray()?' th-xray':' th-sala')+'" aria-label="'+esc(gameNames[k])+'">'+head()+'<div class="th-body"><div class="th-play">'+credit+table+(xray()?XLens.stage(k,visible):'')+'</div>'+(xray()?explanation(k,visible,sessionStats(visible)):'')+'</div>'+(guide?'<div class="th-tour">'+guide+'</div>':'')+'</section>';
 }
 function stopAuto(){if(typeof PioggiaRoom!=='undefined')PioggiaRoom.stop();if(typeof AuroraRoom!=='undefined')AuroraRoom.stop();if(typeof AutoPlay!=='undefined')AutoPlay.stop()}
 function enterPhase(to){
  if(!active()||!s.labSession||to===phase())return;
  stopAuto();clearRoundNotice();LiveStage.stopSpeech();
  s.labSession.studioPhase=to;expanded=false;save();if(typeof Darkside!=='undefined')Darkside.transition(to);draw();
  if(to==='xray'){
   const session=s.labSession;
   const row=latest(LiveLab.visibleLedger(ledger()),session.id);
   LiveStage.speak('Raggi X. '+(row?LiveLab.note(row):'Una fiche vale un euro virtuale. Ora puoi seguire il tempo e leggere il saldo dietro ogni accredito.'));
   void withLedger(()=>{const l=ledger();RevealBook.observe(l,session.id,'chips','Hai reso visibile il cambio di una fiche in 1 € virtuale.','Hai aperto i Raggi X.',session.game);RevealBook.observe(l,session.id,'clock','Hai guardato l’orologio dopo '+sessionStats(l).minutes+' minuti.','Hai confrontato tempo e posta.',session.game);persist(l)}).catch(()=>notify('Il dispositivo non ha salvato questa osservazione.'));
  }
 }
 function attach(){
  if(typeof Darkside!=='undefined')Darkside.sync();
  if(!active()){
   if(lastGame==='video')AuroraRoom.leave();if(lastGame==='roulette')ProRoulette.leave();
   lastGame='';activeId='';XLens.attach();return;
  }
  if(lastGame==='video'&&page!=='video')AuroraRoom.leave();
  if(lastGame==='roulette'&&page!=='roulette')ProRoulette.leave();
  lastGame=page;
  if(page==='roulette')ProRoulette.attach();
  if(page==='video')AuroraRoom.attach();
  if(page==='blackjack'&&typeof BjLive!=='undefined')BjLive.attach();
  if(page==='slot'&&typeof SlotLive!=='undefined')SlotLive.attach();
  if(page==='pioggia')PioggiaRoom.attach();
  if(s.liveTour?.session===s.labSession.id)LiveLab.afterDraw();
  if(typeof Checkin!=='undefined'&&Checkin.needsEntry()&&!document.getElementById('dialog').open)setTimeout(()=>{if(Checkin.needsEntry()&&!document.getElementById('dialog').open)Checkin.entry()},350);
  else if(typeof Guide!=='undefined')Guide.attach(page);
  if(typeof AutoPlay!=='undefined')AutoPlay.tick(page);
  XLens.attach();
 }
 function menu(){
  const screen=!!document.fullscreenEnabled||!!document.documentElement?.webkitRequestFullscreen;
  openModal('Opzioni del tavolo',gameNames[page],'<div class="th-menu">'+RoomSound.controls()+btn('Voce al tavolo · '+(s.liveVoice?'attiva':'spenta'),'th-voice','ghost')+btn('Vibrazione · '+(s.liveHaptics?'attiva':'spenta'),'th-haptic','ghost')+btn('Regole e pagamenti','rules:'+page,'ghost')+btn('Guida rapida del tavolo','gg-start','ghost')+btn('Trucchi scoperti','gg-list','ghost')+(screen?btn('Schermo intero','th-full','ghost'):'')+(page==='roulette'?btn('Bonus di benvenuto','th-bonus','ghost'):'')+btn('Emozione iniziale','th-emotion','ghost')+btn('Sospendi e cambia tavolo','nav:laboratorio','ghost')+btn('Concludi e apri il replay','exitgame','ghost')+'</div>');
 }
 function bonusOffer(){
  const l=ledger(),b=l.welcomeBonus,amount=Math.min(10000,Math.max(0,balance(l)));
  if(b){openModal('Bonus di benvenuto',b.unlocked?'Bonus accreditato':'Bonus in corso',line('Credito',chips(b.amount)+' fiche')+line('Puntate valide',chips(Math.min(b.progress,b.target))+' / '+chips(b.target)+' fiche'));return}
  if(xray()){LiveLab.action('lc-bonus');return}
  openModal('Roulette','Bonus di benvenuto',line('Bonus disponibile',chips(amount)+' fiche')+line('Requisito di gioco','35 × il bonus')+line('Volume richiesto',chips(amount*35)+' fiche')+'<p>Il credito entra nel saldo dopo aver raggiunto il requisito alla roulette.</p>'+(amount?btn('Attiva il bonus','lc-accept:'+amount):'')+' '+btn('Chiudi','close','ghost'));
 }
 function beforeExit(){
  if(!active()||!s.labSession)return;
  if(typeof Guide!=='undefined')Guide.hide();
  stopAuto();if(inMotion)return;
  // Closing a targeted session opens the second phase, even if the switch remained off.
  if(!xray()){s.labSession.studioPhase='xray';save();draw()}
 }
 function leave(k){
  if(k===page)return;
  if(page==='video'&&typeof AuroraRoom!=='undefined')AuroraRoom.leave();
  if(page==='roulette'&&typeof ProRoulette!=='undefined')ProRoulette.leave();
  if(typeof SlotLive!=='undefined')SlotLive.leave();
  if(typeof PioggiaRoom!=='undefined')PioggiaRoom.leave();
  if(typeof Guide!=='undefined'){Guide.hide();Guide.end()}
  if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();
 }
 function action(a,v){
  if(!active())return false;
  if(a==='lc-xray'){XLens.reset();enterPhase(xray()?'sala':'xray');return true}
  if(XLens.action(a,v))return true;
  if(a==='th-panel'||a==='showstats'){expanded=!expanded;draw();return true}
  if(a==='th-menu'){menu();return true}
  if(a==='rules'&&v==='pioggia'){PioggiaRoom.rules();return true}
  if(page==='pioggia'&&PioggiaRoom.action(a,v))return true;
  if(a==='rules'&&!xray()&&v!=='video'&&v!=='roulette'&&LoungeGames.rules(v))return true;
  if(a==='th-bonus'){bonusOffer();return true}
  if(a==='th-haptic'||a==='th-voice'){
   const key=a==='th-haptic'?'liveHaptics':'liveVoice';s[key]=!s[key];
   if(a==='th-voice'){if(s.liveVoice&&!RoomSound.enabled())RoomSound.toggle();if(!s.liveVoice)LiveStage.stopSpeech()}
   save();menu();return true;
  }
  if(a==='th-full'){
   const html=document.documentElement;closeModal();
   if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{})}
   else if(html?.requestFullscreen)html.requestFullscreen().catch(()=>notify('Lo schermo intero non è disponibile in questa finestra.'));
   else html?.webkitRequestFullscreen?.();
   return true;
  }
  if(a==='th-emotion'){
   if(sessionRows().length){openModal('Al tavolo','Emozione iniziale','<p>'+esc(s.labSession.emotion)+'</p>');return true}
   openModal('Al tavolo','Come ti senti?',formBox('beforeemotion',choices('Emozione','emotion',['Preferisco non dirlo','Curiosità','Calma','Tensione','Noia','Voglia di recuperare'],s.labSession.emotion),'Salva'));return true;
  }
  if(page==='roulette'&&ProRoulette.action(a,v))return true;
  if(page==='video'&&AuroraRoom.action(a,v))return true;
  if(page==='slot'&&typeof SlotLive!=='undefined'&&SlotLive.action(a,v))return true;
  return false;
 }
 return {active,phase,xray,render,attach,leave,action,enterPhase,stopAuto,beforeExit};
})();

