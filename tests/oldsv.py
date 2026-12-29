from g import *
from mo import view
from PIL import Image
N=['oldasis','oldnosave','oldwater','oldglacier']
def one(n): return n,go(n,'60:B,64:-,110:B,114:-',every=10,end=200)
with cf.ThreadPoolExecutor(4) as x:
    for r in x.map(one,N): print(*r,open(f'G{r[0]}_t.log').read().strip().split('\n')[-1][:120])
S=None;y=0;I=[]
for n in N: view(n,list(range(10,200,19)),'q.png'); I.append(Image.open('q.png').copy())
S=Image.new('RGB',(I[0].width,sum(i.height for i in I)))
for i in I: S.paste(i,(0,y)); y+=i.height
S.save('g.png')
