/* Tamagotchi Paradise Ultimate: the self test. Galaxy map, hold A for four seconds.
 * It takes the place of a small developer's screen that the game never opens (number 21, "TEST TCP ID"), and writes text with
 * the game's own small letters. It reads the whole game memory with the routine of the factory's ROM TEST and compares it with
 * two sums that the builder stored, looks whether the save has a good copy, and shows which buttons arrived.
 * If ParaLab has built its menu in, the game is no longer the builder's: the lines say EDITED then, that is no error.
 * It never writes anything. C twice, or a minute without a button: back home. */
#include "game.h"
#define pressed   FN(0x10006328, int, int)                       /* 1 A, 2 B, 4 C, 8 dial pushed, 0x40 and 0x80 dial turned */
#define sound     FN(0x10025918, void, int)
#define write     FN(0x1007B8D4, void, int, int, int, int, const char *, ...)   /* x, y, colour, 0 left 1 middle 2 right */
#define render    FN(0x1000A5A4, void, void *)
#define next      FN(0x10002A5C, void, int)
#define go_on     FN(0x1006847C, void, void *, int)
#define idle_for  FN(0x10002900, int, int)                       /* seconds without a button */
#define take      FN(0x1001A0CC, u8 *, int, int)
#define give_back FN(0x10019FDC, void, void *)
#define read_chip FN(0x100937AC, void, int, u32, u32, void *, int)
#define volts     FN(0x10004C6C, u32, void)                      /* 16.16 */
enum { BLOCK = 0x1000, PER_FRAME = 16, HOME = 0x1C, FADE_OUT = 0x7FE0, WHITE = 7, RED = 2, GREEN = 4,
       GAME = 0, PICTURES, SAVE, DONE, ALL = 0xCF };
/* the memory of screen 21, made longer by the builder and cleared by the game */
typedef struct { u8 game[0x18]; void *layer; u32 time, id; u32 at, sum[2]; u8 part, bad, seen, save_ok; } Test;
#define TEST (*(Test **)0x180137F4)

static const struct { u32 from, to; } PART[2] = { { 0x11000, 0xBFFF0 }, { 0xC0000, 0xD85000 } };
#define PARALAB_MENU (*(const volatile u32 *)0x100AF000 != ~0u)   /* chip 0xC0000: empty in our ROM, ParaLab's menu goes there */
#define WANTED ((const volatile u32 *)0x100AEFF0)                /* chip 0xBFFF0: the two sums */

static void look(u32 at, u32 n, void *to) {                      /* exactly as the factory's ROM TEST does it */
  __asm volatile("cpsid i"); read_chip(3, 0x60000000 + at, n, to, 1); __asm volatile("cpsie i");
}
static int good_save(const u8 *p) {
  u32 c = 0;
  for (int i = 4; i < BLOCK; i++) { c ^= p[i]; for (int k = 0; k < 8; k++) c = c >> 1 ^ (c & 1 ? 0xA001 : 0); }
  return *(const u32 *)p == (c | (~c << 16));
}
static void some_blocks(Test *t) {
  u32 *b = (u32 *)take(BLOCK, 0); if (!b) return;
  if (t->part == SAVE) {
    look(0xD86000 + t->at, BLOCK, b); t->save_ok += good_save((u8 *)b); t->at += BLOCK;
    if (t->at == 5 * BLOCK) { if (!t->save_ok) t->bad |= 1 << SAVE; t->part = DONE; }
  } else for (int k = 0; k < PER_FRAME && t->part < SAVE; k++) {
    u32 from = PART[t->part].from + t->at, n = PART[t->part].to - from, h = t->sum[t->part]; if (n > BLOCK) n = BLOCK;
    look(from, n, b);
    for (u32 i = 0; i < n / 4; i++) h = (h ^ b[i]) * 0x01000193;
    t->sum[t->part] = h; t->at += n;
    if (from + n == PART[t->part].to) { if (h != WANTED[t->part]) t->bad |= (PARALAB_MENU ? 16 : 1) << t->part; t->part++; t->at = 0; }
  }
  give_back(b);
}

/* takes the place of the old screen's own buttons: called for every frame while the screen is open */
void test_step(void) {
  Test *t = TEST; int was = t->seen, now = 0;
  for (int b = 1; b < 256; b <<= 1) if ((ALL & b) && pressed(b)) now |= b;
  if (now) sound(1);
  if (((now & 4) && (was & 4)) || idle_for(60)) { next(HOME); go_on(t, FADE_OUT); return; }
  t->seen = was | now;
  if (t->part < DONE) some_blocks(t);
}

static void line(Test *t, int part, const char *name) {
  int y = 18 + 11 * part; write(4, y, WHITE, 0, name);
  if (t->part < part) return;
  if (t->part == part && part < SAVE) write(124, y, WHITE, 2, "%d%%", t->at / ((PART[part].to - PART[part].from) / 100));
  else if (t->part > part) { int bad = t->bad >> part & 17; write(124, y, !bad ? GREEN : bad & 1 ? RED : WHITE, 2, !bad ? "OK" : bad & 1 ? "ERROR" : "EDITED"); }
}
void test_draw(void) {
  static const struct { u8 bit, x, y; char name[5]; } KEY[6] = { { 1, 4, 78, "A" }, { 2, 28, 78, "B" }, { 4, 52, 78, "C" }, { 0x40, 44, 89, "<" }, { 0x80, 60, 89, ">" }, { 8, 84, 89, "PUSH" } };
  Test *t = TEST; u32 v = volts();
  render(t->layer);
  write(64, 3, WHITE, 1, "SELF TEST V6");   /* the version of this ROM */
  line(t, GAME, "GAME"); line(t, PICTURES, "PICTURES"); line(t, SAVE, "SAVE");
  write(4, 51, WHITE, 0, "BATTERY"); write(124, 51, WHITE, 2, "%d.%02dV", v >> 16, (v & 0xFFFF) * 100 >> 16);
  write(4, 66, WHITE, 0, "PRESS THEM ALL:"); write(4, 89, WHITE, 0, "DIAL");
  for (int i = 0; i < 6; i++) write(KEY[i].x, KEY[i].y, t->seen & KEY[i].bit ? GREEN : WHITE, 0, KEY[i].name);
  if (t->bad & 7) write(64, 104, RED, 1, "%08X", t->sum[t->bad & 1 ? 0 : 1]);
  else if (t->part == DONE && t->seen == ALL) write(64, 104, GREEN, 1, t->bad ? "OK WITH PARALAB" : "ALL OK!");
  if (t->seen & 4) write(64, 117, WHITE, 1, "C AGAIN: EXIT");
}
