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
find_text:                      @ +96: the game's search for a text (r0, language r1): 0x7F00-0x7F01 are new names
  sub.w r12,r0,#0x7F00
  cmp r12,#2
  bhs 1f
  subs r1,#1
  add.w r1,r12,r1,lsl #1
  ldr r0,=names
  ldr r0,[r0]
  ldr.w r0,[r0,r1,lsl #2]
  bx lr
1: push {r7,lr}
  sub sp,#0x10
  ldr r12,=0x10064EDD
  bx r12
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
