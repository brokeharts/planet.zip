// adult.cjs ROM OUT planet place : test copy only: level 10, adult of that planet, full travel fuel, cared for
const fs=require('fs'),P=__dirname+'/up_ParaLab/src/';require(P+'saves.js');const S=globalThis.ParaLabSaves||require(P+'saves.js');
const F=require(P+'feld.js');const FUEL=+process.env.FUEL;
const [,,rom,out,pl=0,place]=process.argv;const b=new Uint8Array(fs.readFileSync(rom));
const pages=new Map();for(let a=0xD85000;a<0xF7E000;a+=4096)pages.set(a,b.slice(a,a+4096));
let s={edition:8,pages};s=S.neonProgressSet(s,process.env.BABY?{level:10,care:true}:{id:[4140,4162,4183][pl],stage:5,level:10,care:true});
const cur=S.neonSettings(s.pages),p=new Uint8Array(cur.page);p[4+0x203]=+pl;p[4+0xF04]=+(place??pl);p[FUEL]=60;
let c=0;for(let i=4;i<4096;i++){c^=p[i];for(let k=0;k<8;k++)c=c&1?(c>>1)^0xA001:c>>1}
p[0]=c&255;p[1]=c>>8;p[2]=~c&255;p[3]=(~c>>8)&255;s.pages.set(0xD86000+4096*cur.index,p);
for(const [a,d] of s.pages)b.set(d,a);fs.writeFileSync(out,b);console.log(JSON.stringify(S.neonProgress(s)).slice(0,120),'settings page',cur.index);
