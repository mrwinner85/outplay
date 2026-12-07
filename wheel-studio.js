'use strict';
const WheelStudio=(()=>{
 const size=1254,center=size/2,turn=Math.PI*2,step=turn/37;
 let loaded;
 function texture(photo){
  const layer=document.createElement('canvas');layer.width=layer.height=size;
  const c=layer.getContext('2d');c.translate(center,center);
  c.save();c.beginPath();c.arc(0,0,426,0,turn);c.clip();c.drawImage(photo,-center,-center,size,size);c.restore();
  for(const [i,n] of Physics.order.entries()){
   c.save();c.rotate(i*step);
   function band(inner,outer,fill){c.beginPath();c.arc(0,0,outer,-Math.PI/2-step/2,-Math.PI/2+step/2);c.arc(0,0,inner,-Math.PI/2+step/2,-Math.PI/2-step/2,true);c.closePath();c.fillStyle=fill;c.fill()}
   const color=Physics.color(n),pair={red:['#690d0b','#bc2618'],black:['#10100f','#29251f'],green:['#073e25','#197141']}[color];
   const shading=c.createLinearGradient(0,-424,0,-260);shading.addColorStop(0,pair[1]);shading.addColorStop(.42,pair[0]);shading.addColorStop(.46,'#dec49a');shading.addColorStop(.48,'#452e18');shading.addColorStop(.53,pair[0]);shading.addColorStop(1,pair[1]);
   band(254,426,shading);
   c.fillStyle='#f9e5be';c.font='bold 38px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(n,0,-387);
   c.rotate(step/2);c.fillStyle='#4d3522';c.fillRect(-3,-349,7,96);c.fillStyle='#f3dab0';c.fillRect(-3,-349,3,96);c.restore();
  }
  for(const r of [254,349,425]){c.beginPath();c.arc(0,0,r,0,turn);c.strokeStyle='#d7b888';c.lineWidth=3;c.stroke()}
  return layer;
 }
 function assets(){if(!loaded)loaded=new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok({photo:img,rotor:texture(img)});img.onerror=()=>{loaded=null;fail(Error('wheel'))};img.src='media/wheel-studio.webp'});return loaded}
 const finalAngle=n=>-Math.max(0,Physics.order.indexOf(n))*step;
 const smooth=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)};
 function frame(n,run,t,mode='wide',reduced=false){
  // The director spends the last 46% of screen time on the final 26% of motion.
  // Both cameras sample the same physical trajectory and the same final pocket.
  const p=run&&!reduced?(t<.54?t*(.74/.54):.74+(t-.54)*(.26/.46)):t;
  const start=finalAngle(run?.prior),end=finalAngle(n),ease=1-(1-p)**2;
  const angle=run?start+(turn*2+((end-start)%turn+turn)%turn)*ease:end;
  const fall=Math.max(0,Math.min(1,(p-.57)/.35));
  const radius=304+191*(1-fall)**2+(run?Math.abs(Math.sin(fall*Math.PI*4))*14*(1-fall):0);
  const azimuth=-Math.PI/2+(1-ease)*turn*3;
  const ballX=center+Math.cos(azimuth)*radius,ballY=center+Math.sin(azimuth)*radius;
  const close=n==null?0:mode==='detail'?1:mode==='auto'&&run&&!reduced?smooth((t-.52)/.24):0;
  // Keep the crop on the physical wheel face, even with the ball near the rim.
  const zoom=1+1.15*close;
  const half=size/(2*zoom);
  const focus=v=>Math.min(size-half,Math.max(half,center+(v-center)*close));
  return {angle,ballX,ballY,zoom,focusX:focus(ballX),focusY:focus(ballY)};
 }
 function paint(ctx,art,n,run,t,mode,reduced){
  const {angle,ballX,ballY,zoom,focusX,focusY}=frame(n,run,t,mode,reduced);
  ctx.save();ctx.translate(center,center);ctx.scale(zoom,zoom);ctx.translate(-focusX,-focusY);
  ctx.drawImage(art.photo,0,0,size,size);ctx.save();ctx.translate(center,center);ctx.rotate(angle);ctx.drawImage(art.rotor,-center,-center);ctx.restore();
  if(n!=null){
   ctx.save();ctx.translate(ballX,ballY);ctx.shadowBlur=7;ctx.shadowOffsetY=5;ctx.shadowColor='#20140ed0';
   const g=ctx.createRadialGradient(-4,-6,1,0,0,14);g.addColorStop(0,'#fffef6');g.addColorStop(.5,'#f2ebd8');g.addColorStop(1,'#918477');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,14,0,turn);ctx.fill();ctx.restore();
  }
  ctx.restore();
 }
 return {assets,paint,finalAngle,frame};
})();
