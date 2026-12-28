from bench import *
NEW=Rom('/home/user/paradise-ultimate/out/t24.bin','GdN_t/ram_home.bin');OLD=Rom('roms/neon.bin','GdO_t/ram_home.bin')
for r in (NEW,OLD):
    for a in (0x10076f18,0x10076e90,0x100611b4,0x10093770,0x10006a70,0x10005bac,0x10093608,0x10000e0c,0x1000fb80,0x1005f13c): r.stub(a)
    r.u.mem_write(0x4f98,bytes.fromhex('0449')+bytes.fromhex('0868')+bytes.fromhex('044a')+bytes.fromhex('5043')+bytes.fromhex('0130')+bytes.fromhex('0860')+bytes.fromhex('000a')+bytes.fromhex('7047')+b'')  # a small random number generator instead of the chip's
    r.u.mem_write(0x4fac,(0x1807f000).to_bytes(4,'little')); r.u.mem_write(0x4fb0,(1103515245).to_bytes(4,'little')); r.u.mem_write(0x1807f000,b'\x39\x30\0\0')
for r in (NEW,OLD): r.stub(0x2e0c)
bad=n=0
AD=[4018,4034,4050,4074,4096,4118,4140,4162,4183]
home=lambda f:(1,f+2) if f<7 else (f-7,f-7)
for fam,cid in enumerate(AD,1):
    for w in range(9):                      # the parents are looking around anywhere: the egg still goes home
        for mate in (0,AD[(fam+w)%9],cid+1):
            res=[]; at=(1 if w>2 else w,w)
            for r in (NEW,OLD):
                r.reset({0x114:cid&255,0x115:cid>>8,0x116:cid&255,0x117:cid>>8,0x128:5<<2,0x129:0x1f,0x131:3,0x132:w,0x133:w,0x134:w,0x13E:2,0x13F:22,0x140:23,**{a:7 for a in range(0x15E,0x164)},0x203:at[0],0xF04:w if r is NEW else 0}); r.call(0x1001011C,mate); res.append((r.b(0x203),r.b(0xF04),(r.b(0x128)>>2)&7,r.b(0x114,2),r.b(0x131),r.b(0x13E),[r.b(a) for a in range(0x15E,0x164)]))
            want=home(fam) if mate else at
            n+=1; ok=res[0][:2]==want and res[0][2:]==(1,1000,0,0,[0]*6) and (fam<7 or w>2 or res[0][0]==res[1][0]); bad+=not ok
            if not ok and bad<8: print('WRONG family',fam,'standing in',w,'mate',mate,'want',want,'got',res)
    print('family',fam,'home',home(fam),'| original game would use planet',res[1][0],flush=True)
print(n,'eggs',bad,'wrong')
