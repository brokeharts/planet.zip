import glob
from last import fr
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
O=[];T=[]
def add(d,a,b,cap,ms=140,hold=0,step=1):
    fs=[x for x in sorted(glob.glob(d+'/*.raw')) if a<=int(x.split('_')[-1].rstrip('k.raw'))//(1000 if x.endswith('k.raw') else 1000)<=b][::step]
    for i,x in enumerate(fs):
        im=Image.new('RGB',(384,424),(24,26,46)); im.paste(fr(x).resize((384,384),0),(0,0)); ImageDraw.Draw(im).text((192,404),cap,font=f,fill='white',anchor='mm'); O.append(im); T.append(ms+(hold if i==len(fs)-1 else 0))
add('Gland_water_t',1140,1400,'A Land kid picks a new field',180,300)
add('Gland_water_t',1401,2070,'The UFO drops it off in Water',150,1200)
add('Ghour_3_4_t',930,1250,'One hour later: a Water kid!',220,1200)
add('Ge3_Water_1_t',800,1700,'Next day: it grows up',150,0)
add('Gz4_2_t',930,1200,'... into a Water teen',250,2200)
print(len(O),sum(T)/1000,'s')
O[0].save('/home/user/paradise-ultimate/kid_moves_and_grows.gif',save_all=True,append_images=O[1:],duration=T,loop=0,optimize=True)
S=Image.new('RGB',(8*200,3*221)); 
for i in range(24): S.paste(O[i*(len(O)-1)//23].resize((198,219)),(i%8*200,i//8*221))
S.save('g.png')
