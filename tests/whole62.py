import os
from g3j import *
from g import *
jobs=[]
for r,f in (('h','/home/user/paradise-ultimate/out/62.bin'),('v',os.path.abspath('v62.bin'))):
    for n in ('hour_3_4','hour_6_0'): s=J[n]; jobs.append((r+n,s[0],s[1],dict(end=s[2],every=20,rom=f)))
for n,L in run(jobs): 
    v=val(L); w=J[n[1:]][3]; print(n,'OK' if (v['id'],v['stage'],v['planet'],v['place'])==w and not v['bad'] else 'WRONG',v)
