from tf2 import *
R=[[0x90+i,255] for i in range(32)]+data(0x3FFFFF,0)
J=[job('tn',0x42,p,k(*[(190+8*i,'A') for i in range(p)],(265,'B'),(325,'A'),(350,'A'),(380,'B'),(460,'A'),(540,'A')),620,raw=R) for p in map(int,sys.argv[2:])]
for n,L in run(J,int(sys.argv[1])): print(n,L,flush=True)
