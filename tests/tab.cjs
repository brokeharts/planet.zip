const C=require('./up_ParaLab/src/core.js'),fs=require('fs');
for(const n of ['neon','glacier','water']){const R=C.openRom(new Uint8Array(fs.readFileSync('roms/'+n+'.bin')));const t=C.charTable(R.files[0]);const L=new Uint8Array(fs.readFileSync('roms/'+n+'.bin'));
console.log('==',n,t.length);const nm=c=>{try{return C.textGet(L,c.name)}catch(e){return '?'}};
const g={};for(const c of t){const k=c.stage+'/'+c.field;(g[k]=g[k]||[]).push(`${c.id}:a${c.animation}:l${c.line}r${c.rank}${c.flags?'f'+c.flags:''}:${c.stage<5?nm(c):''}`)}
for(const k of Object.keys(g).sort())console.log(k,g[k].length,g[k].slice(0,14).join(' '));}
