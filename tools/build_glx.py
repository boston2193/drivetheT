"""The Green Line north of Government Center: writes data/glx.json (the tracks to Union Square, and the river, streets, buildings, railways and trees along the open part).
Usage: python3 -I build_glx.py <folder with rel.json rail.json road.json bld1.json bld2.json park.json>. Map data (c) OpenStreetMap contributors.
s = metres along the outbound track, counted like data/dline.json, so everything here is below zero. Tracks are in the Green Line's coordinates; everything else is moved by `o`, so that data/buildings.json fits."""
import json,math,random,re,sys,os,collections,heapq
S=sys.argv[1]+'/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/';random.seed(11)
KX=111320*math.cos(math.radians(42.3420));KY=111080;kx=111320*math.cos(math.radians(42.3614));ky=110950;GROUND=2.2
A=(42.3690,-71.0730);OX=(A[1]+71.1220)*KX-(A[1]+71.0755)*kx;OZ=-(A[0]-42.3420)*KY+(A[0]-42.3614)*ky
P=lambda g:((g['lon']+71.1220)*KX-OX,-(g['lat']-42.3420)*KY-OZ)
E=lambda n:json.load(open(S+n+'.json'))['elements']
RAIL={e['id']:e for e in E('rail') if e['type']=='way'};REL={r['id']:r for r in E('rel')}
def chain(rid):
  o=[]
  for m in REL[rid]['members']:
    if m['type']!='way' or m['role'] or m['ref'] not in RAIL:continue
    g=[P(v) for v in RAIL[m['ref']]['geometry']]
    if o and math.dist(o[-1],g[0])>math.dist(o[-1],g[-1]):g.reverse()
    o+=g[1:] if o else g
  return o
def cum(p):
  q=[0]
  for a,b in zip(p,p[1:]):q.append(q[-1]+math.dist(a,b))
  return q
STUB=[[P(v) for v in RAIL[i]['geometry']] for i in(1056837183,1056691528)]# the two dead ends behind Union Square
OUT=STUB[0][:-1]+chain(10099593);IN=chain(2887652)+STUB[1][1:];QO=cum(OUT);QI=cum(IN);ZERO=3689.6+cum(STUB[0])[-1]# where data/dline.json begins
MINE={m['ref'] for r in(10099593,2887652) for m in REL[r]['members']}|{1056837183,1056691528}
def at(p,q,s):
  i=0;s=max(0,s)
  import bisect
  i=max(0,min(len(q)-2,bisect.bisect(q,s)-1));t=(s-q[i])/((q[i+1]-q[i]) or 1);return p[i][0]+t*(p[i+1][0]-p[i][0]),p[i][1]+t*(p[i+1][1]-p[i][1])
out=[at(OUT,QO,ZERO+s) for s in range(-3768,0,4)]
INR=IN[::-1];qr=cum(INR);inn=[at(INR,qr,k*4) for k in range(int(qr[-1]//4)+1)]# from Union Square to Government Center
C=[at(OUT,QO,ZERO+s) for s in range(-3768,200,4)];N=len(C);S0=-3768;grid=collections.defaultdict(list)
for i,(x,z) in enumerate(C):grid[int(x//60),int(z//60)].append(i)
def loc(p,D=5):
  b=1e18;k=None;a,c=int(p[0]//60),int(p[1]//60)
  for u in range(a-D,a+D+1):
    for v in range(c-D,c+D+1):
      for i in grid.get((u,v),()):
        d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
        if d<b:b=d;k=i
  if k is None:return None
  a=C[max(0,k-1)];e=C[min(N-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-C[k][0],p[1]-C[k][1];return S0+k*4+dx*tx+dz*tz,-dx*tz+dz*tx
# rail heights as in js/green/north/ntrack.js
# (the survey of 2021, NAVD88, plus 0.2 m for the rail): the outbound track, and the inbound one, which dives under the branch to Medford
H=[(-3800,2.67),(-3768,2.67),(-3460,3.74),(-3268,5.06),(-3208,4.99),(-3012,3.76),(-2988,3.85),(-2932,4.48),(-2916,4.77),(-2900,5.35),(-2828,9.08),(-2804,10.16),(-2784,10.78),(-2736,11.8),(-2716,12.39),(-2696,13.29),(-2640,16.34),(-2628,16.72),(-2616,16.81),(-2544,16.31),(-2500,15.64),(-2460,14.8),(-2356,13.19),(-2308,12.7),(-2232,12.48),(-1988,12.51),(-1828,12.34),(-1556,12.53),(-1252,12.53),(-1176,12.39),(-1156,12.14),(-1136,11.45),(-1116,10.33),(-1060,6.78),(-1044,6.25),(-916,-3.4)]
HI=[(-3800,2.71),(-3768,2.71),(-3472,3.67),(-3300,4.9),(-3256,5.08),(-3204,4.95),(-2924,3.25),(-2880,3.24),(-2840,3.54),(-2740,4.83),(-2712,5.61),(-2692,6.62),(-2672,8.1),(-2648,10.13),(-2620,12.98),(-2608,13.84),(-2596,14.51),(-2576,15.31),(-2564,15.62),(-2548,15.77),(-2488,15.38),(-2348,13.08),(-2316,12.68),(-2284,12.5),(-2020,12.51),(-1940,12.71),(-1884,12.41),(-1268,12.51),(-1172,12.35),(-1152,12.07),(-1136,11.5),(-1116,10.41),(-1060,6.85),(-1044,6.33),(-916,-3.4)]
def hy(s,inn=False):
  L=HI if inn else H
  for(a,p),(b,q) in zip(L,L[1:]):
    if s<=b:return p+(q-p)*max(0,(s-a)/(b-a))
  return -9
# the two tracks to Medford, with their own measured heights (medford.json and medford-way.json next to the map packs)
MED=[]
if os.path.exists(S+'medford.json'):
  _m=json.load(open(S+'medford.json'));_w=json.load(open(S+'medford-way.json'))['railHeights']
  for _c,_h in((_m['c'],_w['outbound']),(_m['inbound'],_w['inbound'])):MED.append([(_c[2*i]-OX,_c[2*i+1]-OZ,_h[min(i,len(_h)-1)]+.2) for i in range(len(_c)//2)])
def medh(p):
  b=(3.0,None)
  for L in MED:
    for q in L:
      if abs(q[0]-p[0])<3.2 and abs(q[1]-p[1])<3.2:b=min(b,(math.dist(q[:2],p),q[2]))
  return b[1]
OPEN=C[0:(-930-S0)//4:5]
OP=collections.defaultdict(list)
for c in OPEN:OP[int(c[0]//200),int(c[1]//200)].append(c)
far=lambda p:min(math.dist(p,c) for c in OPEN)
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
# ---- water: the basin, what lies between the two dams, the canal, and the harbour beyond the locks
def rings(L):
  o=[];L=[g for g in L if len(g)>1]
  while L:
    r=L.pop(0)
    while True:
      b=min(((math.dist(r[-1],g[i]),j,i) for j,g in enumerate(L) for i in(0,-1)),default=None)
      if not b or b[0]>60 or math.dist(r[-1],r[0])<2 and len(r)>9:break
      g=L.pop(b[1]);r+=g if b[2]==0 else g[::-1]
    o.append(r)
  return o
PK=E('park');water=[]
for e in PK:
  t=e.get('tags',{})
  if e['id'] in(4129875,1438616):
    for r in rings([[P(v) for v in m['geometry'] if v] for m in e['members'] if m.get('geometry') and m['role']=='outer']):water.append(simp(r,.8)[:-1])
  elif e['id'] in(160693825,91115590,988631438,988631440,89915705):water.append(simp([P(v) for v in e['geometry']],.8)[:-1])
BOX=(-2600,2600,-4200,3000)# the ground is this big; water is cut off just inside it, because it is a hole in the ground
def clip(r):
  for ax,lim,sg in((0,BOX[0]+2,1),(0,BOX[1]-2,-1),(1,BOX[2]+2,1),(1,BOX[3]-2,-1)):
    o=[]
    for a,b in zip(r,r[1:]+r[:1]):
      ia,ib=(a[ax]-lim)*sg>=0,(b[ax]-lim)*sg>=0
      if ia:o.append(a)
      if ia!=ib:t=(lim-a[ax])/(b[ax]-a[ax]);o.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
    r=o
  return r
water=[clip(r) for r in water if len(r)>3 and abs(area(r))>300]
WB=[(min(q[0] for q in r),max(q[0] for q in r),min(q[1] for q in r),max(q[1] for q in r)) for r in water]
wet=lambda p:any(b[0]<p[0]<b[1] and b[2]<p[1]<b[3] and inside(p,r) for r,b in zip(water,WB))
for r in water:print('water',len(r),round(area(r)),[round(v) for v in(min(q[0] for q in r),max(q[0] for q in r),min(q[1] for q in r),max(q[1] for q in r))])
# ---- the other railways
RY=2.9;rails=[];pts=[];TR=[c for i,c in enumerate(C) if S0+4*i<-1040]+[p for p in inn if (l:=loc(p)) and l[0]<-1040]
def own(p):# distance to the nearer of our two tracks, and the point on it
  best=(99,p)
  for T in(C,inn):
    for a,b in zip(T,T[1:]):
      if abs(a[0]-p[0])>9 or abs(a[1]-p[1])>9:continue
      d=(b[0]-a[0])**2+(b[1]-a[1])**2 or 1;u=max(0,min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/d));q=(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);best=min(best,(math.dist(p,q),q))
  return best
nx=0
for e in RAIL.values():
  t=e['tags']
  if e['id'] in MINE or t.get('railway') not in('rail','light_rail') or t.get('tunnel') not in(None,'no'):continue
  o=[];lead=None
  g=dense([P(v) for v in e['geometry']],2.5 if t['railway']=='light_rail' else 5);up=t.get('bridge') not in(None,'no') and t['railway']=='light_rail'
  main=t['railway']=='light_rail' and sum(medh(v) is not None for v in g)>.6*len(g)
  for v in g+[None]:
    ok=v and far(v)<620 and not wet(v)
    if ok:
      l=loc(v);y=RY
      if t['railway']=='light_rail' and l and abs(l[1])<70:
        di=min(math.dist(v,q) for q in inn[max(0,(int(l[0])+3768)//4-90):(int(l[0])+3768)//4+180]) if l[0]>-3768 else 99;near=min(abs(l[1]),di)
        # the branch to Medford has its own heights; what lies close to our tracks starts level with them
        y=(medh(v) or hy(l[0])) if main else hy(l[0],di<abs(l[1])) if near<4.4 and not -2900<l[0]<-2560 else RY
        # a connecting track runs on until it lies on ours; from there on it is ours
        do,q=own(v)
        if do<.22:
          if o and own(o[-1][:2])[0]>.22:o.append((*q,y));nx+=1
          elif not o:lead=(*q,y)
          ok=False
      elif main:y=medh(v) or RY
    if ok:
      if not o and lead:o.append(lead);nx+=1
      lead=None;o.append((*v,y));pts.append((*v,(l or(0,0))[0],(l or(0,0))[1]))
    else:
      if len(o)>2:
        m=[o[0]]
        for i in range(1,len(o)-1):
          a,b,c=m[-1],o[i],o[i+1];L=math.dist(a[:2],c[:2]) or 1
          if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L>.06 or abs(b[2]-(a[2]+(c[2]-a[2])*math.dist(a[:2],b[:2])/L))>.05 or math.dist(a[:2],b[:2])>30:m.append(b)
        m.append(o[-1]);rails.append([1 if t['railway']=='light_rail' else 0]+[round(c,2) for q in m for c in q])
      o=[]
# the leads to the yard come down from the tracks they leave; the yard itself is on the ground and passes under the viaducts
for r in rails:
  if not r[0] or max(r[3::3])>RY+2:continue
  n=(len(r)-1)//3
  for e in(0,n-1):
    j=lambda i:1+(n-1-i if e else i)*3;m=medh((r[j(0)],r[j(0)+1]))
    if m is None or m<6 or m>10:continue
    u=0
    for i in range(n):
      if i:u+=math.dist(r[j(i)-0:j(i)+2],r[j(i-1):j(i-1)+2])
      r[j(i)+2]=round(max(r[j(i)+2],RY+(m-.02-RY)*max(0,1-u/110)),2)
pts+=[(*c,S0+4*i,0) for i,c in enumerate(C) if S0+4*i<-930]+[(*p,*l) for p in inn if (l:=loc(p)) and l[0]<-930]
G5=collections.defaultdict(list)
for q in pts:G5[int(q[0]//12),int(q[1]//12)].append(q)
def rail(p):
  a,c=int(p[0]//12),int(p[1]//12);return min((math.dist(p,q[:2]) for u in(-1,0,1) for v in(-1,0,1) for q in G5.get((a+u,c+v),())),default=99)
MN=collections.defaultdict(list)
for q in pts[-(len(pts)):]:
  if q[3]==0 or True:MN[int(q[0]//30),int(q[1]//30)].append(q)
OWNG=collections.defaultdict(list)
for i,c in enumerate(C):
  if S0+4*i<-920:OWNG[int(c[0]//30),int(c[1]//30)].append((*c,S0+4*i))
for p in inn:
  l=loc(p)
  if l and l[0]<-920:OWNG[int(p[0]//30),int(p[1]//30)].append((*p,l[0]))
def mine(p):# (distance to our nearest track, metres along)
  a,c=int(p[0]//30),int(p[1]//30);return min(((math.dist(p,q[:2]),q[2]) for u in(-1,0,1) for v in(-1,0,1) for q in OWNG.get((a+u,c+v),())),default=(99,0))
print('joined to ours',nx)
# ---- roads
WID=dict(motorway=12.6,trunk=11,motorway_link=6.8,trunk_link=6.4,primary=12.5,primary_link=6.5,secondary=11,secondary_link=6.5,tertiary=9.5)
rd=[e for e in E('road') if e['type']=='way' and e['tags'].get('tunnel') in(None,'no') and(e['tags'].get('highway') in WID or e['tags'].get('highway') in('residential','unclassified','living_street') or e['tags'].get('highway')=='service' and e['tags'].get('service') not in('driveway','parking_aisle','drive-through'))]
key=lambda v:(round(v['lat'],6),round(v['lon'],6));up=collections.defaultdict(float);adj=collections.defaultdict(list)
for e in rd:
  t=e['tags'];g=e['geometry'];b=t.get('bridge') not in(None,'no');h={1:6.5,2:11.5}.get(int(float(t.get('layer',1) or 1)),13.5 if float(t.get('layer',1) or 1)>2 else 6.5) if b else 0
  if b and t['highway'] in('primary','secondary','tertiary','residential','service','unclassified') and any(wet(P(v)) for v in dense([P(q) for q in g],8) for v in[dict(lon=(v[0]+OX)/KX-71.1220,lat=42.3420-(v[1]+OZ)/KY)]):h=1.2
  for a,c in zip(g,g[1:]):
    d=math.dist(P(a),P(c))*(1 if 'link' in t['highway'] or t['highway']=='motorway' else 2.4)/.055*.07;adj[key(a)].append((key(c),d));adj[key(c)].append((key(a),d))# ramps climb at 7 %, streets hardly take part
  if b:
    for v in g:up[key(v)]=max(up[key(v)],h)
q=[(-h,k) for k,h in up.items()];heapq.heapify(q)
while q:
  h,k=heapq.heappop(q);h=-h
  if h<up[k]-1e-6:continue
  for n,d in adj[k]:
    v=h-d*.055
    if v>up[n]+.01 and v>.1:up[n]=v;heapq.heappush(q,(-v,n))
roads=[];streets=[]
for e in rd:
  t=e['tags'];HW=t['highway'];g=e['geometry'];p=[P(v) for v in g];d=min(far(v) for v in dense(p,20));hs=[up[key(v)] for v in g]
  if d>(1500 if HW in('motorway','motorway_link') else 800 if HW in('primary','trunk','secondary') else 120 if HW=='service' else 420):continue
  wd=WID.get(HW,5 if HW=='service' else 8)
  if t.get('lanes','').isdigit():wd=max(wd,int(t['lanes'])*3.5+(2.2 if max(hs)>1 else .6))
  o=[]
  for (a,ha),(b,hb) in zip(zip(p,hs),list(zip(p,hs))[1:]):
    n=max(1,math.ceil(math.dist(a,b)/20)) if ha or hb else 1
    for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,ha+(hb-ha)*k/n))
  o.append((*p[-1],hs[-1]));runs=[[]]
  for a,b in zip(o,o[1:]+[None]):
    seg=[a]
    if b:
      n=max(1,math.ceil(math.dist(a[:2],b[:2])/4)) if far(a[:2])<140 else 1;seg=[tuple(a[i]+(b[i]-a[i])*k/n for i in range(3)) for k in range(n)]
    for v in seg:
      dm,sm=mine(v[:2]);y=hy(sm) if dm<99 else 0;r=rail(v[:2]);cut=False
      if dm<5+wd/2 and v[2]>.8 and v[2]+GROUND>y+2.4:v=(v[0],v[1],max(v[2],y+6.3-GROUND))# over the line
      elif dm<(8 if -1250<sm<-1155 else 4)+wd/2 and y>=5.6 and v[2]>.3:v=(v[0],v[1],min(v[2],max(0,y-GROUND-7.6)))# under the viaduct
      elif dm<4.6+wd/2*.6 and y<5.6 and not(-3262<sm<-3218):cut=True
      elif dm>9 and v[2]>2.5 and r<14:v=(v[0],v[1],max(v[2],6.35))
      elif dm>9 and r<4+wd/2*.6 and v[2]<2.5 and not(t.get('name')=='Medford Street'):cut=True
      if v[2]<.8 and wet(v[:2]):cut=True
      if cut:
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
# ---- buildings. own: [look, height, height of its underside, polygon]; houses: [kind, height, polygon] as in data/rlx.json; red: numbers of buildings in data/buildings.json
num=lambda x:(float(re.match(r'[\d.]+',str(x)).group()) if re.match(r'[\d.]+',str(x)) else 0)
own=[];houses=[];cnt=collections.Counter();GB=collections.defaultdict(list);CC=collections.defaultdict(list)
SKIPN={'Science Park/West End','Union Square','Lechmere','Museum of Science'}
for e in E('bld1')+E('bld2'):
  t=e['tags']
  if e['type']!='way' or t.get('building:part') or not t.get('building'):continue
  g=[P(v) for v in e.get('geometry',[]) if v]
  if len(g)<4 or t.get('building') in('roof','carport','no','construction') or t.get('name') in SKIPN or num(t.get('layer',0) if str(t.get('layer','0')).lstrip('-').isdigit() else 0)<0:continue
  g=simp(g,.45)[:-1]
  if len(g)<3:continue
  a=area(g);c=(sum(q[0] for q in g)/len(g),sum(q[1] for q in g)/len(g));d=far(c);AA=abs(a);b=t.get('building')
  lv=num(t.get('building:levels',0));h=num(t['height']) if 'height' in t else lv*3.25+1.4 if lv else 0
  if AA<24 or d>1250 or d>560 and h<17:continue
  if min(mine(q)[0] for q in dense(g+[g[0]],4))<5.2 and not(c[0]>1150 and loc(c) and loc(c)[0]>-905) or min(rail(q) for q in dense(g+[g[0]],4))<2.6 and d<200 and not(loc(c) and loc(c)[0]>-905):cnt['on the tracks']+=1;continue
  if a<0:g.reverse()
  wood=(b in('detached','semidetached_house','house','residential','garage','garages','shed') or b in('yes','apartments') and AA<330) and c[0]<-450
  if wood and AA<420:
    if b in('garage','garages','shed') or AA<45:h=h or 3;k=3
    else:
      h=h or(10.4 if AA>95 else 7.4);k=0 if h>9 or lv>=3 else 1
      if k==1:h=min(h,6.9)
  else:k=9;h=h or(random.uniform(7,10) if AA>900 else random.uniform(9,14))
  if k<9:
    if d>480:continue
    houses.append([k,round(h,1)]+[round(v,1) for q in g for v in q])
  else:own.append([3 if h>40 and random.random()<.5 else 1 if h>13 or AA>900 else 0,round(h,1),0]+[round(v,1) for q in g for v in q])
  cnt[k]+=1;GB[int(c[0]//30),int(c[1]//30)].append(g);CC[int(c[0]//25),int(c[1]//25)].append(c)
red=[]
for i,b in enumerate(json.load(open(D+'buildings.json'))):
  X=b[3::2];Z=b[4::2];c=(sum(X)/len(X),sum(Z)/len(Z));a,k=int(c[0]//25),int(c[1]//25);d=far(c)
  if any(math.dist(c,q)<13 for u in(-1,0,1) for v in(-1,0,1) for q in CC.get((a+u,k+v),())):continue
  if wet(c) or d<330 or b[1]<(16 if d<900 else 30 if d<1700 else 62):continue
  red.append(i)
def built(p,m=2.5):
  a,c=int(p[0]//30),int(p[1]//30)
  for u in range(-3,4):
    for v in range(-3,4):
      for g in GB.get((a+u,c+v),()):
        if inside(p,g) or min(math.dist(p,q) for q in g)<m:return True
  return False
# ---- lawns, car parks and trees
flat=[];green=[]
for e in PK:
  if e['type']!='way':continue
  t=e['tags'];g=[P(v) for v in e.get('geometry',[]) if v]
  if len(g)<4:continue
  g=simp(g,1)[:-1]
  if len(g)<3 or min(far(q) for q in g)>650:continue
  a=t.get('amenity')=='parking'
  if a or t.get('leisure') in('park','pitch','playground','garden') or t.get('landuse') in('grass','recreation_ground','village_green') or t.get('natural') in('scrub','wood','grassland'):
    if any(mine(q)[0]<4 and hy(mine(q)[1])<5.6 for q in dense(g+[g[0]],5)):continue
    if a and t.get('parking') not in(None,'surface'):continue
    flat.append([1 if a else 0]+[round(v,1) for q in g for v in q])
    if not a:green.append(g)
trees=[]
def tree(x,z):
  p=(x,z)
  if rail(p)<6 or street(p)[0]<1.2 or built(p) or wet(p):return
  trees.extend([round(x,1),round(z,1)])
for e in PK:
  if e['type']=='node' and e.get('tags',{}).get('natural')=='tree' and far(P(e))<430:tree(*P(e))
print('mapped trees',len(trees)//2)
for g in green:
  a=abs(area(g));x0,x1=min(q[0] for q in g),max(q[0] for q in g);z0,z1=min(q[1] for q in g),max(q[1] for q in g)
  for _ in range(int(min(160,a/300))):
    p=(random.uniform(x0,x1),random.uniform(z0,z1))
    if inside(p,g) and far(p)<430:tree(*p)
for q in streets[::4]:
  if q[2]<13 and q[3]<.3 and random.random()<.26:
    a=random.uniform(0,6.283);r=q[2]/2+2.4;tree(q[0]+math.cos(a)*r,q[1]+math.sin(a)*r)
scrub=[]
for q in pts[::2]:
  if not -3760<q[2]<-2700:continue
  a=random.uniform(0,6.283);r=random.uniform(6.5,14);p=(q[0]+math.cos(a)*r,q[1]+math.sin(a)*r)
  if rail(p)>5.8 and street(p)[0]>1 and not built(p,1.5) and not wet(p):scrub+=[round(p[0],1),round(p[1],1)]
J=lambda g:[round(v,2) for q in g for v in q]
# no ramp is steeper than a car can climb: the lower end of a steep piece comes up, or else the upper end comes down;
# what stands on the street stays there, what crosses over the line stays clear of it, and so does what goes under the viaduct
def ease(R,top=.09):
  node={};lo={};hi={};key=lambda x,z:(round(x),round(z))
  for r in R:
    for j in range(2,len(r),3):
      k=key(r[j],r[j+1]);node[k]=max(node.get(k,0),r[j+2])
      if not r[1]:lo[k]=hi[k]=r[j+2]
      dm,sm=mine((r[j],r[j+1]))
      if dm<5+r[0]/2:
        y=hy(sm)
        if r[j+2]+GROUND>y+5.5:lo[k]=max(lo.get(k,0),r[j+2])
        elif y>=5.6:hi[k]=min(hi.get(k,99),max(0,y-GROUND-7.6))
        elif r[j+2]>2.5:lo[k]=max(lo.get(k,0),r[j+2])
  A=collections.defaultdict(list)
  for r in R:
    if r[1]:
      for j in range(2,len(r)-3,3):
        a,b,l=key(r[j],r[j+1]),key(r[j+3],r[j+4]),top*math.hypot(r[j+3]-r[j],r[j+4]-r[j+1]);A[a].append((b,l));A[b].append((a,l))
  def spread(V,sg):# the lowest (or highest) height each point can have without a steep piece
    q=[(sg*v,k) for k,v in V.items()];heapq.heapify(q)
    while q:
      v,k=heapq.heappop(q)
      if v>sg*V[k]+1e-9:continue
      for b,l in A[k]:
        if v+l<sg*V.get(b,sg*1e9)-1e-9:V[b]=sg*(v+l);heapq.heappush(q,(v+l,b))
    return V
  M=spread(dict(hi),1)
  for k in node:node[k]=max(min(node[k],M.get(k,99)),lo.get(k,0))
  spread(node,-1)
  for k in node:node[k]=max(min(node[k],M.get(k,99)),lo.get(k,0))
  n=0
  for r in R:
    if r[1]:
      for j in range(2,len(r),3):h=round(node[key(r[j],r[j+1])],1);n+=h!=r[j+2];r[j+2]=h
  steep=sum(1 for r in R if r[1] for j in range(2,len(r)-3,3) if abs(r[j+5]-r[j+2])>.15*max(4,math.hypot(r[j+3]-r[j],r[j+4]-r[j+1])));print('road points eased',n,'still steep',steep)
ease(roads);cliff=lambda r:r[1] and any(abs(r[j+5]-r[j+2])>max(2,.4*math.hypot(r[j+3]-r[j],r[j+4]-r[j+1])) for j in range(2,len(r)-3,3));print('no room for',sum(map(cliff,roads)));roads=[r for r in roads if not cliff(r)]
if 'rails' in sys.argv[2:]:# only the railways (the streets in the file were mended by hand afterwards), and McGrath Highway a little higher, where our outbound track now climbs under it
  g=json.load(open(D+'glx.json'));g['rails']=rails;c=at(OUT,QO,ZERO-2975);e=lambda d:(lambda u:1-u*u*(3-2*u))(max(0,min(1,(d-70)/190)));n=0
  if not g.get('lift'):
    for r in g['roads']:
      if r[1]:
        for j in range(2,len(r),3):
          k=.8*e(math.dist(r[j:j+2],c))*min(1,r[j+2]/6)
          if k>.02:r[j+2]=round(r[j+2]+k,2);n+=1
    g['lift']=1
  json.dump(g,open(D+'glx.json','w'),separators=(',',':'));print('rails',len(rails),'road points lifted',n);sys.exit()
json.dump(dict(box=BOX,o=[round(OX,3),round(OZ,3)],s0=S0,out=J([(x+OX,z+OZ) for x,z in out]),inn=J([(x+OX,z+OZ) for x,z in inn]),water=[[round(v,1) for q in r for v in q] for r in water],rails=rails,roads=roads,own=own,red=red,houses=houses,flat=flat,trees=trees,scrub=scrub),open(D+'glx.json','w'),separators=(',',':'))
print(cnt,'roads',len(roads),'rails',len(rails),'own',len(own),'red',len(red),'houses',len(houses),'flat',len(flat),'trees',len(trees)//2,'scrub',len(scrub)//2,os.path.getsize(D+'glx.json'),'offset',OX,OZ)
