"""Turns OpenStreetMap extracts + public elevation samples into data/cbranch.json (not beacon.json: ad blockers stop that name) (Beacon Street, Green Line C branch).
Usage: python3 build_beacon.py <folder with rail.json road.json bld.json misc.json elev.txt elev2.txt>
Everything is measured from the outbound track: s = metres along it, w = metres to its right (north is +)."""
import json,math,os,sys,bisect,collections,random
src=sys.argv[1];out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','cbranch.json')
L=lambda n:json.load(open(os.path.join(src,n)))['elements'];random.seed(5)
LAT0,LON0=42.3420,-71.1220;kx=111320*math.cos(math.radians(LAT0));ky=111080
P=lambda g:((g['lon']-LON0)*kx,-(g['lat']-LAT0)*ky)
rail={e['id']:e for e in L('rail.json')};roads=L('road.json');blds=L('bld.json');misc=L('misc.json')
def chain(ids,rev=False):
  o=[]
  for i in ids:
    p=[P(g) for g in rail[i]['geometry']];o+=p[1:] if o else p
  return o[::-1] if rev else o
OUT=chain([642293629,832397801,832397804,534629565]);IN=chain([642298876,832397805,832397802,642293628],True)
def cum(p):
  s=[0]
  for a,b in zip(p,p[1:]):s.append(s[-1]+math.dist(a,b))
  return s
def at(p,s,q):
  if q>s[-1]: # run on in a straight line past the last mapped point
    a,b=p[-4],p[-1];l=math.dist(a,b);return b[0]+(b[0]-a[0])/l*(q-s[-1]),b[1]+(b[1]-a[1])/l*(q-s[-1])
  i=max(0,min(len(s)-2,bisect.bisect(s,q)-1));t=(q-s[i])/((s[i+1]-s[i]) or 1);return p[i][0]+t*(p[i+1][0]-p[i][0]),p[i][1]+t*(p[i+1][1]-p[i][1])
so=cum(OUT);STEP=4;LEN=4124;END=LEN+240
def soft(q,sg=8):
  w=X=Z=0
  for j in range(-8,9):
    g=math.exp(-.5*(j/4)**2);a=at(OUT,so,max(0,q+j*sg/4));X+=a[0]*g;Z+=a[1]*g;w+=g
  return X/w,Z/w
C=[soft(k) for k in range(0,END+1,STEP)];N=len(C)
def fr(i):
  a=C[max(0,i-1)];b=C[min(N-1,i+1)];l=math.dist(a,b);tx,tz=(b[0]-a[0])/l,(b[1]-a[1])/l;return C[i],(-tz,tx),(tx,tz)
F=[fr(i) for i in range(N)]
def loc(p):
  b=1e18;k=0
  for i in range(0,N,5):
    d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
    if d<b:b=d;k=i
  for i in range(max(0,k-5),min(N,k+6)):
    d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
    if d<b:b=d;k=i
  c,r,t=F[k];dx,dz=p[0]-c[0],p[1]-c[1];return k*STEP+dx*t[0]+dz*t[1],dx*r[0]+dz*r[1]
def cross(poly,i,lim):
  c,r,t=F[i];o=[]
  for a,b in zip(poly,poly[1:]):
    da=(a[0]-c[0])*t[0]+(a[1]-c[1])*t[1];db=(b[0]-c[0])*t[0]+(b[1]-c[1])*t[1]
    if (da<=0)!=(db<=0):
      u=da/(da-db);w=(a[0]+u*(b[0]-a[0])-c[0])*r[0]+(a[1]+u*(b[1]-a[1])-c[1])*r[1]
      if abs(w)<lim:o.append(w)
  return o
def fill(v):
  k=[i for i,x in enumerate(v) if x is not None]
  for i in range(len(v)):
    if v[i] is None:
      j=bisect.bisect(k,i);a=k[max(0,j-1)];b=k[min(len(k)-1,j)];v[i]=v[a] if a==b else v[a]+(v[b]-v[a])*min(1,max(0,(i-a)/(b-a)))
  return v
def blur(v,sg):
  n=int(sg*3);g=[math.exp(-.5*(j/sg)**2) for j in range(-n,n+1)];o=[]
  for i in range(len(v)):
    a=b=0
    for j in range(-n,n+1):
      k=min(len(v)-1,max(0,i+j));a+=v[k]*g[j+n];b+=g[j+n]
    o.append(a/b)
  return o
# ---------- heights, from the elevation samples
E={};E2={}
for l in open(os.path.join(src,'elev.txt')):
  q=l.split()
  if len(q)==3:E.setdefault(int(q[1]),{})[int(q[0])]=float(q[2])
for l in open(os.path.join(src,'elev2.txt')):
  q=l.split()
  if len(q)==3:E2.setdefault(q[0][-1],{})[int(q[0][:-1])]=float(q[2])
def prof(d,sg=4):
  v=[None]*N
  for s,y in d.items():
    i=round(s/STEP)
    if i<N:v[i]=y
  return blur(fill(v),sg)
ground={s:y for s,y in E[0].items() if s<=275};top={s:y for s,y in E2['N'].items()};south={s:y for s,y in E2['S'].items()}
yN=prof({**ground,**top});yS=prof({**ground,**south})
track={s:y for s,y in E[0].items() if s>=385};track[330]=-2.3;track[275]=-4.2;track[0]=-5.5;yT=prof(track,5)
hN=prof(E[38],7);hS=prof(E[-38],7);fN=prof(E[110],8);fS=prof(E[-110],8)
# ---------- the two carriageways: middle of the lanes, lane count, and what is parked at the median side
bea=[(e['tags'],[P(g) for g in e['geometry']]) for e in roads if e['tags'].get('name')=='Beacon Street' and e['tags']['highway'] in('primary','secondary')]
cN=[None]*N;cS=[None]*N;lN=[2]*N;lS=[2]*N;dN=[0]*N;dS=[0]*N
for i in range(N):
  for t,p in bea:
    for w in cross(p,i,30):
      if t.get('oneway')!='yes':continue
      n=int(t.get('lanes','2'));d=1 if t.get('parking:left:orientation')=='diagonal' else 0
      if w>0:cN[i]=w;lN[i]=max(n,1);dN[i]=d
      else:cS[i]=w;lS[i]=max(n,1);dS[i]=d
cN=blur(fill(cN),4);cS=blur(fill(cS),4)
# ---------- building outlines: joined-up outer rings
def rings(e):
  if e['type']=='way':return[[P(g) for g in e['geometry']]] if e.get('geometry') else[]
  seg=[[P(g) for g in m['geometry']] for m in e.get('members',[]) if m.get('role')=='outer' and m.get('geometry')];o=[]
  while seg:
    r=seg.pop(0)
    while math.dist(r[0],r[-1])>.05:
      for k,q in enumerate(seg):
        if math.dist(q[0],r[-1])<.05:r+=q[1:];seg.pop(k);break
        if math.dist(q[-1],r[-1])<.05:r+=q[::-1][1:];seg.pop(k);break
      else:break
    if math.dist(r[0],r[-1])<.05 and len(r)>3:o.append(r[:-1])
  return o
area=lambda p:sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
num=lambda x:float(''.join(c for c in str(x).split(';')[0] if c in'0123456789.') or 0)
raw=[]
for e in blds:
  t=e['tags']
  if t.get('building') in(None,'roof','construction','no') or t.get('building:part'):continue
  for p in rings(e):
    A=area(p)
    if A<0:p=p[::-1]
    A=abs(A)
    if A<14:continue
    cx=sum(q[0] for q in p)/len(p);cz=sum(q[1] for q in p)/len(p);d=min((cx-c[0])**2+(cz-c[1])**2 for c in C[::6])**.5
    if d>240:continue
    raw.append((t,p,A,d))
print(len(raw),'buildings')
# walls shared between neighbours
key=lambda a,b:tuple(sorted([(round(a[0],1),round(a[1],1)),(round(b[0],1),round(b[1],1))]));cnt=collections.Counter(key(p[i],p[(i+1)%len(p)]) for _,p,_,_ in raw for i in range(len(p)))
FIX=[(2440, -41, 15), (3357, -28, 13), (2530, 28, 11), (2622, 26, 10), (2816, 33, 8), (2188, 19, 6), (2236, 21, 6), (883, -25, 6), (833, -22, 6), (2207, -46, 6), (2356, -37, 7), (2019, -32, 7), (1548, 30, 7), (1130, 31, 6)]
B=[];front=[]
for t,p,A,d in raw:
  q=[loc(a) for a in p] if d<95 else None;ty=t.get('building');lv=num(t.get('building:levels',0));h=num(t.get('height',0));name=t.get('name','');s=w=None
  if q:k=min(range(len(q)),key=lambda i:abs(q[i][1]));s=sum(a[0] for a in q)/len(q);w=q[k][1]
  row=q is not None and abs(w)<48
  shop=ty in('retail','commercial','supermarket')
  if not lv:
    if ty in('garage','garages','shed'):lv=1
    elif shop:lv=1 if A<2600 else 2
    elif ty in('house','detached','semidetached_house','residential','terrace') or(ty=='yes' and A<230 and not row):lv=2.5 if A<330 else 3
    elif row:lv=3 if A<330 or ty=='office' else 4
    elif ty=='apartments':lv=4 if A<1300 else 5
    else:lv=3
  # what is really there, seen in Street View, where the map has no floor count
  for n,l in(('S. S. Pierce',3),('Arcadian',4),('Ohabei',3),('Temple Beth',2),('Star Market',1),('Trader',2),('Bank of America',3),('All Saints',2),('Stanetsky',1),('Majestic',4),('Knickerbocker',4),('Stoneholm',6),('Chinese Christian',2)):
    if n in name:lv=l
  # floors counted from the low side, or simply wrong on the map: heights measured off Street View
  for S,W2,l in FIX:
    if s is not None and lv>=6 and abs(s-S)<9 and abs(w-W2)<3.5:lv=l
  # curved shopfronts are drawn with dozens of tiny edges on the map: keep corners, thin the rest to about 3.3 m so windows fit
  if ty in('retail','commercial','supermarket') and len(p)>30 and not any(cnt[key(p[i],p[(i+1)%len(p)])]>1 for i in range(len(p))):
    q=[]
    for i,a in enumerate(p):
      far=lambda u,v:math.hypot(u[0]-v[0],u[1]-v[1])
      if not q or far(a,p[(i+1)%len(p)])>3 or far(p[i-1],a)>3 or far(q[-1],a)>=3.3:q.append(a)
    p=q
  B.append(dict(t=ty,n=name,a=t.get('addr:housenumber','').split(';')[0],l=lv,h=round(h or 0,1),A=round(A),s=None if s is None else round(s,1),w=None if w is None else round(w,1),p=[round(c,2) for a in p for c in a],m=[i for i in range(len(p)) if cnt[key(p[i],p[(i+1)%len(p)])]>1]))
  if q and abs(w)<60:front.append((min(a[0] for a in q),max(a[0] for a in q),w,shop,q))
# ---------- kerbs: lanes, a bike lane and parking on the outside, pulled in where buildings stand close
near=[[None,None] for _ in range(N)]
for a,b,w,shop,q in front:
  for i in range(max(0,int(a/STEP)),min(N,int(b/STEP)+2)):
    k=0 if w>0 else 1;v=near[i][k];near[i][k]=abs(w) if v is None else min(v,abs(w))
nI=[];nO=[];sI=[];sO=[]
for i in range(N):
  h=lN[i]*1.62+.35 if lN[i]>1 else 2.9;a=cN[i]-h;b=cN[i]+h+3.6
  if near[i][0]:b=min(b,near[i][0]-3.4)
  nI.append(max(a,2.6));nO.append(max(b,cN[i]+h))
  h=lS[i]*1.62+.35 if lS[i]>1 else 2.9;a=-cS[i]-h;b=-cS[i]+h+3.6
  if near[i][1]:b=min(b,near[i][1]-3.4)
  sI.append(max(a,5.9));sO.append(max(b,-cS[i]+h))
nI,nO,sI,sO=[blur(v,3.2) for v in(nI,nO,sI,sO)]
# ---------- side streets, and where they cross the tracks
W={'primary':12,'secondary':11,'tertiary':10,'residential':8.4,'unclassified':8.4,'service':4.6,'tertiary_link':7};X=[];gaps=[]
for e in roads:
  t=e['tags'];ty=t.get('highway')
  if ty not in W or t.get('name')=='Beacon Street' or t.get('tunnel') or t.get('service') in('parking_aisle','drive-through'):continue
  p=[P(g) for g in e['geometry']]
  if min((a[0]-c[0])**2+(a[1]-c[1])**2 for a in p for c in C[::8])>230**2:continue
  q=[loc(a) for a in p];nm=t.get('name','');wd=11 if nm in('Harvard Street','Washington Street') else W[ty]
  X.append(dict(n=nm,w=wd,c=t.get('highway')=='service',p=[round(c,2) for a in p for c in a]))
  for a,b in zip(q,q[1:]):
    if (a[1]<=-1.5)!=(b[1]<=-1.5) and abs(a[0]-b[0])<60 and max(abs(a[1]),abs(b[1]))<60 and a[0]>340:
      u=(-1.5-a[1])/(b[1]-a[1]);gaps.append([round(a[0]+u*(b[0]-a[0]),1),wd+4,nm])
gaps.sort();G2=[]
for g in gaps:
  if G2 and g[0]-G2[-1][0]<13:
    if g[2] and not G2[-1][2]:G2[-1][2]=g[2]
    G2[-1][1]=max(G2[-1][1],g[1]+(g[0]-G2[-1][0]));continue
  G2.append(g)
# where side streets meet each outer kerb
mouths=[]
for x in X:
  p=[tuple(x['p'][i:i+2]) for i in range(0,len(x['p']),2)]
  for a,b in zip(p,p[1:]):
    qa,qb=loc(a),loc(b)
    if abs(qa[0]-qb[0])>90 or min(abs(qa[1]),abs(qb[1]))>60:continue
    for sg,O in((1,nO),(-1,sO)):
      i=min(N-1,max(0,round((qa[0]+qb[0])/2/STEP)));k=sg*(O[i]+2)
      if (qa[1]<=k)!=(qb[1]<=k):
        u=(k-qa[1])/(qb[1]-qa[1]);mouths.append([round(qa[0]+u*(qb[0]-qa[0]),1),sg,x['w'],x['n']])
mouths.sort()
# Cleveland Circle is one wide open junction (js/beacon/circle.js draws what is in it)
mouths=[m for m in mouths if m[0]<4201]+[[4238,-1,74,'Chestnut Hill Avenue'],[4238,1,74,'Chestnut Hill Avenue']]
# middles of the platforms (the map gives the spot where the front of the train stops, 30 m further on)
stops=[['St. Mary’s Street', 498, 498], ['Hawes Street', 856.2, 848.5], ['Saint Paul Street', 1305.8, 1309], ['Coolidge Corner', 1660, 1766], ['Summit Avenue', 2151.5, 2141.8], ['Brandon Hall', 2389.5, 2389.8], ['Washington Square', 2880.5, 2885.5], ['Tappan Street', 3194.8, 3194.8], ['Dean Road', 3542.5, 3547.3], ['Englewood Avenue', 3813.5, 3720.8], ['Cleveland Circle', 4100.5, 4100.5]]
trees=[]
for e in misc:
  if e['type']=='node' and e['tags'].get('natural')=='tree':
    a=P(e)
    if min((a[0]-c[0])**2+(a[1]-c[1])**2 for c in C[::6])<200**2:trees+=[round(a[0],1),round(a[1],1)]
parks=[]
for e in misc:
  if e['type']=='way' and e.get('geometry') and (e['tags'].get('leisure') in('park','garden','pitch','playground') or e['tags'].get('natural') in('wood','grassland')):
    p=[P(g) for g in e['geometry']]
    if min((a[0]-c[0])**2+(a[1]-c[1])**2 for a in p for c in C[::8])<220**2:parks.append(dict(t=e['tags'].get('leisure') or 'wood',p=[round(c,1) for a in p for c in a]))
shops=[]
for e in misc:
  t=e['tags'];k=t.get('shop') or t.get('amenity')
  if e['type']=='node' and (t.get('shop') or k in('restaurant','cafe','fast_food','bank','pharmacy','ice_cream','bar')):
    s,w=loc(P(e))
    if abs(w)<60:shops.append([round(s),round(w),k])
r2=lambda v:[round(x,2) for x in v]
D=dict(step=STEP,len=LEN,c=[round(c,2) for a in C for c in a],yT=r2(yT),yN=r2(yN),yS=r2(yS),hN=r2(hN),hS=r2(hS),fN=r2(fN),fS=r2(fS),nI=r2(nI),nO=r2(nO),sI=r2(sI),sO=r2(sO),lN=lN,lS=lS,dN=dN,dS=dS,stops=stops,gaps=G2,mouths=mouths,streets=X,trees=trees,parks=parks,shops=shops,b=B)
json.dump(D,open(out,'w'),separators=(',',':'));print(os.path.getsize(out)//1024,'KB',len(X),'streets',len(mouths),'mouths',len(trees)//2,'trees')
print('gaps',G2);
for i in range(80,N,50):print(i*STEP,'N',round(nI[i],1),round(nO[i],1),near[i][0],lN[i],dN[i],'S',round(sI[i],1),round(sO[i],1),near[i][1],lS[i],dS[i],'y',round(yT[i],1),round(yN[i],1),round(yS[i],1),round(hN[i],1),round(hS[i],1))
v=[(b['s'],b['w'],len(b['p'])//2,b['A']) for b in B if b['w'] and abs(b['w'])<30 and 640<b['s']<800];print('corner counts',v)
