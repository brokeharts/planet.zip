from to1 import *
def four(n,p,on,rom,toy=7002,more=(),scr=0x27):
    R=[[0x280,toy&255],[0x281,toy>>8],[0x780,6]]+([[0xFC8,0xD3]] if on else [])+list(more)
    K=[(200,'B')];t=262
    for i in range(4):
        K+=[(t,'B')]+[(t+88+26*j,'A') for j in range(i)]+[(t+88+26*i,'B'),(t+88+26*i+62,'B')];t+=410+26*i
    return job(n,scr,p,k(*K)+f',{t}:=r',t+5,raw=R,rom=os.path.abspath(rom))
def toys(n):
    r=open(f'G{n}_t/ram_r.bin','rb').read()[0x294:]
    return [('planet',i//2,i%2,x) for i in range(6) for x in [struct.unpack_from('<6H',r,0x1BA+12*i)] if any(x)]+([('field',3+i//2,i%2,x) for i in range(12) for x in [struct.unpack_from('<6H',r,0xE38+12*i)] if any(x)] if struct.unpack_from('<I',r,0xE00)[0]==0x354D5455 else []), 'left',struct.unpack_from('<I',r,0x780)[0]&15
if __name__=='__main__':
    A={('on' if o else 'off')+q+str(p):(q+'01'[o],p,o,{'u':'pl28app.bin','n':'plneon.bin'}[q]) for q in 'nu' for p in range(9) for o in (0,1)}
    J=[four(*A[x]) for x in sys.argv[2:]]
    for n,L in run(J,int(sys.argv[1])): print(n,L,*toys(n),flush=True)
