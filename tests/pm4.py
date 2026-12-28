from pm import *
from sc import jump
o='60:A,66:-,160:A,166:-,200:A,206:-,240:A,246:-,280:A,286:-,330:B,336:-,'
P='?1800136C,%d:?18000497,%d:?18001198,%d:?1800119A,%d:?18001254,%d:?18001258'
pk=lambda t:','.join(f'{t}:?{a}' for a in('1800136C','18000497','18001198','1800119C','18001250','18001258','18001260'))
def press(t,keys,g=40):
    s=[]
    for k in keys: s+= [f'{t}:{k}',f'{t+6}:-']; t+=g
    return ','.join(s)+',',t
def kid(t,rom,keys,end,id,pc,stage):
    J=j(t,rom,keys,end,pc=pc); J[1].update(id=id,stage=stage,raw=J[1]['raw']+[[0xF05,0],[0xF06,0xA0|0x29]]); return J
# tama > current tama (picture), then out
a,t=press(480,'AABAAB'); A=kid('pmK',"pl24.bin",o+a,t+120,3005,3,3)
# gameplay: all switches, out, back in the game
b,t=press(480,'AAAB'); b2,t2=press(t+40,'BABABAB'); b3,t3=press(t2+40,'CCC'); B=kid('pmG',"pl24.bin",o+b+b2+b3+pk(t3+500)+f',{t3+520}:A,{t3+526}:-',t3+620,4004,4,5)
B[1]['id']=ADULT[4][0]
# self test with the menu in the ROM
C=j('pmT','pl24.bin','12:>18,'+jump(150,0x8A)+',260:A,620:-,1300:A,1306:-,1340:B,1346:-,1380:>6,1420:<6,1450:K,1456:-,1490:C,1496:-',1560,every=40)
if __name__=='__main__':
    for n,L in run([A,B,C]): print(n,[l[:200] for l in L])
    shot(['pmK','pmG'],'pm.png',70); shot(['pmT'],'pmt.png',14,3)
