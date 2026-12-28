const U=require('/home/user/paradise-ultimate/build.cjs'),C=U.C,fs=require('fs');
const jobs=JSON.parse(process.argv[2]),W=300,rows=[];// [[rom,[ids]]...]
const cw=+process.argv[4]||40,ch=+process.argv[5]||40,n=Math.max(...jobs.map(j=>j[1].length)),img=Buffer.alloc(cw*n*ch*jobs.length*3,90);
jobs.forEach(([r,ids],y)=>{const R=C.openRom(U.load(r));ids.forEach((id,x)=>{const e=R.entries[id],h=C.spriteHeader(e),d=C.spriteDecode(e);process.stdout.write(`${r}:${id} ${h.iw*h.sw}x${h.ih*h.sh} n${h.numSprites}; `);
for(let j=0;j<Math.min(ch,h.ih*h.sh);j++)for(let i=0;i<Math.min(cw,h.iw*h.sw);i++){const c=d.cells[(j/h.sh|0)*h.iw+(i/h.sw|0)][(j%h.sh)*h.sw+i%h.sw];const v=d.header?0:0;const p=d.palettes[0]?d.palettes[0][c]:c;if((h.transp!==undefined?c===0&&(h.flags&4):0))continue;const o=((y*ch+j)*cw*n+x*cw+i)*3;img[o]=(p>>11)*8;img[o+1]=(p>>5&63)*4;img[o+2]=(p&31)*8}})});
fs.writeFileSync(process.argv[3],Buffer.concat([Buffer.from(`P6 ${cw*n} ${ch*jobs.length} 255\n`),img]));
