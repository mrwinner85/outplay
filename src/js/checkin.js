'use strict';
// Checkin: how you arrive at the table and how you leave it. Quick choices to
// tap, an optional reflection to write, nothing required.
const Checkin=(()=>{
 const FEEL_IN=['Curiosità','Calma','Noia','Tensione','Euforia','Tristezza','Rabbia','Solitudine','Stanchezza','Voglia di recuperare'];
 const FEEL_OUT=['Sollievo','Calma','Delusione','Rabbia','Voglia di rifarmi','Euforia','Indifferenza','Più consapevole'];
 const URGE=['Nessuna','Poca','Media','Tanta','Fortissima'];
 const WHY=['Voglio capire come funziona','Ho voglia di giocare e preferisco farlo qui','Mi annoio','Ho perso soldi veri di recente','Voglio mettermi alla prova'];
 const NOTICED=['Ho rincorso le perdite','I “quasi” mi tenevano lì','Il tempo è volato','Certe vincite erano perdite','Il banco vince sempre','Niente di particolare'];
 const chips=(group,list,multi,sel=[])=>'<div class="ck-chips" data-group="'+group+'"'+(multi?' data-multi="1"':'')+'>'+list.map((t,i)=>'<button type="button" class="ck-chip" data-act="ck:'+group+'.'+i+'" aria-pressed="'+sel.includes(t)+'">'+esc(t)+'</button>').join('')+'</div>';
 const urge=(group,sel)=>'<div class="ck-scale" data-group="'+group+'">'+URGE.map((t,i)=>'<button type="button" class="ck-dot" data-act="ck:'+group+'.'+i+'" aria-pressed="'+(sel===t)+'"><i style="--n:'+i+'"></i><span>'+t+'</span></button>').join('')+'</div>';
 const lists={fin:FEEL_IN,fout:FEEL_OUT,uin:URGE,uout:URGE,why:WHY,noted:NOTICED};
 function picked(group){return [...document.querySelectorAll('#modal [data-group="'+group+'"] [aria-pressed=true]')].map(b=>b.textContent.trim())}
 function note(){return (document.getElementById('ck-note')?.value||'').trim().slice(0,500)}
 const reflection=ph=>'<details class="ck-more"><summary>Vuoi aggiungere una tua riflessione? <small>facoltativo</small></summary><textarea id="ck-note" maxlength="500" placeholder="'+ph+'"></textarea></details>';
 function needsEntry(){
  const ls=s.labSession;if(!ls||ls.checkin||ls.suspended)return false;
  if(sessionRows().length)return false;
  if(s.liveTour?.step&&!s.liveTour.done&&!s.liveTour.skip)return false;
  return true;
 }
 function entry(){
  const ls=s.labSession;if(!ls)return;ls.checkin='open';save();
  openModal('Prima di entrare','Come arrivi al tavolo?',
   '<p class="dialogtext">Lo ritrovi all’uscita, per vedere cosa è cambiato.</p>'+
   '<h3 class="ck-q">Cosa provi adesso? <small>anche più di una</small></h3>'+chips('fin',FEEL_IN,true)+
   '<h3 class="ck-q">Quanta voglia di giocare senti?</h3>'+urge('uin')+
   '<h3 class="ck-q">Cosa ti porta qui?</h3>'+chips('why',WHY,false)+
   reflection('Per esempio: cosa è successo prima di aprire OUTPLAY?')+
   '<div class="buttons">'+btn('Entra al tavolo','ck-in')+btn('Salta','ck-in-skip','ghost')+'</div>');
  $('#dialog').classList.add('ck-dialog');
 }
 function saveEntry(skip){
  const ls=s.labSession;if(!ls)return;
  if(!skip){const f=picked('fin'),u=picked('uin')[0],w=picked('why')[0],n=note();
   ls.checkin={feel:f,urge:u||'',why:w||'',note:n};if(f.length)ls.emotion=f.join(', ');
   if(f.length||u||w||n)log('checkin','Prima del tavolo · '+gameNames[ls.game],[f.join(', '),u&&'Voglia di giocare: '+u,w,n].filter(Boolean).join(' · '),{game:ls.game,session:ls.id});
  }else ls.checkin={skipped:true};
  save();closeModal();draw();
  // A strong urge, or money just lost: the table can wait ten minutes.
  const c=ls.checkin,hot=URGE.indexOf(c.urge)>=3,lost=c.why===WHY[3];
  if(hot||lost||c.why===WHY[1]){openModal('Prima di entrare',lost?'Dopo una perdita, il tavolo chiama più forte.':'Con la voglia così alta, il tavolo può farla salire.','<p class="say">Anche se i soldi sono finti, luci e suoni sono quelli veri. Aspetta dieci minuti, poi decidi.</p>'+row(btn('Aspetto dieci minuti','ck-wait'),btn('Entro con i Raggi X accesi','ck-on','ghost')));return}
  if(typeof Guide!=='undefined')Guide.maybeIntro(ls.game);
 }
 function exit(t,replay){
  const c=s.labSession?.checkin||{};queueMicrotask(()=>document.getElementById('dialog')?.classList.add('ck-dialog','ck-out'));
  const before=[c.feel?.join(', '),c.urge&&'voglia '+c.urge.toLowerCase()].filter(Boolean).join(' · ');
  const cell=(l,v,cls='')=>'<div class="'+cls+'"><small>'+l+'</small><b>'+v+'</b></div>';
  return '<div class="ck-exit"><div class="ck-sum">'+cell('Tempo',t.minutes+' min')+cell('Giocate',sessionRows().length)+cell('Puntato',money(t.stake))+cell('Risultato',signed(t.net),t.net<0?'neg':t.net>0?'pos':'')+'</div>'+
   '<h3 class="ck-q">Come esci? '+(before?'<small>all’ingresso: '+esc(before)+'</small>':'')+'</h3>'+chips('fout',FEEL_OUT,true)+
   '<h3 class="ck-q">Voglia di giocare adesso</h3>'+urge('uout')+
   '<h3 class="ck-q">Cosa hai notato?</h3>'+chips('noted',NOTICED,true)+
   '<div class="ck-extra">'+reflection('Un pensiero da ricordare la prossima volta che avrai voglia di giocare.')+(replay?'<details class="ck-more ck-replay"><summary>Rivedi le giocate una per una</summary>'+replay+'</details>':'')+'</div>'+
   '<div class="buttons">'+btn('Salva ed esci','ck-out')+btn('Esci e basta','ck-out-skip','ghost')+'</div></div>';
 }
 function saveExit(skip){
  const session=s.labSession;if(!session){closeModal();go(leavingTo);return}
  if(!skip){const t=sessionStats(),f=picked('fout'),u=picked('uout')[0],seen=picked('noted'),n=note(),c=session.checkin||{};
   const urgeDelta=c.urge&&u?' · Voglia di giocare: '+c.urge.toLowerCase()+' → '+u.toLowerCase():u?' · Voglia di giocare: '+u.toLowerCase():'';
   log('debrief','Fine sessione · '+gameNames[session.game],t.minutes+' min · Puntato '+money(t.stake)+' · Perdita attesa '+t.expected+' · Risultato '+signed(t.net)+' · Prima: '+session.emotion+' · Dopo: '+(f.join(', ')||'non indicato')+urgeDelta+(seen.length?' · Ho notato: '+seen.join('; '):'')+(n?' · Riflessione: '+n:''),{game:session.game,session:session.id});
  }
  const still=!skip&&URGE.indexOf(picked('uout')[0])>=3;delete s.labSession;save();closeModal();go(leavingTo);if(still)Urge.open();
 }
 function action(a,v){
  if(a==='ck'){const [g,i]=String(v).split('.');const box=document.querySelector('#modal [data-group="'+g+'"]');if(!box)return true;
   const b=box.querySelectorAll('button')[+i];if(!b)return true;const on=b.getAttribute('aria-pressed')!=='true';
   if(!box.dataset.multi)box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));
   b.setAttribute('aria-pressed',String(on));return true}
  if(a==='ck-in'||a==='ck-in-skip'){saveEntry(a==='ck-in-skip');return true}
  if(a==='ck-wait'){delete s.labSession;save();closeModal();go('oggi');Urge.open();return true}
  if(a==='ck-on'){if(s.labSession)s.labSession.studioPhase='xray';save();closeModal();draw();if(typeof Guide!=='undefined'&&s.labSession)Guide.maybeIntro(s.labSession.game);return true}
  if(a==='ck-out'||a==='ck-out-skip'){saveExit(a==='ck-out-skip');return true}
  return false;
 }
 const dlg=document.getElementById('dialog');
 if(dlg)dlg.addEventListener('close',()=>{dlg.classList.remove('ck-dialog','ck-out');if(s.labSession?.checkin==='open'){s.labSession.checkin={skipped:true};save();if(typeof Guide!=='undefined')setTimeout(()=>Guide.maybeIntro(s.labSession?.game),50)}});
 return {needsEntry,entry,exit,action};
})();
