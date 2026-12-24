'use strict';
// Lines: phone services, with opening hours computed on Italian time.
const Lines=(()=>{
 function easterMonday(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,mo=(h+l-7*m+114)/31|0,da=(h+l-7*m+114)%31+1;const t=new Date(Date.UTC(y,mo-1,da+1));return [t.getUTCMonth()+1,t.getUTCDate()].join('-')}
 const FIX=['1-1','1-6','4-25','5-1','6-2','8-15','11-1','12-8','12-25','12-26'];
 function rome(now){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,+x.value]));return {y:p.year,m:p.month,d:p.day,h:p.hour+p.minute/60}}
 function works(y,m,d){const w=new Date(Date.UTC(y,m-1,d)).getUTCDay();return w>0&&w<6&&!FIX.includes(m+'-'+d)&&!(y===2026&&m===10&&d===4)&&easterMonday(y)!==m+'-'+d}
 const names=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
 // Telefono Verde ISS: Monday to Friday, 10-16, public holidays closed.
 function green(now=new Date()){
  const r=rome(now);if(works(r.y,r.m,r.d)){if(r.h>=10&&r.h<16)return {open:true,text:'Risponde adesso, fino alle 16'};if(r.h<10)return {open:false,text:'Apre oggi alle 10'}}
  for(let i=1;i<9;i++){const t=new Date(Date.UTC(r.y,r.m-1,r.d+i));if(works(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()))return {open:false,text:'Riapre '+(i===1?'domani':names[t.getUTCDay()]+' '+t.getUTCDate())+' alle 10'}}
 }
 return {green,works};
})();
if(typeof module!=='undefined')module.exports=Lines;
