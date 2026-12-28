// what would be needed per list, and with which Neon movies they nearly agree
const B=require('/home/user/paradise-ultimate/build.cjs'),{C,u16,fl,words,split,movieOf,steps}=B,T=require('./tree.cjs'),{rd,L}=require('./lists.cjs');
const R={};for(const e of['neon','glacier','water']){R[e]=C.openRom(B.load(e));R[e].t=split(R[e].files[0])}
const crypto=require('crypto');const key=e=>{const d=C.spriteDecode(e),h=C.spriteHeader(e),m=crypto.createHash('md5');m.update(JSON.stringify([h.sw,h.sh,h.iw,h.ih,h.ox,h.oy,h.numSprites,h.transp,d.palettes]));for(const c of d.cells)m.update(Buffer.from(c.buffer));return m.digest('hex')};
const pic=new Map;R.neon.entries.forEach((e,i)=>{let k;try{k=key(e)}catch{return}if(!pic.has(k))pic.set(k,i)});let np=0;const sp=(e,i)=>{const k=key(R[e].entries[i]);if(!pic.has(k))pic.set(k,'x'+np++);return pic.get(k)};
const have=new Map;for(let i=0;i<T.count('neon');i++){const k=movieOf(R.neon.t,i).join();if(!have.has(k))have.set(k,i)}
const loose=new Map;for(let i=0;i<T.count('neon');i++){const k=T.sig('neon',i,0);(loose.get(k)||loose.set(k,[]).get(k)).push(i)}
let n=0;const made=[];const done=new Map;const mv=(e,id,tag)=>{const K=e+id;if(done.has(K))return done.get(K);const w=movieOf(R[e].t,id);for(const i of steps(w))if(w[i]&0x8000&&w[i]!==0xfcbd){const k=w[i]&255;if(k===1)w[i+1]=sp(e,w[i+1]);else if(k===16)w[i+1]=mv(e,w[i+1],tag)}const k=w.join();if(!have.has(k)){have.set(k,'m'+n++);made.push([tag,e,id,w.length/2,(loose.get(T.sig(e,id,0))||[]).length,have.get(k)])}done.set(K,have.get(k));return have.get(k)};
for(const[e,rows]of[['water',[0,1,2]],['glacier',[2,0,1]]])for(const r of rows)for(const l of['speed','wagon','l6']){const v=l==='wagon'&&e==='water'?[1464+r,1467+r]:rd(e,L[e][l][0],L[e][l][1],r).slice(0,l==='wagon'?2:8);v.forEach(i=>mv(e,i,l))}
const S={};for(const m of made){const k=m[1]+' '+m[0];(S[k]||=[0,0,0])[0]++;S[k][1]+=m[3];if(m[4])S[k][2]+=m[3]}console.log(S,'total',made.reduce((t,m)=>t+m[3],0));
console.log(made.filter(m=>m[1]==='glacier').map(m=>m.slice(0,5).join('/')).join('  '))
