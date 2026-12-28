import subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor as T
rom=sys.argv[1]
def f(a):
    o=f'Ghd{a}'; subprocess.run(['sh','god.sh',rom,o,'t=60@12:>18'],env={**os.environ,'EVERY':'20000000','HDR':a})
    return a,[l.strip() for l in open(o+'_t.log') if 'HIT' in l]
with T(4) as e:
    for a,x in e.map(f,sys.argv[2:]): print(a,len(x)); [print('   ',l) for l in x[:14]]
