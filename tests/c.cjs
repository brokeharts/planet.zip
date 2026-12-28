const U=require('/home/user/paradise-ultimate/build.cjs');const [n,...r]=process.argv.slice(2);const R=U.C.openRom(U.load(n)),t=U.split(R.files[0]),ix=U.words(t[4]),d=U.words(t[5]);
for(const x of r){const[a,b]=x.split('-').map(Number);for(let i=a;i<=(b||a);i++)console.log(n,i,U.comp(ix,d,i).map(v=>v>32767?v-65536:v).join(' '))}
