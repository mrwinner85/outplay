'use strict';
// Today: the clock, one next step, and the last two weeks.
const Today=(()=>{
 const strip=()=>{const t=day(),c=s.checks||{};return '<div class="strip14">'+Array.from({length:14},(_,i)=>{const k=Insights.shift(t,i-13),v=c[k];return '<button type="button" class="'+(v||'')+(k===t?' is-t':'')+'" data-act="daycheck:'+k+'" aria-label="'+dateIt(k)+': '+(v==='free'?'senza gioco':v==='played'?'ho giocato':'non segnato')+'"><i></i><span>'+Number(k.slice(8))+'</span></button>'}).join('')+'</div>'};
 function page(){
  if(!known())return Landing.html();
  if(s.role==='family')return family();
  const n=Insights.next(s),d=Insights.days(s),u=Insights.urges(s),k=Insights.kept(s),x=Insights.sentences(s)[0],a=Articles.next(),c=s.checks?.[day()];
  return '<div class="o today"><h1 class="sr">Oggi</h1><section class="now">'+Dial.html()+'<div class="step"><p class="why">'+(s.nickname?esc(s.nickname)+', a':'A')+'desso</p><h2>'+esc(n.title)+'</h2><p>'+esc(n.why)+'</p>'+row(btn(n.cta,n.act))+'</div></section>'+
   '<section class="count"><div class="count-n"><strong>'+d.total+'</strong><span>'+(d.total===1?'giorno senza gioco':'giorni senza gioco')+'</span></div><div class="count-s">'+strip()+'<div class="count-f">'+(c?'':btn('Segna oggi','daycheck:'+day(),'textbtn'))+(k?'<span><b>'+eur0(k)+'</b> non usciti</span>':btn('Quanto stai mettendo da parte?','nav:soldi','textbtn'))+(u.n?'<span><b>'+u.passed+'</b> '+(u.passed===1?'voglia attraversata':'voglie attraversate')+'</span>':'')+'</div></div></section>'+
   (x?'<section class="one"><strong>'+x.big+'</strong><p>'+x.text+'</p>'+btn('Tutto l’andamento','nav:andamento','textbtn')+'</section>':'')+
   '<section class="two"><button type="button" class="door lab" data-act="nav:laboratorio"><img src="media/roulette-light.webp" alt="" width="640" height="360" loading="lazy" decoding="async"><span><b>Laboratorio</b><em>Gli stessi giochi, soldi finti, trucchi a vista.</em></span></button>'+(a?'<button type="button" class="door" data-act="art:'+a.id+'"><img src="media/articoli/'+a.img+'.webp" alt="" width="640" height="360" loading="lazy" decoding="async"><span><b>'+esc(a.title)+'</b><em>'+a.min+' minuti di lettura</em></span></button>':'')+'</section>'+
   '<section class="last"><button type="button" class="textbtn" data-act="relapse">Ho giocato con soldi veri</button><button type="button" class="textbtn" data-act="introvideo">Come funziona OUTPLAY, in video</button></section></div>';
 }
 function family(){const n=Insights.next(s),g=Lines.green();return '<div class="o today"><h1 class="sr">Oggi</h1><section class="now fam"><div class="step"><p class="why">'+(s.nickname?esc(s.nickname)+', p':'P')+'er te</p><h2>'+esc(n.title)+'</h2><p>'+esc(n.why)+'</p>'+row(btn(n.cta,n.act),'<a class="ghost" href="tel:800558822">800 558822. '+g.text+'</a>')+'</div></section><section class="two"><button type="button" class="door" data-act="art:cervello"><img src="media/articoli/brain.webp" alt="" loading="lazy"><span><b>Non è debolezza</b><em>Perché chi gioca non riesce a fermarsi da solo.</em></span></button><button type="button" class="door lab" data-act="nav:laboratorio"><img src="media/wheel-studio.webp" alt="" loading="lazy"><span><b>Prova quello che vede</b><em>Il Laboratorio, con i soldi finti e i trucchi a vista.</em></span></button></section></div>'}
 return {page};
})();
// Family: a first sentence, clear limits, support for oneself.
const Family=(()=>{
 const SEEN=['Un addebito che non capisco','Passa le notti al telefono','Mi ha chiesto soldi più volte','Ha saltato un impegno','Il nervosismo dopo le partite'],SAY=['Ho visto un addebito che non capisco','Ho notato che la notte resti spesso al telefono','Ho pensato alle volte in cui mi hai chiesto dei soldi','Mi è dispiaciuto per quell’impegno saltato','Ho notato il nervosismo dopo le partite'],FEEL=['preoccupa','fa sentire distanti','spaventa un po’'],FEELQ=['Preoccupazione','Distanza','Paura'],ASK=['Ti va di parlarmene stasera?','Posso aiutarti a cercare qualcuno con cui parlarne?','Come stai, davvero?'];
 let a=0,b=0,c=0;
 const text=()=>SAY[a]+', e la cosa mi '+FEEL[b]+'. Non sono qui per accusarti. '+ASK[c];
 function page(){
  const g=(k,l,v)=>'<div class="chips">'+l.map((t,i)=>chip('fam:'+k+','+i,t,i===v)).join('')+'</div>';
  return '<div class="o">'+intro('Per chi sta accanto','Non hai causato tu il gioco, e non puoi fermarlo al posto suo. Puoi parlarne bene, e proteggerti.')+
   sec('La prima frase','<h3 class="q">Cosa hai visto</h3>'+g('a',SEEN,a)+'<h3 class="q">Cosa provi</h3>'+g('b',FEELQ,b)+'<h3 class="q">Cosa chiedi</h3>'+g('c',ASK,c)+'<label class="field"><span class="sr">La tua frase</span><textarea id="fam-text" rows="4">'+esc(s.familyNote||text())+'</textarea></label>'+row(btn('Tieni questa frase','famsave'),btn('Copia','famcopy','ghost')),'Un fatto, quello che provi, una domanda. Senza accuse.','frase')+
   sec('Cosa aiuta, cosa no','<div class="cols"><div><h3>Aiuta</h3><ul class="plain"><li>Parlare di un fatto preciso, in un momento tranquillo.</li><li>Dire in anticipo cosa puoi fare e cosa no.</li><li>Separare i soldi di casa da quelli di chi gioca.</li><li>Chiedere aiuto anche per te.</li></ul></div><div><h3>Peggiora</h3><ul class="plain"><li>Pagare i debiti al suo posto: libera spazio per altri.</li><li>Farsi promettere di smettere da un giorno all’altro.</li><li>Controllare il telefono di nascosto.</li><li>Parlarne durante una lite o appena ha perso.</li></ul></div></div>','','aiuta')+
   sec('I soldi di casa','<ul class="plain"><li>Sposta affitto, bollette e spese dei figli su un conto a cui accedi solo tu.</li><li>Rivedi carte condivise, deleghe e limiti con la banca.</li><li>Se ci sono debiti, fateli vedere a una fondazione antiusura prima di firmare qualunque cosa.</li></ul>'+row(btn('Prepara la lettera per la banca','barrier:bank','ghost')),'Proteggerli non è una punizione.','casa')+
   sec('Qualcuno per te',emergencyBox()+'<p class="say">Il SerD della tua ASL riceve anche i familiari, gratis. Gam-Anon ha gruppi per chi sta accanto a chi gioca.</p>','','sostegno')+'</div>';
 }
 function pick(v){const [k,i]=v.split(',');if(k==='a')a=+i;if(k==='b')b=+i;if(k==='c')c=+i;const box=document.querySelector('[data-act="fam:'+v+'"]')?.parentElement;box?.querySelectorAll('.chip').forEach((x,j)=>x.setAttribute('aria-pressed',String(j===+i)));$('#fam-text').value=text()}
 return {page,pick};
})();
const Help=(()=>{
 function page(){const g=Lines.green();return '<div class="o">'+intro('Parla con qualcuno','Non serve essere sull’orlo per chiamare.')+
  '<section class="callout"><div><p class="state '+(g.open?'open':'')+'">'+g.text+'</p><a class="tel" href="tel:800558822">800 558822</a><p>Telefono Verde per il gioco d’azzardo dell’Istituto Superiore di Sanità. Gratuito e anonimo, dal lunedì al venerdì dalle 10 alle 16. Vale anche per i familiari.</p></div></section>'+
  sec('Se è un brutto momento','<div class="hotlines"><a href="tel:112"><b>112</b><span>Se tu o qualcun altro siete in pericolo.</span></a><a href="tel:0223272327"><b>02 2327 2327</b><span>Telefono Amico. Persone che ascoltano, anche quando il gioco non c’entra.</span></a></div>'+btn('Resta qui dieci minuti con me','impulse','ghost'),'','urgente')+
  sec('Di persona','<ul class="plain"><li><b>SerD.</b> Il servizio per le dipendenze della tua ASL. Gratuito e riservato: il Telefono Verde ti dice qual è il più vicino.</li><li><b>Giocatori Anonimi.</b> Gruppi in molte città, con persone che ci sono passate.</li><li><b>Il tuo medico.</b> Può indirizzarti, ed è tenuto al segreto.</li></ul>'+row(ext('Il sito dell’Istituto Superiore di Sanità',ISS),btn('Prepara il riepilogo da portare','nav:riepilogo','ghost')),'','persona')+
  sec('Cosa dire al telefono','<blockquote>«Buongiorno, chiamo per un problema con il gioco. Vorrei sapere a chi posso rivolgermi vicino a casa mia.»</blockquote><p>Basta questo. Le domande le fanno loro.</p>','','cosa-dire')+'</div>'}
 return {page};
})();
const Me=(()=>{
 function page(){const p=s.prefs||{};return '<div class="o">'+intro('Profilo e dati','Quello che sappiamo di te sta su questo dispositivo, e da nessun’altra parte.')+
  sec('Tu','<dl class="plan">'+[['Nome',s.nickname],['Obiettivo',p.goal],['Giochi',p.games],['Momenti difficili',p.risk],['Spesa',Insights.monthly(s)?eur0(Insights.monthly(s))+' al mese':'']].filter(x=>x[1]).map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>'+(s.journeyCard?.pledged?'<p class="fine">Impegno preso il '+new Date(s.journeyCard.pledged).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})+'.</p>':'')+row(btn('Cambia le risposte','personal','ghost'),btn(s.role==='family'?'Passa a chi gioca':'Sto accanto a chi gioca','role:'+(s.role==='family'?'player':'family'),'textbtn')),'','tu')+
  sec('Promemoria',toggle('remind','Chiedimi com’è andata','Una volta al giorno, quando apri OUTPLAY dopo l’ora scelta.')+'<form id="reminder" class="inline">'+field('Dalle','time',s.remTime,'time','required')+'<button class="ghost">Salva l’ora</button></form>','Per un avviso con OUTPLAY chiuso usa il calendario, in Difese.','promemoria')+
  sec('Codice',Privacy.pinPanel(),'','codice')+
  sec('I tuoi dati',Privacy.dataPanel(),'Niente registrazione, niente account, niente statistiche inviate a noi.','dati')+
  sec('Il Laboratorio',row(btn('Trucchi scoperti','lc-collection','ghost'),btn('Giro guidato alla roulette','tour-start','ghost'),btn('Guarda il video','introvideo','ghost')),'','lab')+'</div>'}
 return {page};
})();
