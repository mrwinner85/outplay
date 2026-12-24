const $=i=>document.getElementById(i),send=m=>chrome.runtime.sendMessage(m);
function show(v){
 const list=[...v.added,...DOMINI.filter(d=>!v.off.includes(d))];$('n').textContent=list.length+(list.length===1?' sito bloccato':' siti bloccati');
 $('l').replaceChildren(...list.map(d=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button'),t=v.pending[d];s.textContent=d;if(t){const e=document.createElement('small');e.textContent=' si riapre '+new Date(t).toLocaleString('it-IT',{weekday:'long',hour:'2-digit',minute:'2-digit'});s.append(e)}b.type='button';b.textContent=t?'Lascialo bloccato':'Togli';b.setAttribute('aria-label',b.textContent+' '+d);b.onclick=async()=>show(await send({do:t?'keep':'remove',v:d}));li.append(s,b);return li}));
}
$('f').onsubmit=async e=>{e.preventDefault();const r=await send({do:'add',v:$('d').value});$('m').textContent=r.n?'Bloccato.':'Scrivi un indirizzo, come casino.com.';if(r.n)$('d').value='';show(r)};
send({do:'list'}).then(show);
