// save files of every edition against every other: ParaLab's own check on import
const fs=require('fs'),P='./up_ParaLab/src/';for(const [k,m] of [['ParaLabCore','core'],['ParaLabFeld','feld']])globalThis[k]??=require(P+m+'.js');
const S=globalThis.ParaLabSaves||require(P+'saves.js');
const f={neon:['roms/neon.bin',8],water:['roms/water.bin'],glacier:['roms/glacier.bin'],ultimate:['g_u5.bin',8]};
const D={};for(const [n,[p]] of Object.entries(f)){const b=new Uint8Array(fs.readFileSync(p));D[n]={b,id:ParaLabFeld.edition(b)?.id}}
console.log(Object.entries(D).map(([n,d])=>n+' id '+d.id).join(', '));
for(const s in D)for(const d in D){const sv=S.paraDecode?null:null;let save={pages:S.paraFromImage(D[s].b,D[s].id),edition:D[s].id};
 try{const r=S.paraCheck(save,D[d].id);console.log(s,'->',d,r.errors.map(e=>e.code).join(',')||'ACCEPTED')}catch(e){console.log(s,'->',d,'!',e.message)}
 delete save.edition;save={...save};try{const r=S.paraCheck(save,D[d].id);console.log('     without its label:',r.errors.map(e=>e.code).join(',')||'ACCEPTED')}catch(e){console.log('  !',e.message)}}
