from market2 import *
from g import *
from mo import view
# the missions screen; keys at 190, 215, ...
def see(n,K,at=None,place=3,raw=(),rom=None,out='g.png',more='',par=3,shots=None):
    t=190;s=[];v=[]
    for q in K: s.append((t,q)); v.append(t+22); t+=25
    j=job(n,0x3C,place,k(*[x for x in s]),t+5,raw=raw,rom=rom); return j,n+str(place),v,out
def many(J):
    print(run([j for j,*_ in J],4))
    from PIL import Image
    I=[]
    for _,n,v,o in J: view(n,[188]+v,o); I.append(Image.open(o).copy())
    S=Image.new('RGB',(1452,sum(i.height for i in I))); y=0
    for i in I: S.paste(i,(0,y)); y+=i.height
    S.save('g.png')
if __name__=='__main__':
    many([see('mb',['B']+['A']*20,out='q1.png'),see('mc',['B','B','A','A','A','C','C','C'],out='q2.png')])
