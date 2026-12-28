# rain.py PLACES : every time of day x weather in each field, shown in space->field view
from g import *
from tables import *
rom=open(T10,'rb').read()
def var(t,w):
    b=bytearray(rom)
    for a,v in((0x11b24,t),(0x11b38,w)): b[a+0x11000:a+0x11004]=bytes([v,0x20,0x70,0x47])
    n=f'v_{t}{w}.bin'; open(n,'wb').write(b); return n
J=[]
C=[tuple(map(int,x)) for x in sys.argv[2].split(',')]
for t,w in C:
    n=var(t,w)
    for pc in map(int,sys.argv[1].split(',')):
        J.append((f'r{pc}_{t}{w}',dict(stage=4,id=TEEN[pc][0],planet=1 if pc>2 else pc,place=pc,age=10000,hist=[pc]*4),'12:>18',dict(end=int(sys.argv[3]) if len(sys.argv)>3 else 190,every=5,rom=n)))
if __name__=='__main__':
    for n,L in run(J): print(n,[l for l in L if '!!!' in l][:2])
