// planet.zip, the page. The work itself is done by builder.js in workers; the files never leave the browser. Drawings: art.js
'use strict';
// ---- the three files
const GAMES = { neon: ['Neon Planets', 'neon.bin'], water: ['Water', 'water.bin'], glacier: ['Glacier', 'glacier.bin'] }, slots = {};
$('folders').innerHTML = Object.entries(GAMES).map(([k, [n, f]]) => `<button type="button" class="folder" id="f-${k}"><i>${icon('folder')}</i><b>${n}<span>${f}</span></b><span class="sz">16 MB</span><small>choose file...</small></button>`).join('');
const label = (k, t, ok) => { const f = $('f-' + k); f.classList.toggle('ok', !!ok); f.querySelector('small').textContent = t; };
const say = t => { $('status').textContent = t; };
let busy = false, W, seq = 0; const wait = new Map();
function start() {
  W = new Worker('builder.js'); W.onmessage = ({ data }) => { const w = wait.get(data.id); if (!w) return; if (data.progress !== undefined) w.progress?.(data.progress); if (data.ok) { wait.delete(data.id); w.yes(data.ok); } if (data.error) { wait.delete(data.id); w.no(data.error); } };
  W.onerror = () => { for (const w of wait.values()) w.no({ code: 'crash', text: 'the worker stopped' }); wait.clear(); };
}
const ask = (m, move = [], progress) => new Promise((yes, no) => { const id = ++seq; wait.set(id, { yes, no, progress }); W.postMessage({ id, ...m }, move); });
const EDITION = { 1: 'Land', 3: 'Sky', 4: 'Jade Forest', 5: 'Tropical' };
const why = (e, name) => ({
  mylab: `${name} is from a My Lab. This only works with the regular Tamagotchi Paradise.`,
  size: /\.(zip|7z|rar)$/i.test(name) ? `${name} is packed. Unpack it first and drop the .bin that is inside.` : `${name} is not a full backup. It should be exactly 16 MB (16,777,216 bytes), and this one has ${(e.extra || 0).toLocaleString('en')}.`,
  notgame: `${name} does not look like a Tamagotchi Paradise backup.`,
  already: `${name} looks like a planet.zip ROM already. Drop your original Neon Planets backup instead.`,
  changed: `${name} is ${GAMES[e.extra]?.[0]}, but it has been changed, or it is a version that has not been tested. Try the first backup you made.`,
  other: `${name} is ${EDITION[e.extra] ? 'the ' + EDITION[e.extra] + ' edition' : 'another edition'}. You need Neon Planets, Water and Glacier.`,
}[e.code] || `${name} could not be read (${e.text || e.code}).`);
async function add(files) {
  if (busy) return; const bad = []; busy = true; ready();
  for (const f of files) {
    say('Checking ' + f.name + '…');
    try { if (f.size > 0x2000000 || f.size < 0x1000000) throw { code: 'size', extra: f.size }; const b = await f.arrayBuffer(), r = await ask({ cmd: 'check', bytes: b }, [b]); slots[r.which] = r; label(r.which, r.cleaned ? 'Ready (menu removed)' : 'Ready (^o^)/', true); }
    catch (e) { bad.push(why(e, f.name)); }
  }
  $('fileMsg').hidden = !bad.length; $('fileMsg').textContent = bad.join(' '); busy = false; fresh();
}
$('file').onchange = e => { add([...e.target.files]); e.target.value = ''; };
for (const k in GAMES) $('f-' + k).onclick = () => $('file').click();
let over = 0; const hasFiles = e => [...e.dataTransfer?.types || []].includes('Files');
addEventListener('dragenter', e => { if (hasFiles(e)) { over++; $('drop').hidden = false; } }); addEventListener('dragleave', e => { if (hasFiles(e) && --over <= 0) { over = 0; $('drop').hidden = true; } });
addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); }); addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); over = 0; $('drop').hidden = true; add([...e.dataTransfer.files]); });

// ---- the options of the menu
const OPTIONS = [['autopilot', 'Autopilot', 'Automatic care, off until you turn it on.', 1], ['keepAwake', 'Keep awake', 'A switch that stops sleeping. It affects growth.', 1], ['singleSlotToys', 'One-slot toys', 'A switch for four big outdoor toys instead of two.', 1], ['eggHunt', 'Egg hunt limits', 'Switches for night hunts and more hunts a day.', 1], ['neonTravel', 'Travel for young Tamas', 'A switch that lets them travel before they grow up.', 1], ['pointsLock', 'Points never drop', 'A switch: you still earn, but never lose points.', 1], ['infiniteFuel', 'Always full travel fuel', 'No switch in the game: if you add it, it is always on.', 0]];
$('opts').innerHTML = OPTIONS.map(([k, n, t, on]) => `<label><input type="checkbox" id="o-${k}" ${on ? 'checked' : ''}><i></i><span><b>${n}</b><small>${t}</small></span></label>`).join('');
const options = () => !$('menuOn').checked ? null : Object.fromEntries([['appsOnly', true], ['bag', true], ['neonTama', true], ...OPTIONS.map(([k]) => [k, $('o-' + k).checked])]);
$('menuOn').onchange = () => { $('more').hidden = !$('menuOn').checked; fresh(); }; $('opts').onchange = () => fresh(); $('more').hidden = !$('menuOn').checked;

// ---- build
let link; const missing = () => Object.keys(GAMES).filter(k => !slots[k]);
function ready() { $('go').disabled = busy || missing().length > 0; document.querySelectorAll('#build input').forEach(i => { i.disabled = busy; }); }
function fresh() { if (link) URL.revokeObjectURL(link); link = null; $('save').hidden = true; $('go').hidden = false; dos(-1); const m = missing().map(k => GAMES[k][0]); say(m.length === 3 ? 'Add your three files first.' : m.length ? 'Still missing: ' + m.join(' and ') + '.' : 'All set. This takes about a minute.'); ready(); }
let packed = false;
/** Several helpers pack the pictures side by side; the builder then finds them ready. Whatever a helper cannot do, the builder does itself. */
async function packAhead(progress) {
  const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1, navigator.deviceMemory <= 2 ? 1 : 4)), queue = [], pics = {}; let all = 0, done = 0;
  for (const k in GAMES) {
    pics[k] = (await ask({ cmd: 'pictures', options: k })).bytes; const J = slots[k].jobs, big = J.filter(Array.isArray), rest = J.filter(j => !Array.isArray(j)), parts = Math.ceil(rest.length / 90);
    big.forEach(j => queue.unshift([k, [j], 37])); for (let p = 0; p < parts; p++) { const l = rest.filter((_, i) => i % parts === p); queue.push([k, l, l.length]); }
  }
  queue.forEach(q => { all += q[2]; });
  await Promise.all(Array.from({ length: n }, () => new Promise(end => {
    let h; try { h = new Worker('builder.js'); } catch { return end(); } let job, part = 0; const stop = () => { h.terminate(); end(); };
    const next = () => { job = queue.shift(); part = 0; if (!job) return stop(); h.postMessage({ id: 1, cmd: 'pack', bytes: pics[job[0]], options: [job[0], job[1]] }); };
    h.onerror = stop; h.onmessage = ({ data }) => { if (data.packed) { W.postMessage({ cmd: 'packed', bytes: data.packed }); part = Math.min(job[2], part + data.packed.length); progress((done + part) / all); } if (data.error) return stop(); if (data.ok) { done += job[2]; progress(done / all); next(); } }; next();
  })));
}
$('go').onclick = async () => {
  if (busy || missing().length) return; busy = true; ready(); const opt = options(), show = p => { dos(p); say(`Zipping… ${Math.floor(p * 100)}%`); }; show(0);
  const leave = e => { e.preventDefault(); }; addEventListener('beforeunload', leave);
  try {
    if (!packed) { await packAhead(p => show(p * .93)); packed = true; } show(.94);
    const r = await ask({ cmd: 'build', options: opt }, [], p => show(Math.max(.94, p))); link = URL.createObjectURL(new Blob([r.rom], { type: 'application/octet-stream' }));
    const s = $('save'); s.href = link; s.download = `planet-zip-6.1${opt ? '-with-menu' : ''}.bin`; s.hidden = false; $('go').hidden = true; dos(1); greet('(^o^)/');
    $('status').innerHTML = 'All zipped! The game inside is <b>identical to the tested build</b>. Next: <a href="#install">install.hlp</a>. Please keep the file to yourself.'; s.focus({ preventScroll: true });
  } catch (e) { dos(-1); say(e.code === 'result' ? 'The result is not the tested ROM, so I threw it away. Please reload the page and try again.' : `Something went wrong: ${String(e.text || e.message || e.code || e).split('\n')[0]}. Reload the page and try again.`); }
  removeEventListener('beforeunload', leave); busy = false; ready();
};
try { start(); } catch { say('This page has to be opened from the web, not from a file on your computer.'); }
fresh();
