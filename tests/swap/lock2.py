import sys; W=sys.argv[1]; TAG='lx'+W; exec(open('defs.py').read()); exec(open('swt.py').read())
t=resume('ck_e.bin','/home/user/paradise-ultimate/out/63m.bin'); print(W,'start stage',st(t)['stage'])
if W=='baby':
    for k in range(60):
        if st(t)['stage']>=2: break
        s('clock',0,20); t.run(1.5); t.key('B',after=.6)
    t.run(8)
a=recs(t); g=st(t)['stage']; newtama(t); shot(W); t.key('A',after=.6); t.key('A',after=.8); t.key('B',after=2.5); shot('then'); b=recs(t)
print(W,'stage',g,'->',st(t)['stage'],hex(t.screen()),'changed',{k:(a.get(k),b.get(k)) for k in b if a.get(k)!=b.get(k)},s.errors()[:2]); sheet(I,'lx_%s.png'%W,2)
