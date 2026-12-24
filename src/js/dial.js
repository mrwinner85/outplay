'use strict';
// Dial: the clock casinos leave out. 24 segments, midnight on top.
const Dial=(()=>{
 const P=(r,a)=>{const t=(a-90)*Math.PI/180;return (200+r*Math.cos(t)).toFixed(2)+' '+(200+r*Math.sin(t)).toFixed(2)};
 const seg=(i,r1,r2,gap=1.5)=>{const a=i*15+gap,b=(i+1)*15-gap;return 'M'+P(r2,a)+'A'+r2+' '+r2+' 0 0 1 '+P(r2,b)+'L'+P(r1,b)+'A'+r1+' '+r1+' 0 0 0 '+P(r1,a)+'Z'};
 function ring(levels,cls='',extra=''){
  return '<svg viewBox="0 0 400 400" class="ring '+cls+'" aria-hidden="true">'+levels.map((v,i)=>'<path style="--i:'+i+';--v:'+(v?(.3+.7*v).toFixed(2):0)+'" class="'+(v?'lit':'')+'" d="'+seg(i,152,192)+'"/>').join('')+extra+'</svg>';
 }
 function html(){
  const h=Insights.hours(s),w=Insights.window2(s),n=new Date(),deg=(n.getHours()*60+n.getMinutes())/4;
  const marks=[[0,'0'],[6,'6'],[12,'12'],[18,'18']].map(([a,t])=>{const [x,y]=P(130,a*15).split(' ');return '<text x="'+x+'" y="'+y+'">'+t+'</text>'}).join('');
  const label=w?'Le ore in cui la voglia arriva più spesso: dalle '+w.from+' alle '+w.to+'.':'Nessuna ora ancora segnata.';
  return '<figure class="dial" role="img" aria-label="'+label+'">'+ring(h.level,'',marks+'<g id="hand" style="--deg:'+deg+'deg"><path d="M200 60V2"/></g>')+'<div class="dial-c"><b id="dial-t">'+n.toTimeString().slice(0,5)+'</b><span id="dial-s">'+state(w,n)+'</span></div></figure>';
 }
 function state(w,n){
  if(!w)return 'Le tue ore difficili si accenderanno qui';
  const d=(w.from-n.getHours()+24)%24,inside=(n.getHours()-w.from+24)%24<2;
  return inside?'Ora difficile, fino\u00a0alle\u00a0'+w.to:d<=3?'Fra poco le tue ore difficili':'Ore difficili dalle '+w.from+' alle '+w.to;
 }
 function tick(){const t=$('#dial-t');if(!t)return;const n=new Date();t.textContent=n.toTimeString().slice(0,5);$('#dial-s').textContent=state(Insights.window2(s),n);$('#hand').style.setProperty('--deg',(n.getHours()*60+n.getMinutes())/4+'deg')}
 return {ring,html,tick,seg};
})();
