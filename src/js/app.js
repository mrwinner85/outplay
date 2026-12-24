'use strict';
// App: shell, router, and one handler for every data-act in the interface.
let arrived=true;
const SECTIONS={articoli:'capitoli',esercizi:'capitoli',trucchi:'capitoli',diario:'andamento',mappa:'andamento',giorni:'andamento',voglie:'andamento',ore:'andamento',estratto:'soldi',bonus:'soldi',debiti:'soldi',obiettivo:'soldi',piano:'protezioni',ostacoli:'protezioni',dati:'profilo'};
const VIEWS={oggi:()=>Today.page(),laboratorio:()=>Lab.page(),capitoli:()=>Learn.page(),andamento:()=>Progress.page(),soldi:()=>Money.page(),protezioni:()=>Defend.page(),famiglia:()=>Family.page(),aiuto:()=>Help.page(),profilo:()=>Me.page(),riepilogo:()=>Progress.report()};
function navButton(k){const on=page===k||(k==='andamento'&&page==='riepilogo');return '<button type="button" class="nav" '+(on?'aria-current="page"':'')+' data-act="nav:'+k+'">'+pages[k][0]+'</button>'}
function shell(){
 const main=s.role==='family'?['oggi','famiglia','capitoli','laboratorio']:['oggi','laboratorio','capitoli','andamento','soldi','protezioni'];
 $('#rail').innerHTML='<div class="rail-top"><a class="brand" href="#oggi" aria-label="OUTPLAY, vai a Oggi"><img src="icon.svg" alt="" width="34" height="34"><span><b>OUT</b>PLAY</span></a>'+btn(ic('close')+'<span class="sr">Chiudi il menu</span>','menu','iconbtn mob')+'</div><nav aria-label="Pagine">'+main.map(navButton).join('')+'</nav><nav class="rail-b" aria-label="Altro">'+[...(s.role==='family'?['protezioni']:['famiglia']),'aiuto','profilo'].map(navButton).join('')+'</nav>';
 $('#top').innerHTML='<a class="brand mob" href="#oggi" aria-label="OUTPLAY, vai a Oggi"><img src="icon.svg" alt="" width="28" height="28"><span><b>OUT</b>PLAY</span></a><div class="top-r">'+btn(ic('search')+'<span class="lbl">Cerca</span>','find','toolbtn','aria-label="Cerca"')+btn(ic('exit')+'<span class="lbl">Uscita rapida</span>','quick','toolbtn','aria-label="Uscita rapida"')+btn('Ho voglia di giocare','impulse','urgent desk')+btn(ic('menu')+'<span class="sr">Menu</span>','menu','toolbtn mob')+'</div>';
 $('#top .toolbtn')?.setAttribute('aria-keyshortcuts','/');
 const tabs=s.role==='family'?['oggi','famiglia',null,'capitoli','aiuto']:['oggi','laboratorio',null,'andamento','protezioni'];
 $('#tabs').innerHTML=tabs.map(k=>k?'<button type="button" '+(page===k?'aria-current="page"':'')+' data-act="nav:'+k+'">'+ic(pages[k][1])+'<span>'+(k==='famiglia'?'Parlarne':k==='laboratorio'?'Lab':pages[k][0])+'</span></button>':s.role==='family'?'<button type="button" class="tab-urge" data-act="urgentbox"><span>Aiuto</span></button>':'<button type="button" class="tab-urge" data-act="impulse"><span>Voglia</span></button>').join('');
}
function draw(persistSession=true){
 const scene=isGame(page);
 document.body.classList.toggle('is-new',!known());
 if(lockRequired(page)){Theatre.attach();renderLock();return}
 document.title=(scene?gameNames[page]:page==='oggi'?'OUTPLAY':pages[page][0]+' | OUTPLAY');
 shell();
 const lab=scene||page==='laboratorio';
 const wait=scene&&!s.labSession?Lab.mustWait():'';
 $('#main').innerHTML=lab&&!s.adult?agePage():wait?Lab.gate(page):scene?sessionPage(page,persistSession):VIEWS[page]();
 if(arrived&&!scene&&!calm())$('#main').firstElementChild?.classList.add('enter');arrived=false;
 TableRoom.refresh();Theatre.attach();if(scene&&!wait)queueMicrotask(offerUnreadReport);
}
function go(k,keepArticle){
 let target=k;if(k==='voglia'){page=page||'oggi';Urge.open();history.replaceState(null,'','#'+page);return}
 if(SECTIONS[k])k=SECTIONS[k];if(!(k in pages))k=target='oggi';
 if(!keepArticle)Articles.reset();
 if(k!==page){Theatre.leave(k);LiveLab.leave()}clearRoundNotice();if(k==='laboratorio'&&isGame(page))parkSession();
 if(shouldDebrief(k)){if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);finishSession(k);return}
 arrived=k!==page;page=k;if(location.hash!=='#'+k)location.hash=k;$('#rail').classList.remove('open');draw();
 const el=target!==k&&document.getElementById(target==='mappa'?'ore':target);
 if(el){el.scrollIntoView({behavior:'auto',block:'start'});const h=el.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
 else{window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
}
function checkin(){
 openModal('Un momento','Com’è andata oggi?','<div class="choices two"><button type="button" class="option" data-act="recordday:free,'+day()+'">Senza gioco</button><button type="button" class="option" data-act="recordday:played,'+day()+'">Ho giocato</button></div>'+btn('Più tardi','close','textbtn'));
}
function checkRem(){
 if(lockRequired(page))return;const t=new Date();if(day()!==lastDate){lastDate=day();if(!isGame(page))draw()}
 if(document.querySelector('dialog[open]')||document.hidden||isGame(page))return;
 if(s.remind&&s.lastReminder!==day()&&t.toTimeString().slice(0,5)>=s.remTime){s.lastReminder=day();save();if(!s.checks?.[day()])checkin()}
}
const ACT={
 nav:v=>{closeModal();go(v)},
 menu:()=>{const r=$('#rail');r.classList.toggle('open');if(r.classList.contains('open'))r.querySelector('.iconbtn').focus();else $('#top [data-act=menu]')?.focus()},
 close:()=>closeModal(),undo:()=>{const f=undoFn;undoFn=null;$('#toast').classList.remove('on');f?.()},
 find:()=>Find.open(),findclose:()=>$('#find').close(),quick:()=>quickExit(),print:()=>window.print(),
 urgentbox:()=>openModal('Aiuto','Chi puoi chiamare adesso',emergencyBox()),
 role:v=>{s.role=v==='family'?'family':'player';s.introduced=true;save();go('oggi')},
 adult:()=>{s.adult=true;save();draw()},
 pgsi:()=>pgForm(),pg:v=>pgAnswer(v),personal:()=>personalize(),
 welcome:()=>ProfileJourney.begin(),
 relapse:()=>relapseForm(),rel:v=>{const [k,i]=v.split(',');rel[k]=rel[k]===+i?undefined:+i;relShow();document.querySelector('[data-act="rel:'+v+'"]')?.focus()},relsave:()=>relSave(),
 daycheck:v=>dayCheck(v),recordday:v=>recordDay(v),
 lesson:v=>Learn.open(+v),lessondone:v=>Learn.finish(+v),demo:v=>Learn.demo(v),
 ex:v=>{exercise=+v;stage=0;exShow()},
 exnext:()=>{if(stage<2){stage++;exShow();return}s.ex[day()]=[...new Set([...(s.ex[day()]||[]),exercise])];log('exercise',exList[exercise].name,$('#reflection').value.trim());closeModal();draw();notify('Fatto.')},
 write:()=>noteDialog(),
 savenote:()=>{const n=$('#thought');if(!n.value.trim()){n.setCustomValidity('Scrivi almeno una parola.');n.reportValidity();n.oninput=()=>n.setCustomValidity('');return}log('note','Un pensiero',n.value.trim());closeModal();draw();notify('Salvato nel diario.')},
 entrydel:v=>{const i=s.entries.findIndex(e=>e.at===+v);if(i<0)return;const [e]=s.entries.splice(i,1);save();draw();notify('Voce eliminata.',()=>{s.entries.splice(i,0,e);save();draw()})},
 urgedel:v=>{const i=s.urges.findIndex(u=>u.id===v);if(i<0)return;const [u]=s.urges.splice(i,1);save();draw();notify('Eliminata.',()=>{s.urges.splice(i,0,u);save();draw()})},
 diary:v=>{Progress.setFilter(v);draw();document.getElementById('diario')?.scrollIntoView({block:'start'})},diaryall:()=>{Progress.full=true;draw()},
 shareweek:()=>shareWeek(),sendweek:()=>void sendText($('#share-week').value),
 paste:()=>Money.paste(),pasteread:()=>Money.review(Statement.csv($('#paste').value)),statementsave:()=>Money.keep(),
 statementclear:()=>{const b=s.statement;delete s.statement;save();draw();notify('Dati dell’estratto conto eliminati.',()=>{s.statement=b;save();draw()})},
 debtdel:v=>{const i=+v,[d]=s.debts.splice(i,1);if(!d)return;save();draw();notify('Debito tolto dalla lista.',()=>{s.debts.splice(i,0,d);save();draw()})},
 barrier:v=>Defend.open(v),barrierset:v=>Defend.set(v),plan:()=>Defend.planForm(),letter:()=>void sendText($('#letter').value,'Lettera copiata.'),icsdaily:()=>Defend.daily(),
 quietoff:()=>{s.quiet=false;save();draw();notify('Protezione tolta.',()=>{s.quiet=true;save();draw()})},
 fill:v=>{const i=v.indexOf(','),el=document.querySelector('#modal [name="'+v.slice(0,i)+'"]');if(el){el.value=v.slice(i+1);document.querySelectorAll('#modal .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act==='fill:'+v)))}},
 fam:v=>Family.pick(v),famsave:()=>{const b=s.familyNote;s.familyNote=$('#fam-text').value.trim();save();notify('La ritrovi qui.',()=>{s.familyNote=b;save();draw()})},famcopy:()=>void sendText($('#fam-text').value),
 hour:()=>void Landing.play(),labenter:v=>Lab.enter(v),
 endsuspended:()=>{const g=s.labSession?.game;if(!g)return;page=g;finishSession('oggi')},
 remember:v=>{const r=ledger().rows.find(x=>x.id===v);if(!r)return;const old=s.entries.find(e=>e.round===r.id);openModal('Promemoria','Cosa vuoi ricordare?','<form id="loss-memory" data-round="'+esc(r.id)+'"><label class="field"><span>Una riga per la prossima volta che vorrai rifarti</span><textarea required maxlength="500">'+esc(old?.note||'')+'</textarea></label><button class="primary">Salva nel diario</button></form>')},
 refill:()=>openModal('Ricarica','Cosa provi adesso?','<p class="dialogtext">Un tocco e hai altri 100 € finti. In un casinò vero, qui si rimette mano al portafoglio.</p><div class="ck-chips refill-chips">'+REFILL_FEEL.map((t,i)=>'<button type="button" class="ck-chip" data-act="refill-go:'+i+'">'+t+'</button>').join('')+'</div>'+row(btn('Ricarica senza rispondere','refill-go:-1','ghost'))),
 'refill-go':v=>void doRefill(REFILL_FEEL[+v]||''),
 showstats:()=>{const p=$('#smontaggio');p?.focus({preventScroll:true});p?.scrollIntoView({block:'start'})},
 accelerate:()=>acceleration(),hold:v=>void extraTransaction('hold',{index:v}),orbitdoor:v=>void extraTransaction('door',{index:v}),resolveextra:()=>void extraTransaction('resolve'),cashextra:()=>void extraTransaction('cash'),
 exportdata:()=>exportData(),pinunlock:()=>pinDialog(),
 confirmdelete:()=>openModal('I tuoi dati','Cancellare tutto?','<p class="dialogtext">Diario, giorni, voglie, spese e impostazioni. Non si può annullare. Se vuoi tenerne una copia, prima esportali.</p>'+row(btn('Tieni tutto','close'),btn('Esporta','exportdata','ghost'),btn('Cancella per sempre','delete','textbtn danger'))),
 delete:()=>{clearLedger();s=initial();localStorage.removeItem('radura.suono.v1');save();closeModal();page='oggi';location.hash='oggi';draw();notify('Tutto cancellato.')}
};
// Rooms first: the table owns its commands while a game is on screen.
const MODULES=[Articles,Onboard,BetPanel,Checkin,Guide,AutoPlay,ProfileJourney,Theatre,LiveLab];
function handler(act){
 const i=act.indexOf(':'),a=i<0?act:act.slice(0,i),v=i<0?undefined:act.slice(i+1);
 if(lockRequired(page)&&!['pinunlock','quick','urgentbox','close','impulse','nav'].includes(a)&&!a.startsWith('urge-')&&!['relsave','rel'].includes(a))return;
 if(Urge.action(a,v))return;
 for(const m of MODULES)if(m.action(a,v))return;
 if(a==='exitgame'){if(s.labSession)finishSession('laboratorio');else{closeModal();go('laboratorio')}return}
 if(a==='double-slip'&&ticket.length&&!inMotion){if(Theatre.xray())notify('Hai raddoppiato la puntata. Le probabilità restano le stesse.');signalOnce('double','Raddoppio della posta','Più soldi sul tavolo, stesse probabilità.')}
 if(Object.hasOwn(ACT,a)){ACT[a](v);return}
 handleStudio(a,v);
}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-act]');if(el){handler(el.dataset.act);return}if($('#rail').classList.contains('open')&&!e.target.closest('#rail'))$('#rail').classList.remove('open')});
document.addEventListener('change',e=>{const k=e.target.dataset.setting;if(k){s[k]=e.target.checked;save();notify(e.target.checked?'Attivo.':'Spento.')}});
document.addEventListener('input',e=>{if(e.target.id==='hour-g')$('#hour-o').textContent=e.target.value+' €'});
document.addEventListener('submit',async e=>{
 const f=e.target,id=f.dataset.flow;e.preventDefault();const v=Object.fromEntries(new FormData(f));
 if(f.id==='hours'){if(v.start===v.end){notify('Scegli due orari diversi.');return}s.start=v.start;s.end=v.end;s.quiet=true;save();draw();notify('Ore protette: '+v.start+' – '+v.end+'.');return}
 if(f.id==='reminder'){s.remTime=v.time;s.remind=true;save();draw();notify('Ora salvata.');return}
 if(f.id==='loss-memory'){const note=f.querySelector('textarea').value.trim(),r=f.dataset.round;if(!note)return;const old=s.entries.find(x=>x.round===r);if(old){old.note=note;save()}else log('bankruptcy','Quando i 100 € sono finiti',note,{round:r});await acknowledge(r,false);notify('Salvato nel diario.');return}
 if(id==='safety'){const before=s.safety;s.safety={...s.safety,...v};if(v.contact){s.barriers={...s.barriers,person:s.barriers?.person||Date.now()}}save();closeModal();draw();notify('Piano salvato.',()=>{s.safety=before;save();draw()})}
 if(id==='prefs'){s.nickname=v.name.trim();if(v.monthly!=='')s.monthly=+v.monthly;s.prefs={...s.prefs,goal:v.goal,risk:v.risk};s.introduced=true;s.profile=[...(s.profile||[0,0,3,0])];s.profile[0]=v.goal==='Ridurre'?3:0;save();closeModal();draw();notify('Salvato.')}
 if(id==='finance'){if(v.monthly!=='')s.monthly=+v.monthly;if(s.statement&&v.monthly!==''&&+v.monthly!==Math.round(s.statement.monthly))s.statement={...s.statement,monthly:0};if(v.hourly!=='')s.hourly=+v.hourly;save();draw();notify('Salvato.')}
 if(id==='goal'){s.goal={name:v.name.trim(),price:+v.price};s.alternative=s.goal.name;save();draw();notify('Salvato.')}
 if(id==='offer')Money.offer(v,$('#offer-out'));
 if(id==='debt'){s.debts=[...(s.debts||[]),{title:v.title.trim(),amount:+v.amount,rank:+v.rank}];save();draw();notify('Aggiunto.')}
});
$('#dialog').addEventListener('close',()=>{if($('#dialog').open)return;document.querySelectorAll('#dialog video').forEach(x=>x.pause());$('#dialog').classList.remove('ob-wide');Money.drop();cancelExperiment();RoomSound.sync();queueMicrotask(offerUnreadReport)});
new MutationObserver(()=>{const d=$('#dialog');if(!d.querySelector('.ob-player'))d.classList.remove('ob-wide')}).observe($('#modal'),{childList:true});
window.addEventListener('hashchange',()=>{const k=location.hash.slice(1)||'oggi';if(k!==page)go(k)});
window.addEventListener('storage',e=>{if(e.key===key||e.key===ledgerKey){s=read();if(!document.querySelector('dialog[open]'))draw(false)}});
window.addEventListener('focus',checkRem);
document.addEventListener('visibilitychange',()=>{checkRem();offerUnreadReport();if(!document.hidden)Dial.tick()});
window.addEventListener('pagehide',()=>{if(s.labSession&&!s.labSession.suspended){s.labSession.suspended=Date.now();save()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#rail').classList.contains('open')){$('#rail').classList.remove('open');$('#top [data-act=menu]')?.focus()}});
const net=()=>document.body.classList.toggle('offline',!navigator.onLine);window.addEventListener('online',net);window.addEventListener('offline',net);net();
setInterval(checkRem,30000);setInterval(tickSession,1000);setInterval(LiveLab.tick,150);setInterval(Dial.tick,15000);

// Boot.
Object.assign(gameNames,Object.fromEntries(Object.entries(extraGames).map(([k,v])=>[k,v[0]])));
for(const k of Object.keys(gameNames))pages[k]=[gameNames[k],'lab'];
if(!s.lessons||typeof s.lessons!=='object')s.lessons={};
for(let i=0;i<(s.chapter||0);i++)s.lessons[i]||=1;
if(!s.anchor){s.anchor=day();save()}
(()=>{let k=location.hash.slice(1)||'oggi';const urge=k==='voglia';if(urge)k='oggi';const sec=SECTIONS[k]?k:'';if(sec)k=SECTIONS[k];page=k in pages?k:'oggi';draw();if(sec)document.getElementById(sec)?.scrollIntoView();
 if(urge){history.replaceState(null,'','#oggi');Urge.open()}else if(s.urgeLive&&Date.now()-s.urgeLive.at<10*60000&&!lockRequired(page))Urge.open();else if(s.journey?.active&&s.journey.answers?.role&&!isGame(page))ProfileJourney.begin();else checkRem()})();
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('./sw.js').catch(()=>{});
// Open tabs pick up a new release: reload when idle, offer a button otherwise.
(()=>{let v0=null;const chk=async()=>{try{const r=await fetch('version.txt?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();if(!v||v.length>40)return;if(v0===null){v0=v;return}if(v===v0)return;
 const typing=[...document.querySelectorAll('textarea,input[type=text]')].some(x=>x.value!==x.defaultValue);
 if(!document.querySelector('dialog[open]')&&!isGame(page)&&!typing){location.reload();return}
 if(!$('#op-update')){const b=document.createElement('button');b.id='op-update';b.type='button';b.textContent='C’è una versione nuova. Aggiorna';b.onclick=()=>location.reload();document.body.appendChild(b)}}catch{}};
 chk();setInterval(chk,300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})})();
