from g import *
import glob
with cf.ThreadPoolExecutor(2) as x: list(x.map(lambda n:go(n,'60:B,64:-,110:B,114:-',every=10,end=200),['orgnosave','orgwater']))
P=lambda n:[open(f,'rb').read() for f in sorted(glob.glob(f'G{n}_t/*.raw'),key=lambda f:int(f.split('_')[-1][:-5]))]
for a,b in (('orgnosave','oldnosave'),('orgwater','oldwater')): A,B=P(a),P(b); print(a,b,len(A),len(B),'different screens:',sum(x!=y for x,y in zip(A,B)))
