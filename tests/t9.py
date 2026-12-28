import subprocess,sys
p=lambda t,k:f'{t}:{k},{t+5}:-'
M=f"12:<14,{p(100,'A')},{p(150,'B')}"
Q='?18001198','?18000497'
def trip(first,keys,go,ln=None):   # first: keys to New Tama ; keys: list of flips from 400
    s=M; t=290
    for k in first: s+=','+p(t,k); t+=50
    t=max(t,340)+60
    for k in keys: s+=','+(p(t,k) if len(k)==1 else f'{t}:{k}'); t+=35
    s+=','+p(t,go)
    if go=='B': s+=','+p(t+410,'A'); end=t+850
    else: end=t+100
    end=ln or end
    return f"{end}@{s},"+','.join(f'{end-1}:{q}' for q in Q)
R={}
def job(name,rom,script,every=20): R[name]=(rom,script,every)
job('land','b0.bin',trip('AB','A','B')); job('waterback','b0.bin',trip('AB','AAAAAAAAA','B'))
job('sky','b1w.bin',trip('B','A','B')); job('forest','b1w.bin',trip('B',['>1','>1'],'B'))
job('tropical','b1w.bin',trip('B',['<1']*4,'B')); job('ice','b1w.bin',trip('B',['<1']*3,'B'))
job('newtama','b1w.bin',trip('B',['<1','<1'],'B')); job('same','b1w.bin',trip('B',[],'B'))
job('visit','a1g.bin',trip('B',['<1'],'B')); job('visitcosmic','a0.bin',trip('AB','AA','B'))
job('back','b1w.bin',trip('B','AAA','C')); job('cosmic','b1w.bin',f"1220@{M},{p(290,'A')},{p(340,'A')},{p(390,'B')},{p(740,'A')},1219:{Q[0]},1219:{Q[1]}")
job('tama','b1w.bin',f"1400@{M},{p(290,'A')},{p(340,'B')},{p(740,'A')},{p(1300,'A')},1399:{Q[0]},1399:{Q[1]}")
many=M+','+p(290,'B'); t=370
for i in range(12):                               # open, flip 5, close, open again
    for k in range(5): many+=','+p(t,'A'); t+=12
    t+=20; many+=','+p(t,'C'); t+=60; many+=','+p(t,'B'); t+=55
job('many','b1w.bin',f"{t+60}@{many},{t+50}:=end,{t+55}:?1800136C",40)
T=','.join(p(a,b) for a,b in((10,'A'),(60,'A'),(85,'A'),(110,'A'),(145,'B'),(230,'B'),(330,'B'),(420,'B'),(500,'B')))
job('travel','a1g.bin',f"600@{T},599:?1800136C,599:{Q[0]}",10)
names=sys.argv[1:] or list(R)
import concurrent.futures as cf
def run(n):
    rom,s,e=R[n]; subprocess.run(['sh','go.sh',rom,'Z'+n,'t='+s],env={**__import__('os').environ,'EVERY':str(e*10**6)})
    L=[l.strip() for l in open(f'Z{n}_t.log') if 'PEEK' in l or '!!!' in l]; return n,L
with cf.ThreadPoolExecutor(4) as ex:
    for n,L in ex.map(run,names): print(n,L,flush=True)
print('ALL DONE')
