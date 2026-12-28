// Pictures for the field picker: the photo on the card, a small copy of the field's own scenery made from the user's
// ROM while building, and the pin. The card itself, the name strip and the arrows are the game's.
const rgb = v => [v >> 16 & 255, v >> 8 & 255, v & 255], NAVY = rgb(0x000062);
/** photo: {w,h,get(x,y)->[r,g,b]}, focus: middle of the part to show. 128x96 colours, null = see-through. */
function card(photo, focus) {
  const o = Array(128 * 96).fill(null), X = 12, Y = 10, pw = 103, ph = 67, z = photo.w / 128, sw = pw * z, sh = ph * z;
  const ox = Math.max(0, Math.min(photo.w - sw, photo.w * focus[0] - sw / 2)), oy = Math.max(0, Math.min(photo.h - sh, photo.h * focus[1] - sh / 2)), cut = [4, 2, 1, 1];
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const ex = Math.min(x, pw - 1 - x), ey = Math.min(y, ph - 1 - y), c = ey < 4 ? cut[ey] : 0; if (ex < c) continue;
    const edge = !ey || !ex || ey < 4 && ex < (ey ? Math.max(c + 1, cut[ey - 1]) : 99); let q = NAVY;
    if (!edge) { q = [0, 0, 0]; let n = 0; for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) { const p = photo.get(ox + x * z + i | 0, oy + y * z + j | 0); for (let k = 0; k < 3; k++) q[k] += p[k]; n++; } q = q.map(v => Math.round(v / n)); }
    o[(Y + y) * 128 + X + x] = q;
  }
  return o;
}
/** red pin with the game's navy outline: 32x32 */
function pin() {
  const o = Array(1024).fill(null), inside = (x, y, g) => Math.hypot(x - 15.5, y - 11.5) <= 7.6 + g || y >= 13 && y <= 25 + g && Math.abs(x - 15.5) <= (26.5 - y) * .55 + g;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 11.5); if (inside(x, y, 1.2)) o[y * 32 + x] = inside(x, y, 0) ? d <= 2.9 ? [255, 255, 255] : x + y > 31 ? rgb(0xC81048) : rgb(0xF83860) : NAVY; }
  return o;
}
module.exports = { card, pin };
