# saves of the first 6.3: 4109 of Tropical was put in Land (home 130). Take it, then take a Land Tama again: 4109 has to go to Tropical
import sys; TAG='heal'; exec(open('defs.py').read()); exec(open('swt.py').read())
t=resume('ck_3swf.bin','/home/user/paradise-ultimate/out/63m.bin'); t.put(0xFA8+16+1,31); t.put(0xFA8+16,0x45); a=recs(t); print('misplaced',a[130],'main',a[0],'crowd 7:',sum(v[2]==7 for v in a.values()))
swap(t,2); t.run(6); b=recs(t); print('1',{k:(a.get(k),b.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k)}); 
swap(t,0); t.run(6); c=recs(t); print('2',{k:(b.get(k),c.get(k)) for k in set(b)|set(c) if b.get(k)!=c.get(k)}, sorted(v[:2] for v in a.values())==sorted(v[:2] for v in c.values()),info(t)[:60],s.errors()[:2]); sheet(I,'heal.png',6)
