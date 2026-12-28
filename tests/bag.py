import json,struct,sys
IT={int(k):v for k,v in json.load(open('items.json'))['neon'].items()}
import subprocess
js="const o=JSON.parse(require('fs').readFileSync('items.json'));const C=require('./up_ParaLab/src/core.js');const b=new Uint8Array(require('fs').readFileSync('roms/neon.bin'));for(const w of Object.values(o.neon))if(w[14])console.log(w[0]+'\\t'+C.textGet(b,w[1]+1).trim())"
NM=dict((int(l.split('\t')[0]),l.split('\t')[1]) for l in subprocess.run(['node','-e',js],capture_output=True,text=True).stdout.splitlines())
for d in sys.argv[1:]:
    r=open(d+'/ram_end.bin','rb').read()[0x294:];o={}
    for i in range(0x280):
        n=struct.unpack_from('<I',r,0x780+4*(i>>3))[0]>>4*(i&7)&15
        if n: v=struct.unpack_from('<H',r,0x280+2*i)[0]; v in NM and o.update({NM[v]:n})
    print(d,o,'finds',r[0xe4:0xe7].hex())
