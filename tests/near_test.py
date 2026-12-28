from bench import *
import random
random.seed(7)
NEW=Rom('/home/user/paradise-ultimate/out/t22.bin','GdN_t/ram_home.bin');OLD=Rom('roms/neon.bin','GdO_t/ram_home.bin')
bad=n=0
for t in range(120):
    pk={0x1ba+i:random.choice([0,0,random.randrange(256)]) for i in range(0xD8)}; pk[0x203]=1
    NEW.reset(pk); OLD.reset(pk)
    for p in range(9):
        for s in (0,1):
            a=NEW.call(0x10017140,p,s); o=OLD.call(0x10017140,p,s) if p<3 else 0; n+=1; bad+=a!=o
            for i in range(6):
                a=NEW.call(0x1001722c,p,i,s)&0xffff; o=OLD.call(0x1001722c,p,i,s)&0xffff if p<3 else 0; n+=1; bad+=a!=o
    a,o=NEW.call(0x100171cc),OLD.call(0x100171cc); n+=1; bad+=a!=o
print('neighbours',n,'checks',bad,'wrong')
