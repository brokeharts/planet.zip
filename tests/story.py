# picture for the user: the six families, and an animation: a kid flies from Land to Water, one hour later it is a Water kid, then teen
import glob,sys
from last import fr
from PIL import Image,ImageDraw,ImageFont
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
N=['Land','Water','Sky','Jade Forest','Tropical','Glacier']
S=Image.new('RGB',(150+5*170,44+6*170),(24,26,46)); d=ImageDraw.Draw(S)
for x,t in enumerate(['Kid','Teen 1','Teen 2','Teen 3','Teen 4']): d.text((150+x*170+80,22),t,font=F(20),fill='white',anchor='mm')
for y in range(6):
    d.text((75,44+y*170+80),N[y].replace(' ','\n'),font=F(20),fill='white',anchor='mm',align='center')
    for x in range(5): S.paste(fr(sorted(glob.glob(f'Gz{y+3}_{x}_t/*.raw'))[-1]).resize((160,160),0),(150+x*170,44+y*170))
S.save('/home/user/paradise-ultimate/kids_and_teens.png')
