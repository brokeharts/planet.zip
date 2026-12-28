// menu_orig.cjs : ParaLab's own, unchanged menu in the three original games, to compare the previews with
const {build}=require('./menu.cjs'),fs=require('fs');const g=f=>new Uint8Array(fs.readFileSync(f));
fs.writeFileSync('m_neon.bin',build(g('roms/neon.bin'),{appsOnly:true,neonTama:true,bag:true}));
for(const r of ['water','glacier'])fs.writeFileSync(`m_${r}.bin`,build(g(`roms/${r}.bin`),{tama:true}));
