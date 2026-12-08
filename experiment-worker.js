'use strict';
importScripts('maths.js','pioggia-model.js','table-engine.js','draw-math.js','bj-strategy.js','poker-strategy.js','table-model.js','experiment-model.js');
self.onmessage=({data:cfg})=>{
 try{
  const single=experimentPath(cfg),paths=[];
  for(let i=0;i<100;i++){
   const p=experimentPath(cfg);p.stopped=p.paid<cfg.count;paths.push(p);
   if((i+1)%5===0)self.postMessage({progress:i+1});
  }
  self.postMessage({single,paths,group:summarizePlayers(paths)});
 }catch(error){self.postMessage({error:error.message})}
};
