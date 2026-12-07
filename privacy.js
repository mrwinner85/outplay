'use strict';
let unlocked=false,importDraft;
function lockRequired(k){return !!s.pin&&!unlocked&&(s.pin.scope==='App'||k==='diario')}
function renderLock(){
 $('#rail').innerHTML='';$('#top').innerHTML=emergencyTools();
 $('#main').innerHTML=card('Spazio protetto',btn('Inserisci il PIN','pinunlock')+' '+btn('Ho voglia di giocare','impulse','ghost'));
 RoomSound.sync();
}
async function hashPin(pin,salt){const bytes=new TextEncoder(),key=await crypto.subtle.importKey('raw',bytes.encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:120000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')}
function pinDialog(){openModal('Privacy','Sblocca il tuo spazio',formBox('unlock',pinField('PIN','pin'),'Sblocca'))}
const pinField=(label,name)=>field(label,name,'','password','required inputmode="numeric" pattern="[0-9]{4,12}" minlength="4" maxlength="12" autocomplete="off"');
function privacyPanel(){return card('Persona di supporto','<p>'+esc(s.safety?.contact||'Puoi indicare una persona nel piano di sicurezza.')+'</p>'+btn('Prepara il riepilogo settimanale','shareweek'))+card('Privacy e dati','<p>Il PIN protegge l’apertura dell’interfaccia su questo browser. Il file JSON contiene dati personali in chiaro. Conservalo in un luogo privato.</p>'+formBox('setpin',(s.pin?pinField('PIN attuale','old'):'')+pinField('Nuovo PIN (4–12 cifre)','pin')+choices('Proteggi','scope',['App','Diario'],s.pin?.scope),'Salva PIN')+(s.pin?formBox('clearpin',pinField('PIN attuale per disattivare','old'),'Disattiva PIN'):'')+'<div class="buttons">'+btn('Esporta i dati JSON','exportdata','ghost')+'</div>'+formBox('importdata','<label class="field">Ripristina un backup di OUTPLAY<input type="file" name="file" accept=".json,application/json" required></label>'+(s.pin?pinField('PIN per il ripristino','old'):''),'Verifica il backup'))}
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
 delete d.profile.pin;delete d.profile.labSession;return d
}
document.addEventListener('submit',async e=>{
 const mode=e.target.dataset.flow;if(!['setpin','clearpin','unlock','importdata','restore'].includes(mode))return;
 const data=new FormData(e.target);try{
 if(mode!=='restore'&&s.pin&&await hashPin(String(data.get(mode==='unlock'?'pin':'old')),s.pin.salt)!==s.pin.hash){notify('PIN errato.');return}
 if(mode==='unlock'){unlocked=true;closeModal();draw();return}
 if(mode==='setpin'){const salt=crypto.randomUUID();s.pin={scope:data.get('scope'),salt,hash:await hashPin(data.get('pin'),salt)};unlocked=false;save();draw();notify('PIN attivato.');return}
 if(mode==='clearpin'){delete s.pin;unlocked=false;save();draw();return}
 if(mode==='importdata'){const file=data.get('file');if(file.size>10e6)throw Error('File troppo grande.');importDraft=validateBackup(JSON.parse(await file.text()));openModal('Ripristino','Sostituire i dati su questo dispositivo?',formBox('restore','<p>Il backup contiene '+importDraft.profile.entries.length+' voci del diario e '+importDraft.ledger.rows.length+' giocate. Il ripristino sostituisce i dati attuali e mantiene il tuo PIN.</p>','Conferma ripristino'));return}
 if(!importDraft)return;
 const values=[[key,JSON.stringify({...initial(),...importDraft.profile,pin:s.pin})],[ledgerKey,JSON.stringify(importDraft.ledger)],['radura.suono.v1',JSON.stringify(importDraft.sound||{enabled:false})]];const previous=values.map(([k])=>localStorage.getItem(k));try{values.forEach(([k,v])=>localStorage.setItem(k,v))}catch(err){values.forEach(([k],i)=>previous[i]===null?localStorage.removeItem(k):localStorage.setItem(k,previous[i]));throw err}location.reload()
 }catch(err){notify('Operazione non completata. '+err.message)}
});
