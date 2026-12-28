const U=require('/home/user/paradise-ultimate/build.cjs'),C=U.C,fs=require('fs');const {u32,u16}=U;
const read=p=>{const rom=new Uint8Array(fs.readFileSync(p)),pk=0x111000+u32(rom,0x111000+36),n=u32(rom,pk)/4;return Array.from({length:n},(_,i)=>{const a=pk+u32(rom,pk+4*i),t=a+u16(rom,a+20),c=u16(rom,a+6),lay=rom[a+12]*rom[a+13],len=u32(rom,a);let pl=[],far=0;if(rom[a+4]&0x68)for(let k=0;k<c;k++){const o=u32(rom,t+8*k);if(o>>>31)pl.push(k);if(t-a+(o&0x7fffffff)>=len)far++;}return{f:rom[a+4],lay,c,pl,far,sw:rom[a+8],sh:rom[a+9],bpp:rom[a+5]}})};
const N=read('roms/neon.bin'),T=read(process.argv[2]);
// what the game does: frame f tests table[f] for "unpacked", then reads table[f*lay+k] if packed, table[f] if unpacked
const wrong=p=>{const w=[];if(!(p.f&0x68))return w;const s=new Set(p.pl);for(let f=0;f*p.lay<p.c;f++)for(let k=0;k<p.lay;k++){const cell=f*p.lay+k;if(cell<p.c&&(s.has(f)?cell!==f:s.has(cell)))w.push(cell)}return w};
const rep=(n,A)=>{const w=A.map((p,i)=>[i,p,wrong(p)]).filter(q=>q[2].length);console.log(n,'pictures the game would draw wrong:',w.length,'of',A.length,'|',w.slice(0,60).map(q=>q[0]).join(' '));return w};
console.log('original pictures with unpacked tiles:',N.filter(p=>p.pl.length).length,', of these with more than one tile per frame:',N.filter(p=>p.pl.length&&p.lay>1).length);
rep('original',N);rep('ours',T);
console.log('shared:',T.map((p,i)=>[i,p]).filter(q=>q[1].far).map(q=>q[0]+(q[0]<N.length?'':'new')+`(${q[1].sw}x${q[1].sh} lay${q[1].lay} n${q[1].c} plain${q[1].pl.length})`).join(' '));
