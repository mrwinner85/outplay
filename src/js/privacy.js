'use strict';
let unlocked=false,importDraft;
function lockRequired(k){return !!s.pin&&!unlocked&&(s.pin.scope==='App'||k==='diario')}
function renderLock(){
 $('#rail').innerHTML='';$('#tabs').innerHTML='';$('#top').innerHTML=emergencyTools();document.title='OUTPLAY';
 $('#main').innerHTML='<div class="o o-gate"><h1>Serve il codice.</h1>'+row(btn('Inserisci il codice','pinunlock'),btn('Ho voglia di giocare','impulse','ghost'))+'</div>';
 RoomSound.sync();
}
async function hashPin(pin,salt){const bytes=new TextEncoder(),key=await crypto.subtle.importKey('raw',bytes.encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:120000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')}
function pinDialog(){openModal('Codice','Inserisci il codice',formBox('unlock',pinField('Codice','pin'),'Apri'))}
const pinField=(label,name)=>field(label,name,'','password','required inputmode="numeric" pattern="[0-9]{4,12}" minlength="4" maxlength="12" autocomplete="off"');
const Privacy={
 pinPanel:()=>'<p class="say">'+(s.pin?'Attivo su '+(s.pin.scope==='App'?'tutta l’app':'il diario')+'.':'Utile se il telefono lo usa anche qualcun altro.')+'</p><details class="more"><summary>'+(s.pin?'Cambia o togli il codice':'Imposta un codice')+'</summary>'+formBox('setpin',(s.pin?pinField('Codice attuale','old'):'')+pinField('Nuovo codice, da 4 a 12 cifre','pin')+'<label class="field"><span>Cosa chiude</span><select name="scope"><option value="App">Tutta l’app</option><option value="Diario" '+(s.pin?.scope==='Diario'?'selected':'')+'>Solo il diario</option></select></label>','Salva il codice')+(s.pin?formBox('clearpin',pinField('Codice attuale','old'),'Togli il codice'):'')+'<p class="fine">Se lo dimentichi non possiamo recuperarlo: dovrai cancellare i dati del sito dal browser. Ferma gli sguardi, non chi sa usare un computer.</p></details>',
 dataPanel:()=>row(btn('Esporta una copia','exportdata','ghost'),btn('Cancella tutto','confirmdelete','textbtn danger'))+'<details class="more"><summary>Ripristina una copia</summary>'+formBox('importdata','<label class="field"><span>Il file esportato da OUTPLAY</span><input type="file" name="file" accept=".json,application/json" required></label>'+(s.pin?pinField('Codice','old'):''),'Controlla il file')+'</details><p class="fine">La copia contiene il tuo diario in chiaro: tienila in un posto tuo.</p>'
};
function exportData(){
 if(s.pin&&!unlocked){pinDialog();return}
 const profile={...s};delete profile.pin;delete profile.labSession;
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'outplay-1',profile,ledger:ledger(),sound:JSON.parse(localStorage.getItem('radura.suono.v1')||'null')})],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='outplay-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function validateBackup(d){
 if(!d||d.format!=='outplay-1'||!Array.isArray(d.profile?.entries)||!Array.isArray(d.ledger?.rows))throw Error('Formato non riconosciuto.');
 const safeKeys=obj=>{if(!obj||typeof obj!=='object')return;for(const [k,v] of Object.entries(obj)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Campo non valido.');safeKeys(v)}};
 safeKeys(d);
 const numeric=(v)=>Number.isFinite(v)&&v>=0;
 if(d.profile.profile!=null&&(!Array.isArray(d.profile.profile)||d.profile.profile.length!==4||d.profile.profile.some((v,i)=>!Number.isInteger(v)||v<0||v>=(i===3?2:4))))throw Error('Preferenze non valide.');
 for(const [k,v] of Object.entries(d.profile)){if(['quiet','limit','remind','adult'].includes(k)&&typeof v!=='boolean')throw Error('Preferenza non valida.');if(['remTime','start','end'].includes(k)&&!/^\d\d:\d\d$/.test(v))throw Error('Orario non valido.')}
 if(!d.profile.entries.every(e=>e&&typeof e.title==='string'&&typeof e.note==='string'&&numeric(e.at)))throw Error('Diario non valido.');
 const inspect=x=>{if(typeof x==='string'&&/[<>"&]/.test(x))throw Error('Registro con caratteri non validi.');if(x&&typeof x==='object')Object.values(x).forEach(inspect)};
 inspect({...d.ledger,credits:(d.ledger.credits||[]).map(({emotion,...credit})=>credit)});
 if(d.sound!=null){if(typeof d.sound.enabled!=='boolean'||![d.sound.room,d.sound.fx].every(n=>Number.isFinite(n)&&n>=0&&n<=100))throw Error('Audio non valido.');d.sound={enabled:d.sound.enabled,room:d.sound.room,fx:d.sound.fx}}
 if(d.ledger.credits?.some(x=>!numeric(x.at)||!numeric(x.amount)))throw Error('Crediti non validi.');
 for(const r of d.ledger.rows){if(!/^[a-zA-Z0-9-]+$/.test(r.id)||!Object.hasOwn(gameNames,r.game)||!numeric(r.stake)||!numeric(r.returned)||!numeric(r.time)||typeof r.id!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('Registro non valido.')}
 for(const k of ['pgsi','debts'])if(d.profile[k]&&!Array.isArray(d.profile[k]))throw Error('Profilo non valido.');
 if(d.profile.pgsi?.some(x=>!numeric(x.at)||!Number.isInteger(x.score)||x.score<0||x.score>27)||d.profile.debts?.some(x=>!numeric(x.amount)||![1,2,3].includes(x.rank)))throw Error('Dati numerici non validi.');
 if(d.profile.chapter!=null&&(!Number.isInteger(d.profile.chapter)||d.profile.chapter<0||d.profile.chapter>10))throw Error('Percorso non valido.');
 const text=(x,n)=>x==null||(typeof x==='string'&&x.length<=n),hour24=a=>Array.isArray(a)&&a.length===24&&a.every(numeric);
 const P=d.profile;
 if(P.urges!=null&&(!Array.isArray(P.urges)||P.urges.some(u=>!u||!/^[a-zA-Z0-9-]{1,60}$/.test(u.id)||!numeric(u.at)||!['passed','still','played'].includes(u.outcome)||!text(u.trigger,60)||!Array.isArray(u.points)||u.points.some(q=>!numeric(q.m)||!numeric(q.v)||q.v>10)||[u.start,u.end].some(n=>n!=null&&!(numeric(n)&&n<=10)))))throw Error('Voglie non valide.');
 if(P.barriers!=null&&(typeof P.barriers!=='object'||Object.values(P.barriers).some(x=>!numeric(x))))throw Error('Difese non valide.');
 if(P.checks!=null&&Object.entries(P.checks).some(([k,x])=>!/^\d{4}-\d{2}-\d{2}$/.test(k)||!['free','played'].includes(x)))throw Error('Giorni non validi.');
 if(P.statement!=null&&(!numeric(P.statement.monthly)||typeof P.statement.months!=='object'||!P.statement.months||Object.entries(P.statement.months).some(([k,x])=>!/^\d{4}-\d{2}$/.test(k)||!numeric(x?.out)||!numeric(x?.back))||(P.statement.hours!=null&&!hour24(P.statement.hours))))throw Error('Estratto conto non valido.');
 if(P.goal!=null&&(!text(P.goal.name,120)||!numeric(P.goal.price)))throw Error('Obiettivo non valido.');
 if([P.monthly,P.hourly].some(x=>x!=null&&!numeric(x)))throw Error('Importi non validi.');
 delete P.urgeLive;delete P.pin;delete P.labSession;return d
}
document.addEventListener('submit',async e=>{
 const mode=e.target.dataset.flow;if(!['setpin','clearpin','unlock','importdata','restore'].includes(mode))return;
 const data=new FormData(e.target);try{
 if(mode!=='restore'&&s.pin&&await hashPin(String(data.get(mode==='unlock'?'pin':'old')),s.pin.salt)!==s.pin.hash){notify('Codice sbagliato.');return}
 if(mode==='unlock'){unlocked=true;closeModal();draw();return}
 if(mode==='setpin'){const salt=crypto.randomUUID();s.pin={scope:data.get('scope'),salt,hash:await hashPin(data.get('pin'),salt)};unlocked=false;save();draw();notify('Codice attivo.');return}
 if(mode==='clearpin'){delete s.pin;unlocked=false;save();draw();return}
 if(mode==='importdata'){const file=data.get('file');if(file.size>10e6)throw Error('File troppo grande.');importDraft=validateBackup(JSON.parse(await file.text()));openModal('Ripristino','Sostituire i dati di adesso?',formBox('restore','<p class="dialogtext">La copia contiene '+importDraft.profile.entries.length+' voci del diario e '+importDraft.ledger.rows.length+' giocate simulate. Prende il posto di quello che c’è adesso. Il codice resta.</p>','Sostituisci'));return}
 if(!importDraft)return;
 const values=[[key,JSON.stringify({...initial(),...importDraft.profile,pin:s.pin})],[ledgerKey,JSON.stringify(importDraft.ledger)],['radura.suono.v1',JSON.stringify(importDraft.sound||{enabled:false})]];const previous=values.map(([k])=>localStorage.getItem(k));try{values.forEach(([k,v])=>localStorage.setItem(k,v))}catch(err){values.forEach(([k],i)=>previous[i]===null?localStorage.removeItem(k):localStorage.setItem(k,previous[i]));throw err}location.reload()
 }catch(err){notify('Non ha funzionato. '+err.message)}
});
