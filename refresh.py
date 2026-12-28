#!/usr/bin/env python3
"""NC snow app data refresh, from NOAA open data only (no key, no rate limit).
  pip install eccodes numpy && python3 refresh.py OUTDIR
Forecast: National Blend of Models (2.5 km). Recent snowfall and depth: HRRR (3 km). Alerts: api.weather.gov.
Writes beech sugar app cat hatley sapphire grid alerts .json = documents of the app's `weather` collection."""
import sys,os,json,time,re,base64,math,datetime as dt,urllib.request,urllib.error
from concurrent.futures import ProcessPoolExecutor,ThreadPoolExecutor
from zoneinfo import ZoneInfo
import numpy as np
P={'beech':(36.1885,-81.879,5506),'sugar':(36.1262,-81.869,5300),'app':(36.1725,-81.6655,4000),'cat':(35.5615,-83.0955,5400),'hatley':(35.954,-82.5055,4700),'sapphire':(35.1105,-83.0425,3400)}
# mean ground elevation (ft) of the 2.5 km forecast cell, so temperatures can be moved to the summit
CELL=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cells.json')))
NBM='https://noaa-nbm-grib2-pds.s3.amazonaws.com/';HR='https://noaa-hrrr-bdp-pds.s3.amazonaws.com/'
N,S,W,E,NX,NY=37.45,33.95,-84.6,-80.5,137,125
UTC=dt.timezone.utc;NYC=ZoneInfo('America/New_York')
def get(u,h={},tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'snow-conditions-app/1.0',**h}),timeout=60) as r:return r.read()
        except urllib.error.HTTPError as e:
            if e.code in(403,404):return None
        except Exception:pass
        time.sleep(1.5*(i+1))
    return None
def nbm(c,f):return f'{NBM}blend.{c:%Y%m%d}/{c:%H}/core/blend.t{c:%H}z.core.f{f:03d}.co.grib2'
def hrrr(c,f):return f'{HR}hrrr.{c:%Y%m%d}/conus/hrrr.t{c:%H}z.wrfsfcf{f:02d}.grib2'
def index(u):
    b=get(u+'.idx')
    if not b:return None
    L=[l.split(':') for l in b.decode().strip().split('\n')]
    return [(l[3],l[4],l[5],int(l[1]),(int(L[i+1][1])-1 if i+1<len(L) else ''),':'.join(l[6:]).strip(':')) for i,l in enumerate(L)]
_M={}
def msg(job):
    """fetch one GRIB message; return (key, 6 resort values, regular grid or None)"""
    import eccodes as ec
    key,u,a,b,want=job
    d=get(u,{'Range':f'bytes={a}-{b}'})
    if not d:return key,None,None
    h=ec.codes_new_from_message(d);v=ec.codes_get_values(h);m=ec.codes_get(h,'missingValue');v=np.where(v==m,np.nan,v)
    if ec.codes_get(h,'alternativeRowScanning'): # NBM stores odd rows right to left
        v=v.reshape(ec.codes_get(h,'Ny'),-1).copy();v[1::2]=v[1::2,::-1];v=v.ravel()
    k=len(v)
    if k not in _M:
        la=ec.codes_get_array(h,'latitudes');lo=(ec.codes_get_array(h,'longitudes')+180)%360-180
        box=np.where((la>S-.2)&(la<N+.2)&(lo>W-.2)&(lo<E+.2))[0];la,lo=la[box],lo[box];cs=math.cos(math.radians(35.8))
        pt=[box[np.argmin((la-p[0])**2+((lo-p[1])*cs)**2)] for p in P.values()]
        g=np.empty(NX*NY,int)
        for j in range(NY):
            y=N-(N-S)*j/(NY-1);r=np.where(abs(la-y)<.04)[0]
            for i in range(NX):
                x=W+(E-W)*i/(NX-1);g[j*NX+i]=box[r[np.argmin((la[r]-y)**2+((lo[r]-x)*cs)**2)]]
        _M[k]=(np.array(pt),g)
    ec.codes_release(h);pt,g=_M[k]
    return key,v[pt],(np.nan_to_num(v[g]).astype('f4') if want else None)
def main(out):
    os.makedirs(out,exist_ok=True)
    dump=lambda n,o:json.dump(o,open(f'{out}/{n}.json','w'),separators=(',',':'))
    now=dt.datetime.now(UTC);H=lambda t:int((t-t0).total_seconds()//3600)
    mid=now.astimezone(NYC).replace(hour=0,minute=0,second=0,microsecond=0);t0=(mid-dt.timedelta(days=3)).astimezone(UTC);n=264
    c=now.replace(minute=0,second=0,microsecond=0);c-=dt.timedelta(hours=c.hour%6)
    while get(nbm(c,192)+'.idx') is None:c-=dt.timedelta(hours=6)
    c0=mid.astimezone(UTC).replace(minute=0);c0-=dt.timedelta(hours=c0.hour%6)
    files=[(c,f) for f in [*range(1,49),*range(51,193,3)]]
    if c0<c:files+=[(c0,f) for f in range(3,int((c-c0).total_seconds()//3600)+1,3)]
    hc=now.replace(minute=0,second=0,microsecond=0)
    while get(hrrr(hc,0)+'.idx') is None:hc-=dt.timedelta(hours=1)
    past=[hc-dt.timedelta(hours=k) for k in range(0,73)] # each run's first forecast hour
    with ThreadPoolExecutor(24) as T:
        I=list(T.map(lambda x:index(nbm(*x)),files));J=list(T.map(lambda x:index(hrrr(x,1)),past));D=index(hrrr(hc,0))
    jobs=[]
    for(cy,f),ix in zip(files,I):
        for v,l,s,a,b,x in ix or []:
            if x and x!='ens mean':continue
            ac=re.match(r'(\d+)-(\d+) hour acc fcst$',s);w=ac and int(ac[2])-int(ac[1])
            vt=cy+dt.timedelta(hours=f)
            if f%3==0 and s==f'{f} hour fcst' and (v,l) in(('TMP','2 m above ground'),('DPT','2 m above ground'),('GUST','10 m above ground'),('TCDC','surface')):
                if v in('TMP','DPT') or f<=48 or f%6==0:jobs.append(((v,vt,1),nbm(cy,f),a,b,False))
            elif cy==c and l=='surface' and v in('ASNOW','APCP') and w==(1 if f<=48 else 6):jobs.append(((v,vt,w),nbm(cy,f),a,b,v=='ASNOW'))
            elif cy==c and l=='surface' and v=='FICEAC' and w==6:jobs.append(((v,vt,6),nbm(cy,f),a,b,False))
    for r,ix in zip(past,J):
        for v,l,s,a,b,x in ix or []:
            if v=='ASNOW' and l=='surface' and s=='0-1 hour acc fcst':jobs.append((('PAST',r+dt.timedelta(hours=1),1),hrrr(r,1),a,b,True))
    for v,l,s,a,b,x in D:
        if v=='SNOD' and l=='surface':jobs.append((('SNOD',hc,1),hrrr(hc,0),a,b,True));break
    print('cycle',c,'hrrr',hc,'messages',len(jobs),flush=True)
    with ProcessPoolExecutor(8) as X:R={k:(p,g) for k,p,g in X.map(msg,jobs,chunksize=4)}
    miss=[k for k,v in R.items() if v[0] is None];print('missing',len(miss))
    if len(miss)>12:raise SystemExit('too many missing messages; not writing')
    R={k:v for k,v in R.items() if v[0] is not None}
    hn=H(now);IN=39.3701
    def inst(v,q):
        z=sorted((H(k[1]),p[q]) for k,(p,_) in R.items() if k[0]==v and np.isfinite(p[q]));o=[None]*n
        xs=[a for a,_ in z];ys=[b for _,b in z]
        for i in range(max(0,xs[0]),min(n,xs[-1]+1)):o[i]=float(np.interp(i,xs,ys))
        for i in range(72,xs[0]):o[i]=o[xs[0]]
        return o
    def acc(v,q,k_):
        o=np.zeros(n)
        for (a,t,w),(p,_) in R.items():
            if a==v:
                e=H(t)
                for i in range(e-w,e):
                    if 0<=i<n:o[i]+=(p[q] if np.isfinite(p[q]) else 0)*k_/w
        return o
    for q,(k,(la,lo,top)) in enumerate(P.items()):
        dz=(top-CELL[k])/1000*3.5
        F=lambda x:None if x is None else (x-273.15)*1.8+32
        T=[None if x is None else F(x)-dz for x in inst('TMP',q)];TD=[None if x is None else F(x)-dz*.5 for x in inst('DPT',q)]
        wb=[]
        for t,d in zip(T,TD):
            if t is None or d is None:wb.append(None);continue
            tc,dc=(t-32)/1.8,(min(d,t)-32)/1.8;rh=100*math.exp(17.625*dc/(243.04+dc)-17.625*tc/(243.04+tc))
            w=tc*math.atan(.151977*(rh+8.313659)**.5)+math.atan(tc+rh)-math.atan(rh-1.676331)+.00391838*rh**1.5*math.atan(.023101*rh)-4.686035
            wb.append(min(t,w*1.8+32))
        s=acc('ASNOW',q,IN);ps=acc('PAST',q,IN);ap=acc('APCP',q,1/25.4);ic=acc('FICEAC',q,1/25.4)
        s[:hn+1]=ps[:hn+1];r=np.zeros(n)
        for i in range(hn+1,n):
            t=T[i]
            if t is None:continue
            if t<=32:r[i]=ic[i] if ic[i]>=.002 else 0
            else:r[i]=max(0,ap[i]-s[i]/10)
        g=inst('GUST',q);cl=inst('TCDC',q);dep=R[('SNOD',hc,1)][0][q]*IN
        rd=lambda a,m=0:[None if x is None else round(x,m) if m else round(x) for x in a]
        dump(k,dict(at=int(c.timestamp()*1000),src='NOAA’s National Blend of Models',t0=f'{mid-dt.timedelta(days=3):%Y-%m-%d}',h=dict(t=rd(T),wb=rd(wb),s=rd(s.tolist(),2),r=rd(r.tolist(),3),d=[round(float(dep),1)]*n,c=[None if x is None else 0 if x<25 else 2 if x<65 else 3 for x in cl],g=rd([None if x is None else x*2.237 for x in g]))))
    def lay(v,a,b):
        o=np.zeros(NX*NY)
        for (x,t,w),(_,g) in R.items():
            if x==v and g is not None:
                e=H(t);ov=max(0,min(e,b)-max(e-w,a))
                if ov:o+=np.maximum(g,0)*IN*ov/w
        return o
    enc=lambda a:base64.b64encode(np.clip(np.round(a*10),0,255).astype('u1').tobytes()).decode()
    p2=lay('PAST',hn-48,hn+1);G=dict(p2=p2,n3=lay('ASNOW',hn,hn+72),n7=lay('ASNOW',hn,hn+168),gd=np.maximum(R[('SNOD',hc,1)][1],0)*IN)
    print({k:round(float(v.max()),1) for k,v in G.items()})
    dump('grid',dict(at=int(c.timestamp()*1000),n=N,s=S,w=W,e=E,nx=NX,ny=NY,**{k:enc(v) for k,v in G.items()}))
    A={};ok=True
    for k,p in P.items():
        b=get(f'https://api.weather.gov/alerts/active?point={p[0]},{p[1]}')
        if not b:ok=False;continue
        for x in json.loads(b)['features']:
            q=x['properties'];end=q.get('ends') or q.get('expires');a=A.setdefault(q['event'],dict(event=q['event'],ids=[],end=None))
            if k not in a['ids']:a['ids'].append(k)
            if end:a['end']=max(a['end'] or 0,int(dt.datetime.fromisoformat(end).timestamp()*1000))
    if ok or A:dump('alerts',dict(at=int(time.time()*1000),list=list(A.values())))
    print('wrote',sorted(os.listdir(out)))
if __name__=='__main__':main(sys.argv[1])
