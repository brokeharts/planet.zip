# every changed instruction area in the game code: is lr saved there, and is r12 or a flag still needed after the call?
import struct
from capstone import *
O=open('roms/neon.bin','rb').read();N=open('/home/user/paradise-ultimate/out/t22.bin','rb').read();md=Cs(CS_ARCH_ARM,CS_MODE_THUMB|CS_MODE_MCLASS);md.detail=False
X=lambda o:o-0x11000+0x10000000
diff=[o for o in range(0x11000,0xB8000,2) if O[o:o+2]!=N[o:o+2]]
g=[];
for o in diff:
    if g and o-g[-1][1]<=6: g[-1][1]=o+2
    else: g.append([o,o+2])
print(len(diff),'changed halfwords in',len(g),'places')
def dis(b,o,n): return [(i.address,i.mnemonic,i.op_str,i.size) for i in md.disasm(b[o:o+n],X(o))]
calls=[];jumps=[];oth=[]
for a,b in g:
    # align to an instruction: try start, start-2
    for s in (a,a-2):
        d=dis(N,s,12)
        if d and (d[0][1] in('bl','b.w') ) and int(d[0][2][1:],16)>=0x100A7000: (calls if d[0][1]=='bl' else jumps).append((X(s),int(d[0][2][1:],16),s)); break
    else: oth.append((X(a),b-a,O[a:b].hex(),N[a:b].hex()))
print(len(calls),'calls',len(jumps),'jumps',len(oth),'other changes')
def func(o):
    p=o
    while p>0x11000:
        h=struct.unpack_from('<H',O,p)[0]
        if h&0xFF00==0xB500 or h in(0xE92D,) : return p,h
        if h==0x4770 or h&0xFF00==0xBD00: return p,None
        p-=2
bad=0
for x,t,s in calls:
    p,h=func(s)
    lr=h is not None
    if not lr: bad+=1;print('no saved lr?',hex(x),hex(X(p)))
    ln=8 if N[s+4:s+8]==bytes.fromhex('00bf00bf') or N[s+4:s+8]!=O[s+4:s+8] else 4
    wasbl=any(i[1]=='bl' and i[0]==x for i in dis(O,s,4))
    if wasbl: continue                       # an ordinary call in the original too: same rules
    after=dis(N,s+4,60)
    w=0
    for i in after:
        if 'ip' in i[2] or 'r12' in i[2]: w=1
        if i[1] in('it','ite','itt','adc','sbc') or (i[1][0]=='b' and i[1].split('.')[0] in('beq','bne','blt','bge','bgt','ble','bhi','bls','bhs','blo','bmi','bpl')): w=w or 2;
        if i[1].startswith(('cmp','tst','bl','b.w','pop','bx','sub','add','mov','lsl','lsr','asr','ands')) and 'w' not in i[1][-1:] : break
        if i[1]=='b':break
    print('new call',hex(x),'->',hex(t),'before:',[ (i[1],i[2]) for i in dis(O,s,8)],'after:',[f'{i[1]} {i[2]}' for i in after[:3]],'CHECK' if w else 'ok')
print('calls without a saved return address:',bad)
for o in oth: print('other',hex(o[0]),o[2][:40],'->',o[3][:40])
