import sys
for d in sys.argv[1:]:
    r=open(d+'/ram_end.bin','rb').read()[0x294:];print(d,'hunger',r[0x12c],'points',{k:r[0x163+k] for k in range(1,28) if r[0x163+k]},'notes',list(r[0x13f:0x13f+r[0x13e]]))
