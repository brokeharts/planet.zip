// install.cjs ROM DEVICE.bin OUT.bin : dry run of ParaLab's own "Write ROM, keep saves" on a pretend device; then the same with the plug pulled at many moments
const fs=require('fs'),S='./up_ParaLab/src/';if(!globalThis.crypto)globalThis.crypto=require('crypto').webcrypto;
for(const m of ['core','saves','feld','emu','mylab','flash'])globalThis[{core:'ParaLabCore',saves:'ParaLabSaves',feld:'ParaLabFeld',emu:'ParaLabEmu',mylab:'ParaLabMyLab',flash:'ParaLabFlash'}[m]]??=require(S+m+'.js');
try{globalThis.ParaLabResidentBanks??=require(S+'paradise_resident_banks.js')}catch(e){console.log('banks',e.message)}
const C=ParaLabCore,F=ParaLabFeld,E=ParaLabEmu,FL=ParaLabFlash;
const u32=(b,o)=>(b[o]|b[o+1]<<8|b[o+2]<<16|b[o+3]<<24)>>>0,le=(...v)=>{const o=new Uint8Array(4*v.length);v.forEach((x,i)=>{for(let k=0;k<4;k++)o[4*i+k]=x>>>8*k});return o};
const app=new Uint8Array(fs.readFileSync('up_ParaLab/device/flash-tool/flashapp.bin'));
class Unplugged extends Error{}
function device(flash,caps,limit=1e9){const buf=new Uint8Array(4096);let stage=null,smask=0;const st={writes:0,log:[],flash};
  const put=(a,d)=>{if(st.writes>=limit){ // plug pulled in the middle of a sector: erased, half written
      flash.fill(255,a,a+d.length);flash.set(d.subarray(0,d.length>>1),a);throw new Unplugged()}
    flash.set(d,a);st.writes+=d.length>>12;st.log.push([a,d.length])};
  const R=(p,status=0)=>({payload:p??new Uint8Array(0),status});
  const link={request:async(t,off,p,ms,fl)=>{switch(t){
    case 1:{const h=new Uint8Array(44);h.set(le(rev),0);h[8]=1;h[10]=0;h[11]=16;h.set(le(0xEF4018),24);h.set(le(0x1000000),32);h.set(le(caps),40);return R(h)}
    case 5:return R(flash.slice(off,off+u32(p,0)));case 6:return R(le(FL.crc32(flash,off,u32(p,0))));
    case 8:return R();case 9:return R(le(0));case 13:return R(le(0,0,0,1));case 12:return R();case 16:return R();case 17:return R();
    case 10:buf.set(p,off&4095);return R();
    case 11:{if(FL.crc32(buf)!==u32(p,0))return R(le(0,2));put(off,buf.slice());return R(le(FL.crc32(flash,off,4096),0))}
    case 18:{put(off,p.slice());return R(le(FL.crc32(flash,off,4096),0))}
    case 19:{let m=0;for(let i=0;i<16;i++)if(FL.crc32(flash,off+4096*i,4096)!==u32(p,4*i))m|=1<<i;return R(new Uint8Array([m&255,m>>8]))}
    case 20:stage=flash.slice(off,off+65536);return R();case 21:stage.set(p,off&65535);return R();
    case 22:{if(FL.crc32(stage)!==u32(p,0))return R(null,1);put(off,stage);return R(le(FL.crc32(flash,off,65536),0))}
    case 14:return R(new Uint8Array(8));default:throw new Error('request '+t)}}};
  const d=new FL.Paradise(link);return{d,st}}
const rev=Math.max(0x020300,FL.flashToolRevision(app));
async function install(rom,flash,caps,limit){const{d,st}=device(flash,caps,limit);await d.hello();
  const keep=FL.keepPlan(F,E,null,{emuChanged:false,mine:new Set()});let plan;
  const r=await d.write(rom,{onlyChanged:true,fastWrite:!!(caps&64),keep,rescueApp:app,t18Bases:[],recoveryToken:crypto.getRandomValues(new Uint8Array(16)),confirmWrite:(n,p)=>{plan=p;return true}},()=>{},()=>false);
  return{r,st,plan,ed:d.info}}
(async()=>{const [,,romF,devF,outF]=process.argv,rom=new Uint8Array(fs.readFileSync(romF)),dev=new Uint8Array(fs.readFileSync(devF));
  const c=C.openRom(rom);console.log('ParaLab opens our ROM: edition',c.edition,'| edition page',F.edition(rom)?.id,'| archive checksum',u32(rom,C.ASSET_BASE+4)===C.arcChecksum(rom,C.ASSET_BASE,u32(rom,C.ASSET_BASE+8)),'| program seen in the free area:',F.appKind(rom),F.emuType(rom)||'none','| clean',F.isClean(rom),'| mylab',ParaLabMyLab.isMyLab(rom));
  const same=(a,b,x,y)=>{for(let i=x;i<y;i++)if(a[i]!==b[i])return i;return -1};
  for(const [n,caps] of [['sector by sector',1],['fast',1|64|128]].filter((_,i)=>process.env.WAY===undefined||i==process.env.WAY)){const fl=dev.slice(),t=Date.now();const {r,st,plan,ed}=await install(rom,fl,caps);
    console.log(n,'| device',ed.name,'| sectors written',r.written,JSON.stringify(plan),'kept',r.kept,'notes',JSON.stringify(r.notes));
    console.log('   game part = our ROM:',same(fl,rom,0,0xD85000),'| save part = device:',same(fl,dev,0xD85000,0xF7E000),'| start-up untouched:',same(fl,dev,0,0x11000),'(-1 = no difference) | rescue tool in place:',fl[0xFF0000]!==255, Date.now()-t,'ms');
    if(caps===1)fs.writeFileSync(outF,fl);global.total=r.written;
    // pull the plug
    let bad=0,modes={};const many=+(process.env.CUTS??40);
    for(let k=0;k<many;k++){const f2=dev.slice(),lim=k<18?k:Math.floor(18+(r.written-18)*(k-18)/(many-18));try{await install(rom,f2,caps,lim);bad++;continue}catch(e){if(!(e instanceof Unplugged)){console.log('error',e.message||e.code);bad++;continue}}
      const s0=String.fromCharCode(...f2.subarray(0,8))==='SONIXDEV',tab=0xFF0000+0xE000,res=String.fromCharCode(...f2.subarray(tab,tab+8))==='SONIXDEV'&&FL.crc32(f2,0xFF0000,0xE000)===u32(f2,tab+0x24);
      const old=same(f2,dev,0,0xFF0000)===-1,saves=same(f2,dev,0xD85000,0xF7E000)===-1;const ok=saves&&(s0?old:res);if(!ok){bad++;console.log('   cut at',lim,{s0,res,old,saves})}
      const m=s0?'old game still whole':'starts the rescue tool';modes[m]=(modes[m]||0)+1;
      // and the repair: write again
      const {r:r2}=await install(rom,f2,caps);if(same(f2,rom,0,0xD85000)!==-1||same(f2,dev,0xD85000,0xF7E000)!==-1){bad++;console.log('   repair failed at',lim)}}
    console.log('   plug pulled',many,'times:',JSON.stringify(modes),'| not recoverable:',bad)}
})().catch(e=>{console.log('FAILED',e.code||'',e.stack);process.exit(1)});
