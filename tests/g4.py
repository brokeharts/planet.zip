from g import *
q=','.join(f'458:{x}' for x in Q); from tables import *
KID=[2135,2157,2178,2002,2003,2004,2069,2091,2113]
import sys
stage=int(sys.argv[1]); J=[]
for a in sys.argv[2:]:
    pc,line=map(int,a.split(',')); pl=1 if pc>2 else pc; own=(18+3*pc if pc<3 else 3*(pc-3))+line
    s=dict(stage=stage,id=KID[pc] if stage==3 else TEEN[pc][line],planet=pl,place=pc,age=86397 if stage==3 else 86397+0,hist=[pc]*4,food=[own]*3 if line<3 else [])
    J.append((f'e{stage}_{NAMES[pc]}_{line}',s,'12:>30,'+q,dict(end=460,every=10),TEEN[pc][line] if stage==3 else ADULT[pc][4*line+1]))
for (n,L),j in zip(run([x[:4] for x in J]),J): v=val(L); print(n,'OK' if v['id']==j[4] and v['stage']==stage+1 and not v['bad'] else f'WRONG want {j[4]}',v)
