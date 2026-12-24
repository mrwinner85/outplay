'use strict';
const RouletteRender=(()=>{
 const tau=2*Math.PI,step=tau/37;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>{const x=clamp(v);return x*x*(3-2*x)};
 const modulo=(v,n)=>((v%n)+n)%n;
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=()=>typeof TableRoom!=='undefined'?TableRoom.spinDuration('roulette'):3500;
 const pocketAngle=n=>Math.max(0,Physics.order.indexOf(n))*step;
 // At rest the announced pocket faces the lens, slightly off axis.
 const landing=n=>Number.isInteger(n)?Math.sin((n+2)*5.37)*.34:0;
 function trajectory(n,prior,t,moving=true){
  const end=landing(n)-pocketAngle(n),start=landing(prior)-pocketAngle(prior);
  const degrees=tau*2+modulo(end-start,tau),time=clamp(t);
  // The last 35% of screen time follows the final 14% of physical motion.
  const p=time<.65?time*.86/.65:.86+(time-.65)*.14/.35;
  const travel=1-(1-p)**2.2;
  const rotor=moving?start+degrees*travel:end;
  const arrival=ease((p-.58)/.4),rattle=clamp((p-.62)/.33);
  const wave=Math.sin(rattle*Math.PI*5)*(1-rattle);
  const ring=1.975, track=2.975;
  const radius=moving?track+(ring-track)*arrival+.082*wave:ring;
  const azimuth=moving?landing(n)+(1-travel)*tau*3.9+wave*.15:landing(n);
  const height=moving?.179+(.76-.179)*(1-arrival)+Math.abs(wave)*.24:.179;
  return {rotor,azimuth,radius,height,x:Math.sin(azimuth)*radius,z:Math.cos(azimuth)*radius,age:p};
 }
 const library=(()=>{
  let pending;
  return ()=>pending||(pending=import('./vendor/three-0.160.1.mjs').catch(e=>{pending=null;throw e}));
 })();
 function surface(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));return c;
 }
 function painted(T,c){
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
 }
 function woodMap(T){
  const size=512;
  const c=surface(size,size,ctx=>{
   const im=ctx.createImageData(size,size);
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const a=tau*x/size,b=tau*y/size;
    const phase=b*42+1.3*Math.sin(a*3+b*2)+.7*Math.sin(a*5-b*4)+.23*Math.sin(a*13);
    const fine=Math.sin(phase*3+a*4)*2.2+Math.cos(phase*7+a*6)*1.3;
    const grain=3.7*Math.sin(phase)+2.2*Math.cos(phase*2+b)+7*Math.sin(b*6+Math.sin(a));
    const mote=((Math.imul(x+33,7621)^Math.imul(y+9,11579))>>>1)%9-4;
    const shade=fine+grain+mote*.34,p=4*(y*size+x);
    im.data[p]=94+shade*1.4;im.data[p+1]=42+shade*.8;im.data[p+2]=24+shade*.56;im.data[p+3]=255;
   }ctx.putImageData(im,0,0);
  });
  const map=painted(T,c);map.wrapS=T.RepeatWrapping;map.repeat.x=3;return map;
 }
 function reflection(T,renderer){
  const c=surface(1024,512,ctx=>{
   const grad=ctx.createLinearGradient(0,0,0,512);
   for(const [p,v] of [[0,'#e6d5b9'],[.25,'#404a4a'],[.48,'#111818'],[.55,'#536062'],[.64,'#211d19'],[1,'#171410']])grad.addColorStop(p,v);
   ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512);
   for(const [x,y,w,h,color] of [[55,45,174,83,'#fff8d8'],[300,79,48,139,'#ecf7ff'],[575,95,121,24,'#ffe7b6'],[775,45,157,59,'#ffefd5'],[470,155,21,63,'#cae8ed'],[953,139,18,52,'#b9eeff']]){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
   }
  });
  const tex=painted(T,c);tex.mapping=T.EquirectangularReflectionMapping;
  const pm=new T.PMREMGenerator(renderer),target=pm.fromEquirectangular(tex);
  tex.dispose();pm.dispose();return target;
 }
 function numberMap(T){
  const w=4070,h=144,cell=w/37;
  return painted(T,surface(w,h,c=>{
   for(const [i,n] of Physics.order.entries()){
    const x=i*cell,col=Physics.color(n),pair={red:['#a92422','#721818'],black:['#141919','#292d2b'],green:['#126343','#083e2a']}[col];
    const fill=c.createLinearGradient(0,0,0,h);fill.addColorStop(0,pair[0]);fill.addColorStop(1,pair[1]);
    c.fillStyle=fill;c.fillRect(x,0,cell,h);c.fillStyle='#d9b983';c.fillRect(x,0,1.3,h);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff0cb';c.font='bold 76px Georgia,serif';c.fillText(n,x+cell/2,76);
   }
  }));
 }
 function ringGeo(T,inR,inY,outR,outY,segments,indexedColors=false){
  const pos=[],uv=[],cols=[],idx=[];
  for(let i=0;i<segments;i++){
   const a=(i/segments)*tau-step/2,b=((i+1)/segments)*tau-step/2;
   const add=(r,y,angle,u,v)=>{pos.push(r*Math.sin(angle),y,r*Math.cos(angle));uv.push(u,v)};
   add(inR,inY,a,i/segments,1);add(inR,inY,b,(i+1)/segments,1);
   add(outR,outY,b,(i+1)/segments,0);add(outR,outY,a,i/segments,0);
   const offset=4*i;idx.push(offset,offset+2,offset+1,offset,offset+3,offset+2);
   if(indexedColors){
    const col=Physics.color(Physics.order[Math.floor(i/segments*37)]),v=new T.Color({red:0x861c17,black:0x181b19,green:0x0f5939}[col]);
    for(let j=0;j<4;j++)cols.push(v.r,v.g,v.b);
   }
  }
  const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(cols.length)g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  g.computeVertexNormals();return g;
 }
 function makeScene(T){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',premultipliedAlpha:true});
  renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19;renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.07,90),rotor=new T.Group();
  scene.add(rotor);const env=reflection(T,renderer);scene.environment=env.texture;
  const mat=(color,metalness,roughness,options={})=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...options});
  const gold=mat(0xddb677,.93,.22),polish=mat(0xf2d199,.94,.13),steel=mat(0xc9ccc3,.86,.21);
  const dark=mat(0x222520,.68,.29),wood=new T.MeshPhysicalMaterial({map:woodMap(T),metalness:.12,roughness:.29,clearcoat:1,clearcoatRoughness:.18,side:T.DoubleSide});
  const black=mat(0x30251b,.22,.28),pocket=mat(0xffffff,.19,.38,{vertexColors:true}),ivory=new T.MeshPhysicalMaterial({color:0xf7f1dc,roughness:.17,clearcoat:.9,metalness:.03});
  function mesh(geometry,material,parent=scene){const m=new T.Mesh(geometry,material);parent.add(m);return m}
  const lathe=(profile,material,parent=scene)=>mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),148),material,parent);
  function trim(r,y,rad,material,parent=scene){const m=mesh(new T.TorusGeometry(r,rad,10,148),material,parent);m.rotation.x=Math.PI/2;m.position.y=y;return m}
  const light=(color,power,x,y,z)=>{const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)};
  scene.add(new T.HemisphereLight(0xfdf6e3,0x405048,1.40));light(0xffe7bf,3.0,-3,7,4);light(0xb9deed,2.0,4,5,-3);light(0xffefd5,1.2,0,2,-4);
  const shadowTex=painted(T,surface(256,256,c=>{const g=c.createRadialGradient(128,128,74,128,128,128);g.addColorStop(0,'rgba(0,0,0,.84)');g.addColorStop(.76,'rgba(0,0,0,.66)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}));
  const shade=mesh(new T.PlaneGeometry(7.7,7.7),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));shade.rotation.x=-Math.PI/2;shade.position.y=-.34;
  lathe([[.02,-.27],[3.12,-.27],[3.22,-.23],[3.31,-.12],[3.33,.03],[3.33,.29],[3.29,.39],[3.25,.61],[3.17,.75],[3.12,.78],[3.045,.76],[3.02,.72],[2.98,.66],[2.96,.62],[2.84,.50],[2.70,.34],[2.56,.23],[2.48,.19]],wood);
  trim(3.29,-.09,.027,gold);trim(3.326,.19,.019,gold);trim(3.28,.43,.018,dark);trim(3.095,.766,.022,polish);trim(2.99,.666,.017,steel);trim(2.465,.185,.025,gold);
  lathe([[2.45,.175],[2.50,.21],[2.53,.215]],dark);
  const deflectors=new T.InstancedMesh(new T.OctahedronGeometry(1,0),steel,12);scene.add(deflectors);
  const obj=new T.Object3D();
  for(let i=0;i<12;i++){const a=i*tau/12+.13;obj.position.set(Math.sin(a)*2.74,.439,Math.cos(a)*2.74);obj.rotation.set(0,a,0);obj.scale.set(i%2?.109:.05,.052,i%2?.046:.119);obj.updateMatrix();deflectors.setMatrixAt(i,obj.matrix)}
  lathe([[.025,-.04],[1.75,-.04],[1.80,.09],[1.77,.136],[1.62,.136],[1.15,.265],[.70,.41],[.47,.449],[.28,.53],[.02,.53]],wood,rotor);
  trim(1.74,.12,.026,polish,rotor);trim(.59,.43,.014,gold,rotor);
  mesh(ringGeo(T,1.76,.067,2.18,.104,37*3,true),pocket,rotor);
  mesh(ringGeo(T,2.175,.145,2.464,.177,37*4),mat(0xffffff,.23,.30,{map:numberMap(T)}),rotor);
  trim(2.175,.14,.022,polish,rotor);trim(2.463,.174,.016,polish,rotor);
  const frets=new T.InstancedMesh(new T.BoxGeometry(1,1,1),steel,37);
  for(let i=0;i<37;i++){const a=(i+.5)*step;obj.position.set(Math.sin(a)*1.969,.126,Math.cos(a)*1.969);obj.rotation.set(0,a,0);obj.scale.set(.023,.093,.418);obj.updateMatrix();frets.setMatrixAt(i,obj.matrix)}rotor.add(frets);
  lathe([[.03,.43],[.37,.43],[.397,.46],[.383,.51],[.30,.52],[.286,.56],[.22,.58],[.168,.64],[.12,.75],[.112,.98],[.155,1.01],[.17,1.05],[.11,1.09],[.104,1.21],[.145,1.23],[.143,1.27],[.09,1.31],[.05,1.34],[.015,1.34]],polish,rotor);
  trim(.319,.519,.017,dark,rotor);trim(.145,.633,.014,gold,rotor);
  const rodGeo=new T.CylinderGeometry(.047,.029,.51,18),finial=new T.SphereGeometry(.081,18,12);
  for(let j=0;j<4;j++){const a=j*tau/4+.24,p=mesh(rodGeo,gold,rotor);p.position.set(Math.sin(a)*.29,.994,Math.cos(a)*.29);p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.sin(a),.09,Math.cos(a)).normalize());const end=mesh(finial,polish,rotor);end.position.set(Math.sin(a)*.57,1.014,Math.cos(a)*.57)}
  const ball=mesh(new T.SphereGeometry(.086,24,16),ivory);
  const ballShadow=mesh(new T.PlaneGeometry(.27,.27),new T.MeshBasicMaterial({map:shadowTex,color:0x392315,transparent:true,opacity:.60,depthWrite:false}));ballShadow.rotation.x=-Math.PI/2;
  const lamps=Array.from({length:3},()=>{
   const mount=new T.Group();rotor.add(mount);
   const glow=mesh(new T.RingGeometry(.065,.112,24),new T.MeshBasicMaterial({color:0xffc34d,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false}),mount);
   glow.rotation.x=-Math.PI/2;glow.position.set(0,.157,1.967);
   const points=[[.13,1.60,1.76],[.04,1.29,1.82],[.19,.99,1.84],[-.06,1.035,1.9],[.025,.65,1.92],[-.09,.69,1.94],[0,.172,1.967]];
   const line=new T.Line(new T.BufferGeometry().setFromPoints(points.map(x=>new T.Vector3(...x))),new T.LineBasicMaterial({color:0xffe6a6,transparent:true,depthWrite:false}));
   const trace=new T.Group();trace.add(line);
   // Tapered luminous facets keep the bolt legible on GPUs limited to one-pixel lines.
   for(let i=1;i<points.length;i++){
    const from=new T.Vector3(...points[i-1]),to=new T.Vector3(...points[i]),v=to.clone().sub(from);
    const stroke=mesh(new T.CylinderGeometry(.011,.017,v.length(),5),new T.MeshBasicMaterial({color:0xffc25a,transparent:true,opacity:.83,depthWrite:false}),trace);
    stroke.position.copy(from).lerp(to,.5);stroke.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
   }
   mount.add(trace);mount.visible=false;
   return {mount,trace,glow};
  });
  return {renderer,scene,camera,rotor,ball,ballShadow,env,lamps};
 }
 function aim(T,rig,w,h,mode,pose,hasBall){
  const aspect=w/Math.max(h,1),{camera}=rig;camera.aspect=aspect;camera.fov=34;
  const top=mode==='top',detail=mode==='ball'&&hasBall;
  // Keep both the outer rim and the spindle in frame in wide and portrait viewports.
  const span=top?6.93:4.65;
  const distance=Math.max(span,6.98/aspect)/(2*Math.tan(camera.fov*Math.PI/360))+.64;
  if(detail){
   const track=ease((pose.age-.58)/.36);
   const px=pose.x*track,pz=1.93+(pose.z-1.93)*track;
   const focus=new T.Vector3(px*.82,.17,pz*.85),d=Math.max(3.5,3.6/aspect);
   camera.position.set(focus.x+d*.22,focus.y+d*.83,focus.z+d*.54);camera.lookAt(focus);
  }else{
   const targetY=top?.14:.19;
   const elevation=top?1.535:.58;
   camera.position.set(0,targetY+distance*Math.sin(elevation),distance*Math.cos(elevation));camera.lookAt(0,targetY,0);
  }
  camera.updateProjectionMatrix();
 }
 let shared=null,loading=null,host=null,raf=0,observer=null,art=null,artReady=null,fallback=null,run=null,lastState={row:null,moving:false,camera:'total'},sizeKey='',failed=false,quality=1,lastFrame=0,slow=0;
 const mode=c=>({wide:'total',detail:'ball',auto:'total',total:'total',top:'top',ball:'ball'}[c]||'total');
 function markup(row,camera='total'){
  return '<div class="prive-wheel" data-prive-wheel data-wheel-camera="'+mode(camera)+'" role="img" aria-label="Ruota europea a zero singolo"><img class="prive-wheel-poster" src="media/wheel-studio.webp" alt=""></div>';
 }
 function start(row,prior){
  if(!row||row.game!=='roulette'||run?.id===row.id)return;
  run={id:row.id,prior:prior?.outcome??lastState.row?.outcome??null,at:performance.now(),duration:duration()};
 }
 function paint2D(pose,t,active){
  if(!art||!host||!fallback)return;
  const ctx=fallback.getContext('2d');if(!ctx)return;
  const n=lastState.row?.outcome,detail=lastState.camera==='ball';
  // Reuse the photographed rotor, wood and spokes; use the same terminal pocket and timing as WebGL.
  WheelStudio.paint(ctx,art,n,active?{prior:run?.prior}:null,t,detail?'detail':'wide',reduced());
 }
 // One finished frame, timed: a queue of slow frames would freeze the page before `pace` could notice.
 function probe(w,h){
  const {rig}=shared,gl=rig.renderer.getContext(),px=new Uint8Array(4);
  const time=()=>{const t=performance.now();rig.renderer.render(rig.scene,rig.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t};
  aim(shared.T,rig,w,h,lastState.camera,null,false);
  let ms=time();if(ms>60)ms=Math.min(ms,time());
  if(ms>140)failed='slow';else if(ms>50)quality=.6;
 }
 function resize(){
  if(!host||!shared)return;
  const w=Math.round(host.clientWidth),h=Math.round(host.clientHeight);
  if(w<2||h<2)return;
  const key=w+'x'+h;if(sizeKey===key)return;
  sizeKey=key;shared.rig.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65)*quality);shared.rig.renderer.setSize(w,h,false);probe(w,h);
 }
 // Without a real graphics card the 3D wheel can stall the whole table: first lower the resolution, then use the photographed wheel.
 function drop3D(){
  const canvas=shared?.rig.renderer.domElement;shared=null;failed=true;canvas?.remove();if(host)delete host.dataset.renderer;mountCanvas();
 }
 function pace(now,active){
  const gap=lastFrame?now-lastFrame:0;lastFrame=active?now:0;
  if(!active||!shared||!gap)return;
  slow=gap>140?slow+1:Math.max(0,slow-1);
  if(slow<3&&gap<900)return;
  slow=0;if(quality===1&&gap<900){quality=.6;sizeKey=''}else if(art)drop3D();
 }
 function render(now){
  cancelAnimationFrame(raf);raf=0;if(!host?.isConnected||document.hidden)return;
  const {row,moving,camera}=lastState;
  const active=!!(row&&moving&&run?.id===row.id&&!reduced());
  const t=active?clamp((now-run.at)/run.duration):1;
  const pose=trajectory(row?.outcome,run?.prior,t,active);
  pace(performance.now(),active&&t<1);
  if(shared){
   resize();
  }
  if(shared&&failed==='slow'&&art)drop3D();
  if(shared){
   const {T,rig}=shared;
   for(let i=0;i<rig.lamps.length;i++){
    const light=row?.lightning?.[i],lamp=rig.lamps[i];lamp.mount.visible=!!light;
    if(light){
     lamp.mount.rotation.y=pocketAngle(light.n);lamp.trace.visible=active&&t<.48&&!reduced();
     lamp.trace.scale.y=.80+.2*Math.cos(t*8+i*1.2);lamp.glow.material.opacity=active?.68+.22*Math.sin(t*8+i):.75;
    }
   }
   rig.rotor.rotation.y=pose.rotor;rig.ball.visible=rig.ballShadow.visible=Number.isInteger(row?.outcome);
   rig.ball.position.set(pose.x,pose.height,pose.z);rig.ballShadow.position.set(pose.x,Math.min(pose.height-.065,.105),pose.z);
   aim(T,rig,host.clientWidth,host.clientHeight,camera,pose,rig.ball.visible);
   rig.renderer.render(rig.scene,rig.camera);
  }else paint2D(pose,t,active);
  if(active&&t<1)raf=requestAnimationFrame(render);
 }
 function mountCanvas(){
  if(!host?.isConnected)return;
  if(shared){
   const canvas=shared.rig.renderer.domElement;canvas.className='prive-wheel-webgl';
   if(canvas.parentElement!==host)host.appendChild(canvas);host.dataset.renderer='webgl';
   if(fallback?.parentElement===host)fallback.remove();
  }else if(art&&fallback){
   if(fallback.parentElement!==host)host.appendChild(fallback);host.dataset.renderer='photo';
  }
 }
 function prepare(){
  if(!artReady&&typeof WheelStudio!=='undefined'){
   artReady=WheelStudio.assets().then(a=>{art=a;fallback=document.createElement('canvas');fallback.width=fallback.height=1254;fallback.className='prive-wheel-photo';if(!shared){mountCanvas();render(performance.now())}}).catch(()=>{});
  }
  if(!loading&&!failed){
   loading=library().then(T=>{const rig=makeScene(T);shared={T,rig};sizeKey='';
    rig.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!shared)return;drop3D();render(performance.now())});
    mountCanvas();render(performance.now());
   }).catch(()=>{failed=true;mountCanvas();render(performance.now())});
  }
 }
 function attach(row,moving=false,camera='total'){
  const next=document.querySelector('[data-prive-wheel]');if(!next){leave();return}
  if(row&&moving&&run?.id!==row.id)start(row,lastState.row);
  lastState={row,moving:!!moving,camera:mode(camera)};next.dataset.wheelCamera=lastState.camera;
  if(host!==next){observer?.disconnect();host=next;sizeKey='';if(typeof ResizeObserver==='function'){observer=new ResizeObserver(()=>render(performance.now()));observer.observe(host)}}
  mountCanvas();prepare();render(performance.now());
 }
 function leave(){cancelAnimationFrame(raf);raf=0;observer?.disconnect();host=null}
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{lastFrame=0;if(!document.hidden&&host?.isConnected)render(performance.now())});
 return {markup,start,attach,leave,trajectory};
})();

