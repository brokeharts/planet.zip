import subprocess,os,glob,concurrent.futures as cf
p=lambda t,k:f'{t}:{k},{t+5}:-'
T=','.join(p(a,b) for a,b in((10,'A'),(60,'A'),(85,'A'),(110,'A'),(145,'B'),(230,'B'),(330,'B'),(420,'B'),(500,'B')))
def f(x):
    n,r=x; subprocess.run(['node','adult.cjs',r,f'tr_{n}.bin','1'],env={**os.environ,'FUEL':'303'},stdout=subprocess.DEVNULL); subprocess.run(['sh','go.sh',f'tr_{n}.bin','Ytr'+n,f"t=600@{T}"],env={**os.environ,'EVERY':'10000000'})
with cf.ThreadPoolExecutor(3) as e: list(e.map(f,[('new','/home/user/paradise-ultimate/out/t25.bin'),('old','/home/user/paradise-ultimate/out/t9.bin'),('neon','roms/neon.bin')]))
S={n:{os.path.basename(x)[5:]:open(x,'rb').read() for x in glob.glob(f'Ytr{n}_t/*.raw')} for n in('new','old','neon')}
for o in('old','neon'): k=sorted(set(S['new'])&set(S[o])); print('new against',o,len(k),'screens at the same moment, different:',[x for x in k if S['new'][x]!=S[o][x]][:20])
