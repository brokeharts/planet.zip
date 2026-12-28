const C=require('./up_ParaLab/src/core.js'),fs=require('fs');const o={};
for(const n of ['neon','glacier','water']){const b=new Uint8Array(fs.readFileSync('roms/'+n+'.bin')),R=C.openRom(b),d=R.files[0];const u=(o)=>d[o]|d[o+1]<<8,u32=o=>(u(o)|u(o+2)<<16)>>>0;
 const st=n==='neon'?46:46,a=u32(4+36)*2,z=u32(8+36)*2;o[n]={};for(let p=a;p+st<=z;p+=st){const w=[];for(let i=0;i<st;i+=2)w.push(u(p+i));o[n][w[0]]=w;}
 const ids=Object.keys(o[n]).map(Number);console.log(n,ids.length,(z-a)/46,ids.filter(i=>i>=5000&&i<5400).length)
 // which column has values 1..27 spread
 for(let c=1;c<23;c++){const v=ids.filter(i=>i>=5000&&i<6000).map(i=>o[n][i][c]);const s=[...new Set(v)].sort((a,b)=>a-b);console.log(' col',c,s.length,s.slice(0,32).join(' '))}
 globalThis['T'+n]=o[n];}
fs.writeFileSync('items.json',JSON.stringify(o));
