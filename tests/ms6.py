# a field mission reached at home, then its page opened: points before and after (0xBC), flags cleared F4, seen F8, rewarded FC
from ms2 import *
P=lambda t:','.join(f'{t}:?18000{a}' for a in('350','388','38c','390'))
S0=dict(stage=5,id=ADULT[3][0],planet=1,place=3,age=10000,hist=[3]*4,raw=files(V)+[[0xBC+i,0] for i in range(4)])
if __name__=='__main__':
    n,L=run([('pb6',S0,'12:>18,'+P(100)+','+P(230)+',250:B,255:-,300:B,305:-,'+P(360)+',400:B,405:-,'+P(520)+','+P(600),dict(end=605,every=6,rom=R))],1)[0]
    print(L)
    from mo import view
    view('pb6',list(range(120,600,16)),'q2.png')
