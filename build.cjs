// planet.zip: builds a new ROM from the user's own Neon Planets, Water and Glacier ROMs.
// usage: node build.cjs OUT.bin        (ROMs are read from ./roms, nothing from them is stored in this file)
const fs = require('fs'), path = require('path');
const P = path.join(path.resolve(process.env.PARALAB || path.join(__dirname, '../ParaLab/src')), '/');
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
const PLACE_READS = [0x10016BF4, 0x100192E6, 0x100193CE, 0x1003FB72, 0x10040DB4, 0x10040FCA, 0x10041098, 0x10043730, 0x10043962,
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
/** Several pictures of one place (morning, day, ...) as one drawing with a palette for each: they are mostly the same drawing in other colours.
 * Returns the new pixel cells, the palettes, and the mean colour error of each picture (0-255). */
function joint(list) {
  const P = list.map(cells), N = list.length, D = 3 * N, raw = list.map((e, i) => Array.from({ length: 256 }, (_, k) => u16(e, P[i].h.palOffset + 2 * k))), rgb = v => [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31];
  const id = new Map(), cnt = [], vec = [], J = P[0].out.map((c, s) => Array.from(c, (_, i) => { const all = P.map((p, q) => raw[q][p.out[s][i]]), k = all.join(); let x = id.get(k); if (x === undefined) { x = cnt.length; id.set(k, x); cnt.push(0); vec.push(all.flatMap(rgb)); } cnt[x]++; return x; }));
  const n = cnt.length, dist = (a, b) => { let d = 0; for (let i = 0; i < D; i++) d += (a[i] - b[i]) ** 2; return d; };
  let cen; const own = new Int32Array(n);
  if (n <= 256) { cen = vec; own.forEach((_, i) => { own[i] = i; }); }
  else {
    const near = new Float64Array(n).fill(Infinity); let next = cnt.indexOf(Math.max(...cnt)); cen = [];
    while (cen.length < 256) { cen.push(vec[next].slice()); let b = -1; for (let i = 0; i < n; i++) { near[i] = Math.min(near[i], dist(vec[i], cen[cen.length - 1])); const w = near[i] * Math.sqrt(cnt[i]); if (w > b) { b = w; next = i; } } }
    for (let it = 0; it < 14; it++) {
      const sum = cen.map(() => new Float64Array(D + 1));
      for (let i = 0; i < n; i++) { let b = Infinity, o = 0; for (let c = 0; c < cen.length; c++) { const d = dist(vec[i], cen[c]); if (d < b) { b = d; o = c; } } own[i] = o; for (let k = 0; k < D; k++) sum[o][k] += vec[i][k] * cnt[i]; sum[o][D] += cnt[i]; }
      if (it < 13) cen = cen.map((c, j) => sum[j][D] ? Array.from(sum[j].slice(0, D), x => x / sum[j][D]) : c);
    }
  }
  const c565 = v => Math.round(v[0] * 31 / 255) << 11 | Math.round(v[1] * 63 / 255) << 5 | Math.round(v[2] * 31 / 255), all = cnt.reduce((a, b) => a + b, 0);
  const err = list.map((_, q) => { let e = 0; for (let i = 0; i < n; i++) for (let k = 3 * q; k < 3 * q + 3; k++) e += Math.abs(vec[i][k] - cen[own[i]][k]) * cnt[i] / 3; return e / all; });
  return { cells: J.map(c => Uint8Array.from(c, x => own[x])), palettes: list.map((_, q) => cen.map(c => c565(c.slice(3 * q, 3 * q + 3)))), err, colours: n };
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
/** Pictures of one place as one drawing (see joint): the file of the drawing, with the palettes of all of them behind it. */
function oneDrawing(list, name) {
  const hash = require('crypto').createHash('sha1'), H = C.spriteHeader(list[0]), hp = H.pixOffset, n = H.numSprites; list.forEach(e => hash.update(e));
  const cache = path.join(__dirname, 'out', 'cache', 'g' + hash.digest('hex')); if (fs.existsSync(cache)) return new Uint8Array(fs.readFileSync(cache));
  const j = joint(list), fake = new Uint8Array(hp + 8 * n + n * 4096); fake.set(list[0].slice(0, hp)); j.cells.forEach((c, k) => { w32(fake, hp + 8 * k, (8 * n + 4096 * k | 0x80000000) >>> 0); w32(fake, hp + 8 * k + 4, 4096); fake.set(c, hp + 8 * n + 4096 * k); }); fake[4] = 3 | 0x20;
  const f = toLz4(fake), full = new Uint8Array(f.length + 512 * list.length); full.set(f); j.palettes.forEach((p, q) => p.forEach((v, k) => w16(full, f.length + 512 * q + 2 * k, v))); fs.mkdirSync(path.dirname(cache), { recursive: true }); fs.writeFileSync(cache, full);
  console.log(name, ':', f.length >> 10, 'KB,', j.colours, 'colour sets, mean error', j.err.map(x => x.toFixed(1)).join(' '), 'of 255'); return full;
}
module.exports = { ofCharacter, oneDrawing, LISTS, whole, picture, movieOf, steps, joint, lzBest, repack, samePicture, C, u16, u32, w16, w32, fl, xip, load, words, bytes, split, join, comp, cells, toLz4, setAddr };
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
    /** seven pictures of one field: 0 morning, 1 morning rain, 2 day, 3 day rain, 4 sunset, 5 night, 6 night rain. Those of a group become one drawing. */
    const scenery = (first, groups) => {
      for (const g of groups) {
        const list = g.map(k => R.entries[first + k]), H = C.spriteHeader(list[0]), hp = H.pixOffset, n = H.numSprites, full = oneDrawing(list, name + ' pictures ' + g.map(k => first + k).join('+'));
        // the last one keeps the drawing, the others point to it
        const end = full.length - 512 * g.length, made = g.map((k, q) => { const e = full.slice(0, q === g.length - 1 ? end : hp + 8 * n); e.set(full.slice(end + 512 * q, end + 512 * q + 512), 24); w32(e, 0, e.length); sizes[name] += e.length; const at = entries.push(e) - 1; pics.set(first + k, at); return at; });
        made.slice(0, -1).forEach(b => links.push([b, made[made.length - 1]]));
      }
    };
    return { sprite, group, scenery };
  };
  // ---- lists: the three planets, then six more rows (first a copy of New Tama's row)
  const list = {}; for (const [n, [a, c]] of Object.entries(LISTS)) { const g = r => Array.from({ length: c }, (_, i) => u16(N.rom, fl(a) + 2 * (r * c + i))); list[n] = [g(0), g(1), g(2), ...[3, 4, 5, 6, 7, 8].map(() => g(1))]; }
  // ---- Land, Water, Sky scenery and the spots where the characters walk
  const want = (process.env.FIELDS || '0,1,2,3,4,5').split(',').map(Number), FIELDS = want.filter(x => x < 3), FIELDS2 = want.filter(x => x > 2), iw = importer(W, wt, 'water rom');
  for (const fi of FIELDS) {
    const r = k => u16(W.rom, fl(0x1007BAA8) + 2 * (10 * fi + k)), first = comp(wi, wc, r(0) - 1)[3] - 2; iw.scenery(first, [[0, 2], [1, 3], [5, 6]]); const h = [iw.group(r(0) - 1)];
    for (let s = 0; s < 5; s++) { const c = iw.group(r(2 * s)), x = iw.group(r(2 * s + 1)); h.push(c, x, x); }
    list.bg[3 + fi] = [...h, ...h];
    const a = Array.from({ length: 24 }, (_, i) => { const v = u16(W.rom, fl(0x1007ACD0) + 2 * (24 * fi + i)); return v >= 600 ? iw.group(v) : v; }); list.walk[3 + fi] = [...a, ...a.slice(6)];
  }
  // ---- Jade Forest, Tropical, Glacier (rows 2, 0, 1 of the Glacier edition)
  const G = C.openRom(load('glacier')), gt = split(G.files[0]), ig = importer(G, gt, 'glacier rom');
  const ROWS = { 3: 2, 4: 0, 5: 1 };
  for (const fi of FIELDS2) {
    const row = ROWS[fi], gi = words(gt[4]), gc = words(gt[5]), g = i => u16(G.rom, fl(0x10092E06) + 2 * (32 * row + i)), first = comp(gi, gc, g(1))[3], second = comp(gi, gc, g(17))[3];
    ig.scenery(first, [[0, 2], [1, 3], [5, 6]]); ig.scenery(second, fi === 3 ? [[0, 2], [1, 3], [4, 5]] : [[0, 2, 4, 5], [1, 3, 6]]);   // the second area, which the Lab shop sells
    list.bg[3 + fi] = Array.from({ length: 32 }, (_, i) => ig.group(g(i)));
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
  for (const fi of want) { const old = fi < 3, R = old ? W : G, a = old ? 0x100830DE + 24 * fi : 0x1009BA92 + 48 * ROWS[fi], all = Array.from({ length: old ? 12 : 24 }, (_, i) => { const v = u16(R.rom, fl(a) + 2 * i); return i & 1 ? v : (old ? iw : ig).group(v); }); spots[3 + fi] = old ? [...all, ...all] : all; }
  // ---- the picker for the fields of New Tama: a photo for the card, and the name that the game itself has for the field
  const cards = require('./src/cards.cjs'), photo = e => { const d = C.spriteDecode(e), h = C.spriteHeader(e); return { w: h.iw * h.sw, h: h.ih * h.sh, get: (x, y) => { const v = d.palettes[0][d.cells[(y >> 6) * h.iw + (x >> 6)][(y & 63) * 64 + (x & 63)]]; return [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31]; } }; };
  const addPic = e => { sizes.picker = (sizes.picker || 0) + e.length; return entries.push(e) - 1; };
  // ---- the cards of the Lab shop's EXPANSION: the game's three and those of the Glacier edition, one picture with six frames
  { const F = 128 * 80, frames = [[N, 202, 0], [N, 202, 1], [N, 202, 2], [G, 195, 2], [G, 195, 0], [G, 195, 1]].map(([R, i, f]) => { const e = R.entries[i], h = C.spriteHeader(e), p = cells(e), out = []; if (h.numSprites !== 60 || h.sw !== 64 || h.sh !== 8 || h.iw !== 2 || h.transp) throw new Error('shop cards');
      for (let y = 0; y < 80; y++) for (let x = 0; x < 128; x++) { const v = p.out[20 * f + (y >> 3) * 2 + (x >> 6)][(y & 7) * 64 + (x & 63)]; out.push(v ? u16(e, h.palOffset + 2 * v) : -1); } return out; });
    const rgb = v => [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31], px = frames.flat(), q = C.quantize(px.filter(v => v >= 0).map(rgb), 255).map(c => Math.round(c[0] * 31 / 255) << 11 | Math.round(c[1] * 63 / 255) << 5 | Math.round(c[2] * 31 / 255)), pal = q.map(rgb), memo = new Map(); let err = 0;
    const near = v => { if (!memo.has(v)) { const c = rgb(v); let b = 1e9, o = 0; pal.forEach((w, i) => { const d = (c[0] - w[0]) ** 2 + (c[1] - w[1]) ** 2 + (c[2] - w[2]) ** 2; if (d < b) { b = d; o = i; } }); memo.set(v, [o + 1, Math.sqrt(b / 3)]); } err += memo.get(v)[1] / px.length; return memo.get(v)[0]; };
    const old = entries[202], hp = C.spriteHeader(old).pixOffset, n = 120, e = new Uint8Array(hp + 8 * n + 6 * F); e.set(old.slice(0, hp)); w16(e, 6, n); e[4] = old[4] & 7 | 0x20; q.forEach((v, i) => w16(e, 24 + 2 * (i + 1), v));
    for (let t = 0; t < n; t++) { const o = 8 * n + 512 * t; w32(e, hp + 8 * t, (o | 0x80000000) >>> 0); w32(e, hp + 8 * t + 4, 512); for (let i = 0; i < 512; i++) { const v = px[(t / 20 | 0) * F + ((t % 20 >> 1) * 8 + (i >> 6)) * 128 + (t & 1) * 64 + (i & 63)]; e[hp + o + i] = v < 0 ? 0 : near(v); } }
    w32(e, 0, e.length); entries[202] = toLz4(e); sizes.shop = entries[202].length - old.length; console.log('shop cards:', entries[202].length, 'bytes, mean colour error', err.toFixed(1)); }
  // text number in Neon, or 0x7F00/0x7F01 for FOREST and TROPICAL, which only the Jade Forest ROM has
  const G0 = C.openRom(load('glacier')), shots = [[N, 1333, 0x17, [.4, .4]], [W, 685, 0x3F, [.3, .42]], [W, 692, 0x40, [.5, .5]], [W, 699, 0x41, [.75, .35]], [G0, 1120, 0x7F00, [.45, .4]], [G0, 1134, 0x7F01, [.55, .25]], [G0, 1148, 0x4A, [.62, .4]]];
  const drawn = shots.map(([R, i, , focus]) => cards.card(photo(R.entries[i]), focus)), cardIds = drawn.map(p => addPic(picture(p, 128, 96, 32)));
  // the Tama File: small planet and background of each field, from the Glacier edition
  // ---- six more cups for the missions of the fields, 23-28: the game's cup 20 with other digits and the colours of others (its picture 0xA5 is cup 1)
  const cups = Array.from({ length: 6 }, (_, k) => {
    const cup = n => C.spriteDecode(N.entries[0xA4 + n]).cells[0], out = cup(20).slice(), pix = [], one = cup(k + 3), two = cup(22), F = 15;
    for (let y = 15; y < 21; y++) for (let x = 11; x < 20; x++) out[32 * y + x] = F;
    for (let y = 15; y < 21; y++) for (let x = 0; x < 4; x++) { if (two[32 * y + 11 + x] === 1) out[32 * y + 11 + x] = 1; if (one[32 * y + 14 + x] === 1) out[32 * y + 16 + x] = 1; }
    for (let i = 0; i < 1024; i += 2) pix.push(out[i] | out[i + 1] << 4);
    const from = N.entries[0xA4 + 20], h = C.spriteHeader(from); if (h.numSprites !== 1 || h.sw !== 32 || h.sh !== 32 || h.bpp !== 2 || h.pixOffset !== 88 || pix.length !== 512) throw new Error('cup');
    const cell = lzBest(Uint8Array.from(pix)).map(v => v ^ 0x53), e = new Uint8Array((96 + cell.length + 3) & ~3); e.set(from.slice(0, 96)); e.set(N.entries[0xA4 + [3, 20, 19, 5, 21, 18][k]].slice(24, 88), 24); e.set(cell, 96); w32(e, 0, e.length); w32(e, 88, 8); w32(e, 92, cell.length);
    const back = C.spriteDecode(e).cells[0]; if (back.some((v, i) => v !== out[i])) throw new Error('cup drawing'); return addPic(e);
  });
  const filePics = [[0x90, 0xB7], [0x91, 0xB8], [0x92, 0xB9], [0x93, 0xBA], [0xC4, 0xC6], [0xC5, 0xC7]].map(r => r.map((i, k) => { const h = C.spriteHeader(G0.entries[i]); if (h.iw * h.sw !== [32, 128][k] || h.numSprites !== [1, 4][k]) throw new Error('Tama File picture'); return addPic(G0.entries[i]); }));
  const pinId = ix.length; ix.push(cd.length); cd.push(0x1007, 28, 22, addPic(picture(cards.pin(), 32, 32, 32)));
  if (process.env.CARDS) fs.writeFileSync(process.env.CARDS, Buffer.concat([Buffer.from(`P6 128 ${96 * drawn.length} 255\n`), Buffer.from(drawn.flat().flatMap(p => p || [255, 255, 255]))]));
  // ---- the kids and teens of the six fields: Neon has their names and numbers, but one stand-in picture for all; the Glacier edition has their pictures
  const U16Row = (t, id) => { for (let o = 0; o < t.length; o += 30) if (u16(t, o) === id) return o; throw new Error('no character ' + id); };
  const N_FIGURES = nt[18].length / 216, YOUNG = [2002, 2003, 2004, 2069, 2091, 2113, ...[3005, 3070, 3092, 3114].flatMap((a, i) => Array.from({ length: i ? 4 : 12 }, (_, k) => a + k))];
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
  // ParaLab counts the figures from 27 on without a gap, but 195-253 are the game's shopkeepers and so on. The file gets 195-224 for the
  // new ones; the game itself reads these records from a copy with the real numbers (own_figure in entry.S)
  const figures = new Uint8Array(30 * YOUNG.length); YOUNG.forEach((id, i) => { for (let o = 0; o < nt[11].length; o += 30) if (u16(nt[11], o) === id) {
    if (u16(nt[11], o + 2) !== N_FIGURES + i) throw new Error('figure'); figures.set(nt[11].slice(o, o + 30), 30 * i); w16(nt[11], o + 2, 195 + i); } });
  // ---- 36 more residents (src/homes.c): characters 60400-60435 with the figures 348-383, drawn like every resident: from the record in their home
  { const F = 216, o = U16Row(nt[11], 60100), own = nt[11].slice(o, o + 30), more = [nt[11]], rows = [nt[18]], from = nt[18].slice(222 * F, 223 * F), have = nt[18].length / F;
    if (u16(own, 2) !== 222 || own.some((v, i) => i > 3 && v) || have > 348) throw new Error('residents');
    for (let k = 0; k < 36; k++) { const r = own.slice(); w16(r, 0, 60400 + k); w16(r, 2, 348 + k); more.push(r); }
    for (let f = have; f < 384; f++) rows.push(from); const join1 = l => new Uint8Array(Buffer.concat(l)); nt[11] = join1(more); nt[18] = join1(rows); }
  if (cd.length > 65535) throw new Error('picture list full');
  nt[4] = bytes(ix); nt[5] = bytes(cd);
  if (process.env.REPACK !== '0') { const n = N.entries.length; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += entries[i].length; entries[i] = repack(entries[i]); b += entries[i].length; } console.log('Neon pictures repacked', a >> 10, '->', b >> 10, 'KB'); }
  // ---- the same picture twice: the earlier one keeps its header and points to the drawing of the last one
  // (never a character's picture: the game copies whole faces into the save, by the length in the header)
  // (and never an item's: ParaLab's menu copies one picture from the ROM and cannot follow)
  { const items = new Set(); if (nt[10].length % 46) throw new Error('item table'); for (let o = 0; o < nt[10].length; o += 46) { items.add(u16(nt[10], o + 4)); }
    const last = new Map(), id = e => crypto.createHash('sha1').update(e).digest('hex'); let n = 0, saved = 0; entries.forEach((e, i) => last.set(id(e), i));
    entries.forEach((e, i) => { const a = last.get(id(e)), h = C.spriteHeader(e); if (a === i || !(h.flags & 8) || ofCharacter(entries, i) || items.has(i) || links.some(l => l.includes(i) || l.includes(a) && l[1] !== a)) return;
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
  // hunting: rows of eight (food, its place in the list of 18 finds); the Water and Glacier editions also store the picture. The finds count as New Tama's.
  for (let f = 0; f < 6; f++) { const old = f < 3, R = old ? load('water') : load('glacier'), a = fl(old ? 0x10086DEC : 0x100A0600) + 48 * (old ? f : [2, 0, 1][f - 3]);
    list.l5[3 + f] = list.l5[1].map((v, i) => i & 1 ? v : u16(R, a + 6 * (i >> 1) + 2)); }
  let bgList, at = 0xB8000; const put = t => { const a = at; if (a + t.length > 0xBFFF0 || rom.slice(a, a + t.length).some(x => x !== 0xFF)) throw new Error("the space for added data is full"); rom.set(t, a); at = (a + t.length + 3) & ~3; return xip(a); };
  for (const [n, [a, , refs]] of Object.entries(LISTS)) { const to = put(bytes(list[n].flat())); if (n === 'bg') bgList = to; for (const r of refs) setAddr(rom, r, a, to); }
  for (const a of PLACE_READS) { const o = fl(a) + 2; if ((u16(rom, o) & 0xFFF) !== RAM) throw new Error('unexpected planet read'); w16(rom, o, u16(rom, o) & 0xF000 | PLACE); }
  at = (at + 15) & ~15; require('child_process').execFileSync('sh', [path.join(__dirname, 'build.sh'), '0x' + xip(at).toString(16)]);
  const prog = new Uint8Array(fs.readFileSync(path.join(__dirname, 'out/helper.bin'))), sym = Object.fromEntries(fs.readFileSync(path.join(__dirname, 'out/helper.sym'), 'utf8').trim().split('\n').map(l => l.split(' ')).map(([a, n]) => [n, parseInt(a, 16)])), slots = sym.data - xip(at);
  const help = xip(at), progAt = at; put(prog);
  const items = put(bytes(cardIds.flatMap((_, i) => [0x7F00 + i, 0, 0, 0]))), records = put(bytes(cardIds.flatMap((e, i) => { const r = Array(23).fill(0); r[0] = 0x7F00 + i; r[1] = shots[i][2]; r[3] = e; r[11] = 8; return r; })));
  const text = (t, i) => { const o = 2 * (u16(t.b, 0) + 2), p = 2 * u16(t.b, 2 * i); if (p < o) throw new Error('text'); let q = p; while (u16(t.b, q)) q += 2; return t.b.slice(p, q + 2); };
  const jade = C.textTablesOf(load('glacier')).tabs; if (C.textGet(load('glacier'), 0x10) !== 'FOREST' || C.textGet(load('glacier'), 0x0E) !== 'TROPICAL' || C.textGet(load('neon'), 0x4B) !== 'ICE' || C.textGet(load('neon'), 0x40) !== 'LAND') throw new Error('unexpected texts');
  const nameList = new Uint8Array(4 * 8 * jade.length), old = C.textTablesOf(load('water')).tabs;
  if (old.length !== jade.length || [[old, 183, 'LAND'], [old, 184, 'WATER'], [old, 185, 'SKY'], [jade, 190, 'FOREST'], [jade, 188, 'TROPICAL'], [jade, 189, 'ICE']].some(([t, i, w]) => !C.textGet(load(t === old ? 'water' : 'glacier'), i).endsWith(w))) throw new Error('mission texts');
  // their strings go where the missions' program of the game is not used any more (see the 28 missions below)
  const spare = [[0x10026020 + fs.statSync(path.join(__dirname, 'out/at.mission_check.bin')).size, 0x100263FE], [0x10049A9E, 0x10049EE8], [0x1004A334, 0x1004A77C], [0x100496C6, 0x1004976E], [0x1001FA04, 0x1001FA7C], [0x1005C2B6, 0x1005C33C], [0x1005B610, 0x1005B690]].map(([a, b]) => [(a + 3) & ~3, b]), strings = [];
  const tuck = t => { const same = strings.find(s => Buffer.compare(s[1], t) === 0); if (same) return same[0]; const z = spare.find(z => z[1] - z[0] >= t.length); if (!z) return put(t); const a = z[0]; strings.push([a, t]); z[0] = (a + t.length + 3) & ~3; return a; };
  const mission = new Uint8Array(28 * 10), nameAt = tuck(nameList), missionAt = tuck(mission);   // filled in below, written at the end
  jade.forEach((t, l) => [[t, 0x10], [t, 0x0E], [old[l], 183], [old[l], 184], [old[l], 185], [t, 190], [t, 188], [t, 189]].forEach(([from, i], k) => w32(nameList, 4 * (8 * l + k), (k < 2 ? put : tuck)(text(from, i)))));
  // the missions: goal, text, points, cup (src/missions.c)
  const M = k => fl([0x10095D24, 0x100A6C78, 0x10095D7C][k]); if (u32(rom, M(0)) !== 500 || u32(rom, M(0) + 84) !== 16 || u16(rom, M(1) + 42) !== 0xC5 || u16(rom, M(2) + 42) !== 1000) throw new Error('missions');
  for (let i = 0; i < 28; i++) { const o = i < 22; w32(mission, 4 * i, o ? u32(rom, M(0) + 4 * i) : 16); w16(mission, 112 + 2 * i, o ? u16(rom, M(1) + 2 * i) : 0x7F02 + i - 22); w16(mission, 168 + 2 * i, o ? u16(rom, M(2) + 2 * i) : 1000); w16(mission, 224 + 2 * i, o ? 0xA5 + i : cups[i - 22]); }
  if (store.first !== 3240) throw new Error('number of movies');   // also in entry.S
  let m0 = at; const starts = new Uint8Array(4 * store.made.length + 4); store.made.forEach((w, i) => { w32(starts, 4 * i, put(bytes(w))); }); w32(starts, 4 * store.made.length, xip(at)); console.log('movies', at - m0, 'bytes');
  [bgList, items, pinId, records, nameAt, put(starts), store.made.length, put(bytes(spots.flat())), put(figures), missionAt].forEach((v, i) => w32(rom, progAt + slots + 4 * i, v));
  setAddr(rom, 0x1006E680, 0x1000AB39, help + 36 + 1); // galaxy map: the cursor's own routine
  const skip = (a, to) => { bl(rom, a, to); w16(rom, fl(a) + 2, u16(rom, fl(a) + 2) & ~0x4000); };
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
  swap(0x10024B0C, '02980590', '00bf00bf'); bl(rom, 0x10024B0C, sym.own_figure);   // the search for a character: see figures below
  jumpTo(0x10023A04, '80b584b0', 'find_movie'); jumpTo(0x10023A44, '80b582b0', 'movie_length');
  swap(0x10010756, '0328', '0928'); swap(0x10014C4C, '0328', '0928'); swap(0x1003CEBA, '0328', '0928'); // "no winner" is 9 now
  swap(0x100107C4, '3d993ba830f81100', '3d9900bf00bf00bf'); bl(rom, 0x100107C8, sym.kid_line);   // baby -> kid
  swap(0x10067A9A, '0ca830f81100', '00bf00bf00bf'); bl(rom, 0x10067A9C, sym.kid_line);           // kid -> another place's kid
  swap(0x1004EB14, '51a830f81100', '00bf00bf00bf'); bl(rom, 0x1004EB16, sym.partner_line);
  calls('teen_table', 0x10093612, 0x10010934); calls('adult_table', 0x10093612, 0x10010B04); calls('friend_planet', 0x10003CA0, 0x1001099C, 0x10010B46, 0x10010C02, 0x1003D66A);
  calls('shell_planet', 0x1002B69C, 0x10010C30); calls('secret_teen', 0x1000B5D8, 0x10010C5E); expect(rom, 0x10010C72, '41f23c00'); bl(rom, 0x10010C72, sym.secret_adult); calls('mark_adult', 0x10068414, 0x10010CD6);
  calls('food_check', 0x1001EE20, 0x10010EDA); calls('home_planet', 0x10003CA0, 0x100101AE); calls('own_place', 0x10003CA0, 0x1004E7D2, 0x1004F77A, 0x1008B9D4, 0x1008E8B6); calls('own_group', 0x10003C28, 0x1004E7E8, 0x1004F790, 0x1008B85E, 0x1008B9EC);
  // ---- the foods of every field (src/foods.c)
  calls('on_shelf', 0x1007D268, 0x1001FAE8);
  for (const a of [0x1003136A, 0x1004C008, 0x1004C078, 0x1004C18C, 0x1004C252, 0x1006E76A]) { swap(a, '44f21460c1f20900', '00bf00bf00bf00bf'); bl(rom, a, sym.recipes_at); }
  // ---- the field screens keep the planet (its friends live there); only the walking table needs the place
  for (const [a, hex, n] of [[0x1001B5BC, '91f97801', 'row_home'], [0x1001AF76, '91f97c01', 'row_second'], [0x10018A66, '91f97401', 'row_visit'], [0x10018D0C, '91f95000', 'row_map'], [0x10017790, '9df93f00', 'row_step']]) { expect(rom, a, hex); bl(rom, a, sym[n]); }
  // ---- the Lab shop's EXPANSION with six cards, and every place with its own second area (src/expand.c)
  calls('expanded', 0x10019480, 0x10019B98, 0x1003AB1E, 0x1003AB5C, 0x100447EC, 0x10044974, 0x1004499C, 0x10044FEE, 0x10045094, 0x100450E2, 0x1005ADF6, 0x1005AE54);
  calls('card_owned', 0x10019480, 0x10031D18, 0x100474BC, 0x1004CD84, 0x1004CEFC, 0x1004CFBA, 0x1004D85A); calls('card_buy', 0x10017114, 0x1004D7AE, 0x1004D7EA); calls('card_name', 0x1000B6E4, 0x1004CE46, 0x1004D144, 0x1004D344, 0x1004D3DC, 0x1004D5DA);
  for (const [a, was, now] of [[0x10031D0E, '0228', '0528'], [0x100474B2, '0228', '0528'], [0x100474D8, '0328', '0628'], [0x1004CC2C, '0128', '0428'], [0x1004CD7A, '0228', '0528'], [0x1004CDA0, '0328', '0628'], [0x1004CE8C, '0228', '0528'], [0x1004CEAC, '0128', '0428'],
    [0x1004CED4, '0328', '0628'], [0x1004CF20, '0328', '0628'], [0x1004CF68, '0128', '0428'], [0x1004CFA2, '0220', '0520'], [0x1004CFF0, '0220', '0520'], [0x1004D850, '0228', '0528'], [0x1004D88E, '0328', '0628']]) swap(a, was, now);
  { const p = fl(0x10095720); if ([0, 4, 8].some(o => u32(rom, p + o) !== 10000)) throw new Error('prices'); const prices = new Uint8Array(24); for (let i = 0; i < 6; i++) w32(prices, 4 * i, 10000); const to = put(prices); for (const a of [0x1004CE26, 0x1004D03C, 0x1004D7BA]) setAddr(rom, a, 0x10095720, to); }   // the same price as in every edition
  const AT_NAME = Object.fromEntries(['latest', 'count', 'id', 'move_in', 'check', 'address', 'size', 'figure'].map(n => [n, 'homes_' + n]));
  // ---- residents of the fields (src/homes.c), the Tama File and the outdoor toys (src/file.c): these functions take the place of the game's own
  for (const l of fs.readFileSync(path.join(__dirname, 'out/at.txt'), 'utf8').trim().split('\n')) { const [n, a, room] = l.split(' '), was = { latest: '80b584b0', count: '85b08df8', id: '82b08df8', move_in: '80b584b0', check: '80b586b0', address: '80b582b0', size: '80b582b0', figure: '82b0adf8',
      file_new: '80b586b0', file_known: '80b586b0', file_seen: '80b586b0', file_add: '80b586b0', file_fill: '83b08df8', file_count: '81b08df8', file_id: '81b08df8', toy_count: '83b08df8', toy_get: '83b08df8', toy_set: '83b08df8', toy_clear: '83b08df8', toys_home: '80b586b0', mission_check: '80b59ab0', send_unpack: '80b586b0', send_out: '80b50220', send_pack: '08443c90', swap_step: '80b588b0' }[n], b = new Uint8Array(fs.readFileSync(path.join(__dirname, 'out/at.' + n + '.bin')));
    expect(rom, +a, was); if (!b.length || b.length > +room) throw new Error('length of ' + n); if ((sym[AT_NAME[n] || n] & ~1) !== +a) throw new Error(n + ' does not begin at its address'); rom.set(b, fl(+a)); }
  calls('homes_all', 0x10019A7C, 0x10011876);
  swap(0x10019B5E, '9df94f1040f29420c1f6000000eb810000f50270', '9df94f0000bf00bf00bf00bf00bf00bf00bf00bf'); bl(rom, 0x10019B62, sym.list_shown); swap(0x10042BE6, '01f50271', '00bf00bf'); bl(rom, 0x10042BE6, sym.list_here);
  for (const a of [0x1001772E, 0x100179D6, 0x10017AD4]) { swap(a, '00ebc100', '00bf00bf'); bl(rom, a, sym.home_here); }
  // a drawn resident carries the number of its home in six bits, next to a byte with one flag: the seventh bit of our numbers goes behind that flag
  // (ldrb/and #3/strb -> ldrh/bic #0x2fc/strh when it is written, ldrb -> ldrh when it is read; the flag is taken out in 0x100196FC)
  for (const a of [0x100004EE, 0x10008078, 0x1002EBF6, 0x1002EDD0, 0x1002EEE6, 0x1002EFF6, 0x1006A952, 0x1007E75C]) { swap(a, '887d00f0030040ea82008875', 'c88a20f43f7040ea8200c882'); }
  swap(0x100004FE, '807d8108', 'c08a8108'); swap(0x10007AB6, '807d8108', 'c08a8108'); swap(0x10019702, '8df807109df80700', '21f040008df80700');
  swap(0x1001F9FC, '00200590', '00bf00bf'); bl(rom, 0x1001F9FC, sym.toys_check); skip(0x1001FA00, 0x1001FA7C);   // toys that do not exist any more
  // ---- the Tama File with nine places on three pages (src/file.c)
  swap(0x1005C266, 'c96d01f51a71', '00bf00bf00bf'); bl(rom, 0x1005C266, sym.file_cursor); skip(0x1005C2B2, 0x1005C33C); swap(0x1005C39C, '0068806a', '00bf00bf'); bl(rom, 0x1005C39C, sym.file_open); skip(0x1005C3A0, 0x1005C3F6);
  swap(0x1007FA1E, '45f25652c5f25552', '0928a8bf002000bf'); swap(0x1007FA26, '80fb023202ebd27202eb4202801a', '00bf'.repeat(7)); swap(0x1007FAC0, '0220', '0820');
  calls('file_turn', 0x10024BB0, 0x1007FA44, 0x1007FADE); { const to = put(bytes([0, 1, 2, 0, 1, 2, 0, 1, 2].map(r => 0x268 + r))); for (const a of [0x1007FA58, 0x1007FAF2]) setAddr(rom, a, 0x100947E8, to); }
  swap(0x1005B608, '0068c06d', '00bf00bf'); bl(rom, 0x1005B608, sym.file_letter); skip(0x1005B60C, 0x1005B690);
  { const old = Array.from({ length: 6 }, (_, i) => u16(rom, fl(0x10094ED8) + 2 * i)); if (old.join() !== '153,191,154,192,155,193') throw new Error('Tama File pictures'); setAddr(rom, 0x1005B4F2, 0x10094ED8, put(bytes([...old, ...filePics.flat()]))); }
  // ---- 28 missions, the last six are the fields (src/missions.c)
  for (const [a, was, now] of [[0x10049434, '1528', '1b28'], [0x100495A6, '1622', '1c22'], [0x100495DC, '1528', '1b28'], [0x1004960C, '1620', '1c20'], [0x10049FF2, '1628', '1c28'], [0x1004A07A, '1520', '1b20'], [0x1004A16A, '1528', '1b28'], [0x1004A1A2, '1628', '1c28'],
    ...[0x1002640A, 0x1002644A, 0x1002648A, 0x100264CE, 0x1002652E, 0x1002658E].map(a => [a, '1628', '1c28'])]) swap(a, was, now);
  skip(0x100496C2, 0x1004976E); swap(0x1004977C, '6a4637a9516016211160012200231946e4f7d0ff', '00bf'.repeat(10)); bl(rom, 0x1004977C, sym.mission_rows);
  swap(0x10049A52, 'bcf86c10a531', '00bf00bf00bf'); bl(rom, 0x10049A52, sym.cup_shown); expect(rom, 0x1004A308, '3599a531'); bl(rom, 0x1004A308, sym.cup_cleared);
  expect(rom, 0x10049A92, 'b0f96c0001462991'); bl(rom, 0x10049A96, sym.mission_show); skip(0x10049A9A, 0x10049EE8); expect(rom, 0x1004A32A, '35981690152800f2'); bl(rom, 0x1004A32C, sym.mission_show); skip(0x1004A330, 0x1004A77C);
  for (const a of [0x10049EFE, 0x1004A790]) setAddr(rom, a, 0x10095D24, missionAt); for (const a of [0x10049A68, 0x1004A2DE]) setAddr(rom, a, 0x100A6C78, missionAt + 112); setAddr(rom, 0x1004A9B4, 0x10095D7C, missionAt + 168);
  for (const [a, t] of strings) rom.set(t, fl(a)); console.log('mission texts', strings.length, 'strings, room left there:', spare.map(z => z[1] - z[0]).join(' '));
  // ---- downloaded Lab items: 32 instead of 40, all but the first four at the end of the chip
  { const base = '4ef20000c6f2da00'; for (const a of [0x10000C5C, 0x10000D2E, 0x100034CC, 0x1000366C, 0x10071DD8, 0x1008866E]) { swap(a, base + '00eb8130', '00bf00bf00bf00bf00bf00bf'); bl(rom, a, sym.item_at); }
    for (const a of [0x1000341C, 0x10003438]) { swap(a, base + '00eb8132', '00bf00bf024600bf00bf00bf'); bl(rom, a, sym.item_at); }
    swap(0x10003454, base + '019000eb8130', '00bf00bf019000bf00bf00bf00bf'); bl(rom, 0x10003454, sym.item_at); for (const a of [0x10003470, 0x10003482]) swap(a, '00eb8130', '00bf00bf');
    for (const a of [0x10000B46, 0x10000B9C, 0x10000BEE, 0x10000C48, 0x10003404]) swap(a, '2728', '1f28'); swap(0x10003630, '2828', '2028'); swap(0x10000CAA, '2729', '1f29'); if (outParts.length) throw new Error('pictures where the Lab items go'); }
  // ---- the self test (src/tester.c) in place of the developer's screen 21: more memory, its buttons, its drawing, and home instead of the developer's menu
  swap(0x1000F074, '2420', '3820'); calls('test_step', 0x100779E0, 0x100779CC); { const o = fl(0x100967B8); if (u32(rom, o) !== 0x1000EF61) throw new Error('screen 21'); w32(rom, o, sym.test_draw | 1); };
  // ---- SWAP (src/swap.c): a third line below NEW EGG and BREED; its screen is the developer's screen 24, which borrows from BREED (70). 25 and 26 used the same room
  if (Buffer.from(rom.slice(fl(0x10095C64), fl(0x10095C64) + 24)).toString('hex') !== '180000004500000000000000190000004600000000000000') throw new Error('list of NEW TAMA');
  { for (const a of [0x10047038, 0x1004712A]) setAddr(rom, a, 0x10095C64, sym.swap_menu); swap(0x10047042, '0221', '0321');
    for (const [n, start] of [[24, 0x10066A3D], [25, 0x10066D51], [26, 0x10067009]]) { const o = fl(0x100967AC) + 28 * (n - 21); if (u32(rom, o) !== n || u32(rom, o + 4) !== start) throw new Error('screen ' + n);
      [sym.swap_init | 1, sym.swap_step | 1, sym.swap_draw | 1, 0x1001A1E9, 0].forEach((v, i) => w32(rom, o + 4 + 4 * i, v)); } }
  // ---- visits, Lab invitation, homes: a Tama's pictures leave in the packing that every edition reads (src/send.c)
  expect(rom, 0x10092F0E, '4e983d905998'); w16(rom, fl(0x10092F0E), 0x4668); bl(rom, 0x10092F10, sym.send_picture); skip(0x10092F14, 0x10093016);   // mov r0,sp
  // ParaLab's own menu cannot read our packing, yet ParaLab would put it in the place of a menu made by menu.cjs whenever it writes the ROM. It offers its TAMA editor only where a
  // certain routine looks exactly as it knows it. So that routine gets another way to do nothing (nop for a jump to the next line): the editor comes from menu.cjs only.
  swap(0x1003803E, 'ffe7', '00bf');
  rom.fill(0xFF, 0xD86000, 0xF00000);   // no save of the dump's owner: a new install starts with the game's own setup (language, date, birthday). "Keep saves" keeps the device's
  { const [T, S] = [[[0x11000, 0xBFFF0], [0xC0000, 0xD85000]], []]; for (const [a, b] of T) { let h = 0; for (let p = a; p < b; p += 4) h = Math.imul(h ^ u32(rom, p), 0x01000193) >>> 0; S.push(h); } S.forEach((h, i) => w32(rom, 0xBFFF0 + 4 * i, h)); }
  fs.writeFileSync(process.argv[2], rom);
  console.log('new pictures', JSON.stringify(sizes), 'bytes; helper data to', at.toString(16), '; assets end', built.assetEnd.toString(16), 'free after', built.free >> 10, 'KB');
}
