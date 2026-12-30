@ Program added to the game. Fixed order: the builder uses the offsets in ENTRY (build.cjs).
.syntax unified
.thumb
.section .text.entry,"ax"
.global _start
.thumb_func
_start:                         @ +0: the game stores a new planet (r0)
  push {r0-r3,r12,lr}
  bl set_planet
  pop {r0-r3,r12,pc}
.balign 4
.org 12
.thumb_func
after_load:                     @ +12: also does the instructions it stands on
  push {r1-r3,r12,lr}
  bl check_place
  pop {r1-r3,r12,lr}
  movw r0,#0x294
  movt r0,#0x1800
  bx lr
.balign 4
.org 36
  b.w book_cursor               @ +36: the map's buttons
  b.w scenery                   @ +40
  b.w map_update                @ +44
  b.w map_draw                  @ +48
  b.w map_end                   @ +52
.thumb_func
find_item:                      @ +56: the game's search for an item (r0): 0x7F00-0x7F06 are the fields
  sub.w r12,r0,#0x7F00
  cmp r12,#7
  bhs 1f
  ldr r1,=records
  ldr r1,[r1]
  movs r0,#46
  mla r0,r12,r0,r1
  bx lr
1: push {r7,lr}
  sub sp,#0x18
  ldr r12,=0x10023C61
  bx r12
.balign 4
.org 96
.thumb_func
find_text:                      @ +96: the game's search for a text (r0, language r1): 0x7F00-0x7F07 are new names, 0x7F08 and 0x7F09 words of SWAP (src/swap.c)
  sub.w r12,r0,#0x7F00
  cmp r12,#8
  bhs 2f
  subs r1,#1
  add.w r1,r12,r1,lsl #3
  ldr r0,=names
  ldr r0,[r0]
  ldr.w r0,[r0,r1,lsl #2]
  bx lr
2: cmp r12,#10
  bhs 1f
  b.w swap_word
1: push {r7,lr}
  sub sp,#0x10
  ldr r12,=0x10064EDD
  bx r12
@ the cup of a mission -> r1, for the page of a mission (r12: its memory) and for a mission that was just cleared
.global cup_shown, cup_cleared
.thumb_func
cup_cleared:
  ldr r1,[sp,#0xD4]
  b 1f
.thumb_func
cup_shown:
  ldrh.w r1,[r12,#0x6C]
1: push {r0,lr}
  ldr r0,=missions
  ldr r0,[r0]
  add.w r0,r0,#224              @ behind goal, text, points
  ldrh.w r1,[r0,r1,lsl #1]
  pop {r0,pc}
.global kid_line, partner_line
.thumb_func
kid_line:                       @ r1: place -> r0: kid
  mov r0,r1
  b.w kid_of
.thumb_func
partner_line:                   @ r1: planet; the game's table is at sp+0x144
  mov r0,r1
  add r1,sp,#0x144
  b.w first_partner
@ which row of the walking table: the scenes keep the planet, the table has a row for each place
.macro row name, base, offset
.global \name
.thumb_func
\name:
  push {r1,lr}
  ldrsb.w r0,[\base,#\offset]
  bl place_shown
  pop {r1,pc}
.endm
row row_home, r1, 0x178
row row_second, r1, 0x17c
row row_visit, r1, 0x174
row row_map, r1, 0x50
.global row_step
.thumb_func
row_step:
  push {r1,lr}
  ldrsb.w r0,[sp,#0x47]         @ 0x3f before the push
  bl place_shown
  pop {r1,pc}
@ a food is noted: r0 family, r1 kind; the food is at sp+0x5c, its kind at sp+0x58
.global food_check
.thumb_func
food_check:
  push {r4,lr}
  mov r4,r0
  ldr r2,[sp,#0x64]
  ldrh r2,[r2]
  bl food_kind
  str r0,[sp,#0x60]
  mov r1,r0
  mov r0,r4
  bl food_rejected
  pop {r4,pc}
@ in place of loading the address of the recipes into r0; r1: number of the recipe
.global recipes_at
.thumb_func
recipes_at:
  push {r1-r3,lr}
  mov r0,r1
  bl recipe_list
  pop {r1-r3,pc}
@ the game found a character's record (at sp+8 before the call) and keeps it at sp+0x14. In the file the kids and teens of the fields
@ have the numbers 195-224 for their figure, because ParaLab wants them without a gap; there the game has others, so it gets a copy.
.global own_figure
.thumb_func
own_figure:
  ldr r0,[sp,#8]
  ldrh r1,[r0]
  movw r2,#9000
  cmp r1,r2
  bhs 1f
  ldrh r1,[r0,#2]
  subs r1,#195
  cmp r1,#30
  bhs 1f
  ldr r0,=figures
  ldr r0,[r0]
  movs r2,#30
  mla r0,r1,r2,r0
1: str r0,[sp,#0x14]
  bx lr
.global find_movie, movie_length
.thumb_func
find_movie:                     @ r0: movie -> its place; the new ones follow after the game's 3240
  uxth r1,r0
  subw r1,r1,#3240
  ldr r2,=movies
  ldr r3,[r2,#4]
  cmp r1,r3
  bhs 1f
  ldr r2,[r2]
  ldr.w r0,[r2,r1,lsl #2]
  bx lr
1: push {r7,lr}
  sub sp,#0x10
  ldr r12,=0x10023A09
  bx r12
.thumb_func
movie_length:                   @ r0: movie -> how many numbers it has
  uxth r1,r0
  subw r1,r1,#3240
  ldr r2,=movies
  ldr r3,[r2,#4]
  cmp r1,r3
  bhs 1f
  ldr r2,[r2]
  add.w r2,r2,r1,lsl #2
  ldr r0,[r2,#4]
  ldr r1,[r2]
  subs r0,r0,r1
  lsrs r0,r0,#1
  bx lr
1: push {r7,lr}
  sub sp,#8
  ldr r12,=0x10023A49
  bx r12
@ the end of a routine that asks for the list of residents: r1 instead of PLANET's own list; keeps r0
.global list_here
.thumb_func
list_here:
  push {r0,lr}
  ldr r1,=0x18000497            @ PLANET
  ldrb r0,[r1]
  bl list_shown
  mov r1,r0
  pop {r0,pc}
@ r1: number of a downloaded Lab item (0-31) -> r0: its place in the flash. 0-3 are where the game had them,
@ the others at the end of the chip: their old places are homes now (homes.c). Keeps r1.
.global item_at
.thumb_func
item_at:
  ldr r0,=0x60DAE000
  cmp r1,#4
  it hs
  ldrhs r0,=0x60F6E000
  add.w r0,r0,r1,lsl #14
  bx lr
.global start_trip
.thumb_func
start_trip:                     @ into the middle of map_cursor, with its stack
  push {r4,lr}
  sub sp,#0x38
  str r0,[sp,#0x34]
  ldr r12,=0x1000AC65
  bx r12
.ltorg
.section .rodata.book,"a"
.balign 4
.global data
data: .word 0,0,0               @ list of sceneries, items for the picker, pin
records: .word 0
names: .word 0
movies: .word 0,0              @ list of places, how many
.global spots
spots: .word 0                  @ 24 numbers for each of the nine places
.global figures
figures: .word 0                @ records of the kids and teens with the figure numbers that the game uses
.global missions
missions: .word 0               @ the four lists of the missions: goal, text, points, cup

.global file_cursor
.thumb_func
file_cursor:                    @ the Tama File's cursor (r1: its memory -> picture): one of three rows, the place is 0-8
  ldr r1,[r1,#0x5c]
1: cmp r1,#3
  blt 2f
  subs r1,#3
  b 1b
2: add.w r1,r1,#0x268
  bx lr
