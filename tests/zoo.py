from g import *
import sys
from tables import *
KID=[2135,2157,2178,2002,2003,2004,2069,2091,2113]
A=[(pc,i,KID[pc] if i<0 else TEEN[pc][i]) for pc in range(3,9) for i in range(-1,4)]
lo,hi=map(int,sys.argv[1:3])
for n,L in run([(f'z{pc}_{i+1}',dict(stage=3 if i<0 else 4,id=c,planet=1,place=pc,age=10000,hist=[pc]*4),'12:>18',dict(end=190,every=6)) for pc,i,c in A[lo:hi]]):
    if any('!!!' in l for l in L): print(n,L)
print('done')
