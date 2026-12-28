from tf2 import *
# every Tama: open its page, second page, back, next. p = place, h = which four
R=[[0x90+i,255] for i in range(32)]+data(0x3FFFFF,0)
bad=0;J=[]
for p in map(int,sys.argv[2:]):
  for h,f in enumerate((3,12,15,19)):
    K=[(190+8*i,'A') for i in range(p)]+[(265,'B')]+[(315+16*i,'A') for i in range(f)]
    t=315+16*f+30
    for i in range(3): K+=[(t,'B'),(t+46,"A"),(t+100,"C"),(t+165,"A")];t+=200
    J.append(job('ty%d_'%h,0x42,p,k(*K),t,raw=R,rom=os.path.abspath('tfrom.bin')))
for n,L in run(J,int(sys.argv[1])): print(n,L,flush=True)
