'use strict';
// Progress: calendar, urges, patterns and diary. All from the person's own marks.
const Progress=(()=>{
 let filter='all';
 const KIND={all:'Tutto',note:'Pensieri',lab:'Laboratorio',hard:'Momenti difficili',done:'Fatti'};
 const kind=e=>e.type==='note'||e.type==='bankruptcy'?'note':['debrief','checkin','refill','signal'].includes(e.type)?'lab':['relapse','mood'].includes(e.type)?'hard':'done';
 function calendar(){
  const t=day(),wd=(new Date().getDay()+6)%7,start=Insights.shift(t,-28-wd),c=s.checks||{};
  return '<div class="cal"><div class="cal-h" aria-hidden="true">'+['L','M','M','G','V','S','D'].map(x=>'<span>'+x+'</span>').join('')+'</div>'+Array.from({length:35},(_,i)=>{const k=Insights.shift(start,i),f=k>t,v=c[k];return f?'<span class="cal-d is-f">'+Number(k.slice(8))+'</span>':'<button type="button" class="cal-d '+(v||'')+(k===t?' is-t':'')+'" data-act="daycheck:'+k+'" aria-label="'+dateIt(k)+': '+(v==='free'?'senza gioco':v==='played'?'ho giocato':'non segnato')+'">'+Number(k.slice(8))+'</button>'}).join('')+'</div><p class="legend"><span class="k free"></span>Senza gioco<span class="k played"></span>Ho giocato<span class="k"></span>Non segnato</p>';
 }
 function urges(){
  const u=(s.urges||[]).slice(0,40);if(!u.length)return '<p class="say">Quando arriva la voglia, tocca «Voglia». Dieci minuti dopo, qui c’è la sua curva.</p>'+btn('Provalo adesso','impulse','ghost');
  const d=u.filter(x=>x.points?.length>1).slice(0,12),n=Insights.urges(s);
  const x=m=>Math.min(10,m)*60,y=v=>142-v/10*134;
  return (d.length?'<svg viewBox="0 0 600 150" class="wave many" role="img" aria-label="Le ultime '+d.length+' voglie misurate, dalla prima all’ultima misura"><path class="w-base" d="M0 142H600"/>'+d.map((q,i)=>'<polyline class="w-line'+(i?' old':'')+'" points="'+q.points.map(p=>x(p.m).toFixed(1)+','+y(p.v).toFixed(1)).join(' ')+'"/>').join('')+'</svg><p class="axis" aria-hidden="true"><span>0 min</span><span>5</span><span>10</span></p>':'')+'<p class="say">'+(n.n===1?(n.passed?'Una voglia attraversata senza giocare.':'Una voglia segnata.'):n.passed+' su '+n.n+' attraversate senza giocare.')+'</p><ul class="index small">'+u.slice(0,5).map(q=>'<li><div class="line"><span>'+new Date(q.at).toLocaleString('it-IT',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'<em>'+esc([q.trigger,q.start!=null&&q.end!=null?'da '+q.start+' a '+q.end:'',q.outcome==='played'?'ho giocato':q.outcome==='still'?'non ho giocato':'passata'].filter(Boolean).join(', '))+'</em></span>'+btn(ic('trash')+'<span class="sr">Elimina</span>','urgedel:'+q.id,'iconbtn')+'</div></li>').join('')+'</ul>';
 }
 function hours(){
  const h=Insights.hours(s),w=Insights.window2(s);if(!h.max)return '<p class="say">Servono un paio di segnali. Si aggiungono da soli ogni volta che tocchi «Voglia».</p>';
  return '<div class="hours" role="img" aria-label="Ore più difficili: dalle '+w.from+' alle '+w.to+'">'+h.level.map((v,i)=>'<i style="--h:'+Math.max(3,v*100).toFixed(0)+'%" class="'+(v?'lit':'')+'"></i>').join('')+'</div><p class="axis" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></p><p class="say">Dalle '+w.from+' alle '+w.to+(h.measured>=4?' annoti più momenti difficili.':', per ora da quello che ci hai raccontato all’inizio.')+'</p>'+btn(s.quiet?'Ore protette: '+s.start+' – '+s.end:'Proteggi queste ore','nav:protezioni','ghost');
 }
 function diary(){
  if(lockRequired('diario'))return '<p class="say">Il diario è chiuso con il tuo codice.</p>'+btn('Apri','pinunlock');
  const all=s.entries.map((e,i)=>({e,i})).filter(({e})=>filter==='all'||kind(e)===filter),more=all.length>30&&!Progress.full;
  return btn('Scrivi','write')+(s.entries.length?'<div class="chips" role="group" aria-label="Filtra il diario">'+Object.entries(KIND).map(([k,v])=>chip('diary:'+k,v,filter===k)).join('')+'</div>':'')+(all.length?'<ol class="diary">'+(more?all.slice(0,30):all).map(({e})=>'<li><time>'+esc(new Date(e.at).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))+'</time><div><b>'+esc(e.title)+'</b>'+(e.note?'<p>'+esc(e.note)+'</p>':'')+(e.type==='debrief'&&e.session?btn('Rivedi le giocate','lc-replay:'+esc(e.session),'textbtn'):'')+'</div>'+btn(ic('trash')+'<span class="sr">Elimina</span>','entrydel:'+e.at,'iconbtn')+'</li>').join('')+'</ol>'+(more?btn('Mostra tutte le '+all.length+' voci','diaryall','ghost'):''):'<p class="say">'+(s.entries.length?'Niente in questo filtro.':'Vuoto, per ora. Quello che scrivi resta su questo dispositivo.')+'</p>');
 }
 function pgsi(){const r=s.pgsi||[],l=r.at(-1);return (l?'<p class="big">'+l.score+' <small>su 27. '+pgBand(l.score)+', '+dateIt(day(new Date(l.at)))+'</small></p>'+(r.length>1?'<div class="hours pg" role="img" aria-label="Punteggi nel tempo: '+r.map(x=>x.score).join(', ')+'">'+r.slice(-12).map(x=>'<i class="lit" style="--h:'+Math.max(3,x.score/27*100).toFixed(0)+'%"></i>').join('')+'</div>':''):'<p class="say">Nove domande sull’ultimo anno. Ti dicono quanto è alto il rischio, con lo stesso questionario usato dai servizi.</p>')+(pgAvailable()?btn(l?'Rifallo adesso':'Rispondi','pgsi','ghost'):'<p class="fine">Potrai rifarlo dal '+dateIt(day(new Date(l.at+30*86400000)))+'.</p>')}
 function page(){
  const d=Insights.days(s),u=Insights.urges(s),x=Insights.sentences(s),k=Insights.kept(s);
  return '<div class="o">'+intro('Il tuo andamento','I giorni messi da parte non si azzerano. Uno storto non cancella gli altri.')+
   '<section class="facts">'+fact(d.total,d.total===1?'giorno senza gioco':'giorni senza gioco')+(u.n?fact(u.passed,u.passed===1?'voglia attraversata':'voglie attraversate'):'')+(k?fact(eur0(k),'non usciti'):'')+(d.best>1?fact(d.best,'giorni di fila, il tuo massimo'):'')+'</section>'+
   (x.length?'<section class="notes">'+x.map(q=>'<div><strong>'+q.big+'</strong><p>'+q.text+'</p></div>').join('')+'</section>':'')+
   sec('I giorni',calendar(),'Tocca un giorno per segnarlo o correggerlo.','giorni')+
   sec('Le voglie',urges(),'Salgono, e poi scendono. Ecco le tue.','voglie')+
   sec('Le ore',hours(),'Quando arrivano.','ore')+
   sec('Il diario',diary(),'','diario')+
   sec('Quanto è alto il rischio',pgsi(),'','questionario')+
   sec('Farlo vedere','<div class="buttons">'+btn('Prepara il riepilogo','nav:riepilogo')+btn('Manda la settimana a una persona','shareweek','ghost')+'</div>','Una pagina da portare al SerD, a chi ti segue o al medico.','condividi')+'</div>';
 }
 // One printable page for a professional.
 function report(){
  const d=Insights.days(s),u=Insights.urges(s),w=Insights.window2(s),m=Insights.monthly(s),p=(s.pgsi||[]).at(-1),since=Object.keys(s.checks||{}).sort()[0],tr={};for(const q of s.urges||[])if(q.trigger)tr[q.trigger]=(tr[q.trigger]||0)+1;for(const e of s.entries)if(e.trigger)tr[e.trigger]=(tr[e.trigger]||0)+1;
  const rel=s.entries.filter(e=>e.type==='relapse'&&Date.now()-e.at<90*86400000).length;
  const R=(a,b)=>'<tr><th scope="row">'+a+'</th><td>'+b+'</td></tr>';
  return '<div class="o sheet">'+'<div class="noprint">'+btn('Torna all’andamento','nav:andamento','textbtn')+'</div>'+intro('Riepilogo','Preparato il '+dateIt(day(),{day:'numeric',month:'long',year:'numeric'})+'. Dati annotati dalla persona, non verificati.')+'<div class="noprint">'+row(btn('Stampa o salva in PDF','print'))+'<p class="fine">Il nome non compare. Le voci del diario non sono incluse.</p></div><table><tbody>'+
   R('Obiettivo',esc(s.prefs?.goal||'Non indicato'))+R('Giochi',esc(s.prefs?.games||'Non indicati'))+
   R('Spesa netta',m?eur0(m)+' al mese ('+(s.statement?'da estratto conto, '+Object.keys(s.statement.months).length+' mesi':'stima personale')+')':'Non indicata')+
   R('Debiti annotati',(s.debts||[]).length?eur0(s.debts.reduce((a,x)=>a+x.amount,0))+' ('+s.debts.length+')':'Nessuno')+
   R('PGSI',p?p.score+'/27, '+pgBand(p.score).toLowerCase()+', il '+dateIt(day(new Date(p.at)))+((s.pgsi.length>1)?'. Precedenti: '+s.pgsi.slice(0,-1).map(x=>x.score).join(', '):''):'Non compilato')+
   R('Ultimi 30 giorni',d.recent+d.recentPlayed?d.recent+' senza gioco, '+d.recentPlayed+' con gioco, '+(30-d.recent-d.recentPlayed)+' non segnati':'Non segnati')+
   R('Dall’inizio',d.total+' giorni senza gioco'+(since?', dal '+dateIt(since,{day:'numeric',month:'long',year:'numeric'}):''))+
   R('Episodi annotati, 90 giorni',rel)+
   R('Voglie registrate',u.n?u.n+', di cui '+u.passed+' senza giocare'+(u.done>=3?'. Intensità media da '+u.start.toFixed(1).replace('.',',')+' a '+u.end.toFixed(1).replace('.',','):''):'Nessuna')+
   R('Fascia oraria più esposta',w?'Dalle '+w.from+' alle '+w.to+(w.measured>=4?'':' (dichiarata)'):'Non nota')+
   R('Cosa la precede',Object.entries(tr).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>esc(k)+' ('+n+')').join(', ')||esc(s.prefs?.risk||'Non annotato'))+
   R('Protezioni attive',Defend.LIST.filter(([k])=>s.barriers?.[k]).map(x=>x[1]).join(', ')||'Nessuna')+'</tbody></table><p class="fine">OUTPLAY è uno strumento di auto-aiuto. Il PGSI è un questionario di screening e non sostituisce una valutazione clinica.</p></div>';
 }
 return {page,report,full:false,setFilter(k){if(k in KIND)filter=k}};
})();
