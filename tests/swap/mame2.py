# main 20, a resident without an age (before 6.4): it starts at 3; the main keeps 20; both keep theirs from then on, also after off/on
import sys; TAG='mame2'+sys.argv[1]; exec(open('defs.py').read()); exec(open('swt.py').read()); M='/home/user/paradise-ultimate/out/63m.bin'
X,n=sys.argv[1],int(sys.argv[2]); t=resume('ck_%s.bin'%X,M); t.put(0x11C,20); t.put(0x11D,0); a=recs(t); show=lambda w,r:print(X,w,'main',r[0],'known ages',{k:v for k,v in r.items() if k and v[3]>=0})
show('start',a); swap(t,n); t.run(6); b=recs(t); show('swap',b); f='ck_m2%s.bin'%X; s('flash',0,f); t=resume(f,M); c=recs(t); show('off/on',c)
newtama(t); t.key('A',after=.6); t.key('A',after=.8); t.key('B',after=2.5)
L=[k for p in range(9) for k in sorted(c) if k and c[k][2]==(c[0][2]+p)%9]; i=[c[k][1:2]+c[k][:1] for k in L].index((a[0][1],a[0][0]))
for _ in range(i): t.key('A',after=.7)
t.key('B',after=1.8); t.key('B',after=.1); t.run(6); show('back',recs(t)); print(s.errors()[:2])
