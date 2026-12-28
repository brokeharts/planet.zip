from monkey import *
def j2(pc):
    a=list(job(5,1,1350,False)); b=job(pc,1,1350,False); a[0]=f'ty{pc}'; a[1]=dict(b[1],stage=a[1]['stage']); st=a[1]['stage']; a[1]['id']=ADULT[pc][0] if st==5 else TEEN[pc][0] if st==4 else a[1]['id']; a[3]=dict(end=1350,every=10); return tuple(a)
print([ (n,[l for l in L if '!!!' in l]) for n,L in run([j2(p) for p in (0,1,3,4,5,6,7,8)])])
