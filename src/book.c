/* planet.zip: choosing a field of New Tama.
 * On the galaxy map (Galaxy > PLANET) choosing New Tama opens a picker with New Tama itself and the six classic fields.
 * It is the game's own picker, the one that TRAVEL uses: same card, name strip, arrows, sliding, fades and sounds.
 * A or the dial: next. B or dial push: go. C: back to the map. The trip itself, and Cosmic and Tama, stay the game's own. */
#include "game.h"
#define released  FN(0x10006328, int, int)                       /* buttons: 1 A, 2 B, 4 C, 8 dial pushed */
#define holding   FN(0x100065D0, int, int)
#define next      FN(0x10002A5C, void, int)                      /* the screen that follows */
#define go_on     FN(0x1006847C, void, void *, int)              /* 0x7FE0: fade out and leave */
#define on_event  FN(0x10009D7C, void, void *, void *)
#define sound     FN(0x10025918, void, int)
#define fade      FN(0x1007AE38, void, int, int, int, int, int)
#define fading    FN(0x1007AEB4, int, void)
#define new_layer FN(0x1000A4D4, void *, int, int, int, int, int)
#define update    FN(0x1000A5E4, void, void *, void *)
#define render    FN(0x1000A5A4, void, void *)
#define destroy   FN(0x1000A76C, void, void *)
#define show      FN(0x1007ECA0, u32 *, void *, void *, int, int, int)
#define find      FN(0x1000A70C, void *, void *, int)
#define removeObj FN(0x1000A7B4, void, void *, void *)
#define gallery   FN(0x1002D2A0, u8 *, void *, void *, int, int, int, const void *, int, int)
#define finished  FN(0x1002D5AC, int, void *, s16 *)             /* true after B or C; the number, or -1 for C */
#define map_cursor FN(0x1000AB38, int, void *, int)              /* the map's own buttons */
#define save      FN(0x10093770, void, int)                      /* the game's own autosave, as it does when a menu opens */
#define SCENE     (*(volatile u16 *)0x1800136C)
#define ON_MAP    ((SCENE | 1) == 0x8B)                         /* screens 0x8A, the galaxy map, and 0x8B, the arrival */
#define SCREEN    (*(u8 **)0x18013968)
enum { FIELDS = 7, ID_PIN = 0x59F, WAIT = 0x3332, SECOND_AREA = 0x21, TESTER = 0x15, HOLD = 4 << 16 };
extern const struct { u32 sceneries; const u32 *items; u32 pin; } data;   /* filled by the builder */
extern void swap_check(void);
extern int start_trip(void *obj);                                /* the part of map_cursor behind "B was pressed" */

/* 16 more bytes at the end of the map's own memory; the game clears them */
typedef struct { void *layer; u8 *list; enum { CLOSED, OPENING, OPEN, LEAVING, GOING } state; s32 held; } Book;
#define BOOK ((Book *)(SCREEN + 0x120))

static u32 place_of(u32 card) { return card ? card + 2 : NEW_TAMA; }
static int home(void) { return PLANET != NEW_TAMA ? -1 : PLACE > 2 && PLACE < 9 ? PLACE - 2 : 0; }
static void fade_out(void) { fade(0, 0, 1, 4, 0); }
static void fade_in(void) { fade(0, 32, 0, 4, 0); }

/* the pin on the card of the field where the Tamagotchi lives, while that card stands still */
static void pin(Book *b) {
  u8 *s = *(u8 **)(b->list + 0x11C); int want = !(s[0x24] & 1) && *(s32 *)(s + 0xC) == home(); void *o = find(b->layer, ID_PIN);
  if (want && !o) { u32 *n = show(b->layer, 0, data.pin, ID_PIN, 0); if (n) *n |= 3u << 30; }
  if (!want && o) removeObj(b->layer, o);
}

/* takes the place of map_cursor: called for every frame of the map */
int book_cursor(void *obj, int event) {
  u8 *scr = SCREEN; Book *b = BOOK; s32 now = *(s32 *)(scr + 0x20), *last = (s32 *)(scr + 0x100); s16 card;
  if (event != 8) return map_cursor(obj, event);
  if (b->state == CLOSED) {
    CHOSEN = 0;
    if (released(1)) b->held = now;
    if (!holding(1)) b->held = 0;
    if (b->held && now - b->held > HOLD && SCENE == 0x8A) {      /* A held: the self test (src/tester.c); the map ends as it does for C */
      *(volatile u8 *)0x18001316 |= 8; next(TESTER); sound(1); on_event(obj, 0); go_on(scr, 0x7FE0); return 0;
    }
    if (now - *last <= WAIT || !(released(2) || released(8)) || scr[0x55 + (signed char)scr[0x50]] != NEW_TAMA) return map_cursor(obj, event);
    sound(1); fade_out(); b->state = OPENING; return 0;
  }
  if (fading()) return 0;
  switch (b->state) {
  case OPENING:
    b->layer = new_layer(10, 4, 4, 4, 0);                       /* 10 pictures, 4 of them may move: the map leaves 9 KB of memory free */
    b->list = gallery(b->layer, 0, 3, 0, FIELDS, data.items, home() < 0 ? 0 : home(), 2);
    fade_in(); b->state = OPEN; break;
  case OPEN:
    if (finished(b->list, &card)) { if (card >= 0) CHOSEN = place_of(card); b->state = card < 0 ? LEAVING : GOING; fade_out(); }
    else pin(b);
    break;
  default: {
    int go = b->state == GOING;
    destroy(b->layer); b->layer = 0; b->state = CLOSED; *last = now; fade_in();
    if (go) return start_trip(obj); }
  }
  return 0;
}

/* the map's own update, drawing and end, with the picker's pictures next to the map's */
void map_update(void *layer, void *time) { update(layer, time); if (BOOK->layer) update(BOOK->layer, time); }
void map_draw(void *layer) { render(BOOK->layer ? BOOK->layer : layer); }
void map_end(void *layer) { if (BOOK->layer) { destroy(BOOK->layer); BOOK->layer = 0; } destroy(layer); }

/* the game sets the planet: the place follows. New Tama again without the picker (or an egg of a field's own family, see
 * home_planet): the place stays. The clocks "seconds spent here" that decide about growing start again in every new place,
 * as the game does it for planets. */
void set_planet(u32 planet) {
  u32 chosen = CHOSEN, was = PLACE;
  PLANET = planet; CHOSEN = 0;
  if (planet == NEW_TAMA && chosen && ON_MAP) { PLACE = chosen; save(1); }
  else if (planet != NEW_TAMA || was < LAND || was >= PLACES) PLACE = planet;
  if (PLACE != was) for (int i = 0x15E; i < 0x164; i++) SETTINGS[i] = 0;
}

/* the spots for facilities: the game reads this copy of its table (three planets, 24 numbers each). New Tama's row follows the field that is home or looked at. */
extern const u16 *const spots;
BEHIND(toy_get) static void copy_spots(void) {
  u32 field = place_shown(NEW_TAMA);
  for (int p = 0; p < 3; p++) for (int i = 0; i < 24; i++) SPOTS[24 * p + i] = spots[24 * (p == NEW_TAMA ? field : (u32)p) + i];
}

/* after the save was loaded: 3-8 only belong to New Tama, anything else becomes the planet */
void check_place(void) {
  u32 p = PLACE; CHOSEN = 0;
  if (PLANET != NEW_TAMA || p < 3 || p > 8) PLACE = PLANET;
  field_data(); swap_check(); copy_spots();
}

/* New Tama looks like the field chosen for this trip, otherwise like the field that is home.
 * As in the original, babies and kids move (UFO); teens and adults look around, also in the second area, and go home. */
u32 place_shown(u32 planet) {
  if (!ON_MAP && SCENE != SECOND_AREA) CHOSEN = 0;
  if (planet != NEW_TAMA) return planet;
  return CHOSEN && CHOSEN < PLACES ? CHOSEN : PLANET == NEW_TAMA && PLACE >= LAND && PLACE < PLACES ? PLACE : planet;
}
/* the game's one lookup of a place's scenery (planet, 0: the field, 1: its second area) */
u32 scenery(u32 planet, u32 view) {
  copy_spots();
  return data.sceneries + (place_shown((u8)planet) << 6) + ((u8)view << 5);
}
