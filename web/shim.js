// planet.zip in the browser. The builder (build.cjs, menu.cjs) and the parts of ParaLab it uses were written for Node.
// This file gives them the few things of Node they ask for, all in memory. Nothing here can reach the network.
'use strict';
const FILES = new Map();                       // path -> Uint8Array
const te = new TextEncoder(), td = new TextDecoder();
const norm = p => { const o = []; for (const x of p.split('/')) if (x === '..') o.pop(); else if (x && x !== '.') o.push(x); return '/' + o.join('/'); };
const dirname = p => p.replace(/\/[^/]*$/, '') || '/';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ let n = 0; const f = x => (x - Math.floor(x)) * 4294967296; for (let p = 2; n < 64; p++) { let ok = 1; for (let d = 2; d * d <= p; d++) if (p % d === 0) { ok = 0; break; } if (!ok) continue; if (n < 8) H0[n] = f(Math.sqrt(p)); K[n++] = f(Math.cbrt(p)); } }
class Sha256 {
  constructor() { this.h = H0.slice(); this.buf = new Uint8Array(64); this.n = 0; this.len = 0; this.w = new Uint32Array(64); }
  update(d) {
    if (typeof d === 'string') d = te.encode(d); this.len += d.length; let i = 0;
    if (this.n) { while (this.n < 64 && i < d.length) this.buf[this.n++] = d[i++]; if (this.n < 64) return this; this.block(this.buf, 0); this.n = 0; }
    for (; i + 64 <= d.length; i += 64) this.block(d, i); while (i < d.length) this.buf[this.n++] = d[i++]; return this;
  }
  block(b, o) {
    const w = this.w, h = this.h; for (let i = 0; i < 16; i++, o += 4) w[i] = b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10); }
    let [a, c, d, e, f, g, j, k] = h;
    for (let i = 0; i < 64; i++) { const t = k + ((f >>> 6 | f << 26) ^ (f >>> 11 | f << 21) ^ (f >>> 25 | f << 7)) + (f & g ^ ~f & j) + K[i] + w[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & c ^ a & d ^ c & d) | 0; k = j; j = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
    [a, c, d, e, f, g, j, k].forEach((v, i) => { h[i] += v; });
  }
  digest() { const bits = this.len * 8, pad = new Uint8Array((this.n < 56 ? 64 : 128) - this.n); pad[0] = 0x80; for (let i = 0; i < 6; i++) pad[pad.length - 1 - i] = Math.floor(bits / 256 ** i) & 255; this.update(pad); return [...this.h].map(x => x.toString(16).padStart(8, '0')).join(''); }
}
const sha256 = (...parts) => { const h = new Sha256(); parts.forEach(p => h.update(p)); return h.digest(); };

let onNewPicture = () => {};
const NODE = {
  fs: {
    existsSync: p => FILES.has(norm(p)), mkdirSync() {}, statSync: p => ({ size: FILES.get(norm(p)).length }),
    readFileSync(p, enc) { const f = FILES.get(norm(p)); if (!f) throw new Error('not in the bundle: ' + p); return enc ? td.decode(f) : f; },
    writeFileSync(p, d) { FILES.set(norm(p), typeof d === 'string' ? te.encode(d) : d); if (p.includes('/cache/')) onNewPicture(); },
  },
  path: { join: (...a) => norm(a.join('/')) + (/\/$/.test(a[a.length - 1]) ? '/' : ''), resolve: (...a) => norm(a.reduce((p, x) => x[0] === '/' ? x : p + '/' + x, '/')), dirname },
  // the builder uses sha1 and md5 only to recognise equal pictures, so one hash does for all
  crypto: { webcrypto: globalThis.crypto, createHash: () => new Sha256() },
  // the added program is in the bundle, already compiled for the address it always gets
  child_process: { execFileSync(sh, [, base]) { if (base !== HELPER_BASE) throw new Error('the added program was compiled for another address'); } },
};
function Module(file) { this.exports = {}; this.filename = file; this.loaded = false; }
Module._nodeModulePaths = () => [];
Module.prototype._compile = function (code, file) { run(this, file, new Function('exports', 'require', 'module', '__filename', '__dirname', 'process', 'Buffer', code)); };
NODE.module = Module;
let asMain = false;   // true: build.cjs builds, false: it only gives its functions
const cache = {}, process = { env: { PARALAB: '/ParaLab/src/' }, argv: ['node', 'build.cjs', '/out/rom.bin'], exit() {} };
function run(m, file, f) { const dir = dirname(file), req = n => load(n, dir); req.cache = cache; req.main = asMain && file === '/build.cjs' ? m : null; f(m.exports, req, m, file, dir, process, NODE.buffer.Buffer); m.loaded = true; return m.exports; }
function load(name, dir) {
  name = name.replace(/^node:/, '');
  if (NODE[name]) return NODE[name]; let p = norm(name[0] === '/' ? name : dir + '/' + name);
  for (const x of ['', '.js', '.cjs', '/index.js']) if (CODE[p + x]) { p += x; break; }
  if (p.endsWith('.json') && FILES.has(p)) return JSON.parse(td.decode(FILES.get(p)));
  if (cache[p]) return cache[p].exports; if (!CODE[p]) throw new Error('not in the bundle: ' + p);
  const m = cache[p] = new Module(p); return run(m, p, CODE[p]);
}
