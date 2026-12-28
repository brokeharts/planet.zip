from g import *
import shutil,re
from last import fr
def one(n):
    a=open(f'g_{n}.bin','rb').read(); b=open(f'G{n}_t/chip_after.bin','rb').read(); assert a[0x11000:0xD85000]==b[0x11000:0xD85000]; open(f'g_re_{n}.bin','wb').write(a[:0x11000]+b[0x11000:]); return n,go('re_'+n,'12:>18,'+','.join(f'188:{q}' for q in Q),every=20,end=190)
W={'land_water':(2002,3,1,4),'newtama_glacier':(2157,3,1,8),'land_newtama':(2002,3,1,1),'cosmic_sky':(2135,3,1,5),'e3_Land_1':(3006,4,1,3),'e3_Forest_3':(3073,4,1,6),'hour_3_4':(2003,3,1,4),'e4_Glacier_2':None}
with cf.ThreadPoolExecutor(4) as ex:
    for n,L in ex.map(one,W):
        v=val(L); t=(v['id'],v['stage'],v['planet'],v['place']); print(n,'OK' if not v['bad'] and (t==W[n] if W[n] else t[1:]==(5,1,8)) else f'WRONG want {W[n]}',t)
