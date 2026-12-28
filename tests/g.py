import subprocess,sys,json,os,concurrent.futures as cf
T10='/home/user/paradise-ultimate/out/t22.bin';OLD='roms/neon.bin'
NAMES=['Cosmic','NewTama','Tama','Land','Water','Sky','Forest','Tropical','Glacier']
Q=['?180003A8','?180003BC','?180003C4','?180003C8','?180003D0','?18000497','?18001198','?180003EC']
def mk(name,save,rom=T10): subprocess.run(['node','grow.cjs',rom,f'g_{name}.bin',json.dumps(save)],check=True)
def go(name,script,every=20,end=1500,extra=''):
    subprocess.run(['sh','go.sh',f'g_{name}.bin','G'+name,f't={end}@{script}'+extra],env={**os.environ,'EVERY':str(every*10**6)})
    return [l.strip() for l in open(f'G{name}_t.log') if 'PEEK' in l or '!!!' in l]
def val(L):
    d={}
    for l in L:
        m=__import__('re').search(r'PEEK ([0-9a-f]+) = ([0-9a-f]+)$',l)
        if m:d[m[1]]=int(m[2],16)
    g=lambda a:d.get(a,0)
    h=[b for a in('180003c4','180003c8') for b in g(a).to_bytes(4,'little')]
    return dict(id=g('180003a8')&0xffff,stage=(g('180003bc')>>2)&7,n=h[1],hist=h[2:8],planet=g('18000497')&0xff,place=g('18001198')&0xff,bad=[l for l in L if '!!!' in l])
def run(jobs,par=4):
    def one(j):
        n,save,script,kw=j; rom=kw.pop('rom',T10); mk(n,save,rom); L=go(n,script,**kw); return n,L
    with cf.ThreadPoolExecutor(par) as ex: return list(ex.map(one,jobs))
