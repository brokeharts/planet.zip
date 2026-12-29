# the baked look of a child (body, eyes, colour): Ice game / Neon against planet.zip, byte for byte.  bake.py FAMILY SEED N
from homes_bench import F; import struct,sys,random
class M(F):
    def __init__(s,rom,ram,A):
        super().__init__(rom,ram); s.A=A; s.own=0x18000294 if 'glacier' not in rom else 0x18000be8
        if 'glacier' in rom: s.u.mem_write(0,open('low_glacier.bin','rb').read())
        s.hooked={A[0]:s.erase,A[1]:s.read,A[2]:s.prog,A[3]:lambda:0,A[4]:s.oops,A[5]:lambda:0x40}
    def bake(s,body,eyes,col):
        s.u.mem_write(0x18000000,s.ram); P=0x18060000; b=bytearray(0x600)
        struct.pack_into('<IHHB',b,8,1,body,eyes,col&255); struct.pack_into('<H',b,0x10a,body); s.u.mem_write(P,bytes(b)); s.log=[]
        if s.own: s.u.mem_write(s.own+0x114,struct.pack('<H',1)); s.u.mem_write(s.own+0x129,bytes([5]))
        s.call(s.A[6],P); a=s.log[0]; r=bytes(s.u.mem_read(a,0x4000)); return r[:struct.unpack_from('<I',r,0x10c)[0]]
NE=(0x10093a22,0x100937ac,0x10093a0e,0x100671fc,0x10067214,0x100938e2,0x10092ad0)
GL=(0x100910f8,0x10090dc4,0x10091026,0x10068370,0x10068388,0x10090f04,0x100900f4)
fam,seed,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);R=random.Random(seed)
new=M('/home/user/paradise-ultimate/out/t30.bin','Gra_t/ram_r.bin',NE)
if fam=='glacier': old=M('roms/glacier.bin','Xram_t/ram_r.bin',GL); g=open('roms/glacier.bin','rb').read(); ids=[i for i in struct.unpack_from('<134H',g,0xaed64+10)]
else: old=M('roms/neon.bin','Xramn_t/ram_r.bin',NE); r=open('roms/neon.bin','rb').read(); ids=list(struct.unpack_from('<220H',r,0xb0a4a))

import os;D=f'bk_{fam}{seed}';os.makedirs(D,exist_ok=True)
for k in range(N):
    c=(R.choice(ids),R.choice(ids),R.choice([-1]+list(range(16))))
    for m,q in ((old,'a'),(new,'b')): open(f'{D}/{k}_{c[0]}_{c[1]}_{c[2]}.{q}','wb').write(m.bake(*c))
