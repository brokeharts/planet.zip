from tf2 import *
from g6x import fid
R=[[0x90+i,255] for i in range(32)]+data(0x3FFFFF,0); W=(4,16,17,18,19,20,21)
P=list(map(int,sys.argv[2:])); K0=lambda p:[(190+8*i,'A') for i in range(p)]+[(265,'B')]
if '-' not in sys.argv[1]: run([job('sa',0x42,p,k(*K0(p))+',310:=r',312,raw=R) for p in P],abs(int(sys.argv[1])))
J=[]
for p in P:
    r=open(f'Gsa{p}_t/ram_r.bin','rb').read();u=lambda a:struct.unpack_from('<I',r,a&0x3ffff)[0];f=u(0x138f0)
    rom=open(T10,'rb').read(); recs={}
    for b in range(1): 
        x0,x1=u(0xd594+0x2c),u(0xd594+0x30); recs.update({struct.unpack_from('<H',rom,(a&0xffffff))[0]:a for a in range(x0,x1,30)})
    K=K0(p);x=320;S=[]
    for i in W:
        v=recs[fid(p,i)]; K+=[(x+2,'B'),(x+60,'A'),(x+110,'C')]; bs=[(f+0x68,i),(f+0x69,0)]+[(f+0x78+j,v>>8*j&255) for j in range(4)]
        for d in (7,10,13): S+=[f'{x+d}:!{a:x}={w:x}' for a,w in bs]
        x+=175
    # events in the right order
    E=sorted([e for e in k(*K).split(',')]+S,key=lambda e:int(e.split(':')[0])); J.append(job('sb',0x42,p,','.join(E),x,raw=R))
for n,L in run(J,abs(int(sys.argv[1]))): print(n,L,flush=True)
