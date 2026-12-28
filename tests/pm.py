import sys
from g import *
from tables import *
from tester import shot
def j(t,rom,keys,end,every=20,pc=4,**kw):
    p=1 if pc>2 else pc
    return (t,dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=[[0xBC+i,99999>>8*i&255] for i in range(4)]),keys,dict(end=end,every=every,rom=rom,**kw))
if __name__=='__main__':
    J=[j('pmA','pl24.bin','60:C,66:-,160:C,166:-,260:C,266:-',500),j('pmB','pl24.bin','60:A,66:-,160:A,166:-,260:B,266:-',500)]
    for n,L in run(J): print(n,L)
    shot(['pmA','pmB'],'pm.png',40)
