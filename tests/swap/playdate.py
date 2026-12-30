import sys; TAG='pd'; exec(open('defs.py').read()); exec(open('swt.py').read())
src=open('three.txt').read(); exec(src); M='/home/user/paradise-ultimate/out/63m.bin'
x=resume('ck_sw_last.bin',M,0); y=resume('ck_adult.bin','roms/neon.bin',1); a=recs(x); I2=[]
P=start(x,y); P.key([(x,'B')],.5)
for k in range(75):
    P.run(1.5); z=(x.screen(),y.screen())
    if k%5==4: two(str(k))
    if z==(0x77,0x77) and k>10: break
print('playdate',k,[hex(q) for q in z],'same people',recs(x)==a,s.errors()[:3]); sheet(I2,'pd.png',8)
