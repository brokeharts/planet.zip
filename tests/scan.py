# scan.py ROM_A ROM_B FROM TO [planet]: jump to every scene in both games; the pictures shown must be the same
from sc import *
from aim import L,sv
import sys
A,B,f,t=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);pl=int(sys.argv[5]) if sys.argv[5:] else 0
W=4; tag=os.path.basename(A)[:-4]
def one(j):
    r,k=j;n=('a' if r==A else 'b')+tag+str(k);s=dict(stage=4,id=TEEN[pl][0],planet=pl,place=pl,age=10000,hist=[pl]*4);mk('sn_'+n,s,r)
    subprocess.run(['sh','go.sh',f'g_sn_{n}.bin','N'+n]+[f's{x}=225@12:>18,{jump(150,x)},180:B,185:-' for x in range(f+k,t,2*W)],env={**os.environ,'EVERY':'2000000'})
with cf.ThreadPoolExecutor(4) as e: list(e.map(one,[(r,k) for k in range(2*W) for r in(A,B)]))
def pics(d):
    fs=glob.glob(d+'/*.raw');fs.sort(key=lambda x:int(re.sub(r'\D','',x.split('_')[-1])));return [open(x,'rb').read() for x in fs]
import glob,re
tot=bad=0
from collections import Counter
P={x:tuple(pics(f'N{c}{tag}{(x-f)%(2*W)}_s{x}') for c in 'ab') for x in range(f,t)}
C=Counter(q for a,b in P.values() for q in set(a)|set(b)); ENTRY={q for q in C if C[q]>=(t-f)//3}   # the zoom-in before the jump, the same in every scene
for x in range(f,t):
    k=(x-f)%(2*W);a,b=P[x];sa,sb=set(a)-ENTRY,set(b)-ENTRY;tot+=1
    if not a or not b or sa!=sb: bad+=1;print('scene',x,'pictures',len(sa),len(sb),'only original',len(sa-sb),'only ours',len(sb-sa),'same moment different',sum(p!=q for p,q in zip(a,b)),'crash' if any('!!!' in l for l in open(f'Nb{tag}{k}_s{x}.log')) else '',flush=True)
print(tot,'scenes,',bad,'with a difference')
