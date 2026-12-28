from g import *
S='12:>18,'+','.join(f'188:{q}' for q in Q)+',190:C,194:-'
J=[('in0',),('in1',),('in2',),('inown',)]
def one(n): return n,go(n,S,every=10,end=260)
import shutil
for n in(0,1,2): shutil.copy(f'dev{n}.bin',f'g_ref{n}.bin')
shutil.copy('roms/neon.bin','g_refown.bin')
with cf.ThreadPoolExecutor(4) as ex:
    for n,L in ex.map(one,['in0','in1','in2','inown','ref0','ref1','ref2','refown']): print(n,{k:v for k,v in val(L).items()})
