from sc import *
import subprocess
k=lambda t,s: f'{t}:{s},{t+6}:-'
J=[]
F=[int(x) for x in sys.argv[1].split(',')]; W=sys.argv[2:] or ['v','s']; END=1500
m=lambda t0: ''.join(','+k(t0+13*i,s) for i,s in enumerate('BABABAB'))+','+k(375,'B')
P={'v':k(175,'B')+m(212),'s':k(175,'A')+','+k(190,'B')+m(222)}
for pc in F:
    b='12:>18,'+jump(150,38)+','; w=[(x,b+P[x]) for x in W]
    J.append((f'h{pc}',dict(stage=4,id=TEEN[pc][0],planet=1 if pc>2 else pc,place=pc,age=10000,hist=[pc]*4),w[0][1],dict(end=END,every=6),w[1:]))
def one(j):
    n,s,scr,kw,w=j; mk(n,s)
    subprocess.run(['sh','go.sh',f'g_{n}.bin','G'+n,f'{W[0]}={END}@{scr}']+[f'{x}={END}@{q}' for x,q in w],env={**os.environ,'EVERY':'12000000'})
    for x in W: print(n,x,[l for l in open(f'G{n}_{x}.log') if '!!!' in l][:3],len(glob.glob(f'G{n}_{x}/*.raw')))
import glob
with cf.ThreadPoolExecutor(2) as e: list(e.map(one,J))
