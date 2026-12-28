from market2 import *
import sys
a=((220,'B'),(280,'B'),(300,'A'),(320,'B'),(340,'A'),(360,'B'),(415,'B'))
E=1100 if len(sys.argv)<3 else int(sys.argv[2]); X=tuple((t,'B') for t in range(460,E-10,25))
J=[]
for x in sys.argv[1].split(','):
    pc,sp=int(x[0]),x[1:]=='s'
    J.append(job('hq'+('s' if sp else 'v'),38,pc,(k(*(((205,'A'),(230,'B'))+tuple((t+10,b) for t,b in a[1:]) if sp else a),*X)+f',{E-3}:=end'),E))
    J[-1][3]['every']=12
for n,L in run(J): L and print(n,L[:2])
