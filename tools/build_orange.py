"""Turns OpenStreetMap extracts into data/orange.json: the Orange Line southbound, Wellington to Massachusetts Avenue, in the Red Line's coordinates (js/city.js geo()).
Usage: python3 -I build_orange.py <folder with rel.json full.json rail.json rail2.json road.json road2.json bld.json park.json w1337411.json w1337425.json>.
s = metres along the southbound track, 0 at A0 metres from Oak Grove. w = metres to its right. Map data (c) OpenStreetMap contributors."""
import json,math,random,re,sys,os,collections,heapq
S=sys.argv[1]+'/';HERE=os.path.dirname(os.path.abspath(__file__));out=os.path.join(HERE,'..','data','orange.json');random.seed(5)
LAT0,LON0=42.3614,-71.0755;kx=111320*math.cos(math.radians(LAT0));ky=110950;A0=3400;LEN=10000;STEP=4;GROUND=2.2
P=lambda g:((g['lon']-LON0)*kx,-(g['lat']-LAT0)*ky)
E=lambda n:json.load(open(S+n))['elements']
R={r['id']:r for r in E('rel.json')};W={w['id']:w for w in E('full.json')}
def chain(rid):
  o=[];ws=[W[m['ref']] for m in R[rid]['members'] if m['type']=='way' and m['role']=='' and m['ref'] in W]
  for w in ws:
    g=[P(v) for v in w['geometry']]
    if o:
      if math.dist(o[-1],g[0])>math.dist(o[-1],g[-1]):g=g[::-1]
    else:
      n=[P(v) for v in ws[1]['geometry']]
      if min(math.dist(g[0],n[0]),math.dist(g[0],n[-1]))<min(math.dist(g[-1],n[0]),math.dist(g[-1],n[-1])):g=g[::-1]
    for q in g:
      if not o or math.dist(o[-1],q)>.05:o.append(q)
  s=[0]
  for a,b in zip(o,o[1:]):s.append(s[-1]+math.dist(a,b))
  return o,s
O,OS=chain(1600276);NB,_=chain(7874311);SC=17996/OS[-1]
def resample():
  r=[];i=0
  for k in range(LEN//STEP+1):
    q=(A0+k*STEP)/SC
    while OS[i+1]<q:i+=1
    t=(q-OS[i])/(OS[i+1]-OS[i]);r.append((O[i][0]+(O[i+1][0]-O[i][0])*t,O[i][1]+(O[i+1][1]-O[i][1])*t))
  return r
C=resample();N=len(C)
grid=collections.defaultdict(list)
for i,(x,z) in enumerate(C):grid[int(x//60),int(z//60)].append(i)
def loc(p,D=4):
  b=1e18;k=None;a,c=int(p[0]//60),int(p[1]//60)
  for u in range(a-D,a+D+1):
    for v in range(c-D,c+D+1):
      for i in grid.get((u,v),()):
        d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
        if d<b:b=d;k=i
  if k is None:return None
  a=C[max(0,k-1)];e=C[min(N-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-C[k][0],p[1]-C[k][1];return k*STEP+dx*tx+dz*tz,-dx*tz+dz*tx
# far from the line only the distance counts
CO=C[::10];far=lambda p:min(math.dist(p,c) for c in CO)
def dense(g,d=6):
  o=[]
  for a,b in zip(g,g[1:]):
    n=max(1,int(math.dist(a,b)/d))
    for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
  return o+[g[-1]]
def blur(v,sg):
  n=int(sg*3);o=[]
  for i in range(len(v)):
    a=b=0
    for j in range(-n,n+1):g=math.exp(-.5*(j/sg)**2);a+=v[min(len(v)-1,max(0,i+j))]*g;b+=g
    o.append(a/b)
  return o
# ---- the other track
sp=[None]*N
for q in dense(NB,2):
  l=loc(q,1)
  if l and -45<l[1]<-2:
    k=round(l[0]/STEP)
    if 0<=k<N:sp[k]=-l[1]
last=4
for i in range(N):
  if sp[i] is None:sp[i]=last
  last=sp[i]
sep=[[i*STEP,round(v,2)] for i,v in list(enumerate(blur(sp,2)))[::4]]
# ---- rail heights: surveyed ground outdoors, estimates underground (there is no public survey of the tunnels). World heights: survey minus .55, river at 0
H=[[A0,2.6],[4200,2.7],[4300,3.95],[4400,5.5],[4500,7.3],[4560,8.0],[4830,8.0],[4900,6.7],[4950,5.05],[5000,3.8],[5075,2.75],[5400,2.75],[6000,2.75],[6215,2.95],[6390,8.9],[6570,8.7],[6745,2.6],[7200,2.55],[7600,2.75],[7650,2.5],[7700,1.75],[7750,-.15],[7800,-2.05],[7850,-3.95],[8000,-9.6],[8130,-14.6],[8230,-15.6],[8330,-15],[8600,-11],[8790,-10.8],[9060,-9],[9195,-8.8],[9640,-3],[9780,-2.6],[9910,.4],[10045,.4],[10290,-1.6],[10430,-2],[10630,-7.4],[10765,-7.6],[11100,-6.6],[11200,-5.3],[11250,-4.3],[11300,-3.75],[11340,-3.6],[11585,-3.6],[11720,-3.6],[12000,-3.6],[12440,-3.6],[12500,-3.2],[12640,-.75],[12700,-.2],[12760,-.1],[13100,-.1],[13450,-.1]]
# (the streets there are about 6 m above the rails; the ground of the game is flat, so the rails are set lower instead)
H=[[s-A0,y] for s,y in H]
def hy(s):
  for (a,p),(b,q) in zip(H,H[1:]):
    if s<=b:return p+(q-p)*max(0,(s-a)/(b-a))
  return H[-1][1]
OPEN=[(0,7858-A0),(11200-A0,11523-A0),(12662-A0,LEN)]
opened=lambda s,m=0:any(a-m<=s<=b+m for a,b in OPEN)
# the open cuts further south: how far they reach to the left and right of our track. The first one also holds the railways and the Turnpike
def trench(s,l,m=0):
  if 7787-m<=s<=8124+m:return (-23.5 if s<7956 else -6.5)-m<l<45+m
  if 9262-m<=s:return -29-m<l<4.4+m
  return False
# ---- roads, with bridges at the height their layer says and ramps that lead up to them
rd={}
for f in('road.json','road2.json','sw_road.json'):
  for e in E(f):
    t=e['tags']
    if e['type']=='way' and t.get('highway') and t.get('tunnel') in(None,'no') and t['highway'] in('motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link') and not(t['highway'][:5]=='motor' and any(1300<P(v)[1]<1700 and -500<P(v)[0]<760 for v in e['geometry'])):rd[e['id']]=e
WID=dict(motorway=12.6,trunk=11,motorway_link=6.6,trunk_link=6.4,primary=12.5,primary_link=6.5,secondary=11,secondary_link=6.5,tertiary=9.5)
key=lambda v:(round(v['lat'],6),round(v['lon'],6));up=collections.defaultdict(float);adj=collections.defaultdict(list);big=('motorway','trunk','motorway_link','trunk_link','primary','secondary','primary_link','secondary_link')
for e in rd.values():
  t=e['tags'];g=e['geometry'];br=t.get('bridge') not in(None,'no');h=6.4*max(1,float(t.get('layer',1) or 1)) if br else 0
  if br and any(P(v)[1]>1200 for v in g):h=.4# in the Back Bay the streets stay level and the trains and the Turnpike lie in a cut below them
  for a,b in zip(g,g[1:]):
    d=math.dist(P(a),P(b));adj[key(a)].append((key(b),d));adj[key(b)].append((key(a),d))
  if br:
    for v in g:up[key(v)]=max(up[key(v)],h)
q=[(-h,k) for k,h in up.items()];heapq.heapify(q)
while q:
  h,k=heapq.heappop(q);h=-h
  if h<up[k]-1e-6:continue
  for n,d in adj[k]:
    v=h-d*.055
    if v>up[n]+.01 and v>.1:up[n]=v;heapq.heappush(q,(-v,n))
roads=[]
for e in rd.values():
  t=e['tags'];g=e['geometry'];p=[P(v) for v in g];d=min(far(v) for v in p)
  hs=[up[key(v)] for v in g]
  if d>(1500 if t['highway'] in big[:4] else 620):continue
  near=[loc(v) for v in p]
  if d<620 and not any(l and opened(l[0],650) for l in near) and max(hs)<1:continue
  w=WID.get(t['highway'],8)
  if t.get('lanes','').isdigit():w=max(w,int(t['lanes'])*3.5+(2.4 if max(hs)>1 else .6))
  o=[]
  for (a,ha),(b,hb) in zip(zip(p,hs),list(zip(p,hs))[1:]):
    n=max(1,math.ceil(math.dist(a,b)/22)) if ha or hb else 1
    for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,ha+(hb-ha)*k/n))
  o.append((*p[-1],hs[-1]))
  # where a road passes over the open line it keeps clear of the trains, and one on the ground ends at the fence
  runs=[[]]
  for a,b in zip(o,o[1:]+[None]):
    seg=[a]
    if b:
      n=max(1,math.ceil(math.dist(a[:2],b[:2])/4)) if min(far(a[:2]),far(b[:2]))<90 else 1
      seg=[tuple(a[i]+(b[i]-a[i])*k/n for i in range(3)) for k in range(n)]
    for v in seg:
      l=loc(v[:2],2);x,z,h=v
      if l and 0<l[0]<LEN and opened(l[0],8):
        sb=sp[min(N-1,int(l[0]/STEP))];y=hy(l[0]);over=max(0,abs(l[1]+sb/2)-sb/2)
        cut=l[0]>7000
        if over<34 and h>2.5:h=max(h,y+5.6-GROUND) if over<16 else h
        elif cut and trench(l[0],l[1],8):h=max(h,.35 if l[0]<9000 else 3.0)
        elif over<7.5 and y<5.5:
          if runs[-1]:runs.append([])
          continue
      runs[-1].append((x,z,h))
  for u in runs:
    if len(u)<2:continue
    m=[u[0]]
    for i in range(1,len(u)-1):
      a,b,c=m[-1],u[i],u[i+1];L=math.dist(a[:2],c[:2]) or 1;off=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L
      if off>.25 or abs(b[2]-(a[2]+(c[2]-a[2])*math.dist(a[:2],b[:2])/L))>.15 or math.dist(a[:2],b[:2])>40:m.append(b)
    m.append(u[-1]);roads.append([round(w,1),1 if max(v[2] for v in m)>1 else 0]+[round(v,1) for q in m for v in q])
# ---- water: the Mystic, put together from its banks; the Charles is already in world.json
def rings(rid):
  L=[[P(v) for v in m['geometry'] if v] for m in E(f'w{rid}.json')[0]['members'] if m['role']=='outer' and len([v for v in m.get('geometry',[]) if v])>1];o=[]
  while L:
    r=L.pop(0)
    while True:
      b=min(((math.dist(r[-1],g[i]),j,i) for j,g in enumerate(L) for i in(0,-1)),default=None)
      if not b or b[0]>90 or math.dist(r[-1],r[0])<2 and len(r)>9:break
      g=L.pop(b[1]);r+=g if b[2]==0 else g[::-1]
    o.append(r)
  return o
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
water=[]
for rid in(1337411,1337425):
  for r in rings(rid):
    r=simp(r,2.5)
    if len(r)>5 and abs(area(r))>4000:water.append(r)
for e in E('road.json'):
  if e['tags'].get('natural')=='water' and e['type']=='way':
    r=simp([P(v) for v in e['geometry']],2)
    if len(r)>4 and abs(area(r))>1500 and far(r[0])<1400:water.append(r)
for r in water:print('water',len(r),round(area(r)),[round(v) for v in(min(q[0] for q in r),max(q[0] for q in r),min(q[1] for q in r),max(q[1] for q in r))])
wet=lambda p:any(inside(p,r) for r in water)
# ---- other railways in sight: the test track, the yard, commuter rail and Amtrak
rel={m['ref'] for q in(1600276,7874311) for m in R[q]['members']};rails=[];seen=set()
for f in('rail.json','rail2.json','sw_rail.json'):
  for e in E(f):
    t=e['tags']
    if e['id'] in seen or e['id'] in rel or t.get('railway') not in('rail','subway'):continue
    seen.add(e['id']);
    if t.get('tunnel') not in(None,'no') and f=='rail.json':continue
    g=dense([P(v) for v in e['geometry']],12);run=[];br=t.get('bridge') not in(None,'no')
    def flush():
      if len(run)>1:
        m=[run[0]]
        for i in range(1,len(run)-1):
          a,b,c=m[-1],run[i],run[i+1];L=math.dist(a[:2],c[:2]) or 1
          if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L>.06 or math.dist(a[:2],b[:2])>36:m.append(b)
        m.append(run[-1]);rails.append([1 if t['railway']=='subway' else 0]+[round(v,2) for q in m for v in q])
    for v in g:
      l=loc(v,3)
      if not l or not opened(l[0],0) or abs(l[1])>190 or l[0]<2 or -6<l[1]<2:flush();run=[];continue
      s=l[0]+A0;y=hy(l[0])
      if t['railway']=='subway':h=y
      elif s>11000:
        if not trench(*l) or 7956<l[0]<8124 and l[1]<0:flush();run=[];continue
        h=y
      elif 4400<s<5000:h=2.4+5.2*max(0,min(1,(s-4400)/120,(5000-s)/120))
      else:h=2.4
      run.append((*v,h))
    flush()
# ---- buildings: mine north of the river, the Red Line's downtown
RB=json.load(open(os.path.join(HERE,'..','data','buildings.json')));own=[]
num=lambda x:(float(re.match(r'[\d.]+',str(x)).group()) if re.match(r'[\d.]+',str(x)) else 0)
near=lambda g:min((abs(l[1]+sp[max(0,min(N-1,int(l[0]/STEP)))]/2)-sp[max(0,min(N-1,int(l[0]/STEP)))]/2,l[0]) if (l:=loc(q,2)) else (999,0) for q in g)
SW=lambda c:c[0]<-330 and c[1]>2050
# the South End and Bay Village beside the cut: only where the Red Line's data has nothing yet
taken=set()
for b in RB:
  q=[(b[k],b[k+1]) for k in range(3,len(b),2)]
  if q[0][1]<1150:continue
  for i in range(int(min(v[0] for v in q)//6),int(max(v[0] for v in q)//6)+1):
    for j in range(int(min(v[1] for v in q)//6),int(max(v[1] for v in q)//6)+1):taken.add((i,j))
SE=lambda c:not SW(c) and -330<c[0]<800 and 1230<c[1]<2330 and not any((int(c[0]//6)+i,int(c[1]//6)+j) in taken for i in(-1,0,1) for j in(-1,0,1))
for e in E('bld.json')+E('sw_bld.json')+[{**v,'se':1} for v in E('se_bld.json')]:
  t=e['tags'];sw='sw' if e['geometry'][0]['lat']<42.345 or 'se' in e else '';g=[P(v) for v in e.get('geometry',[])]
  if len(g)<4:continue
  g=simp(g,.6)[:-1];a=area(g) if len(g)>2 else 0;c=(sum(q[0] for q in g)/len(g),sum(q[1] for q in g)/len(g)) if g else 0
  if len(g)<3 or abs(a)<30 or(not(SE(c) if 'se' in e else SW(c)) if sw else c[1]>-740):continue
  if t.get('building') in('roof','train_station','carport') or float(t.get('layer',0) or 0)<0:continue
  d=far(c);h=num(t['height']) if 'height' in t else num(t['building:levels'])*3.4+1.5 if 'building:levels' in t else 0
  if not h:h=random.uniform(8,11.5) if abs(a)<400 else random.uniform(7,11) if abs(a)>2500 else random.uniform(9,14)
  if d>900 and h<22 or d>1700 or 'se' in e and d>330 and h<22:continue
  if 'se' in e and not('height' in t or 'building:levels' in t) and abs(a)<400:h=random.uniform(12.5,16)
  n,s=near(g+dense(g+[g[0]],8))
  if any((u:=loc(q,2)) and trench(*u,.6) for q in g+dense(g+[g[0]],6)):continue
  if n<6.5 and opened(s,10) and not sw:print('on the line',t.get('name'),t['building'],round(s+A0),round(n,1),h);continue
  if wet(c):print('in the water',t.get('name'),t['building']);continue
  if a<0:g.reverse()
  m=t.get('building:material','');st=3 if 'glass' in m or h>45 and random.random()<.6 else 1 if 'brick' in m and h>14 or h>17 else 0
  if h>17 and not m:st=random.choice([1,1,2,3])
  if abs(a)>1800 and h<13:st=1
  own.append([st,round(h,1),0]+[round(v,1) for q in g for v in q])
box=(-950,1300,-2560,-700);keep=[];down=0;RP=[]
for b in RB:
  q=[(b[k],b[k+1]) for k in range(3,len(b),2)];RP.append((b,q,(min(v[0] for v in q),max(v[0] for v in q),min(v[1] for v in q),max(v[1] for v in q))))
for i,b in enumerate(RB):
  p=[(b[k],b[k+1]) for k in range(3,len(b),2)];c=(sum(q[0] for q in p)/len(p),sum(q[1] for q in p)/len(p))
  if box[0]<c[0]<box[1] and box[2]<c[1]<box[3] or wet(c) or SW(c):continue
  n,s=near(p)
  if opened(s) and n<6.5 and s<7000 or c[1]>1200 and any((u:=loc(q,2)) and trench(*u,.6) for q in p+dense(p+[p[0]],6)):continue
  # an upper part whose lower part is not in the data would hang in the air: it gets walls down to the ground
  if b[2]>.5 and b[1]-b[2]>2 and not any(o[2]<=b[2]-1 and o[1]>=b[2]-1.5 and inside(c,q) for o,q,(x0,x1,y0,y1) in RP if o is not b and x0<=c[0]<=x1 and y0<=c[1]<=y1):own.append([b[0],b[1],0]+b[3:]);down+=1;continue
  keep.append(i)
print('brought down',down);print('buildings',len(own),'red kept',len(keep),'of',len(RB))
# ---- grass, car parks, and trees kept clear of everything else
flat=[]
PK={e['id']:e for f in('park.json','sw_park.json') for e in E(f)}
for e in PK.values():
  t=e['tags']
  if e['type']!='way' or len(e['geometry'])<4:continue
  g=simp([P(v) for v in e['geometry']],1.2)[:-1]
  if len(g)<3 or abs(area(g))<250 or far(g[0])>700:continue
  l=[loc(q,2) for q in g]
  if t.get('tunnel') or t.get('parking')in('underground','multi-storey') or t.get('leisure','park') not in('park','pitch','garden','playground','track'):continue
  if any(q and(opened(q[0]) and -14<q[1]<5 or trench(*q,.5)) for q in l):continue
  flat.append([1 if t.get('amenity')=='parking' else 0]+[round(v,1) for q in(g if area(g)>0 else g[::-1]) for v in q])
cell=collections.defaultdict(list)
def put(x0,x1,z0,z1):
  for i in range(int(x0//40),int(x1//40)+1):
    for j in range(int(z0//40),int(z1//40)+1):cell[i,j].append((x0,x1,z0,z1))
for b in own:
  x,z=b[3::2],b[4::2];put(min(x)-3,max(x)+3,min(z)-3,max(z)+3)
for i in keep:
  x,z=RB[i][3::2],RB[i][4::2]
  if max(z)>1000:put(min(x)-3,max(x)+3,min(z)-3,max(z)+3)
for r in roads:
  p=[(r[i],r[i+1]) for i in range(2,len(r),3)]
  for v in dense(p,7):h=r[0]/2+3.4;put(v[0]-h,v[0]+h,v[1]-h,v[1]+h)
for r in rails:
  for v in dense([(r[i],r[i+1]) for i in range(1,len(r),3)],6):put(v[0]-6,v[0]+6,v[1]-6,v[1]+6)
trees=[]
for _ in range(16000):
  s=random.uniform(0,7858-A0) if random.random()<.8 else random.uniform(8300,9990);k=int(s/STEP);w=random.choice((-1,1))*(12+260*random.random()**1.6);a,b=C[k],C[min(N-1,k+1)];l=math.dist(a,b);x=a[0]-(b[1]-a[1])/l*w;z=a[1]+(b[0]-a[0])/l*w
  L=loc((x,z))
  if L is None or trench(*L,5) or (-sp[int(max(0,min(N-1,L[0]/STEP)))]-10<L[1]<9) or any(q[0]<x<q[1] and q[2]<z<q[3] for q in cell[int(x//40),int(z//40)]) or wet((x,z)):continue
  if any(f[0] and inside((x,z),[(f[i],f[i+1]) for i in range(1,len(f),2)]) for f in flat):continue
  trees.append([round(x,1),round(z,1),round(random.uniform(.55,1.15),2)])
  if len(trees)>=1900:break
d=dict(A0=A0,step=STEP,c=[round(v,2) for q in C for v in q],H=H,sep=sep,roads=roads,rails=rails,water=[[round(v,1) for q in r for v in q] for r in water],own=own,red=keep,flat=flat,trees=trees)
json.dump(d,open(out,'w'),separators=(',',':'));print('roads',len(roads),'up',sum(r[1] for r in roads),'rails',len(rails),'flat',len(flat),'trees',len(trees),'KB',os.path.getsize(out)//1000)
