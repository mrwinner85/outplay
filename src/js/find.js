'use strict';
// Find: one box for pages, chapters, readings, games, actions and diary.
const Find=(()=>{
 let list=[],at=0;
 const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function index(){
  const P=[['Oggi','nav:oggi','home inizio'],['Laboratorio','nav:laboratorio','giochi simulatore tavoli'],['Impara','nav:capitoli','capitoli trucchi lezioni'],['Andamento','nav:andamento','statistiche giorni progressi mappa'],['Soldi','nav:soldi','spesa costo'],['Difese','nav:protezioni','protezioni blocco'],['Per chi sta accanto','nav:famiglia','familiari famiglia genitori partner figlio'],['Aiuto','nav:aiuto','telefono numero serd contatti emergenza'],['Profilo e dati','nav:profilo','privacy backup pin esporta cancella'],['Riepilogo da stampare','nav:riepilogo','pdf medico serd terapeuta']].map(x=>['Pagina',...x]);
  const A=[['Ho voglia di giocare','impulse','impulso craving timer attesa'],['Ho giocato con soldi veri','relapse','ricaduta perso'],['Segna la giornata','daycheck:'+day(),'check giorno'],['Scrivi nel diario','write','nota pensiero'],['Carica l’estratto conto','nav:estratto','banca csv excel spesa'],['Quel bonus conviene?','nav:bonus','offerta benvenuto rollover'],['Scrivi il piano','plan','sicurezza'],['Manda la settimana a una persona','shareweek','condividi'],['Uscita rapida','quick','nascondi esci']].map(x=>['Azione',...x]);
  const B=Defend.LIST.map(x=>['Difesa',x[1],'barrier:'+x[0],x[2]+(x[0]==='adm'?' autoescludersi spid':'')]);
  const C=chapters.map((c,i)=>['Capitolo',c[0],'lesson:'+i,c[1]]),D=Articles.list.map(a=>['Lettura',a.title,'art:'+a.id,a.lead+' '+a.tag]),E=exList.map((x,i)=>['Esercizio',x.name,'ex:'+i,x.desc]);
  const G=Object.entries(gameNames).map(([k,n])=>['Gioco',n,'table:'+k,'']);
  const J=lockRequired('diario')?[]:s.entries.slice(0,400).map(e=>['Diario',e.title+(e.note?': '+e.note.slice(0,80):''),'nav:diario',e.note]);
  return [...P,...A,...B,...C,...D,...E,...G,...J].map(x=>({k:x[0],t:x[1],a:x[2],n:norm(x[1]),q:norm(x[1]+' '+x[3])}));
 }
 let all=[];
 function results(q){const w=norm(q).split(/\s+/).filter(Boolean);if(!w.length)return all.filter(x=>x.k==='Azione').slice(0,7);return all.map(x=>{let v=0;for(const t of w){if(x.n.startsWith(t))v+=4;else if((' '+x.n).includes(' '+t))v+=3;else if((' '+x.q).includes(' '+t))v+=1.5;else if(t.length>3&&x.q.includes(t))v+=.7;else return null}return {x,v}}).filter(Boolean).sort((a,b)=>b.v-a.v).slice(0,8).map(r=>r.x)}
 function paint(){const q=$('#find-q').value;list=results(q);at=Math.min(at,Math.max(0,list.length-1));$('#find-l').innerHTML=list.length?list.map((x,i)=>'<li id="f'+i+'" role="option" aria-selected="'+(i===at)+'" data-i="'+i+'"><span>'+esc(x.t)+'</span><small>'+x.k+'</small></li>').join(''):'<li class="none">Niente per «'+esc(q)+'». Prova con «banca», «bonus» o «telefono».</li>';$('#find-q').setAttribute('aria-activedescendant',list.length?'f'+at:'');$('#find-n').textContent=list.length+' risultati'}
 function open(){all=index();at=0;const d=$('#find');d.innerHTML='<div class="find-h">'+ic('search')+'<input id="find-q" type="search" placeholder="Cerca un trucco, una difesa, un numero…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="find-l" aria-label="Cerca in OUTPLAY">'+btn(ic('close')+'<span class="sr">Chiudi</span>','findclose','iconbtn')+'</div><ul id="find-l" role="listbox" aria-label="Risultati"></ul><p class="sr" id="find-n" aria-live="polite"></p>';if(!d.open)d.showModal();paint();$('#find-q').focus()}
 function run(i){const x=list[i];if(!x)return;$('#find').close();handler(x.a)}
 document.addEventListener('input',e=>{if(e.target.id==='find-q'){at=0;paint()}});
 document.addEventListener('keydown',e=>{
  if($('#find')?.open){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.length){at=(at+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;paint();$('#f'+at)?.scrollIntoView({block:'nearest'})}}if(e.key==='Enter'){e.preventDefault();run(at)}return}
  if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!document.querySelector('dialog[open]')&&!e.target.closest?.('input,textarea,select')&&!isGame(page)&&!lockRequired(page)){e.preventDefault();open()}
 });
 document.addEventListener('click',e=>{const li=e.target.closest?.('#find-l li[data-i]');if(li)run(+li.dataset.i);else if(e.target.id==='find')$('#find').close()});
 return {open,results(q){all=index();return results(q)}};
})();
// The introduction video.
const Onboard=(()=>{
 function open(first){
  s.introVideoSeen=true;save();
  openModal('Video','Come funziona OUTPLAY','<div class="ob-player"><video src="media/outplay-intro.mp4?v=3" poster="media/outplay-intro.webp" controls autoplay playsinline preload="metadata"></video></div>'+(first?row(btn('Comincia','introstart')):''));$('#dialog').classList.add('ob-wide');
 }
 function action(a){if(a==='introvideo'){open(!known());return true}if(a==='introstart'){closeModal();ProfileJourney.begin();return true}return false}
 return {open,action};
})();
