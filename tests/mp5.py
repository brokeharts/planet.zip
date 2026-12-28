from mo import *
# change something, save, leave the menu, let the game start and look
EXIT=['<1','B']
def job(j):
    n,K,rec,full=j; s,at,end=keys(*K); mk('mo'+n,rec or S,R)
    if full: subprocess.run(['node','full60.cjs',f'g_mo{n}.bin'],check=True,capture_output=True)
    boot=','.join([f'{end+320}:B,{end+328}:-']+[f'{end+410+40*i}:B,{end+418+40*i}:-' for i in range(9)]+[f'{end+820}:>18']); e=end+1130
    pk=','.join(f'{e}:{q}' for q in Q+['?1800049C','?180004A0','?180004A4','?18000324','?18000328','?1800032C','?18001098'])
    L=go('mo'+n,OPEN+s+','+boot+','+pk+f',{e+2}:=r',every=8,end=e+5); view('mo'+n,at[-10:]+[end+700,end+815]+[end+840+20*i for i in range(14)],f'g_{n}.png'); return n,val(L),[l.split('PEEK ')[1] for l in L if 'PEEK' in l][8:]
def many(J):
    with cf.ThreadPoolExecutor(4) as x: r=list(x.map(job,J))
    from PIL import Image
    I=[Image.open(f'g_{n}.png') for n,*_ in J]; W=max(i.width for i in I); o=Image.new('RGB',(W,sum(i.height+6 for i in I)),'red'); y=0
    for i in I: o.paste(i,(0,y)); y+=i.height+6
    o.save('g.png'); [print(x) for x in r]
if __name__=='__main__':
    T=['<1','<1','B']; AP=T+['<1','<1','B','<1','B']
    many([('wat',AP+['<17',20,'B','<3','B','<2','B','B']+EXIT,None,0),        # adult 17 further, other eyes, other colour
          ('kid',AP+['A','A','<2','B','B','B','B']+EXIT,None,0),             # another stage
          ('cos',['<1']*4+['B','<1','<1','<1','B','>1','B','B']+EXIT,None,1),  # current planet
          ('unl',['<1']*4+['B','<1','<1','B','<1','<1','B','B']+EXIT,None,0)])
