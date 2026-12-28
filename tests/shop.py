# shop.py NAME MONEY KEYS END place:bits:mine ... : opens the EXPANSION shop
from sc import *
def job(tag,money,keys,end,a,rom=None):
    pc,bits,mine=(int(x,0) for x in a.split(':'));p=1 if pc>2 else pc
    kw=dict(end=end,every=4)
    if rom: kw['rom']=rom
    raw=[[0x85,bits],[0xF06,mine]]
    if money is not None: raw+=[[MONEY+i,money>>8*i&255] for i in range(4)]
    return (f'{tag}{pc}_{bits}_{mine:x}',dict(stage=5,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=raw),'12:>18,'+keys,kw)
MONEY=0
MONEY=0xBC
if __name__=='__main__':
    P=',150:?18000350'
    # buy the first card, all from place 6; walk through all six cards with A; too poor; three planets owned -> starts at card 3
    Q=lambda *T:','.join(f'{t}:?18000318,{t}:?18001198,{t}:?18000350' for t in T)
    k=lambda *K:','.join(f'{t}:{b},{t+4}:-' for t,b in K)
    J=[job('ta',99999,jump(150,65)+','+k((260,'B'),(330,'B'),(370,'B'),(410,'B'),(450,'B'),(500,'B'))+','+Q(320,420,520,600)+',601:-',610,'6:7:0'),
       job('tb',500,jump(150,65)+','+k((260,'B'),(330,'B'),(370,'B'),(410,'B'))+','+Q(320,450)+',451:-',460,'6:7:0'),
       job('tc',99999,jump(150,65)+','+k((260,'B'),(330,'B'),(370,'B'),(410,'B'),(450,'B'),(500,'B'))+','+Q(320,420,520,600)+',601:-',610,'8:7:0xa3'),
       job('td',99999,jump(150,65)+','+k((260,'B'),(330,'A'),(370,'B'),(410,'B'),(450,'B'),(500,'B'))+','+Q(320,420,520,600)+',601:-',610,'1:0:0')]
    for n,L in run(J): print(n,[l.split('= ')[1] for l in L])
