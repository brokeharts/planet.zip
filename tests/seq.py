# seq.py START GAP KEYS... -> script;  key x*N repeats
import sys
t=int(float(sys.argv[1])*1e6);g=int(float(sys.argv[2])*1e6);o=[]
for k in sys.argv[3:]:
    k,_,n=k.partition('*')
    for _ in range(int(n or 1)):
        if k[0] in '<>!?': o.append(f'{t}:{k}')
        elif k!='.': o+= [f'{t}:{k}',f'{t+6000000}:-']
        t+=g
print(','.join(o))
