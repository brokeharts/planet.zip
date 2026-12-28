# a full device of version 5 (sys.argv[1]) and one of version 4: the new ROM with the menu, saves kept, then started
from g import *
from tables import *
import shutil
V5=sys.argv[1]; NEW=os.path.abspath('mm.bin'); V4='/home/user/paradise-ultimate/out/t25.bin'
raw=[[0x85,7],[0xF06,0xA7]]+[[0xE00+i,b] for i,b in enumerate(b'UTM5')]+[[0xE08+4*f+i,0x1FFFE0>>8*i&255] for f in(0,2) for i in range(4)]
for n,rom,r in(('u5',V5,raw),('u4',V4,raw[:2])):
    mk(n,dict(stage=5,id=ADULT[4][0],planet=1,place=4,age=10000,hist=[4]*4,raw=r),rom); subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
def inst(n):
    # the device starts once with its old version, so that its save is written by it; then the install
    go(n,'12:>18,140:B,145:-',every=50,end=300); shutil.copy(f'G{n}_t/chip_after.bin',f'{n}_old.bin')
    o=subprocess.run(['node','install.cjs','mm.bin',f'{n}_old.bin',f'g_{n}n.bin'],env={**os.environ,'CUTS':'12'},capture_output=True,text=True).stdout
    a=go(n,'12:>18,140:=r',every=50,end=145); b=go(n+'n','12:>18,250:=r,250:?18000388',every=5,end=300)
    A,B=[open(f'G{x}_t/ram_r.bin','rb').read()[0x294:0x294+0x1000] for x in(n,n+'n')]
    keep=dict(tama=(0x114,0x116),planets_file=(0x90,0xB0),homes=(0x208,0x268),fields=(0xE00,0xE48),toys=(0xE20,0xE98),last=(0xFA0,0xFBC),cards=(0xF04,0xF07))
    return n,[l for l in o.split('\n') if 'recover' in l or 'our ROM' in l],a+b,'same:',{k:A[x:y]==B[x:y] for k,(x,y) in keep.items()}
with cf.ThreadPoolExecutor(2) as x:
    for r in x.map(inst,['u5','u4']): print(*r,sep='\n   ',flush=True)
