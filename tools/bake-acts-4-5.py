src=open('art/build.py').read()
exec(src.split("raw=[('rush-0'")[0])
from scipy import ndimage as nd
from PIL import ImageOps
def sv(im,n,w,q=70):
    im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if w<im.width else im
    im.save(f'{out}/{n}.webp',quality=q,method=4);print(n,im.size,os.path.getsize(f'{out}/{n}.webp')//1024,'KB')
A=lambda n:np.asarray(Image.open(f'art/{n}.png').convert('RGBA')).astype('float32').copy()
I=lambda z:Image.fromarray(np.clip(z,0,255).round().astype('uint8'),'RGBA')
def big(z,m=400):
    l,n=nd.label(z[...,3]>60);sz=nd.sum(z[...,3]>60,l,range(1,n+1));k=nd.binary_dilation(np.isin(l,[i+1 for i,s in enumerate(sz) if s>m]),iterations=2);z[...,3]*=k;return z
def union(zs):
    b=[I(z).getbbox() for z in zs];return min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b)
# --- rat poses
z=match(key('art/a4-ride.png'));print('ride bbox',I(z).getbbox());place(z,'ride',tw=790,gy=985)
place(match(key('art/a5-offer.png')),'offer')
for n in('ride','offer'): frames[n].resize((940,round(940*CH/CW)),Image.LANCZOS).save(f'{out}/{n}.webp',quality=82,method=4)
# --- donkey: same crop for all, registered on the blanket
D=[big(A('a4-donkey'+k)) for k in('','-1','-2','-3')];b=union(D);print('donkey',b)
for i,z in enumerate(D): sv(I(z).crop(b),f'donkey-{i}',900,76)
# --- Menta on magenta
def mag(n):
    z=A(n);r,g,bl=z[...,0],z[...,1],z[...,2];a=1-np.clip((np.minimum(r,bl)-g)/245,0,1);a=np.clip((a-.1)/.8,0,1)
    bg=np.array([250,3,250]);f=np.where(a[...,None]>.02,(z[...,:3]-(1-a[...,None])*bg)/np.maximum(a[...,None],.02),0)
    f[...,2]=np.minimum(f[...,2],f[...,1]+6);f=np.clip(f,0,255);return big(np.dstack([f,a*255]).astype('float32'))
Me=[mag('a5-menta'+k) for k in('','-b','-c')];b=union(Me);print('menta',b)
for i,z in enumerate(Me): sv(I(z).crop(b),f'menta-{i}',760,78)
# --- salt: ink only
g=np.asarray(Image.open('art/a4-salt.png').convert('L')).astype('float32');H,W=g.shape;print('salt',W,H)
a=np.clip((205-g)/120,0,1);yy=np.linspace(0,1,H)[:,None];a*=1-np.clip((yy-.45)/.55,0,1)**1.2
sv(I(np.dstack([np.full_like(g,30),np.full_like(g,19),np.full_like(g,11),a*235])),'salt',1448,60)
# --- moon with soft edge
m=A('a4-moon');lum=m[...,:3].mean(-1);mm=nd.binary_opening(lum>45,iterations=5);ys,xs=np.where(mm)
cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;R=max(np.ptp(xs),np.ptp(ys))/2;print('moon',cx,cy,R)
Y,X=np.mgrid[:m.shape[0],:m.shape[1]];m[...,3]=np.clip(R+2-np.hypot(X-cx,Y-cy),0,1)*255
sv(I(m).crop((int(cx-R-2),int(cy-R-2),int(cx+R+3),int(cy+R+3))),'moon',640,74)
for n,w in(('ridge',2000),('mirage',900)): z=big(A('a4-'+n));sv(I(z).crop(I(z).getbbox()),n,w,70)
def parts(z,m):
    l,n=nd.label(nd.binary_dilation(z[...,3]>60,iterations=2));k=[i for i in range(1,n+1) if (l==i).sum()>m];r=[]
    for i in k:
        q=z.copy();q[...,3]*=(l==i);q=I(q);b=q.getbbox();r.append((b,q.crop(b)))
    return r
P=sorted(parts(big(A('a4-olives')),20000),key=lambda t:t[0][0]);print('olives',len(P))
for i,(b,q) in enumerate(P): sv(q,f'olive-{i}',560,74)
for n,s in(('fig','a5-fig'),('door','a5-door')): z=big(A(s));sv(I(z).crop(I(z).getbbox()),n,900 if n=='fig' else 700,76)
for n,s in(('hot','a4-paws'),('touch','a5-paws')): sv(Image.open(f'art/{s}.png').convert('RGB'),n,760,68)
P=sorted(parts(big(A('a5-lilies')),12000),key=lambda t:((t[0][1]+t[0][3])/2>512,t[0][0]));print('lilies',[p[0] for p in P])
w=max(p[1].width for p in P[:3]);h=max(p[1].height for p in P[:3])
for i in range(3):
    o=Image.new('RGBA',(w,h));q=P[i][1];o.alpha_composite(q,((w-q.width)//2,h-q.height));sv(o,f'lotus-{i}',360,76)
for i,n in((3,'mint'),(4,'pads'),(5,'bucket')): sv(P[i][1],n,360,76)
# --- the well, in colour and still undrawn
C=Image.open('art/a5-cistern.png').convert('RGB');sv(C,'well',2048,66)
g=np.asarray(C.convert('L')).astype('float32')/255;g=np.clip((g-.04)/.5,0,1)**.62
lo,hi=np.array([30,19,11]),np.array([244,229,196]);S=lo+(hi-lo)*g[...,None];sv(Image.fromarray(S.astype('uint8')),'well-ink',2048,62)
# --- ground strips, bent along his path (same maths as src/world.ts)
sm=lambda t:(lambda c:c*c*(3-2*c))(np.clip(t,0,1))
def rp(t):
    c=np.clip(t,0,1);e=.18;m=1/(1-e);return np.where(c<e,m*c*c/(2*e),np.where(c>1-e,1-m*(1-c)**2/(2*e),m*(c-e/2)))
def ground(x): return 4500+340*sm((x-1600)/960)+480*rp((x-4080)/1380)-420*rp((x-10020)/1220)+800*rp((x-13200)/1460)-200*sm((x-17260)/1000)+150*sm((x-20500)/1100)+1000*rp((x-32500)/1600)-400*sm((x-37250)/1100)
tiles={}
for n,top in(('earth',284),('quay',265),('moss',262),('root',268)):
    t=I(A('g-'+n)).crop((0,top-30,2172,560));t=t.resize((round(t.width*.62),round(t.height*.62)),Image.LANCZOS);t=np.asarray(t).astype('float32');tiles[n]=np.concatenate([t,t[:,::-1]],1)
info={}
def strip(name,kind,a,b,off=0,fade=(0,0),dim=None):
    t=tiles[kind];th=t.shape[0];lip=30*.62;xs=np.arange(a,b);g=ground(xs)
    y0=int(np.floor(g.min()-lip-14));h=int(np.ceil(g.max()-y0-lip-14+th))+2;o=np.zeros((h,b-a,4),'float32')
    for i,x in enumerate(xs):
        f=g[i]-lip-14-y0;k=int(f);r=f-k;c=t[:,(i+off)%t.shape[1]];p=c[:,3:]/255
        pre=np.concatenate([c[:,:3]*p,c[:,3:]],1);o[k:k+th,i]+=pre*(1-r);o[k+1:k+1+th,i]+=pre*r
    al=np.maximum(o[...,3:]/255,1e-4);o[...,:3]=o[...,:3]/al
    e=np.ones(b-a)
    if fade[0]: e*=np.clip((xs-a)/fade[0],0,1)
    if fade[1]: e*=np.clip((b-xs)/fade[1],0,1)
    if fade!=(0,0):  # dissolve in ragged pen strokes instead of a soft fade
        rnd=np.random.default_rng(3);nz=nd.gaussian_filter(rnd.random((h,b-a)),(1.2,14));nz=(nz-nz.min())/np.ptp(nz);o[...,3]*=np.clip((e[None]*1.15-nz)*9,0,1)
    if dim is not None: o[...,:3]*=dim(xs)[None,:,None]
    im=I(o);bb=im.getbbox();im=im.crop((0,0,b-a,bb[3]));im.save(f'{out}/{name}.webp',quality=62,method=4)
    info[name]=[a,y0,b-a,im.height];print(name,info[name],os.path.getsize(f'{out}/{name}.webp')//1024,'KB')
strip('path-0','earth',1560,2620)
strip('path-1','earth',3870,4100,900)
strip('path-2','earth',5430,5610,300)
strip('path-3','earth',6980,10120,200,(300,0),lambda x:.42+.58*sm((x-9560)/420))
strip('path-4','earth',13060,13260,1100)
strip('path-5','quay',17150,18420)
strip('path-6','quay',20200,21720,700)
strip('path-7','earth',22880,24300,0,(0,900))
strip('path-8','root',32380,34160,0,(160,0),lambda x:.8+0*x)
strip('path-9','moss',37050,40000,0,(0,500))
json.dump(info,open('rq/src/paths.json','w'))
