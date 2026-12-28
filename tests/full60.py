from g import *
from tables import *
C=''.join(f'{t}:C,{t+4}:-,' for t in range(220,560,60))
PK=[f'?{a:08X}' for a in range(0x180012AC,0x180012E0,4)]
def one(pc):
    p=1 if pc>2 else pc;n='h6'+str(pc)
    mk(n,dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=[[0x85,7],[0xF06,0xA7]]))
    subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
    L=go(n,'12:>18,'+C+','.join(f'{t}:{q}' for t in(215,330,450) for q in PK)+','+','.join(f'575:{q}' for q in Q),every=4,end=580);v=val(L);W=[int(l.split('= ')[1],16) for l in L if 'PEEK 180012' in l]
    out=[]
    for k in range(len(W)//13):
        h=[x for w in W[13*k:13*k+13] for x in (w&0xffff,w>>16)][1:];out.append([[x for x in h[8*q:8*q+8]] for q in range(3)][p])
    own=range(60100+8*pc,60108+8*pc) if pc<3 else range(60400+[0,4,8,12,20,28][pc-3],60400+[4,8,12,20,28,36][pc-3])
    good=all(x==0 or x==60000 or x in own for o in out for x in o) and any(x in own for o in out for x in o)
    return NAMES[pc],'id',v['id'],'place',v['place'],'errors',v['bad'][:2],'ONLY OWN' if good else 'WRONG',out
with cf.ThreadPoolExecutor(4) as x:
    for r in x.map(one,[int(c) for c in sys.argv[1]]): print(*r,flush=True)
