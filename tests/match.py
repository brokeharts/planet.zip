# find the same place of the program in the other editions: compare instructions with numbers blanked
import re,sys,collections
def load(n):
    A=[];M=[];T=[]
    for l in open(n+'.asm'):
        m=re.match(r'\s*([0-9a-f]+): (\S+) ?([^;]*)',l)
        if not m: continue
        A.append(int(m[1],16)); op=m[2]; T.append(l.strip())
        if op.startswith('b') and not op.startswith(('bic','bfc','bfi')): M.append(op[:2]); continue
        s=m[3].strip(); s=re.sub(r'\[sp(, #0x?[0-9a-f]+)?\]','[sp]',s)
        big=re.search(r'#0x[0-9a-f]{4,}|movw|movt',op+' '+s)
        if op in('movw','movt'): s=s.split(',')[0]
        M.append(op.replace('.w','')+' '+s)
    return A,M,T
N=load('neon')
sites=dict(l1a=0x10056C72,l1b=0x10056EB6,l1c=0x10057118,l1d=0x1007FCDC,l2=0x1003FB76,speed0=0x10040DBC,speed1=0x10040FD2,speed2=0x100410A0,wagon=0x10043734,egg1=0x10043966,egg2=0x10043D22,l3=0x10043C76,l4=0x1004E08A,l5=0x10043A22,l6=0x10019304)
for ed in sys.argv[1:]:
    G=load(ed); idx=collections.defaultdict(list)
    for i in range(len(G[1])-2): idx[tuple(G[1][i:i+3])].append(i)
    for n,a in sites.items():
        i=N[0].index(a); vote=collections.Counter()
        for k in range(-60,60):
            c=idx.get(tuple(N[1][i+k:i+k+3]),[])
            if len(c)<400:
                for j in c:
                    vote[(j-k)//6]+=1/len(c)
        b,s=vote.most_common(1)[0]; b*=6
        near=[t for t in G[2][max(0,b-12):b+18] if re.search(r'r\d=0x100[6-9a]',t)]
        print(ed,n,hex(G[0][b]),round(s,1),[x.split('; ')[1] for x in near],[x.split(': ')[1] for x in G[2][b-6:b+16] if 'lsl' in x][:3])
