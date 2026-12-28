// menu.cjs ROM [OUT opts]: ParaLab's own "build the menu in" on a ROM, each option alone and all together
const fs=require('fs'),S='./up_ParaLab/src/';if(!globalThis.crypto)globalThis.crypto=require('crypto').webcrypto;
const n={core:'ParaLabCore',settings:'ParaLabSettings',saves:'ParaLabSaves',six:'ParaLabSix',feld:'ParaLabFeld',emu:'ParaLabEmu',home_menu:'ParaLabHomeMenu',special_food:'ParaLabSpecialFood',paradise_resident_banks:'ParaLabResidentBanks',paradise_residents:'ParaLabResidents'};
for(const m in n)try{const e=require(S+m+'.js');globalThis[n[m]]??=e}catch(e){console.log('load',m,e.message)}
const F=ParaLabFeld,E=ParaLabEmu,D='up_ParaLab/device/menu/';
const emb={feld:new Uint8Array(fs.readFileSync(D+'feld.bin')),stub:new Uint8Array(fs.readFileSync(D+'stub_feld_tpl.bin')),care:new Uint8Array(fs.readFileSync(D+'paradise-care.bin'))};
module.exports={F,E,emb,build:(rom,o)=>F.feldApply(rom,o,F.feldSlots(rom,emb.stub),emb,E)};
if(require.main===module){const rom=new Uint8Array(fs.readFileSync(process.argv[2]));
 const ranges=(a,b)=>{const r=[];for(let i=0;i<a.length;i+=4096){let d=false;for(let k=i;k<i+4096;k++)if(a[k]!==b[k]){d=true;break}if(d){if(r.length&&r.at(-1)[1]===i)r.at(-1)[1]=i+4096;else r.push([i,i+4096])}}return r.map(x=>x.map(v=>v.toString(16)).join('-')).join(' ')};
 const T={menuOnly:{appsOnly:true},saves:{fields:true},bag:{bag:true},tama:{neonTama:true},autopilot:{neonTama:true,autopilot:true},fuel:{infiniteFuel:true,appsOnly:true},awake:{keepAwake:true},toys:{singleSlotToys:true},egg:{eggHunt:true},travel:{neonTravel:true},points:{pointsLock:true},all:{fields:true,bag:true,neonTama:true,autopilot:true,infiniteFuel:true,keepAwake:true,singleSlotToys:true,eggHunt:true,neonTravel:true,pointsLock:true}};
 for(const k in T)try{const o=module.exports.build(rom,T[k]);console.log(k.padEnd(10),'OK ',ranges(rom,o))}catch(e){console.log(k.padEnd(10),'-- ',e.message)}}
