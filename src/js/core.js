'use strict';
// Core: state, escaping, icons, dialogs. Loaded before everything else.
const paths={
 home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',lab:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5"/>',
 path:'<path d="M4 18V6M4 18h16M7 14l4-5 3 3 5-7"/>',shield:'<path d="M12 3.5 19.5 6v6c0 4.500-3.200 7-7.500 8.500C7.700 19 4.500 16.500 4.500 12V6z"/>',
 book:'<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zm0 0V20"/>',money:'<path d="M3.500 7h17v11h-17z"/><circle cx="12" cy="12.500" r="2.500"/><path d="M6.500 10v5M17.500 10v5"/>',
 person:'<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500c.500-4.500 3.500-6.500 7.500-6.500s7 2 7.500 6.500"/>',people:'<circle cx="9" cy="8.500" r="3.300"/><path d="M2.500 19.500c.400-4 3-5.800 6.500-5.800s6.100 1.800 6.500 5.800M15 5.500a3.300 3.300 0 0 1 0 6M17.500 14.200c2.400.700 3.700 2.500 4 5.300"/>',
 help:'<path d="M5 4.500h4l1.500 4.500-2.300 1.600a11 11 0 0 0 5.200 5.200L15 13.500l4.500 1.500v4c-8.500 1-15.500-6-14.500-14.500z"/>',menu:'<path d="M4 8h16M4 16h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',search:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
 exit:'<path d="M10 4.500H5v15h5M14 8l4 4-4 4M18 12H9"/>',lock:'<path d="M6 10.500h12v9H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',check:'<path d="m5 12.500 4.500 4.500L19 7"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',trash:'<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 12.500h8L17 7"/>',
 journal:'<path d="M6 3.500h13v17H6zM9.500 3.500v17M12.500 8H16M12.500 11.500H16"/>',leaf:'<path d="M5 19C4 10 10 4.500 20 4c0 10-5.500 16-15 15zm0 0 8-8"/>',hand:'<path d="M3 13c2.500-6 5-6 7.500 0s5 6 7.500 0c.800-2 1.700-3.300 3-4"/>',wind:'<path d="M3 13c2.500-6 5-6 7.500 0s5 6 7.500 0"/>',news:'<path d="M4 5h16v14H4zM7.500 9h9M7.500 12.500h9M7.500 16h5"/>'};
const ic=k=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">'+(paths[k]||'')+'</svg>';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=q=>document.querySelector(q),key='radura.v1';
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const initial=()=>({profile:null,entries:[],ex:{},lessons:{},limit:true,quiet:false,start:'21:00',end:'07:00',remind:false,remTime:'18:00',until:0,lastReminder:'',urges:[],barriers:{},checks:{}});
function read(){try{const v=Object.assign(initial(),JSON.parse(localStorage.getItem(key))||{});if(!Array.isArray(v.urges))v.urges=[];if(!Array.isArray(v.entries))v.entries=[];return v}catch{return initial()}}
let s=read(),page='oggi',lastDate=day(),toastTimer,saveFailed=false;
function save(){try{localStorage.setItem(key,JSON.stringify(s));saveFailed=false}catch{if(!saveFailed)notify('Lo spazio di questo browser è pieno o bloccato: i dati restano solo finché la pagina è aperta.');saveFailed=true}}
// Toast with an optional undo.
let undoFn=null;
function notify(msg,undo){const t=$('#toast');clearTimeout(toastTimer);undoFn=undo||null;
 t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button" data-act="undo">Annulla</button>':'');t.classList.add('on');
 toastTimer=setTimeout(()=>{t.classList.remove('on');undoFn=null;setTimeout(()=>{if(!t.classList.contains('on'))t.textContent=''},260)},undo?7000:4500)}
const btn=(label,fn,cls='primary',extra='')=>'<button type="button" class="'+cls+'" data-act="'+fn+'"'+(extra?' '+extra:'')+'>'+label+'</button>';
const primary=btn;
const card=(title,body)=>'<section class="support-card"><h2>'+title+'</h2>'+body+'</section>';
const field=(label,name,value='',type='text',extra='')=>'<label class="field"><span>'+label+'</span><input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const area=(label,name,value='',required=false)=>'<label class="field"><span>'+label+'</span><textarea name="'+name+'" maxlength="1500" '+(required?'required':'')+'>'+esc(value)+'</textarea></label>';
const choices=(label,name,items,current)=>'<label class="field"><span>'+label+'</span><select name="'+name+'">'+items.map(v=>'<option '+(String(v)===String(current)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const formBox=(id,body,label)=>'<form data-flow="'+id+'">'+body+'<button class="primary">'+label+'</button></form>';
function log(type,title,note='',more={}){s.entries.unshift({at:Date.now(),date:day(),type,title,note,...more});save()}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const pages={oggi:['Oggi','home'],laboratorio:['Laboratorio','lab'],capitoli:['Impara','book'],andamento:['Andamento','path'],soldi:['Soldi','money'],protezioni:['Difese','shield'],famiglia:['Per chi sta accanto','people'],aiuto:['Aiuto','help'],profilo:['Profilo e dati','person'],riepilogo:['Riepilogo','journal'],roulette:['Roulette','lab'],slot:['Slot','lab'],blackjack:['Blackjack','lab'],baccarat:['Baccarat','lab']};
const alias={articoli:'capitoli',esercizi:'capitoli',diario:'andamento',mappa:'andamento'};
function openModal(label,title,body){
 Theatre.stopAuto();cancelExperiment();clearRoundNotice();
 const dlg=$('#dialog');dlg.classList.remove('is-closing');
 $('#modal').innerHTML='<div class="modalhead"><span class="eyebrow">'+label+'</span>'+btn(ic('close'),'close','x')+'</div><h2 id="modal-title" tabindex="-1">'+title+'</h2>'+body;
 dlg.setAttribute('aria-labelledby','modal-title');$('#modal .x').setAttribute('aria-label','Chiudi');
 if(!['Contatti','Aiuto'].includes(label))$('#modal').insertAdjacentHTML('beforeend','<div class="modal-safety">'+btn('Aiuto subito','urgentbox','textbtn')+btn('Uscita rapida','quick','textbtn')+'</div>');
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;RoomSound.sync();$('#modal-title').focus({preventScroll:true});
}
function closeModal(){cancelExperiment();const d=$('#dialog');if(d.open)d.close()}
