# looks around another field from the galaxy map and presses C there
from g import *
from tables import *
from g3 import trip,p
def J1(n,pc,bits,mine,first,keys):
    s,e=trip(first,keys,tail=10); e0=int(s.split(',')[-1].split(':')[0]); s=','.join(s.split(',')[:-len(Q)]); t=e0-30   # until just before the end of the trip
    K=''.join(f',{x}:C,{x+4}:-' for x in range(t,t+330,55)); K+=''.join(f',{x}:?1800136C,{x}:?18001198' for x in range(t-5,t+330,55))
    pl=1 if pc>2 else pc
    return (n,dict(stage=5,id=ADULT[pc][0],planet=pl,place=pc,age=10000,hist=[pc]*4,raw=[[0x85,bits],[0xF06,mine]]),s+K+f',{t+345}:-',dict(end=t+350,every=8))
if __name__=='__main__':
    J=[J1('va',3,0,0xA1,'B','AAA'),J1('vb',6,2,0xA1,'B',['<1','<1','<1']),J1('vc',0,2,0xA2,'AB','AAAAA'),J1('vd',8,5,0xA7,'B','A')]
    for n,L in run(J): print(n,[l.split('= ')[1] for l in L])
