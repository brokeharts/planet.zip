import glob,sys,numpy as np
from PIL import Image
def fr(f):
    v=np.fromfile(f,'<u2').astype(int); return Image.fromarray(np.stack([(v>>11)*255//31,((v>>5)&63)*255//63,(v&31)*255//31],1).reshape(128,128,3).astype('uint8'))
if __name__=='__main__':
    S=Image.new('RGB',(5*200,6*200))
    for y in range(6):
        for x in range(5): S.paste(fr(sorted(glob.glob(f'Gz{y+3}_{x}_t/*.raw'))[-1]).resize((196,196),0),(x*200,y*200))
    S.save('g.png')
