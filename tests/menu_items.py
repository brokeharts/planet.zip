# menu_items.py ROM_WITH_MENU : the menu's drawing of every item, against ParaLab's unchanged menu in Neon Planets
from menu_preview import *
import json,collections
def item(m,i):
    u=m.u; u.mem_write(m.fb,bytes(0x8000)); u.reg_write(UC_ARM_REG_SP,0x1803FF00); u.reg_write(UC_ARM_REG_LR,0xFFF1)
    for r,v in((UC_ARM_REG_R0,i),(UC_ARM_REG_R1,64),(UC_ARM_REG_R2,64),(UC_ARM_REG_R3,64)): u.reg_write(r,v)
    u.emu_start(0xCE4D,0xFFF0,count=60000000); assert u.reg_read(UC_ARM_REG_PC)&~1==0xFFF0; return bytes(u.mem_read(m.fb,0x8000))
if __name__=='__main__':
    a,b=Menu(sys.argv[1]),Menu('m_neon.bin'); I=json.load(open('menu_items.json')); A={i:item(a,i) for i in I}; B={i:item(b,i) for i in I}
    d=[i for i in I if A[i]!=B[i]]; print(len(I),'items, different:',len(d),d[:12],'| different pictures shown:',len(set(A.values())),len(set(B.values())))
    import pickle;pickle.dump(A,open('mi.pickle','wb'))
