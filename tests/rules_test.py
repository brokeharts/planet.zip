from bench import *
import random,collections
random.seed(5)
from tables import *
NEW=Rom('/home/user/paradise-ultimate/out/t18.bin','GdN_t/ram_home.bin');OLD=Rom('roms/neon.bin','GdO_t/ram_home.bin')
sym={l.split()[1]:int(l.split()[0],16) for l in open('/home/user/paradise-ultimate/out/helper.sym')}
bad=n=0
def ck(ok,*a):
    global bad,n; n+=1
    if not ok: bad+=1; bad<12 and print('WRONG',*a)
def pk(pl,place,h=(),f=()): return {0x203:pl,0xF04:place,0x131:len(h),0x13E:len(f),**{0x132+i:v for i,v in enumerate(h)},**{0x13F+i:v for i,v in enumerate(f)}}
hist=lambda r:[r.b(0x132+i) for i in range(r.b(0x131))]
def model(h):
    c=collections.Counter(h); w=[p for p in range(9) if c[p]>=4]
    if w: return w[-1]
    if len(h)==12: m=max(c.values()); return next(x for x in reversed(h) if c[x]==m)
    return 9
for t in range(1500):                                   # planets only: like the original
    h=[random.randrange(3) for _ in range(random.randrange(0,13))]; f=[random.randrange(27) for _ in range(random.randrange(5))]; pl=random.randrange(3)
    a=[]
    for r in (NEW,OLD):
        r.reset(pk(pl,pl,h,f)); w=r.call(0x100813CC); u=r.call(0x10081450); l=r.call(0x100814D4); r.call(0x1008187C); a.append((w if w<3 else None,u if u<3 else None,l,hist(r)[:r.b(0x131)]))
    ck(a[0]==a[1],'planets',h,f,pl,a)
EX=[[0,1,2],[1,0,2],[1,2,0],[0,1,2],[0,1,2],[0,1,2]]
for t in range(1500):                                   # nine places: like the rules
    k=random.sample(range(9),random.randrange(1,7)); h=[random.choice(k) for _ in range(random.randrange(0,13))]; f=[random.randrange(27) for _ in range(random.randrange(5))]; p=random.randrange(3,9)
    NEW.reset(pk(1,p,h,f)); w=NEW.call(0x100813CC); ck(w==model(h),'winner',h,w)
    c=[0]*3
    for x in f:
        l=EX[p-3][x-21] if 21<=x<24 else x-3*(p-3)
        if 0<=l<3: c[l]+=1
    m=max(c); want=c.index(m) if m and c.count(m)==1 else 3; ck(NEW.call(0x100814D4)==want,'food',p,f)
    NEW.call(0x1008187C); ck(hist(NEW)==([x for x in h if x!=w]),'drop',h,hist(NEW))
for fam in range(0,11):
    for kind in range(0,30):
        NEW.reset(pk(1,1)); OLD.reset(pk(1,1)); a=NEW.call(sym['food_rejected'],fam,kind)&255; o=OLD.call(0x1001EE20,fam,kind)&255
        ck(a==(o if not 1<=fam<=6 else int(not(3*fam-2<=kind<=3*fam or 22<=kind<=24))),'reject',fam,kind,a)
    for pl in range(3):
        NEW.reset(pk(pl,pl)); OLD.reset(pk(pl,pl))
        ck(NEW.call(sym['own_planet'],fam)==(1 if 1<=fam<=6 else OLD.call(0x10003CA0,fam)),'own',fam); ck(NEW.call(sym['friend_planet'],fam)==OLD.call(0x10003CA0,fam),'friend',fam)
        ck(NEW.call(0x1000B638,pl)==OLD.call(0x1000B638,pl),'icon')
for (pl,pc) in [(p,p) for p in range(3)]+[(1,p) for p in range(3,9)]:   # moving: every place to every place
    for (ql,qc) in [(p,p) for p in range(3)]+[(1,p) for p in range(3,9)]:
        for stage in (2,3):
            for scr in (0x8A,0x1C):
                q=pk(pl,pc,[pc]*4); q.update({0x128:8&~0x1c|stage<<2,0xF05:qc if ql==1 else 0,**{0x15E+i:7 for i in range(6)}})
                NEW.reset(q); NEW.u.mem_write(0x1800136C,bytes([scr,0]))
                NEW.stub(0x1000fb80); NEW.stub(0x10093770); NEW.stub(0x100611b4); NEW.stub(0x10076f18); NEW.stub(0x10076e90)
                NEW.call(0x10068158,1); NEW.call(0x10011C00,ql)
                want=qc if (ql!=1 or scr==0x8A) else (pc if pl==1 else 1); got=(NEW.b(0x203),NEW.b(0xF04)); pend=NEW.call(0x10011B74,1)&255; clock=[NEW.b(0x15E+i) for i in range(6)]
                ck(got==(ql,want) and NEW.b(0xF05)==0,'move',(pl,pc),(ql,qc),got,want); ck((clock==[0]*6)==(want!=pc or pl!=ql),'clock',pc,want,clock); ck(pend==(0 if stage==3 else 1),'pending growth',stage,pend)
print('rules',n,'checks,',bad,'wrong')
