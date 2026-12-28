# growing up puts the new one into the Tama File: kid -> teen -> adult in every place
from g import *
from tables import *
import struct,sys
KID=[2135,2157,2178,2002,2003,2004,2069,2091,2113]
def fid(q,i):
    f=q-3
    if f<3: return 2002+f if not i else 3004+4*f+i if i<5 else 4013+16*f+i if i<21 else 4066+f
    return 2003+22*f+(0 if not i else 1000+i if i<5 else 2000+i)
J=[]
for a in sys.argv[2:]:
    stage,pc,line=map(int,a.split(',')); pl=1 if pc>2 else pc; own=(18+3*pc if pc<3 else 3*(pc-3))+line
    J.append((f'f{stage}_{pc}_{line}',dict(stage=stage,id=KID[pc] if stage==3 else TEEN[pc][line],planet=pl,place=pc,age=86397,hist=[pc]*4,food=[own]*3 if line<3 else []),'12:>30,458:=r',dict(end=462,every=10)))
for (n,L) in run(J,int(sys.argv[1])):
    r=open(f'G{n}_t/ram_r.bin','rb').read()[0x294:]; pc=int(n[3]); i=struct.unpack_from('<H',r,0x114)[0]
    P=struct.unpack_from('<3I',r,0x90); E=struct.unpack_from('<13I',r,0xE00)
    known=[fid(q,k) for q in range(3,9) for k in range(22) if E[2+q-3]>>k&1]
    ok=(i in known) if pc>2 else any(P); print(n,'now',i,'stage',(r[0x128]>>2)&7,'known',known,[bin(x).count('1') for x in P],'OK' if ok and not L else 'WRONG',L,flush=True)
