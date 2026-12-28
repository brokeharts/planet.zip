# lab friends living on the planet: home and second area with C again and again.  friends.py PLACES [neon]
from g import *
from tables import *
C=''.join(f'{t}:C,{t+4}:-,' for t in range(220,560,60))
def one(a):
    pc,old=a;p=1 if pc>2 else pc;n=('fo' if old else 'fr')+str(pc)
    mk(n,dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=[[0x85,7],[0xF06,0xA7]]),'roms/neon.bin' if old else T10)
    subprocess.run(['node','friends.cjs',f'g_{n}.bin',str(p),'8'],check=True,stdout=subprocess.DEVNULL)
    L=go(n,'12:>18,'+C+','.join(f'565:{q}' for q in Q),every=4,end=570);v=val(L);return n,v['id'],v['place'],v['bad'][:1]
D=[(int(x),False) for x in sys.argv[1].split(',')]+[(int(x),True) for x in (sys.argv[2].split(',') if len(sys.argv)>2 else [])]
with cf.ThreadPoolExecutor(4) as x:
    for r in x.map(one,D): print(r,flush=True)
