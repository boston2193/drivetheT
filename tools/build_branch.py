"""Makes the two files the Red Line needs for its way to Ashmont out of the map pack:
  data/ashway.json   the track itself (read while the page loads, so it is small)
  data/ashmont.json  what stands beside it (read during the ride)
Usage: python3 -I build_branch.py <folder with ashmont.json and braintree.json>
s = metres on the southbound track, x and z as everywhere on the Red Line, heights = metres above the harbour.
Map data (c) OpenStreetMap contributors and Overture Maps; heights: US Geological Survey."""
import json,math,os,sys,collections
S=sys.argv[1]+'/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')
d=json.load(open(S+'ashmont.json'));b=json.load(open(S+'braintree.json'));old=json.load(open(D+'/rlx.json'))
S0=d['s0'];c=d['c'];P=[(c[i],c[i+1]) for i in range(0,len(c),2)]
Z0,Z1,X0,X1=5400,9000,100,2350;FLAT=2.18;SEAM=5530
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
R1=lambda v:round(v,1);R2=lambda v:round(v,2)
# ---- the track goes on straight behind the last platform
while len(P)<(19160-S0)//4+2:P.append((2*P[-1][0]-P[-2][0],2*P[-1][1]-P[-2][1]))
grid=collections.defaultdict(list)
for i,p in enumerate(P):grid[int(p[0]//60),int(p[1]//60)].append(i)
def loc(p,R=6):
  B=1e18;k=None;a,q=int(p[0]//60),int(p[1]//60)
  for r in range(R+1):
    for u in range(a-r,a+r+1):
      for v in range(q-r,q+r+1):
        if max(abs(u-a),abs(v-q))==r:
          for i in grid.get((u,v),()):
            e=(P[i][0]-p[0])**2+(P[i][1]-p[1])**2
            if e<B:B=e;k=i
    if k is not None and B<(r*60)**2:break
  if k is None:return None
  a=P[max(0,k-1)];e=P[min(len(P)-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-P[k][0],p[1]-P[k][1];return S0+k*4+dx*tx+dz*tz,-dx*tz+dz*tx
def lerp(L,s):
  if s<=L[0][0]:return L[0][1]
  for (a,p),(e,q) in zip(L,L[1:]):
    if s<=e:return p+(q-p)*(s-a)/(e-a)
  return L[-1][1]
# ---- rail heights: the survey, with the streets under the bridges taken out and the tunnel put in
BR=[[16115,16133,2.8],[16456,16492,3.7],[16745,16770,5.7],[16834,16878,6.9],[17192,17230,4.8]]
inb=lambda s,m=0:any(a-m<=s<=e+m for a,e,_ in BR)
G=[(s,y) for s,y in d['y_ground_at_track'] if s>=15310 and s<17440 and not inb(s,6) and not 15310<s<15340]
H=[(15000,2.9),(15170,2.9),(15310,4.1)]+[(s,y) for s,y in G if s>15330]+[(17460,9.3),(17500,9.35),(17600,10.6),(17700,11.8),(17800,12.45),(17880,12.6),(18040,12.6),(18200,11.4),(18320,11.05),(18400,11.2),(18500,12.4),(18600,14.0),(18700,15.6),(18800,16.8),(18850,17.05),(19400,17.05)]
step=8;h=[lerp(H,s) for s in range(15000,19168,step)]
def smooth(a,n):
  for _ in range(n):a=[a[0]]+[(a[i-1]+2*a[i]+a[i+1])/4 for i in range(1,len(a)-1)]+[a[-1]]
  return a
h=smooth(h,10)
g=max(abs(q-p)/step for p,q in zip(h,h[1:]));print('steepest %.1f %%'%(g*100))
sep=[]
for s in range(15000,19168,step):
  v=lerp(d['sep'],s)
  if s>15300 and s<15560:v=max(v,4.1)
  v=max(v,4.0)
  if s>17440:v=4+.4*ss(17440,17500,s)
  if s>17800:v=4.4+.3*ss(17820,17890,s)-.3*ss(18025,18095,s)
  sep.append(v)
sep=smooth(sep,2)
i0=(15000-S0)//4
json.dump({'s0':15000,'step':4,'c':[R2(v) for p in P[i0:] for v in p],'hs':step,'h':[R2(v) for v in h],'sep':[R2(v) for v in sep]},open(D+'/ashway.json','w'),separators=(',',':'))
rail=lambda s:lerp([(15000+i*step,v) for i,v in enumerate(h)],s)
# ---- the shape of the ground across the line, every 10 m
OFF=d['ground']['off'];ev=d['ground']['every'];rows=d['ground']['h'];order=sorted(range(13),key=lambda i:OFF[i])
def row(s):
  k=max(0,min(len(rows)-2,(s-S0)/ev));i=min(int(k),len(rows)-2);
  # never a sample from under a bridge
  a,e=i,i+1
  while inb(S0+a*ev,1):a-=1
  while inb(S0+e*ev,1):e+=1
  t=(s-S0-a*ev)/((e-a)*ev);return [rows[a][j]*(1-t)+rows[e][j]*t for j in order]
rz=lambda z:ss(Z0+10,SEAM,z)
def pz(s):i=min(len(P)-1,int((s-S0)//4));return P[i][1]
SEC=[]
for s in range(15140,19170,10):
  q=row(min(s,18990));k=rz(pz(s));q=[FLAT+(v-FLAT)*k for v in q]
  if s>18830:# the open cut of the last station goes on behind it
    q=[v for v in q]
  SEC.append([R1(v) for v in q])
# ---- the land further out: every survey point there is, spread over a grid of 50 m
pts=[]
for info,L in((d['ownInfo'],d['own']),(d['houseInfo'],d['houses'])):
  for q,o in zip(info,L):
    if q[7]:pts.append((o[-2],o[-1],q[7]))
for r in d['roads']:
  if r[1]==0:
    for i in range(2,len(r),3):pts.append((r[i],r[i+1],r[i+2]))
for i,s in enumerate(range(15140,18990,20)):
  q=row(s);k=(s-S0)//4;a,e=P[k-1],P[k+1];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l
  for o,v in((-120,q[0]),(-60,q[1]),(60,q[-2]),(120,q[-1])):pts.append((P[k][0]-tz*o,P[k][1]+tx*o,v))
W=50;NX,NZ=(X1-X0)//W+1,(Z1-Z0)//W+1;cell=collections.defaultdict(list)
for p in pts:cell[int(p[0]//100),int(p[1]//100)].append(p)
E=[]
for j in range(NZ):
  for i in range(NX):
    x,z=X0+i*W,Z0+j*W;n=w=0
    for r in(1,3,6):
      for u in range(int(x//100)-r,int(x//100)+r+1):
        for v in range(int(z//100)-r,int(z//100)+r+1):
          for p in cell.get((u,v),()):k=1/((p[0]-x)**2+(p[1]-z)**2+300)**1.5;n+=p[2]*k;w+=k
      if w:break
    v=n/w if w else 4;e=min(x-X0,X1-x,Z1-z)/250# at the rim it runs out into the flat land of the city
    E.append(round((FLAT+(v-FLAT)*rz(z)*max(0,min(1,e)))*10))
# ---- water: Savin Hill Cove
water=[[R1(v) for v in w] for w in d['water'][:1]]
# ---- roads: 0 = lies on the ground, 1 = a deck with heights
def clip(r):# only what lies south of the seam
  o=[];run=None;q=[tuple(r[i:i+3]) for i in range(2,len(r),3)]
  for a,e in zip(q,q[1:]):
    A,E=a[1]>=Z0,e[1]>=Z0
    if not A and not E:run=None;continue
    t=(Z0-a[1])/(e[1]-a[1]) if A!=E else 0;m=tuple(a[k]+(e[k]-a[k])*t for k in range(3))
    p,n=(m if not A else a),(m if not E else e)
    if run is None:run=[p];o.append(run)
    run.append(n)
    if not E:run=None
  return o
roads=[];names=[]
for r,n in zip(d['roads'],d['roadNames']):
  for q in clip(r):
    if min(v[1] for v in q)>Z1-60 or not any(X0+40<v[0]<X1-40 for v in q):continue
    q=[v for v in q if X0+20<v[0]<X1-20 and v[1]<Z1-20]
    if len(q)<2:continue
    fast='Pulaski' in n or 'HOV' in n;k=1 if r[1]==1 else 0
    if n=='Southeast Expressway HOV Lane':continue
    if fast:k=2;q=[(x,z,2.48+(max(y,2.6)-2.48)*rz(z)) for x,z,y in q]
    if fast:# far from the line some heights come from the street below the viaduct
      L=[(loc(v[:2],20) or (0,0))[1] for v in q];q=[v for v,l in zip(q,L) if l>-480 or v[2]>6]
    if len(q)<2:continue
    if n=='Savin Hill Avenue' and r[1]==1:k=1
    if k==1:# measured heights of the ground below the bridge: the street itself crosses 5.7 m above the rails
      q=[(v[0],v[1],10.1 if 0<i<len(q)-1 else v[2]) for i,v in enumerate(q)];q.insert(1,(q[0][0]*.45+q[1][0]*.55,q[0][1]*.45+q[1][1]*.55,10.1))
    roads.append([16.2 if fast else r[0],k]+[R1(v) for p in q for v in p]);names.append(n)
# ---- the tracks beside ours: the Braintree pair and the single track of the commuter rail between it and us
bc=b['c'];BP=[(bc[i],bc[i+1]) for i in range(0,len(bc),2)];gy=[(s,y) for s,y in b['y_ground_at_track'] if not 16105<s<16143 and not 16530<s<16590]
def side(o):
  L=[]
  for i in range((15180-14200)//4,(18100-14200)//4,2):
    a,e=BP[i-1],BP[i+1];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;s=b['s0']+i*4;v=o(s);x,z=BP[i][0]-tz*v,BP[i][1]+tx*v
    if z<Z0-20 or x>X1-60:continue
    k=rz(z);y=lerp(gy,s);L+=[R2(x),R2(z),R2(2.9+(y-2.9)*k)]
  return L
def gap(s):# half way between the Braintree track and our northbound one, for as long as they lie side by side
  i=int((s-b['s0'])//4);q=loc(BP[min(i,len(BP)-1)]);
  if not q or q[0]>16380:return gap.last
  gap.last=(-lerp(d['sep'],q[0])-q[1])/2;return gap.last
gap.last=5
gl=[];[gl.append((s,gap(s))) for s in range(15180,18100,8)];gv=smooth([v for _,v in gl],8);gl=[(s,v) for (s,_),v in zip(gl,gv)]
rails=[[0]+side(lambda s:lerp(gl,s))]# (the two to Braintree are data/brtway.json, tools/build_braintree.py)
# ---- buildings south of the seam, without the stations: those are built by hand
seen=[(o[3],o[4]) for o in old['own']]+[(o[2],o[3]) for o in old['houses']]
area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def keep(o,i0):
  p=[(o[i],o[i+1]) for i in range(i0,len(o),2)];x=sum(v[0] for v in p)/len(p);z=sum(v[1] for v in p)/len(p)
  if min(v[1] for v in p)<5410 or z>Z1-120 or not X0+80<x<X1-80 or area(p)<14:return False
  if any(abs(v[0]-x)<4 and abs(v[1]-z)<4 for v in seen):return False
  q=[loc(v) for v in p];
  for v in q:
    if v and 15180<v[0]<17460 and -max(4,lerp(sep_,v[0]))-2.8<v[1]<2.8:print('on the track:',[round(t,1) for t in v],o[:3]);return False
  # nothing where a station stands
  if any(v and (15326<v[0]<15486 and -12<v[1]<4 or 16930<v[0]<17078 and -13<v[1]<9 or 18846<v[0]<19002 and -13<v[1]<24) for v in q):return False
  return True
sep_=[(15000+i*step,v) for i,v in enumerate(sep)]
# every outline runs the same way round as in data/rlx.json
def turn(q):
  P=list(zip(q[::2],q[1::2]));a=sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P)));return [v for p in (P if a>0 else P[::-1]) for v in p]
own=[[*o[:3],*[R1(v) for v in turn(o[3:])]] for o,q in zip(d['own'],d['ownInfo']) if q[4]!='train_station' and keep(o,3)]
houses=[]
for o in d['houses']:
  if keep(o,2):
    p=loc((o[2],o[3]));
    if p and abs(p[1])>430 and o[0]==3:continue# sheds nobody sees
    houses.append([o[0],R1(o[1])]+[R1(v) for v in o[2:]])
named=[[q[3],q[0],q[1]] for q in d['ownInfo'] if q[3]];print(len(own),'big',len(houses),'houses',named[:60])
flat=[[f[0]]+[R1(v) for v in f[1:]] for f in d['flat'] if min(f[2::2])>5420]
wet=[[R1(v) for v in q] for q in d['things'].get('wetland',[])]
gx=lambda s:BP[(s-b['s0'])//4]
out=dict(source='Overture Maps and OpenStreetMap contributors (ODbL), USGS 3DEP',sec=dict(s0=15140,every=10,off=[OFF[i] for i in order],h=SEC),elev=dict(x=X0,z=Z0,g=W,nx=NX,nz=NZ,v=E),bridges=BR,gaps=[[R1(gx(16560)[0]),R1(gx(16560)[1]),27]],water=water,marsh=wet,roads=roads,rails=rails,own=own,houses=houses,flat=flat)
json.dump(out,open(D+'/ashmont.json','w'),separators=(',',':'))
for f in('ashway','ashmont'):print(f,os.path.getsize(D+'/'+f+'.json'))
for s in range(15000,19000,250):print(s,'rail %.2f sep %.2f'%(rail(s),lerp(sep_,s)),end=' | ')
print();print('commuter',[(s,R1(v)) for s,v in gl[::20]])
