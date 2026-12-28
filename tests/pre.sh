set -e
R=/home/user/paradise-ultimate/out/t25.bin; export FUEL=303
node adult.cjs $R a0.bin 0; node adult.cjs $R a1g.bin 1 8; BABY=1 node adult.cjs $R b0.bin 0; BABY=1 node adult.cjs $R b1w.bin 1 4
