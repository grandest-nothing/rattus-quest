src3=open('art/build3.py').read()
exec(src3.split("# --- rat poses")[0]); 
i=src3.index("def parts(z,m):");exec(src3[i:src3.index("P=sorted",i)])
i=src3.index("def mag(n):");exec(src3[i:src3.index("Me=[mag",i)])
W=lambda n,**k:Image.open(f'art/{n}.png').convert('RGB')
for n,f,tw,gy in(('fly-0','a7-fly-a',1020,1000),('fly-1','a7-fly-b',1020,1000),('brave','a7-brave',1057,None),('dig-0','a8-dig-a',1000,None),('dig-1','a8-dig-b',1000,None),('eat','a8-eat',940,None)):
    place(match(key(f'art/{f}.png')),n,tw=tw,gy=gy);frames[n].resize((940,711),Image.LANCZOS).save(f'{out}/{n}.webp',quality=82,method=4)
Ms=[big(A('a6-master')),mag('a6-master-b'),mag('a6-master-c')];print([I(z).getbbox() for z in Ms]);b=union(Ms)
for i,z in enumerate(Ms): sv(I(z).crop(b),f'master-{i}',620,78)
print('master box',b)
for n,s,w in(('guards','a7-guards',1100),('guards-b','a7-guards-b',1300),('stone','a6-stone',760),('crag','a7-crag',1432),('villa-day','a8-villa',1300),('tree','a8-tree',1536),('gold','a8-wheel',900)):
    z=A(s) if n=='guards-b' else big(A(s));im=I(z);im=im.crop(im.getbbox());print(n,im.size);sv(im,n,w,74)
P=sorted(parts(big(A('a7-clouds')),12000),key=lambda t:t[0][1])
for i,(b,q) in enumerate(P[:3]): sv(q,f'cloud-{i}',520,74)
for n,s,w in(('forge','a6-hall',2048),('soil','a8-soil',2048),('drop','a6-drop',760),('face','a7-face',760)): sv(W(s),n,w,66)
# storm: round, soft edge
z=A('a7-storm')[:, 181:181+1086];n=1086;Y,X=np.mgrid[:n,:n];r=np.hypot(X-n/2,Y-n/2)/(n/2);z[...,3]=np.clip((1-r)/.16,0,1)*255;sv(I(z),'storm',1086,68)
# the country from above: lift the ink off its paper
z=A('a7-atlas');bg=np.median(z[:60].reshape(-1,4),0)[:3];print('atlas bg',bg);c=z[...,:3];a=np.clip((1-c/bg).max(-1)*1.25-.05,0,1);f=np.where(a[...,None]>.02,(c-(1-a[...,None])*bg)/np.maximum(a[...,None],.02),0)
h,w=a.shape;xx=np.linspace(0,1,w);yy=np.linspace(0,1,h)[:,None];a=a*np.clip(xx/.06,0,1)*np.clip((1-xx)/.06,0,1)*np.clip((1-yy)/.12,0,1);sv(I(np.dstack([f,a*255])),'atlas',2048,70)
# shadows on the plaster wall
for n,s in(('shade-cat','king'),('shade-rat','stand')):
    q=Image.open(f'{out}/{s}.webp').convert('RGBA');q=q.crop(q.getbbox());a=nd.gaussian_filter(np.asarray(q)[...,3].astype('float32'),2.2);o=np.zeros((*a.shape,4),'float32');o[...,:3]=(24,12,5);o[...,3]=a;sv(I(o),n,420,60);print(q.size)
# --- ground
i=src3.index("sm=lambda t");exec(src3[i:src3.index("tiles={}",i)])
g0=ground
def ground(x):
    x=np.asarray(x,'float64');t=np.clip((x-48320)/4680,0,1);return g0(x)-1000*rp((x-43250)/1700)+650*sm(t)-420*np.sin(np.pi*t)**2
tiles={}
for n in('rock','grass','moss'):
    al=np.asarray(Image.open(f'art/g-{n}.png'))[...,3]>128;print(n,'rows',[int(al[k].mean()*100) for k in range(230,340,8)])
TOP={'rock':(270,30),'grass':(284,46),'moss':(262,30)}
body=src3[src3.index("info={}"):src3.index("strip('path-0'")].replace("lip=30*.62","lip=TOP[kind][1]*.62");exec(body)
for n,(top,lip) in TOP.items():
    t=I(A('g-'+n)).crop((0,top-lip,2172,560));t=t.resize((round(t.width*.62),round(t.height*.62)),Image.LANCZOS);t=np.asarray(t).astype('float32');tiles[n]=np.concatenate([t,t[:,::-1]],1)
info=json.load(open('rq/src/paths.json'))
strip('path-9','moss',37050,39300,0,(0,120))
strip('path-10','rock',39180,40220,0,(60,0),lambda x:.5+0*x)
strip('path-11','rock',43090,47320,300)
strip('path-12','grass',52700,58300,0,(500,300))
json.dump(info,open('rq/src/paths.json','w'))
