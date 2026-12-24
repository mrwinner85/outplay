'use strict';
// Support: shared pieces used by the pages and by the game rooms.
const ADM='https://www.adm.gov.it/portale/autoesclusione-dal-gioco-a-distanza-giochi',ISS='https://usciredalgioco.iss.it/it/telefono-verde';
const ext=(label,href,cls='ghost')=>'<a class="'+cls+'" href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
const freeDays=()=>Insights.days(s).total;
const known=()=>!!(s.role||s.journey?.complete||s.introduced||s.entries.length||s.profile);
const intro=(title,lead='')=>'<header class="o-head"><h1>'+title+'</h1>'+(lead?'<p>'+lead+'</p>':'')+'</header>';
const sec=(title,body,lead='',id='')=>'<section class="o-s"'+(id?' id="'+id+'"':'')+'><div class="o-l"><h2>'+title+'</h2>'+(lead?'<p>'+lead+'</p>':'')+'</div><div class="o-b">'+body+'</div></section>';
const row=(...items)=>'<div class="buttons">'+items.filter(Boolean).join('')+'</div>';
const fact=(big,label)=>'<div class="fact"><strong>'+big+'</strong><span>'+label+'</span></div>';
const eur0=n=>Number(n||0).toLocaleString('it-IT',{maximumFractionDigits:0,useGrouping:'always'})+' €';
const dateIt=(k,o={day:'numeric',month:'long'})=>new Date(k+'T12:00:00').toLocaleDateString('it-IT',o);
const hh=h=>String(h).padStart(2,'0')+':00';
const chip=(act,label,on=false)=>'<button type="button" class="chip" data-act="'+act+'" aria-pressed="'+on+'">'+esc(label)+'</button>';

function emergencyBox(){
 const g=Lines.green();
 return '<div class="hotlines"><a href="tel:112"><b>112</b><span>Se sei in pericolo adesso</span></a><a href="tel:800558822"><b>800 558822</b><span>Telefono Verde gioco d’azzardo. Gratuito e anonimo. '+g.text+'.</span></a><a href="tel:0223272327"><b>02 2327 2327</b><span>Telefono Amico, se vuoi parlare con qualcuno di come stai.</span></a></div>';
}
const emergencyTools=()=>'<div class="fast">'+btn('Aiuto subito','urgentbox','ghost')+btn('Uscita rapida','quick','ghost')+'</div>';

// Five short exercises. The indexes are stored in s.ex: do not reorder.
const exList=[
 {name:'Un minuto prima',desc:'Dai un nome a quello che senti, prima di decidere qualunque cosa.',icon:'wind',steps:['Appoggia i piedi a terra. Dove senti la voglia: nelle mani, nello stomaco, in testa?','Respira piano per qualche volta. Fermati quando ti basta.','Scegli una cosa da fare nei prossimi dieci minuti. Una sola, piccola.']},
 {name:'Al posto del gioco',desc:'Prepara adesso cosa farai nel momento in cui di solito giochi.',icon:'leaf',steps:['Pensa all’ultima volta. Dov’eri, e che ore erano?','Cosa potresti cominciare proprio lì? Uscire a piedi, una doccia, una canzone fino in fondo.','Completa la frase: «Quando mi viene voglia, per dieci minuti faccio…».']},
 {name:'Quello che è perso',desc:'Per quando senti che devi rifarti.',icon:'path',steps:['Ricorda l’ultima volta che hai pensato «adesso recupero».','Quei soldi erano già usciti. La giocata dopo ne ha messi in gioco altri.','Scrivi una riga da rileggere la prossima volta che vorrai rifarti.']},
 {name:'Una spesa al sicuro',desc:'Scegli una cosa che questa settimana il gioco non deve toccare.',icon:'shield',steps:['Quale pagamento conta di più per te questa settimana?','Come lo metti al riparo? Puoi pagarlo subito, o spostare i soldi dove non li vedi.','Scrivi cosa farai e quando.']},
 {name:'Cinque minuti prima',desc:'Riconosci cosa succede appena prima che arrivi la voglia.',icon:'path',steps:['Pensa all’ultima voglia forte. Cosa stavi facendo cinque minuti prima?','C’era una notifica, una discussione, un silenzio, uno stipendio?','Scrivi quel segnale e cosa potresti fare la prossima volta che lo noti.']}];
const triggers=['Se sei sotto pressione, prova ad appoggiare il telefono su un tavolo e ad allontanarti.','Se ti annoi, scegli qualcosa che puoi iniziare subito.','Se senti solitudine, pensa a qualcuno che ti farebbe piacere sentire.','Se è stata una notifica, puoi spegnerla prima di fare altro.'];
function recommended(){const base=s.profile?.[0]??0,days=Math.max(0,Math.round((Date.parse(day())-Date.parse(s.anchor||day()))/86400000));return (base+days)%exList.length}
let exercise=null,stage=0;
function exShow(){const x=exList[exercise];openModal('Esercizio, passo '+(stage+1)+' di 3',x.name,'<div class="steps" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<=stage?'on':'')+'"></i>').join('')+'</div><p class="say">'+x.steps[stage]+'</p>'+(stage===2?'<label class="field"><span>Se vuoi, scrivilo</span><textarea id="reflection" maxlength="1500"></textarea></label>':'')+row(btn(stage===2?'Fatto':'Avanti','exnext')))}

function quietNow(){const t=new Date().toTimeString().slice(0,5);return s.quiet&&(s.start<s.end?t>=s.start&&t<s.end:t>=s.start||t<s.end)}
function pauseReminder(){if(quietNow())return 'Sei nelle ore che hai scelto di proteggere, fino alle '+s.end+'.';return ''}
const toggle=(v,label,desc)=>'<label class="switchrow"><span><b>'+label+'</b><small>'+desc+'</small></span><input type="checkbox" role="switch" data-setting="'+v+'" '+(s[v]?'checked':'')+'></label>';

function agePage(){return '<div class="o o-gate">'+intro('Hai almeno 18 anni?','Nel Laboratorio i giochi sembrano veri, anche se i soldi non lo sono. Per questo è riservato ai maggiorenni.')+row(btn('Sì, ho almeno 18 anni','adult'),btn('No, torna indietro','nav:oggi','ghost'))+'<p class="fine">Tutto il resto di OUTPLAY è per chiunque, a qualsiasi età.</p></div>'}
const bankruptNote=r=>'<section class="loss-note"><b>I 100 € sono finiti.</b><p>Erano finti. Quelli veri finiscono allo stesso modo, e di solito il pensiero dopo è «ricarico».</p>'+btn('Scrivi una riga per la prossima volta','remember:'+r.id,'ghost')+'</section>';

// PGSI, one question at a time. The wording follows the Italian version already in use here.
const pgItems=['Hai puntato più di quanto potessi permetterti di perdere?','Per provare la stessa eccitazione hai avuto bisogno di puntare somme maggiori?','Sei tornato a giocare un altro giorno per cercare di recuperare il denaro perso?','Hai preso denaro in prestito o venduto qualcosa per poter giocare?','Hai pensato di poter avere un problema con il gioco?','Il gioco ti ha causato problemi di salute, compresi stress o ansia?','Altre persone hanno criticato il tuo modo di giocare o ti hanno detto che avevi un problema, anche se tu la pensavi diversamente?','Il gioco ha causato problemi economici a te o alla tua famiglia?','Ti sei sentito in colpa per il modo in cui giochi o per ciò che accade quando giochi?'];
const pgScale=['Mai','Talvolta','La maggior parte delle volte','Quasi sempre'];
const pgBand=n=>n===0?'Nessun rischio rilevato':n<3?'Rischio basso':n<8?'Rischio moderato':'Rischio alto';
const pgAvailable=()=>!(s.pgsi||[]).length||Date.now()-s.pgsi.at(-1).at>=30*86400000;
let pgAnswers=[];
function pgForm(){if(!pgAvailable()){notify('Potrai rifarlo dal '+dateIt(day(new Date(s.pgsi.at(-1).at+30*86400000)))+'.');return}pgAnswers=[];pgShow()}
function pgShow(){const i=pgAnswers.length;openModal('Questionario, '+(i+1)+' di 9',pgItems[i],'<div class="steps" aria-hidden="true">'+pgItems.map((_,k)=>'<i class="'+(k<=i?'on':'')+'"></i>').join('')+'</div><p class="dialogtext">Negli ultimi 12 mesi.</p><div class="choices">'+pgScale.map((v,k)=>'<button type="button" class="option" data-act="pg:'+k+'">'+v+'</button>').join('')+'</div>'+(i?btn('Indietro','pg:back','textbtn'):''))}
function pgAnswer(v){
 if(v==='back'){pgAnswers.pop();pgShow();return}
 pgAnswers.push(+v);if(pgAnswers.length<9){pgShow();return}
 const score=pgAnswers.reduce((a,b)=>a+b,0);s.pgsi=[...(s.pgsi||[]),{at:Date.now(),answers:[...pgAnswers],score}];save();draw();
 openModal('Questionario',pgBand(score),'<p class="big">'+score+' <small>su 27</small></p><p class="dialogtext">'+(score>=8?'È un punteggio che merita di essere guardato insieme a qualcuno che lo fa di mestiere. Il SerD della tua ASL è gratuito, e il Telefono Verde ti dice qual è il più vicino.':score>=3?'Ci sono segnali da tenere d’occhio. Potrai rifare il questionario fra 30 giorni e vedere se qualcosa si è mosso.':'Potrai rifarlo fra 30 giorni, se vuoi.')+'</p>'+row(score>=8?btn('Vedi chi chiamare','nav:aiuto'):btn('Ho capito','close'),btn('Portalo a un professionista','nav:riepilogo','ghost'))+'<p class="fine">È il PGSI, un questionario di screening. Indica un rischio, non è una diagnosi.</p>');
}

// Marking a day, and saying what happened when it was a day with gambling.
function dayCheck(date=day()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>day())date=day();
 const today=day(),v=s.checks?.[date],name=date===today?'oggi':date===Insights.shift(today,-1)?'ieri':dateIt(date,{weekday:'long',day:'numeric',month:'long'});
 openModal('Giornata','Com’è andata '+name+'?','<div class="choices two">'+'<button type="button" class="option" aria-pressed="'+(v==='free')+'" data-act="recordday:free,'+date+'">Senza gioco</button><button type="button" class="option" aria-pressed="'+(v==='played')+'" data-act="recordday:played,'+date+'">Ho giocato</button></div>'+(v?btn('Togli la risposta','recordday:clear,'+date,'textbtn'):''));
}
function recordDay(v){
 const [what,date]=v.split(',');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>day())return;
 const before={...s.checks};s.checks={...s.checks};if(what==='clear')delete s.checks[date];else s.checks[date]=what;save();closeModal();draw();
 if(what==='played'){relapseForm(date);return}
 const d=Insights.days(s);notify(what==='clear'?'Risposta tolta.':d.total===1?'Il primo giorno è segnato.':d.total+' giorni senza gioco, in tutto.',()=>{s.checks=before;save();draw()});
}
const REL={when:[['Mattina',9],['Pomeriggio',15],['Sera',21],['Notte',1]],cost:[['Fino a 20 €',20],['20–50 €',50],['50–200 €',200],['200–500 €',500],['Oltre 500 €',1000],['Non lo so',0]],why:['Volevo rifarmi','Mi annoiavo','Ero sotto pressione','Una notifica o un’offerta','Avevo appena preso i soldi','Ero in compagnia']};
let rel=null;
function relapseForm(date=day()){rel={date};relShow()}
function relShow(){
 const g=(k,list)=>'<div class="chips" role="group">'+list.map((x,i)=>chip('rel:'+k+','+i,Array.isArray(x)?x[0]:x,rel[k]===i)).join('')+'</div>';
 openModal('Ho giocato','Bene che tu l’abbia scritto.','<p class="dialogtext">I giorni che hai già messo da parte restano tuoi. Se ti va, tre tocchi.</p><h3 class="q">Quando?</h3>'+g('when',REL.when)+'<h3 class="q">Quanto è uscito?</h3>'+g('cost',REL.cost)+'<h3 class="q">Cosa c’era prima?</h3>'+g('why',REL.why)+row(btn('Salva','relsave'),btn('Non adesso','close','ghost')));
}
function relSave(){
 const c=REL.cost[rel.cost],w=REL.when[rel.when],y=REL.why[rel.why];s.checks={...s.checks,[rel.date]:'played'};
 log('relapse','Ho giocato',[w&&w[0],c&&c[0],y].filter(Boolean).join(' · '),{date:rel.date,...(w?{hour:w[1]}:{}),...(y?{trigger:y}:{})});draw();
 const heavy=(c&&c[1]>=500)||Insights.high(s);
 openModal('Ho giocato','Adesso, le prossime ore.','<ul class="plain"><li><b>Metti un ostacolo.</b> Un blocco oggi vale più di una promessa.</li><li><b>Non cercare di recuperare.</b> La voglia di rifarsi adesso è al massimo.</li><li><b>Dillo a una persona.</b> Basta: «Ieri ho giocato. Volevo che lo sapessi».</li></ul>'+row(btn('Metti un ostacolo','nav:protezioni'),btn(heavy?'Vedi chi chiamare':'Vedi il mio andamento',heavy?'nav:aiuto':'nav:andamento','ghost')));
}
function personalize(){const p=s.prefs||{};openModal('Profilo','Le tue risposte',formBox('prefs',field('Come vuoi farti chiamare','name',s.nickname,'text','maxlength="40" autocomplete="off"')+choices('Cosa vuoi fare','goal',['Smettere','Ridurre','Capire i miei meccanismi'],p.goal)+field('Quanto ti costa il gioco in un mese, in euro','monthly',s.monthly??'','number','min="0" step="1" inputmode="numeric"')+field('Quando ti viene voglia','risk',p.risk,'text','maxlength="200"'),'Salva')+btn('Rifai le domande dall’inizio','journeyedit','textbtn'))}
function noteDialog(){openModal('Diario','Cosa vuoi ricordare?','<label class="field"><span class="sr">Testo</span><textarea id="thought" maxlength="2000" placeholder="Oggi mi sono accorto che…"></textarea></label>'+row(btn('Salva','savenote')))}

function weekText(){
 const today=day(),from=Insights.shift(today,-6),c=s.checks||{},u=(s.urges||[]).filter(x=>day(new Date(x.at))>=from),w=Object.keys(c).filter(d=>d>=from&&d<=today);
 return 'La mia settimana, '+dateIt(from)+' – '+dateIt(today)+'\nGiorni senza gioco: '+w.filter(d=>c[d]==='free').length+' su '+w.length+' segnati.\nVolte in cui è arrivata la voglia: '+u.length+(u.length?', passata senza giocare: '+u.filter(x=>x.outcome!=='played').length:'')+'.';
}
function shareWeek(){openModal('Condividi','La tua settimana, in tre righe','<p class="dialogtext">Puoi cambiare il testo prima di mandarlo. '+(s.safety?.contact?'Nel tuo piano la persona di fiducia è '+esc(s.safety.contact)+'.':'')+'</p><label class="field"><span class="sr">Testo da condividere</span><textarea id="share-week" rows="5">'+esc(weekText())+'</textarea></label>'+row(btn(navigator.share?'Scegli a chi mandarlo':'Copia il testo','sendweek')))}
async function sendText(text,done='Copiato.'){
 if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(text);notify(done)}catch{notify('La copia automatica è bloccata: seleziona il testo e copialo a mano.')}
}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}

// Quick exit: stop everything, cover the page, move to a neutral site.
function quickExit(){
 const safe=f=>{try{f()}catch{}};
 safe(()=>{unlocked=false});safe(()=>AutoPlay.stop());safe(()=>{if(s.labSession&&!s.labSession.suspended){s.labSession.suspended=Date.now();save()}});
 safe(()=>{document.querySelectorAll('video,audio').forEach(m=>m.pause());RoomSound.reset()});safe(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 safe(()=>{document.title='Nuova scheda';const c=document.createElement('div');c.id='quick-cover';c.innerHTML='<a href="./">Tocca per tornare</a>';document.body.appendChild(c)});
 safe(()=>history.replaceState(null,'','./'));setTimeout(()=>safe(()=>location.replace('https://www.google.com/')),30);
}
