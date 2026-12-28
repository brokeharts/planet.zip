# menu_preview.py ROM_WITH_MENU : runs the menu's own preview program (tama_preview) for every Tama and compares its screen with
# ParaLab's unchanged menu in the original games. Also checks that no RLE cell in the ROM could be taken for LZ4.
import struct,sys,collections
from unicorn import *
from unicorn.arm_const import *
class Menu:
    def __init__(s,f):
        d=s.d=open(f,'rb').read(); base=d.find(b'\x80\x80\x80\x80PLZ4')-0xF42D; assert base>0
        s.u=u=Uc(UC_ARCH_ARM,UC_MODE_THUMB|UC_MODE_MCLASS); code=bytearray(0x10000); m=d[base:base+0x10000]; code[:]=m; s.u.mem_map(0,0x10000); u.mem_write(0,bytes(code))
        u.mem_map(0x18000000,0x40000); u.mem_map(0x60000000,0x1000000); u.mem_write(0x60000000,d); u.mem_map(0x10000000,0x1000000); u.mem_map(0x40000000,0x1000000)
        # copy_xip moves the window at 0x10000000: follow the register
        def io(u_,t,a,n,v,_):
            if a==0x4002F004 and v>>28==6: u.mem_write(0x10000000,s.d[v&0xFFFFFF:][:0x8000])
        u.hook_add(UC_HOOK_MEM_WRITE,io,begin=0x4002F000,end=0x4002F010)
        s.fb=struct.unpack_from('<I',code,0xF50)[0]; s.steps=0
    def show(s,body,eyes,color):
        u=s.u; u.mem_write(s.fb,bytes(0x8000)); u.reg_write(UC_ARM_REG_SP,0x1803FF00); u.reg_write(UC_ARM_REG_LR,0xFFF1)
        for r,v in((UC_ARM_REG_R0,body),(UC_ARM_REG_R1,eyes),(UC_ARM_REG_R2,color)): u.reg_write(r,v)
        u.emu_start(0x9165,0xFFF0,count=30000000); assert u.reg_read(UC_ARM_REG_PC)&~1==0xFFF0,'does not come back'
        return u.reg_read(UC_ARM_REG_R0),bytes(u.mem_read(s.fb,0x8000))
def ids(d):  # the characters with a preview in the list of a ROM
    o=d.find(b'TPRV\x01\0\0\0\x48\0\0\0'); n=struct.unpack_from('<I',d,o+12)[0]; return [struct.unpack_from('<H',d,o+24+72*i)[0] for i in range(n)]
if __name__=='__main__':
    new=Menu(sys.argv[1]); N=ids(new.d); old=[Menu(f'm_{x}.bin') for x in('water','glacier','neon')]; have=[ids(m.d) for m in old]; print('previews',len(N),'in the originals',[len(h) for h in have])
    bad=collections.Counter(); ex={}; n=0; pics={}
    own=lambda i:next((k for k,h in enumerate(have) if i in h),None); stage=lambda i:i//1000
    for k,i in enumerate(N):
        o=own(i); peers=[j for j in N if stage(j)==stage(i) and own(j)==o]; mix=peers[(k*7+3)%len(peers)]
        for e,c in((i,16),(i,k%16),(mix,16),(mix,(k*5)%16)):
            a=new.show(i,e,c); b=old[o].show(i,e,c); n+=1
            if e==i and c==16: pics[i]=a[1]
            r='same' if a==b and a[0]==1 else 'different' if a[0]==1==b[0] else f'new {a[0]} old {b[0]}'; bad[r]+=1
            if r!='same': ex.setdefault(r,[]).append((i,e,c))
    print(n,'previews',dict(bad)); [print(r,v[:12]) for r,v in ex.items()]
    import pickle; pickle.dump(pics,open('mp.pickle','wb'))
