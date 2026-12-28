from to3 import *
EX=[[0x85,7],[0xF06,0xA7]]
def rem(n,p,rom,on):   # one toy stands there: take it away
    a=(0x1BA+24*p if p<3 else 0xE38+24*(p-3)); U=[[0xE00+i,v] for i,v in enumerate(b'UTM5')] if p>2 else []
    R=U+[[0x280,0x5a],[0x281,0x1b],[0x780,2],[a+2,0x5a],[a+3,0x1b]]+([[0xFC8,0xD3]] if on else [])
    return job(n,0x27,p,k((200,'A'),(215,'B'),(290,'B'),(360,'B'),(430,'B'))+',560:=r',565,raw=R,rom=os.path.abspath(rom))
J=[]
for a in sys.argv[2:]:
    kind,p=a[0],int(a[1]); rom={'n':'plneon.bin','u':'pl28app.bin'}[a[2]]; on=int(a[3])
    J.append(rem('r'+a[2:],p,rom,on) if kind=='r' else four('x'+a[2:],p,on,rom,more=EX))
for n,L in run(J,int(sys.argv[1])): print(n,L,*toys(n),flush=True)
