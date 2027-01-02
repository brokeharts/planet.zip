/* planet.zip: SWAP. Lab > HELP > NEW TAMA > SWAP: one of the residents becomes the Tamagotchi again, the grown-up of today
 * moves into the field where it lives, whatever its family is. Is that one full, it gets the home of the picked one, so nobody
 * disappears; two of the same field trade homes. NEW TAMA itself is only open for adults.
 * The code lies where the game has a developer's screen that it never opens (number 24, "VIEWER CHARA"); the screen is the
 * game's own BREED screen (memory, start and end) with other people in its picture list.
 * A swap that loses its power goes on at the next start: see swap_check. */
#include "game.h"
#define next      FN(0x10002A5C, void, int)
#define go_on     FN(0x1006847C, void, void *, int)
#define fade      FN(0x1007AE38, void, int, int, int, int, int)
#define waiting   FN(0x100684F8, int, void *)
#define update    FN(0x1000A5E4, void, void *, void *)
#define render    FN(0x1000A5A4, void, void *)
#define remove    FN(0x1000A7B4, void, void *, void *)            /* layer, picture */
#define grid      FN(0x1002E730, u8 *, void *, int, int, int, int, const void *)   /* four pictures a page, arrows, the dial */
#define grid_at   FN(0x1002EA28, void, void *, int)
#define grid_done FN(0x1002E98C, int, void *, s16 *)             /* true after B or C; the number, or -1 for C */
#define ask       FN(0x1002F808, u8 *, void *, int, int, int, int)
#define ask_ready FN(0x1002F914, void, void *, int)               /* where the cursor stands */
#define answer    FN(0x1002F880, int, void *, s16 *)             /* 0 yes */
#define old_init  FN(0x1001A230, int, void)                      /* the start of BREED */
#define new_layer FN(0x1000A4D4, void *, int, int, int, int, int)
#define destroy   FN(0x1000A76C, void, void *)
#define movie_on  FN(0x10000668, void *, void *)
#define movie_off FN(0x100006D0, void, void *)
#define box       FN(0x10025DF8, u8 *, void *, int, int, int, int)
#define box_done  FN(0x10025F1C, int, void *)
#define take      FN(0x1001A0CC, void *, int, int)
#define give_back FN(0x10019FDC, void, void *)
#define write     FN(0x1007B8D4, void, int, int, int, int, const char *, ...)
#define person    FN(0x10024AA0, const u16 *, u32)               /* record of a character; [2]: text number of the name */
#define text      FN(0x10064ED8, const u16 *, int, int)             /* number, language (2: English) */
#define alive     FN(0x100195A0, int, u32)
#define copy      FN(0x10093310, void, u32, u32)                 /* home, from home */
#define save_one  FN(0x10093770, void, int)                      /* the autosave: writes one of the five copies and checks it */
#define save_all  FN(0x10093608, void, int)                      /* all five, as after growing up */
#define burn      FN(0x10092A00, void, u32, const void *, u32)     /* flash, from, bytes */
#define wipe      FN(0x10092A7C, void, u32, u32)                 /* flash, bytes: whole blocks of 4096 */
#define fetch     FN(0x10092984, void, const void *, void *, u32)  /* from flash, to, bytes */
#define forget    FN(0x10067990, void, int)                      /* an event that waits */
#define JOURNAL   (*(volatile u32 *)(SETTINGS + 0xF08))          /* "SW" and the home, while a swap is on its way */
#define SW(o)     (*(volatile u8 *)(SETTINGS + (o)))
enum { MAIN = 0, SPARE = 32, HOME = 0x1C, STAY = 0x7FE0, NOBODY = 0x7F09, NOTE = 0x5753, THIS_TAMA = 0xE2, ADULT = 5,
       START = 0, LIST = 1000, PICK, QUESTION = 1100, REPLY, TRADE = 1200, MESSAGE = 1300 };
extern volatile List *list_of(u32 place);
extern u32 home_number(u32 place, u32 slot), homes_address(u32 home), resident(u32 place, u32 slot);
/* the memory of the BREED screen */
typedef struct { s32 state, a, b, done, c, flags; void *layer; u32 time; u8 *list; s16 reply, pad; void *movie; u16 d[4]; u8 home, place; s16 at; } Screen;
typedef struct { u32 id; u16 home, place; u32 flags; } Item;
#define SCREEN (*(Screen **)0x180138E8)
#define PART __attribute__((section(".at.swap_step.more"), noinline))
#define IN(f) __attribute__((section(".at." #f ".more"), noinline))   /* room is left behind that function */

PART static u32 sum(u32 home) { return *(volatile u32 *)homes_address(home); }

/* The game knows the age (in days, shown as years) of its Tamagotchi only. One byte for each home remembers how old its resident
 * was when it moved in: age + 1, or 0 for those from before version 6.4 */
IN(toy_set) static volatile u8 *age_of(u32 home) { return &SW(0xEC8 + home - (home < 128 ? 2 : 104)); }

/* What the cell shows (care mistakes, food cells, cells of the fields, full meals, vitamin) and the generation: the game has them for its
 * Tamagotchi only, in the 120 bytes that a new egg clears. Since 6.5 a card at the end of each home (the records are shorter)
 * keeps them for the resident. */
typedef struct { u8 b[34]; u16 id; u32 sum; } Card;
enum { CELL = 0x12C, LIFE = 120, KEPT = 33, LAST_BLOCK = 0x3000, CARD = 0x4000 - sizeof(Card) };
IN(file_seen) static u32 card_sum(const Card *c) { u32 n = 0x43415244; for (int i = 0; i < 36; i++) n = n * 33 + c->b[i]; return n; }
IN(file_add) static const Card *card_of(u32 home) { return (const Card *)(homes_address(home) + CARD); }
/* a home gets this card. Its last block is written anew, with what is there of the record (some are longer than three blocks): when the same
 * Tama comes back, the old card is still there. After a power cut in between the record is bad, so trade() looks at it again */
#define WORK ((u8 *)0x1800E790)                                  /* 4096 bytes that the game uses for the same when it copies a home */
IN(id) static void renew(u32 at) { wipe(at, 4096); burn(at, WORK, 4096); }
IN(send_pack) static void put_card(u32 home, const Card *c) {
  u32 at = homes_address(home) + LAST_BLOCK;
  if (*(const volatile u32 *)(at - LAST_BLOCK + 0x10C) > CARD) return;
  fetch((const void *)at, WORK, 4096);
  for (u32 i = 0; i < sizeof(Card); i++) ((volatile u8 *)WORK)[CARD - LAST_BLOCK + i] = c->b[i];
  renew(at);
}
IN(send_unpack) static void copy_card(u32 home, u32 from) { Card c; fetch(card_of(from), &c, sizeof c); put_card(home, &c); }
IN(file_add) static u32 id_in(u32 home) { return *(const volatile u16 *)(homes_address(home) + 0x10A); }
/* the Tamagotchi of now has moved into this home */
PART void keep_age(u32 home) {
  u32 a = *(volatile u16 *)&SW(0x11C); *age_of(home) = (a > 254 ? 254 : a) + 1;
  Card c; for (int i = 0; i < 34; i++) c.b[i] = SW(CELL + i);
  c.b[0] = SW(0x124) & 2; c.b[1] = SW(0x11E); c.id = id_in(home); c.sum = card_sum(&c);
  put_card(home, &c);
}

/* MAIN is the resident now: what the game keeps about its Tamagotchi outside of the record. Its card waits in SPARE; without one
 * (moved in before 6.5) its cell is as empty as that of a new egg. It comes back fed, happy, clean and healthy */
PART static void become(u32 place, u32 years) {
  const volatile u8 *rec = (const volatile u8 *)homes_address(MAIN); const Card *c = card_of(SPARE);
  int good = c->sum == card_sum(c) && c->id == id_in(MAIN);
  *(volatile u16 *)&SW(0x114) = id_in(MAIN); *(volatile u16 *)&SW(0x116) = 60000;
  *(volatile u16 *)&SW(0x11C) = years ? years - 1 : 3;           /* 3: the age at which a Tama grows up when all goes well */
  SW(0x129) = (SW(0x129) & 0xE0) | (rec[0x10] & 0x1F);
  for (int i = 0; i < LIFE; i++) SW(CELL + i) = good && i < KEPT ? c->b[i] : 0;
  if (good) SW(0x11E) = c->b[1];
  SW(0x124) = good ? c->b[0] : 0; SW(0x120) = 0; SW(0x130) = 0; SW(0x12C) = 6; SW(0x12D) = 20;   /* full */
  *(volatile u16 *)&SW(0x1A6) = 0;
  for (int i = 0x100; i < 0x106; i++) SW(i) = 0;
  for (int e = 8; e <= 12; e++) forget(e);
  forget(14); forget(16); forget(0x16);                          /* 14, 16: what lies on the ground */
  PLACE = place; PLANET = place < LAND ? place : NEW_TAMA; CHOSEN = 0;
}
PART static u32 place_of_home(u32 home) { for (u32 p = 0; p < PLACES; p++) for (u32 s = 0; s < 8; s++) if (home_number(p, s) == home) return p; return PLACES; }

PART static int same(u32 home, u32 as) { return alive(home) && sum(home) == sum(as); }
IN(toys_home) static int move(u32 home, u32 from) { for (int n = 0; n < 3 && !same(home, from); n++) copy(home, from); return same(home, from); }
/* how many live there. The game wants them in the first homes of the list, without gaps */
IN(file_fill) static u32 crowd(u32 place) { u32 n = 0; for (u32 m = list_of(place)->mask; m; m &= m - 1) n++; return n; }
PART static u32 room(u32 place) { return place - LAND < 3 ? 4 : 8; }
IN(count) static void set_crowd(u32 place, u32 n) { volatile List *l = list_of(place); l->mask = (1 << n) - 1; *(volatile u8 *)l = (n & (room(place) - 1)) | (n ? n - 1 : 0) << 4; }   /* next, last */

/* SPARE holds a good copy of the old MAIN; the note says which home was picked and which free home the old one gets (0: the
 * picked one). Every step can be done again after a power cut. If MAIN cannot be written, the old
 * one comes back and nothing has changed */
PART static void trade(u32 note) {
  u32 home = note & 0xFF, own = note >> 8 & 0xFF, place = place_of_home(home), n = crowd(place), end = home_number(place, n - 1); int good = 1;
  if (!own) {
    good = alive(home) && !same(home, SPARE) ? move(MAIN, home) : alive(MAIN);
    if (good || !alive(home)) move(home, SPARE);
  } else if (note >> 16 == NOTE) {
    good = move(MAIN, home) && move(own, SPARE);
    if (good) { JOURNAL = note + 0x10000; save_one(1); }         /* from here on the picked home may be written */
  }
  if (!good) move(MAIN, SPARE);
  else {
    u32 years = *age_of(home);
    if (own) {
      u32 to = place_of_home(own);
      if (home != end) { move(home, end); copy_card(home, end); }
      *age_of(home) = *age_of(end); *age_of(end) = 0; set_crowd(place, n - 1); set_crowd(to, crowd(to) + 1);      /* the last one of the field closes the gap */
      SW(0xFA4) = to < LAND ? 0 : to; if (to < LAND) SW(0x214) = (SW(0x214) & ~3) | to;   /* "the latest", as in homes_move_in */
    }
    if (!own) own = home;
    move(own, SPARE); keep_age(own);
    become(place, years);
  }
  JOURNAL = 0; save_all(1);
}
/* after the save was loaded, before the homes are checked */
PART void swap_check(void) {
  u32 j = JOURNAL;
  if ((j >> 16) - NOTE > 1) return;
  if (place_of_home(j & 0xFF) < PLACES && alive(SPARE)) trade(j); else JOURNAL = 0;
}
/* the old MAIN stays in the place where it lives now, whatever its family is. The free home there; 0: it gets the home of the
 * picked one, because they live in the same place or its own place is full (then it lives with the picked one's neighbours) */
PART static u32 own_home(u32 place) {
  u32 own = place_shown(PLANET), n = crowd(own);
  return own == place || n >= room(own) ? 0 : home_number(own, n);
}

PART static void fade_to(Screen *t, int state) { fade(0, 0, 1, 4, 0); go_on(t, state); }
PART static void show(Screen *t, int state) { fade(0, 32, 0, 4, 0); go_on(t, state); }
IN(move_in) static void clear(Screen *t) { if (t->list) remove(*(void **)(t->list + 0x114), t->list); t->list = 0; }
PART static void open_list(Screen *t) {
  Item *all = take(60 * sizeof(Item), 0); int n = 0, at = 0;
  for (u32 i = 0; i < PLACES; i++) { u32 p = PLACE + i; if (p >= PLACES) p -= PLACES;       /* the neighbours first */
    for (u32 s = 0; s < 8; s++) { u32 id = resident(p, s), h = home_number(p, s);
      if (!id || (p - LAND < 3 && s > 3) || !alive(h)) continue;
      if (h == t->home) at = n;
      all[n] = (Item){ id, h, p, 0 }; n++; } }
  if (n) { t->list = grid(t->layer, 0, 0, 0, n, all); (*(u8 **)(t->list + 0x11C))[0x28] &= ~8;   /* this kind of list is for up to three; now for one */
    if (at) grid_at(t->list, at); show(t, PICK); }
  else { t->list = box(t->layer, 0, 0, 1, NOBODY); show(t, MESSAGE); }
  give_back(all);
}
PART static void close(Screen *t) { movie_off(t->movie); destroy(t->layer); }
PART static void open(Screen *t, int pictures) { t->layer = new_layer(pictures, 15, 5, 15, 0); t->movie = movie_on(t->layer); }
/* as BREED, but with as many pictures as the game takes for its own long lists of Tamas: BREED only ever has four people */
PART int swap_init(void) {
  int r = old_init(); Screen *t = SCREEN;
  close(t); open(t, 70);
  return r;
}
PART static const Item *chosen(Screen *t) { u8 *g = *(u8 **)(t->list + 0x11C); return (const Item *)(g + 0x2C) + *(s16 *)(g + 6); }

AT(swap_step) int swap_step(void) {
  Screen *t = SCREEN;
  if (waiting(t)) return t->done;
  if (t->flags & 1) switch (t->state) {
  case START: if ((SW(0x128) >> 2 & 7) != ADULT) { go_on(t, STAY); break; }
  /* fall through */
  case LIST: clear(t); open_list(t); break;
  case PICK: { const Item *i = chosen(t); t->home = i->home; t->place = i->place;
    if (grid_done(t->list, &t->reply)) fade_to(t, t->reply < 0 ? STAY : QUESTION); break; }
  case QUESTION: clear(t); t->list = ask(t->layer, 0, 0, THIS_TAMA, 2); ask_ready(t->list, 0); show(t, REPLY); break;
  case REPLY: if (answer(t->list, &t->reply)) fade_to(t, t->reply ? LIST : TRADE); break;
  case TRADE: clear(t); close(t);                                /* copying needs the memory of the pictures */
    copy(SPARE, MAIN);
    if (same(SPARE, MAIN)) { copy_card(SPARE, t->home); JOURNAL = NOTE << 16 | own_home(t->place) << 8 | t->home; save_one(1); trade(JOURNAL); }
    open(t, 4); next(HOME); go_on(t, STAY); break;
  case MESSAGE: if (box_done(t->list)) fade_to(t, STAY); break;
  default: FN(0x1004E8E4, void, void)();                         /* the game's own way out */
  }
  update(t->layer, &t->time);
  return t->done;
}
/* the list of NEW TAMA: text, screen */
const struct { u32 word, scene, flags; } swap_menu[3] __attribute__((section(".at.swap_step.words"))) = { { 0x18, 0x45, 0 }, { 0x19, 0x46, 0 }, { 0x7F08, 0x18, 0 } };
/* in the letters of the game: SWAP; NOBODY / HERE YET! */
static const u16 WORDS[2][18] __attribute__((section(".at.swap_step.words"))) = { { 0x150, 0x154, 0x13E, 0x14D }, { 0x14B, 0x14C, 0x13F, 0x14C, 0x141, 0x156, 0xF000, 0x145, 0x142, 0x14F, 0x142, 0x131, 0x156, 0x142, 0x151, 0x172 } };
PART const u16 *swap_word(int number) { return WORDS[number - 0x7F08]; }
PART static void line(int y, int colour, int number) {
  char b[20]; const u16 *s = text(number, 2); int i = 0;
  for (; i < 19 && s[i]; i++) { int c = s[i] - 0x13E; b[i] = (u32)c < 26 ? 'A' + c : (u32)(c + 12) < 10 ? '0' + c + 12 : ' '; }
  b[i] = 0; write(64, y, colour, 1, b);
}
PART void swap_draw(void) {
  Screen *t = SCREEN; render(t->layer);
  if (!t->list || !t->home || (t->state != PICK && t->state != REPLY && t->state != QUESTION)) return;
  line(120, 7, person(*(volatile u16 *)(homes_address(t->home) + 0x10A))[2]);
}
