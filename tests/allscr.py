# jumps to every one of the 131 screens and presses random buttons there; the game's own error stop must not come more often than in the original.  allscr.py place... (o1 = original game)
from monkey import *
import glob
def group(a):
    p,k=a;old='o' in p;pc=int(p.strip('o'));r=random.Random(pc*1000+k);b=list(job(pc,1,300,old));n=f'as{p}_{k}';s=dict(b[1],stage=5,id=ADULT[pc][0]);mk(n,s,OLD if old else T10);B=[];old or subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
    for x in range(k,131,11):
        t=145;K=[]
        while t<262: K+=[f'{t}:{r.choice("AABBBC")}',f'{t+4}:-'];t+=r.choice([12,18,25])
        B.append(f's{x}=270@12:>18,{jump(110,x)},'+','.join(K)+',268:?1800136C,268:?18001198,268:?18000497')
    subprocess.run(['sh','go.sh',f'g_{n}.bin','G'+n]+B,env={**os.environ,'EVERY':'30000000'})
    o=[]
    for x in range(k,131,11):
        L=open(f'G{n}_s{x}.log').read().split('\n'); o.append((x,[l.strip()[:150] for l in L if '!!!' in l or 'waits' in l],[l.split('= ')[1] for l in L if 'PEEK' in l],any(' end pc' in l for l in L)))
    [__import__("shutil").rmtree(q) for q in glob.glob(f"G{n}_s*") if os.path.isdir(q)]; return p,o
if __name__=='__main__':
    for p in sys.argv[1:]:
        with cf.ThreadPoolExecutor(2) as e: R=[q for _,o in e.map(group,[(p,k) for k in range(11)]) for q in o]
        E={x:l[0] for x,l,_,_ in R if l}; pc=int(p.strip('o')); moved=[x for x,l,v,_ in R if len(v)==3 and int(v[1],16)&255!=pc and not l]
        print('place',p,'screens',len(R),'finished',sum(e for *_,e in R),'error stops',len(E),sorted(E),'| place changed in',moved,flush=True); [print('    ',x,l) for x,l in E.items()]
    print('complete')
