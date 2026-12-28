/* Tamagotchi Paradise Ultimate: growing up in the six classic fields of New Tama.
 * The game's own rules, but for nine places instead of three planets:
 *   baby -> kid    every 15 minutes in a place is noted; the first place with four notes decides (after twelve notes at the latest)
 *   kid            one hour in another place turns it into that place's kid, and its food notes start again
 *   kid -> teen    after a day; the place decides the family, the food eaten most decides which of its four teens
 *   teen -> adult  the teen's food line and the care decide which of the family's sixteen adults
 * For the three planets every function gives exactly what the original one gives. */
#include "game.h"
#define HISTORY_N SETTINGS[0x131]
#define HISTORY(i) SETTINGS[0x132 + (i)]                         /* up to 12 notes; the original writes the planet, now it is the place */
#define FOOD_N    SETTINGS[0x13E]
#define FOOD(i)   SETTINGS[0x13F + (i)]                          /* up to 4 notes: kind of food, 0-26 */
#define copy      FN(0x10093612, void, void *, const void *, int)
enum { NOTES = 12, NONE = 9, ANY = 3 };

/* families in the order Land, Water, Sky, Jade Forest, Tropical, Glacier: the tables of the Water and Glacier editions */
static const u16 KID[PLACES] = { 2135, 2157, 2178, 2002, 2003, 2004, 2069, 2091, 2113 };
static const u16 TEEN[6][4] = { { 3005, 3006, 3007, 3008 }, { 3009, 3010, 3011, 3012 }, { 3013, 3014, 3015, 3016 },
  { 3070, 3071, 3072, 3073 }, { 3092, 3093, 3094, 3095 }, { 3114, 3116, 3115, 3117 } };
static const u16 ADULT[6][16] = {
  { 4018, 4019, 4020, 4021, 4022, 4023, 4024, 4025, 4027, 4026, 4028, 4029, 4030, 4032, 4031, 4033 },
  { 4034, 4035, 4037, 4041, 4038, 4039, 4040, 4036, 4042, 4043, 4044, 4045, 4046, 4047, 4048, 4049 },
  { 4050, 4051, 4052, 4053, 4060, 4059, 4058, 4061, 4054, 4055, 4056, 4057, 4062, 4063, 4064, 4065 },
  { 4074, 4075, 4076, 4077, 4078, 4079, 4080, 4081, 4082, 4083, 4084, 4085, 4086, 4087, 4088, 4089 },
  { 4096, 4097, 4098, 4099, 4100, 4101, 4102, 4103, 4104, 4105, 4106, 4107, 4108, 4109, 4110, 4111 },
  { 4119, 4118, 4120, 4121, 4122, 4123, 4125, 4124, 4127, 4126, 4128, 4129, 4130, 4131, 4132, 4133 } };
static const u16 SECRET[6] = { 4066, 4067, 4068, 4090, 4112, 4134 }, FIRST[6] = { 4018, 4034, 4050, 4074, 4096, 4118 };
/* pictures that Neon has: the planets; rice ball, water, sun, bamboo, hibiscus, snowflake */
static const u16 ICON[PLACES] = { 1391, 1392, 1393, 1377, 1376, 1378, 1379, 1383, 1384 };
/* New Tama's own foods (meat and carrots, seafood, chicken and corn) also count in its fields: for which of the three food lines */
static const u8 EXTRA[6][3] = { { 0, 1, 2 }, { 1, 0, 2 }, { 1, 2, 0 }, { 0, 1, 2 }, { 0, 1, 2 }, { 0, 1, 2 } };

/* number of the field (0-5) where the Tamagotchi lives, or -1 on one of the planets */
static int field(void) { u32 p = PLACE; return PLANET == NEW_TAMA && p >= LAND && p < PLACES ? (int)p - LAND : -1; }
static int notes(u32 place) { int n = 0, all = HISTORY_N; for (int i = 0; i < all && i < NOTES; i++) if (HISTORY(i) == place) n++; return n; }

/* the place with four notes, or NONE. Twelve notes without such a place cannot happen with three planets, but with nine
 * places they can: then the place with the most notes, and of those the one visited last. */
u32 winner(void) {
  u32 best = NONE; int most = 0;
  for (u32 p = 0; p < PLACES; p++) if (notes(p) >= 4) best = p;
  if (best == NONE && HISTORY_N >= NOTES) for (int i = NOTES - 1; i >= 0; i--) { int n = notes(HISTORY(i)); if (n > most && HISTORY(i) < PLACES) { most = n; best = HISTORY(i); } }
  return best;
}
/* bad care for too long: the notes of the winner are lost */
void drop_winner(void) {
  u32 p = winner(); int all = HISTORY_N, left = 0;
  if (p == NONE) return;
  for (int i = 0; i < all && i < NOTES; i++) if (HISTORY(i) != p) { HISTORY(left) = HISTORY(i); left++; }
  HISTORY_N = left;
}
u32 kid_of(u32 place) { return KID[place < PLACES ? place : PLANET]; }

/* the game copies its table of teens or adults (one row per planet): in a field, New Tama's row becomes the field's row */
void teen_table(u16 *to, const void *from, int size) { copy(to, from, size); int f = field(); if (f >= 0) copy(to + 4, TEEN[f], 8); }
void adult_table(u16 *to, const void *from, int size) { copy(to, from, size); int f = field(); if (f >= 0) copy(to + 16, ADULT[f], 32); }

/* which of the place's three food lines was eaten most: 0-2, or 3 */
u32 food_line(void) {
  int f = field(), n[3], base = f < 0 ? 18 + 3 * PLANET : 3 * f, all = FOOD_N;
  n[0] = n[1] = n[2] = 0;
  for (int i = 0; i < all && i < 4; i++) {
    u32 k = FOOD(i), line = k - base;
    if (f >= 0 && k - 21 < 3) line = EXTRA[f][k - 21];
    if (line < 3) n[line]++;
  }
  return n[0] > n[1] && n[0] > n[2] ? 0 : n[1] > n[0] && n[1] > n[2] ? 1 : n[2] > n[0] && n[2] > n[1] ? 2 : ANY;
}
/* does a kid of this family NOT care about this kind of food (1-27)? */
u32 food_rejected(u32 family, u32 kind) {
  if (family - 1 >= 6) return FN(0x1001EE20, u32, u32, u32)(family, kind);
  return !(kind - 1 - 3 * (family - 1) < 3 || kind - 22 < 3);
}

/* the planet of a family: the six fields belong to New Tama (the game itself sends them to the planet with the same row) */
u32 own_planet(u32 family) { return family - 1 < 6 ? NEW_TAMA : FN(0x10003CA0, u32, u32)(family); }
u32 own_group(u32 family) { return family - 1 < 6 ? NEW_TAMA + 1 : FN(0x10003C28, u32, u32)(family); }
/* a new egg: it hatches where its family lives */
u32 home_planet(u32 family) { u32 p = own_planet(family); PLACE = family - 1 < 6 ? LAND + family - 1 : p; return p; }
/* is a friend from the same place? The game compares the answer with the planet */
u32 friend_planet(u32 family) { int f = field(); return f < 0 ? FN(0x10003CA0, u32, u32)(family) : family == (u32)f + 1 ? NEW_TAMA : 0xFF; }
/* first of the sixteen adults who may come to meet an adult */
u32 first_partner(u32 planet, const u16 *table) { int f = field(); return f < 0 ? table[planet] : FIRST[f]; }

/* the hidden seventeenth adult: a teen who met friends from two other editions. On the planets the shell must match as well;
 * there is no Neon shell for the fields, so there the shell does not matter. */
u32 shell_planet(u32 shell) { return field() < 0 ? FN(0x1002B69C, u32, u32)(shell) : NEW_TAMA; }
u32 secret_teen(u32 planet, u32 teen) { int f = field(); return f < 0 ? FN(0x1000B5D8, u32, u32, u32)(planet, teen) : teen == TEEN[f][0] || teen == TEEN[f][1] || teen == TEEN[f][2]; }
u32 secret_adult(void) { int f = field(); return f < 0 ? 4156 : SECRET[f]; }
/* New Tama's list of raised adults is only for New Tama's own family */
void mark_adult(void *list, u32 number, u32 size) { if (field() < 0) FN(0x10068414, void, void *, u32, u32)(list, number, size); }
u32 place_icon(u32 place) { place &= 0xFF; return ICON[place < PLACES ? place : 0]; }

/* The neighbours: grown-ups who moved out. The save has two lists of six for each of the three planets, and nothing for
 * the fields (the game would read other parts of the save): nobody lives there, New Tama's neighbours stay on New Tama. */
u32 neighbour(u32 place, u32 i, u32 second) { place &= 0xFF; return place > 2 ? 0 : *(volatile u16 *)(SETTINGS + ((second & 0xFF) ? 0x1C6 : 0x1BA) + 24 * place + 2 * i); }
u32 neighbours(u32 place, u32 second) { u32 n = 0; for (u32 i = 0; i < 6; i++) n += neighbour(place, i, second) != 0; return n; }
/* on the screen: who lives in the place that New Tama looks like now */
u32 neighbour_seen(u32 planet, u32 i, u32 second) { return neighbour(place_shown((u8)planet), i, second); }
u32 neighbours_seen(u32 planet, u32 second) { return neighbours(place_shown((u8)planet), second); }
