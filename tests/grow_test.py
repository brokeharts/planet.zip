from bench import *
import itertools,random,sys
NEW=Rom('/home/user/paradise-ultimate/out/t15.bin','GdN_t/ram_home.bin');OLD=Rom('roms/neon.bin','GdO_t/ram_home.bin')
for r in (NEW,OLD):
    for a in (0x10076f18,0x10076e90,0x100611b4,0x10093770,0x10006a70,0x10005bac,0x10093608,0x10000e0c): r.stub(a)
KID=[2135,2157,2178,2002,2003,2004,2069,2091,2113]
from tables import TEEN,ADULT,SECRET
def st(stage): return (0x08&~0x1c)|stage<<2
def grow(r,stage,cid,place,food=(),mist=0,hist=None,extra={}):
    pl=place if place<3 else 1; hist=[place]*4 if hist is None else hist
    p={0x114:cid,0x115:cid>>8,0x116:cid,0x117:cid>>8,0x128:st(stage),0x203:pl,0xF04:place,0x143:mist,0x131:len(hist),0x13E:len(food),0x12F:4}
    p.update({0x132+i:h for i,h in enumerate(hist)}); p.update({0x13F+i:f for i,f in enumerate(food)}); p.update(extra)
    r.reset(p); r.call(0x10068158,1); r.call(0x100106E8,1,0)
    return r.b(0x114,2),(r.b(0x128)>>2)&7,[r.b(0x132+i) for i in range(r.b(0x131))],bytes(r.u.mem_read(0x18000294,0xF04))
bad=0;n=0
def ck(ok,*a):
    global bad,n; n+=1
    if not ok: bad+=1; bad<12 and print('WRONG',*a)
for p in range(9):                                                   # baby -> kid
    g=grow(NEW,2,1001,p); ck(g[:3]==(KID[p],3,[p]*4),'kid',p,g[:3])
    if p<3: o=grow(OLD,2,1001,p); ck(g[3]==o[3],'kid memory',p)
own=lambda p,l:(18+3*p if p<3 else 3*(p-3))+l
for p in range(9):                                                   # kid -> teen, teen -> adult
    for line in range(4):
        food=[own(p,line)]*3 if line<3 else []
        g=grow(NEW,3,KID[p],p,food); ck(g[:2]==(TEEN[p][line],4),'teen',p,line,g[:3])
        if p<3: ck(g[3]==grow(OLD,3,KID[p],p,food)[3],'teen memory',p,line)
        for mist,grade in ((0,1),(1,1),(2,2),(5,2),(6,3),(20,3),(0,0)):
            x={0x14B:5,0x14C:5} if grade==0 else {}
            for shell in ({},{'s':1}):
                e=dict(x)
                g=grow(NEW,4,TEEN[p][line],p,food,mist,extra=e); ck(g[:2]==(ADULT[p][line*4+grade],5),'adult',p,line,mist,g[:2],ADULT[p][line*4+grade])
                if p<3: ck(g[3]==grow(OLD,4,TEEN[p][line],p,food,mist,extra=e)[3],'adult memory',p,line,mist)
                break
print('growing',n,'cases,',bad,'wrong'); 
if NEW.miss or OLD.miss: print('unmapped',NEW.miss[:5],OLD.miss[:5])
print('sample Land:',[grow(NEW,3,2002,3,[own(3,l)]*3 if l<3 else [])[0] for l in range(4)],[grow(NEW,4,3006,3,[1]*3,m)[0] for m in (0,2,6)])
print('counter-check, original ROM asked for Land:',grow(OLD,3,2002,3,[0]*3)[0],'(must not be 3005)')
# secret adult: friends from two editions as a teen (+0x180,+0x184), care grade 2, a shell (runtime +0xD2)
n=bad=0
for p in range(9):
    for line in range(4):
        for shell in range(0,10):
            for f in (0,1):
                e={0x180:f,0x184:f}; food=[own(p,line)]*3 if line<3 else []; res=[]
                for r in ([NEW,OLD] if p<3 else [NEW]):
                    pl=min(p,1) if p>2 else p
                    q={0x114:TEEN[p][line]&255,0x115:TEEN[p][line]>>8,0x116:TEEN[p][line]&255,0x117:TEEN[p][line]>>8,0x128:st(4),0x203:pl if p<3 else 1,0xF04:p,0x143:3,0x13E:len(food),**{0x13F+i:v for i,v in enumerate(food)},**e}
                    r.reset(q); r.u.mem_write(0x18001290+0xD2,bytes([shell,0])); r.call(0x10068158,1); r.call(0x100106E8,1,0); res.append(r.b(0x114,2))
                if p<3: ck(res[0]==res[1],'secret as original',p,line,shell,f,res)
                else:
                    want=ADULT[p][line*4+2]; sec=SECRET[p]
                    ck(res[0] in (want,sec),'secret',p,line,shell,f,res)
                    if res[0]==sec: seen=globals().setdefault('S',{}).setdefault((p,line,f),0); S[(p,line,f)]+=1
print('secret',n,'cases,',bad,'wrong; fields where it came:',sorted(globals().get('S',{}).items()))
