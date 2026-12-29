from g import *
from mo import view
K='12:>18,60:>18,110:>18,'+','.join(f'{t}:B,{t+5}:-' for t in range(170,1500,50))+',1490:?180003A8,1490:?18000497,1490:?18001198'
with cf.ThreadPoolExecutor(2) as x: print(list(x.map(lambda n:go(n,K,every=25,end=1500),['egg6','egg7'])))
view('egg6',list(range(25,1500,50)),'g.png')
