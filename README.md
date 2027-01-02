# planet.zip

An unofficial fan project for the Tamagotchi Paradise. It is not made, supported or approved by Bandai; the names of its products only say what this works with.

Builds one game for the regular Tamagotchi Paradise (any edition) from the owner's own three dumps (Neon Planets, Water, Glacier):
the three Neon planets plus the six classic fields, chosen from New Tama on the galaxy map.

**This repository holds only our own code. It never contains game files, dumps or finished ROMs** (see `.gitignore`).

Works on any edition of the regular Tamagotchi Paradise (not the My Lab): the ROM is based on Neon Planets, so the toy becomes a Neon Planets with nine places.

Status: version 6.4 (on the website) runs on a real Glacier: SWAP keeps the age of every resident, and Tamas stay in the field where they live. Version 6.5 (this one) gives every resident its own cell.
For every new version, add it to `#news` ("what's new") in `docs/index.html`, newest on top. The Tama of 6.2 looked right on a visit to a real My Lab. Version 6.1 ran on Glacier and Land (self test ALL OK on both),
Water and Tropical (self test not run yet). Other editions have not been reported.
A new game has to reach level 4 before the galaxy map, and with it the self test, can be opened.

## Build

1. Put the three dumps in `roms/` as `neon.bin`, `water.bin`, `glacier.bin` (16 MB each).

   | file | sha256 starts with |
   |---|---|
   | neon.bin | `a3c3ac12a659` |
   | water.bin | `4b03e9c2553b` |
   | glacier.bin | `9bad656b76c4` |

2. Get ParaLab v0.3.37 (github.com/x43x61x69/ParaLab, commit `e1b3a44`) and set `PARALAB=/path/to/ParaLab/src/`.
3. Install clang, lld, llvm and Node. Then `node build.cjs out/planet-zip.bin` and `node check.cjs out/planet-zip.bin`.
4. For ParaLab's menu inside the game: `node menu.cjs out/planet-zip.bin out/planet-zip-menu.bin` (see below why not with ParaLab's own app).

A correct build of this version has sha256 `5aa809fdb3b2b555816abb6bbbbf7f465cf148c9dca1041e26b51e4a49e461bb`,
with the menu `b90aa926de98ef5aabc03eb1f396e801aaf887d63816481034c61ffa51f9a4a9`.

## Website

`docs/` is the website (GitHub Pages: branch `main`, folder `/docs`). It does the whole build in the visitor's browser, in workers; the game files are never sent anywhere.
`docs/builder.js` is made by `BUFFER=/path/to/node_modules node web/bundle.cjs out/planet-zip.bin` (npm package `buffer` 6.0.3) after a build. It holds our code, the compiled
program, the parts of ParaLab it needs, and check sums of the three games, but nothing out of the games. `web/shim.js` stands in for Node, `web/worker.js` checks files and builds.
The bundle is only written when it gives the same two ROMs as Node does. The page takes only the three exact games it was tested with (ParaLab's menu is taken out first), and throws
the result away when it is not the tested ROM bit for bit. The look (sky, egg, icons, ascii planets, windows) is drawn by `docs/art.js`. `tests/page.js` uses the page like a visitor. Tried in Chromium.

A new ParaLab version: `.github/workflows/paralab.yml` opens an issue. The parts we use must be compared and all menu tests run again before the version is changed.

## Expansions

The Tamagotchi Lab shop's EXPANSION sells six cards for 10000 Gotchi points each: the three planets as in the original,
plus Jade Forest, Tropical and Ice (Glacier). A bought field has its second area; button C walks there and back, at home and on a visit.
Land, Water and Sky have no expansion in the original game either. What is owned is kept in the save at settings + 0xF06.

## Residents

A grown-up that is released (or that leaves after breeding) stays in the place where it was living, since 6.4; the original asks for the planet of its family. Every place has homes of its own:
eight each on the three planets, in Jade Forest, Tropical and Ice, four each in Land, Water and Sky (which have no second area). That makes 60.
When a place is full, only the one of that place who came first makes room, as in the original.

- The planets' 24 homes and their lists are exactly the original ones.
- The fields' 36 homes are numbers 128-163 (characters 60400-60435, figures 348-383), in the flash at 0xDBE000-0xE4DFFF.
  The lists are in the settings: +0xFA0 mark, +0xFA4 place of the last move, +0xFA8 four bytes for each field (Glacier's at +0xE04).
- That part of the flash used to hold downloaded Lab items 5-40. There is room for 32 now: 1-4 where they were, 5-32 at 0xF7E000-0xFEDFFF.
  **Do not use a program that writes Lab items to the old places.** ParaLab 0.3.37 sees that this ROM is different and refuses.
- ParaLab's "keep saves" keeps the flash up to 0xEFFFFF: all homes stay, but installing any ROM removes Lab items 5-32 (the game then takes them off its list).

## Tama File

The Tama File has all nine places on three pages of the picker: the three planets, the old fields (LAND, WATER, SKY), the new fields (FOREST, TROPICAL, ICE).
Every field has 22 Tamas in the order of its own edition (kid, four teens, sixteen adults, the secret one), with its letter (L, W, S, F, T, I), its small planet
and its background. Growing up makes a Tama known, as in the original; NEW! stays until its page was opened. The planets' lists are not touched.

## Outdoor toys

The two areas with six spots of every place are lists in the save. The game has them for its three planets only, so up to version 4 a toy that was
put down in a field stood on New Tama instead. Now every field has its own. ParaLab's 1-SLOT TOYS works in all nine places like in the original:
four big toys instead of two.

## The fields' part of the save

`Fields` in `src/game.h`, at settings + 0xE00 (the original never uses 0xAD4-0xEFF): the mark `UTM5`, Glacier's list of residents, the Tama File (known, looked at),
the toys. It is made when a save without the mark is loaded. Version 4 had Glacier's list at +0xFBC, the byte where ParaLab keeps its switch AWAKE: switching AWAKE on
in version 4 damaged that list. Version 5 takes the list over, repairs it if that happened, and leaves the switch alone.
The current Tama and the residents of the fields are entered in the Tama File at the same moment.

## SWAP (new in version 6.3)

Lab, HELP, NEW TAMA has a third line, SWAP (`src/swap.c`): pick any resident of the fields as the main Tama. The game moves to the field where the picked one lives, and
the old main Tama stays in the field where it was living, whatever its family is (until 6.4 beta 2 it went to the field of its family). If that one is full, it gets the home of the picked one, so nobody disappears;
from then on it lives there.
Two Tamas of the same field trade homes, which always fits. When somebody leaves a field, its last resident moves into the empty home: the game wants the homes filled without gaps.
The picked one comes back fed and happy. The game knows the age of its own Tama only, so since 6.4 one byte for each home (settings + 0xEC8) remembers
the age of its resident (up to 254) from the day it moved in; ages lost with 6.3 are gone, and residents from before start at 3, the age at which a Tama normally grows up. Since 6.5 a card in the last 40 bytes of each home keeps what the cell shows
(settings + 0x12C-0x14C: care mistakes, food cells, cells of the fields, meals), the vitamin and the generation; the original has them for its own Tama only, in the 120 bytes that a new egg clears.
Residents from before have no card: their cell starts empty. Like the rest of NEW TAMA it is locked until the main Tama is grown up. Its code stands in the room of three developer screens (0x18-0x1A) that the game never opens.

The old main Tama is copied to the game's spare home first, then a note is written in the save (settings + 0xF08), then the records and the lists change. If the power goes in between,
the next start finds the note and finishes the trade. SWAP works on a real Glacier; the power cuts were tried in the simulator only: `tests/swap/` holds the scripts, with the power cut before, during and after every flash write
of a swap, and again during the repair.

## Saves

Only saves of Neon Planets (and of this ROM) fit. The other editions keep their saves in another place and another form: ParaLab refuses their save files, and stops an install
with "keep saves" on a device of another edition before it writes anything. The game itself does not accept such data either and starts its first-time setup, as Neon Planets does.
Switching from another edition therefore means a new game: make a full backup first and untick "Keep saves" in ParaLab. A rehearsal with ParaLab's own write code on pretend
Water and Glacier devices (also with the power cut at many moments) ends with exactly our ROM on the device.

The finished ROM holds no save (the one in `neon.bin` is left out): a new install starts with the language, the date and the birthday. "Keep saves" keeps the device's own save.

## Missions

The game has 22 missions, three of them "KINDS OF TAMAS ON ... PLANET" (sixteen grown-ups each). The field editions have the same for their fields, which Neon Planets
lost. They are back as missions 23-28 (LAND, WATER, SKY, FOREST, TROPICAL, ICE) with the texts of their own editions, a cup and 1000 points each.
They are counted from the Tama File; the flags are the free bits 22-27 of the game's own words. Missions 1-22 are not changed.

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
- shows the version of this ROM (V6.5) in its title,
- marks A, B, C, the dial (both ways) and the dial push as they arrive.

`docs/selftest.gif` shows how it is done (the map in it is our own drawing, the test screen comes from the simulator). Everything green gives "ALL OK!". A damaged part gives a red ERROR and a number. The test only reads, it never writes.
C twice, or a minute without a button, leaves it. It uses the place of a developer's screen (number 21) that the game never opens.

`menu.cjs` stores new sums, so the test also says ALL OK with that menu. When ParaLab's own app builds the menu in, the lines say EDITED and the result
OK WITH PARALAB. That is no error.

## ParaLab's menu

ParaLab 0.3.37 can build its menu into this ROM, with every option except "Three save slots": its place is taken by our pictures
("the reserved Neon save area is in use"). ParaLab counts the figures from 27 on without a gap, so the kids and teens of the fields have the
numbers 195-224 in the file. In the game those numbers belong to others, so the game reads these records from a copy with the real numbers
(`own_figure` in `src/entry.S`).

The menu reads the pictures of the Tamas and of most items only in packings that have a label or are not LZ4. Ours are LZ4 without a label (that is what
the game itself reads), so ParaLab's own menu would show noise there.
`menu.cjs` builds the menu in with the fix: 24 bytes more in the menu's program, two flags and the list of the preview pictures. The pictures in the ROM,
in the saves and in playdates stay as they are. It is made for v0.3.37 and stops with a message when ParaLab is another version.

ParaLab's app compares the menu in a ROM with its own and replaces a different one when it writes or saves the ROM. Up to version 6 that brought the
noise back. Since 6.1 one do-nothing instruction in the game's routine for looks (0x4903E, with the menu 0x49060) is written in another way. ParaLab then does not know the
routine, does not offer to build its TAMA editor in, and leaves the menu of `menu.cjs` alone. The other options can still be built in with ParaLab's app; for the TAMA editor use
`menu.cjs`. To change the options of a ROM that has the menu, start again from the ROM without it. `tests/kept.cjs ROM` says whether ParaLab would replace the menu.

Checked with the menu's own program: all 219 characters in four combinations of body, eyes and colour, and all 393 items look the same as in Neon Planets.
In the simulator the menu was opened in the game, changed the Tama, the planet and the Tama File, and the game went on with it.

## Playdates with a My Lab and older editions

A playdate sends the pictures of the Tama as they are stored. Ours are packed as LZ4 to make room. Only the program of Neon Planets can unpack that, so up to
version 6.1 a visiting Tama looked scrambled on a My Lab (reported by a player) and, by their programs, on Water and Glacier.

Version 6.2 packs the six pictures of the Tama as RLE while the visit is made (`src/send.c`), as the original game stores them. Tried so far in the simulator and on the
routine itself: 219 characters, each with its own eyes and with somebody else's: all 2628 pictures have the pixels and colours of 6.1, all check sums are right, everything
fits, and ParaLab's converter for the My Lab finds nothing to change. A visit from a real Paradise to a real My Lab looks right. Not tried with an older edition of the Paradise yet. The records of the residents (only eyes) stay below their 16 KB.
`tests/ghost62.py` makes the records, `tests/cmp62.cjs` and `tests/lab62.cjs` compare them, `tests/whole62.py` with `tests/rec62.cjs` does it in the whole game.

## Parts

| path | what |
|---|---|
| `build.cjs`, `build.sh`, `src/cards.cjs` | the builder |
| `src/entry.S`, `src/game.h`, `src/book.c`, `src/grow.c`, `src/expand.c`, `src/foods.c`, `src/homes.c`, `src/file.c`, `src/missions.c`, `src/tester.c`, `src/send.c` | the small program added to the game |
| `menu.cjs` | builds ParaLab's menu in, with right pictures |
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

The Tama File and the toys: `tf2.py`, `tf5.py`, `tf8.py`, `tf9.py`, `tfa.py`, `tfb.py`, `tfc.py` (all pages), `nam2.cjs` (names against the originals), `g6.py` (growing up), `toyb.py` (1500 random steps against
the original), `to3.py`, `to4.py`, `to5.py`, `to7.py` (toys on the screen, with ParaLab's switch). Genes: `genes.py` (mixes in the game's own test screen), `bake.py` with `bkc.cjs`
(the look of a child as it is stored, pixel by pixel against Neon Planets and Glacier), `inh.py` (what comes from which parent).

ParaLab's menu: `menu_orig.cjs` makes the originals with the unchanged menu, `menu_preview.py` and `menu_items.py` run the menu's drawing of all Tamas and items against them,
`menu_cells.cjs` looks whether any packed picture could be taken for another kind, `mo.py`, `mp4.py`, `mp5.py` walk through the menu in the game. Missions: `ms.py`, `ms1.py`, `ms2.py` (the six new
ones), `ms3.py` with `ms5.py` (the 22 of the game against the original, with counters around their goals),
`ms6.py` (the reward), `ms7.py` (all nine languages). `setup.py` plays the first start from switching on, `svx.cjs` and `oldsv.py` try saves of other editions. `selfd.py` runs the self test on both files and on damaged copies, `up6.py` upgrades full devices of versions 4 and 5, `mk6.py` plays at random with the menu in.

The residents: `homes_bench.py A|B|C|D` and `items_bench.py n|o` run the functions alone (A compares the planets with the original game, D takes over saves of version 4),
`full60.py` shows all 60 homes full, `move60.py` plays releases and breeding (`move61.py` also shows the Ice list), `visit60.py` looks at one place from another,
`v4.py make`, `install.cjs`, `v4.py start` upgrade a full device from version 4 to 5 (`awk.cjs` turns ParaLab's AWAKE on in its save), `after.py` starts an installed device, one with the power cut during a move-in, and the original game with this save.

Before an install: `tests/install.cjs ROM DEVICE OUT` runs ParaLab's own write (keep saves) on a pretend device, also with the power cut at
many moments; `boot_installed.py` and `boot_back.py` start the result, and the original game after going back; `allscr.py` opens
all 131 screens in every place and presses random buttons (screen 124 stops in the original game too when it is opened this way).

## Licence

GPL-3.0, see `LICENSE`. `menu.cjs` builds in the menu of ParaLab (also GPL-3.0) with a change of ours: its pictures of the Tamas and items can read our packing.
The licence is for our code only, not for the game, its pictures or its names.

## Thanks

ParaLab, capybara, and the fan who first showed a combined Paradise.
