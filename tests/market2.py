from sc import *
k=lambda *K:','.join(f'{t}:{b},{t+4}:-' for t,b in K)
def job(t,X,pc,keys,end,raw=(),stage=5,rom=None):
    p=1 if pc>2 else pc;kw=dict(end=end,every=5)
    if rom: kw['rom']=rom
    return (f'{t}{pc}',dict(stage=stage,id=ADULT[pc][0],planet=p,place=pc,age=10000,hist=[pc]*4,raw=[[0xBC+i,99999>>8*i&255] for i in range(4)]+list(raw)),'12:>18,'+jump(150,X)+(','+keys if keys else ''),kw)
