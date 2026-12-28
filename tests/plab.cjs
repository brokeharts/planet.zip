// plab.cjs ROM OUT ticks,... : ParaLab's own app in a browser (offline): open the ROM, tick the menu options, Save As
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const [,,rom,out,ticks]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:900},acceptDownloads:true});
 await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{try{localStorage.setItem('lang','en')}catch(e){}
  window.__t=[];new MutationObserver(m=>{for(const x of m)for(const n of x.addedNodes){const s=(n.textContent||'').trim();if(s&&s.length<200)__t.push(s)}}).observe(document,{childList:true,subtree:true})});
 await p.goto('file://'+process.cwd()+'/up_ParaLab/dist/ParaLab.html');await p.setInputFiles('#fileRom',rom);
 await p.waitForFunction(()=>!document.querySelector('#btnSave').disabled||document.querySelector('[data-tab="feld"]').offsetParent,null,{timeout:60000});await p.waitForTimeout(1500);
 await p.evaluate(()=>document.querySelector('[data-tab="feld"]').click());await p.waitForTimeout(500);
 const list=await p.evaluate(()=>[...document.querySelectorAll('.menu-option input[type=checkbox], #appsOnlyOn, #feldOn, #bagOn, #tamaOn')].map(e=>e.id+(e.checked?'=on':'')+(e.disabled?' (not possible)':'')));console.log('options',list.join(', '));
 for(const t of (ticks||'').split(',').filter(Boolean)){const r=await p.evaluate(i=>{const e=document.getElementById(i);if(!e)return'missing';if(e.disabled)return'disabled';if(!e.checked)e.click();return e.checked},t);console.log('tick',t,r);await p.waitForTimeout(200)}
 await p.screenshot({path:out+'.png'});await p.evaluate(()=>{__t.length=0});
 const dl=p.waitForEvent('download',{timeout:45000}).catch(()=>null);await p.evaluate(()=>document.querySelector('#btnSave').click());
 const d=await dl;if(d){await d.saveAs(out);console.log('saved',d.suggestedFilename(),fs.statSync(out).size)}else console.log('no file; messages:',JSON.stringify((await p.evaluate(()=>[...new Set(__t)])).slice(-12)),'| on screen:',await p.evaluate(()=>(document.querySelector('#toast,.toast')||{}).textContent));
 if(errs.length)console.log('page errors',errs.slice(0,3));await b.close()})().catch(e=>{console.log('FAILED',e.message);process.exit(1)});
