'use strict';
// Insights: pure functions over the saved state. No DOM, no storage: tested in test/unit.
const Insights=(()=>{
 const DAY=86400000,key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const noon=k=>new Date(k+'T12:00:00');
 const shift=(k,n)=>{const d=noon(k);d.setDate(d.getDate()+n);return key(d)};
 const median=a=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
 // Moments declared during onboarding, translated into hours of the day.
 const declared={evening:[20,21,22,23],quiet:[14,15,16],match:[18,20,21]};
 function hours(s){
  const w=Array(24).fill(0),n=Array(24).fill(0);
  for(const u of s.urges||[]){const h=new Date(u.at).getHours();w[h]+=3;n[h]++}
  for(const e of s.entries||[])if(e.type==='relapse'&&Number.isInteger(e.hour)){w[e.hour]+=4;n[e.hour]++}
  (s.statement?.hours||[]).forEach((v,h)=>{if(v){w[h]+=Math.min(6,v)}});
  for(const k of s.journey?.signals||[])for(const h of declared[k]||[])w[h]+=1;
  const max=Math.max(...w);
  return {weight:w,count:n,max,level:w.map(v=>max?v/max:0),measured:n.reduce((a,b)=>a+b,0)};
 }
 // The two-hour window that weighs most. Null when nothing is known.
 function window2(s){const h=hours(s);if(!h.max)return null;let best=0,at=0;for(let i=0;i<24;i++){const v=h.weight[i]+h.weight[(i+1)%24];if(v>best){best=v;at=i}}return {from:at,to:(at+2)%24,measured:h.measured}}
 function days(s,now=new Date()){
  const c=s.checks||{},today=key(now),free=Object.keys(c).filter(k=>c[k]==='free'&&k<=today).sort(),played=Object.keys(c).filter(k=>c[k]==='played'&&k<=today);
  let best=0,run=0,prev=null;for(const k of free){run=prev&&shift(prev,1)===k?run+1:1;best=Math.max(best,run);prev=k}
  const last=free.at(-1),current=last&&(last===today||(last===shift(today,-1)&&!c[today]))?run:0;
  const from=shift(today,-29),recent=free.filter(k=>k>=from).length,recentPlayed=played.filter(k=>k>=from).length;
  return {total:free.length,played:played.length,best,current,recent,recentPlayed};
 }
 function urges(s){
  const all=s.urges||[],done=all.filter(u=>u.end!=null),fell=done.filter(u=>u.end<u.start);
  // Minutes until the level first reached half of where it began.
  const half=done.map(u=>u.points?.find(p=>p.v<=u.start/2)?.m).filter(m=>m!=null);
  return {n:all.length,done:done.length,passed:all.filter(u=>u.outcome!=='played').length,played:all.filter(u=>u.outcome==='played').length,fell:fell.length,
   start:done.length?done.reduce((a,u)=>a+u.start,0)/done.length:null,end:done.length?done.reduce((a,u)=>a+u.end,0)/done.length:null,half:median(half),halfN:half.length};
 }
 const monthly=s=>Number(s.statement?.monthly)||Number(s.monthly)||0;
 const kept=(s,now)=>monthly(s)*12/365*days(s,now).total;
 function weekday(s){const w=Array(7).fill(0);for(const u of s.urges||[])w[new Date(u.at).getDay()]++;for(const [k,v] of Object.entries(s.checks||{}))if(v==='played')w[noon(k).getDay()]++;const n=w.reduce((a,b)=>a+b,0),m=Math.max(...w);return n>=5&&m/n>=.3?{day:w.indexOf(m),n:m,of:n}:null}
 const names=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
 const hh=h=>String(h).padStart(2,'0');
 // Sentences built only on enough observations. Each states its own sample.
 function sentences(s,now=new Date()){
  const out=[],u=urges(s),w=window2(s),d=days(s,now),wd=weekday(s);
  if(u.halfN>=3)out.push({id:'half',big:Math.max(1,Math.round(u.half))+' min',text:'È il tempo in cui, di solito, la tua voglia si dimezza. Lo dicono '+u.halfN+' delle tue misure.'});
  if(u.done>=3)out.push({id:'fell',big:u.fell+' su '+u.done,text:'Le volte in cui, aspettando, la voglia è scesa.'});
  if(w&&w.measured>=4)out.push({id:'hour',big:hh(w.from)+'–'+hh(w.to),text:'Le ore in cui annoti più momenti difficili.'});
  if(wd)out.push({id:'weekday',big:names[wd.day],text:'Il giorno che pesa di più: '+wd.n+' segnali su '+wd.of+'.'});
  const now30=d.recent+d.recentPlayed;if(now30>=7)out.push({id:'month',big:Math.round(100*d.recent/now30)+'%',text:'Giorni senza gioco fra i '+now30+' che hai segnato nell’ultimo mese.'});
  return out;
 }
 // One next step. The first rule that applies wins, and it always says why.
 function next(s,now=new Date()){
  const today=key(now),yest=shift(today,-1),c=s.checks||{},h=now.getHours(),p=s.safety||{},b=s.barriers||{},w=window2(s);
  const R=(id,title,why,cta,act)=>({id,title,why,cta,act});
  if(s.urgeLive)return R('live','Il timer sta ancora andando.','Hai aperto l’attesa e non l’hai chiusa.','Riprendi','impulse');
  if(s.role==='family'){
   if(!s.familyNote)return R('talk','Prepara la prima frase.','Una conversazione iniziata da un fatto si chiude meno spesso in lite.','Scrivi la frase','nav:famiglia');
   return R('famhelp','Chiama tu, per te.','Il Telefono Verde ascolta anche chi sta accanto a una persona che gioca.','Vedi quando risponde','nav:aiuto');
  }
  if(!p.next)return R('plan','Decidi adesso cosa farai quando arriva la voglia.','A mente fredda ci vuole un minuto. Dopo, sarà già scritto.','Scrivi il piano','plan');
  if(w&&((h-w.from+24)%24===23||(h-w.from+24)%24<2))return R('window',(h===w.from||h===(w.from+1)%24)?'Questa per te è un’ora difficile.':'Fra poco comincia la tua ora difficile.','Dalle '+hh(w.from)+' alle '+hh(w.to)+(w.measured>=4?' annoti più momenti difficili.':', secondo quello che ci hai raccontato.')+' Avevi deciso: «'+p.next+'».','Rileggi il piano','plan');
  const lastU=(s.urges||[])[0];
  if(!c[yest]&&Object.keys(c).length)return R('yesterday','Com’è andata ieri?','Manca solo quel giorno. Un tocco e il conto è completo.','Segna ieri','daycheck:'+yest);
  if(!b.adm)return R('adm','Chiudi la porta principale: l’autoesclusione.','Una sola richiesta vale su tutti i siti con licenza italiana.','Vedi come si fa','barrier:adm');
  if(!b.phone&&!b.pc)return R('phone','Metti un blocco sul telefono.','Tra la voglia e il sito deve esserci qualcosa in mezzo.','Vedi come si fa','barrier:phone');
  if(!b.bank)return R('bank','Chiedi alla banca di bloccare i pagamenti.','La lettera la scriviamo noi: tu la mandi.','Prepara la lettera','barrier:bank');
  if(h>=17&&!c[today])return R('today','Com’è andata oggi?','Segnare la giornata richiede un tocco.','Segna oggi','daycheck:'+today);
  const ch=Array.from({length:10},(_,i)=>i).find(i=>!(s.lessons||{})[i]&&i>=(s.chapter||0));if(ch!=null)return R('chapter','Smonta un altro trucco.','Capitolo '+(ch+1)+' di 10. Tre minuti, si prova con le mani.','Apri il capitolo','lesson:'+ch);
  if(lastU&&now-lastU.at<2*DAY)return R('note','Cosa ha acceso l’ultima voglia?','Scriverlo aiuta a riconoscerla prima.','Scrivi due righe','write');
  return R('rest','Oggi non devi fare niente.','Le difese sono su e il piano è scritto. Goditi la giornata.','Guarda il tuo andamento','nav:andamento');
 }
 const high=s=>['heavy','crisis'].includes(s.journey?.answers?.weight)||(s.pgsi||[]).at(-1)?.score>=8;
 // The lab waits while an urge is running or has just ended.
 function labWait(s,now=Date.now()){const u=(s.urges||[])[0];if(s.urgeLive)return 'live';if(u&&now-(u.closed||u.at)<3600000)return 'recent';return ''}
 return {key,shift,hours,window2,days,urges,monthly,kept,weekday,sentences,next,high,labWait,median};
})();
if(typeof module!=='undefined')module.exports=Insights;
