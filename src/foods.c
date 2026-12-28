/* Tamagotchi Paradise Ultimate: every classic field has the foods of its own edition.
 *   hunting   the builder gives each field its own row (build.cjs, list l5)
 *   cooking   in a field, New Tama's four recipes are the field's four
 *   shop      in a field, the field's four dishes are sold in place of New Tama's four
 *   growing   the field families only care about their own three kinds of food, as in their own edition */
#include "game.h"
enum { RECIPES = 0x10094614, MINE = 4, SOLD = 2, RANK = 3, BUY = 0 };
typedef struct { u16 dish, from; } recipe;
typedef struct { u16 v[23]; } item;                              /* 0 number, 11 kind of thing, 14 kind of food, 16 shop level, 22 flags */
/* Land, Water, Sky, Jade Forest, Tropical, Glacier: dish, and the food that it takes three of */
static const recipe DISH[6][4] = {
  { { 5021, 5004 }, { 5022, 5005 }, { 5023, 5006 }, { 5024, 5008 } }, { { 5025, 5009 }, { 5026, 5010 }, { 5027, 5012 }, { 5028, 5014 } },
  { { 5029, 5016 }, { 5030, 5018 }, { 5031, 5019 }, { 5032, 5020 } }, { { 5062, 5056 }, { 5063, 5058 }, { 5064, 5059 }, { 5065, 5061 } },
  { { 5072, 5067 }, { 5073, 5068 }, { 5074, 5069 }, { 5075, 5070 } }, { { 5082, 5076 }, { 5083, 5079 }, { 5084, 5080 }, { 5085, 5081 } } };
/* foods that Neon moved to New Tama's kinds 22-24, with the kind that they have in the Water edition */
static const u16 OLD_KIND[][2] = { { 5003, 1 }, { 5006, 2 }, { 5023, 2 }, { 5009, 4 }, { 5010, 4 }, { 5025, 4 }, { 5026, 4 }, { 5015, 7 }, { 5020, 9 }, { 5032, 9 } };

/* the list in which the game looks up recipe number i (0-11) */
const recipe *recipe_list(int i) {
  const recipe *own = (const recipe *)RECIPES; int f = field();
  return f >= 0 && i >= MINE && i < MINE + 4 ? DISH[f] - MINE : own;
}
static int dish_of(const recipe *list, u32 number) { for (int i = 0; i < 4; i++) if (list[i].dish == number) return 1; return 0; }

/* is this thing on the shelf? (what the list is for, kind of thing, the thing) */
u32 on_shelf(u32 what, u32 kind, const item *it) {
  int f = field(); item copy;
  if ((u8)what == BUY && f >= 0) {
    if (dish_of(DISH[f], it->v[0])) { for (int i = 0; i < 23; i++) ((volatile u16 *)copy.v)[i] = it->v[i]; copy.v[22] |= SOLD; copy.v[16] = RANK; it = &copy; }
    else if (dish_of((const recipe *)RECIPES + MINE, it->v[0])) return 0;
  }
  return FN(0x1007D268, u32, u32, u32, const item *)(what, kind, it);
}

/* what kind a food (1-27) is for a family: Land, Water and Sky know the foods as in their own edition */
u32 food_kind(u32 family, u32 kind, u32 number) {
  if (family - 1 < 3) for (u32 i = 0; i < sizeof OLD_KIND / sizeof *OLD_KIND; i++) if (OLD_KIND[i][0] == number) return OLD_KIND[i][1];
  return kind;
}
