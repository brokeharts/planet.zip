# the self test on both files, all buttons pressed; and on a copy of the menu ROM with one byte of the program, and one with one byte of the pictures damaged
from g import *
from market2 import job
from mo import view
D={'p':open(T10,'rb').read(),'m':open('mm.bin','rb').read()}
x=bytearray(D['m']); x[0x70000]^=1; D['g']=bytes(x)                 # a byte of the game's program that nobody runs here
x=bytearray(D['m']); x[0xC00001]^=1; D['q']=bytes(x)
J=[]
for n,b in D.items():
    open(f'sd_{n}.bin','wb').write(b)
    j=job('SD'+n,0x8A,4,'260:A,700:-,1150:A,1160:-,1170:B,1180:-,1190:C,1200:-,1210:<1,1230:>1,1250:K,1260:-',1300); j[3].update(every=40,rom=os.path.abspath(f'sd_{n}.bin')); J.append(j)
R=run(J,4); print(R)
from PIL import Image
o=Image.new('RGB',(4*132,142))
for k,(n,_) in enumerate(R): view(n,[1298],'q.png'); o.paste(Image.open('q.png').crop((0,0,132,142)),(k*132,0))
o.resize((1056,284),0).save('g_self.png')
