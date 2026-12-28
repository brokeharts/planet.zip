# long random play with the ROM that has the menu, in all nine places
import g,sys,os
g.T10=os.path.abspath('mm.bin')
import monkey
from monkey import *
J=[job(p,s,int(sys.argv[2]),False) for s in map(int,sys.argv[1].split(',')) for p in range(9)]
def one(j):
    n,s,script,kw=j; kw=dict(kw,rom=g.T10); L=run([(n,s,script,kw)],1)[0][1]; v=val(L); sc={int(l.split('= ')[1],16)&0xffff for l in L if '1800136c' in l}; end=open(f'G{n}_t.log').read().strip().split('\n')[-1]; __import__('shutil').rmtree(f'G{n}_t'); os.remove(f'g_{n}.bin')
    return n,'id',v['id'],'place',v['place'],'screens',len(sc),'ERROR' if v['bad'] else 'fine','ended' if 'end pc' in end else end[:80]
with cf.ThreadPoolExecutor(4) as x:
    for r in x.map(one,J): print(*r,flush=True)
