// awk.cjs DEVICE : ParaLab's AWAKE switch turned on in a save of version 4
const fs=require('fs'),S=require('./up_ParaLab/src/saves.js');const f=process.argv[2],rom=new Uint8Array(fs.readFileSync(f));
const m=new Map(S.NEON_SETTINGS.map(a=>[a,rom.subarray(a,a+0x1000)])),q=S.neonSettings(m),pg=q.page;pg[4+0xFBC]=0xA7;S.sealSettings(pg);rom.set(pg,S.NEON_SETTINGS[q.index]);fs.writeFileSync(f,rom);
