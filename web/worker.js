// ---- what the page asks for: check a file, build the ROM. Runs beside the page, so the page stays alive.
{
for (const n of ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'importScripts', 'BroadcastChannel']) self[n] = undefined;   // the game files stay here: no way to send anything
if (!self.BUNDLING) console.log = () => {};
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
const fail = (code, extra) => { throw Object.assign(new Error(code), { code, extra }); };
const EMB = () => ({ stub: FILES.get('/ParaLab/device/menu/stub_feld_tpl.bin') });
let menu; const tools = () => menu ??= load('/menu.cjs', '/');
const end = b => 0x111010 + u32(b, 0x111008);                              // of the game's pictures and texts
const known = (b, w) => u32(b, 0x111000) === 0x32435241 && end(b) === w.end && sha256(b.subarray(0x11000, w.end)) === w.sha;

/** Which game is this file? Gives the game part only: no save, nothing of the owner. */
function check(b) {
  if (b.length === 0x2000000) fail('mylab');
  if (b.length !== 0x1000000) fail('size', b.length);
  if (u32(b, 0x111000) !== 0x32435241) fail('notgame');
  let which = Object.keys(GAMES).find(k => known(b, GAMES[k])), cleaned = false;
  if (!which) {   // ParaLab's menu may be in it: take it out and look again
    try { tools(); const c = ParaLabFeld.feldStrip(b, EMB(), ParaLabEmu), k = Object.keys(GAMES).find(k => known(c, GAMES[k])); if (k) { which = k; b = c; cleaned = true; } } catch {}
  }
  if (!which) {
    tools(); let ed; try { ed = ParaLabFeld.edition(b); } catch {}
    if (b[0x4903E] === 0x00 && b[0x4903F] === 0xBF && ed?.id === 8 || u32(b, 0xBFFF0) !== 0xFFFFFFFF && ed?.id === 8) fail('already');
    const wanted = { 8: 'neon', 2: 'water', 6: 'glacier', 7: 'glacier' }[ed?.id];
    if (wanted) fail('changed', wanted); fail('other', ed?.id);
  }
  const rom = new Uint8Array(0x1000000).fill(0xFF); rom.set(b.subarray(0, GAMES[which].end));
  if (which === 'neon') rom.set(b.subarray(0xD85000, 0xD86000), 0xD85000);   // the factory's page that says which edition this is
  return { which, cleaned, rom };
}
const have = {};
self.onmessage = async ({ data: { id, cmd, bytes, options } }) => {
  const answer = (m, move) => self.postMessage({ id, ...m }, move || []);
  try {
    if (cmd === 'check') { const r = check(new Uint8Array(bytes)); have[r.which] = r.rom; answer({ ok: { which: r.which, cleaned: r.cleaned, jobs: JOBS[r.which] } }); }
    else if (cmd === 'forget') { delete have[options]; answer({ ok: {} }); }
    else if (cmd === 'pack') {   // a helper: packs some of the pictures ahead (JOBS: game, numbers of the pictures; see web/bundle.cjs)
      const [game, list] = options, B = load('/build.cjs', '/'), pics = list.length ? B.C.packSplit(new Uint8Array(bytes)) : [], done = [];
      for (const job of list) { FILES.clear(); if (Array.isArray(job)) B.oneDrawing(job.map(i => pics[i]), ''); else B.repack(pics[job]); for (const [p, d] of FILES) done.push([p, d]); if (done.length > 7) answer({ packed: done.splice(0) }); }
      answer({ packed: done, ok: {} });
    }
    else if (cmd === 'packed') for (const [p, d] of bytes) FILES.set(p, d);
    else if (cmd === 'pictures') { const b = have[options], at = 0x111000 + u32(b, 0x111000 + 16 + 16 + 4), x = b.slice(at, at + u32(b, 0x111000 + 16 + 16 + 12)); answer({ ok: { bytes: x.buffer } }, [x.buffer]); }
    else if (cmd === 'build') {
      for (const k in GAMES) { if (!have[k]) fail('missing', k); FILES.set('/roms/' + k + '.bin', have[k]); }
      let n = 0, last = 0; onNewPicture = () => { n++; const t = Date.now(); if (t - last > 100) { last = t; answer({ progress: Math.min(0.97, 0.01 + 0.96 * n / PICTURES) }); } };
      answer({ progress: 0.005 });
      if (!FILES.has('/out/rom.bin')) { delete cache['/build.cjs']; asMain = true; try { load('/build.cjs', '/'); } finally { asMain = false; } }
      const plain = FILES.get('/out/rom.bin');
      if (sha256(plain.subarray(0x11000, 0xD85000), plain.subarray(0xD86000)) !== RESULT) { self.BAD = plain; FILES.delete('/out/rom.bin'); fail('result'); }   // must be the tested ROM, bit for bit
      answer({ progress: 0.98 });
      const rom = options ? tools().build(plain, options) : plain.slice();
      answer({ progress: 1, ok: { sha: sha256(rom), rom: rom.buffer } }, [rom.buffer]);
    }
  } catch (e) { answer({ error: { code: e.code || 'crash', extra: e.extra, text: String(e.stack || e) } }); }
};
}
