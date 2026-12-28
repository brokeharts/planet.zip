import sys,subprocess
from PIL import Image
# rows: dir:t0:step:n
rows=sys.argv[1:];I=[]
for j,r in enumerate(rows):
    subprocess.run(['python3','shots.py',f'vw{j}.png','11',r]);I.append(Image.open(f'vw{j}.png'))
o=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save('g.png')
