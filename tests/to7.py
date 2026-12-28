from to3 import *
def two(p):
    R=[[0x280,0x5a],[0x281,0x1b],[0x780,6],[0xFC8,0xD3]]
    K=[(200,'B'),(262,'B'),(375,'A'),(410,'A'),(445,'B'),(510,'B'),(780,'B'),(900,'A'),(935,'A'),(970,'A'),(1005,'B'),(1070,'B')]
    return job('w',0x27,p,k(*K)+',1260:=r',1265,raw=R,rom=os.path.abspath('pl28app.bin'))
for n,L in run([two(p) for p in map(int,sys.argv[2:])],int(sys.argv[1])): print(n,L,*toys(n),flush=True)
