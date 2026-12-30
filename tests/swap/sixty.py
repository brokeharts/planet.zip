import sys; TAG='60'; exec(open('defs.py').read()); exec(open('swt.py').read())
d=bytearray(open('ck_3swf.bin','rb').read()); src=[d[ADR(h):ADR(h)+0x4000] for h in (128,130,144,146,148,150,2)]
H=[2+k for k in range(24)]+[128+k for k in range(36)]
for i,h in enumerate(H): d[ADR(h):ADR(h)+0x4000]=src[i%len(src)]
open('/tmp/ck_60.bin','wb').write(d); t=resume('/tmp/ck_60.bin','/home/user/paradise-ultimate/out/63m.bin')
for p in range(9): t.put((0x208+4*p if p<3 else 0xFA8+4*(p-3)) + 1 if p<8 else 0xE05, 15 if 3<=p<6 else 255)
a=recs(t); print('residents',len(a)-1); newtama(t); t.key('A',after=.6); t.key('A',after=.8); t.key('B',after=3); shot('first page')
t.dial(-1,1.5); shot('dial back'); t.dial(1,1.5); shot('dial on')
for k in range(59): t.key('A',hold=.08,after=.45); shot('A%d'%(k+1)) if k in(20,40,58) else 0
t.run(1); shot('last'); t.key('B',after=1.8); shot('ask'); t.key('B',after=.1); t.run(6); shot('home'); b=recs(t)
print({k:(a[k],b[k]) for k in b if a[k]!=b[k]},info(t),s.errors()[:3])
swap(t,0); t.run(4); print('C leaves the list:'); newtama(t); t.key('A',after=.6); t.key('A',after=.8); t.key('B',after=3); t.key('C',after=2.5); shot('C'); print(hex(t.screen()),s.errors()[:3]); sheet(I,'sixty.png',6)
