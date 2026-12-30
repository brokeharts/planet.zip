import sys; X=sys.argv[1]; N=int(sys.argv[2]); TAG='3'+X; exec(open('defs.py').read()); LOG='life_sw3.log'; exec(open('swt.py').read())
t=resume('ck_%s.bin'%X,Z63); a=recs(t)
try:
    level(t,2); t.run(2); shot('field before'); newtama(t); t.key('A',after=.6); t.key('A',after=.8); t.key('B',after=2.5); shot('list')
    for k in range(N): t.key('A',after=.7); shot('A%d'%(k+1)) if k%3==0 or k==N-1 else 0
    t.key('B',after=1.8); shot('ask'); t.key('A',after=.6); t.key('B',after=2.2); shot('NO: back')
    t.key('B',after=1.8); t.key('B',after=.1); t.run(5); shot('swapped'); level(t,2); t.run(4); shot('field'); t.run(6); shot('field'); level(t,3); t.run(2); shot('near')
except Exception as e: print(repr(e)[:200]); shot('x')
b=recs(t); print(X,info(t)); print('  changed',{k:(a.get(k),b.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k)}); print('  count',len(a),len(b),'all still there',sorted(v[:2] for v in a.values())==sorted(v[:2] for v in b.values()),s.errors()[:3])
s('flash',0,'ck_3%s.bin'%X); sheet(I,'sw3%s.png'%X,7)
