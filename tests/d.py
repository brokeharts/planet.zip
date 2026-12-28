import sys
from capstone import *
def dis(rom,xip,n,raw=False):
    r=open(f'roms/{rom}.bin','rb').read();o=xip-0x10000000+0x11000
    md=Cs(CS_ARCH_ARM,CS_MODE_THUMB|CS_MODE_MCLASS);md.skipdata=True
    lo={}
    for i in md.disasm(r[o:o+n],xip):
        x=''
        if i.mnemonic=='movw': p=i.op_str.split(', #');lo[p[0]]=int(p[1],0)
        if i.mnemonic=='movt':
            p=i.op_str.split(', #')
            if p[0] in lo: x=' ; '+p[0]+'='+hex(int(p[1],0)<<16|lo[p[0]])
        print(f'{i.address:x}: {i.mnemonic} {i.op_str}{x}')
if __name__=='__main__': dis(sys.argv[1],int(sys.argv[2],16),int(sys.argv[3],16))
