"""Mean ground elevation (ft) of the forecast cell around each summit; writes cells.json for refresh.py."""
from dem import *
import json
P={'beech':(36.1885,-81.879),'sugar':(36.1262,-81.869),'app':(36.1725,-81.6655),'cat':(35.5615,-83.0955),'hatley':(35.954,-82.5055),'sapphire':(35.1105,-83.0425)}
o={k:round(float(dem(a+.0115,l-.014,a-.0115,l+.014,14).mean()*3.28084)) for k,(a,l) in P.items()}
json.dump(o,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','cells.json'),'w'));print(o)
