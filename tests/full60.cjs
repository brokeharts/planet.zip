// full60.cjs ROM : all 60 homes filled with 60 different Tamas, biggest records first in the fields
const fs=require('fs'),P=__dirname+'/up_ParaLab/src/',S=require(P+'saves.js');
const f=process.argv[2],rom=new Uint8Array(fs.readFileSync(f)),recs=fs.readdirSync('recs').sort().slice(0,60);
const size=p=>p>2&&p<6?4:8,addr=(p,s)=>p<3?0xE52000+(8*p+s)*0x4000:0xDBE000+((p<6?4*(p-3):8*(p-3)-12)+s)*0x4000;let k=0;const who={};const REF=process.argv[3]?+process.argv[3]:0;
for(const p of [3,4,5,6,7,8,0,1,2]){who[p]=[];for(let s=0;s<size(p);s++){const r=recs[k++];rom.set(fs.readFileSync('recs/'+r).subarray(0,0x4000),addr(p,s));who[p].push(+r.slice(3,7));}}
if(REF)for(let s=0;s<8;s++){const r=recs.find(x=>+x.slice(3,7)===who[REF][s%who[REF].length]);rom.set(fs.readFileSync('recs/'+r).subarray(0,0x4000),addr(0,s));}
// the list of who lives where, in the newest settings page
let best=null;const u=(o)=>(rom[o]|rom[o+1]<<8|rom[o+2]<<16|rom[o+3]<<24)>>>0;
const m=new Map(S.NEON_SETTINGS.map(a=>[a,rom.subarray(a,a+0x1000)])),q=S.neonSettings(m),pg=q.page;
for(let p=0;p<3;p++)pg.set(REF&&REF<6?[0x30,0x0F,0,0]:[0x70,0xFF,0,0],4+0x208+4*p);pg.set([0x48,0x4F,0x4D,0x45],4+0xFA0);pg.set([8,0,0,0],4+0xFA4);for(let p=3;p<9;p++)pg.set(size(p)==4?[0x30,0x0F,0,0]:[0x70,0xFF,0,0],4+0xFA8+4*(p-3));
S.sealSettings(pg);const a=S.NEON_SETTINGS[q.index];rom.set(pg,a);fs.writeFileSync(f,rom);if(!REF)fs.writeFileSync('who.json',JSON.stringify(who));console.log(JSON.stringify(who));
