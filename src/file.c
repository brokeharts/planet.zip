/* Tamagotchi Paradise Ultimate: the Tama File knows all nine places, and every field has its own outdoor toys.
 * The game's catalogue is three lists (Cosmic, New Tama, Tama) with two numbers each: known, and looked at. The fields get the
 * same. Their characters are numbered without gaps, so no list is needed: one kid, four teens, sixteen adults, one secret.
 * The place picker keeps its three rows and gets three pages: the planets, the old fields, the new fields.
 * The functions marked AT take the place of the game's own functions at that address. */
#include "game.h"
#define TABLE    ((const struct { const u16 *ids; u32 n; } *)0x1009FA28)  /* the game's three lists; ParaLab reads them too */
#define FILE     (*(u8 **)0x180138F0)                            /* the memory of the Tama File */
#define SELECTED (*(s32 *)(FILE + 0x5C))                         /* place 0-8 */
#define text     FN(0x10064EB8, const void *, int)
#define set_text FN(0x10063FCC, void, void *, const void *)
#define visible  FN(0x10065898, void, void *, int)
#define show     FN(0x1007ECA0, void *, void *, int, int, int, int)
#define sound    FN(0x10024BB0, void, int, int)
#define in_use   FN(0x1001F23C, void, u32, int)                  /* of this toy one more (1) or one less (-1) stands outside */
enum { EACH = 22 };

BEHIND(file_seen) static u32 field_id(u32 f, u32 i) {
  if (f < 3) return !i ? 2002 + f : i < 5 ? 3004 + 4 * f + i : i < 21 ? 4013 + 16 * f + i : 4066 + f;
  return 2003 + 22 * f + (!i ? 0 : i < 5 ? 1000 + i : 2000 + i);
}
AT(file_count) u32 file_count(u32 place) { place &= 0xFF; return place < LAND ? TABLE[place].n : EACH; }
AT(file_id) u32 file_id(u32 place, u32 i) { return place < LAND ? TABLE[place].ids[i] : field_id(place - LAND, i); }   /* the game's callers send clean numbers */
AT(file_fill) int file_fill(u32 place, u16 *to) { int n = file_count(place); if (to) for (int i = 0; i < n; i++) to[i] = file_id(place, i); return n; }

/* the character's bit; seen 0: known, 1: looked at. 0: not in the catalogue */
BEHIND(file_new) static u32 bit_of(u32 id, u32 seen, volatile u32 **word) {
  for (u32 p = 0; p < PLACES; p++) for (u32 i = 0; i < file_count(p); i++) if (file_id(p, i) == (u16)id) {
    *word = p < LAND ? (volatile u32 *)(SETTINGS + 0x90 + 16 * seen) + p : &field_data()->file[seen][p - LAND]; return 1u << i; }
  return 0;
}
AT(file_new) int file_new(u32 id) { volatile u32 *w; u32 b = bit_of(id, 1, &w); return b && !(*w & b); }
AT(file_known) int file_known(u32 id) { volatile u32 *w; u32 b = bit_of(id, 0, &w); return b && *w & b; }
AT(file_seen) void file_seen(u32 id) { volatile u32 *w; u32 b = bit_of(id, 1, &w); if (b) *w |= b; }
AT(file_add) void file_add(u32 id) { volatile u32 *w; u32 b = bit_of(id, 0, &w); if (b) *w |= b; }

/* the picker: names and NEW! of the three rows of this page */
static const u16 NAME[PLACES] = { 13, 14, 15, 0x3F, 0x40, 0x41, 0x7F00, 0x7F01, 0x4A };
static void rows(void) {
  u8 *f = FILE; u32 first = SELECTED / 3 * 3;
  for (u32 r = 0; r < 3; r++) {
    u32 place = first + r; int fresh = 0;
    for (u32 i = 0; i < file_count(place); i++) { u32 id = file_id(place, i); fresh |= file_known(id) && file_new(id); }
    set_text(*(void **)(*(u8 **)(f + 0x28 + 4 * r) + 0x128), text(NAME[place]));
    visible(*(u8 **)(f + 0x44 + 4 * r) + 0x9C, fresh ? 0x100 : 0);
  }
}
void file_open(void) { void *l = *(void **)(FILE + 0x18); rows(); show(l, 0, 0x287, 0, 0); show(l, 0, 0x288, 0, 0); }  /* with the two arrows of the page of one Tama */
void file_turn(int a, int b) { rows(); sound(a, b); }
/* the page of one Tama: the letter before its number, as in the edition that the field comes from */
void file_letter(void) {
  static const u16 LETTER[6][3] = { { 0x149, 0x13D }, { 0x154, 0x13D }, { 0x150, 0x13D }, { 0x143, 0x13D }, { 0x151, 0x13D }, { 0x146, 0x13D } };  /* L W S F T I */
  s32 p = SELECTED; set_text(*(void **)(*(u8 **)(FILE + 0x28) + 0x128), p < LAND ? text(0x10D + p) : LETTER[p - LAND]);
}

/* the outdoor toys: two areas with six spots for every planet, and now for every field */
BEHIND(toys_home) static volatile u16 *toys_of(u32 place) { return place < LAND ? (volatile u16 *)(SETTINGS + 0x1BA) + 12 * place : field_data()->toys[place - LAND][0]; }
BEHIND(toys_home) static volatile u16 *toys(u32 planet, u32 second) { volatile u16 *t = toys_of(place_shown((u8)planet)); return (second & 0xFF) ? t + 6 : t; }
/* the game's look over the save: a toy that does not exist any more (a downloaded one) stands nowhere */
BEHIND(toys_home) void toys_check(void) { for (u32 p = 0; p < PLACES; p++) { volatile u16 *t = toys_of(p); for (int i = 0; i < 12; i++) if (t[i] && !FN(0x10023C5C, int, u32)(t[i])) t[i] = 0; } }
AT(toy_get) u32 toy_get(u32 planet, u32 i, u32 second) { return toys(planet, second)[i]; }
AT(toy_set) void toy_set(u32 planet, u32 i, u32 toy, u32 second) { toys(planet, second)[i] = toy; }
AT(toy_clear) void toy_clear(u32 planet, u32 i, u32 second) { toys(planet, second)[i] = 0; }
AT(toy_count) int toy_count(u32 planet, u32 second) { volatile u16 *t = toys(planet, second); int n = 0; for (int i = 0; i < 6; i++) n += t[i] != 0; return n; }
AT(toys_home) void toys_home(u32 planet, u32 second) { volatile u16 *t = toys(planet, second); for (int i = 0; i < 6; i++) if (t[i]) { in_use(t[i], -1); t[i] = 0; } }
