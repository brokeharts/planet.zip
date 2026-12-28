# faces.py : the same screens in the original game and in ours, for the planets' own kids and teens; then the 30 of the fields
# against a build without shared drawings (faces must be the same to the pixel)
from g import *
from tables import *
import glob
KID=[2135,2157,2178]; REF='../t12_re.bin'
def shots(n): return {os.path.basename(x)[5:]:open(x,'rb').read() for x in glob.glob(f'G{n}_t/*.raw')}
def pair(j):
    n,s,ref=j
    for k,r in(('a',T10),('b',ref)): mk(f'f{k}_{n}',s,r); go(f'f{k}_{n}','12:>18',every=10,end=190)
    A,B=shots('fa_'+n),shots('fb_'+n); k=sorted(set(A)&set(B)); d=[x for x in k if A[x]!=B[x]]
    m=max([sum(p!=q for p,q in zip(A[x],B[x])) for x in d] or [0]); return n,len(k),len(d),m
J=[(f'{p}_{i}',dict(stage=3 if i<0 else 4,id=KID[p] if i<0 else TEEN[p][i],planet=p,place=p,age=10000,hist=[p]*4),OLD) for p in range(3) for i in range(-1,4)]
import sys
if sys.argv[1:]: J=[(f'{p}_{i}',dict(stage=3 if i<0 else 4,id=[2002,2003,2004,2069,2091,2113][p-3] if i<0 else TEEN[p][i],planet=1,place=p,age=10000,hist=[p]*4),REF) for p in range(3,9) for i in range(-1,4)]
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(pair,J): print('%s: %d screens, %d different (at most %d bytes)'%r,flush=True)
print('done')
