'use strict';
// Money: what gambling costs, from the person's own statement when available.
const Money=(()=>{
 let draft=null;
 const spent=()=>Insights.monthly(s);
 const nf=(n,d=1)=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:d,useGrouping:'always'});
 function months(){
  const m=s.statement?.months;if(!m)return '';const k=Object.keys(m).sort().slice(-12);if(k.length<2)return '';
  const v=k.map(x=>Math.max(0,m[x].out-m[x].back)),top=Math.max(...v,1);
  return '<div class="bars" role="img" aria-label="Spesa netta per mese. '+k.map((x,i)=>x+': '+eur0(v[i])).join(', ')+'">'+k.map((x,i)=>'<div><b>'+nf(v[i],0)+'</b><i style="--h:'+(v[i]/top*100).toFixed(1)+'%"></i><span>'+new Date(x+'-15T12:00').toLocaleDateString('it-IT',{month:'short'})+'</span></div>').join('')+'</div>';
 }
 function page(){
  const m=spent(),st=s.statement,d=Insights.days(s),kept=Insights.kept(s),g=s.goal,debts=(s.debts||[]).map((x,i)=>({...x,i})).sort((a,b)=>a.rank-b.rank);
  return '<div class="o">'+intro('Quanto costa davvero','Le stime a memoria sono quasi sempre basse. L’estratto conto non dimentica.')+
   (m?'<section class="facts">'+fact(eur0(m),'al mese'+(st?', dal tuo estratto conto':', secondo te'))+fact(eur0(m*12),'in un anno, a questo ritmo')+(s.hourly?fact(nf(m/s.hourly,0)+' ore','di lavoro al mese'):'')+'</section>'+months():'')+
   sec(st?'Il tuo estratto conto':'Guarda la cifra vera','<p class="say">Carica il file dei movimenti della tua banca. Troviamo noi le ricariche ai siti di gioco e le vincite tornate indietro.</p><p class="fine">CSV o Excel, dalla banca o da PayPal. Il file viene letto su questo dispositivo e non viene salvato né spedito.</p><div class="buttons"><label class="primary file">'+(st?'Carica un altro file':'Scegli il file')+'<input type="file" id="statement" accept=".csv,.txt,.tsv,.xlsx,text/csv"></label>'+btn('Incolla il testo','paste','ghost')+(st?btn('Dimentica questi dati','statementclear','textbtn'):'')+'</div>'+formBox('finance','<div class="pair">'+field('Oppure scrivi quanto, al mese (€)','monthly',s.monthly??'','number','min="0" step="1" inputmode="numeric"')+field('La tua paga oraria netta (€)','hourly',s.hourly??'','number','min="0" step="0.5" inputmode="decimal"')+'</div>','Aggiorna'),st?Object.keys(st.months).length+(Object.keys(st.months).length===1?' mese letto.':' mesi letti.'):'Due minuti.','estratto')+
   sec('Cosa ci fai',(m&&d.total?'<p class="say"><b>'+eur0(kept)+'</b> non usciti in '+d.total+(d.total===1?' giorno':' giorni')+' senza gioco, alla tua media.</p>':'<p class="say">Segna i giorni senza gioco e questa cifra comincia a salire.</p>')+(g?.name?'<div class="goal"><div><b>'+esc(g.name)+'</b><span>'+eur0(Math.min(kept,g.price))+' su '+eur0(g.price)+'</span></div><progress max="'+g.price+'" value="'+Math.min(kept,g.price)+'">'+nf(kept/g.price*100,0)+'%</progress>'+(kept>=g.price?'<p>Ci sei. Compralo, o mettili da parte sul serio.</p>':m?'<p>Mancano '+Math.ceil((g.price-kept)/(m*12/365))+' giorni senza gioco.</p>':'')+'</div>':'')+formBox('goal','<div class="pair">'+field('Una cosa che vorresti','name',g?.name||s.alternative||'','text','required maxlength="80"')+field('Quanto costa (€)','price',g?.price||'','number','required min="1" step="1" inputmode="numeric"')+'</div>',g?.name?'Cambia':'Mettila qui'),'Una cosa precisa, con un prezzo.','obiettivo')+
   sec('Quel bonus conviene?','<p class="say">Scrivi le condizioni dell’offerta. Ti diciamo quanto ti chiede in cambio.</p>'+formBox('offer','<div class="pair">'+field('Tu versi (€)','deposit',100,'number','required min="1" step="1" inputmode="numeric"')+field('Loro aggiungono (€)','bonus',100,'number','required min="1" step="1" inputmode="numeric"')+field('Da rigiocare, quante volte','times',35,'number','required min="1" max="200" step="1" inputmode="numeric"')+'<label class="field"><span>Dove lo giochi</span><select name="game">'+Object.entries(Offer.GAMES).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label></div><label class="check"><input type="checkbox" name="both"> Va rigiocato anche il mio deposito</label>','Traduci l’offerta')+'<div id="offer-out" aria-live="polite"></div>','Il numero che conta è quello scritto in piccolo.','bonus')+
   sec('I debiti',(debts.length?'<ul class="index">'+debts.map(x=>'<li><div class="line"><span>'+esc(x.title)+'<em>'+['','Urgente','Può aspettare un po’','Per ultimo'][x.rank]+'</em></span><b>'+eur0(x.amount)+'</b>'+btn(ic('trash')+'<span class="sr">Elimina '+esc(x.title)+'</span>','debtdel:'+x.i,'iconbtn')+'</div></li>').join('')+'</ul><p class="say">In tutto '+eur0(debts.reduce((a,x)=>a+x.amount,0))+'.</p>':'')+formBox('debt','<div class="pair">'+field('A chi','title','','text','required maxlength="80"')+field('Quanto (€)','amount','','number','min="1" step="1" required inputmode="numeric"')+'</div><label class="field"><span>Quanto è urgente</span><select name="rank"><option value="1">Urgente</option><option value="2">Può aspettare un po’</option><option value="3">Per ultimo</option></select></label>','Aggiungi')+'<div class="aside"><p>Niente prestiti veloci per chiudere debiti di gioco: spostano il problema e lo fanno crescere. Le fondazioni antiusura e gli organismi di composizione della crisi aiutano a rinegoziare.</p><div class="buttons">'+ext('Trova una fondazione','https://www.interno.gov.it/it/associazioni-antiracket-fondazioni-antiusura')+ext('Registro degli organismi','https://www.giustizia.it/giustizia/page/it/organismi_composizione_crisi_da_sovraindebitamento?tab=e')+'</div></div>','Scritti fanno meno paura che a mente.','debiti')+'</div>';
 }
 function review(rows){
  const r=Statement.scan(rows);
  if(!r.read){openModal('Estratto conto','Non riusciamo a leggerlo','<p class="dialogtext">Non abbiamo trovato righe con una data e un importo. Prova a esportare di nuovo i movimenti in CSV, oppure copia le righe dall’app della banca e incollale.</p>'+row(btn('Incolla il testo','paste'),btn('Chiudi','close','ghost')));return}
  if(!r.found.length){openModal('Estratto conto','Nessun movimento di gioco','<p class="dialogtext">Abbiamo letto '+nf(r.read,0)+' movimenti e nessuno porta il nome di un operatore che conosciamo. Se ricarichi con contanti, prepagate o in ricevitoria, qui non si vede.</p>'+row(btn('Ho capito','close')));return}
  draft=r;show();
 }
 function show(){
  const t=Statement.summary(draft.found.filter(x=>x.on)),n=draft.found.length;
  openModal('Estratto conto',t.n?eur0(t.net)+(t.net<0?' in più':' usciti'):'Niente di selezionato','<p class="dialogtext">'+(t.n?'Hai versato '+eur0(t.out)+' e ne sono tornati '+eur0(t.back)+(t.span>1?', in '+t.span+' mesi. In media '+eur0(t.monthly)+' al mese.':'.'):'')+' Togli la spunta a quello che non c’entra.</p><div class="rows">'+draft.found.map((x,i)=>'<label class="check"><input type="checkbox" data-row="'+i+'" '+(x.on?'checked':'')+'><span>'+esc(x.text)+'<small>'+dateIt(x.day,{day:'numeric',month:'short',year:'numeric'})+(x.sure?'':', da controllare')+'</small></span><b>'+eur0(x.amount)+'</b></label>').join('')+'</div>'+row(btn('Salva la cifra','statementsave'),btn('Lascia stare','close','ghost'))+'<p class="fine">Salviamo solo i totali per mese'+(t.hours?' e le ore':'')+'. Le righe spariscono quando chiudi. '+n+(n===1?' movimento trovato':' movimenti trovati')+' su '+nf(draft.read,0)+'.</p>');
 }
 function keep(){
  if(!draft)return;const t=Statement.summary(draft.found.filter(x=>x.on)),before={st:s.statement,m:s.monthly};draft=null;
  if(!t.n){closeModal();return}
  s.statement={at:Date.now(),months:t.months,monthly:t.monthly,out:Math.round(t.out),back:Math.round(t.back),...(t.hours?{hours:t.hours}:{})};s.monthly=Math.round(t.monthly);save();closeModal();draw();window.scrollTo({top:0,behavior:calm()?'auto':'smooth'});
  notify('Salvato: '+eur0(t.monthly)+' al mese.',()=>{s.statement=before.st;if(!before.st)delete s.statement;s.monthly=before.m;save();draw()});
 }
 async function file(f){
  if(!f)return;if(f.size>15e6){notify('Il file è troppo grande. Scegli un periodo più corto.');return}
  try{const buf=await f.arrayBuffer(),u=new Uint8Array(buf);
   if(u[0]===0x50&&u[1]===0x4b)review(await Statement.xlsx(buf));
   else if(u[0]===0xd0&&u[1]===0xcf)notify('È un vecchio Excel (.xls). Aprilo e salvalo come .xlsx o .csv.');
   else if(u[0]===0x25&&u[1]===0x50)notify('È un PDF. Serve il file in CSV o Excel, oppure copia e incolla le righe.');
   else{let t=new TextDecoder('utf-8').decode(u);if(t.includes('\ufffd'))t=new TextDecoder('windows-1252').decode(u);review(Statement.csv(t))}
  }catch(e){notify(e.message||'Il file non si apre.')}
 }
 function offer(v,out){
  const o={deposit:+v.deposit,bonus:+v.bonus,times:+v.times,base:v.both?'both':'bonus',game:v.game},c=Offer.cost(o),r=Offer.simulate(o),h=c.volume/(o.game==='roulette'||o.game==='live'?5:1)/c.pace;
  out.innerHTML='<div class="offer"><p class="say">Per toccare quei '+eur0(o.bonus)+' devi puntare <b>'+eur0(c.volume)+'</b>. In media ne restano al banco <b>'+eur0(c.loss)+'</b>'+(c.loss>=o.bonus?', cioè più del regalo.':'.')+'</p><div class="dots" aria-hidden="true">'+Array.from({length:100},(_,i)=>'<i class="'+(i<Math.round(r.ahead/r.players*100)?'on':'')+'" style="--i:'+i+'"></i>').join('')+'</div><p>Su 100 persone che accettano, circa <b>'+Math.round(r.ahead/r.players*100)+'</b> escono con più di quanto hanno versato. '+Math.round((r.players-r.made)/r.players*100)+' finiscono i soldi prima di poter prelevare.</p><p class="fine">Simulazione di '+r.players+' giocatori'+(h>=1?', circa '+nf(h,0)+' ore di gioco ciascuno':'')+'. Puntata da '+(o.game==='slot'||o.game==='bar'?'1':'1')+' €, banco al '+nf(c.edge*100)+'%. Le condizioni vere possono essere diverse: conta il regolamento dell’offerta.</p></div>';
 }
 function paste(){openModal('Estratto conto','Incolla i movimenti','<p class="dialogtext">Copia le righe dal sito della banca: servono data, descrizione e importo.</p><label class="field"><span class="sr">Movimenti</span><textarea id="paste" rows="8" placeholder="12/11/2026;Ricarica …;-50,00"></textarea></label>'+row(btn('Leggi','pasteread')))}
 document.addEventListener('change',e=>{if(e.target.id==='statement'){const f=e.target.files[0];e.target.value='';void file(f)}if(e.target.dataset?.row!=null&&draft){draft.found[+e.target.dataset.row].on=e.target.checked;const top=$('#modal .rows').scrollTop,i=e.target.dataset.row;show();$('#modal .rows').scrollTop=top;$('#modal [data-row="'+i+'"]')?.focus({preventScroll:true})}});
 return {page,paste,keep,review,offer,drop(){draft=null}};
})();
