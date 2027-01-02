# every Tama keeps its own cell: marks for the main one, swap away, other marks, swap back, off/on. arguments: save, list position
import sys; X,N=sys.argv[1],int(sys.argv[2]); TAG='ce'+X; exec(open('defs.py').read()); exec(open('swt.py').read()); M='/home/user/paradise-ultimate/out/63m.bin'
t=resume('ck_%s.bin'%X,M)
W=[i for i in range(0x12E,0x14D) if i!=0x130]; cell=lambda:(bytes(t.g(i) for i in W).hex(),t.g(0x124)&2,t.g(0x11E),t.g(0x11C)); rest=lambda:t.mem(S+0x14D,0x1A4-0x14D)
def mark(k): [t.put(a,v) for a,v in ((0x12E,k),(0x131,3),(0x132,k%3),(0x13E,2),(0x13F,k%4),(0x143,2),(0x144,0x11),(0x145,0x11),(0x14B,20+k),(0x14C,40+k),(0x124,2 if k==5 else 0),(0x11E,k+1),(0x14D,2),(0x14F,2),(0x11C,k+9))]
def back(a):
    twins=[k for k in c if k and c[k][:2]==a[0][:2]]; print('  twins in homes',twins) if len(twins)>1 else 0
    own=[k for k in twins if c[k][3]==AGE[a[0][4]]] if 0 else twins
    L=[k for p in range(9) for k in sorted(c) if k and c[k][2]==(c[0][2]+p)%9]; return [c[k][1:2]+c[k][:1] for k in L].index((a[0][1],a[0][0]))
a=recs(t); mark(5); one=cell(); swap(t,N); t.run(6); b=recs(t); two=cell(); blank=two[0].strip('0')=='' and two[1]==0
print(X,a[0][1],'->',b[0][1],'| no card yet: cell empty',blank,'| ground and timers',rest().hex().rstrip('0')[:60],'hunger',t.g(0x12C),t.g(0x12D)); level(t,4); t.run(2); shot('empty cell')
mark(9); nine=cell(); c=recs(t); swap(t,back(a)); t.run(6); x=cell(); print('  back: own cell','OK' if x==one else ('BAD',x,one)); level(t,4); t.run(2); shot('own cell')
s('flash',0,'ck_ce%s.bin'%X); t=resume('ck_ce%s.bin'%X,M); print('  off/on','OK' if cell()==one else ('BAD',cell())); c=recs(t); swap(t,back(b)); t.run(6); x=cell(); print('  the other again','OK' if x==nine else ('BAD',x,nine),s.errors()[:3]); sheet(I,'cells_%s.png'%X,8)
