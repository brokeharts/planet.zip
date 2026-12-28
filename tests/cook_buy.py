from market2 import *
def bag(*it):   # (food, how many) into free places of the bag
    o=[];lo=[0]*2
    for i,(f,n) in enumerate(it): s=40+i; o+=[[0x280+2*s,f&255],[0x281+2*s,f>>8]]; o+=[[0x780+s//2,n]] if s%2==0 else []
    return o
def two(a,na,b,nb): s=40; return [[0x280+80,a&255],[0x281+80,a>>8],[0x280+82,b&255],[0x281+82,b>>8],[0x780+20,na|nb<<4]]
B=lambda *t:[(x,'B') for x in t]; A=lambda *t:[(x,'A') for x in t]
J=[]
for pc,ing,n in((8,5076,4),(3,5004,4),(6,5056,4),(7,5067,4)):
    J.append(job('ck',63,pc,k(*A(210,225,240,255),*B(280,310,340,370))+',600:=end',603,raw=two(ing,6,5000+0,0)[:2]+[[0x780+20,6]]))
for pc in (8,3): J.append(job('bu',61,pc,k(*B(200,240,285,320,350,380,410))+',600:=end',603))
if __name__=='__main__':
    for n,L in run(J): L and print(n,L[:2])
