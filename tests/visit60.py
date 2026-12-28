from g import *
from tables import *
p=lambda t,k:f'{t}:{k},{t+5}:-'
M=f"12:<14,{p(100,'A')},{p(150,'B')}"
PK=[f'?{a:08X}' for a in range(0x180012AC,0x180012E0,4)]
def one(j):
    stand,flips,target=j;s=M;t=290
    for k in ('AB' if stand==0 else 'B'): s+=','+p(t,k);t+=50
    t=max(t,340)+60
    for _ in range(flips): s+=','+p(t,'A');t+=35
    s+=','+p(t,'B')+','+p(t+410,'A');e=t+900;s+=','+','.join(f'{x}:{q}' for x in(t+385,e-3) for q in PK)+f",{t+780}:C,{t+785}:-,{e-2}:?1800136C,{e-2}:?18001198"
    n=f'vi{stand}{target}';pl=1 if stand>2 else stand
    mk(n,dict(stage=5,id=ADULT[stand][0],planet=pl,place=stand,age=10000,hist=[stand]*4,raw=[[0x85,7],[0xF06,0xA7]]));subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
    L=go(n,s,every=20,end=e);W=[int(l.split('= ')[1],16) for l in L if 'PEEK 180012' in l]
    o=[[x for w in W[13*k:13*k+13] for x in (w&0xffff,w>>16)][9:17] for k in range(2)]
    own=range(60108,60116) if target==1 else range(60400+[0,4,8,12,20,28][target-3],60400+[4,8,12,20,28,36][target-3])
    return NAMES[stand],'looks at',NAMES[target],'errors',[l for l in L if '!!!' in l][:2],'ONLY ITS OWN' if all(x==0 or x in own for q in o for x in q) and any(o[0]) else 'CHECK',o,[l.split('= ')[1] for l in L if '1800136c' in l or '18001198' in l]
with cf.ThreadPoolExecutor(3) as x:
    for r in x.map(one,eval(sys.argv[1])): print(*r,flush=True)
