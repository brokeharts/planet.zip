from g import *
from tables import *
import struct
def KEYS(scr,end):
    T=[(t,'B') for t in range(170,300,14)]+[(330,'A'),(341,'B')]+[(t,'B') for t in range(360,end,20)] if scr==0x45 else [(t,'B') for t in range(170,end,14)]
    return ','.join(f'{t}:{k},{t+3}:-' for t,k in T)
PK=[f'?{a:08X}' for a in list(range(0x1800049C,0x180004AC,4))+list(range(0x18001234,0x18001254,4))]+['?18001098']
def one(j):
    scr,pc,stand,full,*o=j;end=1150 if scr==0x45 else 5700;p=1 if stand>2 else stand;n=f'mw{scr:x}{pc}{stand}{"f" if full else "e"}{"o" if o else ""}'
    mk(n,dict(stage=5,id=ADULT[pc][0],planet=p,place=stand,age=10000,hist=[stand]*4,raw=[[0x85,7],[0xF06,0xA7]]),*([OLD] if o else []))
    if full: subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
    L=go(n,f'12:>18,150:!1800136E={scr:x},150:!1800136F=0,150:!18001372=2,150:!18001373=0,'+KEYS(scr,end)+','+','.join(f'{t}:{q}' for t in(140,end) for q in PK)+','+','.join(f'{end+2}:{q}' for q in Q),every=6,end=end+5);v=val(L)
    W=[int(l.split('= ')[1],16) for l in L if 'PEEK' in l][:24];a,b=W[:12],W[12:]
    nm=['Cosmic','NewTama','Tama','lastplanet','magic','lastfield']+NAMES[3:]
    return n,'errors',v['bad'][:2],'id',v['id'],'place',v['place'],'|',*[f'{nm[i]}: {a[i]:x}->{b[i]:x}' for i in range(12) if a[i]!=b[i]]
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as x:
        for r in x.map(one,eval(sys.argv[1])): print(*r,flush=True)
