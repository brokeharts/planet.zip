import os
src=open('tester2.py').read().replace("'bad_","'bad28_").replace("job('Tok',0x8A,4,full,1800),","").replace('1150,rom','1050,rom')
i=src.index(",job('Ttap'");j=src.index("]",i); src=src[:i]+src[j:]
exec(src)
