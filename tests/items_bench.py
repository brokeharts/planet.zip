from homes_bench import *
ITEMS=[open(f,'rb').read() for f in sorted(glob.glob('/tmp/claude-0/s/066288343063/scratchpad/src_in/ParaLab/assets/lab-items/LabItem_*.bin'))]
def run(rom,ram,limit,where):
    n=F(rom,ram);n.reset({**CLEAR,**{a:0 for a in range(0xac0,0xac8)}});n.hooked[0x10076f18]=lambda:0
    pool={}
    def alloc(): return 0x18062000
    n.hooked[0x1001a0cc]=alloc;n.hooked[0x10019fdc]=lambda:0
    n.hooked[0x10092a7c]=lambda:[n.log.append(n.at(n.r(0))+i) or n.u.mem_write(n.at(n.r(0))+i,b'\xff'*0x1000) for i in range(0,n.r(1),0x1000)] and 0
    n.hooked[0x10092a00]=lambda:n.u.mem_write(n.at(n.r(0)),bytes(n.u.mem_read(n.r(1),n.r(2)))) or 0
    n.hooked[0x10093608]=lambda:0;n.hooked[0x10092984]=lambda:n.u.mem_write(n.r(1),bytes(n.u.mem_read(n.at(n.r(0)),n.r(2)))) or 0
    n.hooked[0x1001f888]=lambda:0
    def good():
        a=n.at(n.r(0));h=bytes(n.u.mem_read(a,16))
        if h[:4]!=b'ARC2': return 0
        if not n.r(1)&255: return 1
        q=int.from_bytes(h[8:12],'little');return int(q<0x10000 and sum(n.u.mem_read(a+8,q+8))&0xffffffff==int.from_bytes(h[4:8],'little'))
    n.hooked[0x10002b2c]=good
    got=[];log=[]
    for i in range(44):
        n.u.mem_write(0x60daa000,ITEMS[i]);k=len(n.log);full=n.call(0x10000ca0)&255
        ok=n.call(0x10000cb4,0x18061000)&255;ok=ok and 1;got.append(ok);log.append((full,ok))
        assert not ok or sorted(set(a&~0x3fff if 0 else a for a in n.log[k:] if a>=0x60dae000))==[where(i)+0x1000*j for j in range(4)],(i,[hex(a) for a in n.log[k:]],hex(where(i)))
        n.u.mem_write(0x60daa000,b'\xff'*0x4000)
    assert got==[1]*limit+[0]*(44-limit) and [a for a,_ in log]==[0]*limit+[1]*(44-limit),log
    assert n.call(0x10000b90)==limit and all(bytes(n.u.mem_read(where(i),0x4000))==ITEMS[i] for i in range(limit))
    n.u.mem_write(0x18061000,bytes(64));assert n.call(0x10000be0,0x18061000)==limit and list(n.u.mem_read(0x18061000,limit))==list(range(limit))
    ids=[n.call(0x10024b34,where(i))&0xffff for i in range(limit)];assert [n.call(0x10000c38,x) for x in ids]==list(range(limit));assert n.call(0x10000c38,0x1234)==0xffffffff
    # starting up: every item is registered, with its texts and pictures from the right place
    n.call(0x100033c8);tab=[int.from_bytes(n.u.mem_read(0x1800d4ec+4*(i+1),4),'little') for i in range(limit)]
    assert all(where(i)<=t<where(i)+0x4000 for i,t in enumerate(tab) if t) and any(tab)
    assert n.call(0x10000b90)==limit
    # two damaged ones and one bit too many are cleaned up, a freed slot is used again
    for i in(2,17): n.u.mem_write(where(i)+0x900,bytes([n.u.mem_read(where(i)+0x900,1)[0]^255]))
    n.u.mem_write(0x18000294+0xac7,bytes([0x80]))if limit==32 else None
    if limit==32: n.u.mem_write(0x18000294+0xac4,bytes([0xff]))
    n.call(0x100033c8);assert n.call(0x10000b90)==limit-2,n.call(0x10000b90)
    if limit==32: assert bytes(n.u.mem_read(0x18000294+0xac4,1))==b'\0'
    n.u.mem_write(0x60daa000,ITEMS[43]);assert n.call(0x10000cb4,0x18061000)&255 and bytes(n.u.mem_read(where(2),0x4000))==ITEMS[43]
    print(rom[-10:],limit,'items: stored, listed, found by number, registered at start, cleaned; writes',hex(min(a for a in n.log if a>=0x60dae000)),'-',hex(max(n.log)+0x1000))
if sys.argv[1]=='n': run(NEW,RAMN,32,lambda i:0x60dae000+i*0x4000 if i<4 else 0x60f7e000+(i-4)*0x4000)
else: run(OLD,RAMO,40,lambda i:0x60dae000+i*0x4000)
