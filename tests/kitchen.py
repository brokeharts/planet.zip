# the kitchen (screen 35) in every place: ours PLACES, original PLANETS
from sc import *
import sys
def job(t,pc,rom=None):
    p=1 if pc>2 else pc;kw=dict(end=390,every=5)
    if rom: kw['rom']=rom
    k='200:B,204:-,'+','.join(f'{t}:A,{t+4}:-' for t in range(230,390,10))
    return (f'{t}{pc}',dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4),'12:>18,'+jump(150,35)+','+k,kw)
J=[job('ki',int(x)) for x in sys.argv[1].split(',') if x]+[job('ko',int(x),'roms/neon.bin') for x in sys.argv[2].split(',') if x]
for n,L in run(J): print(n,L[:2])
