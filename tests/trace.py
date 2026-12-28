from bench import *
import collections
r=Rom('roms/neon.bin','GdO_t/ram_home.bin')
for a in (0x10076f18,0x10076e90,0x100611b4,0x10093770,0x10006a70,0x10005bac,0x10093608,0x10000e0c,0x1000fb80,0x1005f13c): r.stub(a)
r.reset({0x114:0x3c,0x115:0x10,0x128:5<<2,0x129:0x1f,0x203:1}); C=collections.deque(maxlen=4000); last=[0]
def blk(uc,a,z,_):
    lr=uc.reg_read(UC_ARM_REG_LR)
    if not C or C[-1]!=(a,lr): C.append((a,lr))
r.u.hook_add(UC_HOOK_BLOCK,blk)
try: r.call(0x1001011C,1)
except Exception as e: print(e)
seen=[]
for a,lr in C:
    if (a,lr) not in seen: seen.append((a,lr))
print([f'{a:x}<{lr:x}' for a,lr in seen][:40]); print(r.miss[:5])
