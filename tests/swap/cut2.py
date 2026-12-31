# the battery dies during the repair too: base state cut at write K, repair logged, cut again at each of its writes
import sys; X,K=sys.argv[1],int(sys.argv[2]); sys.argv=['',X,'0','100000']
src=open('cuttest.py').read(); exec(src[:src.index("res={}; bad=[]")].replace("TAG='ct%s%d'%(X,part)","TAG='c2%s%d'%(X,K)"))
f='/tmp/ct_%s.bin'%TAG; base=state(K,1); open(f,'wb').write(base); t=Toy(s,0,f); s('ops',0); s('clock',0,700000); t.run(4); s('ops',0,'/tmp/%s.ops'%TAG)
b=open('/tmp/%s.ops'%TAG,'rb').read(); p=0; rep=[]
while p<len(b): a,n=struct.unpack_from('<II',b,p); rep.append((a,b[p+8:p+8+n])); p+=8+n
n0=len(rep); out={}; bad=[]
for k in range(n0):
    d=bytearray(base)
    for a,x in rep[:k]: d[a:a+len(x)]=x
    a,x=rep[k]; n=len(x)//2; d[a:a+n]=x[:n]; open(f,'wb').write(d); t=Toy(s,0,f); s('clock',0,700000); t.run(4); r=recs(t); w='before' if r==B else 'after' if r==A else 'OTHER'; out[w]=out.get(w,0)+1
    if w!='after' or t.g(0xF08,4) or s.errors(): bad.append((k,w))
print('double cut',X,K,'repair writes',n0,out,'BAD',bad[:5])
