def fid(q,i):
    f=q-3
    if f<3: return 2002+f if not i else 3004+4*f+i if i<5 else 4013+16*f+i if i<21 else 4066+f
    return 2003+22*f+(0 if not i else 1000+i if i<5 else 2000+i)
