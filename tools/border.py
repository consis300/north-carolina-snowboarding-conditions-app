"""Print the BORDER array in app.js. Usage: border.py states-10m.json (from the us-atlas npm package)."""
import json,sys
t=json.load(open(sys.argv[1]));k,tr=t['transform']['scale'],t['transform']['translate']
arcs=[]
for a in t['arcs']:
    x=y=0;L=[]
    for d in a: x+=d[0];y+=d[1];L.append((x*k[0]+tr[0],y*k[1]+tr[1]))
    arcs.append(L)
g=[g for g in t['objects']['states']['geometries'] if g['properties']['name']=='North Carolina'][0]
polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
out=[]
for p in polys:
    for i in [i for r in p for i in r]:
        L=arcs[i] if i>=0 else arcs[~i]
        run=[]
        for x,y in L:
            if -84.9<x<-80.2 and 33.5<y<37.8: run.append((round(x,3),round(y,3)))
            elif run: out.append(run);run=[]
        if run: out.append(run)
out=[r for r in out if len(r)>1]
print(json.dumps(out,separators=(',',':')))
