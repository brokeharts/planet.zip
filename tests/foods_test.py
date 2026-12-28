# foods of every field: hunting, recipes, shop shelf, and what each food does to a kid (the game's own feeding code), against the Water and Glacier editions
import struct,json
src=open('grow_test.py').read().split('bad=0;n=0')[0];exec(src)
R={n:open(f'roms/{n}.bin','rb').read() for n in('neon','water','glacier')};IT={k:{int(a):b for a,b in v.items()} for k,v in json.load(open('items.json')).items()}
U=open('/home/user/paradise-ultimate/out/t24.bin','rb').read();SYM=dict((l.split()[1],int(l.split()[0],16)) for l in open('/home/user/paradise-ultimate/out/helper.sym'))
h=lambda r,a,n:struct.unpack_from(f'<{n}H',r,a-0x10000000+0x11000)
def ptr(o):
    a=h(U,o,4);f=lambda x,y:((x&15)<<12)|((x>>10&1)<<11)|((y>>12&7)<<8)|(y&255);return f(a[0],a[1])|f(a[2],a[3])<<16
HUNT=ptr(0x10043A22);assert HUNT==ptr(0x10043A5C)
ED=lambda p:('neon',p) if p<3 else ('water',p-3) if p<6 else ('glacier',[2,0,1][p-6])
bad=n=0
def ck(ok,*a):
    global bad,n; n+=1
    if not ok: bad+=1; bad<12 and print('WRONG',*a)
N=NEW.call
for p in range(9):
    e,row=ED(p);own=h(U,HUNT+32*p,16)
    want=h(R['neon'],0x100a2234+32*p,16)[::2] if p<3 else h(R[e],(0x10086DEC if e=='water' else 0x100A0600)+48*row,24)[1::3]
    ck(own[::2]==want,'hunting',p,own,want); ck(own[1::2]==h(R['neon'],0x100a2234+32*min(p,1 if p>2 else p),16)[1::2],'finds',p)
    # recipes: rows of four in the Water and Glacier editions
    base={'neon':0x10094614,'water':0x1007a620,'glacier':0x10091fbc}[e]; rr=row if e!='glacier' else p-6
    NEW.reset({0x203:p if p<3 else 1,0xF04:p})
    for i in range(12):
        at=N(SYM['recipe_list'],i)+4*i; w=h(R['neon'],0x10094614+4*i,2)
        if p>2 and 4<=i<8: w=h(R[e],base+16*rr+4*(i-4),2)
        ck(h(U,at,2)==w,'recipe',p,i,h(U,at,2),w)
# the shelf, for every thing in the game and every shop level
idx=NEW.u.mem_map; base=None
shelf={}
def item_ptr(r,num): return r.call(0x10023C5C,num)
for p in range(9):
    sold=[]
    for num in IT['neon']:
        q={0x203:p if p<3 else 1,0xF04:p,0x84:6}
        NEW.reset(q); a=N(SYM['on_shelf'],0,1,item_ptr(NEW,num))&255; OLD.reset(q); b=OLD.call(0x1007D268,0,1,item_ptr(OLD,num))&255
        if p<3: ck(a==b,'shelf',p,num,a,b)
        if a: sold.append(num)
        NEW.reset(q); c=N(SYM['on_shelf'],9,1,item_ptr(NEW,num))&255; OLD.reset(q); d=OLD.call(0x1007D268,9,1,item_ptr(OLD,num))&255; ck(c==d,'other lists',p,num)
    shelf[p]=sold; NEW.reset({0x203:p if p<3 else 1,0xF04:p}); rec=[h(U,N(SYM['recipe_list'],i)+4*i,1)[0] for i in range(12)]
    ck(sorted(sold)==sorted(rec),'shelf is not the twelve recipes',p,sold,rec)
print('hunting, recipes, shelf:',n,'checks,',bad,'wrong'); print(shelf)
# feeding: which kind of food does the game note down? the kid of a place, every food of the game, eaten 5 times
def note(r,p,num,cid,place):
    r.reset({0x114:cid,0x115:cid>>8,0x116:cid,0x117:cid>>8,0x128:st(3),0x203:place if place<3 else 1,0xF04:place,0x13E:0,**{0x164+i:0 for i in range(27)}})
    for _ in range(5): r.call(0x10010E78,0,num)
    return [r.b(0x13F+i) for i in range(min(4,r.b(0x13E)))],[r.b(0x164+i) for i in range(27)]
foods=[i for i,w in IT['neon'].items() if w[14]]; m=0;line={}
for p in range(9):
    e,row=ED(p)
    for num in foods:
        a=note(NEW,p,num,KID[p],p)
        if p<3: ck(a==note(OLD,p,num,KID[p],p),'feeding',p,num); m+=1; continue
        w=IT[e].get(num);k=w[14] if w else 0; own=range(3*(p-3)+1,3*(p-3)+4)
        ck((k in own)==bool(a[0]) and all(x==k-1 for x in a[0]),'feeding',p,num,k,a[0]); m+=1
        if a[0]: line.setdefault(p,{}).setdefault(k-own[0],[]).append(num)
print('with feeding:',n,'checks,',bad,'wrong')
for p in line: print(p,{TEEN[p][l]:v for l,v in line[p].items()})
if NEW.miss or OLD.miss: print('unmapped',NEW.miss[:5],OLD.miss[:5])
