# buys an expansion, leaves the shop, then starts again from the chip as it is then and walks over with C
from shop import *
k=lambda *K:','.join(f'{t}:{b},{t+4}:-' for t,b in K)
B=[(260,'B'),(330,'B'),(370,'B'),(410,'B'),(450,'B'),(510,'C'),(560,'C'),(610,'C'),(650,'C'),(690,'C')]
def one(a):
    j=job('k',99999,jump(150,65)+','+k(*B)+',740:?18001198,741:-',760,a);(n,L),=run([j],1)
    o=open(f'g_{n}.bin','rb').read();b=open(f'G{n}_t/chip_after.bin','rb').read();assert o[0x11000:0xD85000]==b[0x11000:0xD85000];open(f'g_re{n}.bin','wb').write(o[:0x11000]+b[0x11000:])
    M=go('re'+n,'12:>18,150:?18001198,150:?18000318,150:?18000350,160:C,164:-,230:?1800136C,235:-',every=5,end=240);return n,L,M
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(one,['6:7:0','7:7:0xa1','8:7:0xa3']): print(*r)
