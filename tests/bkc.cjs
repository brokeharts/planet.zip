const C=require('./up_ParaLab/src/core.js'),fs=require('fs');const u32=(b,o)=>b.readUInt32LE(o);
const pic=(b,k)=>{const o=u32(b,0x110+8*k),n=u32(b,0x114+8*k);return null};
let n=0,bad=0,pics=0,px=0;
for(const D of process.argv.slice(2))for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.a'))){const a=fs.readFileSync(D+'/'+f),b=fs.readFileSync(D+'/'+f.replace(/a$/,'b'));const [,B,E]=f.split('_').map(Number);if(D.includes('neon')&&[B,E].some(i=>(i>2000&&i<2010)||i===2069||i===2091||i===2113||(i>=3005&&i<=3016)||(i>=3070&&i<=3073)||(i>=3092&&i<=3095)||(i>=3114&&i<=3117)))continue;n++;const why=[];
 // head: everything but sum, length, picture list
 for(let i=8;i<0x180;i++)if(a[i]!==b[i]&&!(i>=0x10c&&i<0x140)&&!(D.includes('glacier')&&(i&~1)===0xfc))why.push('head '+i.toString(16));
 // frames: only the numbers of pictures may differ
 let fr=0;for(let i=0x600;i<0x600+54*110;i++)if(a[i]!==b[i]&&((i-0x600)%22)>1)fr++;if(fr)why.push('frames '+fr);
 for(let k=0;k<5;k++){const L=[a,b].map(x=>[u32(x,0x110+8*k),u32(x,0x114+8*k)]);if(!L[0][1]!==!L[1][1]){why.push('list '+k);continue}if(!L[0][1])continue;
  const d=[a,b].map((x,j)=>{const e=new Uint8Array(x.subarray(L[j][0],L[j][0]+L[j][1]));try{const h=C.spriteHeader(e);const q=C.spriteDecode(e),P=q.palettes[0],o=[];for(const s of q.cells)for(let i=0;i<h.sw*h.sh;i++)o.push(s[i]===h.transp?-1:P[s[i]]);return [JSON.stringify([h.sw,h.sh,h.iw,h.ih,h.numSprites]),o.join()]}catch(z){return ['?'+z.message,'']}});
  pics++;px+=d[0][1].length;if(d[0][0]!==d[1][0]||d[0][1]!==d[1][1])why.push('picture '+k+' '+d[0][0]+d[1][0])}
 if(why.length){bad++;if(bad<8)console.log(D,f,why.slice(0,6).join('; '))}}
console.log(n,'looks,',pics,'pictures compared, different',bad);
