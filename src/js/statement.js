'use strict';
// Statement: reads a bank export (CSV, pasted text or XLSX) on the device and
// finds the movements to and from gambling operators. Nothing leaves the page.
const Statement=(()=>{
 const OPS=['888casino','888sport','admiralbet','bet365','betfair','betflag','betitaly','betpassion','betpoint','betsson','betwin360','bgame','bwin','casino venezia','casino di venezia','casino sanremo','codere','domusbet','elabet','eplay24','eurobet','fastbet','gioca7','giochi24','gioco digitale','goldbet','leovegas','lottomatica','marathonbet','mylotteriesplay','netbet','netwin','perlaplay','planetwin365','planetwin','pokerstars','quigioco','sisal','skrill','snai','snaitech','sportbet','sportium','stake','stanleybet','starcasino','starvegas','staryes','sunbet','tombola.it','totosi','vincitu','william hill','williamhill','winamax','winbet','zonagioco','daznbet','unibet','betway','better lottomatica','superenalotto','gratta e vinci','neteller'];
 const SOFT=/\b(casin[oò]|scommess[ae]|slot|bingo|betting|gaming ltd|poker)\b/i;
 const flat=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const rx=OPS.map(o=>[o,new RegExp('(^|[^a-z0-9])'+o.replace(/[.]/g,'\\.').replace(/ /g,'\\s*')+'(?=$|[^a-z]|it\\b|spa\\b|srl\\b)')]);
 function operator(text){const t=flat(text);const hit=rx.find(([,r])=>r.test(t));if(hit)return {name:hit[0],sure:!['stake','skrill','neteller'].includes(hit[0])};return SOFT.test(t)?{name:'altro gioco',sure:false}:null}
 function amount(v){
  if(typeof v==='number')return v;let t=String(v??'').replace(/[€\s\u00a0']/g,'').replace(/EUR/i,'').replace(/[−–]/g,'-');if(!t||!/\d/.test(t))return NaN;
  let neg=/^-|-$|^\(.*\)$/.test(t);t=t.replace(/[()+-]/g,'');
  const c=t.lastIndexOf(','),d=t.lastIndexOf('.');
  if(c>d)t=t.replace(/\./g,'').replace(',','.');else if(d>c&&c>=0)t=t.replace(/,/g,'');else if(d>=0&&/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');
  const n=Number(t);return neg?-n:n;
 }
 function date(v){
  if(typeof v==='number'&&v>20000&&v<80000){const d=new Date(Date.UTC(1899,11,30)+Math.floor(v)*86400000);return {day:d.toISOString().slice(0,10),hour:v%1?Math.floor(v%1*24+1e-6):null}}
  const t=String(v||'').trim();let m=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})(?:\D+(\d{1,2}):\d{2})?/),y,mo,d;
  if(m){[d,mo,y]=[+m[1],+m[2],+m[3]];if(y<100)y+=2000}else{m=t.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):)?/);if(!m)return null;[y,mo,d]=[+m[1],+m[2],+m[3]]}
  if(mo<1||mo>12||d<1||d>31)return null;return {day:y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0'),hour:m[4]!=null?+m[4]:null};
 }
 function csv(text){
  text=text.replace(/^\ufeff/,'');const head=text.split(/\r?\n/).slice(0,30).join('\n'),n=c=>head.split(c).length;
  const sep=[';','\t',',','|'].sort((a,b)=>n(b)-n(a))[0],rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
   if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
   else if(c==='"'&&!cell.trim()){q=true;cell=''}else if(c===sep){row.push(cell.trim());cell=''}
   else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell.trim());cell='';if(row.some(Boolean))rows.push(row);row=[]}else cell+=c}
  row.push(cell.trim());if(row.some(Boolean))rows.push(row);return rows;
 }
 const H={date:/^(data|date|giorno|completed date|started date)/,out:/(addebit|dare|uscit|debit)/,inn:/(accredit|avere|entrat|credit)/,amt:/^(importo|amount|movimento|valore|ammontare)/,desc:/(descri|causal|operazion|dettagl|beneficiar|esercent|merchant|payee|controparte|note)/};
 function scan(rows){
  let hi=rows.findIndex(r=>r.some(c=>H.date.test(flat(c)))&&r.some(c=>H.amt.test(flat(c))||H.out.test(flat(c))));
  const h=hi>=0?rows[hi].map(flat):[],find=k=>h.findIndex(c=>H[k].test(c));
  const di=find('date'),ai=h.findIndex(c=>H.amt.test(c)),oi=find('out'),ii=find('inn'),found=[];let read=0;
  for(const r of rows.slice(hi+1)){
   let when=di>=0?date(r[di]):null;if(!when)when=r.map(date).find(Boolean);if(!when)continue;
   let v=NaN;
   if(ai>=0)v=amount(r[ai]);
   if(!Number.isFinite(v)&&(oi>=0||ii>=0)){const o=amount(r[oi]),i=amount(r[ii]);v=Number.isFinite(o)&&o?-Math.abs(o):Number.isFinite(i)?Math.abs(i):NaN}
   if(!Number.isFinite(v)&&hi<0){const nums=r.filter(c=>!date(c)).map(c=>/^[-+−]?[\d.,\s€]+$/.test(String(c))?amount(c):NaN).filter(Number.isFinite);v=nums[0]}
   if(!Number.isFinite(v)||!v)continue;read++;
   const text=r.filter((c,i)=>i!==ai&&i!==oi&&i!==ii&&!date(c)&&typeof c==='string'&&/[a-z]/i.test(c)).join(' · '),op=operator(text);
   if(op)found.push({...when,amount:v,text:text.slice(0,120),op:op.name,sure:op.sure,on:op.sure});
  }
  return {read,found};
 }
 function summary(rows){
  const months={},ops={},hours=Array(24).fill(0);let out=0,back=0,timed=0;
  for(const r of rows){const m=r.day.slice(0,7);months[m]||={out:0,back:0,n:0};months[m].n++;if(r.amount<0){out-=r.amount;months[m].out-=r.amount;ops[r.op]=(ops[r.op]||0)-r.amount;if(r.hour!=null){hours[r.hour]++;timed++}}else{back+=r.amount;months[m].back+=r.amount}}
  const keys=Object.keys(months).sort();let span=0;if(keys.length){const [a,b]=[keys[0],keys.at(-1)].map(k=>k.split('-').map(Number));span=(b[0]-a[0])*12+b[1]-a[1]+1}
  const max=Math.max(0,...hours);
  return {out,back,net:out-back,n:rows.length,months,ops,span,monthly:span?Math.max(0,Math.round((out-back)/span*100)/100):0,hours:timed>=5?hours.map(v=>Math.round(6*v/max)):null};
 }
 async function xlsx(buf){
  const u8=new Uint8Array(buf),dv=new DataView(buf),files={};let e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('Questo file Excel non si apre. Prova a esportarlo in CSV.');
  let p=dv.getUint32(e+16,true);const n=dv.getUint16(e+10,true),td=new TextDecoder();
  for(let i=0;i<n;i++){const nl=dv.getUint16(p+28,true),name=td.decode(u8.subarray(p+46,p+46+nl));files[name]={m:dv.getUint16(p+10,true),size:dv.getUint32(p+20,true),at:dv.getUint32(p+42,true)};p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true)}
  const open=async name=>{const f=files[name];if(!f)return '';const start=f.at+30+dv.getUint16(f.at+26,true)+dv.getUint16(f.at+28,true),raw=u8.subarray(start,start+f.size);return f.m?new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():td.decode(raw)};
  const xml=t=>new DOMParser().parseFromString(t,'application/xml'),tag=(n,t)=>[...n.getElementsByTagNameNS('*',t)];
  const ss=files['xl/sharedStrings.xml']?tag(xml(await open('xl/sharedStrings.xml')),'si').map(x=>tag(x,'t').map(t=>t.textContent).join('')):[];
  const rows=[];
  for(const name of Object.keys(files).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort().slice(0,3))for(const r of tag(xml(await open(name)),'row')){const row=[];for(const c of tag(r,'c')){const ref=(c.getAttribute('r')||'').replace(/\d/g,'');let i=0;for(const ch of ref)i=i*26+ch.charCodeAt(0)-64;i=ref?i-1:row.length;const t=c.getAttribute('t'),v=tag(c,'v')[0]?.textContent;row[i]=t==='s'?ss[+v]||'':t==='inlineStr'?tag(c,'t').map(x=>x.textContent).join(''):t==='str'?v:v==null?'':Number(v)}
   rows.push(Array.from(row,x=>x??''))}
  return rows;
 }
 return {operator,amount,date,csv,scan,summary,xlsx,OPS};
})();
if(typeof module!=='undefined')module.exports=Statement;
