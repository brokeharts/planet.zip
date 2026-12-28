# linear listing: lin.py ROM ADDR LEN
import sys
from flag import load
r,I,c=load(sys.argv[1]);a=int(sys.argv[2],16);n=int(sys.argv[3],16)
for i in I:
    if a<=i.address<a+n: print(f'{i.address&0xfffff:x} {i.mnemonic} {i.op_str}',end=' ; ')
print()
