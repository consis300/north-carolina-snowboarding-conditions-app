"""Draw the relief map and slope-steepness images in app/ from public elevation tiles. Needs numpy and pillow."""
from dem import *
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','app','')
def shade(A,mpp,z=1,az=315,alt=42):
    gy,gx=np.gradient(A*z,mpp)
    s=np.arctan(np.hypot(gx,gy));a=np.arctan2(gy,-gx)
    zr=math.radians(90-alt);ar=math.radians(360-az+90)
    return np.clip(np.cos(zr)*np.cos(s)+np.sin(zr)*np.sin(s)*np.cos(ar-a),0,1)
def ramp(v,stops):
    xs=[s[0] for s in stops];c=np.array([s[1] for s in stops],float)
    return np.stack([np.interp(v,xs,c[:,i]) for i in range(3)],-1)
def save(a,n,q):
    im=Image.fromarray(np.clip(a,0,255).astype('uint8'))
    if n[0]=='r': im=im.resize((2000,round(2000*im.height/im.width)),Image.LANCZOS)
    im.save(O+n,quality=q,method=6); print(n,a.shape,os.path.getsize(O+n)//1024,'KB')
# state map
N,W_,S_,E_=37.45,-84.6,33.95,-80.5
A=dem(N,W_,S_,E_,10); h=shade(A,123,2.2); f=A*3.28084
day=ramp(f,[(600,(150,178,196)),(2000,(186,205,217)),(3400,(222,232,239)),(4600,(247,250,252)),(6600,(255,255,255))])
sh=np.array([38,70,120.]); k=np.clip((.74-h)/.74,0,1)[...,None]*.8
save(day*(1-k)+sh*k+np.clip(h-.74,0,1)[...,None]*60,'relief-day.webp',68)
ng=ramp(f,[(600,(12,24,42)),(2400,(22,42,68)),(4200,(52,82,118)),(6600,(130,160,192))])
save(ng*(0.35+.95*h)[...,None],'relief-night.webp',80)
# slope maps
P={'sugar':(36.1262,-81.8690),'beech':(36.1885,-81.8790),'app':(36.1725,-81.6655),'cat':(35.5615,-83.0955),'hatley':(35.9540,-82.5055),'sapphire':(35.1105,-83.0425)}
for k_,(a,o) in P.items():
    rx=.0145;ry=rx*.8*.75
    A=dem(a+ry,o-rx,a-ry,o+rx,15); mpp=4.777*math.cos(math.radians(a))
    # light blur against terracing
    for ax in(0,1):
        for _ in range(4): A=(np.roll(A,1,ax)+2*A+np.roll(A,-1,ax))/4
    gy,gx=np.gradient(A,mpp); s=np.degrees(np.arctan(np.hypot(gx,gy)));h=shade(A,mpp,1.3)
    C=[(5,(244,226,140)),(14,(120,190,130)),(22,(92,146,222)),(30,(74,74,96)),(91,(188,48,72))]
    c=np.zeros(s.shape+(3,));lo=-1
    for t,col in C: c[(s>lo)&(s<=t)]=col;lo=t
    img=c*(.55+.6*h)[...,None]
    ft=A*3.28084; b=np.floor(ft/100); e=(b!=np.roll(b,1,0))|(b!=np.roll(b,1,1)); e[0]=0;e[:,0]=0
    img[e]=img[e]*.72
    img=img[6:-6,6:-6]
    save(img,f'slope-{k_}.webp',78); print('   km wide',round(A.shape[1]*mpp/1000,2),'ft',int(ft.min()),int(ft.max()),'share<5',round((s<5).mean(),2))
