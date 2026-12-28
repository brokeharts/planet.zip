from pm4 import *
T='12:>18,'+jump(150,0x8A)+',260:A,620:-,1300:A,1306:-,1340:B,1346:-,1380:>6,1420:<6,1450:K,1456:-,1490:C,1496:-'
J=[j('zA','inst_a.bin',T,1560,every=60),j('zB','inst_b.bin',T,1560,every=60)]
if __name__=='__main__':
    for n,L in run(J): print(n,L)
    shot(['zA','zB'],'last.png',12,3)
