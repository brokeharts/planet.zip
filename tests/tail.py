# tail.py OUT FROM STEP COLS DIR... : pictures after time FROM (M steps)
import sys,glob
from last import *
from PIL import ImageDraw
out,fr0,step,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);ims=[]
for d in sys.argv[5:]:
    fs=[f for f in sorted(glob.glob(d+'/*.raw')) if int(f.split('_')[-1].split('.')[0].rstrip('k'))>=fr0*1000]
    for f in fs[::step]: ims.append((d+f.split('/')[-1][5:9],fr(f)))
S=Image.new('RGB',(c*132,((len(ims)+c-1)//c)*142),'white');D=ImageDraw.Draw(S)
for i,(t,m) in enumerate(ims): S.paste(m,(i%c*132,i//c*142+12)); D.text((i%c*132,i//c*142),t,fill='black')
S.save(out)
