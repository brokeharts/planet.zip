# complete round on the built ROM
sh pre.sh > l_pre.txt 2>&1; sh simall.sh; python3 g2b.py > l_g2b.txt 2>&1; python3 boot.py > l_boot.txt 2>&1; python3 zoo.py 0 30 > l_zoo.txt 2>&1; echo complete > l_full.txt
