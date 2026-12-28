const C=require('./up_ParaLab/src/core.js'),fs=require('fs');const u16=(x,o)=>x[o]|x[o+1]<<8;
const U=require('/home/user/paradise-ultimate/build.cjs');const T={};
for(const n of ['neon','water','glacier','ult']){const b=new Uint8Array(fs.readFileSync(n==='ult'?'/home/user/paradise-ultimate/out/t28.bin':'roms/'+n+'.bin')),R=C.openRom(b),t=U.split(R.files[0])[11],m=new Map();for(let o=0;o<t.length;o+=30){const w=[];for(let k=0;k<30;k+=2)w.push(u16(t,o+k));m.set(w[0],[C.textGet(b,w[2]+1),...w])}T[n]=m}
const {field}= {};const id=(f,i)=>f<3?(!i?2002+f:i<5?3004+4*f+i:i<21?4013+16*f+i:4066+f):2003+22*f+(!i?0:i<5?1000+i:2000+i);
let bad=0;for(let f=0;f<6;f++){const L=[];for(let i=0;i<22;i++){const c=id(f,i),u=T.ult.get(c),o=T[f<3?'water':'glacier'].get(c);if(!u||!o){console.log('missing',c);bad++;continue}if(u[0]!==o[0]||u[6]!==o[6]){bad++;L.push(`${c} ${u[0]} <> ${o[0]}`)}else L.push(c+' '+u[0])}console.log(f,L.join(', '))}console.log('differences',bad);
console.log('stage fields',[2002,3005,4018,4066].map(c=>T.ult.get(c).slice(1).join(' ')).join(' | '));
