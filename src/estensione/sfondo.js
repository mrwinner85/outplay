// Keeps the blocking rules in step with the list. Removing a site takes 24 hours.
importScripts('domini.js');
const DAY=24*3600*1000;
const clean=v=>{let t=String(v||'').trim().toLowerCase().replace(/^[a-z]+:\/\//,'').replace(/[\/?#:].*$/,'').replace(/^www\./,'');try{t=new URL('http://'+t).hostname}catch{return ''}return /^([a-z0-9-]+\.)+[a-z0-9-]{2,}$/.test(t)?t:''};
async function state(){const v=await chrome.storage.local.get({added:[],off:[],pending:{}});return v}
async function apply(){
 const v=await state(),now=Date.now();let changed=false;
 for(const [d,t] of Object.entries(v.pending))if(t<=now){delete v.pending[d];v.added=v.added.filter(x=>x!==d);if(DOMINI.includes(d)&&!v.off.includes(d))v.off.push(d);changed=true}
 if(changed)await chrome.storage.local.set(v);
 const own=DOMINI.filter(d=>!v.off.includes(d)),old=(await chrome.declarativeNetRequest.getDynamicRules()).map(r=>r.id),rules=[];
 if(own.length)rules.push({id:1,priority:2,action:{type:'redirect',redirect:{extensionPath:'/fermo.html'}},condition:{requestDomains:own,resourceTypes:['main_frame']}},{id:2,priority:1,action:{type:'block'},condition:{requestDomains:own,resourceTypes:['sub_frame','xmlhttprequest','script','websocket']}});
 if(v.added.length)rules.push({id:3,priority:1,action:{type:'block'},condition:{requestDomains:v.added,resourceTypes:['main_frame','sub_frame','xmlhttprequest','script','websocket']}});
 await chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds:old,addRules:rules});
 const next=Math.min(...Object.values(v.pending));if(Number.isFinite(next))chrome.alarms.create('togli',{when:next+1000});else chrome.alarms.clear('togli');
 return v;
}
chrome.runtime.onInstalled.addListener(d=>{void apply();if(d.reason==='install')chrome.runtime.openOptionsPage()});
chrome.runtime.onStartup.addListener(()=>void apply());
chrome.alarms.onAlarm.addListener(()=>void apply());
chrome.action.onClicked.addListener(()=>chrome.runtime.openOptionsPage());
chrome.runtime.onMessage.addListener((m,_,reply)=>{(async()=>{
 const v=await state();
 if(m.do==='add'){const ds=String(m.v).split(/[\s,;]+/).map(clean).filter(Boolean);for(const d of ds){delete v.pending[d];if(DOMINI.includes(d))v.off=v.off.filter(x=>x!==d);else if(!v.added.includes(d))v.added.push(d)}await chrome.storage.local.set(v);reply({n:ds.length,...await apply()});return}
 if(m.do==='remove'){v.pending[m.v]=Date.now()+DAY;await chrome.storage.local.set(v)}
 if(m.do==='keep'){delete v.pending[m.v];await chrome.storage.local.set(v)}
 reply(await apply())})();return true});
