import glob,re,numpy as np
from last import fr
for s in(1,2,3,4):
    f=lambda n:{int(re.search(r'_(\d+)k',x)[1])//1000-800:np.asarray(fr(x)).astype(float) for x in glob.glob(f'G{n}p{s}_1_t/*.raw')}
    A,B=f('o'),f('n');bad=[];n=0
    for t in sorted(set(A)&set(B)):
        if t<=300: continue
        a,b=np.delete(A[t],range(36,57),0),np.delete(B[t],range(36,57),0); hi,lo=(a,b) if a.sum()>b.sum() else (b,a); q=lo.sum()/hi.sum(); n+=1
        # same picture, other brightness? the numbers and the cup: compare light and dark parts
        d=np.abs(hi*q-lo).max(); 
        if d>16: bad.append((t,int(d),round(q,2)))
    print(s,n,'pages; not the same but for the brightness:',bad)
