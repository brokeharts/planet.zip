import sys,json,struct; X,N=sys.argv[1],int(sys.argv[2]); TAG='cut'+X; exec(open('defs.py').read()); LOG='life_cut.log'; exec(open('swt.py').read())
t=resume('ck_%s.bin'%sys.argv[3],Z63); 
lst=lambda p:(0x208+4*p if p<3 else 0xFA8+4*(p-3)) if p<8 else 0xE04
for q in sys.argv[4:]: p,n=map(int,q.split('=')); t.put(lst(p)+1,(1<<n)-1); t.put(lst(p),(n%(4 if 3<=p<6 else 8))|(n-1)<<4)
ages(t); before=recs(t); newtama(t); t.key('A',after=.6); t.key('A',after=.8); t.key('B',after=2.5)
for _ in range(N): t.key('A',after=.7)
t.key('B',after=1.8); s('flash',0,'cuts/%s.bin'%X); s('ops',0); t.key('B',after=.1); t.run(5); s('ops',0,'cuts/%s.ops'%X)
d=open('cuts/%s.bin'%X,'rb').read()[0xD86000:0xF00000]; open('cuts/%s.sav'%X,'wb').write(d); __import__('os').remove('cuts/%s.bin'%X)
b=open('cuts/%s.ops'%X,'rb').read(); p=0; o=[]
while p<len(b): a,n=struct.unpack_from('<II',b,p); o.append((hex(a),n,'erase' if b[p+8:p+8+n]==b'\xff'*n and n>=4096 else 'write')); p+=8+n
json.dump([before,recs(t),o],open('cuts/%s.json'%X,'w')); print(X,len(o),'writes',o[0],o[1],o[-1],s.errors()[:2]); 
import itertools; print([(k,len(list(g))) for k,g in itertools.groupby(x[0][:5] for x in o)])
