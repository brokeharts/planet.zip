# pick.py OUT T,T,.. DIR... : the picture shown at given times (M steps), one row per folder
import sys,glob
from last import *
T=[int(x) for x in sys.argv[2].split(',')];D=sys.argv[3:];S=Image.new('RGB',(130*len(T),130*len(D)),'white')
for y,d in enumerate(D):
    fs=sorted(glob.glob(d+'/*.raw'));tm=[int(f.split('_')[-1].split('.')[0].rstrip('k'))/1000 for f in fs]
    for x,t in enumerate(T):
        c=[f for f,q in zip(fs,tm) if q<=t]
        if c: S.paste(fr(c[-1]),(130*x+1,130*y+1))
S.save(sys.argv[1])
