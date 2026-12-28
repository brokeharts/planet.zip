# the six new missions in every language: a test copy where the game's text search always takes language N
from ms1 import *
import struct,glob
from PIL import Image
from last import fr
J=[];F=0x10064ECC-0x10000000+0x11000
b=bytearray(open(R,'rb').read()); assert struct.unpack_from('<H',b,F)[0]==0x7809
for l in range(1,10):
    struct.pack_into('<H',b,F,0x2100|l); open(f'lg{l}.bin','wb').write(b)
    S0=dict(stage=5,id=ADULT[3][0],planet=1,place=3,age=10000,hist=[3]*4,raw=files([FULL]*6))
    J.append((f'lg{l}',S0,'12:>18,200:-',dict(end=240,every=5,rom=os.path.abspath(f'lg{l}.bin'))))
run(J,3)
S=Image.new('RGB',(9*130,3*130))
for l in range(1,10):
    f=sorted(glob.glob(f'Glg{l}_t/*.raw'),key=lambda x:int(x.split('_')[-1][:-5]))
    for k,t in enumerate((-22,-12,-2)): S.paste(fr(f[t]),((l-1)*130,k*130))
S.save('g.png')
