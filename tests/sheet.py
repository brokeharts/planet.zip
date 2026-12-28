import sys,glob
from PIL import Image,ImageDraw
import numpy as np
def main(out,dirs,step):
    ims=[]
    for d in dirs:
        fs=sorted(glob.glob(d+'/*.raw'));fs=fs[::max(1,len(fs)//step)][:step]+fs[-1:]
        for f in fs:
            v=np.fromfile(f,'<u2').astype(int)
            if len(v)!=16384: continue
            a=np.stack([(v>>11)*255//31,((v>>5)&63)*255//63,(v&31)*255//31],1).reshape(128,128,3).astype('uint8');ims.append((d+' '+f.split('/')[-1][:12],Image.fromarray(a).resize((192,192),0)))
    c=6;S=Image.new('RGB',(c*200,((len(ims)+c-1)//c)*212),'white');D=ImageDraw.Draw(S)
    for i,(t,im) in enumerate(ims): S.paste(im,(i%c*200,i//c*212+14));D.text((i%c*200+2,i//c*212+1),t[-26:],fill='black')
    S.save(out)
main(sys.argv[1],sys.argv[3:],int(sys.argv[2]))
