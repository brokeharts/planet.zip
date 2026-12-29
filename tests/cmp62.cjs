const fs=require('fs');if(!globalThis.crypto)globalThis.crypto=require('crypto').webcrypto;const S='./up_ParaLab/src/',C=globalThis.ParaLabCore=require(S+'core.js'),V=require(S+'visit.js');
const rd=n=>fs.readdirSync('gh').filter(f=>f.startsWith(n+'.')&&/^\w+\.\d+$/.test(f)).filter(f=>n!=='n'||true).flatMap(f=>{const b=fs.readFileSync('gh/'+f),r=[];for(let i=0;i<b.length;i+=0x1b008)r.push([b.readUInt16LE(i)+'/'+b.readUInt16LE(i+2),new Uint8Array(b.subarray(i+8,i+0x1b008))]);return r});
const u=(b,a)=>(b[a]|b[a+1]<<8|b[a+2]<<16|b[a+3]<<24)>>>0,part=(g,i)=>{const o=u(g,0x110+8*i),l=u(g,0x114+8*i);return o?g.subarray(o,o+l):null};
const pix=s=>{const d={...C.spriteDecode(s)},h=C.spriteHeader(s);for(const k of Object.keys(d))if(!Array.isArray(d[k])&&!ArrayBuffer.isView(d[k]))delete d[k];if(!Object.keys(d).length)throw 'nothing';return require('crypto').createHash('md5').update(JSON.stringify([h.bpp,h.numSprites,h.sw,h.sh,h.ox,h.oy,h.iw,h.ih,h.transp])).update(JSON.stringify(d,(k,v)=>ArrayBuffer.isView(v)?Buffer.from(v).toString('hex'):v)).digest('hex')};
for(const [a,b] of process.argv.slice(2).map(x=>x.split(','))){const A=new Map(rd(a)),B=rd(b),c={records:0,parts:0,otherPixels:0,otherHead:0,checksumBad:0,fmt:{},labOK:0,labBad:{},labDiff:0,exact:0},bad=[];
 for(const [k,g] of B){const o=A.get(k);if(!o)continue;c.records++;if(Buffer.compare(g,o)===0)c.exact++;
  if(a!=='ho'&&a!=='hp'&&!V.verifyGhost(g))c.checksumBad++;
  for(let i=0;i<6;i++){const p=part(g,i),q=part(o,i);if(!p!==!q)throw k;if(!p)continue;c.parts++;const f=C.spriteHeader(p).flags.toString(16);c.fmt[f]=(c.fmt[f]||0)+1;if(pix(p)!==pix(q)){c.otherPixels++;bad.push(k+':'+i)}}
  const x=g.slice(8,0x1d34),y=o.slice(8,0x1d34);for(let i=0;i<x.length;i++)if(x[i]!==y[i]&&!(i>=0x104&&i<0x138)){c.otherHead++;break}
 }
 console.log(a,'->',b,JSON.stringify(c),bad.slice(0,6).join(' '))}
