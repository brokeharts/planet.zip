import glob
from last import fr
from PIL import Image,ImageDraw,ImageFont
def at(d,t):
    fs=sorted(glob.glob(d+'/*.raw'));c=[f for f in fs if int(f.split('_')[-1].split('.')[0].rstrip('k'))/1000<=t];return fr(c[-1])
N={3:'Land',4:'Water',5:'Sky',6:'Jade Forest',7:'Tropical',8:'Glacier'}
C=[('Egg hunt',lambda p:at(f'Gh{p}_v',1620)),('Volcano',lambda p:at(f'Gh{p}_v',2060)),('Spring',lambda p:at(f'Gh{p}_s',2060)),('Eggs home',lambda p:at(f'Gh{p}_s',2220)),('Chick alarm',lambda p:at(f'Gs{p}_93_t',1040)),('Rain',lambda p:at(f'Gr{p}_12_t',990)),('Rainy night',lambda p:at(f'Gr{p}_32_t',990))]
z=192;g=14;L=150;T=56;S=Image.new('RGB',(L+len(C)*(z+g)+g,T+6*(z+g)+g),(24,26,46));D=ImageDraw.Draw(S)
F=ImageFont.truetype(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')[0],20) if glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default(20)
for x,(n,_) in enumerate(C): D.text((L+g+x*(z+g)+z/2,T/2+4),n,fill='white',font=F,anchor='mm')
for y,p in enumerate(N):
    D.text((L/2+4,T+g+y*(z+g)+z/2),N[p].replace(' ','\n'),fill='white',font=F,anchor='mm',align='center')
    for x,(_,f) in enumerate(C): S.paste(f(p).resize((z,z),0),(L+g+x*(z+g),T+g+y*(z+g)))
S.save('/home/user/paradise-ultimate/field_scenes.png')
