/* Tamagotchi Paradise Ultimate: a mission for every field, "KINDS OF TAMAS IN LAND" and so on, as in the field's own edition.
 * The game has 22 missions; its three words of flags (cleared, looked at, rewarded) have room for 32. Numbers 22-27 are the fields.
 * They are counted from the Tama File, so the save needs nothing new. The four lists of the missions are made by the builder. */
#include "game.h"
enum { MISSIONS = 28, OLD = 22 };
typedef struct { u32 goal[MISSIONS]; u16 text[MISSIONS], points[MISSIONS], cup[MISSIONS]; } Lists;
extern const Lists *const volatile missions;                     /* in entry.S */
#define SCREEN  (*(u8 **)0x180138C8)                             /* the memory of the missions' screen */
#define CLEARED (*(volatile u32 *)(SETTINGS + 0xF4))
#define SEEN    (*(volatile u32 *)(SETTINGS + 0xF8))
/* the counters: where, and how many bytes of bits (0: a number of two bytes, 9: of four) */
static const u8 WHERE[OLD][2] = { { 0xC0 }, { 0xC2 }, { 0xC4 }, { 0xC6 }, { 0xC8 }, { 0xCA }, { 0xCC }, { 0xCE, 1 }, { 0xD0 }, { 0xD2 }, { 0xD4 }, { 0xD6 }, { 0xD8 },
  { 0xDC, 9 }, { 0xE0 }, { 0xE2 }, { 0xE4, 3 }, { 0xE7, 2 }, { 0xE9, 2 }, { 0xEB, 2 }, { 0xED, 2 }, { 0xEF, 2 } };

BEHIND(mission_check) static u32 reached(u32 i) {
  if (i >= OLD) { u32 n = 0; for (u32 v = field_data()->file[0][i - OLD] >> 5 & 0xFFFF; v; v &= v - 1) n++; return n; }   /* the sixteen grown-ups */
  volatile u8 *p = SETTINGS + WHERE[i][0]; u32 kind = WHERE[i][1];
  return !kind ? *(volatile u16 *)p : kind == 9 ? *(volatile u32 *)p : FN(0x1006839C, u32, volatile u8 *, u32)(p, kind);
}
/* anything new cleared? */
AT(mission_check) int mission_check(void) {
  int any = 0; const Lists *l = missions;
  for (u32 i = 0; i < MISSIONS; i++) if (!(CLEARED >> i & 1) && reached(i) >= l->goal[i]) { CLEARED |= 1u << i; any = 1; }
  return any;
}
/* the number on the page of a mission */
BEHIND(mission_check) void mission_show(int i) { FN(0x10063F54, void, void *, const void *, u32)(*(void **)(*(u8 **)(SCREEN + 0x2C) + 0x128), (void *)0x100A60B8, reached(i)); }
/* the list of the cups. Of a row: bit 1 grey, bit 2 new */
BEHIND(mission_check) void *mission_rows(void *layer) {
  struct { u32 cup, chosen; u8 look, rest[3]; } r[MISSIONS];
  for (int i = 0; i < MISSIONS; i++) {
    r[i].cup = r[i].chosen = missions->cup[i]; *(volatile u32 *)&r[i].look = !(CLEARED >> i & 1) ? 2 : SEEN >> i & 1 ? 0 : 4;
  }
  return FN(0x1002E730, void *, void *, int, int, int, int, void *)(layer, 0, 1, 0, MISSIONS, r);
}
