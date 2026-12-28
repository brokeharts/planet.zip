from g import *
import shutil
O='/home/user/paradise-ultimate/out/t25.bin'
d=bytearray(open('dfo_0.bin','rb').read()); open('g_ins.bin','wb').write(d)
c=bytearray(d); a=0xDBE000+30*0x4000; c[a+0x1000:a+0x4000]=b'\xff'*0x3000; a=0xDBE000+2*0x4000; c[a:a+0x1000]=b'\xff'*0x1000; open('g_cut.bin','wb').write(c)   # Glacier home 3 half written, Land home 3 erased
n=bytearray(open('roms/neon.bin','rb').read()); n[0xD85000:0xF00000]=d[0xD85000:0xF00000]; open('g_backn.bin','wb').write(n)
PK=[f'?{x:08X}' for x in list(range(0x18001234,0x18001254,4))+[0x1800049C,0x180004A0,0x180004A4]]
S='12:>18,'+','.join(f'188:{q}' for q in Q+PK)+',190:C,194:-'
def one(j):
    n,s,e,ev=j; L=go(n,s,every=ev,end=e); return n,[l for l in L if '!!!' in l],val(L) if n!='ins_t' else '',[l.split('PEEK ')[1] for l in L if 'PEEK 180012' in l or 'PEEK 1800049c' in l or 'PEEK 180004a' in l]
J=[('ins',S,300,10),('cut',S,300,10),('backn',S,300,10)]
with cf.ThreadPoolExecutor(3) as x:
    for r in x.map(one,J): print(*r,flush=True)
