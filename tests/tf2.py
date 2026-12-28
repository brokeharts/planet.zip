from market2 import *
import struct,sys
def data(known,seen,gl=0): 
    b=struct.pack('<2I',0x354D5455,gl)+struct.pack('<12I',*([known]*6+[seen]*6))
    return [[0xE00+i,v] for i,v in enumerate(b)]
if __name__=='__main__':
    raw=[[0x90+i,255] for i in range(32)]+data(0x3FFFFF,0x3FFFFF-4)
    J=[]
    for p in map(int,sys.argv[1:]):
        J.append(job('tl',0x42,p,k(*[(190+7*i,'A') for i in range(p)],(255,'B'),(300,'B'),*[(340+14*i,'A') for i in range(22)]),665,raw=raw))
    for n,L in run(J,3): print(n,L)
