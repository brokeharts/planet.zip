/* planet.zip: every field has residents of its own.
 * The game has 24 homes, eight for each planet, and knows a resident by one number (its home): record in the flash = home,
 * character = 60098 + home, figure = 220 + home. The fields get 36 more homes, numbers 128-163: four each in Land, Water and Sky
 * (they have no second area), eight each in Jade Forest, Tropical and Glacier.
 * Their records lie where the game kept the downloaded Lab items 5-40; see item_at in entry.S for where those went.
 * Who lives where: the game's own list for the planets (settings + 0x208), a list of the same kind for the fields (settings + 0xFA8, Glacier's in Fields).
 * The functions marked AT take the place of the game's own functions at that address. */
#include "game.h"
#define MAGIC  (*(volatile u32 *)(SETTINGS + 0xFA0))              /* "HOME": the list for the fields is there */
#define LATEST SETTINGS[0xFA4]                                   /* place 3-8 of the last one who moved in, 0: on a planet */
#define PLANET_OF_LATEST (*(volatile u32 *)(SETTINGS + 0x214))    /* the game's own, lowest two bits */
#define alive  FN(0x100195A0, int, u32)                          /* is there a good record in this home? */
#define copy   FN(0x10093310, void, u32, u32)                    /* home, from home */
static u32 occupied(u32 place, u32 slot);
u32 home_number(u32 place, u32 slot), homes_address(u32 home);
extern void keep_age(u32 home);                                  /* its age and its card: swap.c */
enum { NEW_HOMES = 128, HOMES = 36, FIRST_ID = 60098, FIRST_NEW_ID = 60400 };

static u32 room(u32 place) { return place - LAND < 3 ? 4 : 8; }
volatile List *list_of(u32 place) {
  if (place < LAND) return (volatile List *)(SETTINGS + 0x208 + 4 * place);
  volatile Fields *d = field_data();
  return place == PLACES - 1 ? &d->glacier : (volatile List *)(SETTINGS + 0xFA8 - 4 * LAND + 4 * place);
}
/* The fields' part of the save. Version 4 had Glacier's list at 0xFBC, where ParaLab keeps its switch AWAKE (0xA7): it moves
 * here, and those who are already there go into the Tama File. */
#define DATA ((volatile Fields *)(SETTINGS + 0xE00))
volatile Fields *field_data(void) {
  volatile u8 *old = SETTINGS + 0xFBC;
  if (DATA->magic == 0x354D5455) return DATA;
  for (u32 i = 0; i < sizeof(Fields) / 4; i++) ((volatile u32 *)DATA)[i] = 0;
  DATA->magic = 0x354D5455;
  if (MAGIC == 0x454D4F48) {
    u32 mask = old[1], n = old[0];
    if (n == 0xA7) { u32 top = 0; while (mask >> top > 1) top++; n = top << 4 | ((top + 1) & 7); } else old[0] = 0;   /* overwritten: the last one is the one with the highest number */
    if (mask) { *(volatile u8 *)&DATA->glacier = n; DATA->glacier.mask = mask; DATA->glacier.shown = old[2]; }
    old[1] = old[2] = old[3] = 0;
    for (u32 p = LAND; p < PLACES; p++) for (u32 s = 0; s < room(p); s++) if (occupied(p, s)) file_add(*(volatile u16 *)(homes_address(home_number(p, s)) + 0x10A));
  } else { for (int i = 0; i < 24; i += 4) *(volatile u32 *)(SETTINGS + 0xFA4 + i) = 0; MAGIC = 0x454D4F48; }
  file_add(*(volatile u16 *)(SETTINGS + 0x114));
  return DATA;
}
/* place and slot -> number of the home. The game walks through eight slots; in the small fields slot 7 is slot 3 */
u32 home_number(u32 place, u32 slot) {
  if (place < LAND) return 2 + 8 * place + slot;
  place -= LAND; return NEW_HOMES + (place < 3 ? 4 * place + (slot & 3) : 8 * place - 12 + slot);
}
static u32 occupied(u32 place, u32 slot) { return list_of(place)->mask >> (slot & (room(place) - 1)) & 1; }
u32 resident(u32 place, u32 slot) { u32 h = home_number(place, slot); return !occupied(place, slot) ? 0 : h < NEW_HOMES ? FIRST_ID + h : FIRST_NEW_ID - NEW_HOMES + h; }
static int living(u32 place) { int n = 0; for (u32 m = list_of(place)->mask; m; m >>= 1) n += m & 1; return n; }

/* what the game asks for a planet is answered for the place that New Tama looks like now */
AT(count) int homes_count(u32 planet) { return living(place_shown((u8)planet)); }
AT(id) u32 homes_id(u32 planet, u32 slot) { return resident(place_shown((u8)planet), slot); }
AT(latest) u32 homes_latest(void) { u32 p = LATEST; if (p - LAND >= 6 || MAGIC != 0x454D4F48) p = PLANET_OF_LATEST & 3; return resident(p, list_of(p)->last); }
volatile List *list_shown(u32 planet) { return list_of(place_shown(planet)); }
u32 home_here(u32 slot, u32 planet) { return home_number(place_shown((u8)planet), slot) - 2; }   /* the game adds 2 */
/* for one count over all planets: New Tama with all of its fields */
int homes_all(u32 planet) { int n = living(planet); if (planet == NEW_TAMA) for (u32 p = LAND; p < PLACES; p++) n += living(p); return n; }

/* where the grown-up goes to live after NEW EGG or BREED: it stays in the place where it lives now. The original asks for the planet of
 * its family, which moved Tamas away that had grown up (or were put) somewhere else */
u32 own_place(u32 family) { return place_shown(PLANET); }
/* moving in: the record of the Tamagotchi (home 0) is copied; with all homes taken, the one who came first makes room */
AT(move_in) int homes_move_in(u32 place) {
  volatile List *l = list_of(place); u32 slot = l->next, home = home_number(place, slot);
  if (!alive(0)) return 0;
  copy(home, 0);
  if (!alive(home)) return 0;
  keep_age(home);
  l->mask |= 1 << slot; l->last = slot; l->next = (slot + 1) & (room(place) - 1);
  LATEST = place < LAND ? 0 : place;
  if (place < LAND) PLANET_OF_LATEST = (PLANET_OF_LATEST & ~3) | place;
  return 1;
}
/* after switching on: are all records good? For a planet a bad one empties the list, as in the original; in a field those before it stay */
AT(check) int homes_check(void) {
  int good = 1;
  for (u32 p = 0; p < PLACES; p++) { volatile List *l = list_of(p);
    for (u32 s = 0; s < room(p); s++) if (occupied(p, s) && !alive(home_number(p, s))) {
      if (p < LAND) s = 0;
      l->mask = (1 << s) - 1; l->next = s; l->last = s ? s - 1 : 0; l->shown = 0; good = 0; break; } }
  return good;
}
AT(address) u32 homes_address(u32 home) { home &= 0xFF; return home >= NEW_HOMES ? 0x60DBE000 + ((home - NEW_HOMES) << 14) : ((const u32 *)0x1009D954)[home < 33 ? home : 0]; }
AT(size) u32 homes_size(u32 home) { home &= 0xFF; return home >= NEW_HOMES ? 0x4000 : ((const u32 *)0x1009D9D8)[home < 33 ? home : 0]; }
AT(figure) int homes_figure(u32 figure) { figure = (u16)figure - 220; return figure < 33 || figure - NEW_HOMES < HOMES; }
