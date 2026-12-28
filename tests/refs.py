# find movw/movt pairs (any reg) loading an address, literal words, and bl callers of a function
import struct,sys
def enc(r,o):
    a,b=struct.unpack_from('<HH',r,o);op=a&0xFBF0
    if op not in(0xF240,0xF2C0) or b&0x8000: return None
    return ('w' if op==0xF240 else 't',(b>>8)&15,(a&15)<<12|((a>>10)&1)<<11|((b>>12)&7)<<8|b&255)
class R:
    def __init__(s,n,end=0xB8000):
        s.r=open(f'roms/{n}.bin','rb').read();s.p={};s.bl={};lo={}
        for o in range(0x11000,end-4,2):
            e=enc(s.r,o)
            if e:
                if e[0]=='w':lo[e[1]]=(o,e[2])
                elif e[1] in lo and o-lo[e[1]][0]<=40: s.p.setdefault(e[2]<<16|lo[e[1]][1],[]).append((s.x(lo[e[1]][0]),e[1]))
            a,b=struct.unpack_from('<HH',s.r,o)
            if a&0xF800==0xF000 and b&0xD000==0xD000:
                S=(a>>10)&1;i1=1-(((b>>13)&1)^S);i2=1-(((b>>11)&1)^S);v=(S<<24|i1<<23|i2<<22|(a&0x3FF)<<12|(b&0x7FF)<<1)
                if S:v-=1<<25
                s.bl.setdefault(s.x(o)+4+v,[]).append(s.x(o))
    @staticmethod
    def x(o):return 0x10000000+o-0x11000
if __name__=='__main__':
    n=R(sys.argv[1])
    for a in sys.argv[2:]:
        v=int(a,16);print(a,'pairs',[(hex(x),f'r{g}') for x,g in n.p.get(v,[])],'bl from',[hex(x) for x in n.bl.get(v,[])])
