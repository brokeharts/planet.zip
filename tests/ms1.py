from ms import *
R=os.path.abspath('/home/user/paradise-ultimate/out/t30.bin')
# settings offsets in raw are those of the memory. Tama File of the fields: 0xE00 mark, +8 six words
def files(v): return [[0xE00+i,b] for i,b in enumerate(b'UTM5')]+[[0xE08+4*f+i,v[f]>>8*i&255] for f in range(6) for i in range(4)]
FULL=0x1FFFE0
C=[[0xF4+i,255] for i in range(4)]; D=[[0xFC+i,255] for i in range(4)]
if __name__=='__main__':
    V=[FULL,FULL,0x3FFFFF,FULL&~0x20,0x1F,0x8421]
    many([see('na',['B']+['C2'],raw=files(V),out='q1.png') if 0 else see('na',['B','<4','<1','<1','<1','<4','<1','<1','<1','<4','<4','<4','<4','<1','<1','B'],raw=files(V)+C+D,rom=R,out='q1.png'),
          see('nb',[],raw=files(V)+C[:2],rom=R,out='q2.png')])
