# the self test in four cases: all well (every button, then out), damage in the game, damage in a picture, short taps that must not open it
from market2 import job
from g import run,T10
from tester import shot
b=open(T10,'rb').read()
def damaged(at,name):
    a=bytearray(b);a[at]^=0x10;open(name,'wb').write(a);return name
openit='260:A,620:-'
full=openit+',1260:A,1266:-,1290:B,1296:-,1320:>6,1360:<6,1400:K,1406:-,1430:C,1436:-,1460:?1800136C,1500:C,1506:-,1600:?1800136C,1640:B,1646:-,1760:?1800136C'
J=[job('Tok',0x8A,4,full,1800),job('Tgame',0x8A,1,openit,1150,rom=damaged(b.find(b'COMMUNICATING\0')+3,'bad_game.bin')),
   job('Tpic',0x8A,7,openit,1300,rom=damaged(0xD00123,'bad_pic.bin')),job('Ttap',0x8A,0,'260:A,266:-,300:A,306:-,340:A,400:-,430:A,436:-,470:?1800136C',560)]
for j in J: j[3]['every']=20
for n,L in run(J): print(n,L)
shot(['Tok4','Tgame1','Tpic7','Ttap0'],'g.png',60,3)
