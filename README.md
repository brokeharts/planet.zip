# Tamagotchi Paradise Ultimate

Builds one game for the regular Tamagotchi Paradise from the owner's own three dumps (Neon Planets, Water, Glacier):
the three Neon planets plus the six classic fields, chosen from New Tama on the galaxy map.

**This repository holds only our own code. It never contains game files, dumps or finished ROMs** (see `.gitignore`).

Status: version 2 is installed on a real Tamagotchi Paradise (Neon Planets), where its self test says ALL OK. Version 3 added the ParaLab menu fit,
version 4 (this one) homes for the residents of every field; both have run in the simulator so far.

## Build

1. Put the three dumps in `roms/` as `neon.bin`, `water.bin`, `glacier.bin` (16 MB each).

   | file | sha256 starts with |
   |---|---|
   | neon.bin | `a3c3ac12a659` |
   | water.bin | `4b03e9c2553b` |
   | glacier.bin | `9bad656b76c4` |

2. Get ParaLab v0.3.37 (github.com/x43x61x69/ParaLab, commit `e1b3a44`) and set `PARALAB=/path/to/ParaLab/src/`.
3. Install clang, lld, llvm and Node. Then `node build.cjs out/ultimate.bin` and `node check.cjs out/ultimate.bin`.

A correct build of this version has sha256 `76f9e43dd08642da117d05e1e3253b504f86392b61ca6837f59cdc81c62c547b`.

## Expansions

The Tamagotchi Lab shop's EXPANSION sells six cards for 10000 Gotchi points each: the three planets as in the original,
plus Jade Forest, Tropical and Ice (Glacier). A bought field has its second area; button C walks there and back, at home and on a visit.
Land, Water and Sky have no expansion in the original game either. What is owned is kept in the save at settings + 0xF06.

## Residents

A grown-up that is released (or that leaves after breeding) moves to the place of its own family. Every place has homes of its own:
eight each on the three planets, in Jade Forest, Tropical and Ice, four each in Land, Water and Sky (which have no second area). That makes 60.
When a place is full, only the one of that place who came first makes room, as in the original.

- The planets' 24 homes and their lists are exactly the original ones.
- The fields' 36 homes are numbers 128-163 (characters 60400-60435, figures 348-383), in the flash at 0xDBE000-0xE4DFFF.
  The lists are in the settings: +0xFA0 mark, +0xFA4 place of the last move, +0xFA8 four bytes for each field.
- That part of the flash used to hold downloaded Lab items 5-40. There is room for 32 now: 1-4 where they were, 5-32 at 0xF7E000-0xFEDFFF.
  **Do not use a program that writes Lab items to the old places.** ParaLab 0.3.37 sees that this ROM is different and refuses.
- ParaLab's "keep saves" keeps the flash up to 0xEFFFFF: all homes stay, but installing any ROM removes Lab items 5-32 (the game then takes them off its list).

## Foods

Every classic field has the foods of its own edition; the three planets are exactly as in Neon Planets.

- **Hunting** gives the field's own eight finds. They count as New Tama's finds in the list of 18.
- **Shop and cooking**: the field's four dishes stand in for New Tama's four. The other eight stay.
- **Growing**: a kid of a field only cares about its field's three kinds of food, sorted as in its own edition.

| field | first kind | second kind | third kind |
|---|---|---|---|
| Land | meat | plants | bugs |
| Water | seafood | seaweed | plankton |
| Sky | chicken | flowers | fruit |
| Jade Forest | pork | bamboo and leaves | persimmon and pomegranate |
| Tropical | tropical meat | fruit | bugs |
| Glacier | frozen and canned meat | fish roe | beet and berries |

## Self test

On the galaxy map (Galaxy > PLANET) hold **A** for four seconds. The screen that opens

- reads the whole game memory (the program, then pictures and sounds) and compares it with two sums stored by the builder,
- looks whether the save has a good copy, and shows the battery voltage,
- marks A, B, C, the dial (both ways) and the dial push as they arrive.

Everything green gives "ALL OK!". A damaged part gives a red ERROR and a number. The test only reads, it never writes.
C twice, or a minute without a button, leaves it. It uses the place of a developer's screen (number 21) that the game never opens.

With ParaLab's menu built in, the game is no longer the builder's: the lines then say EDITED and the result OK WITH PARALAB. That is no error.

## ParaLab's menu

ParaLab 0.3.37 can build its menu into this ROM, with every option except "Three save slots": its place is taken by our pictures
("the reserved Neon save area is in use"). ParaLab counts the figures from 27 on without a gap, so the kids and teens of the fields have the
numbers 195-224 in the file. In the game those numbers belong to others, so the game reads these records from a copy with the real numbers
(`own_figure` in `src/entry.S`).

Known limit: the small character preview in the menu's TAMA editor shows noise or NO CHARACTER DATA, because the menu does not read the LZ4 form of our
pictures. Names, points, items and the switches work.

## Playdates with older editions (known limit, read from the programs, not tried)

A playdate sends the pictures of the Tama as they are stored. Ours are packed as LZ4 to make room. Neon Planets can unpack that, the earlier editions
(checked: Water and Glacier) have no code for it, so there the visiting Tama probably looks scrambled.

## Parts

| path | what |
|---|---|
| `build.cjs`, `build.sh`, `src/cards.cjs` | the builder |
| `src/entry.S`, `src/game.h`, `src/book.c`, `src/grow.c`, `src/expand.c`, `src/foods.c`, `src/homes.c`, `src/tester.c` | the small program added to the game |
| `check.cjs` | compares every picture and movie in a built ROM with the originals |
| `tests/` | logic tests (`*_test.py`) and simulator tests (`full.sh` runs all of those) |
| `simulator/` | the test runner for the capybara emulator |

## Simulator

`tests/` expects this layout in one work folder: `ult/` (the files of `tests/`, plus `roms/` and `up_ParaLab/`) and
`headless/` with `Cargo.toml`, `src/lib.rs`, `examples/para.rs` from `simulator/`, and `src/emulator/`, `src/touches.rs`
from github.com/infinition/capybara (commit `071802b`). Compile with `cargo build --release --example para`.
The scripts contain the absolute path of the work folder (`go.sh`, `build.cjs`); change it to yours.
The logic tests also need `low.bin` (first 64 KB of memory of the running game, read with the simulator's `?ADDRESS`)
and the memory snapshots made by `dump_ram.py`.

`tester.py` and `tester2.py` run the self test, also on damaged copies of the ROM. `menu.cjs` tries every option of ParaLab's menu,
`plab.cjs` does it with ParaLab's own app in a browser, `withmenu.py` compares the game with and without the menu.

The residents: `homes_bench.py A|B|C` and `items_bench.py n|o` run the functions alone (A compares the planets with the original game),
`full60.py` shows all 60 homes full, `move60.py` plays releases and breeding, `visit60.py` looks at one place from another,
`after.py` starts an installed device, one with the power cut during a move-in, and the original game with this save.

Before an install: `tests/install.cjs ROM DEVICE OUT` runs ParaLab's own write (keep saves) on a pretend device, also with the power cut at
many moments; `boot_installed.py` and `boot_back.py` start the result, and the original game after going back; `allscr.py` opens
all 131 screens in every place and presses random buttons (screen 124 stops in the original game too when it is opened this way).

## Thanks

ParaLab, capybara, and the fan who first showed a combined Paradise.
