# ex.py NAME ROM KEYS END place:bits:raw... : home with expansions / residents
from sc import *
import g as G0
def go(tag,rom,keys,end,pl,ev=5):
    J=[]
    for a in pl:
        pc,bits,mine,res=(int(x,0) for x in a.split(':'));p=1 if pc>2 else pc
        J.append((f'{tag}{pc}_{bits}_{mine:x}',dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=[[0x85,bits],[0xF06,mine],[0x209+4*p,res]]),'12:>18,'+keys,dict(end=end,every=ev)))
    return run(J)
if __name__=='__main__':
    for n,L in go(sys.argv[1],None,sys.argv[2],int(sys.argv[3]),sys.argv[4:]): print(n,L[:3])
