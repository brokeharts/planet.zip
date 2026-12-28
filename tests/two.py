import sys,re
L=open('neon.asm').read().split('\n')
def run(a,b):
    o=[]
    for l in L:
        m=re.match(r'([0-9a-f]{8}): (.*)',l)
        if m and a<=int(m[1],16)<b:
            t=m[2].replace('#0x100','#').replace('ldr.w','ldr').replace('strh.w','strh').replace('ldrsh.w','ldrsh')
            if re.match(r'b #',t) and int(l.split('#')[1],16)==int(m[1],16)+2: continue
            if t.startswith('movw') : continue
            t=re.sub(r'movt (r\d+), .*; r\d+=(.*)',r'\1=\2',t); o.append(m[1][3:]+' '+t)
    n=4; h=-(-len(o)//n); W=36
    for i in range(h): print(''.join(o[i+k*h][:W-1].ljust(W) for k in range(n) if i+k*h<len(o)))
for x in sys.argv[1:]: a,b=x.split('-'); print('---',x); run(int(a,16),int(b,16))
