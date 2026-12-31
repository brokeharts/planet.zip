# the report: main is 10, take one released before 6.4 (age unknown), let it be 2, take the first one back
import sys; TAG='mame'; exec(open('defs.py').read()); exec(open('swt.py').read())
t=resume('ck_a.bin','/home/user/paradise-ultimate/out/63m.bin'); t.put(0x11C,10); a=recs(t); print('start ',a)
swap(t,0); t.run(6); b=recs(t); print('swap  ',b); t.put(0x11C,2); swap(t,0); t.run(6); c=recs(t); print('back  ',c); swap(t,0); t.run(6); d=recs(t); print('again ',d)
s('flash',0,'ck_age.bin'); u=resume('ck_age.bin','/home/user/paradise-ultimate/out/63m.bin'); print('off/on',recs(u),s.errors()[:2])
egg(u,False); print('egg   ',recs(u),s.errors()[:2])
