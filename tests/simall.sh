python3 g2.py > l_g2.txt 2>&1; python3 g3.py > l_g3.txt 2>&1
python3 g4.py 3 3,0 3,1 4,1 5,2 6,3 > l_g4a.txt 2>&1; python3 g4.py 4 3,0 6,0 7,1 8,2 > l_g4b.txt 2>&1
python3 t9.py > l_t9.txt 2>&1; python3 tr.py > l_tr.txt 2>&1; echo finished > l_all.txt
