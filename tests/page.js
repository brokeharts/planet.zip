const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),crypto=require('crypto'),D=require('path').join(__dirname, '../docs'),R=require('path').join(__dirname,'../roms/');
const T={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0].replace('/planet.zip',''),p=D+(u==='/'?'/index.html':u);if(!fs.existsSync(p)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[p.split('.').pop()]);fs.createReadStream(p).pipe(r)}).listen(8124);
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1280,height:800},acceptDownloads:true}),p=await c.newPage(),log=[];
p.on('console',m=>log.push(m.type()+': '+m.text()));p.on('pageerror',e=>log.push('ERR '+e));p.on('request',r=>{if(!r.url().startsWith('http://localhost:8124')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))log.push('REQUEST '+r.url())});
await p.goto('http://localhost:8124/planet.zip/');await p.waitForTimeout(2300);await p.screenshot({path:(process.env.WORK)+'/a.png'});await p.screenshot({path:(process.env.WORK)+'/full.png',fullPage:true});
const idle=()=>p.waitForFunction(()=>!/Checking/.test(document.getElementById('status').textContent));
for(const f of['small.zip','mine.bin','edited.bin','noise.bin']){await p.setInputFiles('#file',(process.env.WORK)+'/f/'+f);await p.waitForTimeout(100);await idle();console.log(f,'->',await p.textContent('#fileMsg'))}
await p.setInputFiles('#file',[R+'glacier.bin',(process.env.WORK)+'/neon-menu.bin']);await p.waitForTimeout(100);await idle();console.log(await p.textContent('#status'),'|',await p.textContent('#folders'));
await p.setInputFiles('#file',[R+'water.bin']);await p.waitForTimeout(100);await idle();console.log(await p.textContent('#status'));
const get=async()=>{const t=Date.now();await p.click('#go');if(!get.s){await p.waitForTimeout(12000);get.s=1;await p.locator('#build').screenshot({path:(process.env.WORK)+'/mid.png'})}await p.waitForSelector('#save:not([hidden])',{timeout:240000});const s=(Date.now()-t)/1000;const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);const f=(process.env.WORK)+'/dl.bin';await d.saveAs(f);console.log(d.suggestedFilename(),s+'s',crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'))};
await get();await p.locator('#build').screenshot({path:(process.env.WORK)+'/done.png'});
await p.click('summary');await p.click('#opts label:last-child');await get();   // all options = the tested file
await p.click('label.switch');await get();
console.log('log',log);
const m=await b.newContext({...devices['iPhone 13']}),q=await m.newPage();await q.goto('http://localhost:8124/planet.zip/');await q.waitForTimeout(2300);await q.screenshot({path:(process.env.WORK)+'/m.png',fullPage:true});console.log('phone width',await q.evaluate(()=>document.documentElement.scrollWidth+'/'+innerWidth));
await b.close();srv.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
