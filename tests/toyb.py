# outdoor toys: 1500 random steps; planets against Neon, fields against a simple model
from homes_bench import F; import random,struct
o=F('roms/neon.bin','GdO_t/ram_home.bin');n=F('/home/user/paradise-ultimate/out/t30.bin','Gra_t/ram_r.bin')
Z={a:0 for a in [*range(0x1BA,0x202),*range(0x280,0x800),*range(0xE00,0xF00),*range(0xFA0,0xFD0)]}
IDS=[7002,7003,7018,7019,7020,7004,7050]
for m in(o,n):
    m.reset(Z)
    for i,v in enumerate(IDS): m.u.mem_write(0x18000294+0x280+2*i,struct.pack('<H',v))
    m.u.mem_write(0x18000294+0x780,b'\x55'*4)
R=random.Random(9);M={(w,s):[0]*6 for w in range(9) for s in(0,1)};c=[0]*3;w=0
def pl(w): n.u.mem_write(0x18000294+0x203,bytes([1 if w>2 else w]));n.u.mem_write(0x18000294+0xf04,bytes([w]));o.u.mem_write(0x18000294+0x203,bytes([1 if w>2 else w]))
def bag(m): return bytes(m.u.mem_read(0x18000294+0x780,0x340))
pl(0)
for k in range(1500):
    if R.random()<.2: w=R.randrange(9); pl(w)
    p=R.randrange(3);s=R.randrange(2);i=R.randrange(6);t=R.choice(IDS);q=w if p==1 and w>2 else p; op=R.randrange(5)
    a=[(0x10017434,p,i,t,s),(0x100174F0,p,i,s),(0x1001754C,p,s) if R.random()<.3 else (0x10017140,p,s),(0x1001722C,p,i,s),(0x10017140,p,s)][op]
    if a[0]==0x1001754C:   # like the game: toys that stand outside are counted as in use
        pass
    x=n.call(*a)
    want={0x1001722C:M[q,s][i],0x10017140:sum(v!=0 for v in M[q,s])}.get(a[0])
    if a[0]==0x10017434: M[q,s][i]=t
    if a[0]==0x100174F0: M[q,s][i]=0
    if a[0]==0x1001754C: M[q,s]=[0]*6
    if want is not None: assert x&0xffff==want,(k,a,x,want); c[0]+=1
    if q<3:
        y=o.call(*a); 
        if want is not None: assert y&0xffff==x&0xffff
        c[1]+=1
        assert bytes(o.u.mem_read(0x18000294+0x1BA,72))==bytes(n.u.mem_read(0x18000294+0x1BA,72)),(k,a)
    elif a[0]==0x1001754C: o.u.mem_write(0x18000294+0x280,bytes(n.u.mem_read(0x18000294+0x280,0x850)))
    assert bytes(o.u.mem_read(0x18000294+0x280,0x850))==bytes(n.u.mem_read(0x18000294+0x280,0x850)),(k,a,'bag')
print('steps',k+1,'answers checked',c[0],'compared with Neon',c[1],'all right')
