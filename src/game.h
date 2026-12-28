/* What both parts of the added program know about the game (Neon Planets, version of the user's ROM). */
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned int u32; typedef int s32; typedef short s16;
#define FN(at, ret, ...) ((ret(*)(__VA_ARGS__))((at) | 1))
#define SETTINGS  ((volatile u8 *)0x18000294)
#define PLANET    SETTINGS[0x203]                                /* 0 Cosmic, 1 New Tama, 2 Tama */
#define PLACE     SETTINGS[0xF04]                                /* the same, or 3-8: a field of New Tama (Land, Water, Sky, Jade Forest, Tropical, Glacier) */
#define CHOSEN    SETTINGS[0xF05]                                /* picked, until the game changes the planet */
#define SPOTS     ((volatile u16 *)(SETTINGS + 0xF10))            /* 72 numbers in the unused end of the settings */
enum { NEW_TAMA = 1, LAND = 3, PLACES = 9 };
