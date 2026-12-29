import sys,glob,random,struct
from bench import *
RECS=[open(f,'rb').read()[:0x4000] for f in sorted(glob.glob('recs/*.bin'))]
used=lambda b:struct.unpack('<I',b[0x10c:0x110])[0]
class F(Rom):
    def __init__(s,rom,ram,seed=1):
        super().__init__(rom,ram);u=s.u;s.rnd=random.Random(seed);s.log=[]
        s.hooked={0x10093a22:s.erase,0x100937ac:s.read,0x10093a0e:s.prog,0x100671fc:lambda:0,0x1002a818:lambda:s.rnd.randrange(1<<30),0x10067214:s.oops}
        [s.u.hook_add(UC_HOOK_CODE,s.hit,None,a,a) for a in s.hooked]
    def r(s,i): return s.u.reg_read(UC_ARM_REG_R0+i)
    def oops(s): raise Exception('game assert, called from %x'%s.u.reg_read(UC_ARM_REG_LR))
    def hit(s,u,a,z,_):
        f=s.hooked.get(a)
        if f: v=f(); u.reg_write(UC_ARM_REG_R0,v or 0); u.reg_write(UC_ARM_REG_PC,u.reg_read(UC_ARM_REG_LR)|1)
    def at(s,a): return (a&0xffffff)|0x60000000
    def erase(s): s.log.append(s.at(s.r(1)) if s.r(1)>0x1000 else s.at(s.r(0)));s.u.mem_write(s.log[-1],b'\xff'*0x1000)
    def read(s): s.u.mem_write(s.r(3),bytes(s.u.mem_read(s.at(s.r(1)),s.r(2))))
    def prog(s): s.u.mem_write(s.at(s.r(1)),bytes(s.u.mem_read(s.r(3),s.r(2))))
    def home(s,b): b=b[:0x4000]; s.u.mem_write(0x60e4e000,b+b'\xff'*(0x4000-len(b)))
    def lists(s,a=0x208,n=16): return bytes(s.u.mem_read(0x18000294+a,n))
    def lists2(s): return s.lists(0xfa8,20)+s.lists(0xe04,4)
    def rec(s,a): b=bytes(s.u.mem_read(a,0x4000));return b[:used(b)]
CLEAR={a:0 for a in list(range(0x208,0x218))+list(range(0xe00,0xed0))+list(range(0xfa0,0xffc))}
OLD='roms/neon.bin';NEW='/home/user/paradise-ultimate/out/62.bin'
RAMO,RAMN='GdO_t/ram_home.bin','Gu5n_t/ram_r.bin'
def place(m,p): 
    m.u.mem_write(0x18000294+0x203,bytes([1 if p>2 else p]));m.u.mem_write(0x18000294+0xf04,bytes([p]))
def A():   # the three planets: the same as the original in every step
    o,n=F(OLD,RAMO),F(NEW,RAMN);o.reset(CLEAR);n.reset(CLEAR);R=random.Random(5);k=0
    def same(what,f):
        a,b=f(o),f(n); assert a==b,(what,a,b)
    for step in range(60):
        p=R.randrange(3);rec=RECS[R.randrange(len(RECS))]
        for m in(o,n): m.home(rec);place(m,p)
        if R.random()<.08:
            for m in(o,n): m.u.mem_write(0x60e4e000+0x1200,b'\1\2\3\4')   # damaged: must be refused
        same('move in',lambda m:m.call(0x10019e6c,p)&255)
        same('lists',lambda m:m.lists());same('latest',lambda m:m.call(0x10019a20)&0xffff)
        for q in range(3):
            same('count',lambda m:m.call(0x10019a7c,q));
            for s in range(8): same('id',lambda m:m.call(0x10019ad0,q,s)&0xffff)
        for ex in(0,1):
          for m in(o,n): m.u.mem_write(0x18000294+0x85,bytes([7*ex]));m.rnd=random.Random(step);m.u.mem_write(0x18060000,b'\0'*16)
          for q in range(3):
            for w in range(2):
              for sec in range(1+ex): same('outside',lambda m:(m.call(0x10019b1c,0x18060000,q,w,sec),bytes(m.u.mem_read(0x18060000,8)),m.lists()))
        if R.random()<.15:
            h=R.randrange(24);a=0x60e52000+h*0x4000+0x1000
            for m in(o,n): m.u.mem_write(a,bytes(x^0x5A for x in m.u.mem_read(a,64)))
        same('boot check',lambda m:m.call(0x10019f38)&255);same('lists',lambda m:m.lists());k+=1
    same('homes in the flash',lambda m:bytes(m.u.mem_read(0x60e52000,24*0x4000)))
    same('addresses',lambda m:[(m.call(0x1001984c,i),m.call(0x10019888,i),m.call(0x100198d4,i+215)) for i in range(33)])
    for f in list(range(0,600))+[0x7ffe,0x7fff,65535]: assert bool(n.call(0x100198d4,f)&255)==(220<=f<253 or 348<=f<384),f
    assert n.lists2()==bytes(24); print('planets: 60 moves the same as in the original; sectors erased',len(o.log),len(n.log),o.log==n.log)
def B():   # the fields: own homes, own order, nobody else is touched
    n=F(NEW,RAMN);n.reset(CLEAR);R=random.Random(9);want={p:[] for p in range(9)};size={p:4 if 3<=p<=5 else 8 for p in range(9)};slot={p:{} for p in range(9)};cnt=[0]*9
    addr=lambda p,s:0x60e52000+(8*p+s)*0x4000 if p<3 else 0x60dbe000+((4*(p-3) if p<6 else 8*(p-3)-12)+s)*0x4000
    seen=set()
    fam=lambda p:p-2 if p>2 else None
    order=[q for q in range(9) for _ in range(11)];R.shuffle(order)
    for step,p in enumerate(order):
        rec=RECS[step%len(RECS)];n.home(rec);place(n,R.randrange(9));k=len(n.log)
        assert n.call(0x10019e6c,p)&255==1; s=cnt[p]%size[p];slot[p][s]=rec;cnt[p]+=1
        assert set(n.log[k:])=={addr(p,s)+0x1000*i for i in range(4)}; seen|=set(n.log[k:])
        for q in range(9):
            place(n,q);pl=1 if q>2 else q;c=min(cnt[q],size[q]);assert n.call(0x10019a7c,pl)==c
            ids=[n.call(0x10019ad0,pl,t)&0xffff for t in range(size[q])];assert all((i!=0)==(t in slot[q]) for t,i in enumerate(ids))
            for t,i in enumerate(ids):
                if i:
                    f=n.call(0x10024c9c,i);h=n.call(0x100196cc,f);assert n.call(0x100198d4,f)&1 and n.call(0x1001984c,h)==addr(q,t),(q,t,i,f,h)
        last=n.call(0x10019a20)&0xffff;f=n.call(0x10024c9c,last);assert n.call(0x1001984c,n.call(0x100196cc,f))==addr(p,s)
        if step in(44,98):
            assert n.call(0x10019f38)&255==1
            for q in range(9):
                for t,r in slot[q].items(): assert n.rec(addr(q,t))==r[:used(r)],(q,t)
    ids=[]
    for q in range(9):
        place(n,q); ids+=[n.call(0x10019ad0,1 if q>2 else q,t)&0xffff for t in range(size[q])]
    assert len(set(ids))==60 and min(ids)>60000;print('fields: 99 moves; all',len(set(ids)),'homes full, each with its own number; written only',hex(min(seen)),'-',hex(max(seen)+0x1000))
    print('all homes counted:',sum(n.call(0x10011876-0x10011876+SY['homes_all'],q) for q in range(3)))
    # who is outside: only its own residents, never the same twice, both areas
    for q in range(9):
        place(n,q);pl=1 if q>2 else q;own=set(n.call(0x10019ad0,pl,t)&0xffff for t in range(8))
        for own2 in(0,7):
          n.u.mem_write(0x18000294+0x85,bytes([own2]));n.u.mem_write(0x18000294+0xf06,bytes([0xa0|own2]))
          for r in range(12):
            l=[]
            for sec in range(1+(own2 and size[q]==8)): n.u.mem_write(0x18060000,bytes(16));c=n.call(0x10019b1c,0x18060000,pl,r&1,sec);l+=[x for x in struct.unpack('<8H',bytes(n.u.mem_read(0x18060000,16))) if x]
            assert set(l)<=own and len(set(l))==len(l) and 2<=len(l)<=8,(q,own2,l)
    print('outside: 216 choices good')
    # a damaged home on starting
    for q in range(3,9):
        place(n,q);m=n.lists2();a=addr(q,2);keep=bytes(n.u.mem_read(a+0x1000,64));n.u.mem_write(a+0x1000,bytes(x^0x5A for x in keep));assert n.call(0x10019f38)&255==0
        assert n.call(0x10019a7c,1)==2 and n.call(0x10019f38)&255==1; x=n.lists2();assert all(x[i]==m[i] for i in range(24) if i//4!=q-3)
        n.home(RECS[3]);assert n.call(0x10019e6c,q)==1 and n.call(0x10019a7c,1)==3 and n.rec(a)==RECS[3][:used(RECS[3])]
    print('damaged homes: the ones before stay, the free ones are used again')
    # family -> place
    print('families go to',[n.call(SY['own_place'],f) for f in range(0,10)],'; original planets',[F(OLD,RAMO).call(0x10003ca0,f) for f in range(0,10)])
def Cc():  # a save from before: nothing there
    n=F(NEW,RAMN);
    for junk in(0,0xff,0x55):
        n.reset({**CLEAR,**{a:junk for a in [*range(0xe00,0xed0),*range(0xfa0,0xffc)]}})
        for q in range(9): place(n,q);assert n.call(0x10019a7c,1 if q>2 else q)==0
        assert n.call(0x10019a20)==0 and n.call(0x10019f38)&255==1
    print('old saves: every field starts empty')
def D():  # a save of version 4 with full homes; with and without ParaLab's AWAKE switch
    import itertools
    n=F(NEW,RAMN);B0=0x18000294;R=random.Random(4)
    bits=lambda q,recs:sum({FID(q,i):1<<i for i in range(22)}.get(struct.unpack_from('<H',r,0xc)[0],0) for r in recs)
    for trial in range(24):
        n.reset(CLEAR);n.u.mem_write(B0+0x114,struct.pack('<H',4018)); place(n,0)
        n.call(SY['field_data']); homes={q:[] for q in range(3,9)}; n.u.mem_write(B0+0xE08,bytes(0x90))
        for q in range(3,9):
            for i in range(R.randrange(0,11)): r=RECS[R.randrange(len(RECS))]; n.home(r); assert n.call(0x10019e6c,q)&255==1
        lists=n.lists2(); ids={}
        for q in range(3,9): place(n,q); ids[q]=[n.call(0x10019ad0,1,t)&0xffff for t in range(8)]
        fl=bytes(n.u.mem_read(0x60dbe000,36*0x4000))
        # back to the layout of version 4
        g=n.lists(0xe04,4); n.u.mem_write(B0+0xFBC,g); n.u.mem_write(B0+0xE00,bytes(0xD0)); awake=trial%3
        if awake: n.u.mem_write(B0+0xFBC,b'\xa7')
        if trial%2: n.u.mem_write(B0+0x90,struct.pack('<8I',*[R.randrange(1<<22) for _ in range(8)])); 
        book=n.lists(0x90,32); n.call(SY['check_place']) if trial%4 else n.call(0x10019a7c,1)
        assert n.lists(0xe00,4)==b'UTM5'; l=n.lists2()
        if not awake: assert l==lists,(l.hex(),lists.hex()); assert n.lists(0xFBC,4)==bytes(4)
        else: assert l[:20]==lists[:20] and l[21:]==lists[21:]; assert n.lists(0xFBC,4)==b'\xa7\0\0\0'
        for q in range(3,9): place(n,q); assert [n.call(0x10019ad0,1,t)&0xffff for t in range(8)]==ids[q]
        w=struct.unpack('<12I',n.lists(0xE08,48))
        for q in range(3,9):
            want=0
            for t in range(4 if q<6 else 8):
                if ids[q][t]: 
                    a=n.call(0x1001984c,n.call(0x100196cc,n.call(0x10024c9c,ids[q][t]))); c=struct.unpack('<H',bytes(n.u.mem_read(a+0x10a,2)))[0]
                    for z in range(3,9):
                        for i in range(22):
                            if FID(z,i)==c: assert w[z-3]>>i&1,(q,t,c)
        assert w[0]&(1<<5) and not any(w[6:]) and n.lists(0x90,32)[16:]==book[16:]
        # another one moves to Glacier: the next free or the oldest home, AWAKE stays as it was
        n.home(RECS[5]); before=l[21]; place(n,8); assert n.call(0x10019e6c,8)&255==1; assert n.lists(0xFBC,1)==(b'\xa7' if awake else b'\0'); assert n.call(0x10019f38)&255==1
        if before!=0xFF: assert bin(n.lists(0xE05,1)[0]).count('1')==bin(before).count('1')+1,(before,n.lists(0xE05,1))
    # a Neon save with ParaLab's switches on: they stay on
    n.reset({**CLEAR,0xFBC:0xA7,0xFC0:9,0xFC8:0xD3}); n.call(SY['check_place']); assert n.lists(0xFBC,1)==b'\xa7' and n.lists(0xFC0,1)==b'\x09' and n.lists(0xFC8,1)==b'\xd3'
    print('24 saves of version 4 taken over: nobody lost, Tama File filled, AWAKE left alone')
def FID(q,i):
    f=q-3
    if f<3: return 2002+f if not i else 3004+4*f+i if i<5 else 4013+16*f+i if i<21 else 4066+f
    return 2003+22*f+(0 if not i else 1000+i if i<5 else 2000+i)
SY=dict((n,int(a,16)) for a,n in (l.split() for l in open('/home/user/paradise-ultimate/out/helper.sym')))
if __name__=='__main__': {'A':A,'B':B,'C':Cc,'D':D}[sys.argv[1]]()
