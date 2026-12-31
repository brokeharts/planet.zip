# many swaps in a row: after each one the old main lives where it was, the picked one is main, and nobody else has moved to another place
# arguments: save, seed, swaps, place of the main Tama (-1: as it is), [place=crowd ...]
import sys,random; X,Z,K,P=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); TAG='wk%s%d'%(X,Z); exec(open('defs.py').read()); exec(open('swt.py').read()); random.seed(Z)
M='/home/user/paradise-ultimate/out/63m.bin'; t=resume('ck_%s.bin'%X,M); lst=lambda p:(0x208+4*p if p<3 else 0xFA8+4*(p-3)) if p<8 else 0xE04
for q in sys.argv[5:]: p,n=map(int,q.split('=')); t.put(lst(p)+1,(1<<n)-1); t.put(lst(p),(n%(4 if 3<=p<6 else 8))|(n-1)<<4)
if P>=0: t.put(0xF04,P); t.put(0x203,P if P<3 else 1)
CAP=lambda p:4 if 3<=p<6 else 8; bad=0; T=time.time(); ages(t,10)
for k in range(K):
    a=recs(t); L=[h for q in range(9) for p in [(a[0][2]+q)%9] for h in sorted(a) if h and a[h][2]==p]; n=random.randrange(min(len(L),14)); h=L[n]; mp=a[0][2]
    swap(t,n); t.run(6)
    if k==K//2: s('flash',0,'wk_%s.bin'%TAG); t=resume('wk_%s.bin'%TAG,M)
    b=recs(t); full=sum(v[2]==mp for q,v in a.items() if q)>=CAP(mp); pp=a[h][2]
    want=sorted([v for q,v in a.items() if q and q!=h]+[a[0][:2]+((pp if full else mp),)+a[0][3:]]); got=sorted(v for q,v in b.items() if q)
    gaps=[p for p in range(9) if (m:=t.g(lst(p)+1))&(m+1)]; ok=want==got and b[0]==a[h] and not gaps and t.g(0xF08,4)==0; bad+=not ok
    print(X,Z,k,'main',a[0][1],'of place',mp,'full' if full and pp!=mp else '','picked',a[h][1],'from',pp,'OK' if ok else ('BAD',[x for x in got if x not in want],[x for x in want if x not in got],b[0],gaps))
print(X,Z,'swaps',K,'residents',len(a)-1,'bad',bad,s.errors()[:2],'%.0f s'%(time.time()-T))
