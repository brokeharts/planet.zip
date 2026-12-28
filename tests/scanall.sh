# every scene against the original game, then a repeat of the odd ones at six moments (phase.py)
for r in "0 33" "33 66" "66 99" "99 131"; do set -- $r; python3 scan.py roms/neon.bin /home/user/paradise-ultimate/out/t28.bin $1 $2; done > l_scan.txt 2>&1; echo complete >> l_scan.txt
