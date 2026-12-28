from g import *
from tables import *
import struct,sys
V4='/home/user/paradise-ultimate/out/t25.bin'
if sys.argv[1]=='make':
    for n in ('v4a','v4b'):
        mk(n,dict(stage=5,id=ADULT[8][0],planet=1,place=8,age=10000,hist=[8]*4,raw=[[0x85,7],[0xF06,0xA7]]+[[0x90+i,0x11] for i in range(8)]),V4)
        subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
    subprocess.run(['node','awk.cjs','g_v4b.bin'],check=True)
else:
    who=__import__('json').load(open('who.json'))
    def one(n):
        L=go(n,'12:>18,140:=r,220:C,224:-,280:C,284:-',every=4,end=400); r=open(f'G{n}_t/ram_r.bin','rb').read()[0x294:]
        from g6x import fid
        w=struct.unpack_from('<13I',r,0xE00); bad=[c for q in range(3,9) for c in who[str(q)] if (c in ALL) and not known(w,c)]
        return n,[l for l in L if '!!!' in l],'magic',r[0xE00:0xE04],'Glacier',r[0xE04:0xE08].hex(),'old byte',r[0xFBC:0xFC0].hex(),'fields',r[0xFA8:0xFBC].hex(),'known',[bin(x).count('1') for x in w[2:8]],'missing',bad,'planets',r[0x90:0x9c].hex()
    from g6x import fid
    ALL={fid(q,i):(q,i) for q in range(3,9) for i in range(22)}
    known=lambda w,c:w[2+ALL[c][0]-3]>>ALL[c][1]&1
    with cf.ThreadPoolExecutor(2) as x:
        for r in x.map(one,sys.argv[2:]): print(*r,flush=True)
