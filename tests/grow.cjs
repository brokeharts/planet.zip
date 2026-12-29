// grow.cjs ROM OUT JSON : test copy with a Tamagotchi just before it grows
const fs=require('fs'),P=__dirname+'/up_ParaLab/src/';require(P+'saves.js');const S=globalThis.ParaLabSaves||require(P+'saves.js');
const [,,rom,out,js]=process.argv,o=JSON.parse(js);const b=new Uint8Array(fs.readFileSync(rom));
if(b.subarray(0xD86000,0xD8B000).every(x=>x===255))b.set(new Uint8Array(fs.readFileSync(__dirname+'/roms/neon.bin')).subarray(0xD86000,0xF00000),0xD86000); // our ROM has no save: take the dump's
const pages=new Map();for(let a=0xD85000;a<0xF7E000;a+=4096)pages.set(a,b.slice(a,a+4096));
let s={edition:8,pages};const pl=o.planet??1,STD={3:[2135,2157,2178][pl],4:[3136,3158,3179][pl],5:[4140,4162,4183][pl]};
s=S.neonProgressSet(s,o.stage===2?{level:10,care:true}:{id:STD[o.stage],stage:o.stage,level:10,care:true});
const cur=S.neonSettings(s.pages),p=new Uint8Array(cur.page),w=(a,v,n=1)=>{for(let i=0;i<n;i++)p[4+a+i]=v>>>(8*i)};
w(0x203,pl);w(0xF04,o.place??pl);p[303]=60;
if(o.id){w(0x114,o.id,2);if(o.stage>2)w(0x116,o.id,2)}
w(0x12F,o.care??4);
if(o.age!=null)w(0x158,o.age,4);
if(o.hist){w(0x131,o.hist.length);o.hist.forEach((v,i)=>w(0x132+i,v))}
if(o.food){w(0x13E,o.food.length);o.food.forEach((v,i)=>w(0x13F+i,v))}
w(0x15E,0,4);w(0x162,0,2);if(o.sec!=null)w(0x15E+2*pl,o.sec,2);
for(const [a,v] of o.raw||[])w(a,v);
let c=0;for(let i=4;i<4096;i++){c^=p[i];for(let k=0;k<8;k++)c=c&1?(c>>1)^0xA001:c>>1}
p[0]=c&255;p[1]=c>>8;p[2]=~c&255;p[3]=(~c>>8)&255;s.pages.set(0xD86000+4096*cur.index,p);
for(const [a,d] of s.pages)b.set(d,a);fs.writeFileSync(out,b);
