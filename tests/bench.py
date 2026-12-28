import struct,sys
from unicorn import *
from unicorn.arm_const import *
class Rom:
    def __init__(s,rom,ram):
        s.f=open(rom,'rb').read();s.ram=open(ram,'rb').read();u=s.u=Uc(UC_ARCH_ARM,UC_MODE_THUMB|UC_MODE_MCLASS)
        u.mem_map(0x10000000,0x1000000);u.mem_write(0x10000000,s.f[0x11000:]);n=(len(s.ram)+0xffff)&~0xffff;u.mem_map(0x18000000,max(n,0x80000))
        u.mem_map(0x60000000,0x1000000);u.mem_write(0x60000000,s.f)
        u.mem_map(0,0x20000)   # start-up area
        u.mem_write(0,open('low.bin','rb').read()); s.miss=[]
        def bad(uc,t,a,z,v,_):
            s.miss.append(hex(a)); uc.mem_map(a&~0xfff,0x1000); return True
        u.hook_add(UC_HOOK_MEM_UNMAPPED,bad)
        s.stubs={}
        def code(uc,a,z,_):
            if a in s.stubs: uc.reg_write(UC_ARM_REG_R0,s.stubs[a]); uc.reg_write(UC_ARM_REG_PC,uc.reg_read(UC_ARM_REG_LR)|1)
        s.code=code
    def stub(s,a,v=0): s.u.mem_write(a,bytes([v,0x20,0x70,0x47]))
    def reset(s,pokes={}):
        s.u.mem_write(0x18000000,s.ram)
        for a,v in pokes.items(): s.u.mem_write(0x18000294+a,bytes([v&255]))
    def call(s,at,*args):
        u=s.u;u.reg_write(UC_ARM_REG_SP,0x18070000)
        for r,v in zip((UC_ARM_REG_R0,UC_ARM_REG_R1,UC_ARM_REG_R2,UC_ARM_REG_R3),args): u.reg_write(r,v&0xffffffff)
        u.reg_write(UC_ARM_REG_LR,0x10f00001)
        u.emu_start(at|1,0x10f00000,count=60000000)
        if u.reg_read(UC_ARM_REG_PC)&~1!=0x10f00000: raise Exception('no return %x'%u.reg_read(UC_ARM_REG_PC))
        return u.reg_read(UC_ARM_REG_R0)
    def b(s,a,n=1): return int.from_bytes(s.u.mem_read(0x18000294+a,n),'little')
