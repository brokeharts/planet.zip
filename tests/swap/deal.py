# give every record of a save a card of its own (as if all had moved in with 6.5)
import sys,random,struct; src=open('swt.py').read(); Z63='/home/user/paradise-ultimate/out/63.bin'
exec(src[src.index('ADR=lambda'):].split('\n')[0]); exec(src[src.index('def card_sum'):src.index('def card_cell')]); random.seed(7); O=sys.argv[2]
d=bytearray(open(sys.argv[1],'rb').read()); n=0
for h in [2+k for k in range(24)]+[128+k for k in range(36)]:
    a=ADR(h); r=d[a:a+0x110]
    if r[:4]==b'\xff'*4: continue
    b=bytearray(33); b[0]=random.choice((0,2)); b[1]=random.randrange(1,60); b[2]=random.randrange(9); b[5]=3; b[6:9]=bytes(random.randrange(3) for _ in range(3)); b[0x12]=2; b[0x13]=random.randrange(4); b[0x1f]=random.randrange(99); b[0x20]=h%99
    c=b+b'\0'+r[0x10a:0x10c]; assert int.from_bytes(r[0x10c:0x110],'little')<=0x3fd8; d[a+0x3FD8:a+0x4000]=c+struct.pack('<I',card_sum(c)); n+=1
open(O,'wb').write(d); print(O,n,'cards')
