const C=require('./up_ParaLab/src/core.js'),fs=require('fs');
const src=fs.readFileSync('tables.py','utf8');const TEEN=JSON.parse(src.match(/^TEEN=(.*)$/m)[1]),ADULT=JSON.parse(src.match(/^ADULT=(.*)$/m)[1]);
const P=['Cosmic','NewTama','Tama','Land','Water','Sky','Forest','Tropical','Glacier'];
for(const n of ['neon','water','glacier']){const b=new Uint8Array(fs.readFileSync('roms/'+n+'.bin')),R=C.openRom(b),t=C.charTable(R.files[0]);
 if(n==='neon')console.log(JSON.stringify(t.find(c=>c.id===4162)));
 const by=new Map(t.map(c=>[c.id,c]));
 const nm=i=>{const c=by.get(i);if(!c)return '-';for(const k of ['name','nameId','text'])if(c[k]!==undefined){try{return typeof c[k]==='string'?c[k]:C.textGet(b,c[k]).trim()}catch(e){return '?'+e.message}}return '?'};
 for(const p of (n==='neon'?[0,1,2]:n==='water'?[3,4,5]:[6,7,8])){console.log(n,P[p],'TEEN',TEEN[p].map(i=>i+' '+nm(i)).join(', '));for(let l=0;l<4;l++)console.log('   line',l,ADULT[p].slice(4*l,4*l+4).map(i=>i+' '+nm(i)).join(', '))}}
