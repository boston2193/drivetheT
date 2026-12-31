"""Turns OpenStreetMap extracts and survey heights into data/blueland.json: what stands along the Blue Line outdoors, Airport to Wonderland, in the game's metres (js/city.js geo()).
Usage: python3 -I build_bluemap.py <folder with rail.json road.json foot.json bld1-3.json park.json elev.json>
s = metres along the outbound track (data/blue.json). l = metres to its right. Map data (c) OpenStreetMap contributors; heights: US Geological Survey."""
import json,math,random,re,sys,os,collections,heapq,base64
S=sys.argv[1]+'/';HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'..','data');random.seed(7)
LAT0,LON0=42.3614,-71.0755;kx=111320*math.cos(math.radians(LAT0));ky=110950;STEP=4
P=lambda g:((g['lon']-LON0)*kx,-(g['lat']-LAT0)*ky)
E=lambda n:json.load(open(S+n+'.json'))['elements']
B=json.load(open(D+'/blue.json'));C=[(B['c'][i],B['c'][i+1]) for i in range(0,len(B['c']),2)];N=len(C);A=3050//STEP
def sep(s):
  L=B['sep']
  k=min(len(L)-2,max(0,int(s//16)));a,b=L[k],L[k+1];return a[1]+(b[1]-a[1])*max(0,min(1,(s-a[0])/(b[0]-a[0])))
grid=collections.defaultdict(list)
for i in range(A,N):grid[int(C[i][0]//60),int(C[i][1]//60)].append(i)
def loc(p,R=4):
  b=1e18;k=None;a,c=int(p[0]//60),int(p[1]//60)
  for r in range(R+1):
    for u in range(a-r,a+r+1):
      for v in range(c-r,c+r+1):
        if max(abs(u-a),abs(v-c))!=r:continue
        for i in grid.get((u,v),()):
          d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
          if d<b:b=d;k=i
    if k is not None and b<(r*60)**2:break
  if k is None:return None
  a=C[max(0,k-1)];e=C[min(N-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-C[k][0],p[1]-C[k][1];return k*STEP+dx*tx+dz*tz,-dx*tz+dz*tx
CO=C[A::12];far=lambda p:min(math.dist(p,c) for c in CO)
# metres from the nearer of the two tracks
def off(p,R=4):
  q=loc(p,R)
  if not q:return 999
  w=sep(q[0]);return max(0,abs(q[1]+w/2)-w/2)
# rail heights, the same table as js/blue/btrack.js
src=open(os.path.join(HERE,'..','js','blue','btrack.js')).read();H=json.loads(re.search(r'const H=(\[\[.*?\]\]);',src).group(1).replace('[.','[0.').replace(',.',',0.').replace('-.','-0.'))
def hy(s):
  for (a,p),(b,q) in zip(H,H[1:]):
    if s<=b:return p+(q-p)*max(0,(s-a)/(b-a))
  return H[-1][1]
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
flatn=lambda g,d=1:[round(v,d) for q in g for v in q]
# ---- the ground: survey every 50 m, the gaps filled in from their neighbours
G=50;X0,X1,Z0,Z1=2550,7850,-6450,-450;ex={tuple(map(int,k.split(','))):v for k,v in json.load(open(S+'elev.json')).items() if v is not None}
gx0,gx1,gz0,gz1=X0//G,X1//G,Z0//G,Z1//G;NX,NZ=gx1-gx0+1,gz1-gz0+1;g=[[ex.get((gx0+i,gz0+j)) for i in range(NX)] for j in range(NZ)]
known=[[v is not None for v in r] for r in g];g=[[2.6 if v is None else v for v in r] for r in g]
for _ in range(60):
  n=[r[:] for r in g]
  for j in range(NZ):
    for i in range(NX):
      if not known[j][i]:
        q=[g[b][a] for a,b in((i-1,j),(i+1,j),(i,j-1),(i,j+1)) if 0<=a<NX and 0<=b<NZ];n[j][i]=sum(q)/len(q)*.96+2.6*.04
  g=n
def ground(x,z):
  u=max(0,min(NX-1.001,x/G-gx0));v=max(0,min(NZ-1.001,z/G-gz0));i,j=int(u),int(v);u-=i;v-=j
  return (g[j][i]*(1-u)+g[j][i+1]*u)*(1-v)+(g[j+1][i]*(1-u)+g[j+1][i+1]*u)*v
# ---- water: the coast as a wall on a grid of 8 m, water on the right hand of every piece of coast
W=8;MX,MZ=(X1-X0)//W,(Z1-Z0)//W;wall=bytearray(MX*MZ);seed={};park=E('park')
cel=lambda x,z:(int((x-X0)//W),int((z-Z0)//W));ok=lambda a,b:0<=a<MX and 0<=b<MZ
for e in park:
  if e.get('tags',{}).get('natural')!='coastline':continue
  p=[P(v) for v in e['geometry']]
  for a,b in zip(p,p[1:]):
    L=math.dist(a,b)
    if L<.01:continue
    n=int(L/3)+1
    for k in range(n+1):
      x=a[0]+(b[0]-a[0])*k/n;z=a[1]+(b[1]-a[1])*k/n;i,j=cel(x,z)
      if ok(i,j):wall[j*MX+i]=1
      if i+1<MX and ok(i+1,j) and k%2:pass
    m=((a[0]+b[0])/2,(a[1]+b[1])/2);r=(-(b[1]-a[1])/L,(b[0]-a[0])/L)
    for sg in(1,-1):
      i,j=cel(m[0]+r[0]*sg*14,m[1]+r[1]*sg*14)
      if ok(i,j):seed.setdefault((i,j),0);seed[i,j]+=sg*min(L,40)
sea=bytearray(MX*MZ);comp=[-1]*(MX*MZ);wc=[]
for j in range(MZ):
  for i in range(MX):
    k=j*MX+i
    if comp[k]>=0 or wall[k]:continue
    c=len(wc);comp[k]=c;st=[(i,j)];cells=[];vote=0
    while st:
      a,b=st.pop();cells.append(b*MX+a);vote+=seed.get((a,b),0)
      for u,v in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
        if ok(u,v) and comp[v*MX+u]<0 and not wall[v*MX+u]:comp[v*MX+u]=c;st.append((u,v))
    wc.append((vote,len(cells)))
    if vote>0:
      for q in cells:sea[q]=1
print('water parts',[w for w in wc if w[1]>800])
def rings(e):
  if e['type']=='way':return[[P(v) for v in e['geometry']]]
  L=[[P(v) for v in m['geometry'] if v] for m in e.get('members',[]) if m['role']=='outer' and len([v for v in m.get('geometry',[]) if v])>1];o=[]
  while L:
    r=L.pop(0)
    while True:
      b=min(((math.dist(r[-1],q[i]),j,i) for j,q in enumerate(L) for i in(0,-1)),default=None)
      if not b or b[0]>5:break
      q=L.pop(b[1]);r+=q if b[2]==0 else q[::-1]
    o.append(r)
  return o
def fill(p,f):
  zs=[q[1] for q in p]
  for j in range(max(0,int((min(zs)-Z0)//W)),min(MZ-1,int((max(zs)-Z0)//W))+1):
    z=Z0+(j+.5)*W;xs=sorted((b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0] for a,b in zip(p[-1:]+p[:-1],p) if (a[1]>z)!=(b[1]>z))
    for a,b in zip(xs[::2],xs[1::2]):
      for i in range(max(0,math.ceil((a-X0)/W-.5)),min(MX-1,math.floor((b-X0)/W-.5))+1):f(j*MX+i)
def wetset(k):sea[k]=1
marsh=0
for e in park:
  t=e.get('tags',{})
  if t.get('natural')=='water':
    for r in rings(e):
      if len(r)>4 and abs(area(r))>500:fill(r,wetset)
  elif t.get('waterway') in('stream','river','canal','ditch','drain') and t.get('tunnel') in(None,'no') and e['type']=='way':
    w={'river':14,'canal':8}.get(t['waterway'],4)
    for q in dense([P(v) for v in e['geometry']],4):
      i,j=cel(*q)
      if ok(i,j) and w>=8 or ok(i,j) and off(q)>18:sea[j*MX+i]=1
wet=lambda p:(lambda i,j:ok(i,j) and sea[j*MX+i]==1)(*cel(*p))
# the coast cells themselves are half and half: water when most neighbours are
for j in range(1,MZ-1):
  for i in range(1,MX-1):
    k=j*MX+i
    if wall[k] and sum(sea[k+d] for d in(-1,1,-MX,MX,MX+1,MX-1,-MX+1,-MX-1))>4:sea[k]=1
# ---- roads. Heights: 0 = on the ground; a bridge gets a height of its own, with ramps up to it
KEEP=('motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','service','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link');WID=dict(motorway=12.6,trunk=11,motorway_link=6.6,trunk_link=6.4,primary=13,primary_link=6.5,secondary=12,secondary_link=6.5,tertiary=10,service=5)
rd={}
for e in E('road'):
  t=e.get('tags',{})
  if e['type']=='way' and t.get('highway') in KEEP and t.get('tunnel') in(None,'no') and not float(t.get('layer',0) or 0)<0 and t.get('service') not in('parking_aisle','drive-through','driveway'):
    p=[P(v) for v in e['geometry']]
    if min(far(v) for v in p[::3]+[p[-1]])<(1300 if t['highway'][:4] in('moto','trun') else 700 if t['highway']!='service' else 260):rd[e['id']]=(t,p)
key=lambda v:(round(v[0],1),round(v[1],1));up={};adj=collections.defaultdict(list);hw=lambda t:t['highway'][:4] in('moto','trun')
for t,p in rd.values():
  br=t.get('bridge') not in(None,'no')
  for a,b in zip(p,p[1:]):d=math.dist(a,b);adj[key(a)].append((key(b),d));adj[key(b)].append((key(a),d))
  if br:
    y0,y1=ground(*p[0]),ground(*p[-1]);cross=[hy(loc(q,1)[0]) for q in dense(p,3) if off(q,1)<5];over=any(wet(q) for q in dense(p,4));lay=max(1,float(t.get('layer',1) or 1));L=0;T_=sum(math.dist(a,b) for a,b in zip(p,p[1:]))
    for i,v in enumerate(p):
      if i:L+=math.dist(p[i-1],v)
      n=y0+(y1-y0)*L/T_;h=n+(6.2*lay if hw(t) else 0 if over and not cross else 0 if cross else 5.6)
      if cross:h=max(h,max(cross)+5.35)
      if over:h=max(h,2.9)
      up[key(v)]=max(up.get(key(v),-9),h)
q=[(-h,k) for k,h in up.items()];heapq.heapify(q)
while q:
  h,k=heapq.heappop(q);h=-h
  if h<up[k]-1e-6:continue
  for n,d in adj[k]:
    v=h-d*.05
    if v>max(up.get(n,-9),ground(*n)+.15)+.01:up[n]=v;heapq.heappush(q,(-v,n))
roads=[]
for t,p in rd.values():
  w=WID.get(t['highway'],8.6);hs=[max(0,up.get(key(v),-9)-ground(*v)) for v in p]
  if t.get('lanes','').isdigit():w=max(w,int(t['lanes'])*3.5+(2.4 if hw(t) else 1.2))
  br=t.get('bridge') not in(None,'no');o=[]
  for (a,ha),(b,hb) in zip(zip(p,hs),list(zip(p,hs))[1:]):
    n=max(1,math.ceil(math.dist(a,b)/8))
    ya,yb=ground(*a)+ha,ground(*b)+hb
    for k in range(n):x,z,y=a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,ya+(yb-ya)*k/n;o.append((x,z,y-ground(x,z) if ha or hb or br else 0,y))
  o.append((*p[-1],hs[-1],ground(*p[-1])+hs[-1]))
  runs=[[]]
  for v in o:
    # a street on the ground ends at the railway fence
    if not br and v[2]<2.5 and off(v[:2],1)<6.5 and not(3985<loc(v[:2],1)[0]<4134) and not(hy(loc(v[:2],1)[0])>6):
      if runs[-1]:runs.append([])
      continue
    runs[-1].append(v)
  for u in runs:
    if len(u)<2:continue
    lift=br or max(v[2] for v in u)>1
    m=[u[0]]
    for i in range(1,len(u)-1):
      a,b,c=m[-1],u[i],u[i+1];L=math.dist(a[:2],c[:2]) or 1
      if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L>.2 or math.dist(a[:2],b[:2])>(14 if lift else 30) or abs(b[3]-(a[3]+(c[3]-a[3])*math.dist(a[:2],b[:2])/L))>.12:m.append(b)
    m.append(u[-1])
    # [width, 1 = a deck, x, z, height above the ground (0) or height of the deck itself, ...]
    roads.append([round(w,1),(2 if br else 1) if lift else 0]+[round(v,2 if n==2 else 1) for q_ in m for n,v in enumerate((q_[0],q_[1],q_[3] if lift else 0))])
# ---- the other tracks: the yard at Orient Heights and the tails behind Wonderland
rails=[]
for e in E('rail'):
  t=e.get('tags',{})
  if e['type']!='way' or t.get('railway')!='subway' or t.get('service')=='crossover' or t.get('tunnel') not in(None,'no'):continue
  run=[]
  def flush():
    global run
    if len(run)>1 and math.dist(run[0],run[-1])>5:
      m=[run[0]]
      for i in range(1,len(run)-1):
        a,b,c=m[-1],run[i],run[i+1];L=math.dist(a,c) or 1
        if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L>.05 or math.dist(a,b)>30:m.append(b)
      m.append(run[-1]);rails.append(flatn(m,2))
    run=[]
  for v in dense([P(q) for q in e['geometry']],5):
    l=loc(v,3)
    if l and(l[0]<3100 or l[0]<9630 and min(abs(l[1]),abs(l[1]+sep(l[0])))<.9):flush();continue
    run.append(v)
  flush()
yard=[(r[i],r[i+1]) for r in rails for i in range(0,len(r),2)]
# ---- what covers the ground: 1 grass 2 asphalt 3 sand 4 marsh 5 sports ground 6 concrete 7 dirt and gravel 8 wood
KIND=dict(park=1,garden=1,playground=1,golf_course=1,dog_park=1,pitch=5,track=5,grass=1,meadow=1,recreation_ground=1,village_green=1,cemetery=1,parking=2,beach=3,sand=3,wetland=4,scrub=8,wood=8,forest=8,grassland=1,apron=6,brownfield=7,construction=7,railway=7,industrial=7,helipad=6,taxiway=6,runway=2,shoal=3,mud=4);land=[];air=[];tn=[]
for e in park:
  t=e.get('tags',{})
  if e['type']=='node':
    if t.get('natural')=='tree':tn.append(P(e))
    continue
  k=next((KIND[t[a]] for a in('amenity','leisure','natural','landuse','aeroway') if t.get(a) in KIND),0)
  if not k or t.get('parking') in('underground','multi-storey'):continue
  if t.get('aeroway') in('runway','taxiway') and t.get('area')!='yes':
    w=float(re.match(r'[\d.]+',t.get('width','')).group()) if re.match(r'[\d.]+',t.get('width','')) else 46 if t['aeroway']=='runway' else 24;air.append([w,1 if t['aeroway']=='runway' else 0]+flatn([P(v) for v in e['geometry']]));continue
  for r in rings(e):
    r=simp(r,1)
    if len(r)>4 and math.dist(r[0],r[-1])<5:r=r[:-1]
    if len(r)>2 and abs(area(r))>120 and min(far(q) for q in r)<1500:land.append((k,abs(area(r)),r,t.get('name','')))
land.sort(key=lambda v:(v[0] in(2,5,6),-v[1]))
# ---- buildings: wooden houses and three-deckers (js/rlx/houses.js), and everything bigger
own=[];houses=[];big=[];num=lambda x:(float(re.match(r'[\d.]+',str(x)).group()) if re.match(r'[\d.]+',str(x)) else 0);seen=set()
TALL=[(8790,8935,10,75,700,44,1),(8640,8800,60,190,900,30,1),(9080,9360,14,140,900,22.5,1),(9360,9520,16,120,900,20,3),(9520,9660,30,190,900,21.5,1),(9640,9900,30,220,900,21,3),(9290,9345,20,90,5000,24,1)]
NAMED={'Economy Parking':(3,10.5),'Porrazzo Skating Rink':(1,9),'East Boston Branch Library':(3,7),'Boston Air Traffic Control Tower':(3,87),'Massachusetts State Police Troop':(1,11)}
for f in('bld1','bld2','bld3'):
  for e in E(f):
    if e['id'] in seen:continue
    seen.add(e['id']);t=e['tags']
    if t['building'] in('roof','train_station','carport','bridge') or float(t.get('layer',0) or 0)<0:continue
    for r in rings(e):
      if len(r)<4:continue
      r=simp(r,.45)[:-1]
      if len(r)<3:continue
      a=area(r);c=(sum(q[0] for q in r)/len(r),sum(q[1] for q in r)/len(r));d=far(c)
      if abs(a)<14 or d>1500 or wet(c) and abs(a)<900:continue
      if a<0:r.reverse()
      a=abs(a);lv=num(t.get('building:levels',0));h=num(t['height']) if 'height' in t else lv*3.2+1 if lv else 0
      ds=min((off(q,2) for q in dense(r+[r[0]],5)),default=999);
      if ds<4.4:print('on the line',t.get('name'),t['building'],[round(v) for v in loc(c)],round(a));continue
      s=loc(c) or(0,0)
      if a<310 and h<13.5 and t['building'] in('yes','house','residential','detached','apartments','garage','semidetached_house','shed','terrace','construction'):
        if d>900 or a<30 and d>250:continue
        x0,x1,z0,z1=min(q[0] for q in r),max(q[0] for q in r),min(q[1] for q in r),max(q[1] for q in r)
        if a<42:k,h=3,2.9
        else:
          dk=a>88 and (random.random()<(.62 if s[0]<5700 else .30));k=0 if dk else 1;h=h if 5<h<13 else random.uniform(9.6,10.6) if dk else random.uniform(6.2,8.6)
        houses.append([k,round(h,1)]+flatn(r));continue
      if t.get('name','').startswith('MBTA Wonderland Garage'):continue
      nm=next((v for n,v in NAMED.items() if t.get('name','').startswith(n)),None);m=t.get('building:material','')
      # Wonderland and Revere Beach, set by hand from Google's 3D view: the new white blocks, the hotel, the old towers
      for(sa,sb,la,lb,am,H_,S_)in TALL:
        if s and sa<s[0]<sb and la<s[1]<lb and a>am:nm=(S_,H_+random.uniform(-.8,.8));break
      if not h:h=random.uniform(6.5,9.5) if a>1200 else random.uniform(8,11)
      st=1 if 'brick' in m or h<13 else random.choice([1,1,3,3]) if h>20 else random.choice([0,1,1,3])
      if nm:st,h=nm
      if d>700 and h<9 and a<900:continue
      own.append([st,round(h,1),0]+flatn(r))
      if ds<75 and(a>700 or h>16):big.append((round(s[0]),round(s[1]),round(ds),round(a),h,t.get('name','')))
print('big ones by the track');[print(' ',*b) for b in sorted(big)]
# ---- trees: those on the map, the woods, and the wild strip beside the rails (seen in Google's 3D view)
cell=collections.defaultdict(list)
def put(x0,x1,z0,z1):
  for i in range(int(x0//40),int(x1//40)+1):
    for j in range(int(z0//40),int(z1//40)+1):cell[i,j].append((x0,x1,z0,z1))
def solid(r,m):
  if len(r)<9:
    x,z=[q[0] for q in r],[q[1] for q in r];put(min(x)-m,max(x)+m,min(z)-m,max(z)+m)
  else:
    for q in dense(r+[r[0]],5):put(q[0]-m-1,q[0]+m+1,q[1]-m-1,q[1]+m+1)
for b in own:solid([(b[i],b[i+1]) for i in range(3,len(b),2)],2.4)
for b in houses:solid([(b[i],b[i+1]) for i in range(2,len(b),2)],1.6)
for r in roads:
  for v in dense([(r[i],r[i+1]) for i in range(2,len(r),3)],7):h=r[0]/2+2.4;put(v[0]-h,v[0]+h,v[1]-h,v[1]+h)
for v in yard:put(v[0]-5,v[0]+5,v[1]-5,v[1]+5)
lots=[(min(q[0] for q in r),max(q[0] for q in r),min(q[1] for q in r),max(q[1] for q in r),r) for k,a,r,n in land if k in(2,3,4,5,6,7)]
hard=[q for q,v in zip(lots,[v for v in land if v[0] in(2,3,4,5,6,7)]) if v[0] in(2,5,6)]
free=lambda x,z:not any(q[0]<x<q[1] and q[2]<z<q[3] for q in cell[int(x//40),int(z//40)]) and not wet((x,z)) and not any(q[0]<x<q[1] and q[2]<z<q[3] and inside((x,z),q[4]) for q in lots)
plat=lambda s:any(abs(s-m)<56 for m in(3501,4365,6110,6883,7702,8908,9548))
trees=[]
def tree(x,z,s,m=5.2):
  o=off((x,z),3)
  if o<m or o<9 and plat(loc((x,z),3)[0]):return
  if free(x,z):trees.append([round(x,1),round(z,1),round(s,2)]);put(x-1.6,x+1.6,z-1.6,z+1.6)
for q in tn:
  if far(q)<700:tree(*q,random.uniform(.6,1.05))
# brush grows into everything that is not built on, right down to the stones
def wild(x,z,l):
  o=off((x,z),2);s=random.uniform(.30,.55) if o<8.5 or random.random()<.45 else random.uniform(.7,1.3)
  if o<4.6 or plat(loc((x,z),2)[0]) and o<11 or wet((x,z)):return
  if any(q[0]<x<q[1] and q[2]<z<q[3] for q in cell[int(x//40),int(z//40)]) or any(q[0]<x<q[1] and q[2]<z<q[3] and inside((x,z),q[4]) for q in hard):return
  trees.append([round(x,1),round(z,1),round(s,2)]);h=1.0 if s<.6 else 1.9;put(x-h,x+h,z-h,z+h)
# [from, to, nearest, furthest (metres right of the track; left is negative), how many per 100 m]
WILD=[[3560,3700,9,13,9],[3620,3850,-26,-12,16],[4150,4290,7,14,14],[4400,4990,-36,-9,42],[4420,4700,7,12,12],[4780,4990,7,20,18],[5070,5330,-22,-9,24],[5070,5330,7,24,26],[5330,5610,-14,-9,11],[5330,5610,6.5,13,16],[5620,5890,-16,-9,12],[5620,5980,6.5,12,12],[6300,6530,-17,-10,14],[6560,6840,-24,-9,26],[6560,6840,7,24,26],[6930,7340,-60,-9,58],[6930,7340,7,34,34],[7340,7590,-22,-9,14],[7900,8010,-55,-9,40],[8050,8420,-30,-9,24],[8050,8250,7,16,12],[8420,8800,-14,-9,8],[9080,9400,-13,-9,6],[9560,9640,-40,-9,16]]
for a,b,p,q,n in WILD:
  for _ in range(int((b-a)/100*n*2.6)):
    s=random.uniform(a,b);l=random.uniform(p,q);k=int(s/STEP);u,v=C[k],C[min(N-1,k+1)];L=math.dist(u,v) or 1;x=u[0]-(v[1]-u[1])/L*l;z=u[1]+(v[0]-u[0])/L*l;wild(x,z,abs(l))
for k,a,r,n in land:
  if k!=8 and 'emeter' not in n:continue
  x0,x1,z0,z1=min(q[0] for q in r),max(q[0] for q in r),min(q[1] for q in r),max(q[1] for q in r)
  for _ in range(int(min(500,(x1-x0)*(z1-z0)/(60 if k==8 else 170)))):
    p=(random.uniform(x0,x1),random.uniform(z0,z1))
    if inside(p,r) and far(p)<650:tree(*p,random.uniform(.6,1.25))
for _ in range(9000):
  if len(trees)>=6400:break
  k=random.randrange(A,N-1);l=random.choice((-1,1))*(14+300*random.random()**1.3);u,v=C[k],C[k+1];L=math.dist(u,v) or 1;tree(u[0]-(v[1]-u[1])/L*l,u[1]+(v[0]-u[0])/L*l,random.uniform(.5,1.1),9)
# ---- fences and the like are made in js/blue. Everything into one file
bits=bytearray((MX*MZ+7)//8)
for k in range(MX*MZ):
  if sea[k]:bits[k>>3]|=1<<(k&7)
d=dict(elev=dict(x=gx0*G,z=gz0*G,g=G,nx=NX,nz=NZ,v=[round(v*10) for r in g for v in r]),sea=dict(x=X0,z=Z0,w=W,nx=MX,nz=MZ,b=base64.b64encode(bytes(bits)).decode()),roads=roads,rails=rails,land=[[k]+flatn(r) for k,a,r,n in land],air=air,own=own,houses=houses,trees=trees)
out=D+'/blueland.json';json.dump(d,open(out,'w'),separators=(',',':'))
print('roads',len(roads),'decks',sum(r[1]>0 for r in roads),'rails',len(rails),'land',collections.Counter(v[0] for v in land),'air',len(air),'own',len(own),'houses',len(houses),collections.Counter(h[0] for h in houses),'trees',len(trees),'KB',os.path.getsize(out)//1000)
print('ground minus rail',[(s,round(ground(*C[s//4])-hy(s),1)) for s in range(3200,9640,240)])
