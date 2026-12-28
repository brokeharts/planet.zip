from market2 import job
from g import *
from tester import shot
b=open(T10,'rb').read()
def damaged(at,name):
    a=bytearray(b);a[at]^=0x10;open(name,'wb').write(a);return name
o='260:A,620:-'
J=[job('Uok',0x8A,4,o+',1290:B,1296:-',1360),job('Ugame',0x8A,1,o,1150,rom=damaged(0x11000+0x9A30,'bad_g2.bin')),job('Upic',0x8A,7,o,1300,rom=damaged(0xD00123,'bad_pic.bin'))]
def one(j):
    n,s,sc,kw=j;rom=kw.pop('rom',T10);kw['every']=20;mk(n,s,rom)
    if n[:3]=='Uok': subprocess.run(['node','full60.cjs',f'g_{n}.bin'],check=True,capture_output=True)
    return n,[l for l in go(n,sc,**kw) if '!!!' in l]
with cf.ThreadPoolExecutor(3) as x:
    for r in x.map(one,J): print(*r,flush=True)
names=[j[0] for j in J]
import glob,re
from last import fr
from PIL import Image
W=Image.new('RGB',(3*260,260))
for i,n in enumerate(names):
    f=sorted(glob.glob(f'G{n}_t/*.raw'),key=lambda f:int(re.sub(r'\D','',f.split('_')[-1])))[-1];W.paste(fr(f).resize((256,256)),(i*260,0))
W.save('selft.png')
