# sk.py END KEYS place,scene.. : jump, then press keys (one per 14M steps from 178)
from sc import *
end,keys=int(sys.argv[1]),sys.argv[2]
J=[]
for a in sys.argv[3:]:
    pc,sc=map(int,a.split(','));e=','.join(f'{178+14*i}:{c},{184+14*i}:-' for i,c in enumerate(keys) if c!='.')
    J.append((f'k{pc}_{sc}',dict(stage=4,id=TEEN[pc][0],planet=1 if pc>2 else pc,place=pc,age=10000,hist=[pc]*4),'12:>18,'+jump(150,sc)+','+e,dict(end=end,every=6)))
for n,L in run(J): 
    b=[l for l in L if '!!!' in l]
    if b: print(n,b[:2])
