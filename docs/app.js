// planet.zip, the page. The work itself is done by builder.js in workers; the files never leave the browser.
'use strict';
const $ = id => document.getElementById(id), INK = '#14265c';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- nine little planets, our own drawings. Each fits a circle of radius 50 around 0,0
const ball = (id, base, dark, inside) => `<clipPath id="${id}"><circle r="46"/></clipPath><circle r="46" fill="${base}"/><g clip-path="url(#${id})">${inside}<path d="M-46 0A46 46 0 0 0 46 0A60 52 0 0 1 -46 0" fill="${dark}" opacity=".45"/><ellipse cx="-20" cy="-24" rx="13" ry="7" fill="#fff" opacity=".75" transform="rotate(-38 -20 -24)"/></g><circle r="46" fill="none" stroke="${INK}" stroke-width="5"/>`;
const PLACES = [
  ['Cosmic', i => `<ellipse rx="66" ry="16" fill="none" stroke="${INK}" stroke-width="13" transform="rotate(-16)"/><ellipse rx="66" ry="16" fill="none" stroke="#d6ff3d" stroke-width="6" transform="rotate(-16)"/>` + ball(i, '#5b6cff', '#1c2aa8', '<path d="M-50 8q25-14 50 0t50 0v14q-25 14-50 0t-50 0z" fill="#8f9bff"/><path d="M8-28l4 9 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1z" fill="#d6ff3d"/>') + `<path d="M-63 18A66 16 -16 0 0 63 -18" fill="none" stroke="${INK}" stroke-width="13"/><path d="M-63 18A66 16 -16 0 0 63 -18" fill="none" stroke="#d6ff3d" stroke-width="6"/>`],
  ['New Tama', i => ball(i, '#ff7db8', '#c41f73', '<path d="M-50-8q12-12 25 0t25 0 25 0 25 0v18q-12 12-25 0t-25 0-25 0-25 0z" fill="#ffd3e7"/><circle cx="18" cy="-26" r="8" fill="#fff"/><circle cx="-14" cy="28" r="6" fill="#fff"/>')],
  ['Tama', i => ball(i, '#ffd84a', '#d98a00', '<path d="M-50 2l12-12 12 12 13-12 13 12 13-12 13 12 12-12 12 12v14l-12-12-12 12-13-12-13 12-13-12-13 12-12-12-12 12z" fill="#fff"/>')],
  ['Land', i => ball(i, '#8edb4e', '#2f7d1f', '<path d="M-50 14q30-34 52-6 22-22 50 6v40h-100z" fill="#c98a4b"/><circle cx="-18" cy="-14" r="10" fill="#4fae32"/><circle cx="-6" cy="-18" r="9" fill="#4fae32"/>')],
  ['Water', i => ball(i, '#4ab4ff', '#0b51b5', '<path d="M-50 0q12-12 25 0t25 0 25 0 25 0v50h-100z" fill="#1d7fe6"/><path d="M-50 16q12-10 25 0t25 0 25 0 25 0" fill="none" stroke="#bfe6ff" stroke-width="5"/><path d="M-6-14q12-12 22 0l9-8v16l-9-8q-10 12-22 0z" fill="#ff9d3c"/>')],
  ['Sky', i => ball(i, '#bfeaff', '#5a9fd0', '<g fill="#fff"><circle cx="-18" cy="8" r="13"/><circle cx="0" cy="2" r="17"/><circle cx="18" cy="9" r="12"/><path d="M-28 10h56v11h-56z"/><circle cx="26" cy="-24" r="8"/><circle cx="15" cy="-22" r="7"/></g>')],
  ['Forest', i => ball(i, '#19b58a', '#05604a', '<g stroke="#b9f2a1" stroke-width="7" stroke-linecap="round"><path d="M-20-46v96M2-46v96M24-46v96"/></g><g stroke="#05604a" stroke-width="3"><path d="M-25-12h10M-25 16h10M-3-22h10M-3 8h10M19-6h10M19 22h10"/></g>')],
  ['Tropical', i => ball(i, '#ff9a3d', '#c9480e', '<path d="M-50 18q50-20 100 0v32h-100z" fill="#ffe08a"/><path d="M4 22q-6-20 2-34" stroke="#7a3d12" stroke-width="6" fill="none"/><path d="M6-12q-20-12-28 4 14-4 28-4 14-14 28 0-16-2-28 0-2-16-16-18 6 8 16 18 8-14 18-16-6 10-18 16" fill="#1f9d52"/>')],
  ['Ice', i => ball(i, '#d9f6ff', '#6db7d8', '<path d="M-50 20l18-26 14 18 18-34 20 32 12-14 20 24v34h-102z" fill="#8fd8f5"/><path d="M0-22l-9 17 9-4 10 5z" fill="#fff"/><path d="M-32-6l-7 10 7-2 6 0z" fill="#fff"/>')],
];
let uid = 0; const planet = k => PLACES[k][1]('p' + uid++);

// ---- the zipper: open to the right of the slider, closed to the left
function zipper(svg, small) {
  let at = 0, W = 0; const st = { set(v) { at = v; draw(); } };
  const stars = Array.from({ length: 40 }, (_, i) => [(i * 0.618034) % 1, (i * 0.381966 * 1.7) % 1, i % 3]);
  function base() {
    W = svg.clientWidth || 900; const H = svg.clientHeight || 300, R = Math.min(small ? 32 : 52, W / 15 * (W < 600 ? 1.3 : 1)), zig = Math.min(H * .15, R * .95);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); st.H = H;
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${INK}"/>` + stars.map(([x, y, r]) => `<circle cx="${x * W}" cy="${H * (.18 + .64 * y)}" r="${1 + r * .7}" fill="#fff" opacity=".8"/>`).join('')
      + PLACES.map((_, k) => `<g transform="translate(${W * (small ? .235 : .225) + W * .72 * k / 8} ${H / 2 + (k % 2 ? zig : -zig)}) scale(${R / 60})">${planet(k)}</g>`).join('') + '<g class="z"></g>';
    st.z = svg.querySelector('.z'); draw();
  }
  function draw() {
    if (!st.z) return; const H = st.H, c = H / 2, s = at * W, G = H * .39, D = Math.min(170, W * .28), gap = x => { const t = Math.max(0, Math.min(1, (x - s) / D)); return G * t * t * (3 - 2 * t); };
    let up = '', dn = '', teeth = ''; for (let x = 0; x <= W + 8; x += 8) { const g = gap(x); up += `L${x} ${(c - g).toFixed(1)}`; dn += `L${x} ${(c + g).toFixed(1)}`; }
    const step = small ? 13 : 17, len = small ? 12 : 17;
    for (let x = 4, i = 0; x < W + step; x += step / 2, i++) { const g = gap(x), y = i % 2 ? c + g : c - g, a = Math.atan2(gap(x + 4) - gap(x - 4), 8) * 57.3 * (i % 2 ? 1 : -1); teeth += `<rect x="${-step * .3}" y="${i % 2 ? -len * .55 : -len * .45}" width="${step * .6}" height="${len}" rx="3" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"/>`; }
    const k = small ? .62 : 1;
    st.z.innerHTML = `<path d="M0 -6${up}L${W + 8} -6z" fill="#ff4fa0" stroke="${INK}" stroke-width="3"/><path d="M0 ${H + 6}${dn}L${W + 8} ${H + 6}z" fill="#ff4fa0" stroke="${INK}" stroke-width="3"/>`
      + `<g fill="none" stroke="#ffc4de" stroke-width="3" stroke-dasharray="10 7"><path d="M0 14H${W}"/><path d="M0 ${H - 14}H${W}"/></g><g fill="#eaf1f8" stroke="${INK}" stroke-width="2.5">${teeth}</g>`
      + `<g transform="translate(${s} ${c}) scale(${k})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M-34-22Q-34-30-24-30L26-40Q38-40 38-28V28Q38 40 26 40L-24 30Q-34 30-34 22z" fill="#dfe8f2"/><path d="M-26-16L28-27V-8L-26-2z" fill="#fff" stroke="none"/><path d="M-96-15H-8a15 15 0 0 1 0 30H-96a17 17 0 0 1 0-30z" fill="#d6ff3d"/><circle cx="-90" r="7" fill="${INK}"/><rect x="-14" y="-9" width="26" height="18" rx="9" fill="#b4c4d6"/></g>`;
  }
  new ResizeObserver(() => { if (svg.clientWidth && svg.clientWidth !== W) base(); }).observe(svg); base(); return st;
}
const hero = zipper($('heroZip')), bz = zipper($('buildZip'), true);
if (still) hero.set(.1); else { const t0 = performance.now(), f = t => { const p = Math.min(1, Math.max(0, (t - t0 - 250) / 1500)); hero.set(.98 - .88 * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); }; hero.set(.98); requestAnimationFrame(f); }
bz.set(.09);
$('places').innerHTML = PLACES.map(([n], k) => `<div><svg viewBox="-72 -56 144 112" aria-hidden="true">${planet(k)}</svg>${n}</div>`).join('');

// ---- the three files
const GAMES = { neon: ['Neon Planets', 0, '#5b6cff'], water: ['Water', 4, '#4ab4ff'], glacier: ['Glacier', 8, '#9fdcf5'] }, slots = {};
$('folders').innerHTML = Object.entries(GAMES).map(([k, [n, p, c]]) => `<button type="button" class="folder" id="f-${k}"><svg viewBox="0 0 220 170" aria-hidden="true"><path d="M12 44q0-14 14-14h54l16 18h98q14 0 14 14v84q0 14-14 14H26q-14 0-14-14z" fill="${c}" stroke="${INK}" stroke-width="5"/><g class="pl"><g transform="translate(110 62) scale(.95)">${planet(p)}</g></g><path d="M8 84q0-14 14-14h176q14 0 14 14l-6 62q-1 14-15 14H29q-14 0-15-14z" fill="${c}" stroke="${INK}" stroke-width="5"/><path d="M22 84h176" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/></svg><b>${n}</b><small>Choose file</small></button>`).join('');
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
    try { if (f.size > 0x2000000 || f.size < 0x1000000) throw { code: 'size', extra: f.size }; const b = await f.arrayBuffer(), r = await ask({ cmd: 'check', bytes: b }, [b]); slots[r.which] = r; label(r.which, r.cleaned ? 'Ready (menu removed)' : 'Ready', true); }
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
function fresh() { if (link) URL.revokeObjectURL(link); link = null; $('save').hidden = true; $('go').hidden = false; bz.set(.09); const m = missing().map(k => GAMES[k][0]); say(m.length === 3 ? 'Add your three files first.' : m.length ? 'Still missing: ' + m.join(' and ') + '.' : 'All set. This takes about a minute.'); ready(); }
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
  if (busy || missing().length) return; busy = true; ready(); const opt = options(), show = p => { bz.set(.09 + .87 * p); say(`Zipping… ${Math.floor(p * 100)}%`); }; show(0);
  const leave = e => { e.preventDefault(); }; addEventListener('beforeunload', leave);
  try {
    if (!packed) { await packAhead(p => show(p * .93)); packed = true; } show(.94);
    const r = await ask({ cmd: 'build', options: opt }, [], p => show(Math.max(.94, p))); link = URL.createObjectURL(new Blob([r.rom], { type: 'application/octet-stream' }));
    const s = $('save'); s.href = link; s.download = `planet-zip-6.1${opt ? '-with-menu' : ''}.bin`; s.hidden = false; $('go').hidden = true; bz.set(.96);
    $('status').innerHTML = 'Zipped! The game inside is <b>identical to the tested build</b>. Next: <a href="#install">put it on your tama</a>. Please keep the file to yourself.'; s.focus({ preventScroll: true });
  } catch (e) { bz.set(.09); say(e.code === 'result' ? 'The result is not the tested ROM, so I threw it away. Please reload the page and try again.' : `Something went wrong: ${String(e.text || e.message || e.code || e).split('\n')[0]}. Reload the page and try again.`); }
  removeEventListener('beforeunload', leave); busy = false; ready();
};
try { start(); } catch { say('This page has to be opened from the web, not from a file on your computer.'); }
fresh();
