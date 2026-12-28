const C=require('./up_ParaLab/src/core.js'),fs=require('fs');const T=n=>{const b=new Uint8Array(fs.readFileSync(n)),s=new Map();for(let i=0;i<4000;i++)try{const t=C.textGet(b,i);if(t)s.set(t.replace(/\s+/g,' ').trim(),i)}catch(e){}return s};
const O=T('/home/user/paradise-ultimate/out/t30.bin');console.log('ours',O.size);
for(const n of ['glacier','water']){const s=T(`roms/${n}.bin`);const m=[...s].filter(([t])=>!O.has(t));console.log(n,s.size,'not in ours',m.length);for(const [t,i] of m)console.log('  ',i,JSON.stringify(t).slice(0,110))}
