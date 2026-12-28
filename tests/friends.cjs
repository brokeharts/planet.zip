// friends.cjs ROM FIELD,.. N : puts N grown-up lab friends into the save of a test ROM (in place)
const fs=require('fs'),P='/tmp/claude-0/s/066288343063/scratchpad/src_in/ParaLab/src/',C=require(P+'core.js'),V=require(P+'visit.js'),R=require(P+'paradise_residents.js');
const [,,f,fields,n]=process.argv;let rom=new Uint8Array(fs.readFileSync(f));const ctx=C.openRom(new Uint8Array(fs.readFileSync('roms/neon.bin')));
const vis=V.collectRomVisitors(ctx,C).filter(v=>v.character.stage===5);
for(const fi of fields.split(',').map(Number))for(let s=0;s<+n;s++){const v=vis[(fi*17+s*5)%vis.length];rom=R.apply(rom,{type:'put',field:fi,slot:s,bytes:R.build(v,C)}).rom}
fs.writeFileSync(f,rom);const q=R.inspect(rom);console.log(q.reason||q.fields.map(x=>x.slots.filter(y=>y.status==='ready').map(y=>y.id).join(',')).join(' | '));
