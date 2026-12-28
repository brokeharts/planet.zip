from cook_buy import *
import struct
r=open('Gea8_t/ram_end.bin','rb').read()[0x294:]; s=[i for i in range(0x280) if struct.unpack_from('<H',r,0x280+2*i)[0]==5003][0]; KID={3:2002,4:2003,6:2069,7:2091,8:2113}; J=[]
for pc,i in((8,5076),(6,5058)):
    kind={8:16,6:11}[pc]
    J.append(job('eb',35,pc,k(*B(200),*A(261),*B(290,315,340,365,390,415,440))+',600:=end',603,raw=[[0x280+2*s,i&255],[0x281+2*s,i>>8],[0x12C,0],[0x163+kind,3]],stage=3)); J[-1][1]['id']=KID[pc]
for pc,i in((8,5076),(7,5067)): J.append(job('cr',63,pc,k(*A(210,225,240,255),*B(280,310,340,370))+',2080:=end',2083,raw=[[0x280+80,i&255],[0x281+80,i>>8],[0x780+20,6],[0x12C,0]])); J[-1][3]['every']=10
for n,L in run(J): L and print(n,L[:2])
