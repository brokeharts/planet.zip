// shared.cjs ROM : pictures that share a drawing, and whether characters use them
const U=require('/home/user/paradise-ultimate/build.cjs'),C=U.C,fs=require('fs');const rom=new Uint8Array(fs.readFileSync(process.argv[2]));
const u32=U.u32,u16=U.u16;const R=C.openRom(rom),pack=0x111000+u32(rom,0x111000+36);const n=u32(rom,pack)/4;
let N=C.openRom(U.load('neon')).entries.length;const t=U.split(R.files[0]);
// layer pictures: table 15 (layers), first number = group?; print raw facts only
let k=0,rows=[];for(let i=0;i<n;i++){const h=pack+u32(rom,pack+4*i),len=u32(rom,h),ns=u16(rom,h+6),pb=h+u16(rom,h+20);const o=(u32(rom,pb)&0x7fffffff);if(o>=len&&ns){let s=0,b31=0;for(let q=0;q<ns;q++){s+=u32(rom,pb+8*q+4);b31+=u32(rom,pb+8*q)>>>31}rows.push([i,i<N?'neon':'new',rom[h+4].toString(16),rom[h+5],ns,rom[h+8]+'x'+rom[h+9],rom[h+10]+'x'+rom[h+11],s,b31])}}
console.log('picture kind flags bpp cells cellsize layout bytes raw');rows.forEach(r=>console.log(r.join(' ')));
