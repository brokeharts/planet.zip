from g import *
S='12:>18,'+','.join(f'188:{q}' for q in Q)+',190:C,194:-,230:B,234:-,245:B,249:-'
with cf.ThreadPoolExecutor(3) as ex:
    for n,L in ex.map(lambda n:(n,go(n,S,every=10,end=300)),['bkfr8','bkeb8','bkfr1']): print(n,val(L))
