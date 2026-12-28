from mo import *
def job(j):
    n,K,rec=j; s,at,end=keys(*K); mk('mo'+n,rec or S,R)
    if n.endswith('f'): subprocess.run(['node','full60.cjs',f'g_mo{n}.bin'],check=True,capture_output=True)
    L=go('mo'+n,OPEN+s,every=4,end=end+5); view('mo'+n,at,f'g_{n}.png'); return n,L
def many(J):
    with cf.ThreadPoolExecutor(4) as x: r=list(x.map(job,J))
    from PIL import Image
    I=[Image.open(f'g_{n}.png') for n,*_ in J]; W=max(i.width for i in I); o=Image.new('RGB',(W,sum(i.height+6 for i in I)),'red'); y=0
    for i in I: o.paste(i,(0,y)); y+=i.height+6
    o.save('g.png'); print(r)
if __name__=='__main__':
    T=['<1','<1','B']
    many([('cur',T+['<1','<1','B','B']+['<1']*3+['B','<1','<1','B','<1','B','B'],None),
      ('past',T+['<1']*3+['B','B','<1','B','B','C','C'],None),
      ('resf',T+['<1']*4+['B','B','<1','B','B','<1','B','C','C'],None),
      ('prog',['<1']*4+['B','B','B','C','<1','B','C','<1','B','C','<1','B','C','<1','B','C','<1','B'],None)])
