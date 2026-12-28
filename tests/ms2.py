from ms1 import *
V=[FULL,FULL,0x3FFFFF,FULL&~0x20,0x1F,0x8421]
if __name__=='__main__':
    ALL=files(V)+C+D
    J=[see('pa',['B','<4','<1','<4','B','A','A','A','A','A','A','C'],raw=ALL,rom=R,out='q1.png')]
    # at home: a mission that was reached but not cleared yet
    S0=dict(stage=5,id=ADULT[3][0],planet=1,place=3,age=10000,hist=[3]*4,raw=files(V)+[[0xBC+i,0] for i in range(4)])
    j=('pb3',S0,'12:>18,200:?18000388,560:?18000388,560:?18000390,560:?18000350',dict(end=570,every=5,rom=R)); J.append((j,'pb3',list(range(60,570,20)),'q2.png'))
    many(J)
