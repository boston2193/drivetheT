"""Turns OpenStreetMap extracts + the official MBTA stop list into data/world.json and data/buildings.json.
Usage: python3 build_world.py <folder with osm.json rail.json rel.json roads.json stops.json>"""
import json,math,random,re,sys,os,bisect
src=sys.argv[1]; out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')
L=lambda n:json.load(open(os.path.join(src,n)))
random.seed(7)
LAT0,LON0=42.3614,-71.0755
kx=111320*math.cos(math.radians(LAT0));ky=110950
P=lambda g:((g['lon']-LON0)*kx,-(g['lat']-LAT0)*ky)
LL=lambda la,lo:P({'lat':la,'lon':lo})
num=lambda x:(float(re.match(r'[\d.]+',str(x)).group()) if re.match(r'[\d.]+',str(x)) else 0)
# ---------- track
rail={e['id']:e for e in L('rail.json')['elements']}
ids=[1562654206,552216225,552439104,552439101,945660644,1185635868,340542803,9267595,89784393,149306689,818114549,818114547,59033989,1014968436,832743614,832743606]
raw=[]
for i in ids:
  p=[P(g) for g in rail[i]['geometry']]; raw+=p[1:] if raw else p
S=[0]
for a,b in zip(raw,raw[1:]):S.append(S[-1]+math.dist(a,b))
END=12100
def at(q):
  i=max(0,min(len(S)-2,bisect.bisect(S,q)-1));t=(q-S[i])/((S[i+1]-S[i]) or 1)
  return raw[i][0]+t*(raw[i+1][0]-raw[i][0]),raw[i][1]+t*(raw[i+1][1]-raw[i][1]),S[i+1]-S[i]
STEP=4;pts=[]
for k in range(END//STEP+1):
  q=k*STEP; seg=max(at(q+d)[2] for d in(-30,0,30)); sg=min(34,max(9,seg*.33)); sg=min(sg,9) if 8790<q<8970 else sg
  w=X=Z=0
  for j in range(-12,13):
    d=j*sg/4;g=math.exp(-.5*(j/4)**2);a=at(max(0,min(S[-1],q+d)));X+=a[0]*g;Z+=a[1]*g;w+=g
  pts.append((X/w,Z/w))
def near(p,lo=0,hi=END):
  b=1e9;s=0
  for k in range(lo//STEP,min(len(pts),hi//STEP)):
    d=(pts[k][0]-p[0])**2+(pts[k][1]-p[1])**2
    if d<b:b=d;s=k*STEP
  return math.sqrt(b),s
# ---------- water
rel=L('rel.json')['elements'];osm=L('osm.json')['elements']
def ring(ways):
  ways=[w[:] for w in ways];r=ways.pop(0)
  while ways:
    k=min(range(len(ways)),key=lambda i:min(math.dist(r[-1],ways[i][0]),math.dist(r[-1],ways[i][-1])));w=ways.pop(k)
    if math.dist(r[-1],w[0])>math.dist(r[-1],w[-1]):w.reverse()
    r+=w[1:]
  return r
def simp(p,eps):
  if len(p)<4:return p
  def rec(a,b):
    m=0;k=0;(x1,y1),(x2,y2)=p[a],p[b];l=math.dist(p[a],p[b])
    for i in range(a+1,b):
      d=abs((x2-x1)*(y1-p[i][1])-(x1-p[i][0])*(y2-y1))/l if l>1e-6 else math.dist(p[a],p[i])
      if d>m:m=d;k=i
    return rec(a,k)[:-1]+rec(k,b) if m>eps else [p[a],p[b]]
  return rec(0,len(p)-1)
river=next(e for e in rel if e['id']==4129875);G=lambda m:[P(g) for g in m['geometry'] if g]
outer=simp(ring([G(m) for m in river['members'] if m['role']=='outer']),1.2)
if math.dist(outer[0],outer[-1])<1:outer=outer[:-1]
xm=min(p[0] for p in outer)
outer=[((p[0]-2600) if p[0]<xm+60 else p[0],p[1]) for p in outer]
inn=[m for m in river['members'] if m['role']=='inner']
isl=[]
for m in inn:
  g=G(m)
  if math.dist(g[0],g[-1])<1:isl.append(simp(g,1.2)[:-1])
two=[G(m) for m in inn if math.dist(G(m)[0],G(m)[-1])>1]
if two:isl.append(simp(ring(two),1.2))
extra=[simp(G(m),1.2)[:-1] for e in rel if e['id']==1404341 for m in e['members'] if m['role']=='outer']
extra+=[simp([P(g) for g in e['geometry']],1.2)[:-1] for e in osm if e['type']=='way' and e['id'] in(160693824,826329217)]
def inside(p,poly):
  c=False;j=len(poly)-1
  for i in range(len(poly)):
    a,b=poly[i],poly[j]
    if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:c=not c
    j=i
  return c
wet=lambda p:(inside(p,outer) and not any(inside(p,i) for i in isl)) or any(inside(p,e) for e in extra)
area=lambda p:sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2
cen=lambda p:(sum(q[0] for q in p)/len(p),sum(q[1] for q in p)/len(p))
# ---------- buildings.  style 0 brick rowhouse, 1 brick/precast mid-rise, 2 concrete tower, 3 glass, 4 stone
B=[]
def add(g,h,mn=0,tags={}):
  g=simp(g,.5)
  if len(g)>1 and math.dist(g[0],g[-1])<.3:g=g[:-1]
  if len(g)<3:return
  a=area(g)
  if abs(a)<25:return
  if a<0:g.reverse()
  c=cen(g)
  if min(near(p,7600,9300)[0] for p in g+[c])<(19 if near(c,7600,9300)[1]>8700 else 26) and 7650<near(c,7600,9300)[1]<9150:return
  if wet(c) and h<30:return
  m=tags.get('building:material','')+tags.get('building:cladding','');n=tags.get('name','')
  if 'glass' in m or re.search('Clarendon|Dalton|Millen|Winthrop|South Station Tower|Congress|Hub50|Sudbury|Alcott|Avalon|Raffles|State Street Fin|Atlantic',n):st=3
  elif 'brick' in m:st=1 if h>16 else 0
  elif 'stone' in m or re.search('Church|State House|Custom|Court|Library',n):st=4
  elif h>70:st=random.choice([2,2,3,4])
  elif h>17:st=random.choice([1,1,2,3])
  else:st=0
  if math.dist(c,LL(42.3583,-71.0675))<430 and h<30:st=0
  B.append([st,round(h,1),round(mn,1)]+[round(v,1) for q in g for v in q])
parts=[(([P(g) for g in e['geometry'] if g]),num(e['tags'].get('height',0)),num(e['tags'].get('min_height',0)),e['tags']) for e in rel if e['type']=='way']
pc=[cen(p[0]) for p in parts]
def height(t,g):
  if 'height' in t:return num(t['height'])
  if 'building:levels' in t:return num(t['building:levels'])*3.5+1.5
  c=cen(g);r=random.random();return 10+r*6 if c[0]<700 else 13+r*8
for e in osm:
  t=e['tags']
  if 'building' not in t or e['type']!='way':continue
  g=[P(q) for q in e['geometry']]
  ins=[i for i,c in enumerate(pc) if inside(c,g)]
  if ins and sum(abs(area(parts[i][0])) for i in ins if parts[i][2]==0)>.6*abs(area(g)):continue
  add(g,height(t,g),0,t)
for g,h,mn,t in parts:add(g,h,mn,t)
for e in rel:
  if e['type']=='relation' and 'building' in e['tags']:
    ws=[G(m) for m in e['members'] if m['role']=='outer' and m.get('geometry')]
    if ws:
      g=ring(ws)
      if not any(inside(c,g) for c in pc):add(g,height(e['tags'],g),0,e['tags'])
real=len(B)
# hazy filler neighbourhoods beyond the mapped area so the horizon is never empty
for _ in range(2600):
  p=(random.uniform(-2600,2600),random.uniform(-2500,2900))
  if -1230<p[0]<1850 and -740<p[1]<1950 or wet(p) or abs(p[1])<60 and p[0]<-900:continue
  if p[1]>-740 and p[0]<-1230 and 250<p[1]<900:continue
  a=random.uniform(9,20);b=random.uniform(12,32);r=random.choice([.1,.1,.5,1.2]);h=random.choice([9,10,11,12,14,18,24])*random.uniform(.9,1.2)
  c,s=math.cos(r),math.sin(r);g=[(p[0]+u*c-v*s,p[1]+u*s+v*c) for u,v in((-a,-b),(a,-b),(a,b),(-a,b))]
  B.append([0 if h<16 else 1,round(h,1),0]+[round(v,1) for q in g for v in q])
# ---------- roads
W={'motorway':14,'trunk':12,'primary':12,'secondary':11,'tertiary':10,'residential':7.5,'unclassified':8}
R=[]
for e in L('roads.json')['elements']:
  t=e['tags'];n=t.get('name','')
  if t.get('tunnel') or t.get('covered') or 'Longfellow' in n or (t.get('bridge') and num(t.get('layer',1))>1):continue
  g=simp([P(q) for q in e['geometry']],.6)
  if any(near(p,8060,8730)[0]<18 for p in g):continue
  R.append([round(W.get(t['highway'].replace('_link',''),8)*(.6 if '_link' in t['highway'] else 1),1)]+[round(v,1) for q in g for v in q])
segs=[(r[0],(r[i],r[i+1]),(r[i+2],r[i+3])) for r in R for i in range(1,len(r)-3,2)]
def road(p,m):
  for w,a,b in segs:
    if abs(a[0]-p[0])>260 or abs(a[1]-p[1])>260:continue
    dx,dy=b[0]-a[0],b[1]-a[1];l=dx*dx+dy*dy or 1;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l))
    if math.dist(p,(a[0]+t*dx,a[1]+t*dy))<w/2+m:return True
  return False
# ---------- trees and parks
parks=[simp([P(q) for q in e['geometry']],1.5)[:-1] for e in osm if e['type']=='way' and e['tags'].get('leisure') in('park','garden') and len(e['geometry'])>4]
parks=[p for p in parks if len(p)>2 and abs(area(p))>250]
grid={}
for b in B[:real]:
  xs=b[3::2];zs=b[4::2]
  for i in range(int(min(xs)//20),int(max(xs)//20)+1):
    for j in range(int(min(zs)//20),int(max(zs)//20)+1):grid.setdefault((i,j),[]).append(list(zip(xs,zs)))
def built(p):return any(inside(p,g) for g in grid.get((int(p[0]//20),int(p[1]//20)),[]))
T=[]
def tree(p,s=1):
  if wet(p) or built(p) or road(p,1.5) or near(p,7700,9300)[0]<24:return
  if any(math.dist(p,(t[0],t[1]))<5 for t in T[-140:]):return
  T.append([round(p[0],1),round(p[1],1),round(random.uniform(.75,1.3)*s,2)])
def walk(poly,step):
  for a,b in zip(poly,poly[1:]+poly[:1]):
    l=math.dist(a,b)
    if l>400:continue
    n=max(1,int(l/step))
    for k in range(n):yield a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n
for q in walk(outer,4):
  for _ in range(3 if q[0]>100 else 2):
    tree((q[0]+random.uniform(-40,40),q[1]+random.uniform(-40,40)),1.05)
for i in isl:
  xs=[p[0] for p in i];zs=[p[1] for p in i]
  for _ in range(160):
    p=(random.uniform(min(xs),max(xs)),random.uniform(min(zs),max(zs)))
    if inside(p,i):tree(p)
for g in parks:
  xs=[p[0] for p in g];zs=[p[1] for p in g]
  for _ in range(min(260,int(abs(area(g))/170))):
    p=(random.uniform(min(xs),max(xs)),random.uniform(min(zs),max(zs)))
    if inside(p,g):tree(p)
print('trees',len(T),'buildings',real,len(B),'roads',len(R),'river',len(outer),'islands',[len(i) for i in isl],'parks',len(parks))
r1=lambda p:[round(v,1) for q in p for v in q]
os.makedirs(out,exist_ok=True)
json.dump({'track':[round(v,2) for p in pts for v in p],'step':STEP,'river':r1(outer),'islands':[r1(i) for i in isl],'ponds':[r1(i) for i in extra],'parks':[r1(i) for i in parks],'roads':R,'trees':T},open(os.path.join(out,'world.json'),'w'),separators=(',',':'))
open(os.path.join(out,'buildings.json'),'w').write('[\n'+',\n'.join(json.dumps(b,separators=(',',':')) for b in B)+'\n]')
for n,(la,lo) in dict(Kendall=(42.36249,-71.08618),Charles=(42.361166,-71.070628),Park=(42.3563946,-71.0624242),DTX=(42.355518,-71.060225),South=(42.352271,-71.055242),Harvard=(42.373362,-71.118956),Central=(42.365486,-71.103802),Davis=(42.39674,-71.121815),Porter=(42.3884,-71.119149)).items():print(n,near(LL(la,lo)))
# curvature report
def hd(k):return math.atan2(pts[k+1][1]-pts[k][1],pts[k+1][0]-pts[k][0])
rep=[]
for k in range(5,len(pts)-6,5):
  d=(hd(k+4)-hd(k-4)+math.pi)%(2*math.pi)-math.pi
  if abs(d)>.12:rep.append((k*STEP,round(32/abs(d)),'R' if d>0 else 'L'))
print('curves',rep)
