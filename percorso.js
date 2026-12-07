'use strict';

function welcome() {
 openModal('Benvenuto in OUTPLAY', 'Costruisci il tuo percorso', `
  <div class="journey-intro"><p>Parti da una situazione in cui vorresti riuscire a fermarti. OUTPLAY ti aiuta a preparare una risposta da usare proprio in quel momento.</p>
  <ol><li><b>Crea il tuo profilo</b><span>Scegli cosa affrontare, quando arriva la voglia e quali protezioni attivare.</span></li>
  <li><b>Prova un esercizio</b><span>Osserva l’impulso, prova una pausa e annota cosa cambia.</span></li>
  <li><b>Segna i tuoi giorni</b><span>Registra le giornate senza gioco con soldi veri. Il laboratorio simulato è facoltativo.</span></li></ol></div>
  <div class="buttons">`+btn('Crea il profilo personale','register')+btn('Esplora prima','skipintro','ghost')+'</div>');
}

function registerProfile() {
 openModal('Profilo personale','Come vuoi farti chiamare?',`
 <form id="register-local"><label class="field">Nome o pseudonimo (facoltativo)
 <input id="nickname" maxlength="40" autocomplete="off" value="`+esc(s.nickname||'')+`"></label>
 <p class="dialogtext">Le quattro domande successive servono a scegliere il primo esercizio e le fasce protette. Il profilo, le risposte e il diario vengono conservati in questo browser. Chi usa lo stesso profilo del browser può leggerli.</p>
 <button class="primary">Inizia le quattro domande</button></form>`);
}

const milestones=[1,3,7,14,30,60,90,180,365];
function blockSetup(){
 return '<section class="journey-panel"><div class="eyebrow">Protezione del browser</div><h2>Prepara il blocco dei siti</h2><p>Su Chrome o Edge per computer, scarica l’estensione OUTPLAY e apri le sue opzioni. Puoi copiare qui una lista iniziale oppure inserire direttamente i domini che vuoi bloccare.</p><label class="field">Un dominio per riga<textarea id="block-list" rows="3" placeholder="esempio.it"></textarea></label><div class="buttons">'+btn('Copia la lista','copyblocks','ghost')+'<a class="primary" href="outplay-blocco.zip" download>Scarica il blocco siti</a></div><p class="note">Il blocco si attiva quando salvi la lista nelle opzioni dell’estensione. Le istruzioni di installazione sono riportate sotto.</p></section>';
}
function streaks(checks,today) {
 const dates=Object.keys(checks).filter(key=>checks[key]==='free'&&key<=today).sort();
 let last=-Infinity,run=0,best=0;
 for(const date of dates){
  const index=Date.parse(date)/86400000;
  run=index===last+1?run+1:1;
  best=Math.max(best,run);
  last=index;
 }
 const now=Date.parse(today)/86400000;
 return {current:last===now||(last===now-1&&!checks[today])?run:0,best};
}
function progressPanel(){
 const checks=s.checks||{},today=day(),{current,best}=streaks(checks,today);
 const badges=milestones.map(n=>`<li class="${best>=n?'earned':''}"><b>${best>=n?'✓':'◇'} ${n}</b><span>${n===1?'giorno':'giorni'}</span><small>${best>=n?'Raggiunto':'Da raggiungere'}</small></li>`).join('');
 const mem=s.entries.find(e=>e.type==='bankruptcy');
 return `<section class="journey-panel"><div class="eyebrow">Il mio percorso</div><h1>${s.nickname?esc(s.nickname)+', il tuo percorso':'I tuoi giorni senza gioco'}</h1>
 <p>Quanti giorni consecutivi hai trascorso senza puntare soldi veri?</p>
 <div class="streak"><strong>${current}</strong><span>${current===1?'giorno confermato':'giorni confermati'}<br>Serie più lunga · ${best}<br>Totale senza gioco · ${freeDays()} giorni</span></div>
 <div class="buttons">`+btn(checks[today]?'Aggiorna il check-in':'Registra una giornata','daycheck')+btn('Apri le protezioni','nav:protezioni','ghost')+`</div>
 ${careBadges()}<ul class="badges" aria-label="Traguardi personali">${badges}</ul>
 ${mem?'<p class="detail"><b>Il promemoria che hai scelto</b><br>'+esc(mem.note)+'</p>':''}</section>`;
}
function dayCheck(){
 const today=day();
 openModal('Giornate confermate','Com’è andata questa giornata?',`
 <p class="dialogtext">Puoi aggiornare la risposta e recuperare un giorno passato. Una giornata di gioco può aiutarti a riconoscere le situazioni in cui serve sostegno.</p>
 <label class="field">Giorno<input id="check-date" type="date" required value="${today}" max="${today}"></label>
 <p id="day-status" aria-live="polite"></p><div class="buttons">`+btn('Senza gioco con soldi veri','recordday:free')+btn('Ho giocato','recordday:played','ghost')+'</div>');
 showDayStatus();
}
function showDayStatus(){
 const answer=s.checks?.[$('#check-date').value];
 $('#day-status').textContent=answer==='free'?'Registrato come giorno senza gioco.':answer==='played'?'Registrato come giorno con gioco.':'Giornata da registrare.';
}
function bankruptNote(row){
 return '<section class="loss-note"><b>Credito virtuale esaurito · 0 €</b><p>Il saldo della giornata è arrivato a zero. Con un gioco a vantaggio del banco, continuare a puntare espone ripetutamente il credito alla perdita. Una nuova puntata per recuperare comporta lo stesso rischio.</p>'+btn('Scrivi cosa vuoi ricordare','remember:'+row.id,'ghost')+'</section>';
}
function emptyTable(row){
 return '<section class="journey-panel"><h2>Bancarotta simulata</h2>'+bankruptNote(row)+btn('Rifletti e ricarica 100 € virtuali','refill','ghost')+'<div class="buttons">'+btn('Rivedi il resoconto','report:'+row.id,'ghost')+btn('Vai al mio percorso','nav:oggi')+'</div></section>';
}

function impulseLab(){
 return '<section class="journey-panel"><div class="eyebrow">Esercizio guidato</div><h2>Osserva la voglia di giocare</h2><p>Un suono o una notifica associati al gioco possono far anticipare una ricompensa. Prova a osservare come cambia la voglia quando metti un po’ di distanza tra il segnale e la tua risposta.</p>'+btn('Misura la voglia','urge:start')+'<details class="note"><summary>Approfondisci</summary><p>Questa attività aiuta a osservare segnali e risposte personali. Per un percorso clinico puoi rivolgerti ai servizi nella sezione Aiuto e contatti.</p><a href="https://www.nice.org.uk/guidance/ng248/chapter/recommendations" target="_blank" rel="noopener noreferrer">Linee guida NICE sul gioco d’azzardo</a></details></section>';
}
let urgeBefore=null;
function urgeForm(after){
 openModal('Segnale e risposta',after?'Quanto è forte adesso?':'Quanto è forte la voglia adesso?',
 '<p class="dialogtext">Scegli da 0 (assente) a 10 (molto forte).</p><label class="field">Intensità<select id="urge-level">'+Array.from({length:11},(_,i)=>'<option '+(i===5?'selected':'')+'>'+i+'</option>').join('')+'</select></label>'+btn(after?'Salva il confronto':'Inizia la pausa',after?'urge:save':'urge:observe'));
}
function planPanel(){
 const selected=s.planInterest;
 return '<section class="journey-panel"><div class="eyebrow">Abbonamenti · anteprima</div><h2>Scegli la periodicità</h2><p>Puoi salvare la formula che preferisci per il futuro abbonamento. Include Laboratorio completo, modalità smontaggio, lezioni, statistiche e mappa dei trigger. Gli acquisti sono chiusi. Impulso, emergenza, contatti, autoesclusione ADM, blocco siti, ricadute e familiari sono sempre gratuiti.</p><div class="plan-grid">'+[['month','Mensile','Ogni mese'],['year','Annuale','Ogni anno']].map(([v,label,term])=>'<button class="plan-option" aria-pressed="'+(v===selected)+'" data-act="plan:'+v+'"><strong>'+label+'</strong><span>'+term+'</span><small>'+(v===selected?'✓ Preferenza salvata':'Salva preferenza')+'</small></button>').join('')+'</div></section><div class="buttons">'+btn('Rivedi la guida iniziale','welcome','ghost')+btn('Modifica profilo e risposte','register','ghost')+'</div>';
}
function percorsoAction(action,value){
 switch(action){
 case 'copyblocks':{
  const list=$('#block-list'),domains=list.value.trim();
  if(!domains){list.focus();notify('Inserisci almeno un dominio.');break}
  if(navigator.clipboard)navigator.clipboard.writeText(domains).then(()=>notify('Lista copiata. Incollala nelle opzioni dell’estensione.')).catch(()=>{list.select();notify('Lista selezionata. Usa il comando Copia.')});
  else {list.select();notify('Lista selezionata. Usa il comando Copia.')}
  break;
 }
 case 'welcome':welcome();break;
 case 'register':registerProfile();break;
 case 'skipintro':s.introduced=true;save();closeModal();go('oggi');break;
 case 'daycheck':dayCheck();break;
 case 'recordday':{
  const date=$('#check-date');
  if(!date.reportValidity()||!['free','played'].includes(value))break;
  const recordedDay=date.value;s.checks={...s.checks,[recordedDay]:value};save();closeModal();draw();
  if(value==='played')relapseForm(recordedDay);
  else notify('Giornata salvata. I tuoi traguardi sono aggiornati.');
  break;
 }
 case 'remember':{
  const row=ledger().rows.find(r=>r.id===value);
  if(!row)break;
  const prior=s.entries.find(e=>e.round===row.id);
  openModal('Il tuo promemoria','Cosa vuoi ricordare di questo momento?',
   '<form id="loss-memory" data-round="'+esc(row.id)+'"><label class="field">Una frase per la prossima volta<textarea required maxlength="500" placeholder="Quando sento di voler recuperare, posso…">'+esc(prior?.note||'')+'</textarea></label><p class="note">La ritroverai nel diario e nella pagina del tuo percorso.</p><button class="primary">Conserva il promemoria</button></form>');
  break;
 }
 case 'plan':if(['month','year'].includes(value)){s.planInterest=value;save();draw();notify('Preferenza salvata. Nessun addebito.')}break;
 case 'urge':
  if(value==='start')urgeForm(false);
  if(value==='observe'){
   urgeBefore=Number($('#urge-level').value);
   openModal('Pausa guidata','Lascia passare qualche respiro','<p class="dialogtext">'+(s.profile?triggers[s.profile[1]]:'Appoggia il telefono e senti i piedi a terra.')+' Osserva dove senti la voglia nel corpo. Quando vuoi, misura di nuovo la sua intensità.</p>'+btn('Misura di nuovo','urge:after'));
  }
  if(value==='after')urgeForm(true);
  if(value==='save'){
   const end=Number($('#urge-level').value);
   const note='Prima '+urgeBefore+'/10 · Dopo '+end+'/10.';
   log('exercise','Osserva la voglia di giocare',note);
   openModal('Esercizio salvato','La tua osservazione','<div class="detail">'+note+'</div><p class="dialogtext">Anche se la voglia è rimasta forte, hai registrato come ti senti e puoi scegliere con calma il prossimo gesto.</p>'+btn('Torna al percorso','nav:oggi'));
  }
  break;
 default:return false;
 }
 return true;
}
document.addEventListener('change',e=>{if(e.target.id==='check-date')showDayStatus()});
document.addEventListener('submit',async e=>{
 const form=e.target;
 if(form.id==='register-local'){
  e.preventDefault();s.nickname=$('#nickname').value.trim();save();startQuiz();
 }
 if(form.id==='loss-memory'){
  e.preventDefault();
  const note=form.querySelector('textarea').value.trim(),id=form.dataset.round;
  if(!note)return;
  const prior=s.entries.find(entry=>entry.round===id);
  if(prior){prior.note=note;save()}else log('bankruptcy','Quando il saldo è arrivato a zero',note,{round:id});
  await acknowledge(id,false);go('oggi');notify('Promemoria salvato nel diario.');
 }
});
