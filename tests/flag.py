from capstone import *
import re,bisect,struct
def load(n):
    r=open(f'roms/{n}.bin','rb').read();md=Cs(CS_ARCH_ARM,CS_MODE_THUMB|CS_MODE_MCLASS);md.skipdata=True
    I=list(md.disasm(r[0x11000:0x11000+0x94000],0x10000000));c={}
    for i in I:
        if i.mnemonic=='bl':
            try: c.setdefault(int(i.op_str[1:],0),[]).append(i.address)
            except: pass
    return r,I,c
if __name__=='__main__':
  for n,base in(('neon',0x18000294),('glacier',0x18000BE8)):
    r,I,c=load(n);S=sorted(c);fn=lambda a:S[bisect.bisect_right(S,a)-1];reg={}
    print('==',n)
    for k,i in enumerate(I):
        if i.mnemonic=='movw': p=i.op_str.split(', #');reg[p[0]]=int(p[1],0)
        elif i.mnemonic=='movt':
            p=i.op_str.split(', #')
            if p[0] in reg and reg[p[0]]<65536: reg[p[0]]|=int(p[1],0)<<16
        m=re.search(r'\[(\w+), #(0x89)\]!?$',i.op_str)
        if m and i.mnemonic in('ldrb.w','strb.w','ldrb','strb') and reg.get(m[1])==base: f=fn(i.address);print(hex(i.address),i.mnemonic,'in',hex(f),'called from',[hex(x)+' in '+hex(fn(x)) for x in c.get(f,[])][:14])
        if re.search(r'^\w+(\.w)? ',i.mnemonic+' ') and any(v==base+0x89 for v in reg.values()) and i.mnemonic=='movt': print('direct',hex(i.address),'in',hex(fn(i.address)))
        if i.mnemonic in('bl','push'): 
            if i.mnemonic=='push': reg={}
