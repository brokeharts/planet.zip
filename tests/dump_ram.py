from g import *
s=dict(stage=4,planet=1,age=5000,hist=[1]*4,food=[21]*3)
for n,L in run([('dN',s,'20:=home',dict(end=25)),('dO',dict(s),'20:=home',dict(end=25,rom=OLD))]): print(n,L)
