# Tamagotchi Paradise Ultimate

Builds one game for the regular Tamagotchi Paradise from the owner's own three dumps (Neon Planets, Water, Glacier):
the three Neon planets plus the six classic fields, chosen from New Tama on the galaxy map.

**This repository holds only our own code. It never contains game files, dumps or finished ROMs** (see `.gitignore`).

Status: works in the simulator. Not yet installed on a real device.

## Build

1. Put the three dumps in `roms/` as `neon.bin`, `water.bin`, `glacier.bin` (16 MB each).

   | file | sha256 starts with |
   |---|---|
   | neon.bin | `a3c3ac12a659` |
   | water.bin | `4b03e9c2553b` |
   | glacier.bin | `9bad656b76c4` |

2. Get ParaLab v0.3.37 (github.com/x43x61x69/ParaLab, commit `e1b3a44`) and set `PARALAB=/path/to/ParaLab/src/`.
3. Install clang, lld, llvm and Node. Then `node build.cjs out/ultimate.bin` and `node check.cjs out/ultimate.bin`.

A correct build of this version has sha256 `866d75f55bedfb694c4a5a090c27f9e5f7aad706587a985670a3d458eafabc7c`.

## Parts

| path | what |
|---|---|
| `build.cjs`, `build.sh`, `src/cards.cjs` | the builder |
| `src/entry.S`, `src/game.h`, `src/book.c`, `src/grow.c` | the small program added to the game |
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

## Thanks

ParaLab, capybara, and the fan who first showed a combined Paradise.
