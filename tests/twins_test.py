# every Tamagotchi that exists on New Tama and in a classic field: which food makes it, in our ROM
import sys,io,contextlib,subprocess,re,json
src=open('grow_test.py').read().split('bad=0;n=0')[0];exec(src)
names={int(a):b for a,b in re.findall(r'(\d{4}) ([A-Z .]+)',subprocess.run(['node','names.cjs'],capture_output=True,text=True).stdout)}
F=['meat','plants','bugs','seafood','seaweed','plankton','chicken','flowers','fruit','pork','bamboo','persimmon','trop.steak','trop.fruit','trop.bugs','frozen meat','north.seafood','beet','','','','NT meat/carrot','NT seafood','NT chicken/corn']
P=['','New Tama','','Land','Water','Sky','Forest','Tropical','Glacier']
def made(p):
    o={}
    for name,food in [(F[k],[k]*3) for k in range(24) if F[k]]+[('mixed/pellets',[])]:
        for g,(m,e) in enumerate(((0,{0x14B:5,0x14C:5}),(0,{}),(3,{}),(8,{}))):
            t=grow(NEW,3,KID[p],p,food)[0]; a=grow(NEW,4,t,p,food,m,extra=e)[0]; o.setdefault(names[a],{}).setdefault(g,[]).append(name)
    return o
M={p:made(p) for p in (1,3,4,5,6,7,8)}
for n,g in M[1].items():
    for p in range(3,9):
        if n in M[p]: print(f'{n:13s} New Tama care{list(g)} {sorted(set(sum(g.values(),[])))[:30] if len(sum(g.values(),[]))<6 else "mixed"}  |  {P[p]} care{list(M[p][n])} {sum(M[p][n].values(),[]) if len(sum(M[p][n].values(),[]))<6 else "mixed"}')
