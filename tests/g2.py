from g import *
q=','.join(f'458:{x}' for x in Q); K=[2135,2157,2178,2002,2003,2004,2069,2091,2113]
r=run([('b_'+NAMES[p],dict(stage=2,planet=1 if p>2 else p,place=p,age=3000,hist=[p]*3,sec=896),'12:>30,'+q,dict(end=460,every=10)) for p in (0,2,4,5,6,7,8)])
for n,L in r: v=val(L);p=NAMES.index(n[2:]);print(n,'OK' if v['id']==K[p] and v['stage']==3 and v['hist'][:4]==[p]*4 and v['place']==p and not v['bad'] else 'WRONG',v)
