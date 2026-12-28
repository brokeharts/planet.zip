from g import *
import sys
p=lambda t,k:f'{t}:{k},{t+5}:-'
M=f"12:<14,{p(100,'A')},{p(150,'B')}"
def trip(first,keys,go='B',tail=430):
    s=M; t=290
    for k in first: s+=','+p(t,k); t+=50
    t=max(t,340)+60
    for k in keys: s+=','+(p(t,k) if len(k)==1 else f'{t}:{k}'); t+=35
    s+=','+p(t,go)+','+p(t+410,'A'); end=t+410+tail
    return s+','+','.join(f'{end-2}:{q}' for q in Q),end
kid=lambda i,pl,pc,**k:dict(id=i,stage=3,planet=pl,place=pc,age=10000,hist=[pc]*4,**k)
J={}
def T(n,save,first,keys,want,**k): s,e=trip(first,keys,**k); J[n]=(save,s,e,want)
T('land_water',kid(2002,1,3),'B','A',(2002,3,1,4)); T('newtama_glacier',kid(2157,1,1),'B',['<1'],(2157,3,1,8))
T('land_newtama',kid(2002,1,3),'B',['<1'],(2002,3,1,1)); T('cosmic_sky',kid(2135,0,0),'AB','AAA',(2135,3,1,5))
T('teen_visit',dict(id=3005,stage=4,planet=1,place=3,age=10000,hist=[3]*4),'B','A',(3005,4,1,3))
s=M+f",{p(290,'A')},{p(340,'A')},{p(390,'B')},{p(740+60,'A')}"; J['land_cosmic']=(kid(2002,1,3),s+','+','.join(f'1218:{q}' for q in Q),1220,(2002,3,0,0))
# one hour later: the kid changes. >30: look at it
for a,b,i,w in ((3,4,2002,2003),(1,8,2157,2113),(4,1,2003,2157),(6,0,2069,2135)): J[f'hour_{a}_{b}']=(dict(id=i,stage=3,planet=1 if b>2 else b,place=b,age=10000,hist=[a]*4,food=[21,21],sec=3596),'12:>30,'+','.join(f'458:{q}' for q in Q),460,(w,3,1 if b>2 else b,b))
if __name__!='__main__': J={}
names=[] if __name__!='__main__' else sys.argv[1:] or list(J)
for n,L in run([(n,J[n][0],J[n][1],dict(end=J[n][2],every=20)) for n in names]):
    v=val(L); print(n,'OK' if (v['id'],v['stage'],v['planet'],v['place'])==J[n][3] and not v['bad'] else 'WRONG want '+str(J[n][3]),v)
