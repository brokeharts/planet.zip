/* planet.zip: a Tama's pictures leave this device in the packing that every edition can read.
 * The game copies the six pictures of the Tama as they are into the record that a visit, the Lab invitation and a home are made of.
 * In the original they are RLE. This ROM keeps them as LZ4, which Water, Glacier and the My Lab cannot read, so they are packed
 * again on the way: one drawing after another, then the head with the table. What is not LZ4 is copied as before.
 * The pixels stay exactly the same. The work is done in the buffer that the routine at 0x10092AD0 uses for copying.
 * The code sits where nothing else is used any more: its old copying loop, and the old screen 21 (see tester.c). */
#include "game.h"
#define BUFFER ((u8 *)0x1800E790)                                /* the routine itself uses 0x1734 bytes of it */
#define load   FN(0x10092984, void, const void *, void *, u32)   /* flash address, to, bytes */
#define store  FN(0x10092A00, void, u32, const void *, u32)      /* flash address, from, bytes; the flash is empty there */
enum { CELL = 2048, LZ4 = 8, RLE = 0x20, XOR = 0x80, KEY = 0x53, PLAIN = 0x80000000 };
typedef struct { u32 length; u8 flags, depth; u16 cells; u8 w, h, more[8]; u16 palette, pixels; } Head;
typedef struct { u32 at, length; } Entry;
typedef struct { u8 a[0x138]; const Head *picture; u8 b[0x28]; Entry *entry; u8 c[0x54]; u32 record, d, sum; } Frame;   /* what the routine has on its stack */
_Static_assert(__builtin_offsetof(Frame, entry) == 0x164 && __builtin_offsetof(Frame, record) == 0x1BC && __builtin_offsetof(Frame, sum) == 0x1C4, "frame");

/* the first n bytes of the buffer go to that place in the picture, and into the check sum */
AT(send_out) void send_out(Frame *f, u32 at, u32 n) {
  for (u32 i = 0; i < n / 4; i++) f->sum += ((u32 *)BUFFER)[i];
  store(f->record + f->entry->at + at, BUFFER, n);
}
/* LZ4, never more than size bytes */
AT(send_unpack) void send_unpack(const u8 *p, u32 n, u32 key, u8 *raw, u32 size) {
  const u8 *end = p + n; u8 *to = raw, *last = raw + size;
  while (p < end) {
    u32 token = *p++ ^ key, len = token >> 4, b;
    if (len == 15) do len += b = *p++ ^ key; while (b == 255);
    while (len-- && to < last) *to++ = *p++ ^ key;
    if (p >= end) break;
    u32 back = (p[0] ^ key) | (p[1] ^ key) << 8; p += 2; len = token & 15;
    if (len == 15) do len += b = *p++ ^ key; while (b == 255);
    for (len += 4; len-- && to < last; to++) *to = to[-back];
  }
}
/* 1-127: that many times the next byte. 128 + n: n bytes as they are. 0: the end. Returns 0 when it does not get smaller */
AT(send_pack) u32 send_pack(const u8 *raw, u32 size, u8 *to) {
  u32 n = 0; u8 *count = 0;                                      /* count: of the open piece of plain bytes */
  for (u32 i = 0; i < size;) {
    u32 run = 1; while (i + run < size && run < 127 && raw[i + run] == raw[i]) run++;
    if (n + 4 >= size) return 0;
    if (run > 2) { to[n++] = run; to[n++] = raw[i]; count = 0; i += run; }
    else { if (!count || *count == 255) { count = to + n++; *count = 128; } ++*count; to[n++] = raw[i++]; }
  }
  to[n++] = 0; return n;
}
BEHIND(file_add) void send_plain(Frame *f) {
  for (u32 i = 0, k; i < f->entry->length; i += k) { k = f->entry->length - i; if (k > 4096) k = 4096; load((const u8 *)f->picture + i, BUFFER, k); send_out(f, i, k); }
}
/* the picture's head and the table of its drawings */
BEHIND(toy_count) void send_head(Frame *f, u32 top, u32 n) {
  const u8 *h = (const u8 *)f->picture; for (u32 k = 0; k < top; k++) BUFFER[k] = h[k];
  for (u32 k = 0; k < 8 * n; k++) BUFFER[top + k] = BUFFER[2 * CELL + k];
  Head *mine = (Head *)BUFFER; mine->length = f->entry->length; mine->flags ^= LZ4 | RLE; send_out(f, 0, top + 8 * n);
}
/* takes the place of the loop that copies one picture */
void send_picture(Frame *f) {
  const Head *h = f->picture; u32 top = h->pixels, n = h->cells, at = 8 * n, size = ((h->w * h->h << h->depth) + 31) / 32 * 4;
  if (!(h->flags & LZ4) || size > CELL) { send_plain(f); return; }
  u8 *raw = BUFFER + CELL; Entry *table = (Entry *)(BUFFER + 2 * CELL); u32 key = h->flags & XOR ? KEY : 0;
  const u8 *pixels = (const u8 *)h + top; const Entry *cell = (const Entry *)pixels;
  for (u32 i = 0; i < n; i++, cell++) {
    const u8 *from = pixels + (cell->at & ~PLAIN); u32 mark = 0, len;
    if (cell->at & PLAIN) for (u32 k = 0; k < size; k++) raw[k] = from[k] ^ key; else send_unpack(from, cell->length, key, raw, size);
    len = send_pack(raw, size, BUFFER);
    if (!len) { mark = PLAIN; len = size; for (u32 k = 0; k < size; k++) BUFFER[k] = raw[k]; }
    table[i].at = at | mark; table[i].length = len;
    for (u32 k = 0; k < len; k++) BUFFER[k] ^= key;
    while (len & 3) BUFFER[len++] = 0;
    send_out(f, top + at, len); at += len;
  }
  f->entry->length = top + at; send_head(f, top, n);
}
