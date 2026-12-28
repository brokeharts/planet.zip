from g import *
from tables import *
import re,glob
sv=dict(stage=4,id=TEEN[8][0],planet=1,place=8,age=10000,hist=[8]*4)
J=[(k,x) for k in('t17','t18') for x in(11,12,13,14)]
for k in('t17','t18'):
    b=bytearray(open(f'/home/user/paradise-ultimate/out/{k}.bin','rb').read())
    for a,v in((0x11b24,1),(0x11b38,2)): b[a+0x11000:a+0x11004]=bytes([v,0x20,0x70,0x47])
    open(f'w_{k}.bin','wb').write(b);mk('w_'+k,sv,f'w_{k}.bin')
def one(j): k,x=j;subprocess.run(['sh','go.sh',f'g_w_{k}.bin',f'W{k}{x}',f't=110@{x}:>18'],env={**os.environ,'EVERY':'500000'})
with cf.ThreadPoolExecutor(4) as e: list(e.map(one,J))
P=lambda k,x:{open(f,'rb').read() for f in glob.glob(f'W{k}{x}_t/*.raw')}
A={x:P('t17',x) for x in(11,12,13,14)};al=set().union(*A.values());b=P('t18',12)
print('new build',len(b),'not in old at same moment',len(b-A[12]),'| old build with itself, other moments',[len(A[x]-A[12]) for x in(11,13,14)],'| new in no old run',len(b-al))
