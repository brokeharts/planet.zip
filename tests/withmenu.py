# same screens in Ultimate and in Ultimate with ParaLab's menu (all options), for kids/teens/adults of old and new fields
from g import *
from tables import *
import glob,os,sys
def shots(n): return {os.path.basename(x)[5:]:open(x,'rb').read() for x in glob.glob(f'G{n}_t/*.raw')}
def pair(c):
    n,s=c
    for k,r in(('p',T10),('q','pl25app.bin')): mk(f'm{k}_{n}',s,r); n[:4]=='full' and subprocess.run(['node','full60.cjs',f'g_m{k}_{n}.bin'],check=True,capture_output=True); go(f'm{k}_{n}','12:>18',every=10,end=150)
    A,B=shots('mp_'+n),shots('mq_'+n); k=sorted(set(A)&set(B)); return n,len(k),sum(A[x]!=B[x] for x in k),len({A[x] for x in k})
S=lambda i,st,pl:dict(stage=st,id=i,planet=min(pl,1) if pl>2 else pl,place=pl,age=10000,hist=[pl]*4)
J=[('full3',S(ADULT[3][0],5,3)),('full7',S(ADULT[7][0],5,7)),('kid3005',S(3005,3,4)),('kid2069',S(2069,3,6)),('teen3092',S(3092,4,7)),('teen3117',S(3117,4,8)),('neonkid',S(2157,3,1)),('adult',dict(S(ADULT[5][0],5,5)))]
if __name__=='__main__':
    with cf.ThreadPoolExecutor(2) as ex:
        for r in ex.map(pair,J): print('%s: %d screens, %d different, %d distinct pictures'%r,flush=True)
