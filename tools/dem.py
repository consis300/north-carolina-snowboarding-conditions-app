import math,os,subprocess,numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.tiles','');os.makedirs(D,exist_ok=True)
def px(lat,lon,z):
    n=256*2**z;s=math.sin(math.radians(lat))
    return (lon+180)/360*n,(0.5-math.log((1+s)/(1-s))/(4*math.pi))*n
def dem(n,w,s,e,z):
    x0,y0=px(n,w,z);x1,y1=px(s,e,z)
    a,b,c,d=int(x0//256),int(x1//256),int(y0//256),int(y1//256)
    L=[(x,y) for x in range(a,b+1) for y in range(c,d+1)]
    cfg=''.join(f'url="https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"\noutput="{D}{z}_{x}_{y}.png"\n' for x,y in L if not os.path.exists(f'{D}{z}_{x}_{y}.png'))
    if cfg: subprocess.run(['curl','-sf','-Z','--parallel-max','16','-K','-'],input=cfg.encode(),check=True)
    A=np.zeros(((d-c+1)*256,(b-a+1)*256))
    for x,y in L:
        t=np.asarray(Image.open(f'{D}{z}_{x}_{y}.png').convert('RGB')).astype(float)
        A[(y-c)*256:(y-c+1)*256,(x-a)*256:(x-a+1)*256]=t[...,0]*256+t[...,1]+t[...,2]/256-32768
    return A[int(y0)-c*256:int(y1)-c*256,int(x0)-a*256:int(x1)-a*256]
