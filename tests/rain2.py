# the second areas of Jade Forest, Tropical, Glacier at every time of day and weather
import sys
A=sys.argv; sys.argv=['rain.py','0','']
import re
src=open('rain.py').read().split('J=[]')[0]; exec(src)
from tables import *
J=[]
for c in A[1].split(','):
    t,w=int(c[0]),int(c[1]);n=var(t,w)
    for pc in (6,7,8): J.append((f'w{pc}_{t}{w}',dict(stage=4,id=TEEN[pc][0],planet=1,place=pc,age=10000,hist=[pc]*4,raw=[[0xF06,0xA7]]),'12:>18,160:C,164:-',dict(end=235,every=5,rom=n)))
for n,L in run(J): 
    if any('!!!' in l for l in L): print(n,L[:2])
print('done',len(J))
