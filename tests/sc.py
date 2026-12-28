from g import *
from tables import *
# scene jumper: sc.py place scene...
def jump(t,sc): return f'{t}:!1800136E={sc:x},{t}:!1800136F=0,{t}:!18001372=2,{t}:!18001373=0'
if __name__=='__main__':
    J=[]
    for a in sys.argv[1:]:
        pc,sc=map(int,a.split(','))
        J.append((f's{pc}_{sc}',dict(stage=4,id=TEEN[pc][0],planet=1 if pc>2 else pc,place=pc,age=10000,hist=[pc]*4),'12:>18,150:?18001370,'+jump(150,sc)+',152:?1800136C,200:?1800136C',dict(end=300,every=5)))
    for n,L in run(J): print(n,L)
