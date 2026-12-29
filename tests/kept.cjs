const fs=require('fs'),S='./up_ParaLab/src/';if(!globalThis.crypto)globalThis.crypto=require('crypto').webcrypto;
for(const [k,m] of Object.entries({ParaLabCore:'core',ParaLabSettings:'settings',ParaLabSaves:'saves',ParaLabSix:'six',ParaLabFeld:'feld',ParaLabEmu:'emu',ParaLabHomeMenu:'home_menu',ParaLabSpecialFood:'special_food',ParaLabResidentBanks:'paradise_resident_banks',ParaLabResidents:'paradise_residents'}))globalThis[k]??=require(require('path').resolve(S+m+'.js'));
const F=ParaLabFeld,b=new Uint8Array(fs.readFileSync(process.argv[2])),r=f=>new Uint8Array(fs.readFileSync('up_ParaLab/device/menu/'+f)),emb={feld:r('feld.bin'),stub:r('stub_feld_tpl.bin'),care:r('paradise-care.bin')};
const x=ParaLabCore.openRom(b);console.log('list',x.root.ents[1]);
try{const s=F.feldStrip(b,{stub:emb.stub,preserveAppearance:true},ParaLabEmu);console.log('strip ok',ParaLabCore.openRom(s).root.ents[1]);
F.feldApply(s,{appsOnly:true,bag:true,neonTama:true},[],emb,ParaLabEmu);console.log('rebuilt: ParaLab would replace the menu')}catch(e){console.log('refuses:',e.message)}
