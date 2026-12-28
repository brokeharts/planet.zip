// fills out/cache: node prepack.cjs PART PARTS
const U = require('./build.cjs'), [p, n] = process.argv.slice(2).map(Number); let bad = 0, k = 0;
for (const r of ['neon', 'water', 'glacier']) { const E = U.C.openRom(U.load(r)).entries; E.forEach((e, i) => { if ((r === 'glacier' && (i < 1118 || i > 1159)) || i % n !== p) return; const c = U.repack(e); k++; if (c !== e && e[5] < 16 && !U.samePicture(e, c)) { bad++; console.log('DIFFERENT', r, i); } }); }
console.log('part', p, k, 'pictures checked,', bad, 'different');
