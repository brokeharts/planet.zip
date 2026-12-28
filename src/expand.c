/* Tamagotchi Paradise Ultimate: "Expansion" for Jade Forest, Tropical and Glacier.
 * In their own edition these three fields have a second area that the Lab shop sells, like the three planets here.
 * The shop gets three more cards; every place has its own expansion. Land, Water and Sky never had one. */
#include "game.h"
#define PLANETS   SETTINGS[0x85]                                 /* the game's own: one bit for each planet */
#define FIELDS    SETTINGS[0xF06]                                /* 0xA0 + one bit each for Jade Forest, Tropical, Glacier; anything else: none */
#define game_name FN(0x1000B6E4, const void *, int)              /* the name of a planet */
#define text      FN(0x10064EB8, const void *, int)
enum { FIRST = 6, CARDS = 6 };                                    /* cards: 0-2 the planets, 3-5 the fields 6-8 */

static u32 fields(void) { u32 b = FIELDS; return (b & 0xF8) == 0xA0 ? b & 7 : 0; }
static int owned(u32 place) { return place < 3 ? PLANETS >> place & 1 : place >= FIRST && place < PLACES ? fields() >> (place - FIRST) & 1 : 0; }

/* has the place that is on the screen a second area? For New Tama: the field that is home or that is being looked at */
int expanded(int planet) { return owned(place_shown(planet)); }

/* the shop */
int card_owned(int card) { return owned(card < 3 ? card : card + FIRST - 3); }
void card_buy(int card) { if (card < 3) PLANETS |= 1 << card; else if (card < CARDS) FIELDS = 0xA0 | fields() | 1 << (card - 3); }
const void *card_name(int card) { return card < 3 ? game_name(card) : text(card == 3 ? 0x7F00 : card == 4 ? 0x7F01 : 0x4A); }
