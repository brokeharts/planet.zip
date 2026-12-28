// spq.cjs JOBS OUT cell : draw single pictures, shrunk to the cell; skips numbers that are no picture
const U=require('/home/user/paradise-ultimate/build.cjs'),C=U.C,fs=require('fs');const jobs=JSON.parse(process.argv[2]),cs=+process.argv[4]||96,n=Math.max(...jobs.map(j=>j[1].length)),K={};
const img=Buffer.alloc(cs*n*cs*jobs.length*3,90);
jobs.forEach(([e,ids],y)=>{const R=K[e]||=C.openRom(U.load(e));console.log(e,ids.map((id,x)=>{const en=R.entries[id];if(!en||id<0)return id+':-';const h=C.spriteHeader(en),p=C.spriteDecode(en),big=h.numSprites===h.iw*h.ih,iw=big?h.iw:1,ih=big?h.ih:1,W=iw*h.sw,H=ih*h.sh,z=Math.max(1,W/cs,H/cs);
for(let j=0;j<(H/z|0);j++)for(let i=0;i<(W/z|0);i++){const X=i*z|0,Y=j*z|0,q=p.cells[(Y/h.sh|0)*iw+(X/h.sw|0)][(Y%h.sh)*h.sw+X%h.sw];if(q===0&&(h.flags&4))continue;const v=p.palettes[0][q],k=((y*cs+j)*cs*n+x*cs+i)*3;img[k]=(v>>11)*8;img[k+1]=(v>>5&63)*4;img[k+2]=(v&31)*8}
return `${id}:${W}x${H}n${h.numSprites}`}).join(' '))});
fs.writeFileSync(process.argv[3],Buffer.concat([Buffer.from(`P6 ${cs*n} ${cs*jobs.length} 255\n`),img]));
