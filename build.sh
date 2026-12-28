#!/bin/sh
# Compiles the added program for its fixed address. Needs clang, ld.lld, llvm-objcopy. "node build.cjs OUT.bin" calls this.
set -e
cd "$(dirname "$0")"; mkdir -p out; T=$(mktemp -d)
A="clang --target=thumbv7m-none-eabi -mcpu=cortex-m3 -mthumb -ffreestanding -nostdlib -Oz -Wall -fno-common"
$A -c src/entry.S -o $T/entry.o; $A -c src/book.c -o $T/book.o; $A -c src/grow.c -o $T/grow.o; $A -c src/expand.c -o $T/expand.o; $A -c src/foods.c -o $T/foods.o; $A -c src/tester.c -o $T/tester.o
echo 'SECTIONS { . = BASE; .text : { *(.text.entry) *(.text*) *(.rodata*) } .bad : { *(.data*) *(.bss*) } ASSERT(SIZEOF(.bad) == 0, "no RAM") /DISCARD/ : { *(.ARM*) *(.comment) } }' > $T/l.ld
ld.lld -T $T/l.ld --defsym=BASE=$1 -e _start $T/entry.o $T/book.o $T/grow.o $T/expand.o $T/foods.o $T/tester.o -o out/helper.elf
llvm-objcopy -O binary out/helper.elf out/helper.bin
llvm-nm out/helper.elf | cut -d' ' -f1,3 > out/helper.sym
rm -r $T
