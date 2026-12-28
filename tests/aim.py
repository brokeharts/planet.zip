from g import *
from tables import *
import re
U='/home/user/paradise-ultimate/out/'
def L(d):
    fs=glob.glob(d+'_t/*.raw');fs.sort(key=lambda x:int(re.sub(r'\D','',x.split('_')[-1])));r=[]
    for x in fs:
        b=open(x,'rb').read()
        if not r or b!=r[-1]: r.append(b)
    return r
import glob
sv=lambda age:dict(stage=4,id=TEEN[0][0],planet=0,place=0,age=age,hist=[0]*4)
if __name__=="__main__": J=[('neonA','roms/neon.bin',10000),('neonB','roms/neon.bin',10000+77),('neonC','roms/neon.bin',5000),('t9',U+'t9.bin',10000),('t12',U+'t12.bin',10000),('t17',U+'t17.bin',10000),('t17B',U+'t17.bin',10077),('t17C',U+'t17.bin',5000)]
def one(j): n,r,a=j;mk('aim_'+n,sv(a),r);subprocess.run(['sh','go.sh',f'g_aim_{n}.bin','A'+n,'t=170@12:>18'],env={**os.environ,'EVERY':'1000000'});return n
if __name__=="__main__":
  with cf.ThreadPoolExecutor(4) as e: list(e.map(one,J))
if __name__=="__main__": X={n:L('A'+n) for n,_,_ in J}
if __name__=="__main__":
  for a in X: print(a.ljust(6),len(X[a]),{b:sum(x not in set(X[b]) for x in X[a]) for b in X})
