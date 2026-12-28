# phase.py : does each picture of ours in these scenes appear in the original too, if it gets there a moment earlier or later?
from sc import *
from aim import L,sv
import glob,re,sys
X=[1,4,21,23,38,41,60,63,70,95,97,103,10,32,35,37,39,43,55,56,58,77,78,100,101,113,119,120,121,127]
PH=[(12,150),(12,151),(12,149),(13,150),(14,151),(15,150)]
for n,r in(('phn','roms/neon.bin'),('pho',U if 0 else '/home/user/paradise-ultimate/out/t17.bin')): mk(n,sv(10000),r)
def br(x,ph,i): a,b=ph;return f'x{x}p{i}={min(225,225)}@{a}:>18,{jump(b,x)},{b+30}:B,{b+35}:-'
J=[('pho',f'PHo{k}',[br(x,PH[0],0) for x in X[k::2]]) for k in range(2)]+[('phn',f'PHn{i}{k}',[br(x,p,i) for x in X[k::2]]) for i,p in enumerate(PH) for k in range(2)]
def one(j):
    r,o,b=j;n=[len(glob.glob(o+'_'+q.split('=')[0]+'/*.raw')) for q in b]
    if min(n)>50: return
    print('again',o,n);subprocess.run(['sh','go.sh',f'g_{r}.bin',o]+b,env={**os.environ,'EVERY':'1000000'})
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as e: list(e.map(one,J))
def pics(d):
    fs=glob.glob(d+'/*.raw');fs.sort(key=lambda x:int(re.sub(r'\D','',x.split('_')[-1])));return [(f,open(f,'rb').read()) for f in fs]
res={}
for n,x in enumerate(X):
    k=n%2;o=pics(f'PHo{k}_x{x}p0');N=[pics(f'PHn{i}{k}_x{x}p{i}') for i in range(len(PH))];al={q for P in N for _,q in P}
    miss={q:f for f,q in o if q not in al};m0=len({q for _,q in o}-{q for _,q in N[0]});self_=[len({q for _,q in P}-{q for _,q in N[0]}) for P in N[1:]]
    res[x]=(o,N,miss);print(x,'frames',len(o),[len(P) for P in N],'ours not in original run 1:',m0,'| original runs 2-6 not in run 1:',self_,'| ours in NO original run:',len(miss),flush=True)
