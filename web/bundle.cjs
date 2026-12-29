// node web/bundle.cjs : writes docs/builder.js, the whole builder for the web page. Needs roms/ and a finished "node build.cjs out/X.bin"
// (for the compiled program), PARALAB=/path/to/ParaLab/src and BUFFER=/path/to/node_modules (npm i buffer@6.0.3).
// Nothing of the games goes in: only our code, ParaLab's (GPL-3.0), and check sums of the three games.
const fs = require('fs'), path = require('path'), Module = require('module'), crypto = require('crypto'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), PL = path.resolve(process.env.PARALAB || path.join(ROOT, '../ParaLab/src'), '..'), NM = process.env.BUFFER;
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), rd = f => fs.readFileSync(f);
const name = f => f.startsWith(PL + '/') ? '/ParaLab/' + f.slice(PL.length + 1) : f.startsWith(ROOT + '/') ? '/' + f.slice(ROOT.length + 1) : null;
// which files does it use? run the menu part here and watch
const used = new Set(), data = new Set(), comp = Module.prototype._compile, read = fs.readFileSync;
Module.prototype._compile = function (c, f) { used.add(f); return comp.call(this, c, f); };
fs.readFileSync = function (f, ...a) { if (typeof f === 'string' && path.resolve(f).startsWith(PL)) data.add(path.resolve(f)); return read.call(this, f, ...a); };
const plain = new Uint8Array(rd(process.argv[2])), withMenu = require('../menu.cjs').build(plain); { const e = ParaLabFeld; e.feldStrip(withMenu, { stub: new Uint8Array(rd(PL + '/device/menu/stub_feld_tpl.bin')) }, ParaLabEmu); }
fs.readFileSync = read; Module.prototype._compile = comp;
used.add(path.join(ROOT, 'build.cjs')); used.add(path.join(ROOT, 'src/cards.cjs')); used.add(path.join(PL, 'src/core.js'));
for (const f in require.cache) if (f.startsWith(PL) && f.endsWith('.json')) data.add(f);
const code = [...used].filter(name).sort(), files = [...data].filter(f => !used.has(f) || f.endsWith('/feld.js'));
const out = fs.readdirSync(path.join(ROOT, 'out')).filter(f => /^(helper\.(bin|sym)|at\.txt|at\.\w+\.bin)$/.test(f)).map(f => path.join(ROOT, 'out', f));
const wrap = f => `${JSON.stringify(name(f))}: function (exports, require, module, __filename, __dirname, process, Buffer) {\n${rd(f).toString().replace(/^#!.*/, '')}\n}`;
const npm = f => `{ const module = { exports: {} }, exports = module.exports, require = n => NPM[n]; ${rd(path.join(NM, f)).toString()}\nNPM[${JSON.stringify(f.split('/')[0])}] = module.exports; }`;
const base = '0x' + (parseInt(rd(path.join(ROOT, 'out/helper.sym')).toString().match(/^(\w+) _start$/m)[1], 16) & ~1).toString(16);
const games = Object.fromEntries(['neon', 'water', 'glacier'].map(k => { const b = rd(path.join(ROOT, 'roms', k + '.bin')), end = 0x111010 + b.readUInt32LE(0x111008); return [k, { end, sha: sha(b.subarray(0x11000, end)) }]; }));
const text = (n, jobs) => `// planet.zip builder for the browser, made by web/bundle.cjs. GPL-3.0, source: https://github.com/brokeharts/planet.zip
// Contains parts of ParaLab ${rd(PL + '/VERSION').toString().trim()} (GPL-3.0, https://github.com/x43x61x69/ParaLab) and the npm packages buffer, base64-js, ieee754 (MIT/BSD-3-Clause).
${rd(path.join(__dirname, 'shim.js'))}
const HELPER_BASE = ${JSON.stringify(base)}, PICTURES = ${n}, RESULT = ${JSON.stringify(sha(Buffer.concat([plain.subarray(0x11000, 0xD85000), plain.subarray(0xD86000)])))}, GAMES = ${JSON.stringify(games)};
const JOBS = ${JSON.stringify(jobs)};
const NPM = {};
${['base64-js/index.js', 'ieee754/index.js', 'buffer/index.js'].map(npm).join('\n')}
NODE.buffer = NPM.buffer;
for (const [p, d] of Object.entries(${JSON.stringify(Object.fromEntries([...files, ...out].map(f => [name(f), rd(f).toString('base64')])))})) FILES.set(p, b64(d));
const CODE = {
${code.map(wrap).join(',\n')}
};
${rd(path.join(__dirname, 'worker.js'))}`;
// try it here without anything of Node, and count the pictures for the loading bar
const said = [], box = vm.createContext({ console: { log(...a) { said.push(a.join(' ')); } }, TextEncoder, TextDecoder, atob, btoa, crypto: crypto.webcrypto, structuredClone }); vm.runInContext('globalThis.self = globalThis; self.BUNDLING = true', box); const got = [];
box.postMessage = m => got.push(m); vm.runInContext(text(1, {}) + '\nglobalThis.PICS = 0; { const o = NODE.fs.writeFileSync; NODE.fs.writeFileSync = (p, d) => { if (p.includes("/cache/")) PICS++; o(p, d); }; }', box);
(async () => {
  const ask = async m => { got.length = 0; await box.self.onmessage({ data: m }); const a = got[got.length - 1]; if (a.error) { if (a.error.code === 'result') { const r = vm.runInContext('BAD', box), g = []; for (let i = 0; i < r.length; i++) if (r[i] !== plain[i]) { if (g.length && i - g[g.length - 1][1] < 64) g[g.length - 1][1] = i; else g.push([i, i]); } console.error('differs at', g.slice(0, 20).map(x => x.map(v => v.toString(16)).join('-')).join(' ')); } throw new Error(JSON.stringify(a.error)); }; return a.ok; };
  for (const k in games) { const r = await ask({ cmd: 'check', bytes: new Uint8Array(rd(path.join(ROOT, 'roms', k + '.bin'))) }); if (r.which !== k) throw new Error(k); }
  const packed = path.join(ROOT, 'out/cache.web.json');   // QUICK=1: take the packed pictures from the last full run (not for a release)
  if (process.env.QUICK) { const j = JSON.parse(rd(packed)); box.J = JSON.stringify(j); vm.runInContext('for (const [p, d] of Object.entries(JSON.parse(J))) FILES.set(p, b64(d)); PICS = Object.keys(JSON.parse(J)).length', box); }
  let t = Date.now(); const a = await ask({ cmd: 'build' }); console.log('plain', a.sha === sha(plain) ? 'same' : 'DIFFERENT', Date.now() - t, 'ms');
  fs.writeFileSync(packed, vm.runInContext('JSON.stringify(Object.fromEntries([...FILES].filter(([p]) => p.includes("/cache/")).map(([p, d]) => [p, NODE.buffer.Buffer.from(d).toString("base64")])))', box));
  const b = await ask({ cmd: 'build', options: require('../menu.cjs').OPTIONS }); console.log('menu ', b.sha === sha(withMenu) ? 'same' : 'DIFFERENT');
  if (a.sha !== sha(plain) || b.sha !== sha(withMenu)) process.exit(1);
  // the pictures that take long, for the helpers: [game]: numbers of pictures, or lists of pictures that become one drawing; the slowest first
  const seen = new Set(vm.runInContext('[...FILES.keys()].filter(p => p.includes("/cache/"))', box).map(p => p.split('/').pop().replace('.v3', ''))), jobs = {}, C = require(path.join(PL, 'src/core.js'));
  for (const k in games) { const e = C.openRom(new Uint8Array(rd(path.join(ROOT, 'roms', k + '.bin')))).entries; jobs[k] = [];
    e.forEach((x, i) => { const h = sha(x); if (seen.delete(h)) jobs[k].push(i); }); jobs[k].sort((a, b) => e[b].length - e[a].length);
    jobs[k].unshift(...said.filter(l => l.startsWith(k + ' rom pictures')).map(l => { const g = l.split(' ')[3].split('+').map(Number); seen.delete('g' + sha(Buffer.concat(g.map(i => e[i])))); return g; })); }
  console.log('for helpers', Object.values(jobs).map(j => j.length).join(' '), '; left', seen.size);
  fs.writeFileSync(path.join(ROOT, 'docs/builder.js'), text(vm.runInContext('PICS', box), jobs)); console.log('docs/builder.js', fs.statSync(path.join(ROOT, 'docs/builder.js')).size >> 10, 'KB;', code.length, 'programs;', files.map(name).join(' '));
})();
