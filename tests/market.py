# the item shop (screen 61) or cooking (63): market.py SCREEN OURS ORIGINAL KEYS
from sc import *
import sys
X=int(sys.argv[1])
def job(t,pc,rom=None):
    p=1 if pc>2 else pc;kw=dict(end=520,every=5)
    if rom: kw['rom']=rom
    raw=[[0xBC+i,99999>>8*i&255] for i in range(4)]
    return (f'{t}{pc}',dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=raw),'12:>18,'+jump(150,X)+','+sys.argv[4],kw)
J=[job(f'm{X}i',int(x)) for x in sys.argv[2].split(',') if x]+[job(f'm{X}o',int(x),'roms/neon.bin') for x in sys.argv[3].split(',') if x]
for n,L in run(J): L and print(n,L[:2])
