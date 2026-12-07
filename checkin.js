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
  openModal('PRIMA DI SEDERTI &nbsp;·&nbsp; 20 SECONDI','Come arrivi al tavolo?',
   '<p class="dialogtext">Tocca quello che senti. Non serve scrivere nulla: lo ritroverai all’uscita, per confrontare.</p>'+
   '<h4 class="ck-q">Cosa provi adesso? <small>anche più di una</small></h4>'+chips('fin',FEEL_IN,true)+
   '<h4 class="ck-q">Quanta voglia di giocare senti?</h4>'+urge('uin')+
   '<h4 class="ck-q">Cosa ti porta qui?</h4>'+chips('why',WHY,false)+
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
  if(typeof Guide!=='undefined')Guide.maybeIntro(ls.game);
 }
 function exit(t,replay){
  const c=s.labSession?.checkin||{};queueMicrotask(()=>document.getElementById('dialog')?.classList.add('ck-dialog','ck-out'));
  const before=[c.feel?.join(', '),c.urge&&'voglia '+c.urge.toLowerCase()].filter(Boolean).join(' · ');
  const cell=(l,v,cls='')=>'<div class="'+cls+'"><small>'+l+'</small><b>'+v+'</b></div>';
  return '<div class="ck-exit"><div class="ck-sum">'+cell('Tempo',t.minutes+' min')+cell('Giocate',sessionRows().length)+cell('Puntato',money(t.stake))+cell('Risultato',signed(t.net),t.net<0?'neg':t.net>0?'pos':'')+'</div>'+
   '<h4 class="ck-q">Come esci? '+(before?'<small>all’ingresso: '+esc(before)+'</small>':'')+'</h4>'+chips('fout',FEEL_OUT,true)+
   '<h4 class="ck-q">Voglia di giocare adesso</h4>'+urge('uout')+
   '<h4 class="ck-q">Cosa hai notato?</h4>'+chips('noted',NOTICED,true)+
   '<div class="ck-extra">'+reflection('Un pensiero da ricordare la prossima volta che avrai voglia di giocare.')+(replay?'<details class="ck-more ck-replay"><summary>Rivedi le giocate una per una</summary>'+replay+'</details>':'')+'</div>'+
   '<div class="buttons">'+btn('Salva nel diario ed esci','ck-out')+btn('Esci senza salvare','ck-out-skip','ghost')+'</div></div>';
 }
 function saveExit(skip){
  const session=s.labSession;if(!session){closeModal();go(leavingTo);return}
  if(!skip){const t=sessionStats(),f=picked('fout'),u=picked('uout')[0],seen=picked('noted'),n=note(),c=session.checkin||{};
   const urgeDelta=c.urge&&u?' · Voglia di giocare: '+c.urge.toLowerCase()+' → '+u.toLowerCase():u?' · Voglia di giocare: '+u.toLowerCase():'';
   log('debrief','Fine sessione · '+gameNames[session.game],t.minutes+' min · Puntato '+money(t.stake)+' · Perdita attesa '+t.expected+' · Risultato '+signed(t.net)+' · Prima: '+session.emotion+' · Dopo: '+(f.join(', ')||'non indicato')+urgeDelta+(seen.length?' · Ho notato: '+seen.join('; '):'')+(n?' · Riflessione: '+n:''),{game:session.game,session:session.id});
  }
  delete s.labSession;save();closeModal();go(leavingTo);
 }
 function action(a,v){
  if(a==='ck'){const [g,i]=String(v).split('.');const box=document.querySelector('#modal [data-group="'+g+'"]');if(!box)return true;
   const b=box.querySelectorAll('button')[+i];if(!b)return true;const on=b.getAttribute('aria-pressed')!=='true';
   if(!box.dataset.multi)box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));
   b.setAttribute('aria-pressed',String(on));return true}
  if(a==='ck-in'||a==='ck-in-skip'){saveEntry(a==='ck-in-skip');return true}
  if(a==='ck-out'||a==='ck-out-skip'){saveExit(a==='ck-out-skip');return true}
  return false;
 }
 const dlg=document.getElementById('dialog');
 if(dlg)dlg.addEventListener('close',()=>{dlg.classList.remove('ck-dialog','ck-out');if(s.labSession?.checkin==='open'){s.labSession.checkin={skipped:true};save();if(typeof Guide!=='undefined')setTimeout(()=>Guide.maybeIntro(s.labSession?.game),50)}});
 return {needsEntry,entry,exit,action};
})();
