/* What both parts of the added program know about the game (Neon Planets, version of the user's ROM). */
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned int u32; typedef int s32; typedef short s16;
#define FN(at, ret, ...) ((ret(*)(__VA_ARGS__))((at) | 1))
#define SETTINGS  ((volatile u8 *)0x18000294)
#define PLANET    SETTINGS[0x203]                                /* 0 Cosmic, 1 New Tama, 2 Tama */
#define PLACE     SETTINGS[0xF04]                                /* the same, or 3-8: a field of New Tama (Land, Water, Sky, Jade Forest, Tropical, Glacier) */
#define CHOSEN    SETTINGS[0xF05]                                /* picked, until the game changes the planet */
#define SPOTS     ((volatile u16 *)(SETTINGS + 0xF10))            /* 72 numbers in the unused end of the settings */
enum { NEW_TAMA = 1, LAND = 3, PLACES = 9 };
extern int field(void);                                           /* number of the field that is home (0-5), or -1 on a planet */
extern u32 place_shown(u32 planet);                               /* planet 0-2 -> place 0-8: what New Tama looks like now */
extern u32 own_planet(u32 family);                               /* the planet of a family */
#define AT(name) __attribute__((section(".at." #name), used))     /* takes the place of the game's own function, see build.sh */
#define BEHIND(name) __attribute__((section(".at." #name ".more"), used, noinline))   /* a helper in the room that is left behind it */
/* what the game's save does not have for the fields (3-8), in the unused part of the settings */
typedef struct { u8 next : 4, last : 4, mask, shown, pad; } List; /* who lives in the homes of a place, see homes.c */
typedef struct { u32 magic; List glacier; u32 file[2][6]; u16 toys[6][2][6]; } Fields;
extern volatile Fields *field_data(void);
extern void file_add(u32 id);                                     /* this character is known in the Tama File */
