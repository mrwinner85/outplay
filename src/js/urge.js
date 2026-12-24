'use strict';
// Urge: ten minutes to get through a craving. Runs in its own dialog, keeps its
// state in s.urgeLive so a reload or a locked phone does not lose the clock.
const Urge=(()=>{
 const LEN=10*60000,WORDS=['Nessuna','Appena','Leggera','Leggera','Media','Media','Forte','Forte','Molto forte','Molto forte','Fortissima'];
 const IDEAS=['Porta il telefono in un’altra stanza, poi torna qui.','Bevi un bicchiere d’acqua, in piedi, piano.','Esci sul balcone o apri una finestra.','Scrivi a qualcuno una cosa qualunque.','Metti una canzone e ascoltala fino in fondo.','Lava due piatti. Con calma.','Guarda cinque cose blu intorno a te.','Fai le scale, su e giù, una volta.'];
 const TRIG=['Noia','Pressione','Solitudine','Notifica o offerta','Voglia di rifarmi','Soldi appena arrivati','Una discussione','Non lo so'];
 let timer=0,done=null;
 const box=()=>document.getElementById('urge');
 const live=()=>s.urgeLive;
 const mins=()=>(Date.now()-live().at)/60000;
 const clock=()=>{const left=Math.max(0,LEN-(Date.now()-live().at)),t=Math.ceil(left/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
 function plan(){
  const p=s.safety||{},out=[];
  if(p.next)out.push({k:'Il tuo piano',t:p.next});
  if(p.why)out.push({k:'Perché hai detto basta',t:p.why});
  if(p.contact)out.push({k:'Chiama',t:p.contact,tel:p.phone});
  IDEAS.forEach(t=>out.push({k:'Intanto',t}));return out;
 }
 // The curve: minutes on x (0-10), strength on y (0-10).
 function wave(pts,now){
  const W=600,H=150,x=m=>Math.min(10,m)/10*W,y=v=>H-8-v/10*(H-16);if(!pts.length)return '<svg viewBox="0 0 600 150" class="wave" aria-hidden="true"><text class="w-hint" x="0" y="84">Muovi il cursore: la curva si disegna qui.</text><path class="w-base" d="M0 142H600"/></svg>';
  const all=[...pts];if(now!=null)all.push({m:Math.min(10,now),v:pts.at(-1).v});
  let d='M'+x(all[0].m).toFixed(1)+' '+y(all[0].v).toFixed(1);for(let i=1;i<all.length;i++){const a=all[i-1],b=all[i],c=(x(a.m)+x(b.m))/2;d+=' C'+c.toFixed(1)+' '+y(a.v).toFixed(1)+' '+c.toFixed(1)+' '+y(b.v).toFixed(1)+' '+x(b.m).toFixed(1)+' '+y(b.v).toFixed(1)}
  const e=all.at(-1);
  return '<svg viewBox="0 0 600 150" class="wave" role="img" aria-label="Intensità della voglia: da '+pts[0].v+' a '+pts.at(-1).v+' su 10"><path class="w-base" d="M0 142H600"/><path class="w-fill" d="'+d+' L'+x(e.m).toFixed(1)+' 142 L'+x(all[0].m).toFixed(1)+' 142Z"/><path class="w-line" d="'+d+'"/><circle class="w-dot" cx="'+x(e.m).toFixed(1)+'" cy="'+y(e.v).toFixed(1)+'" r="7"/></svg>';
 }
 function ring(){const f=Math.min(1,(Date.now()-live().at)/LEN)*24;return Dial.ring(Array.from({length:24},(_,i)=>i<Math.floor(f)?1:i<f+.001?.45:0),'urge-ring')}
 function step(){const all=plan(),x=all[(live().i||0)%all.length];return '<small>'+x.k+'</small><p>'+esc(x.t)+'</p>'+(x.tel?'<a class="primary" href="tel:'+esc(x.tel.replace(/[^\d+]/g,''))+'">Chiama '+esc(x.t.split(/[\d+]/)[0].trim()||x.tel)+'</a>':'')}
 function open(){
  if(!live()){s.urgeLive={id:crypto.randomUUID(),at:Date.now(),points:[],i:0};save()}
  done=null;const d=box();if($('#dialog').open)closeModal();if(typeof Theatre!=='undefined')Theatre.stopAuto();
  // A clock left running for hours is not a wave any more: ask how it ended.
  if(Date.now()-live().at>LEN*6){render(true);if(!d.open)d.showModal();RoomSound.sync();return}
  render();if(!d.open)d.showModal();RoomSound.sync();d.querySelector('h2').focus({preventScroll:true});clearInterval(timer);timer=setInterval(tick,1000);
 }
 const foot=()=>'<div class="u-foot">'+btn('Chiama qualcuno','urge-help','textbtn')+btn('Uscita rapida','quick','textbtn')+'</div>';
 function render(late){
  const l=live(),d=box();if(late){ask(true);return}
  const v=l.points.at(-1)?.v;
  d.innerHTML='<div class="u-in"><div class="u-clock">'+'<div id="u-ring">'+ring()+'</div><div class="u-time"><b id="u-t" role="timer">'+clock()+'</b></div></div><div class="u-body"><h2 tabindex="-1">Per dieci minuti non devi decidere niente.</h2><label class="u-slide"><span>Quanto è forte adesso? <b id="u-word">'+(v==null?'':WORDS[v])+'</b></span><input id="u-level" type="range" min="0" max="10" step="1" value="'+(v??5)+'" aria-valuetext="'+(v==null?'Non indicata':v+' su 10, '+WORDS[v])+'"></label><div id="u-wave">'+wave(l.points,mins())+'</div><div class="u-step" id="u-step" aria-live="polite">'+step()+'</div><div class="buttons">'+btn('Un’altra idea','urge-idea','ghost')+btn('È finita','urge-end')+'</div>'+foot()+'</div></div>';
  d.setAttribute('aria-label','Voglia di giocare');
 }
 function tick(){
  if(!live()||!box().open||done){clearInterval(timer);return}
  const t=$('#u-t');if(!t)return;t.textContent=clock();$('#u-ring').innerHTML=ring();
  if(live().points.length)$('#u-wave').innerHTML=wave(live().points,mins());
  const sec=Math.floor((Date.now()-live().at)/1000);if(sec%45===0){live().i=(live().i||0)+1;$('#u-step').innerHTML=step()}
  if(Date.now()-live().at>=LEN&&!live().rang){live().rang=1;save();try{navigator.vibrate?.([80,60,80])}catch{}ask()}
 }
 function level(v){
  const l=live();if(!l)return;const m=Math.round(mins()*100)/100,last=l.points.at(-1);
  if(last&&m-last.m<.15&&l.points.length>1)last.v=v;else if(last&&m-last.m<.15)last.v=v;else l.points.push({m:Math.min(60,m),v});
  l.start=l.points[0].v;save();$('#u-word').textContent=WORDS[v];$('#u-level').setAttribute('aria-valuetext',v+' su 10, '+WORDS[v]);$('#u-wave').innerHTML=wave(l.points,mins());
 }
 function ask(late){
  clearInterval(timer);const p=live().points;
  box().innerHTML='<div class="u-in u-ask"><div class="u-body"><h2 tabindex="-1">'+(late?'L’ultima volta non hai chiuso l’attesa. Com’è finita?':Date.now()-live().at>=LEN?'Dieci minuti. Sei ancora qui.':'Com’è andata?')+'</h2>'+(p.length>1?wave(p):'')+'<div class="choices">'+[['passed','È passata'],['still','C’è ancora, ma non ho giocato'],['played','Ho giocato']].map(([k,t])=>'<button type="button" class="option" data-act="urge-out:'+k+'">'+t+'</button>').join('')+'</div>'+(late?'':btn('Torna al timer','urge-back','textbtn'))+foot()+'</div></div>';
  box().querySelector('h2').focus({preventScroll:true});
 }
 function finish(outcome){
  const l=live();if(!l)return;const p=l.points,closed=Date.now();
  const u={id:l.id,at:l.at,closed,outcome,points:p,...(p.length>1?{start:p[0].v,end:p.at(-1).v}:p.length?{start:p[0].v}:{})};
  s.urges=[u,...(s.urges||[])].slice(0,500);delete s.urgeLive;done=u;save();
  if(outcome==='played'){box().close();relapseForm();return}
  const n=Insights.urges(s),big=p.length>1&&p.at(-1).v<p[0].v?'Da '+p[0].v+' a '+p.at(-1).v+'.':outcome==='passed'?'È passata.':'Hai aspettato lo stesso.';
  box().innerHTML='<div class="u-in u-ask"><div class="u-body"><h2 tabindex="-1">'+big+'</h2>'+(p.length>1?wave(p):'')+'<p class="say">'+(outcome==='still'?'C’è ancora, e non hai giocato. Puoi ripartire con altri dieci minuti, quante volte vuoi.':n.passed===1?'È la prima che attraversi qui. Da adesso ogni volta il tuo orologio impara qualcosa.':'È la numero '+n.passed+' che attraversi senza giocare.')+'</p><h3 class="q">Cosa l’ha accesa?</h3><div class="chips">'+TRIG.map((t,i)=>chip('urge-why:'+i,t)).join('')+'</div><div class="buttons">'+(outcome==='still'?btn('Altri dieci minuti','urge-again'):'')+btn('Chiudi','urge-close',outcome==='still'?'ghost':'primary')+'</div>'+foot()+'</div></div>';
  box().querySelector('h2').focus({preventScroll:true});draw();
 }
 function action(a,v){
  if(a==='impulse'){open();return true}
  if(!a.startsWith('urge-'))return false;
  if(a==='urge-idea'&&live()){live().i=(live().i||0)+1;save();const e=$('#u-step');e.innerHTML=step();if(!calm())e.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})}
  if(a==='urge-end'&&live())ask();
  if(a==='urge-back'&&live())open();
  if(a==='urge-out')finish(v);
  if(a==='urge-why'&&done){const u=s.urges.find(x=>x.id===done.id);if(u){u.trigger=u.trigger===TRIG[+v]?undefined:TRIG[+v];save();box().querySelectorAll('.chip').forEach((b,i)=>b.setAttribute('aria-pressed',String(u.trigger===TRIG[i])))}}
  if(a==='urge-again'){done=null;open()}
  if(a==='urge-close'){box().close();draw()}
  if(a==='urge-help')openModal('Aiuto','Chi puoi chiamare adesso',(s.safety?.phone?'<div class="hotlines"><a href="tel:'+esc(s.safety.phone.replace(/[^\d+]/g,''))+'"><b>'+esc(s.safety.contact||'La tua persona')+'</b><span>'+esc(s.safety.phone)+'</span></a></div>':'')+emergencyBox());
  return true;
 }
 document.addEventListener('input',e=>{if(e.target.id==='u-level')level(+e.target.value)});
 document.addEventListener('pointerdown',e=>{if(e.target.id==='u-level'&&live()&&!live().points.length)setTimeout(()=>{if(live()&&!live().points.length)level(+e.target.value)},60)});
 document.addEventListener('close',e=>{if(e.target.id==='urge'){clearInterval(timer);RoomSound.sync();draw()}},true);
 return {open,action,wave,TRIG};
})();
