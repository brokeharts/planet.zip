# the 22 missions of the game: same pages and same decisions as in the original, with counters around their goals
import re
import random,glob
from ms1 import *
GOAL=[(0xC0,500),(0xC2,500),(0xC4,100),(0xC6,100),(0xC8,100),(0xCA,1000),(0xCC,10),(0xCE,7,1),(0xD0,50),(0xD2,50),(0xD4,100),(0xD6,50),(0xD8,100),(0xDC,99999),(0xE0,50),(0xE2,50),(0xE4,18,3),(0xE7,12,2),(0xE9,16,2),(0xEB,16,2),(0xED,16,2),(0xEF,16,2)]
def counters(seed):
    r=random.Random(seed); o=[]
    for g in GOAL:
        if len(g)==3:
            b=8*g[2]; n=r.choice([0,g[1]-1,g[1],min(b,g[1]+1)]); v=sum(1<<i for i in r.sample(range(b),n)); o+=[[g[0]+i,v>>8*i&255] for i in range(g[2])]
        else: v=r.choice([0,g[1]-1,g[1],g[1]+1,r.randrange(65536)]); o+=[[g[0]+i,v>>8*i&255] for i in range(4 if g[1]>65535 else 2)]
    return o
def jobs(s,rom,n):
    raw=counters(s); S0=dict(stage=5,id=ADULT[1][0],planet=1,place=1,age=10000,hist=[1]*4,raw=raw); t=[(190,'B'),(265,'B')]+[(320+34*i,'A') for i in range(21)]
    j=job(f'{n}p{s}_',0x3C,1,k(*t),1045,raw=raw+C+D,rom=rom); j[3]['every']=17
    return [j,(f'{n}q{s}_1',S0,'150:?18000388',dict(end=152,every=50,rom=rom))]
if __name__=='__main__':
    a,b=map(int,sys.argv[1:3])
    for s in range(a,b):
        L=dict(run(jobs(s,os.path.abspath('roms/neon.bin'),'o')+jobs(s,R,'n'),4))
        f=lambda n:{os.path.basename(x)[5:]:open(x,'rb').read() for x in glob.glob(f'G{n}p{s}_1_t/*.raw')}
        A,B=f('o'),f('n'); K=[x for x in sorted(set(A)&set(B)) if int(re.sub(r'\D','',x.split('_')[-1]) or 0)>=0]
        d=[x for x in K if A[x]!=B[x]]; print(s,'pages',len(K),'different',len(d),d[:6],'| cleared',L[f'oq{s}_1'],L[f'nq{s}_1'],flush=True)
