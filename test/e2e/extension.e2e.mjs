// Loads the real extension from the published zip and tries to open betting sites.
import {chromium,suite} from './kit.mjs';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createServer} from 'node:http';
const dir=mkdtempSync(tmpdir()+'/ext-'),prof=mkdtempSync(tmpdir()+'/prof-');
execFileSync('unzip',['-q',new URL('../../outplay-blocco.zip',import.meta.url).pathname,'-d',dir]);
const root=execFileSync('find',[dir,'-name','manifest.json']).toString().trim().replace(/\/manifest\.json$/,'');
await suite('extension',async({ok})=>{
 const web=createServer((q,r)=>r.end('REACHED '+q.headers.host));await new Promise(r=>web.listen(0,r));
 const c=await chromium.launchPersistentContext(prof,{channel:'chromium',headless:true,args:['--disable-extensions-except='+root,'--load-extension='+root,'--host-resolver-rules=MAP *:80 127.0.0.1:'+web.address().port,'--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable'],proxy:undefined});
 const sw=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker',{timeout:15000}),id=new URL(sw.url()).host;await new Promise(r=>setTimeout(r,1200));
 const p=await c.newPage();const visit=async u=>{await p.goto(u,{timeout:8000}).catch(()=>{});await p.waitForTimeout(300);return p.url()+' '+(await p.locator('body').innerText().catch(()=>''))};
 for(const d of ['http://www.sisal.it/','http://snai.it/scommesse','http://casino.bet365.it/'])ok((await visit(d)).startsWith('chrome-extension://'+id),d+' is stopped: '+(await visit(d)).slice(0,90));
 for(const d of ['http://www.example.org/','http://notsisal.it/'])ok(/REACHED/.test(await visit(d)),d+' is left alone: '+(await visit(d)).slice(0,90));
 await p.goto('chrome-extension://'+id+'/opzioni.html');ok((await p.locator('body').innerText()).length>60,'options page opens');
 await c.close();web.close();rmSync(dir,{recursive:true});rmSync(prof,{recursive:true,force:true});
});
