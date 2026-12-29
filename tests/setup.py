# the first start of a freshly installed ROM, from switching on; no key is pressed but those written here.  setup.py ROM OUT.png
import subprocess,os,glob,sys
from last import fr
from PIL import Image,ImageDraw
PARA='/tmp/claude-0/-home-user/7f3ac21b-a34b-573d-9291-f22cd3c7d784/scratchpad/headless/target/release/examples/para'
rom,png,ks,end=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); out='SETUP_'+png[:-4]
subprocess.run([PARA,rom,'9999999999:-',out,'99999999999',f't={end}@{ks}'],env={**os.environ,'FROM':'9999999999','EVERY':'50000000','FORKAT':'1000000','KEY':'5AAF34FB'},capture_output=True,text=True,timeout=270)
print([l.strip() for l in open(out+'_t.log') if 'PEEK' in l or '!!!' in l])
F=sorted(glob.glob(out+'_t/*.raw'),key=lambda x:int(x.split('_')[-1][:-5])); print(len(F))
S=Image.new('RGB',(14*132,((len(F)+13)//14)*142)); d=ImageDraw.Draw(S)
for i,f in enumerate(F): S.paste(fr(f),(i%14*132,i//14*142+12)); d.text((i%14*132,i//14*142),f.split('_')[-1][:-8],fill='yellow')
S.save(png)
