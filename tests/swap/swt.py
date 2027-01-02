import struct
Z63='/home/user/paradise-ultimate/out/63.bin'
def fm(t,a,n): return b''.join(t.mem(0x60000000+a+k,min(1024,n-k)) for k in range(0,n,1024))
ADR=lambda h:0xE4E000 if h==0 else 0xEE6000 if h==32 else 0xDBE000+(h-128)*0x4000 if h>=128 else (int.from_bytes(open(Z63,'rb').read()[0x9D954+0x11000+4*h:][:4],'little')&0xffffff)
def recs(t):   # who lives where: {home: (sum,id)}, 0 = main
    o={}
    for p in range(9):
        a=(0x208+4*p if p<3 else 0xFA8+4*(p-3)) if p<8 else 0xE04
        m=t.g(a+1)
        for k in range(4 if 3<=p<6 else 8):
            if m>>k&1:
                h=2+8*p+k if p<3 else 128+(4*(p-3)+k if p<6 else 8*(p-3)-12+k); r=t.mem(0x60000000+ADR(h),0x110); o[h]=(r[:4].hex(),struct.unpack('<H',r[0x10a:0x10c])[0],p)
    r=t.mem(0x60000000+ADR(0),0x110); o[0]=(r[:4].hex(),struct.unpack('<H',r[0x10a:0x10c])[0],t.g(0xF04)); return o
def newtama(t):
    day(t)
    for tr in range(4):
        home(t,2); t.run(3); t.key('K',1.6,2)
        if t.screen()==0x2a: break
    else: raise Stuck('no lab')
    for k in 'AAAB': t.key(k,after=1)
    t.key('A',after=.8); t.key('B',after=1.4)
def swap(t,steps=0,say=None):
    newtama(t); shot('new tama'); t.key('A',after=.6); t.key('A',after=.8); shot('row 3'); t.key('B',after=2.5); shot('list')
    for _ in range(steps): t.key('A',after=.7)
    if steps: shot('chosen')
    t.key('B',after=1.8); shot('ask')
    if say: say()
    t.key('B',after=.1)
# ages (6.4): one byte a home, age + 1; recs(t) then also tells the age
AT_AGE=lambda h:0xEC8+h-(2 if h<128 else 104)
recs0=recs
def recs(t):
    r=recs0(t); return {h:v+((t.g(0x11C,2) if h==0 else t.g(AT_AGE(h))-1),) for h,v in r.items()}
def ages(t,main=10):   # everybody gets an age of their own
    for h in recs0(t):
        if h: t.put(AT_AGE(h),20+(h if h<128 else h-90)+1)
    t.put(0x11C,main); t.put(0x11D,0)
# cells (6.5): recs(t) also tells the cell: for the main one from the settings, for a resident from the card at the end of its home
def card_sum(b):
    n=0x43415244
    for x in b[:36]: n=(n*33+x)&0xffffffff
    return n
def card_cell(c,rid): return bytes(c[2:4]+c[5:33]+c[:2]).hex() if int.from_bytes(c[36:40],'little')==card_sum(c) and int.from_bytes(c[34:36],'little')==rid else None
recs1=recs
def recs(t):
    o={}
    for h,v in recs1(t).items():
        if h: o[h]=v+(card_cell(t.mem(0x60000000+ADR(h)+0x3FD8,40),v[1]),)
        else: m=t.mem(S+0x12C,33); o[h]=v+(bytes(m[2:4]+m[5:33]+bytes([t.g(0x124)&2,t.g(0x11E)])).hex(),)
    return o
