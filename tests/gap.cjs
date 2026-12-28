require('./menu.cjs');const fs=require('fs'),C=ParaLabCore,F=ParaLabFeld;
const R={land:'land',water:'water',glacier:'glacier',neon:'neon'};
const have={};
for(const f of fs.readdirSync('roms').filter(x=>/\.bin$/.test(x))){const d=new Uint8Array(fs.readFileSync('roms/'+f));let x,cat=[];try{x=C.openRom(d);cat=F.itemCatalog(d)}catch(e){console.log(f,'!',e.message);continue}
 have[f]={x,cat};console.log(f,x.edition,'items',cat.length,Object.keys(x).join(' ').slice(0,300))}
const nn=Object.keys(have).find(f=>/neon/.test(f));const N=new Map(have[nn].cat.map(c=>[c.name,c]));
for(const f in have)if(f!==nn){const miss=have[f].cat.filter(c=>!N.has(c.name));console.log(f,'items not in Neon:',miss.length,miss.map(c=>c.id+' '+c.name+(c.kind!==undefined?'/'+c.kind:'')).join('; ').slice(0,3000))}
