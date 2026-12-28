// gr.cjs '[["neon",[groups]],...]' OUT.ppm cell : list and draw picture groups (first picture of each)
const U=require('/home/user/paradise-ultimate/build.cjs'),C=U.C,fs=require('fs');const jobs=JSON.parse(process.argv[2]),cs=+process.argv[4]||96,n=Math.max(...jobs.map(j=>j[1].length));
const img=Buffer.alloc(cs*n*cs*jobs.length*3,90),K={};
jobs.forEach(([e,ids],y)=>{const o=K[e]||=(()=>{const R=C.openRom(U.load(e)),t=U.split(R.files[0]);return{R,a:U.words(t[4]),b:U.words(t[5])}})();
ids.forEach((g,x)=>{const c=U.comp(o.a,o.b,g),s=v=>v>32767?v-65536:v,sp=c[3],en=o.R.entries[sp];let d='';if(en){const h=C.spriteHeader(en),p=C.spriteDecode(en),W=h.iw*h.sw,H=h.ih*h.sh,z=Math.max(1,W/cs,H/cs);d=`${W}x${H} n${h.numSprites}`;
for(let j=0;j<Math.min(cs,H/z|0);j++)for(let i=0;i<Math.min(cs,W/z|0);i++){const X=i*z|0,Y=j*z|0,q=p.cells[(Y/h.sh|0)*h.iw+(X/h.sw|0)][(Y%h.sh)*h.sw+X%h.sw];if(q===0&&W<200)continue;const v=p.palettes[0][q],k=((y*cs+j)*cs*n+x*cs+i)*3;img[k]=(v>>11)*8;img[k+1]=(v>>5&63)*4;img[k+2]=(v&31)*8}}
console.log(e,g,'|',c[0].toString(16),c.slice(1).map(s).join(' '),'|',d)})});
fs.writeFileSync(process.argv[3],Buffer.concat([Buffer.from(`P6 ${cs*n} ${cs*jobs.length} 255\n`),img]));
