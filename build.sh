#!/bin/sh
# Compiles the added program for its fixed address. Needs clang, ld.lld, llvm-objcopy. "node build.cjs OUT.bin" calls this.
set -e
cd "$(dirname "$0")"; mkdir -p out; T=$(mktemp -d)
A="clang --target=thumbv7m-none-eabi -mcpu=cortex-m3 -mthumb -ffreestanding -nostdlib -Oz -Wall -fno-common"
$A -c src/entry.S -o $T/entry.o; $A -c src/book.c -o $T/book.o; $A -c src/grow.c -o $T/grow.o; $A -c src/expand.c -o $T/expand.o; $A -c src/foods.c -o $T/foods.o; $A -c src/tester.c -o $T/tester.o; $A -c src/homes.c -o $T/homes.o
# functions that take the place of the game's own: name, address, room there
AT='latest 0x10019A20 92  count 0x10019A7C 84  id 0x10019AD0 76  move_in 0x10019E6C 204  check 0x10019F38 152  address 0x1001984C 60  size 0x10019888 60  figure 0x100198D4 48'
S=; set -- $1 $AT; B=$1; shift; while [ $# -gt 0 ]; do S="$S .at.$1 $2 : { *(.at.$1) } ASSERT(SIZEOF(.at.$1) <= $3, \"$1 is too long\")"; shift 3; done
echo "SECTIONS { $S"' . = BASE; .text : { *(.text.entry) *(.text*) *(.rodata*) } .bad : { *(.data*) *(.bss*) } ASSERT(SIZEOF(.bad) == 0, "no RAM") /DISCARD/ : { *(.ARM*) *(.comment) } }' > $T/l.ld
ld.lld -T $T/l.ld --defsym=BASE=$B -e _start $T/entry.o $T/book.o $T/grow.o $T/expand.o $T/foods.o $T/tester.o $T/homes.o -o out/helper.elf
llvm-objcopy -O binary -j .text out/helper.elf out/helper.bin
set -- $AT; : > out/at.txt; while [ $# -gt 0 ]; do llvm-objcopy -O binary -j .at.$1 out/helper.elf out/at.$1.bin; echo $1 $2 $3 >> out/at.txt; shift 3; done
llvm-nm out/helper.elf | cut -d' ' -f1,3 > out/helper.sym
rm -r $T
