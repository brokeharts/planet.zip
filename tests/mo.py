from g import *
from tables import *
from tester import shot
R=os.path.abspath('mm.bin')
S=dict(stage=5,id=ADULT[3][0],planet=1,place=3,age=10000,hist=[3]*4,raw=[[0x85,7],[0xF06,0xA7]])
def view(n,at,out='g.png'):   # the picture on the screen at given moments
    import glob,re
    from last import fr
    from PIL import Image,ImageDraw
    fs=sorted((int(re.search(r'_(\d+)k',x)[1])//1000-800,x) for x in glob.glob(f'G{n}_t/*.raw')); W=11; I=Image.new('RGB',(W*132,-(-len(at)//W)*142)); d=ImageDraw.Draw(I)
    for k,t in enumerate(at):
        f=[x for q,x in fs if q<=t]
        if f: I.paste(fr(f[-1]),(k%W*132,k//W*142+12)); d.text((k%W*132,k//W*142),str(t),fill='yellow')
    I.save(out)
def keys(*K,t=300,gap=40):   # presses one after another; a number waits longer
    s=[];at=[]
    for k in K:
        if isinstance(k,int): t+=k; continue
        at.append(t-2); s.append(f'{t}:{k}'); 
        if k[0] not in '<>': s.append(f'{t+8}:-')
        t+=gap
    return ','.join(s),at+[t-2],t
OPEN='60:AC,75:-,110:<1,150:B,155:-,'
if __name__=='__main__':
    s,at,end=keys(*eval(sys.argv[1])); mk('mo',S,R); L=go('mo',OPEN+s,every=4,end=end+5); print(L); view('mo',at)
