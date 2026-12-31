# NEW EGG / BREED: the old main Tama stays in the place where it lived, nobody else moves. arguments: save, place, breed 0|1
import sys; X,P,B=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); TAG='lv%s%d%d'%(X,P,B); exec(open('defs.py').read()); LOG='life_lv.log'; exec(open('swt.py').read())
t=resume('ck_%s.bin'%X,'/home/user/paradise-ultimate/out/63m.bin'); care(t); t.put(0xF04,P); t.put(0x203,P if P<3 else 1); a=recs(t); egg(t,bool(B)); b=recs(t)
new={k:v for k,v in b.items() if k and a.get(k)!=v}; print(X,'breed' if B else 'egg','main',a[0],'-> new residents',new,'OK' if len(new)==1 and [*new.values()][0][:3]==a[0][:3] else 'LOOK','egg in place',b[0][2],s.errors()[:2])
