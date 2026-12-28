# genes.py mode part/parts : body x eyes x colour x pose through the hidden test screen; compares ult with neon and glacier
import subprocess,struct,concurrent.futures as cf,time,random,sys,glob,os
import re
IDS=[]; r=open('roms/neon.bin','rb').read()
IDS=list(struct.unpack_from('<220H',r,0xb0a4a)); g=open('roms/glacier.bin','rb').read(); GID=list(struct.unpack_from('<134H',g,0xaed64+10))
random.seed(int(sys.argv[1])); N=int(sys.argv[2]); fam=sys.argv[3] if len(sys.argv)>3 else 'all'
pool=GID if fam=='glacier' else [i for i in IDS if i>=4000 or i in(1001,2135,2157,2178) or 3136<=i<=3182]
bod=pool[:];random.shuffle(bod);eye=pool[:];random.shuffle(eye)
off=int(sys.argv[4]) if len(sys.argv)>4 else 0
C=[(bod[i%len(bod)],eye[(i+i//len(bod))%len(eye)],random.Random(i).randrange(16),random.Random(i+999).randrange(33)) for i in range(off,off+N)]
def script(ids,b,base):
    s=[f'5:!{b+2:x}=1a,5:!{b+3:x}=0,5:!{b+6:x}=2,5:!{b+7:x}=0'];t=60
    for bo,ey,co,po in C:
        for k,v in enumerate((ids.index(bo),ids.index(ey),co,po)): s.append(f'{t}:!{base+4*k:x}={v:x}')
        s+= [f'{t+1}:B',f'{t+5}:-',f'{t+7}:B',f'{t+11}:-'];t+=26
    return ','.join(s),t
def go(a):
    n,ids,b,base=a;sc,end=script(ids,b,base);t=time.time();out=f'X{fam}{n}{sys.argv[1]}_{off}'
    subprocess.run(['sh','go.sh',f'g_{n}.bin',out,f't={end}@'+sc],env={'PATH':'/usr/bin:/bin:/usr/local/bin','EVERY':'1000000'},timeout=280)
    log=open(out+'_t.log').read();return out,[l for l in log.split('\n') if '!!!' in l][:3],time.time()-t
runs=[('gu',IDS,0x1800136c,0x18005888)]+([('gg',GID,0x18001cb4,0x180061cc)] if fam=='glacier' else [('gn',IDS,0x1800136c,0x18005888)])
if __name__=='__main__':
    with cf.ThreadPoolExecutor(2) as e: R=list(e.map(go,runs))
    print(R)
    def frames(o):
        d={}
        for f in glob.glob(o+'_t/*.raw'): d[int(re.search(r'_(\d+)k',f)[1])//1000]=open(f,'rb').read()
        return d
    F=[frames(x[0]) for x in R]; t0=min(F[0]); 
    # frames are only kept when changed: rebuild the picture at each M
    def full(d):
        ks=sorted(d);o={};c=None;i=0
        for t in range(ks[0],ks[-1]+60):
            if t in d:c=d[t]
            o[t]=c
        return o
    A,B=map(full,F); a0=min(A);b0=min(B);bad=[]
    for i,c in enumerate(C):
        T=60+26*i+800
        a=[A.get(t+0,None) for t in range(T+18,T+26)];b=[B.get(t,None) for t in range(T+18,T+26)]
        cut=lambda x:x[128*48*2:] if x else x
        a={cut(x) for x in a};b={cut(x) for x in b}
        if not a&b: bad.append((i,)+c)
    print(len(C),'combinations, different:',len(bad),bad[:20], 'distinct pictures',len({cut(x) for x in A.values()}))
