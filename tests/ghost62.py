import sys,json,struct
from homes_fast import *
name,rom,ram,k,n=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
class G(F):
    def erase(s):
        a=s.r(1); a=a if a>0x1000 else s.r(0); s.log.append(s.at(a)); s.u.mem_write(s.at(a),b'\xff'*0x1000)
    def prog(s):
        d=bytes(s.u.mem_read(s.r(3),s.r(2))); a=s.at(s.r(1)); old=bytes(s.u.mem_read(a,len(d)))
        assert old==b'\xff'*len(d),'written twice %x'%a
        assert 0x60ee6000<=a and a+len(d)<=0x60f01000,hex(a); s.writes+=1; s.max=max(s.max,a+len(d)-0x60ee6000); s.u.mem_write(a,d)
m=G(rom,ram); m.hooked[0x100938e2]=lambda:0x40; m.u.hook_add(UC_HOOK_CODE,m.hit,None,0x100938e2,0x100938e2)
ids=[c['id'] for c in json.load(open('ids.json'))]; ids=[i for i in ids if i<5000]
R=random.Random(3); jobs=[(i,i) for i in ids]+[(i,R.choice(ids)) for i in ids]
out=open('gh/%s.%d'%(name,k),'wb'); ok=0; bad={}; worst=0; cnt=[0]
if 'count' in sys.argv:
    def c(u,a,z,_): cnt[0]+=1
    m.u.hook_add(UC_HOOK_CODE,c)
low=[1<<40]
for j,(a,b) in enumerate(jobs[:len(ids)] if 'home' in sys.argv else jobs):
    if j%n!=k: continue
    m.reset(); m.writes=m.max=0; H=0x18078000 if False else 0x18068000
    m.u.mem_write(H,bytes(0x600)); m.u.mem_write(H+0xc,struct.pack('<HH',a,b)); m.u.mem_write(H+0x10a,struct.pack('<H',a)); m.u.mem_write(H+8,bytes([1 if 'home' in sys.argv else 0]))
    m.u.mem_write(0x18060000,b'\xa5'*0x8000); m.u.mem_write(0x18068600,b'\xa5'*0x7000); cnt[0]=0
    try: m.call(0x10092ad0,H)
    except Exception as e: bad.setdefault(str(e)[:70],[]).append((a,b)); continue
    st=bytes(m.u.mem_read(0x18068600,0x7000)); low[0]=min(low[0],len(st)-len(st.lstrip(b'\xa5')))
    g=bytes(m.u.mem_read(0x60ee6000,0x1b000)); out.write(struct.pack('<HHI',a,b,0)+g); ok+=1; worst=max(worst,used(g))
print(name,k,'records',ok,'errors',{e:(len(v),v[:4]) for e,v in bad.items()},'longest',hex(worst),'stack used',0x18070000-0x18068600-low[0],'steps',cnt[0],'writes',m.writes,'miss',m.miss[:4])
