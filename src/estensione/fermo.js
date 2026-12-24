const f=Date.now()+600000,t=document.getElementById('t');setInterval(()=>{const s=Math.max(0,Math.ceil((f-Date.now())/1000));t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},500);
