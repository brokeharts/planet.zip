import sys; W=sys.argv[1]; X=sys.argv[2]; TAG='af'+W; exec(open('defs.py').read()); LOG='life_af.log'; exec(open('swt.py').read())
M='/home/user/paradise-ultimate/out/63m.bin'; t=resume('ck_3%s.bin'%X,M); care(t); a=recs(t); T=time.time()
try:
    if W in('egg','breed'):
        egg(t,W=='breed'); b=recs(t); print(W,'before',a[0],'residents',len(a)-1,'->',len(b)-1,'moved in:',{k:v for k,v in b.items() if k and a.get(k)!=v},info(t))
        for k in range(40):
            if st(t)['stage']>=2: break
            s('clock',0,20); t.run(1.5); t.key('B',after=.8)
        care(t); grow(t,3,240,60); print('  grew:',info(t)); shot('kid')
    if W=='back':
        swap(t,int(sys.argv[3])); t.run(6); b=recs(t); print('swap again',{k:(a.get(k),b.get(k)) for k in b if a.get(k)!=b.get(k)}); home(t,2); shot('again')
        swap(t,3); t.run(6); c=recs(t); print('and again',{k:(b.get(k),c.get(k)) for k in b if b.get(k)!=c.get(k)}, info(t)); home(t,2); shot('third'); s('flash',0,'ck_sw_last.bin')
    if W=='days':
        i0=st(t)['id']; d=[]
        for k in range(96):
            tick(t,1800)
            if k%16==15: shot('%d h'%(k//2+1)); d.append((t.g(0x11c,2),t.g(0x12c),t.g(0x12d),t.g(0x120),hex(t.g(0x107))))
        print('48 h: id',i0,st(t)['id'],'stage',st(t)['stage'],d,info(t))
except Exception as e: print(W,'!!!',repr(e)[:250]); shot('x')
print('  errors',s.errors()[:3],'%.0f s'%(time.time()-T)); sheet(I,'af_%s.png'%W,7)
