// Tamagotchi Paradise Ultimate: builds a new ROM from the user's own Neon Planets, Water and Glacier ROMs.
// usage: node build.cjs OUT.bin        (ROMs are read from ./roms, nothing from them is stored in this file)
const fs = require('fs'), path = require('path');
const P = process.env.PARALAB || '/tmp/claude-0/-home-user/7f3ac21b-a34b-573d-9291-f22cd3c7d784/scratchpad/ult/up_ParaLab/src/';
const C = require(P + 'core.js');
const u16 = (b, o) => b[o] | b[o + 1] << 8, u32 = (b, o) => (u16(b, o) | u16(b, o + 2) << 16) >>> 0;
const w16 = (b, o, v) => { b[o] = v; b[o + 1] = v >> 8; }, w32 = (b, o, v) => { w16(b, o, v & 65535); w16(b, o + 2, v >>> 16); };
const fl = x => x - 0x10000000 + 0x11000, xip = f => f - 0x11000 + 0x10000000;
const load = n => new Uint8Array(fs.readFileSync(path.join(__dirname, 'roms', n + '.bin')));
const words = t => { const o = []; for (let i = 0; i + 1 < t.length; i += 2) o.push(u16(t, i)); return o; };
const bytes = w => { const o = new Uint8Array(w.length * 2); w.forEach((v, i) => w16(o, 2 * i, v)); return o; };
function split(d) { const n = u32(d, 0) / 2 - 1, t = []; for (let i = 0; i < n; i++) t.push(d.slice(u32(d, 4 * i) * 2, u32(d, 4 * i + 4) * 2)); return t; }
function join(t) { const h = 4 * (t.length + 1), o = new Uint8Array(h + t.reduce((a, x) => a + x.length, 0)); let p = h; t.forEach((x, i) => { w32(o, 4 * i, p / 2); o.set(x, p); p += x.length; }); w32(o, 4 * t.length, p / 2); return o; }
const comp = (ix, d, i) => d.slice(ix[i], i + 1 < ix.length ? ix[i + 1] : d.length);

/** Ordinary LZ4 block, smallest form for small cells: tries every match length from the end backwards. */
function lzBest(src) {
  const n = src.length, len = new Uint16Array(n), off = new Uint16Array(n), head = new Map(), prev = new Int32Array(n).fill(-1), endM = n - 5;
  for (let i = 0; i <= n - 12; i++) {
    const h = (src[i] | src[i + 1] << 8 | src[i + 2] << 16 | src[i + 3] << 24); let c = head.has(h) ? head.get(h) : -1; prev[i] = c; head.set(h, i);
    for (let d = 0; c >= 0 && d < 4096; c = prev[c], d++) { if (src[c + len[i]] !== src[i + len[i]] && len[i]) continue; let l = 4; while (i + l < endM && src[c + l] === src[i + l]) l++; if (l > len[i] && i + l <= endM) { len[i] = l; off[i] = i - c; if (i + l === endM) break; } }
  }
  const cost = new Float64Array(n + 1), pick = new Uint16Array(n), ext = l => l - 4 < 15 ? 0 : 1 + Math.floor((l - 19) / 255);
  for (let i = n - 1; i >= 0; i--) { cost[i] = cost[i + 1] + 1.004; const m = len[i]; for (let l = m; l >= 4; l = l > 80 ? Math.max(80, l - 16) : l - 1) { const v = 3 + ext(l) + cost[i + l]; if (v < cost[i]) { cost[i] = v; pick[i] = l; } } }
  const out = [], put = v => { while (v >= 255) { out.push(255); v -= 255; } out.push(v); }; let i = 0, lit = 0;
  const emit = (l, o) => { const k = i - lit; out.push((k >= 15 ? 15 : k) << 4 | (l ? Math.min(15, l - 4) : 0)); if (k >= 15) put(k - 15); for (let q = lit; q < i; q++) out.push(src[q]); if (l) { out.push(o & 255, o >> 8); if (l - 4 >= 15) put(l - 19); } };
  while (i < n) { if (pick[i]) { emit(pick[i], off[i]); i += pick[i]; lit = i; } else i++; }
  emit(0, 0); return new Uint8Array(out);
}
const pack = c => { const a = C.lzEnc(c, true), b = lzBest(c); return b.length < a.length ? b : a; };
/** All cells of a compressed picture as raw pixel numbers. */
function cells(e) {
  const h = C.spriteHeader(e), out = [], size = Math.ceil(h.sw * h.sh * [1, 2, 4, 8][h.bpp] / 32) * 4;
  for (let s = 0; s < h.numSprites; s++) {
    let off = u32(e, h.pixOffset + 8 * s); const n = u32(e, h.pixOffset + 8 * s + 4), plain = off & 0x80000000; off &= 0x7fffffff;
    let d = e.slice(h.pixOffset + off, h.pixOffset + off + n); if (h.flags & 0x80) d = d.map(x => x ^ 0x53);
    if (!plain) {
      const tag = (h.flags & 0xA0) === 0xA0 && C.LEGACY_LZ4_TAG.every((v, i) => d[i] === v);
      d = tag ? C.lzDecodeSprite(d.subarray(10), size) : h.flags & 8 ? C.lzDecodeSprite(d, size) : C.rleDecode(d, !!(h.flags & 0x40), size);
    }
    out.push(d.slice(0, size));
  }
  return { h, out, size };
}
/** The same picture in the LZ4 form that the Neon program reads itself. Lossless. */
/** Every tile is packed, like in the game's own pictures: the game looks for the "not packed" mark at the frame's number, not the tile's. */
function toLz4(e) {
  const { h, out, size } = cells(e), head = e.slice(0, h.pixOffset), tab = new Uint8Array(8 * out.length), parts = [], seen = new Map(); let pos = tab.length;
  out.forEach((c, i) => {
    const k = Buffer.from(c).toString('latin1'); let r = seen.get(k);
    if (!r) { const d = pack(c), plain = 0; if (d.length > 0x4000) throw new Error('tile too big to pack'); const pad = -d.length & 3, b = new Uint8Array(d.length + pad); b.set(d); r = [(pos | plain) >>> 0, d.length]; parts.push(b.map(x => x ^ 0x53)); pos += b.length; seen.set(k, r); }
    w32(tab, 8 * i, r[0]); w32(tab, 8 * i + 4, r[1]);
  });
  const o = new Uint8Array(head.length + pos); o.set(head); o.set(tab, head.length); let p = head.length + tab.length; for (const x of parts) { o.set(x, p); p += x.length; }
  o[4] = h.flags & 7 | 0x88; w32(o, 0, o.length); return o;
}
/** movw/movt pair at `at` (XIP) loads a new address into the same register. */
function setAddr(rom, at, old, val) {
  const enc = (o, v) => { const a = u16(rom, o) & 0xFBF0, b = u16(rom, o + 2) & 0x8F00; w16(rom, o, a | v >> 12 & 15 | (v >> 11 & 1) << 10); w16(rom, o + 2, b | (v >> 8 & 7) << 12 | v & 255); };
  const dec = o => (u16(rom, o) & 15) << 12 | (u16(rom, o) >> 10 & 1) << 11 | (u16(rom, o + 2) >> 12 & 7) << 8 | u16(rom, o + 2) & 255;
  const o = fl(at); let t = o + 4; const rd = u16(rom, o + 2) >> 8 & 15;
  while (t < o + 44 && !((u16(rom, t) & 0xFBF0) === 0xF2C0 && (u16(rom, t + 2) >> 8 & 15) === rd)) t += 2;
  if ((u16(rom, o) & 0xFBF0) !== 0xF240 || ((dec(t) << 16 | dec(o)) >>> 0) !== old) throw new Error('unexpected code at ' + at.toString(16));
  enc(o, val & 65535); enc(t, val >>> 16);
}
/**
 * Adds the animations of some characters from another ROM and gives them to the same characters here.
 * Tables of the character file: 11 characters (30 bytes each: number, animation, ...), 12 flags per picture, 15 layers, 16 where each layer starts,
 * 17 frame sounds (all empty), 18 frames: 54 per animation, each "first layer, number of layers". A layer's last word is its picture.
 */
function addAnimations(to, from, ids, sprite) {
  const F = 54 * 4, row = (t, id) => { for (let o = 0; o < t[11].length; o += 30) if (u16(t[11], o) === id) return o; throw new Error('no character ' + id); };
  let layerWords = to[15].length / 2, layers = to[16].length / 4 - 1, next = to[18].length / F, used = 0; const L = [to[15]], O = [to[16].slice(0, -4)], R = [to[18]], seen = new Map();
  if (!Number.isInteger(next) || from[17].some(Boolean) || to[17].some(Boolean)) throw new Error('unknown animation tables');
  for (const id of ids) {
    const a = row(from, id), b = row(to, id), frames = from[18].slice(u16(from[11], a + 2) * F, (u16(from[11], a + 2) + 1) * F); if (frames.length !== F || u16(from[11], a + 6) !== u16(to[11], b + 6) || u16(from[11], a + 14) !== u16(to[11], b + 14)) throw new Error('character ' + id);
    for (let o = 0; o < F; o += 4) {
      const first = u16(frames, o), n = u16(frames, o + 2); if (first === 0xFFFF && !n) continue; if (!n) throw new Error('empty frame'); used++;
      const k = first + ':' + n; if (!seen.has(k)) { seen.set(k, layers); for (let i = first; i < first + n; i++) {
        const w = from[15].slice(u32(from[16], 4 * i) * 2, u32(from[16], 4 * i + 4) * 2), m = u16(w, 0); if (w.length < 4 || m & 0xF800 || !(m & 0x400)) throw new Error('unknown layer'); w16(w, w.length - 2, sprite(u16(w, w.length - 2)));
        const s = new Uint8Array(4); w32(s, 0, layerWords); O.push(s); L.push(w); layerWords += w.length / 2; layers++; } }
      w16(frames, o, seen.get(k));
    }
    R.push(frames); w16(to[11], b + 2, next++);
  }
  if (layers >= 0xFFFF) throw new Error('too many layers');
  const cat = p => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of p) { o.set(x, at); at += x.length; } return o; }, end = new Uint8Array(4); w32(end, 0, layerWords);
  to[15] = cat(L); to[16] = cat([...O, end]); to[17] = cat([to[17], new Uint8Array(4 * used)]); to[18] = cat(R);
}
/** bl from `at` to `to` (both XIP). */
function bl(rom, at, to) { const v = to - at - 4, S = v < 0 ? 1 : 0, j = n => ~((v >> n & 1) ^ S) & 1; w16(rom, fl(at), 0xF000 | S << 10 | v >> 12 & 0x3FF); w16(rom, fl(at) + 2, 0xD000 | j(23) << 13 | j(22) << 11 | v >> 1 & 0x7FF); }
const expect = (rom, at, hex) => { if (Buffer.from(rom.slice(fl(at), fl(at) + hex.length / 2)).toString('hex') !== hex) throw new Error('unexpected program at ' + at.toString(16)); };
// The place byte (settings + 0xF04): 0 Cosmic, 1 New Tama, 2 Tama, 3 Land, 4 Water, 5 Sky, 6 Jade Forest, 7 Tropical,
// 8 Glacier. The fields belong to New Tama: while it is 3-8 the game itself thinks of New Tama.
// The added program (src/entry.S, src/book.c): set planet 0, after load 12, map buttons 36, scenery 40, map update 44, draw 48, end 52, items 56, texts 96.
const RAM = 0x203, PLACE = 0xF04;
// Reads of the current planet that pick a picture or list: these follow the place byte instead.
const PLACE_READS = [0x10016BF4, 0x100192E6, 0x100193CE, 0x1001AF40, 0x1001B5A0, 0x1003FB72, 0x10040DB4, 0x10040FCA, 0x10041098, 0x10043730, 0x10043962,
  0x10043D1E, 0x100439FA, 0x10043C72, 0x1004E086, 0x10056C6E, 0x10056EB2, 0x10056EE6, 0x10056F24, 0x10056F62, 0x10057114, 0x1007FCD8];
// Lists with one row per planet: address, halfwords per row, places in the program that use it
const LISTS = { bg: [0x10094848, 32, [0x1000B6AE]], walk: [0x10094DDC, 42, [0x10017794, 0x10018A6A, 0x10018D10, 0x1001AF7A, 0x1001B5C0]],
  l1: [0x100961A4, 4, [0x10056C72, 0x10056EB6, 0x10057118, 0x1007FCDC]], l2: [0x10095844, 1, [0x1003FB76]], speed: [0x100A1E38, 3, [0x10040DBC, 0x10040FD2, 0x100410A0]],
  wagon: [0x1009754C, 4, [0x10043734]], egg: [0x10097564, 1, [0x10043966, 0x10043D22]], l3: [0x10094DB0, 1, [0x10043C76]], l4: [0x1009D94E, 1, [0x1004E08A]],
  l5: [0x100A2234, 16, [0x10043A22, 0x10043A5C]], l6: [0x10095326, 8, [0x10019304]] };
// Repacked pictures are kept in out/cache so that later builds are quick.
const samePicture = (a, b) => { const x = C.spriteDecode(a), y = C.spriteDecode(b); return JSON.stringify(x.palettes) === JSON.stringify(y.palettes) && x.cells.length === y.cells.length && x.cells.every((c, i) => Buffer.compare(Buffer.from(c.buffer), Buffer.from(y.cells[i].buffer)) === 0); };
function repack(e) {
  const f = e[4]; if (!(f & 0x60) || f & 0x08 || f & 0x10 || e[5] >= 0x10) return e;
  const dir = path.join(__dirname, 'out', 'cache'); fs.mkdirSync(dir, { recursive: true });
  const at = path.join(dir, require('crypto').createHash('sha1').update(e).digest('hex') + '.v3');
  if (fs.existsSync(at)) return new Uint8Array(fs.readFileSync(at));
  let r = e; try { const c = toLz4(e); if (c.length < e.length && samePicture(e, c)) r = c; } catch { r = e; }
  fs.writeFileSync(at, r); return r;
}
/** Two pictures of one place (morning/day) as one drawing with two palettes. Returns the new pixel cells, palettes and the mean colour error (0-255). */
function joint(ea, eb) {
  const A = cells(ea), B = cells(eb), pal = (e, h) => Array.from({ length: 256 }, (_, k) => { const v = u16(e, h.palOffset + 2 * k); return [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31]; }), pa = pal(ea, A.h), pb = pal(eb, B.h);
  const raw = h => e => Array.from({ length: 256 }, (_, k) => u16(e, h.palOffset + 2 * k)), ra = raw(A.h)(ea), rb = raw(B.h)(eb), id = new Map(), cnt = [], vec = [], col = [];
  const J = A.out.map((c, s) => c.map === undefined ? c : Array.from(c, (v, i) => { const w = B.out[s][i], k = ra[v] * 65536 + rb[w]; let x = id.get(k); if (x === undefined) { x = cnt.length; id.set(k, x); cnt.push(0); vec.push([...pa[v], ...pb[w]]); col.push([ra[v], rb[w]]); } cnt[x]++; return x; }));
  const n = cnt.length, dist = (a, b) => { let d = 0; for (let i = 0; i < 6; i++) d += (a[i] - b[i]) ** 2; return d; };
  let cen, own = new Int32Array(n), err = 0;
  if (n <= 256) { cen = vec; own = own.map((_, i) => i); }
  else {
    const near = new Float64Array(n).fill(Infinity); let next = cnt.indexOf(Math.max(...cnt)); cen = [];
    while (cen.length < 256) { cen.push(vec[next].slice()); let b = -1; for (let i = 0; i < n; i++) { near[i] = Math.min(near[i], dist(vec[i], cen[cen.length - 1])); const w = near[i] * Math.sqrt(cnt[i]); if (w > b) { b = w; next = i; } } }
    for (let it = 0; it < 14; it++) { const sum = cen.map(() => [0, 0, 0, 0, 0, 0, 0]); err = 0; for (let i = 0; i < n; i++) { let b = Infinity, o = 0; for (let c = 0; c < cen.length; c++) { const d = dist(vec[i], cen[c]); if (d < b) { b = d; o = c; } } own[i] = o; err += Math.sqrt(b / 6) * cnt[i]; for (let k = 0; k < 6; k++) sum[o][k] += vec[i][k] * cnt[i]; sum[o][6] += cnt[i]; } if (it < 13) cen = cen.map((c, j) => sum[j][6] ? sum[j].slice(0, 6).map(x => x / sum[j][6]) : c); }
  }
  // numbers sorted by brightness: neighbours in the drawing get similar numbers, which does not change anything visible
  const c565 = v => Math.round(v[0] * 31 / 255) << 11 | Math.round(v[1] * 63 / 255) << 5 | Math.round(v[2] * 31 / 255);
  const palOut = o => cen.map(c => c565(c.slice(o, o + 3)));
  return { cells: J.map(c => Uint8Array.from(c, x => own[x])), a: palOut(0), b: palOut(3), err: err / (64 * 4096), colours: n };
}
/** A new picture: colours (null = see-through) in cells of 64x64 (or one cell of the given size), LZ4. */
function picture(px, w, h, cell) {
  const iw = w / cell, ih = h / cell, clear = px.some(p => !p), v565 = p => (p[0] >> 3) << 11 | (p[1] >> 2) << 5 | p[2] >> 3, solid = px.filter(Boolean), q = C.quantize(solid, 255);
  const pal = [clear ? [0, 255, 0] : q[0], ...q], memo = new Map(), near = p => { const k = p[0] << 16 | p[1] << 8 | p[2]; if (!memo.has(k)) { let b = 1e9, o = 1; for (let i = 1; i < pal.length; i++) { const d = (p[0] - pal[i][0]) ** 2 + (p[1] - pal[i][1]) ** 2 + (p[2] - pal[i][2]) ** 2; if (d < b) { b = d; o = i; } } memo.set(k, o); } return memo.get(k); };
  const n = iw * ih, hp = 536, e = new Uint8Array(hp + 8 * n + n * cell * cell); e[4] = (clear ? 7 : 3) | 0x20; e[5] = 3; w16(e, 6, n); e[8] = e[9] = cell; e[12] = iw; e[13] = ih; e[14] = 0x11; e[15] = 1; w16(e, 18, 24); w16(e, 20, hp);
  pal.forEach((p, i) => w16(e, 24 + 2 * i, v565(p)));
  for (let s = 0; s < n; s++) { const o = 8 * n + s * cell * cell; w32(e, hp + 8 * s, (o | 0x80000000) >>> 0); w32(e, hp + 8 * s + 4, cell * cell); for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) { const p = px[((s / iw | 0) * cell + y) * w + s % iw * cell + x]; e[hp + o + y * cell + x] = p ? near(p) : 0; } }
  w32(e, 0, e.length); return toLz4(e);
}
/** Movies (tables 13 and 14): a length, then steps. A step's high byte has one bit for each number that follows; step 1 shows a picture, step 0x10 starts another movie. */
const steps = w => { const o = []; for (let i = 1; i < w.length;) { let n = 1; if (w[i] !== 0xFCBD) for (let b = w[i] >> 8; b; b >>= 1) n += b & 1; o.push(i); i += n; if (i > w.length) throw new Error('unknown movie'); } return o; };
const movieOf = (t, i) => words(t[14]).slice(2 * u16(t[13], 2 * i), 2 * u16(t[13], 2 * i + 2));
/** Brings movies from another ROM with everything they use; one that is there already is not added again. Neon's own table is full,
 * so new ones (numbers after Neon's last) lie beside the added program, see find_movie in entry.S. */
function movieStore(to) {
  const have = new Map(), first = to[13].length / 2 - 1, made = []; for (let i = 0; i < first; i++) { const k = movieOf(to, i).join(); if (!have.has(k)) have.set(k, i); }
  const from = (tabs, sprite) => { const done = new Map(), movie = id => {
    if (done.has(id)) return done.get(id); const w = movieOf(tabs, id); if (!w.length || w.length & 1) throw new Error('no movie ' + id);
    for (const i of steps(w)) if (w[i] & 0x8000 && w[i] !== 0xFCBD) { const k = w[i] & 255; if (k === 1) w[i + 1] = sprite(w[i + 1]); else if (k === 0x10) w[i + 1] = movie(w[i + 1]); }
    const k = w.join(); if (!have.has(k)) { have.set(k, first + made.length); made.push(w); }
    done.set(id, have.get(k)); return have.get(k); }; return movie; };
  return { first, made, from };
}
/** A picture of a finished ROM with its own copy of the drawing (it may share one with another picture). */
function whole(rom, at) {
  const len = u32(rom, at), h = C.spriteHeader(rom.slice(at, at + len)); if (!(h.flags & 8) || h.pixOffset + 8 * h.numSprites !== len) return rom.slice(at, at + len);
  const cells = Array.from({ length: h.numSprites }, (_, t) => { const p = at + h.pixOffset, o = u32(rom, p + 8 * t), n = u32(rom, p + 8 * t + 4); return [o & 0x80000000, rom.slice(p + (o & 0x7fffffff), p + (o & 0x7fffffff) + n)]; });
  const e = new Uint8Array(len + cells.reduce((t, c) => t + (c[1].length + 3 & ~3), 0)); e.set(rom.slice(at, at + len)); w32(e, 0, e.length); let o = 8 * h.numSprites;
  cells.forEach(([f, c], t) => { w32(e, h.pixOffset + 8 * t, (o | f) >>> 0); e.set(c, h.pixOffset + o); o += c.length + 3 & ~3; }); return e;
}
/** Is picture i one of a character's six (body, eyes, mouth and the same three small)? They follow the body. */
function ofCharacter(entries, i) {
  for (let k = i; k >= 0 && k > i - 6; k--) { const h = C.spriteHeader(entries[k]); if (h.sw === 64 && h.sh === 64 && h.numSprites === 20) return true; }
  const h = C.spriteHeader(entries[i]); return h.sw === 64 && h.sh === 32 && h.numSprites >= 18 || h.sw === 32 && h.sh === 16 && h.numSprites >= 12;
}
fs.mkdirSync(path.join(__dirname, 'out', 'cache'), { recursive: true });
module.exports = { ofCharacter, LISTS, whole, picture, movieOf, steps, joint, lzBest, repack, samePicture, C, u16, u32, w16, w32, fl, xip, load, words, bytes, split, join, comp, cells, toLz4, setAddr };
if (require.main === module) {
  const N = C.openRom(load('neon')), W = C.openRom(load('water')), nt = split(N.files[0]), wt = split(W.files[0]);
  const ix = words(nt[4]), cd = words(nt[5]), wi = words(wt[4]), wc = words(wt[5]), entries = N.entries.slice();
  const crypto = require('crypto'), sizes = {};
  const key = e => { try { const d = C.spriteDecode(e), h = C.spriteHeader(e), m = crypto.createHash('md5'); m.update(JSON.stringify([h.sw, h.sh, h.iw, h.ih, h.ox, h.oy, h.numSprites, h.transp, d.palettes])); for (const c of d.cells) m.update(Buffer.from(c.buffer)); return m.digest('hex'); } catch { return null; } };
  const have = new Map(); entries.forEach((e, i) => { const k = key(e); if (k && !have.has(k)) have.set(k, i); });
  const compHave = new Map(); for (let i = 0; i < ix.length; i++) { const k = comp(ix, cd, i).join(); if (!compHave.has(k)) compHave.set(k, i); }
  const links = [];   // [picture, picture whose drawing it shares]
  /** Brings pictures and picture groups from another ROM, reusing everything Neon already has. */
  const importer = (R, tabs, name) => {
    const si = words(tabs[4]), sd = words(tabs[5]), pics = new Map(), comps = new Map(); sizes[name] = 0;
    const sprite = i => { if (pics.has(i)) return pics.get(i); const e = R.entries[i], k = key(e); let v = have.get(k); if (v === undefined) { const c = C.spriteHeader(e).bpp < 16 && C.spriteHeader(e).flags & 0x68 ? repack(e) : e; v = entries.push(c) - 1; have.set(k, v); sizes[name] += c.length; } pics.set(i, v); return v; };
    const SIMPLE = { 0x1007: 1, 0x5207: 1, 0x1427: 1, 0x1027: 1, 0x5007: 1 };
    const group = c => { if (comps.has(c)) return comps.get(c); const w = comp(si, sd, c); if (!SIMPLE[w[0]]) throw new Error(name + ' picture group ' + c + ' has type ' + w[0].toString(16)); w[3] = sprite(w[3]);
      const k = w.join(); let v = compHave.get(k); if (v === undefined) { v = ix.length; ix.push(cd.length); cd.push(...w); if (cd.length & 1) cd.push(0); compHave.set(k, v); } comps.set(c, v); return v; };
    /** seven pictures of one field: 0 morning, 1 morning rain, 2 day, 3 day rain, 4 sunset, 5 night, 6 night rain */
    const scenery = ids => {
      for (const [x, y] of [[0, 2], [1, 3]]) {
        const ea = R.entries[ids[x]], eb = R.entries[ids[y]], cache = path.join(__dirname, 'out', 'cache', 'k' + crypto.createHash('sha1').update(ea).update(eb).digest('hex')), hp = C.spriteHeader(ea).pixOffset;
        let full; if (fs.existsSync(cache)) full = new Uint8Array(fs.readFileSync(cache)); else {
          const j = joint(ea, eb), fake = new Uint8Array(hp + 512 + 64 * 4096); fake.set(ea.slice(0, hp)); j.a.forEach((v, k) => w16(fake, 24 + 2 * k, v)); j.cells.forEach((c, k) => { w32(fake, hp + 8 * k, (512 + 4096 * k | 0x80000000) >>> 0); w32(fake, hp + 8 * k + 4, 4096); fake.set(c, hp + 512 + 4096 * k); }); fake[4] = 3 | 0x20;
          const f = toLz4(fake), pb = new Uint8Array(512); j.b.forEach((v, k) => w16(pb, 2 * k, v)); full = new Uint8Array(f.length + 512); full.set(f); full.set(pb, f.length); fs.writeFileSync(cache, full); console.log(name, 'pictures', ids[x], '+', ids[y], ':', j.colours, 'colour pairs, mean error', j.err.toFixed(2), 'of 255'); }
        const A = full.slice(0, full.length - 512), B = A.slice(0, hp + 512); B.set(full.slice(full.length - 512), 24); w32(B, 0, B.length);
        const b = entries.push(B) - 1, a = entries.push(A) - 1; pics.set(ids[x], a); pics.set(ids[y], b); links.push([b, a]); sizes[name] += A.length + B.length;
      }
    };
    return { sprite, group, scenery };
  };
  // ---- lists: the three planets, then six more rows (first a copy of New Tama's row)
  const list = {}; for (const [n, [a, c]] of Object.entries(LISTS)) { const g = r => Array.from({ length: c }, (_, i) => u16(N.rom, fl(a) + 2 * (r * c + i))); list[n] = [g(0), g(1), g(2), ...[3, 4, 5, 6, 7, 8].map(() => g(1))]; }
  // ---- Land, Water, Sky scenery and the spots where the characters walk
  const want = (process.env.FIELDS || '0,1,2,3,4,5').split(',').map(Number), FIELDS = want.filter(x => x < 3), FIELDS2 = want.filter(x => x > 2), iw = importer(W, wt, 'water rom');
  for (const fi of FIELDS) {
    const r = k => u16(W.rom, fl(0x1007BAA8) + 2 * (10 * fi + k)), first = comp(wi, wc, r(0) - 1)[3] - 2; iw.scenery([0, 1, 2, 3, 4, 5, 6].map(k => first + k)); const h = [iw.group(r(0) - 1)];
    for (let s = 0; s < 5; s++) { const c = iw.group(r(2 * s)), x = iw.group(r(2 * s + 1)); h.push(c, x, x); }
    list.bg[3 + fi] = [...h, ...h];
    const a = Array.from({ length: 24 }, (_, i) => { const v = u16(W.rom, fl(0x1007ACD0) + 2 * (24 * fi + i)); return v >= 600 ? iw.group(v) : v; }); list.walk[3 + fi] = [...a, ...a.slice(6)];
  }
  // ---- Jade Forest, Tropical, Glacier (rows 2, 0, 1 of the Glacier edition)
  const G = C.openRom(load('glacier')), gt = split(G.files[0]), ig = importer(G, gt, 'glacier rom');
  const ROWS = { 3: 2, 4: 0, 5: 1 };
  for (const fi of FIELDS2) {
    const row = ROWS[fi], gi = words(gt[4]), gc = words(gt[5]), g = i => u16(G.rom, fl(0x10092E06) + 2 * (32 * row + i)), first = comp(gi, gc, g(1))[3]; ig.scenery([0, 1, 2, 3, 4, 5, 6].map(k => first + k));
    list.bg[3 + fi] = Array.from({ length: 32 }, (_, i) => ig.group(g(i % 16)));   // the second view (closer to the water) is left out: too big
    list.walk[3 + fi] = Array.from({ length: 42 }, (_, i) => { const v = u16(G.rom, fl(0x100933AE) + 2 * (42 * row + i)); return v >= 600 ? ig.group(v) : v; });
  }
  // ---- small scenes of the six fields: hatching egg, egg train, the movie of the mountain that brings the eggs, the warning, the ball game
  const store = movieStore(nt);
  { const mw = store.from(wt, iw.sprite), mg = store.from(gt, ig.sprite), row = (R, a, n, r) => Array.from({ length: n }, (_, i) => u16(R.rom, fl(a) + 2 * (n * r + i))), before = entries.length;
    for (const fi of want) {
      const old = fi < 3, r = old ? fi : ROWS[fi], R = old ? W : G, m = old ? mw : mg, to = 3 + fi;
      list.l3[to] = [(old ? iw : ig).sprite([[132, 133, 134], [139, 140, 138]][old ? 0 : 1][r])];                       // the egg
      list.egg[to] = [m(old ? 180 + r : [178, 179, 177][r])];
      list.speed[to] = row(R, old ? 0x10086918 : 0x100A012C, 3, r).map(m);                                          // the warning
      const w = old ? [1464 + r, 1467 + r, 1470, 1471] : row(R, 0x10095778, 4, r); list.wagon[to] = [m(w[0]), m(w[1]), ...list.wagon[1].slice(2)];
      list.l6[to] = row(R, old ? 0x1007A358 : 0x10093920, 8, r).map(m);                                             // the mountain
      const [ground, tree, bird] = old ? [1437 + r, 1440 + r, 1443 + r] : [2231 + r, 2238 + r, 2235 + r], b = comp(ix, cd, list.l1[1][2]).slice(); b[3] = (old ? iw : ig).sprite(bird);
      ix.push(cd.length); cd.push(...b); if (cd.length & 1) cd.push(0);
      list.l1[to] = [list.l1[1][0], (old ? iw : ig).sprite(ground), ix.length - 1, (old ? iw : ig).sprite(tree)];         // the ball game
    }
    console.log('small scenes:', entries.length - before, 'new pictures,', store.made.length, 'new movies'); }
  // ---- the six spots of a place for facilities: spot (a picture group), distance. The game's table gets a copy in memory, so New Tama's row can follow the field (book.c)
  const spots = [0, 1, 2, ...[3, 4, 5, 6, 7, 8].map(() => 1)].map(p => Array.from({ length: 24 }, (_, i) => u16(N.rom, fl(0x1009D866) + 48 * p + 2 * i)));
  for (const fi of want) { const old = fi < 3, R = old ? W : G, a = old ? 0x100830DE + 24 * fi : 0x1009BA92 + 48 * ROWS[fi], six = Array.from({ length: 12 }, (_, i) => { const v = u16(R.rom, fl(a) + 2 * i); return i & 1 ? v : (old ? iw : ig).group(v); }); spots[3 + fi] = [...six, ...six]; }
  // ---- the picker for the fields of New Tama: a photo for the card, and the name that the game itself has for the field
  const cards = require('./src/cards.cjs'), photo = e => { const d = C.spriteDecode(e), h = C.spriteHeader(e); return { w: h.iw * h.sw, h: h.ih * h.sh, get: (x, y) => { const v = d.palettes[0][d.cells[(y >> 6) * h.iw + (x >> 6)][(y & 63) * 64 + (x & 63)]]; return [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31]; } }; };
  const addPic = e => { sizes.picker = (sizes.picker || 0) + e.length; return entries.push(e) - 1; };
  // text number in Neon, or 0x7F00/0x7F01 for FOREST and TROPICAL, which only the Jade Forest ROM has
  const G0 = C.openRom(load('glacier')), shots = [[N, 1333, 0x17, [.4, .4]], [W, 685, 0x3F, [.3, .42]], [W, 692, 0x40, [.5, .5]], [W, 699, 0x41, [.75, .35]], [G0, 1120, 0x7F00, [.45, .4]], [G0, 1134, 0x7F01, [.55, .25]], [G0, 1148, 0x4A, [.62, .4]]];
  const drawn = shots.map(([R, i, , focus]) => cards.card(photo(R.entries[i]), focus)), cardIds = drawn.map(p => addPic(picture(p, 128, 96, 32)));
  const pinId = ix.length; ix.push(cd.length); cd.push(0x1007, 28, 22, addPic(picture(cards.pin(), 32, 32, 32)));
  if (process.env.CARDS) fs.writeFileSync(process.env.CARDS, Buffer.concat([Buffer.from(`P6 128 ${96 * drawn.length} 255\n`), Buffer.from(drawn.flat().flatMap(p => p || [255, 255, 255]))]));
  // ---- the kids and teens of the six fields: Neon has their names and numbers, but one stand-in picture for all; the Glacier edition has their pictures
  const YOUNG = [2002, 2003, 2004, 2069, 2091, 2113, ...[3005, 3070, 3092, 3114].flatMap((a, i) => Array.from({ length: i ? 4 : 12 }, (_, k) => a + k))];
  { const flags = new Map(), known = nt[12].length / 2, bitsN = i => i < known ? u16(nt[12], 2 * i) : flags.get(i) || 0, mine = new Map(), before = entries.length;
    addAnimations(nt, gt, YOUNG, i => {   // other pictures (shadows ...) are shared when their flags are the same too
      if (mine.has(i)) return mine.get(i);
      // body, eyes, mouth and the same three small: always six neighbours, the game finds the (inherited) eyes by counting from the body
      const body = k => { const h = C.spriteHeader(G.entries[k]); return h.sw === 64 && h.sh === 64 && h.numSprites === 20; }; let b = i; while (b > i - 6 && !body(b)) b--;
      if (body(b) && i - b < 6) { for (let k = 0; k < 6; k++) { const e = repack(G.entries[b + k]); mine.set(b + k, entries.push(e) - 1); flags.set(entries.length - 1, u16(gt[12], 2 * (b + k))); sizes['glacier rom'] += e.length; } return mine.get(i); }
      const bits = 2 * i < gt[12].length ? u16(gt[12], 2 * i) : 0; let v = ig.sprite(i);
      if (bitsN(v) !== bits) { if (v < before || flags.has(v)) { const e = entries[v]; v = entries.push(e) - 1; sizes['glacier rom'] += e.length; } flags.set(v, bits); } else if (v >= before && !flags.has(v)) flags.set(v, bits);
      mine.set(i, v); return v; });
    const all = new Uint8Array(2 * entries.length); all.set(nt[12]); for (const [i, b] of flags) w16(all, 2 * i, b); nt[12] = all; console.log('kids and teens:', YOUNG.length, 'characters,', entries.length - before, 'new pictures'); }
  if (cd.length > 65535) throw new Error('picture list full');
  nt[4] = bytes(ix); nt[5] = bytes(cd);
  if (process.env.REPACK !== '0') { const n = N.entries.length; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += entries[i].length; entries[i] = repack(entries[i]); b += entries[i].length; } console.log('Neon pictures repacked', a >> 10, '->', b >> 10, 'KB'); }
  // ---- the same picture twice: the earlier one keeps its header and points to the drawing of the last one
  // (never a character's picture: the game copies whole faces into the save, by the length in the header)
  { const last = new Map(), id = e => crypto.createHash('sha1').update(e).digest('hex'); let n = 0, saved = 0; entries.forEach((e, i) => last.set(id(e), i));
    entries.forEach((e, i) => { const a = last.get(id(e)), h = C.spriteHeader(e); if (a === i || !(h.flags & 8) || ofCharacter(entries, i) || links.some(l => l.includes(i) || l.includes(a) && l[1] !== a)) return;
      const head = h.pixOffset + 8 * h.numSprites, s = e.slice(0, head); w32(s, 0, head); links.push([i, a]); entries[i] = s; n++; saved += e.length - head; });
    console.log('double pictures:', n, 'share a drawing,', saved >> 10, 'KB saved'); }
  // ---- big scenery cells that do not fit go to the empty area at the end of the chip; the picture keeps its table
  const OUT_A = 0xF7E000, OUT_B = 0xFFF000; // 0xF06000-0xF7DFFF are 24 save slots of the game
  let outAt = OUT_A; const outParts = [], moved = [];
  { const nt0 = join(nt).length, room = N.limit - C.ASSET_BASE - nt0 - N.files[2].length - 0x800; let total = entries.reduce((t, e) => t + ((e.length + 3) & ~3) + 4, 0);
    for (let i = entries.length - 1; i >= N.entries.length && total > room; i--) { const e = entries[i], h = C.spriteHeader(e); if (h.numSprites !== 64 || !(h.flags & 8) || links.some(l => l.includes(i))) continue;
      const head = h.pixOffset + 8 * 64, body = e.slice(head); if (outAt + body.length > OUT_B) continue;
      moved.push([i, outAt - 8 * 64]); outParts.push([outAt, body]); outAt += body.length; const s = e.slice(0, head); w32(s, 0, head); entries[i] = s; total -= body.length; }
    console.log('outside:', moved.length, 'pictures,', (outAt - OUT_A) >> 10, 'KB of', (OUT_B - OUT_A) >> 10, 'KB; still over by', Math.max(0, total - room) >> 10, 'KB'); }
  const built = C.buildRom({ ...N, entries }, new Map(), join(nt)), rom = built.rom;
  { const pack = C.ASSET_BASE + u32(rom, C.ASSET_BASE + 16 + 16 + 4);
    for (const [at, b] of outParts) { if (rom.slice(at, at + b.length).some(x => x !== 0xFF)) throw new Error('area not empty'); rom.set(b, at); }
    for (const [i, base] of moved) { const h = pack + u32(rom, pack + 4 * i), pix = h + u16(rom, h + 20); if (u16(rom, h + 6) !== 64) throw new Error('picture table'); for (let t = 0; t < 64; t++) { const o = u32(rom, pix + 8 * t), p = o & 0x80000000; w32(rom, pix + 8 * t, ((base + (o & 0x7fffffff) - pix) | p) >>> 0); } }
    for (const [b, a] of links) { const hb = pack + u32(rom, pack + 4 * b), ha = pack + u32(rom, pack + 4 * a), pb = hb + u16(rom, hb + 20), pa = ha + u16(rom, ha + 20); if (pa < pb) throw new Error('order'); for (let t = 0; t < u16(rom, hb + 6); t++) { const o = u32(rom, pa + 8 * t); w32(rom, pb + 8 * t, o + pa - pb); w32(rom, pb + 8 * t + 4, u32(rom, pa + 8 * t + 4)); } }
    w32(rom, C.ASSET_BASE + 4, C.arcChecksum(rom, C.ASSET_BASE, u32(rom, C.ASSET_BASE + 8))); }
  let bgList, at = 0xB8000; const put = t => { const a = at; rom.set(t, a); at = (a + t.length + 3) & ~3; return xip(a); };
  for (const [n, [a, , refs]] of Object.entries(LISTS)) { const to = put(bytes(list[n].flat())); if (n === 'bg') bgList = to; for (const r of refs) setAddr(rom, r, a, to); }
  for (const a of PLACE_READS) { const o = fl(a) + 2; if ((u16(rom, o) & 0xFFF) !== RAM) throw new Error('unexpected planet read'); w16(rom, o, u16(rom, o) & 0xF000 | PLACE); }
  at = (at + 15) & ~15; require('child_process').execFileSync('sh', [path.join(__dirname, 'build.sh'), '0x' + xip(at).toString(16)]);
  const prog = new Uint8Array(fs.readFileSync(path.join(__dirname, 'out/helper.bin'))), sym = Object.fromEntries(fs.readFileSync(path.join(__dirname, 'out/helper.sym'), 'utf8').trim().split('\n').map(l => l.split(' ')).map(([a, n]) => [n, parseInt(a, 16)])), slots = sym.data - xip(at);
  const help = xip(at), progAt = at; put(prog);
  const items = put(bytes(cardIds.flatMap((_, i) => [0x7F00 + i, 0, 0, 0]))), records = put(bytes(cardIds.flatMap((e, i) => { const r = Array(23).fill(0); r[0] = 0x7F00 + i; r[1] = shots[i][2]; r[3] = e; r[11] = 8; return r; })));
  const text = (t, i) => { const o = 2 * (u16(t.b, 0) + 2), p = 2 * u16(t.b, 2 * i); if (p < o) throw new Error('text'); let q = p; while (u16(t.b, q)) q += 2; return t.b.slice(p, q + 2); };
  const jade = C.textTablesOf(load('glacier')).tabs; if (C.textGet(load('glacier'), 0x10) !== 'FOREST' || C.textGet(load('glacier'), 0x0E) !== 'TROPICAL' || C.textGet(load('neon'), 0x4B) !== 'ICE' || C.textGet(load('neon'), 0x40) !== 'LAND') throw new Error('unexpected texts');
  const nameList = new Uint8Array(4 * 2 * jade.length); jade.forEach((t, l) => [0x10, 0x0E].forEach((i, k) => w32(nameList, 4 * (2 * l + k), put(text(t, i)))));
  if (store.first !== 3240) throw new Error('number of movies');   // also in entry.S
  let m0 = at; const starts = new Uint8Array(4 * store.made.length + 4); store.made.forEach((w, i) => { w32(starts, 4 * i, put(bytes(w))); }); w32(starts, 4 * store.made.length, xip(at)); console.log('movies', at - m0, 'bytes');
  [bgList, items, pinId, records, put(nameList), put(starts), store.made.length, put(bytes(spots.flat()))].forEach((v, i) => w32(rom, progAt + slots + 4 * i, v));
  setAddr(rom, 0x1006E680, 0x1000AB39, help + 36 + 1); // galaxy map: the cursor's own routine
  const jump = (a, off) => { bl(rom, a, help + off); w16(rom, fl(a) + 2, u16(rom, fl(a) + 2) & ~0x4000); }; // goes there and does not come back
  expect(rom, 0x10018C1C, '4ff49070'); rom.set([0x4F, 0xF4, 0x98, 0x70], fl(0x10018C1C)); // the map's memory: 0x120 -> 0x130 bytes
  for (const [a, old, off] of [[0x10018D7E, 0x1000A5E4, 44], [0x1001882A, 0x1000A5A4, 48], [0x10018858, 0x1000A76C, 52]]) { const was = rom.slice(fl(a), fl(a) + 4); bl(rom, a, old); if (was.some((v, i) => v !== rom[fl(a) + i])) throw new Error('unexpected call'); bl(rom, a, help + off); } // its update, drawing and end
  expect(rom, 0x10023C5C, '80b586b0'); jump(0x10023C5C, 56); expect(rom, 0x10064ED8, '80b584b0'); jump(0x10064ED8, 96); // items and texts
  expect(rom, 0x1000B6A0, '81b08df8'); jump(0x1000B6A0, 40); // jump: every lookup of a scenery
  expect(rom, 0x10011C9C, '81f80302'); bl(rom, 0x10011C9C, help);
  expect(rom, 0x100139A8, '40f29420c1f60000'); bl(rom, 0x100139A8, help + 12); rom.set([0, 0xBF, 0, 0xBF], fl(0x100139AC));
  // ---- growing up (src/grow.c)
  const jumpTo = (a, hex, n) => { expect(rom, a, hex); jump(a, sym[n] - help); }, calls = (n, old, ...as) => { for (const a of as) { const was = rom.slice(fl(a), fl(a) + 4); bl(rom, a, old); if (was.some((v, i) => v !== rom[fl(a) + i])) throw new Error('unexpected call at ' + a.toString(16)); bl(rom, a, sym[n]); } };
  const swap = (a, hex, now) => { expect(rom, a, hex); if (now.length !== hex.length) throw new Error('length'); rom.set(Buffer.from(now, 'hex'), fl(a)); };
  for (const a of [0x10014A3E, 0x10014ABE, 0x10014AF8, 0x10014DC2, 0x10071FD2]) { const o = fl(a) + 2; if ((u16(rom, o) & 0xFFF) !== RAM) throw new Error('unexpected planet read'); w16(rom, o, u16(rom, o) & 0xF000 | PLACE); } // the notes: place, not planet
  jumpTo(0x100813CC, '80b590b0', 'winner'); jumpTo(0x10081450, '80b590b0', 'winner'); jumpTo(0x1008187C, '80b586b0', 'drop_winner'); jumpTo(0x100814D4, '80b5a0b0', 'food_line'); jumpTo(0x1000B638, '81b08df8', 'place_icon');
  for (const a of [0x10044C4E, 0x10044CB0, 0x10045480, 0x100454E2, 0x1006FB74, 0x1006FDAC, 0x10070D3C, 0x10070E38, 0x10070F7C, 0x100710F0, 0x10083300, 0x10083392]) setAddr(rom, a - 4, 0x1009D866, 0x180011A4); // SPOTS in book.c
  jumpTo(0x10023A04, '80b584b0', 'find_movie'); jumpTo(0x10023A44, '80b582b0', 'movie_length');
  jumpTo(0x10017140, '83b08df8', 'neighbours'); jumpTo(0x1001722C, '83b08df8', 'neighbour'); // no neighbours in the fields
  swap(0x10010756, '0328', '0928'); swap(0x10014C4C, '0328', '0928'); swap(0x1003CEBA, '0328', '0928'); // "no winner" is 9 now
  swap(0x100107C4, '3d993ba830f81100', '3d9900bf00bf00bf'); bl(rom, 0x100107C8, sym.kid_line);   // baby -> kid
  swap(0x10067A9A, '0ca830f81100', '00bf00bf00bf'); bl(rom, 0x10067A9C, sym.kid_line);           // kid -> another place's kid
  swap(0x1004EB14, '51a830f81100', '00bf00bf00bf'); bl(rom, 0x1004EB16, sym.partner_line);
  calls('teen_table', 0x10093612, 0x10010934); calls('adult_table', 0x10093612, 0x10010B04); calls('friend_planet', 0x10003CA0, 0x1001099C, 0x10010B46, 0x10010C02, 0x1003D66A);
  calls('shell_planet', 0x1002B69C, 0x10010C30); calls('secret_teen', 0x1000B5D8, 0x10010C5E); expect(rom, 0x10010C72, '41f23c00'); bl(rom, 0x10010C72, sym.secret_adult); calls('mark_adult', 0x10068414, 0x10010CD6);
  calls('food_rejected', 0x1001EE20, 0x10010EDA); calls('home_planet', 0x10003CA0, 0x100101AE); calls('own_planet', 0x10003CA0, 0x1004E7D2, 0x1004F77A, 0x1008B9D4, 0x1008E8B6); calls('own_group', 0x10003C28, 0x1004E7E8, 0x1004F790, 0x1008B85E, 0x1008B9EC);
  fs.writeFileSync(process.argv[2], rom);
  console.log('new pictures', JSON.stringify(sizes), 'bytes; helper data to', at.toString(16), '; assets end', built.assetEnd.toString(16), 'free after', built.free >> 10, 'KB');
}
