const T=require('./tree.cjs'),U=T.U;const rd=(e,a,w,r)=>Array.from({length:w},(_,i)=>U.u16(U.load(e),U.fl(a)+2*(w*r+i)));
const L={neon:{l1:[0x100961A4,4],l2:[0x10095844,1],speed:[0x100A1E38,3],wagon:[0x1009754C,4],egg:[0x10097564,1],l4:[0x1009D94E,1],l6:[0x10095326,8]},glacier:{l1:[0x1009474a,4],speed:[0x100a012c,3],wagon:[0x10095778,4],egg:[0x10095790,1],l6:[0x10093920,8]},water:{speed:[0x10086918,3],l6:[0x1007a358,8]}};
module.exports={rd,L};
if(require.main===module)for(const e in L)for(const n in L[e])for(let r=0;r<3;r++){const v=rd(e,L[e][n][0],L[e][n][1],r);console.log(e,n,r,v.map(i=>i+'('+[...T.pics(e,i)].join()+')').join(' '))}
