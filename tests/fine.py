# fine.py : screens ten times as often; is every screen of ours also shown by the original game, in the same order?
import subprocess,os,glob,re,concurrent.futures as cf
sh=lambda rom,out,seq,ev:subprocess.run(['sh','go.sh',rom,out,seq],env={**os.environ,'EVERY':ev})
T=re.search(r"in\(\((.*?)\)\)\)",open('tr.py').read()).group(1);T=eval('(('+T+'))');T=','.join(f'{t}:{k},{t+5}:-' for t,k in T)
J=[]
for p in range(3):
    for k in 'ab': J.append((f'g_f{k}_{p}_0.bin',f'Yf{k}{p}','t=170@12:>18','1000000'))
for n in('new','neon'): J.append((f'tr_{n}.bin','Yf'+n,f't=600@{T}','1000000'))
J.sort(key=lambda j:-len(j[2]))
with cf.ThreadPoolExecutor(4) as e: list(e.map(lambda j:sh(*j),J))
def L(d):
    fs=glob.glob(d+'_t/*.raw');fs.sort(key=lambda x:int(re.sub(r'\D','',x.split('_')[-1])));return [open(x,'rb').read() for x in fs]
for a,b in(('Yfa0','Yfb0'),('Yfa1','Yfb1'),('Yfa2','Yfb2'),('Yfnew','Yfneon')):
    A,B=L(a),L(b)
    u=lambda X:[x for i,x in enumerate(X) if i==0 or x!=X[i-1]]
    A,B=u(A),u(B);sB,sA=set(B),set(A);print(a,'different pictures ours',len(A),'original',len(B),'| ours never shown by the original:',sum(x not in sB for x in A),'| original never shown by ours:',sum(x not in sA for x in B),flush=True)
