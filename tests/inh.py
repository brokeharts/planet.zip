from unicorn.arm_const import *
from homes_bench import F; import random,struct,collections
from tables import *
o=F('roms/neon.bin','GdO_t/ram_home.bin');n=F('/home/user/paradise-ultimate/out/t28.bin','Gra_t/ram_r.bin')
R=random.Random(3);T=collections.Counter()
def run(m,p,w,own,eye,col,mate,seed):
    m.reset({**{0x114:own&255,0x115:own>>8,0x116:eye&255,0x117:eye>>8,0x129:0x60|col,0x11e:3,0x203:p},**({0xf04:w} if m is n else {})})
    m.rnd=random.Random(seed); u=m.u;u.reg_write(UC_ARM_REG_SP,0x18070000);u.reg_write(UC_ARM_REG_R0,mate);u.reg_write(UC_ARM_REG_LR,0x10f00001);u.emu_start(0x1001011d,0x100104b0,count=30000000);assert u.reg_read(UC_ARM_REG_PC)&~1==0x100104b0; return m.b(0x116,2),m.b(0x129)&31,m.b(0x11e,2),m.b(0x129)&0xe0
import subprocess
for k in range(360):
    w=k%9;p=1 if w>2 else w;own=R.choice(ADULT[w]);mate=R.choice(ADULT[w]);eye=60000;c=R.randrange(16)
    b=run(n,p,w,own,eye,c,mate,k)
    if w<3: a=run(o,p,w,own,eye,c,mate,k);assert a==b,(a,b);T['same as Neon']+=1
    assert b[0] in (eye,mate) and b[2]==4,(b,mate); T[('field ' if w>2 else 'planet ')+('own eyes' if b[0]==eye else "partner's eyes")]+=1; T[('field ' if w>2 else 'planet ')+('own colour' if b[1]==c else "other colour")]+=1
print(dict(T))
