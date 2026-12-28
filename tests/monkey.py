# presses random buttons for a long time in every place; looks for the game's own error stop.  monkey.py SEEDS LENGTH place... (o = original game)
from sc import *
import random
def bag(items):
    o=[];b=[0]*8
    for i,f in enumerate(items): o+=[[0x280+2*(40+i),f&255],[0x281+2*(40+i),f>>8]]; b[i//2]|=9<<4*(i&1)
    return o+[[0x780+20+i,v] for i,v in enumerate(b)]
FD={0:range(5086,5096),1:[5003,5006,5009,5010,5015,5020],2:range(5106,5116),3:[5003,5004,5005,5006,5007,5008,5021],4:range(5009,5015),5:range(5015,5021),6:range(5056,5066),7:range(5066,5076),8:range(5076,5086)}
def job(pc,seed,end,old):
    r=random.Random(seed*100+pc);t=170;K=[]
    while t<end-20:
        x=r.random()
        if x<.12: K.append(f'{t}:{r.choice("<>")}{r.choice([1,1,2,3,5])}'); t+=14
        else: K+=[f'{t}:{r.choice("AABBBBC")}',f'{t+4}:-']
        t+=r.choice([12,16,22,30,45])
    st=r.choice([3,4,5]);ids={3:{0:2135,1:2157,2:2178,3:2002,4:2003,5:2004,6:2069,7:2091,8:2113},4:{k:TEEN[k][0] for k in range(9)},5:{k:ADULT[k][0] for k in range(9)}}
    raw=[[0xBC+i,99999>>8*i&255] for i in range(4)]+[[0x85,7],[0xF06,0xA7],[0x12C,1]]+bag(list(FD[pc])[:8])
    kw=dict(end=end,every=25)
    if old: kw['rom']=OLD
    return (('mo' if old else 'mk')+f'{pc}_{seed}',dict(stage=st,id=ids[st][pc],planet=1 if pc>2 else pc,place=pc,age=10000,hist=[pc]*4,raw=raw),'12:>18,'+','.join(K)+','+','.join(f'{u}:?1800136C' for u in range(200,end,20))+','+','.join(f'{end-1}:{q}' for q in Q),kw)
if __name__=='__main__':
    J=[job(int(p.strip('o')),s,int(sys.argv[2]),'o' in p) for s in map(int,sys.argv[1].split(',')) for p in sys.argv[3:]]
    def one(j):
        n,L=run([j],1)[0]; v=val(L); sc={int(l.split('= ')[1],16)&0xffff for l in L if '1800136c' in l}; end=open(f'G{n}_t.log').read().strip().split('\n')[-1]; return n,'id',v['id'],'place',v['place'],'screens',len(sc),sorted(sc),'ERROR' if v['bad'] or ' end pc' not in end else 'ok',v['bad'][:1]
    with cf.ThreadPoolExecutor(4) as x:
        for r in x.map(one,J): print(*r,flush=True)
