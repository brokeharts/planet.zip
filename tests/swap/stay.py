# where do the Tamas go? arguments: rom, save, place where the main Tama lives now, list position to pick, [place=crowd ...]
import sys; R,X,P,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); TAG='stay%s%s%d%d'%(R[:2].replace('/','_'),X,P,N); exec(open('defs.py').read()); exec(open('swt.py').read())
t=resume('ck_%s.bin'%X,R); lst=lambda p:(0x208+4*p if p<3 else 0xFA8+4*(p-3)) if p<8 else 0xE04
print('now place',t.g(0xF04),'planet',t.g(0x203))
for q in sys.argv[5:]: p,n=map(int,q.split('=')); t.put(lst(p)+1,(1<<n)-1); t.put(lst(p),(n%(4 if 3<=p<6 else 8))|(n-1)<<4)
if P>=0: t.put(0xF04,P); t.put(0x203,P if P<3 else 1)
a=recs(t); swap(t,N); t.run(6); b=recs(t); H=lambda r:sorted((v[2],v[1],v[0]) for k,v in r.items() if k)
print(X,'main was',a[0],'now',b[0]); print('  left ',[x for x in H(a) if x not in H(b)]); print('  came ',[x for x in H(b) if x not in H(a)],'errors',s.errors()[:2])
