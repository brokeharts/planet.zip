// menu.cjs ROM.bin OUT.bin : builds ParaLab's menu into a finished planet.zip ROM, with a working TAMA preview.
//
// ParaLab 0.3.37 does the work (PARALAB=/path/to/ParaLab/src/). Its menu shows a Tama by reading the packed picture straight from the
// ROM. It knows the RLE forms and an LZ4 form with a label in front; the pictures of this ROM are in Neon's own LZ4 form, without label.
// Two small changes, made in memory while building, teach it that form:
//  1. the lists of pictures (feld.js, characterPreviewData and picInfo) read the cell table of LZ4 pictures too;
//  2. the menu program (feld.bin) tries a cell without label as LZ4 before it takes it for RLE. An RLE cell never passes: the LZ4
//     reader only accepts data that ends exactly with the last pixel (tests/menu_cells.cjs checks that for every cell in the ROM).
//     The program for item pictures also has to look at the LZ4 mark when it asks "is this picture packed?".
const fs = require('fs'), path = require('path'), Module = require('module');
if (!globalThis.crypto) globalThis.crypto = require('crypto').webcrypto;
const SRC = path.resolve(process.env.PARALAB || '../ParaLab/src'), DEV = path.join(SRC, '..', 'device', 'menu');
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('ParaLab differs from v0.3.37: ' + a); return s.replace(a, b); };
function loadPatched(file, change) { const f = path.join(SRC, file), m = new Module(f, module); m.filename = f; m.paths = Module._nodeModulePaths(SRC); m._compile(change(fs.readFileSync(f, 'utf8')), f); require.cache[f] = m; m.loaded = true; return m.exports; }
const names = { core: 'ParaLabCore', settings: 'ParaLabSettings', saves: 'ParaLabSaves', six: 'ParaLabSix', feld: 'ParaLabFeld', emu: 'ParaLabEmu', home_menu: 'ParaLabHomeMenu',
  special_food: 'ParaLabSpecialFood', paradise_resident_banks: 'ParaLabResidentBanks', paradise_residents: 'ParaLabResidents' };
const pictures = s => {
  const at = s.indexOf('function characterPreviewData'), end = s.indexOf('function charCatalog'); let f = s.slice(at, end);
  f = once(f, 'if (flags & 0x60) {', 'if (flags & 0x68) {');
  f = once(f, 'if (v >>> 31) flags &= ~0x60;', 'if (v >>> 31) flags &= ~0x68; else if (flags & 8) flags |= 0x20;');
  s = s.slice(0, at) + f + s.slice(end);
  return once(s, 'if (flags & 0x60) { const w = u32(d, e + px', 'if (flags & 0x68) { const w = u32(d, e + px');   // picInfo: the pictures of the items
};
for (const m in names) { const e = m === 'feld' ? loadPatched('feld.js', pictures) : require(path.join(SRC, m + '.js')); globalThis[names[m]] ??= e; }
/** The label check of the LZ4 reader (`return -1` when there is none) goes on to the added lines at the end of the program. */
function fixedMenu(bin) {
  const label = 0xAA20, body = 0xAA52, sum = require('crypto').createHash('sha256').update(bin).digest('hex');
  if (sum !== '0e65a5b54db7356ad3d649c4223dabdc45408dbe9f7896f35fd0f93ec101b428') throw new Error('ParaLab\'s menu program is not the one of v0.3.37');
  const old = bin.subarray(0, bin.length - 32), at = old.length, w = [];        // the last 32 bytes are only the version label
  const b = (from, to, link) => { const v = to - from - 4, S = v < 0 ? 1 : 0, j = n => ~((v >> n & 1) ^ S) & 1; return [0xF000 | S << 10 | v >> 12 & 0x3FF, (link ? 0xD000 : 0x9000) | j(23) << 13 | j(22) << 11 | v >> 1 & 0x7FF]; };
  w.push(...b(at, at + 12, true));             //   bl   1f            read it as LZ4 without a label
  w.push(0x0040, 0x3801);                      //   lsls r0,#1; subs r0,#1        1 = good stays 1; 0 = not LZ4 becomes -1, "ordinary RLE"
  w.push(0xE8BD, 0x8FFE);                      //   pop.w {r1-r8,sb,sl,fp,pc}
  w.push(0xE92D, 0x4FFE);                      // 1: push.w {r1-r8,sb,sl,fp,lr}   the frame of the reader
  w.push(0x3E0A, 0x350A);                      //   subs r6,#10; adds r5,#10      it starts after a label of 10 bytes
  w.push(...b(at + 20, body, false));          //   b.w  reader
  const out = new Uint8Array(at + 2 * w.length); out.set(old); w.forEach((v, i) => { out[at + 2 * i] = v & 255; out[at + 2 * i + 1] = v >> 8; });
  b(label, at, false).forEach((v, i) => { out[label + 2 * i] = v & 255; out[label + 2 * i + 1] = v >> 8; });
  for (const at of [0xD11C, 0xD1EE]) { if (out[at + 1] !== 0xF0 || out[at + 2] !== 0x60) throw new Error('unexpected menu program'); out[at + 2] = 0x68; }   // tst flags,#0x60
  if (out.length > 0x10000) throw new Error('menu program too big'); return out;
}
const read = f => new Uint8Array(fs.readFileSync(path.join(DEV, f)));
// All of the menu's options that fit. They are switches in the menu and off until used, but infiniteFuel is always on once it is in.
const OPTIONS = { appsOnly: true, bag: true, neonTama: true, autopilot: true, infiniteFuel: true, keepAwake: true, singleSlotToys: true, eggHunt: true, neonTravel: true, pointsLock: true };
function build(rom, options = OPTIONS) {
  const emb = { feld: fixedMenu(read('feld.bin')), stub: read('stub_feld_tpl.bin'), care: read('paradise-care.bin') };
  const p = 0x4903E, was = (at, a, b) => { if (rom[at] !== a[0] || rom[at + 1] !== a[1]) throw new Error('not a planet.zip ROM'); rom[at] = b[0]; rom[at + 1] = b[1]; };
  rom = rom.slice(); was(p, [0x00, 0xBF], [0xFF, 0xE7]);                 // the mark of build.cjs, see there
  rom = ParaLabFeld.feldApply(rom, options, ParaLabFeld.feldSlots(rom, emb.stub), emb, ParaLabEmu);
  was(0x49060, [0x00, 0xBF], [0xC0, 0x46]);                              // and the same kind of mark in the routine as the menu has changed it: ParaLab leaves this menu alone
  return sealed(rom);
}
/** New sums for the self test (src/tester.c, build.cjs), so that it says ALL OK with this menu in, and still finds damage. Other ROMs stay as they are. */
function sealed(rom) {
  const w = o => (rom[o] | rom[o + 1] << 8 | rom[o + 2] << 16 | rom[o + 3] << 24) >>> 0; if (w(0xBFFF0) === 0xFFFFFFFF) return rom;
  [[0x11000, 0xBFFF0], [0xC0000, 0xD85000]].forEach(([a, b], i) => { let h = 0; for (let p = a; p < b; p += 4) h = Math.imul(h ^ w(p), 0x01000193) >>> 0; for (let k = 0; k < 4; k++) rom[0xBFFF0 + 4 * i + k] = h >>> 8 * k; });
  return rom;
}
module.exports = { build, fixedMenu, OPTIONS };
if (require.main === module) {
  const [, , from, to] = process.argv; if (!to) { console.log('node menu.cjs ROM.bin OUT.bin'); process.exit(1); }
  const out = build(new Uint8Array(fs.readFileSync(from))); fs.writeFileSync(to, out);
  console.log(to, 'menu built in, sha256', require('crypto').createHash('sha256').update(out).digest('hex'));
}
