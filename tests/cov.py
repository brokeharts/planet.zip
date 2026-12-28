import subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor as T
K=','.join(f'{178+14*i}:B,{184+14*i}:-' for i in range(100))
def f(c):
    o=f'Gcov{c}'; subprocess.run(['sh','go.sh','g_k3_107.bin',o,f't={c+45-800}@12:>18,150:!1800136E=6b,150:!1800136F=0,150:!18001372=2,150:!18001373=0,'+K],env={**os.environ,'EVERY':'20000000','COVER':f'{c}000000'})
    b=open(o+'_t/cover.bin','rb').read(); return c,[(hex(a),b[(a-0x10000000)>>1]) for a in(0x10056C72,0x10056EB6,0x10057118,0x1007FCDC)]
with T(4) as e:
    for x in e.map(f,map(int,sys.argv[1:])): print(x)
