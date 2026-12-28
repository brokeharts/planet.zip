# the self test: open from the galaxy map by holding A, let it read everything, press all, leave
import sys,time
from market2 import job
from g import run,T10
import glob,re
def shot(names,out='g.png',n=30,by=1):
    from last import fr; from PIL import Image,ImageDraw
    rows=[]
    for t in names:
        fs=sorted(glob.glob(f'G{t}_t/*.raw'),key=lambda f:int(re.sub(r'\D','',f.split('_')[-1])))[::by][:n]; rows.append(fs)
    W=10;H=sum(-(-len(r)//W) for r in rows);S=Image.new('RGB',(W*132,H*142));d=ImageDraw.Draw(S);y=0
    for r in rows:
        for i,f in enumerate(r): S.paste(fr(f),(i%W*132,(y+i//W)*142+12));d.text((i%W*132,(y+i//W)*142),re.sub(r'\D','',f.split('_')[-1])[:-6],fill='yellow')
        y+=-(-len(r)//W)
    S.save(out)
if __name__=='__main__':
    t0=time.time()
    J=[job('T',0x8A,4,'260:A,700:-,900:?1800136C,1000:?180137F4',1400)]
    J[0][3]['every']=40
    for n,L in run(J): print(n,L)
    print(time.time()-t0); shot(['T4'])
