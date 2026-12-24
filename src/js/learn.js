'use strict';
// Learn: ten chapters, each with something to try. [title, text, question, takeaway]
// The takeaway is also shown at the table once the chapter is done.
const chapters=[
 ['Quella casella verde','La roulette ha 37 numeri e paga come se ne avesse 36. Non serve altro: il banco non bara, aspetta. Sposta il cursore e guarda quanto si tiene, in media, sui soldi che passano dal tavolo.','Quanti soldi hai fatto passare tu, l’ultima volta?','Più soldi passano dal tavolo, più ne restano lì.'],
 ['Il «quasi»','Due simboli uguali e il terzo appena fuori. Ti dice che ci sei vicino, e non è vero. Prova: qui sotto girano mille volte due slot, una dopo un «quasi» e una dopo un giro qualsiasi.','Qual è il «quasi» che ricordi meglio?','Dopo un «quasi» il giro è uguale a tutti gli altri.'],
 ['Mi rifaccio','Cento persone hanno appena perso 50 €. Tutte provano a riprenderli sul rosso, 10 € alla volta, finché li recuperano o ne perdono altri 50.','Che cosa avresti potuto pagare con i soldi messi per recuperare?','Chi prova a rifarsi, il più delle volte, perde il doppio.'],
 ['Raddoppiare','Perdi 1 €, punti 2. Perdi, punti 4. Alla prima vincita sei sopra di 1 €. Sembra infallibile: prova a perdere qualche volta di fila con 100 € in tasca.','Quante volte di fila ti è capitato di perdere?','Rischi 64 € per vincerne 1.'],
 ['Il tempo che sparisce','Premi il pulsante, conta trenta secondi a occhio, poi premi di nuovo.','Quando giochi, cosa potrebbe dirti che ore sono?','Una slot veloce fa un giro ogni 3 secondi. Non lascia il tempo di pensare.'],
 ['Prima c’è sempre qualcosa','La voglia raramente arriva dal nulla. Scegli cosa c’era l’ultima volta e guarda cosa puoi mettere al suo posto.','Che cosa provavi, cinque minuti prima?','Se riconosci il prima, hai cinque minuti in più.'],
 ['Fiche, crediti, euro','Dieci fiche sembrano niente. Traducile in ore del tuo lavoro.','Che cosa costa quanto una tua puntata?','Una fiche da 10 € è un pezzo della tua giornata.'],
 ['Dirlo a qualcuno','Il segreto è la parte più pesante. La prima frase è la più difficile, quindi la prepariamo adesso.','Chi vorresti che lo sapesse?','Una persona che sa vale più di cento promesse.'],
 ['Le tue ore','Ogni volta che segni una voglia, l’orologio impara quando arriva. Ecco cosa sa finora di te.','Che cosa puoi cambiare in quella fascia, questa settimana?','La voglia ha degli orari. Li puoi occupare prima.'],
 ['Al suo posto','Togliere il gioco lascia un buco nelle serate. Riempilo prima che lo faccia lui: scegli una cosa per domani e mettila in calendario.','Con chi ti piacerebbe farla?','Domani sera è già occupata.']
];
const Learn=(()=>{
 const doneAt=i=>s.lessons?.[i];
 const count=()=>chapters.filter((_,i)=>doneAt(i)).length;
 const nextOne=()=>{const i=chapters.findIndex((_,k)=>!doneAt(k));return i<0?0:i};
 const range=(id,label,min,max,step,val,out)=>'<label class="demo-r"><span>'+label+' <b id="'+id+'-o">'+out+'</b></span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>';
 const dots=(n,on)=>'<div class="dots" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<i class="'+(i<on?'on':'')+'" style="--i:'+i+'"></i>').join('')+'</div>';
 const SWAP={'Noia':'Prepara adesso una cosa da dieci minuti che ti piace: un gioco di carte vero, una serie, una corsa. Deve essere già pronta.','Pressione':'La voglia qui è un modo per staccare. Stacca davvero: esci, doccia, telefono in un cassetto.','Solitudine':'Scrivi a una persona una cosa qualunque. Non serve parlarle del gioco.','Notifica o offerta':'Spegni quella notifica adesso, e disiscriviti dalla mail. Ci vogliono due minuti e vale per sempre.','Voglia di rifarmi':'I soldi di ieri sono usciti ieri. Aspetta domani prima di decidere qualunque cosa.','Soldi appena arrivati':'Sposta subito la parte che serve per le spese, prima di aprire qualunque altra cosa.'};
 const demos=[
  ()=>range('d0','Soldi che passano dal tavolo',100,5000,100,1000,'1.000 €')+'<div class="demo-pair"><div><strong id="d0-a">27 €</strong><span>restano alla roulette</span></div><div><strong id="d0-b">50 €</strong><span>restano a una slot online</span></div></div><p class="fine">Media su molte giocate. Slot calcolata al 5%, un valore comune online.</p>',
  ()=>'<div id="d1-o"></div>'+btn('Gira mille volte','demo:near'),
  ()=>'<div id="d2-o">'+dots(100,0)+'</div>'+btn('Falle provare','demo:chase'),
  ()=>'<div id="d3-o" class="ladder"></div>'+row(btn('Perdi ancora','demo:lose'),btn('Ricomincia','demo:reset','ghost')),
  ()=>'<div id="d4-o" class="say">Senza guardare l’orologio.</div>'+btn('Parti','demo:time'),
  ()=>'<div class="chips">'+Object.keys(SWAP).map((k,i)=>chip('demo:swap,'+i,k)).join('')+'</div><p class="say" id="d5-o" aria-live="polite"></p>',
  ()=>'<div class="pair">'+field('Quanto prendi all’ora, netti (€)','hourly',s.hourly||9,'number','id="d6-h" min="1" step="0.5" inputmode="decimal"')+field('Quanto punti a giro (€)','stake',2,'number','id="d6-s" min="0.1" step="0.1" inputmode="decimal"')+'</div><p class="say" id="d6-o" aria-live="polite"></p>',
  ()=>'<div class="chips">'+['Partner','Genitore','Amicizia','Medico'].map((k,i)=>chip('demo:who,'+i,k,i===0)).join('')+'</div><label class="field"><span class="sr">Messaggio</span><textarea id="d7-o" rows="4">'+esc(WHO[0])+'</textarea></label>'+btn('Mandalo o copialo','demo:send','ghost'),
  ()=>{const w=Insights.window2(s);return '<div class="demo-dial">'+Dial.ring(Insights.hours(s).level)+'</div><p class="say">'+(w?'Il peso maggiore è fra le '+w.from+' e le '+w.to+'.':'Ancora niente. La prossima volta che arriva la voglia, tocca «Voglia»: l’ora si segna da sola.')+'</p>'},
  ()=>'<div class="chips">'+['Una cena','Una camminata','Palestra','Un film','Una telefonata lunga'].map((k,i)=>chip('demo:plan,'+i,k,i===1)).join('')+'</div>'+field('Domani alle','at','20:30','time','id="d9-t"')+btn('Mettila in calendario','demo:ics','ghost')];
 const WHO=['Ti devo dire una cosa e mi costa. Sto giocando più di quanto vorrei. Non ti chiedo soldi: ti chiedo di saperlo e di starmi vicino.','Ho bisogno di parlarti di una cosa. Il gioco mi è scappato di mano. Sto facendo qualcosa per fermarmi e vorrei che lo sapessi.','Senti, una cosa seria: sto provando a smettere di giocare. Se una sera ti scrivo una cosa qualunque, rispondimi.','Buongiorno, vorrei parlarle di un problema con il gioco d’azzardo e capire a quale servizio posso rivolgermi.'];
 let lose=0,t0=0,plan=1;
 function open(i){
  const c=chapters[i];if(!c)return;lose=0;t0=0;plan=1;
  openModal('Capitolo '+(i+1)+' di 10',c[0],'<p class="dialogtext">'+c[1]+'</p><div class="demo" data-demo="'+i+'">'+demos[i]()+'</div><details class="more"><summary>'+c[2]+' <small>Se vuoi, scrivilo</small></summary><textarea id="lesson-note" maxlength="1500" aria-label="'+esc(c[2])+'">'+esc(s.chapterNotes?.[i])+'</textarea></details>'+row(btn('Capitolo letto','lessondone:'+i,/class="primary"/.test(demos[i]())?'ghost':'primary')));
  if(i===3)ladder();if(i===6)work();
 }
 function finish(i){
  const note=($('#lesson-note')?.value||'').trim(),first=!doneAt(i);s.lessons={...s.lessons,[i]:doneAt(i)||Date.now()};
  if(note&&note!==s.chapterNotes?.[i]){s.chapterNotes={...s.chapterNotes,[i]:note};log('chapter','Capitolo · '+chapters[i][0],note)}
  let n=0;while(doneAt(n))n++;s.chapter=Math.max(s.chapter||0,Math.min(10,n));save();draw();
  const k=chapters.findIndex((_,x)=>!doneAt(x));
  openModal('Capitolo '+(i+1),'Da portare via','<p class="say">'+chapters[i][3]+'</p>'+row(k>=0?btn('Avanti: '+chapters[k][0],'lesson:'+k):'',btn('Chiudi','close',k>=0?'ghost':'primary')));
  if(first&&count()===10)notify('Li hai smontati tutti e dieci.');
 }
 function ladder(){
  let cash=100;const rows=[];for(let i=0;i<=lose;i++){const st=2**i,broke=st>cash;rows.push('<li class="'+(broke?'broke':i<lose?'lost':'now')+'"><span>'+(i<lose?'Persa':broke?'Servirebbero':'Prossima puntata')+'</span><b>'+st+' €</b></li>');if(broke)break;if(i<lose)cash-=st}
  const broke=2**lose>cash;$('#d3-o').innerHTML='<ol>'+rows.join('')+'</ol><p class="say">'+(broke?'In tasca hai '+cash+' €. Hai perso '+(100-cash)+' € per provare a vincerne 1.':'In tasca hai '+cash+' €.')+'</p>';
  const b=document.querySelector('[data-act="demo:lose"]');if(b)b.disabled=broke;
 }
 function work(){const h=Number($('#d6-h').value),st=Number($('#d6-s').value);if(!(h>0&&st>0)){$('#d6-o').textContent='';return}s.hourly=h;save();const m=st*60/h;$('#d6-o').innerHTML='Ogni giro vale <b>'+(m<1?'meno di un minuto':Math.round(m)+(Math.round(m)===1?' minuto':' minuti'))+'</b> di lavoro. Cento giri, '+(m*100/60).toLocaleString('it-IT',{maximumFractionDigits:m<6?1:0})+' ore.'}
 function demo(v){
  const [k,n]=v.split(','),i=+n;
  if(k==='near'){
   const r=()=>Math.floor(Math.random()*6),win=()=>{const a=r();return a===r()&&a===r()};let a=0,b=0;for(let j=0;j<1000;j++){a+=win();b+=win()}
   $('#d1-o').innerHTML='<div class="demo-pair"><div><strong>'+a+'</strong><span>tris su 1.000 giri dopo un «quasi»</span></div><div><strong>'+b+'</strong><span>tris su 1.000 giri dopo una perdita qualsiasi</span></div></div><p class="fine">Giri veri, estratti adesso. In media sono 28 da entrambe le parti.</p>';
  }
  if(k==='chase'){let ok=0;for(let j=0;j<100;j++){let x=0;while(Math.abs(x)<50)x+=Math.random()<18/37?10:-10;ok+=x>0}$('#d2-o').innerHTML=dots(100,ok)+'<p class="say"><b>'+ok+'</b> hanno ripreso i loro 50 €. <b>'+(100-ok)+'</b> adesso ne hanno persi 100.</p>'}
  if(k==='lose'){lose++;ladder()}if(k==='reset'){lose=0;ladder()}
  if(k==='time'){const b=document.querySelector('[data-act="demo:time"]');if(!t0){t0=performance.now();b.textContent='Sono passati 30 secondi';$('#d4-o').textContent='Conta…'}else{const sec=(performance.now()-t0)/1000;t0=0;b.textContent='Riprova';$('#d4-o').innerHTML='Erano <b>'+Math.round(sec)+' secondi</b>. In quel tempo una slot veloce fa '+Math.max(1,Math.round(sec/3))+' giri.'}}
  if(k==='swap'){document.querySelectorAll('.demo .chip').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));$('#d5-o').textContent=Object.values(SWAP)[i]}
  if(k==='who'){document.querySelectorAll('.demo .chip').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));$('#d7-o').value=WHO[i]}
  if(k==='send')void sendText($('#d7-o').value,'Messaggio copiato.');
  if(k==='plan'){plan=i;document.querySelectorAll('.demo .chip').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))}
  if(k==='ics'){const name=document.querySelectorAll('.demo .chip')[plan].textContent;Defend.event(name,Insights.shift(day(),1),$('#d9-t').value||'20:30');notify('Aprilo per aggiungerlo al calendario.')}
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='d0'){const v=+e.target.value;$('#d0-o').textContent=eur0(v);$('#d0-a').textContent=eur0(v/37);$('#d0-b').textContent=eur0(v*.05)}
  if(e.target.id==='d6-h'||e.target.id==='d6-s')work();
 });
 function page(){
  const art=Articles.current();if(art)return '<div class="o">'+art+'</div>';
  const n=count(),k=nextOne();
  return '<div class="o">'+intro('Impara come funziona','Dieci trucchi da smontare con le mani, otto letture da tre minuti, cinque esercizi per quando serve.')+
   sec('I trucchi','<ol class="index">'+chapters.map((c,i)=>'<li><button type="button" data-act="lesson:'+i+'" class="'+(doneAt(i)?'is-done':'')+'"><span>'+c[0]+'</span><small>'+(doneAt(i)?'Letto':i===k&&n?'Da qui':'3 min')+'</small></button></li>').join('')+'</ol>',n===10?'Li hai smontati tutti.':n?n+' su 10. Puoi andare in ordine o saltare dove vuoi.':'In ordine o a caso, come preferisci.','trucchi')+
   sec('Da leggere',Articles.tiles(),'Come è costruito il gioco, spiegato semplice.','articoli')+
   sec('Esercizi','<ul class="index">'+exList.map((x,i)=>'<li><button type="button" data-act="ex:'+i+'"><span>'+x.name+'<em>'+x.desc+'</em></span><small>'+(s.ex[day()]?.includes(i)?'Fatto oggi':'3 passi')+'</small></button></li>').join('')+'</ul>','Pochi minuti, da fare a mente fredda. Così li conosci già quando ti servono.','esercizi')+'</div>';
 }
 return {page,open,finish,demo,count,nextOne};
})();
