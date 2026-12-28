from tf2 import *
R=[[0x90+i,255] for i in range(32)]+data(0x3FFFFF,0)
P=list(map(int,sys.argv[1:]))
J=[job('td',0x42,p,k(*[(190+7*i,'A') for i in range(p)],(255,'B'),(300,'B'),(350,'B'),*[(400+16*i,'A') for i in range(22)]),765,raw=R) for p in P]
for n,L in run(J,3): print(n,L)
