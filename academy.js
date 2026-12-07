'use strict';
const chapters=[
 ['Il margine del banco','Un euro sul rosso restituisce due euro in 18 casi su 37. Lo zero basta a portare il ritorno medio sotto la posta.','Confronta dieci euro puntati con l’accredito lordo e con il guadagno netto. Quale dei tre importi ricorderesti domani?','Il margine riguarda la media su molte giocate. Un singolo esito può essere molto diverso.'],
 ['Le quasi vincite','Quattro simboli uguali su cinque producono un’immagine memorabile. Il rullo successivo riparte con la stessa distribuzione.','Ricorda un «quasi». Descrivi prima quello che hai visto e poi quello che è successo al saldo.','Una combinazione vicina alla vincita non migliora il giro seguente.'],
 ['Recuperare le perdite','Dopo una perdita, la cifra da recuperare può diventare un obiettivo. La puntata successiva espone altro denaro.','Immagina di chiudere il tavolo proprio adesso. Scrivi quale spesa concreta puoi ancora proteggere.','La nuova posta è un’altra decisione. La perdita precedente è già nel saldo.'],
 ['I sistemi','Dopo sei perdite consecutive, raddoppiare una posta iniziale di un euro richiede 64 euro per proseguire.','Scrivi le poste 1, 2, 4, 8, 16 e 32. Sommane il costo e confrontalo con il guadagno cercato.','Il raddoppio aumenta la somma esposta e incontra il limite del saldo.'],
 ['Il tempo','Attese brevi e azioni ripetute rendono difficile stimare la durata di una sessione.','Prima di guardare l’orologio stima i minuti trascorsi. Confrontali e scegli un segnale per fermarti.','Controlla l’ora reale e la durata indicata nel pannello.'],
 ['Le emozioni','Il desiderio può comparire durante noia, tensione o euforia. Riconoscerlo crea uno spazio per scegliere.','Dai un nome all’emozione, osservala per un minuto, poi scegli un gesto possibile.','Quale emozione ha preceduto la decisione di puntare?'],
 ['Il denaro','Una fiche rende astratto il valore. Un accredito inferiore alla posta riduce il saldo anche quando il tavolo fa festa.','Trasforma la posta totale in una spesa della tua settimana. Che cosa rappresenta per te?','Sottrai la posta totale dall’accredito per leggere il risultato effettivo.'],
 ['Le persone','La vergogna può rendere difficile parlare. Puoi decidere in anticipo a chi chiedere ascolto.','Scrivi un messaggio di due frasi da usare in un momento difficile. Puoi conservarlo nel piano personale.','Puoi coinvolgere una persona di fiducia prima della prossima decisione.'],
 ['I trigger','Una notifica, un orario o una discussione possono precedere la voglia di giocare. Osservare più episodi aiuta a riconoscere ricorrenze.','Apri la tua mappa. Scegli una situazione ricorrente e completa «Quando succede…, posso…».','Confronta il momento attuale con le situazioni annotate nel diario.'],
 ['La vita dopo','Un cambiamento si costruisce anche recuperando tempo, relazioni e attività quotidiane.','Scegli un’attività per domani. Indica dove, con chi e quando la inizierai.','La sessione può finire con un’azione concreta da portare fuori dal tavolo.']
];
function academyPage(){const stage=s.chapter||0;return intro('Smonta il gioco','Dieci tappe. Per ciascuna dedica 3–5 minuti alla lettura e alla pratica.')+chapters.map(([title],i)=>'<section class="lesson-row"><span>'+String(i+1).padStart(2,'0')+'</span><div><small>'+(i<stage?'Completata':i===stage?'In corso':'Tappa successiva')+'</small><h2>'+title+'</h2></div><button class="ghost" data-act="lesson:'+i+'" '+(i>stage?'disabled':'')+'>'+(i<stage?'Rileggi':'Apri')+'</button></section>').join('')}
function lesson(i){if(i>(s.chapter||0)||!chapters[i])return;const c=chapters[i];openModal('Tappa '+(i+1)+' di 10',c[0],'<p>'+c[1]+'</p><div class="detail"><b>Prenditi due minuti</b><p>'+c[2]+'</p></div>'+formBox('lesson','<input type="hidden" name="chapter" value="'+i+'">'+area('La consapevolezza che vuoi portare al tavolo','insight',s.chapterNotes?.[i],true),'Salva la tappa'))}
const newPages={capitoli:academyPage,mappa:triggerPage,soldi:financePage,famiglia:familyPage,articoli:()=>Articles.page()};
function installExpansion(){
 Object.assign(gameNames,Object.fromEntries(Object.entries(extraGames).map(([k,v])=>[k,v[0]])));
 for(const [k,title,icon] of [['oggi','Oggi','home'],['capitoli','Smonta il gioco','book'],['articoli','Articoli','news'],['mappa','Mappa dei trigger','path'],['soldi','Soldi e debiti','shield'],['famiglia','Familiari','person'],...Object.keys(extraGames).map(k=>[k,gameNames[k],'lab'])])pages[k]=[title,icon];
 setInterval(tickSession,1000);setInterval(LiveLab.tick,150);
 window.addEventListener('pagehide',()=>{if(s.labSession&&!s.labSession.suspended){s.labSession.suspended=Date.now();save()}});
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
async function shareWeek(){
 const start=new Date();start.setDate(start.getDate()-6);const dates=Object.keys(s.checks||{}).filter(d=>d>=day(start)&&d<=day());const text='Il mio riepilogo OUTPLAY · '+day(start)+' – '+day()+'\nGiorni senza gioco confermati: '+dates.filter(d=>s.checks[d]==='free').length+' su 7.\nEsercizi completati: '+s.entries.filter(e=>e.type==='exercise'&&e.date>=day(start)).length+'.';
 openModal('Persona di supporto','Il riepilogo che condividerai','<p>'+esc(s.safety?.contact||'Scegli il destinatario nel menu di condivisione.')+'</p><textarea id="share-week" readonly>'+esc(text)+'</textarea>'+btn(navigator.share?'Condividi il riepilogo':'Copia il riepilogo','sendweek'));
}
function extraAction(a,v){
 if(lockRequired(page)&&!['pinunlock','quick','urgentbox','close','impulse'].includes(a))return true;
 if(lockRequired(page)&&a==='impulse'){openModal('Aiuto gratuito','Prenditi un momento',emergencyBox()+'<p>Appoggia il telefono e scegli una persona da chiamare.</p>');return true}
 if(Articles.action(a,v)||Onboard.action(a,v)||BetPanel.action(a,v)||Checkin.action(a,v)||Guide.action(a,v)||AutoPlay.action(a,v)||ProfileJourney.action(a,v)||Theatre.action(a,v)||LiveLab.action(a,v))return true;
 switch(a){
 case 'quick':quickExit();return true;
 case 'urgentbox':openModal('Contatti','Hai bisogno di aiuto?',emergencyBox());return true;
 case 'role':s.role=v;s.introduced=true;save();if(v==='family'){closeModal();go('famiglia')}else openModal('Inizia il percorso','Conferma la tua età','<p>Le simulazioni sono riservate ai maggiorenni. Puoi usare il supporto personale a qualsiasi età.</p>'+btn('Ho almeno 18 anni','adultpg')+' '+btn('Continua con il solo supporto','pgsi','ghost'));return true;
 case 'adultpg':s.adult=true;save();pgForm();return true;
 case 'adult':s.adult=true;save();draw();return true;
 case 'quiz':case 'register':case 'pgsi':pgForm();return true;
 case 'roles':case 'welcome':roleWelcome();return true;
 case 'personal':personalize();return true;
 case 'relapse':relapseForm();return true;
 case 'lesson':lesson(+v);return true;
 case 'endsuspended':finishSession('oggi');return true;
 case 'exitgame':if(s.labSession){finishSession('laboratorio');return true}break;
 case 'double-slip':if(ticket.length&&!inMotion){if(Theatre.xray())notify('Il raddoppio aumenta la posta. Le probabilità del giro restano uguali.');signalOnce('double','Raddoppio della posta','La copertura resta uguale, il denaro esposto raddoppia.')}break;
 case 'refill':openModal('Ricarica fiche','Cosa stai provando adesso?','<p class="dialogtext">Un tocco e ricarichi 100 € virtuali. In un casinò vero, questo è il momento in cui si rimette mano al portafoglio.</p><div class="ck-chips refill-chips">'+REFILL_FEEL.map((t,i)=>'<button type="button" class="ck-chip" data-act="refill-go:'+i+'">'+t+'</button>').join('')+'</div><div class="buttons">'+btn('Ricarica senza rispondere','refill-go:-1','ghost')+'</div>');return true;
 case 'refill-go':void doRefill(REFILL_FEEL[+v]||'');return true;
 case 'showstats':{const panel=$('#smontaggio');panel?.focus({preventScroll:true});panel?.scrollIntoView({block:'start'});return true}
 case 'accelerate':acceleration();return true;
 case 'hold':void extraTransaction('hold',{index:v});return true;
 case 'orbitdoor':void extraTransaction('door',{index:v});return true;
 case 'resolveextra':case 'cashextra':void extraTransaction(a==='cashextra'?'cash':'resolve');return true;
 case 'shareweek':void shareWeek();return true;
 case 'sendweek':{const text=$('#share-week').value;if(navigator.share)navigator.share({text}).catch(()=>{});else navigator.clipboard.writeText(text).then(()=>notify('Riepilogo copiato.')).catch(()=>$('#share-week').select());return true}
 case 'exportdata':exportData();return true;
 case 'pinunlock':pinDialog();return true;
 }
 return false;
}
document.addEventListener('submit',e=>{if(e.target.dataset.flow!=='lesson')return;const data=new FormData(e.target),i=Number(data.get('chapter'));if(i>(s.chapter||0)||!chapters[i])return;s.chapter=Math.max(s.chapter||0,i+1);s.chapterNotes={...s.chapterNotes,[i]:data.get('insight')};log('chapter','Tappa · '+chapters[i][0],data.get('insight'));closeModal();go('capitoli');notify('Rivelazione disponibile al tavolo.')});

// Uscita rapida: ferma tutto, nasconde l'app e porta su una pagina neutra.
function quickExit(){
 try{unlocked=false;sessionStorage.removeItem('outplay.unlocked')}catch(_){}
 try{if(typeof AutoPlay!=='undefined')AutoPlay.stop()}catch(_){}
 try{if(s.labSession&&!s.labSession.suspended){s.labSession.suspended=Date.now();save()}}catch(_){}
 try{document.querySelectorAll('video,audio').forEach(m=>m.pause());if(typeof RoomSound!=='undefined')RoomSound.reset()}catch(_){}
 try{const d=document.getElementById('dialog');if(d&&d.open)d.close()}catch(_){}
 try{document.title='Nuova scheda';const c=document.createElement('div');c.id='quick-cover';c.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;color:#777;display:grid;place-items:center;font:15px system-ui';c.innerHTML='<a href="./" style="color:#888;text-decoration:none">Tocca per tornare</a>';document.body.appendChild(c)}catch(_){}
 const url='https://www.google.com/';
 try{history.replaceState(null,'','./')}catch(_){}
 setTimeout(()=>{try{location.replace(url)}catch(_){try{location.href=url}catch(__){}}},30);
}
