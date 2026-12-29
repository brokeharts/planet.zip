// planet.zip, the drawings: sky, egg, icons, spinning ascii planets, windows. All our own, drawn by code.
'use strict';
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], wrap = (v, n) => ((v % n) + n) % n;

// ---- pixel icons: 16 x 16, [colour, x, y, w, h]
const K = '#000', Y = '#ffd84a', ICONS = {
  none: [], folder: [[K, 1, 3, 6, 1], [K, 0, 4, 1, 10], [K, 7, 4, 7, 1], [K, 14, 5, 1, 9], [K, 1, 14, 14, 1], [Y, 1, 4, 6, 10], [Y, 7, 5, 7, 9], ['#fff3b0', 1, 6, 13, 1], ['#b98a10', 13, 7, 1, 7], ['#b98a10', 1, 13, 13, 1]],
  zip: [[K, 1, 3, 6, 1], [K, 0, 4, 1, 10], [K, 7, 4, 7, 1], [K, 14, 5, 1, 9], [K, 1, 14, 14, 1], [Y, 1, 4, 6, 10], [Y, 7, 5, 7, 9], ['#fff3b0', 1, 6, 13, 1], ['#666', 6, 5, 3, 9], ['#eee', 6, 5, 1, 1], ['#eee', 8, 6, 1, 1], ['#eee', 6, 7, 1, 1], ['#eee', 8, 8, 1, 1], ['#ff4fa0', 6, 9, 3, 3], [K, 7, 10, 1, 1]],
  note: [[K, 2, 1, 11, 14], ['#fff', 3, 2, 9, 12], ['#5ac8fa', 3, 2, 9, 2], ['#889', 4, 6, 7, 1], ['#889', 4, 8, 6, 1], ['#889', 4, 10, 7, 1], ['#889', 4, 12, 4, 1], [K, 4, 0, 1, 2], [K, 7, 0, 1, 2], [K, 10, 0, 1, 2]],
  disk: [[K, 1, 1, 14, 14], ['#3b4bd8', 2, 2, 12, 12], ['#ddd', 4, 2, 8, 5], [K, 9, 3, 2, 3], ['#fff', 4, 9, 8, 5], ['#ff4fa0', 5, 10, 6, 1], ['#99a', 5, 12, 6, 1]],
  chip: [[K, 3, 1, 10, 14], ['#c9b8ff', 4, 2, 8, 12], [K, 5, 4, 6, 5], ['#b7d8a0', 6, 5, 4, 3], ['#ff4fa0', 5, 11, 1, 1], ['#ff4fa0', 7, 12, 2, 1], ['#ff4fa0', 10, 11, 1, 1], [K, 1, 4, 2, 1], [K, 1, 7, 2, 1], [K, 1, 10, 2, 1], [K, 13, 4, 2, 1], [K, 13, 7, 2, 1], [K, 13, 10, 2, 1]],
  help: [[K, 4, 0, 8, 1], [K, 2, 1, 2, 1], [K, 12, 1, 2, 1], [K, 1, 2, 1, 8], [K, 14, 2, 1, 8], [K, 2, 10, 3, 1], [K, 8, 10, 6, 1], ['#fff', 2, 2, 12, 8], ['#fff', 4, 1, 8, 1], ['#fff', 5, 10, 3, 1], [K, 4, 11, 1, 3], [K, 7, 11, 1, 1], [K, 6, 12, 1, 1], [K, 5, 13, 1, 1], ['#fff', 5, 11, 2, 1], ['#fff', 5, 12, 1, 1], ['#22c', 6, 2, 4, 1], ['#22c', 5, 3, 2, 1], ['#22c', 9, 3, 2, 2], ['#22c', 8, 5, 2, 1], ['#22c', 7, 6, 2, 1], ['#22c', 7, 8, 2, 1]],
  warn: [[K, 7, 0, 2, 1], [K, 6, 1, 4, 2], [K, 5, 3, 6, 2], [K, 4, 5, 8, 2], [K, 3, 7, 10, 2], [K, 2, 9, 12, 2], [K, 1, 11, 14, 2], [K, 0, 13, 16, 2], [Y, 7, 1, 2, 2], [Y, 6, 3, 4, 2], [Y, 5, 5, 6, 2], [Y, 4, 7, 8, 2], [Y, 3, 9, 10, 2], [Y, 2, 11, 12, 2], [Y, 1, 13, 14, 1], [K, 7, 4, 2, 6], [K, 7, 11, 2, 2]],
  net: [[K, 0, 2, 9, 7], ['#ccc', 1, 3, 7, 5], ['#22c', 2, 4, 5, 3], [K, 7, 7, 9, 7], ['#ccc', 8, 8, 7, 5], ['#0aa', 9, 9, 5, 3], [K, 2, 10, 5, 1], [K, 9, 15, 5, 1], [K, 3, 11, 1, 3], [K, 3, 13, 4, 1]],
  planet: [[K, 5, 1, 6, 1], [K, 3, 2, 2, 1], [K, 11, 2, 2, 1], [K, 2, 3, 1, 2], [K, 13, 3, 1, 2], [K, 1, 5, 1, 6], [K, 14, 5, 1, 6], [K, 2, 11, 1, 2], [K, 13, 11, 1, 2], [K, 3, 13, 2, 1], [K, 11, 13, 2, 1], [K, 5, 14, 6, 1], ['#ff7db8', 5, 2, 6, 12], ['#ff7db8', 3, 3, 10, 10], ['#ff7db8', 2, 5, 12, 6], ['#ffd3e7', 2, 7, 12, 2], ['#fff', 5, 3, 3, 1], ['#fff', 4, 4, 2, 1], ['#c41f73', 5, 12, 6, 2]],
  yes: [[K, 1, 1, 14, 14], ['#fff', 2, 2, 12, 12], ['#0a0', 4, 7, 2, 3], ['#0a0', 6, 9, 2, 3], ['#0a0', 8, 7, 2, 3], ['#0a0', 10, 5, 2, 3], ['#0a0', 11, 4, 2, 2]],
  no: [[K, 4, 0, 8, 16], [K, 0, 4, 16, 8], [K, 2, 2, 12, 12], ['#e02020', 4, 1, 8, 14], ['#e02020', 1, 4, 14, 8], ['#e02020', 3, 3, 10, 10], ...[0, 1, 2, 3, 4, 5].flatMap(i => [['#fff', 5 + i, 5 + i, 1, 1], ['#fff', 4 + i, 5 + i, 1, 1], ['#fff', 10 - i, 5 + i, 1, 1], ['#fff', 11 - i, 5 + i, 1, 1]])],
  back: [[K, 1, 1, 14, 14], ['#fff', 2, 2, 12, 12], ['#22c', 3, 7, 9, 2], ['#22c', 5, 5, 2, 6], ['#22c', 7, 4, 1, 8], ['#22c', 4, 6, 1, 4], ['#22c', 11, 7, 2, 5]],
};
const icon = n => `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${ICONS[n].map(([c, x, y, w, h]) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`).join('')}</svg>`;
document.querySelectorAll('[data-i]').forEach(e => { e.innerHTML = icon(e.dataset.i); });

/** Few colours and a dot pattern between them, like an old 256 colour screen. f gives [r, g, b, alpha?] or nothing. */
function dither(ctx, w, h, steps, f) {
  const im = ctx.createImageData(w, h), d = im.data, q = 255 / steps;
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) { const c = f(x, y); if (!c) continue; const t = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16; for (let i = 0; i < 3; i++) d[o + i] = Math.floor(Math.max(0, Math.min(255, c[i])) / q + t) * q; d[o + 3] = 255; }
  ctx.putImageData(im, 0, 0);
}
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const cloud = (x, y) => .5 * noise(x, y) + .27 * noise(2 * x + 7, 2 * y) + .15 * noise(4 * x, 4 * y + 3) + .08 * noise(8 * x, 8 * y);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ---- the sky behind everything
let skyW = 0, skyH = 0;
function sky() {
  const w = Math.ceil(innerWidth / 3), h = Math.ceil(innerHeight / 3); if (w === skyW && Math.abs(h - skyH) < 40) return; skyW = w; skyH = h; const c = $('sky'); c.width = w; c.height = h;
  dither(c.getContext('2d'), w, h, 7, (x, y) => {
    const hill = h * .8 - Math.sin((x / w) * 2.6 + .5) * h * .1 + 3 * noise(x / 30, 1);
    if (y > hill) { const t = Math.min(1, (y - hill) / (h * .25)); return mix([112, 186, 60], [28, 96, 30], t * .8 + .25 * noise(x / 26, y / 7)); }
    const v = y / h, b = mix([22, 84, 214], [138, 194, 252], Math.min(1, v * 1.35)), k = cloud(x / 62 + 2.3, y / 26 + 4) + .06 * Math.sin(x / 40) - (w > 330 ? .3 * Math.max(0, 1 - Math.max(0, y - 40) / 45) * Math.max(0, Math.min(1, (w * .43 - Math.abs(x - w / 2)) / (w * .16))) : 0); return mix(b, [255, 255, 255], Math.max(0, Math.min(1, (k - .5) * 5)));
  });
}
sky(); addEventListener('resize', sky);

// ---- the egg: see-through purple shell, chrome rim, beads and a star
{
  const ctx = $('shell').getContext('2d'), cx = 76, cy = 122, R = 54, ry = y => y < cy ? 65 : 56;
  const beads = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [76 + 58 * Math.sin(t * 2.3), 54 - 50 * t + 46 * t * t * t * 1.1, i % 4 === 2 ? 5 : 3.4, [[245, 245, 255], [190, 160, 255], [255, 120, 185], [150, 215, 255]][i % 4]]; });
  const star = (x, y, sx, sy, r) => { const a = Math.atan2(y - sy, x - sx), d = Math.hypot(x - sx, y - sy); return d < r * (.72 + .28 * Math.cos(5 * (a + Math.PI / 2))); };
  dither(ctx, 150, 190, 6, (x, y) => {
    const bx = Math.abs(x - 76), by = Math.abs(y - 114);
    if (bx < 33 && by < 33) return bx > 30 || by > 30 ? [40, 32, 70] : [196, 212, 168];                                 // the screen
    for (const [k, q] of [[50, 163], [76, 167], [102, 163]]) { const d = Math.hypot(x - k, y - q); if (d < 7.5) return d > 6 ? [60, 30, 90] : mix([255, 225, 240], [255, 79, 160], Math.hypot(x - k + 2, y - q + 2) / 8); }
    if (star(x, y, 131, 72, 15)) return star(x, y, 131, 72, 12) ? mix([255, 255, 255], [170, 175, 200], ((x + y) % 9) / 7) : [70, 70, 100];
    for (const [k, q, r, col] of beads) { const d = Math.hypot(x - k, y - q); if (d < r) return d > r - 1 ? [70, 50, 110] : mix([255, 255, 255], col, Math.hypot(x - k + 1.2, y - q + 1.2) / r); }
    const u = (x - cx) / R, v = (y - cy) / ry(y), r = Math.hypot(u, v); if (r > 1) { const d = Math.hypot(x - 76, y - 54); return d < 6 && d > 3 ? [225, 225, 240] : null; }
    if (r > .975) return [50, 26, 90]; if (r > .9) return mix([250, 250, 255], [120, 120, 150], .5 + .5 * Math.sin(Math.atan2(v, u) * 7));   // chrome
    for (const [sx, sy, sr] of [[34, 92, 8], [119, 142, 8], [42, 146, 5], [112, 88, 5]]) if (star(x, y, sx, sy, sr)) return [255, 255, 255];
    const part = (x * 3 + (y >> 2) * 7) % 23 < 2 || (y % 11 === 0 && noise(x / 9, y) > .55);                               // things inside, seen through the shell
    let c = mix([206, 176, 255], [108, 62, 196], r * .8 + v * .25); if (part) c = mix(c, [235, 225, 255], .45); const g = Math.hypot(u + .42, (v + .58) * 1.5); return g < .3 ? mix([255, 255, 255], c, g / .32) : c;
  });
}

// ---- spinning ascii planets
const N = (a, b) => .5 + .25 * (Math.sin(2 * a + 3 * b + 1) + Math.sin(3 * a - 2 * b + 2.2) * .9 + Math.sin(5 * a + 4 * b) * .5 + Math.cos(a + 5 * b) * .4);
const PLACES = [   // name, colour, light and dark letters of two materials, which material is at longitude a, latitude b
  ['Cosmic', '#a9b4ff', ['.', ':', '+', '%'], ['*', '*', 'o', '#'], (a, b) => Math.sin(b * 6 + Math.sin(a) * .5) > .1],
  ['New Tama', '#ff9cc9', ['.', '~', 's', 'S'], [' ', '.', ':', ';'], (a, b) => Math.sin(b * 5 + Math.sin(a * 3) * .9) > 0],
  ['Tama', '#ffe26a', ['=', '+', 'x', 'X'], [' ', '.', '-', '='], (a, b) => Math.abs(b * 1.6) < .55 + .5 * Math.abs(wrap(a * 1.2732, 2) - 1) - .25],
  ['Land', '#9df06a', ['*', '%', '&', '@'], [' ', '.', ':', '-'], (a, b) => N(a, b) > .5],
  ['Water', '#7cc8ff', ['~', '~', '~', '='], [' ', ' ', '.', '-'], (a, b) => Math.sin(b * 9 + Math.sin(a * 4) * .9) > -.1],
  ['Sky', '#d8f1ff', ['(', 'o', 'O', '8'], [' ', ' ', '.', '`'], (a, b) => N(a * 1, b * 1.4) > .58],
  ['Forest', '#5fe0ac', ['|', '|', 'I', 'H'], [' ', '.', "'", ':'], (a, b) => Math.sin(a * 9) > -.1],
  ['Tropical', '#ffb36a', ['Y', 'Y', 'T', '#'], ['.', '~', '~', '-'], (a, b) => N(a, b * 1.8 + 2) > .62],
  ['Ice', '#c9f7ff', ['^', '^', 'A', 'M'], [' ', '.', ',', ':'], (a, b) => Math.abs(b) > .75 || N(a + 1, b) > .52],
];
function globe(k, spin, w, h) {
  const [, , A, B, f] = PLACES[k]; let s = '';
  for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) {
    let x = (2 * i + 1) / w - 1, y = (2 * j + 1) / h - 1; const ring = !k; if (ring) { x *= 1.5; y *= 1.2; const e = (x + y * -.2) / 1.45, g = (x * .2 + y) / .42, q = Math.hypot(e, g); if (q > .72 && q < 1.04 && (g > 0 || Math.hypot(x, y) > 1)) { s += '='; continue; } }
    const r = x * x + y * y; if (r > 1) { s += ' '; continue; } const z = Math.sqrt(1 - r), light = -.5 * x - .55 * y + .67 * z, m = f(Math.atan2(x, z) + spin, Math.asin(y)) ? A : B;
    s += r > .86 && m[0] === ' ' ? '.' : m[light > .72 ? 0 : light > .42 ? 1 : light > .08 ? 2 : 3]; } s += '\n'; }
  return s;
}
let now = 0, spin = 0; const FACES = ["(* ' - ^)-☆", '( ・ω・)ノ', '(^o^)/', '(=^・^=)', "ヾ(*'-'*)", '(´・ω・｀)', '(>_<)', '(-_-) zzZ', '\\(^O^)/', '(T_T)', '(o_o)?', '(♡∀♡)'];
const greet = t => { $('pet').textContent = t; document.querySelectorAll('#kao button').forEach(b => b.setAttribute('aria-pressed', b.textContent === t)); };
const paint = () => { $('globe').textContent = globe(now, spin, 21, 13); $('pname').textContent = `${now + 1}/9 ${PLACES[now][0].toUpperCase()}`; };
$('kao').innerHTML = FACES.slice(0, 7).map(() => '<button type="button"></button>').join(''); [...$('kao').children].forEach((b, i) => { b.textContent = FACES[i]; b.onclick = () => greet(FACES[i]); });
greet(FACES[1]); paint();
$('bA').onclick = () => { now = (now + 1) % 9; paint(); }; $('bC').onclick = () => { now = (now + 8) % 9; paint(); }; let mood = 7; $('bB').onclick = () => greet(FACES[mood = (mood + 1) % FACES.length]);
$('places').innerHTML = PLACES.map(([n, c], k) => `<div style="color:${c}"><pre aria-hidden="true">${globe(k, .6, 21, 11).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>${n}</div>`).join('');
if (!still) { let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe($('egg')); setInterval(() => { if (seen && !document.hidden) { spin += .13; paint(); } }, 140); }

// ---- the black window: nine planets go into the zip. -1: waiting, 0 to 1: working
const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
function dos(p) {
  let s = 'C:\\>zip planet.zip *.pln\n'; if (p < 0) s = 'C:\\PLANETS>dir\n' + PLACES.map(([n], i) => pad(n.toLowerCase().replace(' ', '') + '.pln', 14) + (i % 3 === 2 ? '\n' : ' ')).join('') + '         9 planets waiting\n\nC:\\PLANETS>_';
  else { PLACES.forEach(([n], i) => { const q = Math.max(0, Math.min(1, p * 9 - i)); if (q > 0 || i === 0) { const k = Math.floor(q * 10); s += `  adding ${pad(n.toLowerCase().replace(' ', '') + '.pln', 13)}[${'#'.repeat(k)}${'.'.repeat(10 - k)}] ${q >= 1 ? 'ok' : Math.floor(q * 100) + '%'}\n`; } }); s += p >= 1 ? "\n9 planets, 1 file. (^o^)/\nC:\\>_" : ''; }
  $('dos').textContent = s;
}

// ---- windows: bring to front, drag, minimize, close
let top_ = 10;
document.querySelectorAll('.win').forEach(w => {
  const t = w.querySelector('.title'); let x = 0, y = 0; w.addEventListener('pointerdown', () => { if (getComputedStyle(w).position !== 'static') w.style.zIndex = ++top_; });
  w.querySelectorAll('.x').forEach(b => { b.onclick = () => w.remove(); });
  const m = w.querySelector('.min'); if (m) m.onclick = () => { m.textContent = w.classList.toggle('small') ? '+' : '_'; };
  t?.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button') || innerWidth < 1000) return; e.preventDefault(); t.setPointerCapture(e.pointerId); const sx = e.clientX - x, sy = e.clientY - y; const go = e => { x = e.clientX - sx; y = e.clientY - sy; w.style.translate = `${x}px ${y}px`; }; t.addEventListener('pointermove', go); t.addEventListener('lostpointercapture', () => t.removeEventListener('pointermove', go), { once: true }); });
});
const menu = open => { $('startM').hidden = !open; $('startB').setAttribute('aria-expanded', open); };
$('startB').onclick = e => { e.stopPropagation(); menu($('startM').hidden); }; addEventListener('click', () => menu(false)); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
const tick = () => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }; tick(); setInterval(tick, 10000);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), w = a && document.querySelector(a.getAttribute('href')); w?.classList.remove('small'); });
