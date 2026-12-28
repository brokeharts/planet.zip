from tf2 import *
T=[7002,7018,7019,7020,7003,7021]
def put(p,sec=0,t=T): a=(0x1BA+24*p if p<3 else 0xE38+24*(p-3))+12*sec; return [[a+i,v] for i,v in enumerate(struct.pack('<6H',*t))]
if __name__=='__main__':
    ex=[[0x85,7],[0xF06,0xA7]]
    U=[[0xE00+i,v] for i,v in enumerate(b'UTM5')]
    J=[]
    for p in map(int,sys.argv[1:]):
        J.append((f'tv{p}',dict(stage=5,id=ADULT[p][0],planet=min(p,1) if p>2 else p,place=p,age=10000,hist=[p]*4,raw=U+put(p)),'12:>18,150:>3,190:>3,230:>3,270:>3,310:>3,350:<20',dict(end=400,every=5)))
    for n,L in run(J,2): print(n,L)
