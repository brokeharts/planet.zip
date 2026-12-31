import sys,json,struct,time; X=sys.argv[1]; part=int(sys.argv[2]); parts=int(sys.argv[3]); TAG='ct%s%d'%(X,part)
exec(open('defs.py').read()); exec(open('swt.py').read())
sav=open('cuts/%s.sav'%X,'rb').read(); rom=open(Z63,'rb').read(); J=json.load(open('cuts/%s.json'%X)); B,A=[{int(k):tuple(v) for k,v in x.items()} for x in J[:2]]
b=open('cuts/%s.ops'%X,'rb').read(); p=0; ops=[]
while p<len(b): a,n=struct.unpack_from('<II',b,p); ops.append((a,b[p+8:p+8+n])); p+=8+n
cases=[(k,h) for k in range(len(ops)+1) for h in (0,1,2) if (k>=29 or k in(0,13,27)) and not(k==len(ops) and h)]
def state(k,h):   # k writes done, the next one stopped after a part of it (h: 0 not begun, 1 a third, 2 all but the last bytes)
    d=bytearray(rom); d[0xD86000:0xF00000]=sav; 
    for a,x in ops[:k]: d[a:a+len(x)]=x
    if h: a,x=ops[k]; n=len(x)//3 if h==1 else len(x)-20; d[a:a+n]=x[:n]
    return d
res={}; bad=[]; T=time.time()
for i,(k,h) in enumerate(cases):
    if i%parts!=part: continue
    f='/tmp/ct_%s.bin'%TAG; open(f,'wb').write(state(k,h)); t=Toy(s,0,f); s('clock',0,700000); t.run(4)
    r=recs(t); j=t.g(0xF08,4); idok=t.g(0x114,2)==r[0][1]; e=s.errors(); w='before' if r==B else 'after' if r==A else 'OTHER'
    # does it survive another start?
    res[(k,h)]=w
    if w=='OTHER' or j or not idok or e: bad.append((k,h,w,hex(j),idok,e[:1],[q for q in r if r[q]!=B.get(q)][:4]))
print(X,part,'cases',len(res),{w:sum(v==w for v in res.values()) for w in set(res.values())},'first after',min([q for q in res if res[q]=='after'],default=None),'last before',max([q for q in res if res[q]=='before'],default=None),'BAD',bad[:6],'%.0f s'%(time.time()-T))
