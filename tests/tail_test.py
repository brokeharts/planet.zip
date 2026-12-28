import re,sys
src=open('phase.py').read().split("J=[('pho'")[0];exec(src)
Y=[1,4,10,21,23,32,35,39,41,43,55,56,58,60,77,78,97]
mk('ttn',sv(10000),'roms/neon.bin');mk('tto',sv(10000),'/home/user/paradise-ultimate/out/t24.bin')
Q=[(r,f'T{r}{k}',[br(x,PH[0],0).replace('=225',f'={e}') for x in Y[k::2]]) for r,e in(('ttn',240),('tto',225)) for k in range(2)]
def one(j): r,o,b=j;subprocess.run(['sh','go.sh',f'g_{r}.bin',o]+b,env={**os.environ,'EVERY':'1000000'})
with cf.ThreadPoolExecutor(4) as e: list(e.map(one,Q))
P=lambda d:{open(f,'rb').read():f for f in glob.glob(d+'/*.raw')}
for n,x in enumerate(Y):
    o=P(f'Ttto{n%2}_x{x}p0');a=P(f'Tttn{n%2}_x{x}p0')
    for i in range(6): a.update(P(f'PHn{i}{X.index(x)%2}_x{x}p{i}'))
    m=[f for q,f in o.items() if q not in a];print(x,'ours',len(o),'never in original:',len(m),[f.split('_')[-1] for f in m][:6])
