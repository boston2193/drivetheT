"""The Red Line from Broadway to JFK/UMass: makes the track in data/world.json longer and writes data/rlx.json (streets, houses, other railways, trees along the open part).
Usage: python3 -I build_rlx.py <folder with rail.json road.json bld.json park.json>. Coordinates as in js/city.js geo(); s = metres from Alewife along the southbound track. Map data (c) OpenStreetMap contributors."""
import json,math,random,re,sys,os,collections,heapq
S=sys.argv[1]+'/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/';random.seed(9)
LAT0,LON0=42.3614,-71.0755;kx=111320*math.cos(math.radians(LAT0));ky=110950;GROUND=2.2;END=15200
P=lambda g:((g['lon']-LON0)*kx,-(g['lat']-LAT0)*ky)
E=lambda n:json.load(open(S+n))['elements']
R={e['id']:e for e in E('rail.json')}
w=json.load(open(D+'world.json'));T=w['track'][:6052];w['track']=T
def chain(ids):
  o=[]
  for i in ids:
    g=[P(v) for v in R[i]['geometry']]
    if o and math.dist(o[-1],g[0])>math.dist(o[-1],g[-1]):g.reverse()
    o+=g[1:] if o else g
  return o
SB=chain([832743606,1500902916,550840116,1500902918,534675397]);ASH={832743606,1500902916,550840116,1500902918,534675397,9267503,1500902919,9267549,9267531,1500902917,9267602}
Q=[0]
for a,b in zip(SB,SB[1:]):Q.append(Q[-1]+math.dist(a,b))
OFF=10050.9956
def at(s):
  s=max(0,s-OFF);i=0
  while i<len(Q)-2 and Q[i+1]<s:i+=1
  t=(s-Q[i])/((Q[i+1]-Q[i]) or 1);return SB[i][0]+t*(SB[i+1][0]-SB[i][0]),SB[i][1]+t*(SB[i+1][1]-SB[i][1])
# the first 12.1 km stay exactly as they were
for k in range(12100//4+1,END//4+1):
  W=X=Z=0
  for j in range(-12,13):
    g=math.exp(-.5*(j/4)**2);a=at(k*4+j*3.5);X+=a[0]*g;Z+=a[1]*g;W+=g
  T+=[round(X/W,2),round(Z/W,2)]
json.dump(w,open(D+'world.json','w'),separators=(',',':'))
A0=13250;C=[(T[i],T[i+1]) for i in range(A0//4*2,len(T),2)];N=len(C);grid=collections.defaultdict(list)
for i,(x,z) in enumerate(C):grid[int(x//60),int(z//60)].append(i)
def loc(p,D=5):
  b=1e18;k=None;a,c=int(p[0]//60),int(p[1]//60)
  for u in range(a-D,a+D+1):
    for v in range(c-D,c+D+1):
      for i in grid.get((u,v),()):
        d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
        if d<b:b=d;k=i
  if k is None:return None
  a=C[max(0,k-1)];e=C[min(N-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-C[k][0],p[1]-C[k][1];return A0//4*4+k*4+dx*tx+dz*tz,-dx*tz+dz*tx
OPEN=C[(13540-A0)//4:(14900-A0)//4:5];far=lambda p:min(math.dist(p,c) for c in OPEN)
def dense(g,d=6):
  o=[]
  for a,b in zip(g,g[1:]):
    n=max(1,int(math.dist(a,b)/d))
    for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
  return o+[g[-1]]
def simp(p,e):
  if len(p)<3:return p
  a,b=p[0],p[-1];L=math.dist(a,b);m=k=0
  for i in range(1,len(p)-1):
    q=p[i];d=abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/L if L>.01 else math.dist(q,a)
    if d>m:m=d;k=i
  return [a,b] if m<e else simp(p[:k+1],e)[:-1]+simp(p[k:],e)
area=lambda p:sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2
def inside(p,g):
  c=False
  for i in range(len(g)):
    a,b=g[i-1],g[i]
    if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:c=not c
  return c
# ---- the other railways. The southbound track to Braintree goes under the northbound one from Ashmont: down and up again in a trench
UNDER=chain([534675393,534675396,534675394]);ub=[0]
for a,b in zip(UNDER,UNDER[1:]):ub.append(ub[-1]+math.dist(a,b))
RY=2.9;DIP=[(0,RY),(40,RY),(165,-2.25),(240,-2.25),(370,RY),(9999,RY)]
def dip(d):
  for(a,p),(b,q) in zip(DIP,DIP[1:]):
    if d<=b:t=(d-a)/(b-a);return p+(q-p)*t*t*(3-2*t) if abs(q-p)<.1 else p+(q-p)*t
SKIP=ASH|{534675393,534675396,534675394,534675402,534675401,192485086,192485087,1164770943,85775372};rails=[];pts=[]
def put(g,kind):
  o=[]
  for v in g:
    l=loc(v)
    ok=l and 13380<l[0]<15150 and abs(l[1])<150 and not(l[0]<13585 and -7<l[1]<9) and far(v)<330
    if ok:o.append(v);pts.append((*v,l[0],l[1]))
    if(not ok or v is g[-1]):
      if len(o)>2:
        m=simp(o,.05);q=[m[0]]
        for a,b in zip(m,m[1:]):
          n=max(1,math.ceil(math.dist(a,b)/30))
          for k in range(1,n+1):q.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
        rails.append([kind]+[round(c,2) for a in q for c in(*a,RY)])
      o=[]
for e in R.values():
  t=e['tags']
  if e['id'] in SKIP or t.get('railway') not in('rail','subway') or t.get('tunnel') not in(None,'no'):continue
  put(dense([P(v) for v in e['geometry']],5),1 if t['railway']=='subway' else 0)
du=dense(UNDER,6);d=0;br=[]
for i,v in enumerate(du):
  if i:d+=math.dist(du[i-1],v)
  br+=[round(v[0],2),round(v[1],2),round(dip(d),2)];pts.append((*v,*loc(v)))
pts+=[(*c,A0+4*i,0) for i,c in enumerate(C) if A0+4*i>13560]
G5=collections.defaultdict(list)
for q in pts:G5[int(q[0]//12),int(q[1]//12)].append(q)
def rail(p):# how far to the nearest track
  a,c=int(p[0]//12),int(p[1]//12);return min((math.dist(p,q[:2]) for u in(-1,0,1) for v in(-1,0,1) for q in G5.get((a+u,c+v),())),default=99)
# ---- roads
WID=dict(motorway=14,trunk=11,motorway_link=6.8,trunk_link=6.4,primary=12.5,primary_link=6.5,secondary=11,secondary_link=6.5,tertiary=9.5)
rd=[e for e in E('road.json') if e['type']=='way' and e['tags'].get('tunnel') in(None,'no') and(e['tags'].get('highway') in WID or e['tags'].get('highway') in('residential','unclassified','living_street') or e['tags'].get('highway')=='service' and e['tags'].get('service') not in('driveway','parking_aisle','drive-through'))]
key=lambda v:(round(v['lat'],6),round(v['lon'],6));up=collections.defaultdict(float);adj=collections.defaultdict(list)
for e in rd:
  t=e['tags'];g=e['geometry'];b=t.get('bridge') not in(None,'no');h=6.5*max(1,min(2,float(t.get('layer',1) or 1))) if b else 0
  for a,c in zip(g,g[1:]):
    d=math.dist(P(a),P(c));adj[key(a)].append((key(c),d));adj[key(c)].append((key(a),d))
  if b:
    for v in g:up[key(v)]=max(up[key(v)],h)
q=[(-h,k) for k,h in up.items()];heapq.heapify(q)
while q:
  h,k=heapq.heappop(q);h=-h
  if h<up[k]-1e-6:continue
  for n,d in adj[k]:
    v=h-d*.05
    if v>up[n]+.01 and v>.1:up[n]=v;heapq.heappush(q,(-v,n))
roads=[];streets=[]
for e in rd:
  t=e['tags'];H=t['highway'];g=e['geometry'];p=[P(v) for v in g];d=min(far(v) for v in dense(p,20));hs=[up[key(v)] for v in g]
  if d>(1100 if H in('motorway','motorway_link','primary') else 140 if H=='service' else 430):continue
  wd=WID.get(H,5 if H=='service' else 8)
  if t.get('lanes','').isdigit():wd=max(wd,int(t['lanes'])*3.5+(2.2 if max(hs)>1 else .6))
  o=[]
  for (a,ha),(b,hb) in zip(zip(p,hs),list(zip(p,hs))[1:]):
    n=max(1,math.ceil(math.dist(a,b)/20)) if ha or hb else 1
    for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,ha+(hb-ha)*k/n))
  o.append((*p[-1],hs[-1]));runs=[[]]
  for a,b in zip(o,o[1:]+[None]):
    seg=[a]
    if b:
      n=max(1,math.ceil(math.dist(a[:2],b[:2])/4)) if far(a[:2])<120 else 1;seg=[tuple(a[i]+(b[i]-a[i])*k/n for i in range(3)) for k in range(n)]
    for v in seg:
      r=rail(v[:2])
      if v[2]>2.5 and r<14:v=(v[0],v[1],max(v[2],6.35))
      elif r<4.6+wd/2*.6:
        if runs[-1]:runs.append([])
        continue
      runs[-1].append(v)
  for u in runs:
    if len(u)<2 or sum(math.dist(a[:2],b[:2]) for a,b in zip(u,u[1:]))<9:continue
    m=[u[0]]
    for i in range(1,len(u)-1):
      a,b,c=m[-1],u[i],u[i+1];L=math.dist(a[:2],c[:2]) or 1;off=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L
      if off>.2 or abs(b[2]-(a[2]+(c[2]-a[2])*math.dist(a[:2],b[:2])/L))>.12 or math.dist(a[:2],b[:2])>40:m.append(b)
    m.append(u[-1]);roads.append([round(wd,1),1 if max(v[2] for v in m)>1 else 0]+[round(v,1) for q in m for v in q])
    streets+=[(*q,wd,v0[2]) for v0,v1 in zip(u,u[1:]) for q in dense([v0[:2],v1[:2]],5)]
GS=collections.defaultdict(list)
for q in streets:GS[int(q[0]//15),int(q[1]//15)].append(q)
def street(p):
  a,c=int(p[0]//15),int(p[1]//15);return min(((math.dist(p,q[:2])-q[2]/2,q[3]) for u in(-1,0,1) for v in(-1,0,1) for q in GS.get((a+u,c+v),())),default=(99,0))
# ---- buildings. houses: [kind, height, polygon]; 0 three-decker, 1 wooden house with a gable, 2 brick block of the McCormack homes; own: as in data/buildings.json
num=lambda x:(float(re.match(r'[\d.]+',str(x)).group()) if re.match(r'[\d.]+',str(x)) else 0)
MC=[[P(v) for v in e['geometry']] for e in E('park.json') if e['tags'].get('name')=='Mary Ellen McCormack' and e.get('geometry')]
own=[];houses=[];cnt=collections.Counter();GB=collections.defaultdict(list)
for e in E('bld.json'):
  t=e['tags'];g=[P(v) for v in e.get('geometry',[]) if v]
  if len(g)<4 or t.get('building') in('roof','carport','train_station') or float(num(t.get('layer',0)))<0 or t.get('building:part'):continue
  g=simp(g,.5)[:-1]
  if len(g)<3:continue
  a=area(g);c=(sum(q[0] for q in g)/len(g),sum(q[1] for q in g)/len(g));d=far(c);A=abs(a);b=t.get('building')
  lv=num(t.get('building:levels',0));h=num(t['height']) if 'height' in t else lv*3.2+1.2 if lv else 0
  if A<22 or d>1500 or d>520 and h<19:continue
  if min(rail(q) for q in dense(g+[g[0]],4))<3.3:cnt['on the tracks']+=1;continue
  if a<0:g.reverse()
  mc=any(inside(c,m) for m in MC);wood=b in('apartments','detached','semidetached_house','house','residential','garage','garages','shed') or b=='yes' and A<330 and not mc
  if mc and A>120:k=2;h=h or 11.2
  elif wood and A<420:
    if b in('garage','garages','shed') or A<45:h=h or 3;k=3
    else:
      h=h or(10.4 if A>95 else 7.4);k=0 if h>9 or lv>=3 else 1
      if k==1:h=min(h,6.9)
  else:
    k=9;h=h or(random.uniform(7,10) if A>900 else random.uniform(8,12))
  if k<9:
    if d>520:continue
    houses.append([k,round(h,1)]+[round(v,1) for q in g for v in q])
  else:own.append([3 if h>40 and random.random()<.5 else 1 if h>13 or A>900 else 0,round(h,1),0]+[round(v,1) for q in g for v in q])
  cnt[k]+=1;GB[int(c[0]//30),int(c[1]//30)].append(g)
def built(p,m=2.5):
  a,c=int(p[0]//30),int(p[1]//30)
  for u in range(-3,4):
    for v in range(-3,4):
      for g in GB.get((a+u,c+v),()):
        if inside(p,g) or min(math.dist(p,q) for q in g)<m:return True
  return False
# ---- lawns, car parks and trees
flat=[];green=[]
for e in E('park.json'):
  t=e['tags'];g=[P(v) for v in e.get('geometry',[]) if v]
  if len(g)<4:continue
  g=simp(g,1.2)[:-1]
  if len(g)<3 or min(far(q) for q in g)>700:continue
  a=t.get('amenity')=='parking'
  if a or t.get('leisure') in('park','pitch','playground','garden','stadium','sports_centre') or t.get('landuse') in('grass','cemetery','recreation_ground','village_green') or t.get('natural') in('scrub','wood','grassland'):
    if any(rail(q)<4 for q in dense(g+[g[0]],5)):continue
    if a and t.get('parking') not in(None,'surface'):continue
    flat.append([1 if a else 0]+[round(v,1) for q in g for v in q])
    if not a:green.append(g)
trees=[]
def tree(x,z,k):
  p=(x,z)
  if rail(p)<5.5 or street(p)[0]<1.2 or built(p):return
  trees.extend([round(x,1),round(z,1)]);
for e in E('park.json')+E('road.json'):
  if e['type']=='node' and e.get('tags',{}).get('natural')=='tree' and far(P(e))<520:tree(*P(e),1)
for g in green+MC:
  A=abs(area(g));x0,x1=min(q[0] for q in g),max(q[0] for q in g);z0,z1=min(q[1] for q in g),max(q[1] for q in g)
  for _ in range(int(min(260,A/210))):
    p=(random.uniform(x0,x1),random.uniform(z0,z1))
    if inside(p,g) and far(p)<520:tree(*p,1)
# street trees, and the wild strip along the railway
for q in streets[::4]:
  if q[2]<13 and q[3]<.3 and random.random()<.32:
    a=random.uniform(0,6.283);r=q[2]/2+2.4;tree(q[0]+math.cos(a)*r,q[1]+math.sin(a)*r,1)
scrub=[]
for q in pts[::2]:
  if q[2]<13600 or q[2]>14950:continue
  a=random.uniform(0,6.283);r=random.uniform(6.5,13);p=(q[0]+math.cos(a)*r,q[1]+math.sin(a)*r);l=loc(p)
  if rail(p)>5.8 and street(p)[0]>1 and not built(p,1.5) and not(14150<l[0]<14470 and -45<l[1]<9):scrub+=[round(p[0],1),round(p[1],1)]
json.dump(dict(rails=rails,br=br,roads=roads,own=own,houses=houses,flat=flat,trees=trees,scrub=scrub),open(D+'rlx.json','w'),separators=(',',':'))
print(cnt,'roads',len(roads),'rails',len(rails),'own',len(own),'houses',len(houses),'flat',len(flat),'trees',len(trees)//2,'scrub',len(scrub)//2,os.path.getsize(D+'rlx.json'),os.path.getsize(D+'world.json'))
