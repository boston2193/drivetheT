"""Makes the files the Red Line needs for its way to Braintree out of the map pack:
  data/brtway.json   the two tracks (read only when the train goes to Braintree, and by the scenery at JFK/UMass)
  data/brt/0..7.json what stands beside them, in pieces of a mile (each read on the way there)
  data/brt/far.json  the shape of the land around it all
Usage: python3 -I build_braintree.py <folder with ashmont.json, braintree.json, brt_profile.csv and junction.json (the tracks at Columbia Junction)>
s = metres on the southbound Braintree track, counted on from Alewife. x and z as everywhere on the Red Line, heights = metres above the harbour.
Map data (c) OpenStreetMap contributors and Overture Maps; heights: US Geological Survey."""
import json,math,os,sys,collections,csv
S=sys.argv[1]+'/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')
b=json.load(open(S+'braintree.json'));am=json.load(open(S+'ashmont.json'));old=json.load(open(S+'junction.json'));w=json.load(open(D+'/world.json'));aw=json.load(open(D+'/ashway.json'))
R1=lambda v:round(v,1);R2=lambda v:round(v,2);R3=lambda v:round(v,3)
ss=lambda a,e,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(e-a))))
def lerp(L,s):
  if s<=L[0][0]:return L[0][1]
  lo,hi=0,len(L)-1
  if s>=L[hi][0]:return L[hi][1]
  while hi-lo>1:
    m=(lo+hi)//2
    if L[m][0]<=s:lo=m
    else:hi=m
  (a,p),(e,q)=L[lo],L[hi];return p+(q-p)*(s-a)/(e-a) if e>a else q
def smooth(a,n):
  for _ in range(n):a=[a[0]]+[(a[i-1]+2*a[i]+a[i+1])/4 for i in range(1,len(a)-1)]+[a[-1]]
  return a
def soften(P,sig):# as in js/track.js, with a width of its own at every point
  o=[]
  for i,p in enumerate(P):
    g=sig(i);R=min(i,len(P)-1-i,math.ceil(g*3)) if g>=.2 else 0
    if R<1:o.append(p);continue
    x=z=v=0
    for k in range(-R,R+1):q=math.exp(-k*k/(2*g*g));x+=P[i+k][0]*q;z+=P[i+k][1]*q;v+=q
    o.append((x/v,z/v))
  return o
def resample(P,st):
  o=[P[0]];u=0;nxt=st
  for a,e in zip(P,P[1:]):
    l=math.dist(a,e)
    while nxt<=u+l and l>0:t=(nxt-u)/l;o.append((a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t));nxt+=st
    u+=l
  return o,u
class Line:# the nearest place on a list of points: (s, metres to the right)
  def __init__(q,P,s0,st=4,g=50):
    q.P,q.s0,q.st,q.g=P,s0,st,g;q.G=collections.defaultdict(list)
    for i,p in enumerate(P):q.G[int(p[0]//g),int(p[1]//g)].append(i)
  def loc(q,p,R=26):
    B=1e18;k=None;g=q.g;a,c=int(p[0]//g),int(p[1]//g)
    for r in range(R+1):
      for u in range(a-r,a+r+1):
        for v in((c-r,c+r) if abs(u-a)!=r else range(c-r,c+r+1)):
          for i in q.G.get((u,v),()):
            e=(q.P[i][0]-p[0])**2+(q.P[i][1]-p[1])**2
            if e<B:B=e;k=i
      if k is not None and B<(r*g)**2:break
    if k is None:return None
    a=q.P[max(0,k-1)];e=q.P[min(len(q.P)-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-q.P[k][0],p[1]-q.P[k][1];return q.s0+k*q.st+dx*tx+dz*tz,-dx*tz+dz*tx
  def at(q,s,l=0):
    i=max(1,min(len(q.P)-2,int((s-q.s0)//q.st)));a,e=q.P[i-1],q.P[i+1];L=math.dist(a,e);tx,tz=(e[0]-a[0])/L,(e[1]-a[1])/L;d=s-q.s0-i*q.st;return q.P[i][0]+tx*d-tz*l,q.P[i][1]+tz*d+tx*l
# ---- the track. Up to the junction it is the main line, just as js/track.js smooths it; then the branch that js/rlx has always drawn; then the map
raw=[(w['track'][i],w['track'][i+1]) for i in range(0,aw['s0']//4*2,2)]+[(aw['c'][i],aw['c'][i+1]) for i in range(0,len(aw['c']),2)]
main=soften(raw,lambda i:(16-11*min(1,max(0,(i*4-15250)/150)))/4);MAIN=Line(main,0)
J=13640# from here on the file has its own points
br=old['br'];BR=[(br[i],br[i+1]) for i in range(0,len(br),3)];c=b['c'];PK=[(c[i],c[i+1]) for i in range(0,len(c),2)]
k0=min(range(len(PK)),key=lambda i:math.dist(PK[i],BR[-1]));path=[main[i] for i in range(J//4,13668//4+1)]
path+=[p for p in BR[1:] if math.dist(p,path[-1])>.5]
path+=PK[k0+1:]
# the last platform and the four tracks of the yard behind it: straight on
E=path[-1];A=path[-9];l=math.dist(E,A);t=((E[0]-A[0])/l,(E[1]-A[1])/l)
path+=[(E[0]+t[0]*4*k,E[1]+t[1]*4*k) for k in range(1,170)]
P,U=resample(path,4)
# the metres of the map pack are kept from JFK/UMass on: spread the difference over the junction
q=Line(P,J).loc(PK[50]);print('drift at 14400: %.2f m'%(q[0]-14400));n0=round((14400-J)/4);n1=(q[0]-J)/4
f=lambda i:P[min(len(P)-1,int(i))] if i==int(i) else tuple(P[int(i)][k]+(P[int(i)+1][k]-P[int(i)][k])*(i-int(i)) for k in(0,1))
P=[f(i*n1/n0) for i in range(n0)]+[f(n1+i) for i in range(int(len(P)-n1-2))]
P=soften(P,lambda i:1.7*min(1,max(0,(i*4-8)/16)) if J+i*4<14420 else 2.0)
W=Line(P,J);print('leaves the main line:',[(s,R2(MAIN.loc(W.at(s))[1])) for s in range(13644,13740,12)]);LAST=J+4*(len(P)-1)
# ---- how far to the left the northbound track runs
inn=old['rails']
I=[]
for r in inn:
  Q=[(r[i],r[i+1]) for i in range(1,len(r),3)]
  for a,e in zip(Q,Q[1:]):
    n=max(1,int(math.dist(a,e)//2))
    for k in range(n):I.append((a[0]+(e[0]-a[0])*k/n,a[1]+(e[1]-a[1])*k/n))
IN=sorted((W.loc(p)[0],-W.loc(p)[1]) for p in I);STEP=8;hs=range(J,int(LAST)-8,STEP);sep=[]
for s in hs:
  if s<14440:v=lerp(IN,s)
  else:v=lerp(b['sep'],s)
  if s>28440:v=lerp([(28440,12.1),(28548,11.1),(28627,5.0),(28700,4.0)],s)
  sep.append(v)
# before the junction: the distance on the main line itself
SEP0=lambda s:(lambda t:4+9.9*t*t*(3-2*t))(max(0,min(1,(s-13575)/215)))
for i,s in enumerate(hs):
  if s<13780:m=SEP0(s);v=lerp(IN,max(s,13700));k=ss(13692,13780,s);sep[i]=m*(1-k)+v*k
sep=[max(4,v) for v in smooth(sep,4)]
# platforms: straight beside a flat edge
SEPF=lambda s:lerp([(J+i*STEP,v) for i,v in enumerate(sep)],s)
# ---- the heights of the rails
dip=[(0,2.9),(64,2.9),(82,2.45),(182,-1.95),(200,-2.3),(262,-2.3),(282,-1.9),(374,2.4),(394,2.9),(2000,2.9)]
gy=b['y_ground_at_track']
holes=[(16105,16165),(16530,16590),(17005,17060),(17440,17475),(17540,17580),(17690,17725),(18430,18535),(18640,19015),(19570,19610),(21440,21462),(22575,22630),(23265,23435),(23605,23765),(25410,25570),(28325,28350)]
fix=[(18440,4.9),(18480,6.5),(18520,8.15),(18640,11.4),(18740,11.9),(18840,11.2),(18940,9.4),(19012,7.7),(23270,8.4),(23435,7.6),(23600,5.2),(23680,4.0),(23765,3.3),(25410,15.3),(25570,15.3),(19590,2.75)]
H=[(J,2.9)]+[(J+30+u,y) for u,y in dip[1:9]]+[(14550,2.95),(14580,3.9),(14640,6.0),(14700,8.1),(14760,9.0),(14960,9.0),(15010,7.9),(15080,5.9),(15150,5.0)]
H+=sorted([(s,y) for s,y in gy if s>=15170 and not any(a<=s<=e for a,e in holes)]+fix);H+=[(28480,28.1),(28560,28.3),(28640,28.9),(29400,29.1)]
h=smooth([lerp(H,s) for s in hs],7);
def ramp(s):# the way out of the tunnel, as js/track.js has it
  t=(s-13568)/132;m=2*(6/398)*(4.8/132)/(6/398+4.8/132);return (2*t**3-3*t*t+1)*-1.9+(t**3-2*t*t+t)*132*m+(3*t*t-2*t**3)*2.9
h=[ramp(s) if s<=13700 else 2.9+(v-2.9)*ss(13700,13730,s) if s<13730 else v for s,v in zip(hs,h)]
RAIL=lambda s:lerp([(J+i*STEP,v) for i,v in enumerate(h)],s)
g=max((abs(q-p)/STEP,J+i*STEP) for i,(p,q) in enumerate(zip(h,h[1:])));print('steepest %.1f %% at %d'%(g[0]*100,g[1]))
# the northbound track stays up when the southbound one dives
up=[R2((2.9-v)*(1-ss(14100,14180,s))) if s<14180 and v<2.9 else 0 for s,v in zip(hs,h)]
json.dump({'s0':J,'step':4,'c':[R3(v) for p in P for v in p],'hs':STEP,'h':[R2(v) for v in h],'sep':[R2(v) for v in sep],'up':up[:(14200-J)//STEP]},open(D+'/brtway.json','w'),separators=(',',':'));print('brtway',os.path.getsize(D+'/brtway.json'),'to',LAST)
if '--way' in sys.argv:sys.exit()
# ================================================================ the scenery
CH=[16400,18000,19640,21050,22500,24090,25790,27200,29000];FLAT=2.18
# bridges that carry us, and how low it is below them: a street, a river, the other railway
BRG=[[16553,16572,3.6],[17023,17041,5.4],[17451,17466,2.2],[17548,17567,1.6],[17700,17714,2.6],[18647,19011,-1.7],[22583,22620,3.3],[26046,26094,15.6],[28323,28342,21.6]]
# where the sides stand up straight: concrete boxes and trenches. [from, to, metres left of the northbound track, metres right of ours]
WAL=[[23268,23428,3.0,10.6],[23600,24200,3.2,8.6],[25386,25578,3.0,9.0]]
# ---- sections across the line
prof=collections.defaultdict(dict)
rd=list(csv.reader(open(S+'brt_profile.csv')));O=[int(v[1:]) for v in rd[0][1:]];sec0={int(r[0]):[float(v) for v in r[1:]] for r in rd[1:]}
off,ev,rows=b['ground']['off'],b['ground']['every'],b['ground']['h'];i120=(off.index(-120),off.index(120))
def deep(s,m=0):
  for a,e,y in BRG:
    if a-m<=s<=e+m:return True
def row(s):
  a=s
  while deep(a,4):a+=10 if a-s<900 and not(18600<s<18830) else -10
  r=sec0.get(a) or sec0[min(sec0,key=lambda k:abs(k-a))];g=rows[max(0,min(len(rows)-1,round((a-14200)/ev)))]
  r=[g[i120[0]]]+list(r)+[g[i120[1]]];OF=[-120]+O+[120];y=RAIL(s)-.62
  for f,t,L,Rr in WAL:# what lies between the walls is ours; outside begins with the first point behind them
    if f-10<=s<=t+10:
      lo,hi=-SEPF(s)-L,Rr;a_=[i for i,o in enumerate(OF) if o<lo-1.5][-1];e_=[i for i,o in enumerate(OF) if o>hi+1.5][0]
      if 23268<=s<=23428:r=[9.0+.5*(o<0) if -26<o<26 else v for o,v in zip(OF,r)]
      if 23600<=s<=23690:r=[max(v,9.8) if -20<o<20 else v for o,v in zip(OF,r)]
      if 25380<=s<=25580:r=[max(v,y+6.4) if -20<o<0 else v for o,v in zip(OF,r)]
      r=[r[a_] if a_<=i<=len(OF)//2 and OF[i]<0 else r[e_] if OF[i]>=0 and i<e_ else v for i,v in enumerate(r)]
  return OF,r
def med(L):return sorted(L)[len(L)//2]
# ---- which place belongs to the Ashmont scenery (js/ash) and which to ours
AP=[(am['c'][i],am['c'][i+1]) for i in range(0,len(am['c']),2)];ASH=Line(AP,am['s0'])
def mine(p,q=None):# (s, l) if the place is ours
  q=q or W.loc(p)
  if not q or q[0]<16400 or q[0]>LAST:return None
  if p[0]<2700 and p[1]<9300:
    a=ASH.loc(p,20)
    if a and abs(a[1])<abs(q[1]):return None
  return q
part=lambda s:next(i for i in range(len(CH)-1) if s<CH[i+1]) if s<CH[-1] else len(CH)-2
# ---- the land: every survey point there is, on a grid of 50 m
pts=[]
for K in(am,b):
  for info,L in((K['ownInfo'],K['own']),(K['houseInfo'],K['houses'])):
    for q,o in zip(info,L):
      if q[7]:pts.append((o[-2],o[-1],q[7]))
  for r in K['roads']:
    if r[1]==0:pts+=[(r[i],r[i+1],r[i+2]) for i in range(2,len(r),3)]
for s in range(16400,28500,20):
  OF,r=row(s)
  for o,v in zip(OF,r):
    if abs(o)>=60:x,z=W.at(s,o);pts.append((x,z,v))
cell=collections.defaultdict(list)
for p in pts:cell[int(p[0]//100),int(p[1]//100)].append(p)
def nat(x,z,far=False):
  n=v=0;a,c_=int(x//100),int(z//100)
  for r in((1,3,7,12) if not far else (2,8,16)):
    for u in range(a-r,a+r+1):
      for k in range(c_-r,c_+r+1):
        for p in cell.get((u,k),()):
          d=(p[0]-x)**2+(p[1]-z)**2;g=1/(d+300)**1.5;n+=p[2]*g;v+=g
    if v:return n/v
  return None
# ---- water
wet=[p for p,q in zip(b['water'],b['waterInfo']) if q[0]>17500 and q[3] in('river','ocean','water') and not 'Gulf' in q[3]]
def inside(P,x,z):
  c=False;j=len(P)-2
  for i in range(0,len(P),2):
    if (P[i+1]>z)!=(P[j+1]>z) and x<(P[j]-P[i])*(z-P[i+1])/(P[j+1]-P[i+1])+P[i]:c=not c
    j=i
  return c
OUT=[dict(s0=CH[i],s1=CH[i+1],roads=[],rails=[],own=[],houses=[],flat=[],marsh=[],water=[],trees=[],garages=[],bridges=[g for g in BRG if CH[i]<=g[0]<CH[i+1]],walls=[g for g in WAL if CH[i]<g[1] and g[0]<CH[i+1]]) for i in range(len(CH)-1)]
for i,o in enumerate(OUT):
  a,e=CH[i]-20,CH[i+1]+30;R=[]
  for s in range(a,e,10):R.append([R1(v) for v in row(s)[1]])
  o['sec']=dict(s0=a,every=10,off=row(a)[0],h=R)
# grid: one for all, cut into the boxes of the pieces
GX,GZ,G=1600,6300,50
NX,NZ=(7600-GX)//G+1,(18000-GZ)//G+1;own_=[[None]*NX for _ in range(NZ)];EL=[[0]*NX for _ in range(NZ)]
for j in range(NZ):
  for i in range(NX):
    x,z=GX+i*G,GZ+j*G;q=W.loc((x,z),16)
    if q and abs(q[1])<760 and 16250<q[0]<LAST+400:
      v=nat(x,z);EL[j][i]=v if v is not None else 4;q=mine((x,z),q) if q[0]<LAST else (28990,q[1])
      if q and abs(q[1])<700:own_[j][i]=part(q[0])
for n,o in enumerate(OUT):
  C=[(i,j) for j in range(NZ-1) for i in range(NX-1) if own_[j][i]==n];i0=min(i for i,_ in C);i1=max(i for i,_ in C)+1;j0=min(j for _,j in C);j1=max(j for _,j in C)+1;S_=set(C)
  o['elev']=dict(x=GX+i0*G,z=GZ+j0*G,g=G,nx=i1-i0+1,nz=j1-j0+1,v=[round(EL[j][i]*10) for j in range(j0,j1+1) for i in range(i0,i1+1)],on=''.join('1' if (i,j) in S_ else '0' for j in range(j0,j1) for i in range(i0,i1)))
# ---- the land further out, one point every 120 m: it lies lower under the pieces
F=120;FX,FZ=-1400,6300;nx,nz=(9600-FX)//F+1,(20400-FZ)//F+1;V=[]
for j in range(nz):
  for i in range(nx):
    x,z=FX+i*F,FZ+j*F;q=W.loc((x,z),60);d=abs(q[1]) if q else 3000;v=nat(x,z,True)
    if v is None:v=lerp([(16400,6),(18500,3),(20000,3),(22000,9),(25000,16),(28000,28)],q[0] if q else 28000)
    if q and q[0]>28500:d=max(d,math.dist((x,z),P[-1])*.8)
    k=1-ss(700,3000,d);east=q and q[1]<0 and q[0]<24500;v=v*k+(1-k)*(.8 if east else max(v,6)+8*ss(900,3000,d))
    if x<2350 and z<12000:v=0;d=0
    if d<760:v-=14 if d<200 else 4.5
    V.append(round(v*10))
json.dump(dict(x=FX,z=FZ,g=F,nx=nx,nz=nz,v=V),open(D+'/brt/far.json','w') if os.path.isdir(D+'/brt') else (os.mkdir(D+'/brt') or open(D+'/brt/far.json','w')),separators=(',',':'))
# ---- roads: 0 on the ground, 1 a deck on columns, 2 a deck of earth between walls. A survey from the air sees the street through many a bridge: those heights are filled in from both ends
key=lambda x,z:(round(x*2),round(z*2))
RD=[]
for r,n in zip(b['roads'],b['roadNames']):
  Q=[[r[i],r[i+1],r[i+2]] for i in range(2,len(r),3)];RD.append([r[0],r[1],Q,n])
fastn=lambda n:any(k in n for k in('Pulaski','Expressway','Pilgrim'))
over={round(q[0]):q for q in b['cross'] if q[3]==1};known={};nb=collections.defaultdict(set);need={}
for wd,kd,Q,n in RD:
  if kd!=1:continue
  for i,p in enumerate(Q):
    q=W.loc(p,16);k=key(*p[:2]);y=p[2]
    if q and abs(q[1])<34 and 16500<q[0]<LAST:
      r=RAIL(q[0])
      if fastn(n) and abs(q[1])>9 and y<r+4.5 and 26280<q[0]<27050:known[k]=y;continue
      if y<r+5:need[k]=None;continue
    known[k]=y
  for a,e in zip(Q,Q[1:]):
    ka,ke=key(*a[:2]),key(*e[:2]);l=max(1,math.dist(a[:2],e[:2]));nb[ka].add((ke,l));nb[ke].add((ka,l))
for wd,kd,Q,n in RD:# single points that fell through
  if kd==1:
    for a,p,e in zip(Q,Q[1:],Q[2:]):
      k=key(*p[:2])
      if k in known and known[k]<min(known.get(key(*a[:2]),99),known.get(key(*e[:2]),99))-2.2:need[k]=None;known.pop(k)
for wd,kd,Q,n in RD:# the ends of a bridge are the ends of the street
  if kd==0:
    for p in(Q[0],Q[-1]):
      k=key(*p[:2]);q=W.loc(p,16)
      if k in need and q and p[2]>RAIL(q[0])+5:known[k]=p[2];need.pop(k)
val=dict(known);[val.setdefault(k,(lambda L:sum(L)/len(L) if L else 10)([known[j] for j,_ in nb[k] if j in known])) for k in need]
for _ in range(400):
  for k in need:
    L=nb[k];
    if L:v=sum(1/l for _,l in L);val[k]=sum(val[j]/l for j,l in L)/v
def clear_(x,z,wd):# a road that passes over the line leaves room for the trains
  q=W.loc((x,z),6)
  if not q or q[0]<16500:return None
  l0,l1=-SEPF(q[0])-3,12 if q[0]<25800 else 4
  if q[0]>26100:l0-=9
  d=max(0,l0-q[1],q[1]-l1);return RAIL(q[0])+6.15-max(0,d-wd/2-3)*.05
for wd,kd,Q,n in RD:
  if kd==1:
    o=[Q[0]]
    for a,e in zip(Q,Q[1:]):# short pieces, so that the deck can follow
      l=math.dist(a[:2],e[:2]);m=max(1,math.ceil(l/9)) if l<140 else max(1,math.ceil(l/20));a[2]=val.get(key(*a[:2]),a[2]);y1=val.get(key(*e[:2]),e[2])
      for k in range(1,m+1):o.append([a[0]+(e[0]-a[0])*k/m,a[1]+(e[1]-a[1])*k/m,a[2]+(y1-a[2])*k/m])
    for p in o:
      c_=clear_(p[0],p[1],wd);q=W.loc(p,6)
      if c_ and q and not(fastn(n) and 26280<q[0]<27050) and p[2]>RAIL(q[0])+1.5:p[2]=max(p[2],c_)
    Q[:]=o
TR=lambda p:(lambda q:q and 23590<q[0]<24210 and -SEPF(q[0])-9<q[1]<9)(W.loc(p,16))
def split(wd,kd,Q,n):# a street over the walled trench: the survey saw the tracks, not the bridge
  if kd or not any(TR(p) for p in Q):return[(wd,kd,Q,n)]
  o=[];k0=None
  for a,e in zip(Q,Q[1:]):
    k=1 if TR(a) or TR(e) else 0;P=[[*p[:2],max(p[2],RAIL(W.loc(p,16)[0])+6.2)] if TR(p) else p for p in(a,e)]
    if k==k0:o[-1][2].append(P[1])
    else:o.append((wd,k,P,n));k0=k
  return o
RD=[q for r in RD for q in split(*r)]
def emit(wd,kd,Q,n):
  run=None;last=None
  for p in Q:
    q=mine(p);ok=q and abs(q[1])<(1500 if fastn(n) else 420);i=part(q[0]) if ok else None
    if run and i!=last:
      if ok:run.append(p)
      run=None
    if ok:
      if run is None:run=[p];OUT[i]['roads'].append((wd,kd,run,n))
      elif run[-1] is not p:run.append(p)
    last=i
for wd,kd,Q,n in RD:
  if kd==2:continue# streets below us are cut open where the bridge is; they go on as ordinary streets
  if fastn(n) and 'HOV' in n:continue
  if fastn(n):# a highway: a deck where it crosses us, a bank of earth elsewhere
    def dk(p):
      q=W.loc(p,16)
      if not q:return 2
      return 1 if 17960<q[0]<18230 and abs(q[1])<130 or 27040<q[0]<27345 and abs(q[1])<150 else 2
    run=[Q[0]];k=dk(Q[0])
    for p in Q[1:]:
      run.append(p);j=dk(p)
      if j!=k:emit(max(wd,15.5),k,run,n);run=[p];k=j
    if len(run)>1:emit(max(wd,15.5),k,run,n)
  else:emit(wd,kd,Q,n)
for wd,kd,Q,n in RD:
  if kd==2:
    q=W.loc(Q[0],16)
    if 16600<q[0]<LAST and n:emit(wd,0,[[*p[:2],p[2]] for p in Q],n)
ENDS=[p for o in OUT for _,k,Q,_ in o['roads'] if k==1 and Q for p in(Q[0],Q[-1])]# where a street goes over into a bridge
def aside(wd,kd,Q):# a street beside the line keeps off the tracks: the map draws some of them a few metres too near
  if kd or not any((lambda q:q and abs(q[1])<60)(W.loc(p,4)) for p in Q):return Q
  D=[Q[0]]
  for a,e in zip(Q,Q[1:]):
    q=[W.loc(p,4) for p in(a,e)];m=max(1,math.ceil(math.dist(a[:2],e[:2])/10)) if any(v and abs(v[1])<60 for v in q) else 1
    for k in range(1,m+1):D.append([a[j]+(e[j]-a[j])*k/m for j in range(3)])
  L=[W.loc(p,4) for p in D];U=[0]
  for a,e in zip(D,D[1:]):U.append(U[-1]+math.dist(a[:2],e[:2]))
  X=[U[i] for i in range(len(D)-1) if L[i] and L[i+1] and (L[i][1]+SEPF(L[i][0])/2)*(L[i+1][1]+SEPF(L[i+1][0])/2)<0 and abs(L[i][1])<60]
  mv=[0]*len(D)
  for i,q in enumerate(L):
    if not q or not 16500<q[0]<28900 or any(abs(U[i]-x)<45 for x in X) or any(math.dist(D[i][:2],e[:2])<35 for e in ENDS):continue
    s,l=q;w=SEPF(s);need=wd/2+2.2+3.6
    if l<-w/2 and -w-l<need:mv[i]=-(need-(-w-l))
    elif l>-w/2 and l<need and not 25800<s<26330:mv[i]=need-l
  if not any(mv):return Q
  print('moved aside',round(L[max(range(len(D)),key=lambda i:abs(mv[i]))][0]),kd,wd,round(max(mv,key=abs),1))
  sm=[max((mv[j]*max(0,1-abs(U[i]-U[j])/40) for j in range(len(D))),key=abs) if not any(abs(U[i]-x)<20 for x in X) else 0 for i in range(len(D))]
  o=[]
  for p,q,m in zip(D,L,sm):
    if m and q:c,t=W.at(q[0],q[1]),W.at(q[0],q[1]+m);p=[p[0]+t[0]-c[0],p[1]+t[1]-c[1],p[2]]
    o.append(p)
  return o
for o in OUT:
  R=[]
  for wd,kd,Q,n in o['roads']:
    if len(Q)<2:continue
    Q=aside(wd,kd,Q)
    if kd==0 and wd<5.4 and not n:continue# paths
    R.append([wd,kd]+[R1(v) for p in Q for v in p[:3]])
  o['roads']=R
# ---- the other railways. Beside us they lie as high as we do
for r in b['rails']:
  Q=[(r[i],r[i+1],r[i+2]) for i in range(1,len(r),3)];L=[W.loc(p,14) for p in Q]
  if any(q is None for q in L):L=[q or (0,999) for q in L]
  m=med([q[0] for q in L]);n=med([q[1] for q in L])
  if max(q[0] for q in L)<16700:continue
  if r[0]==1 and all(abs(q[1])<.6 or abs(q[1]+SEPF(q[0]))<.6 for q in L[1:-1] or L[:1]) and len(L)>2:continue
  if r[0]==1 and m<28500 and len(L)<4 and not(23420<m<23500 or 27340<m<28100):continue# the switches are built by js/switchwork.js
  D_=[];u=0
  for a,e in zip(Q,Q[1:]):
    n_=max(1,round(math.dist(a[:2],e[:2])/8))
    for k in range(n_):D_.append([a[j]+(e[j]-a[j])*k/n_ for j in range(3)])
  D_.append(list(Q[-1]))
  for p in D_:
    q=W.loc(p,14);
    if not q:continue
    s,l=q;d=max(0,-SEPF(s)-l,l);y=RAIL(s)
    if 25800<s<26330:# down, below the flyover, and up on the other side
      p[2]=lerp([(25800,RAIL(25800)),(25900,17.3),(26000,16.3),(26070,16.25),(26150,17.2),(26250,18.6),(26330,RAIL(26330))],s) if d<40 else p[2]
    elif d<60:p[2]=y+(p[2]-y)*ss(9,45,d) if not (28000<s and l<0) else y-(.9*ss(28000,28300,s) if r[0]==0 else 0)
  ys=smooth([p[2] for p in D_],6)
  for p,y in zip(D_,ys):p[2]=y
  run=None;last=None
  for p in D_:
    q=mine(p);i=part(q[0]) if q else None
    if run and i!=last:
      if q:run.append(p)
      run=None
    if q:
      if run is None:run=[p];OUT[i]['rails'].append((r[0],run))
      else:run.append(p)
    last=i
# the single commuter track between the two branches: the map pack has it only from where it becomes two
cr=[q for q in json.load(open(D+'/ashmont.json'))['rails'] if q[0]==0][0];Q=[]
for i in range(1,len(cr),3):
  q=W.loc((cr[i],cr[i+1]),14)
  if q and 16384<q[0]<16872:Q.append([cr[i],cr[i+1],RAIL(q[0])])
e=min((r for r in b['rails'] if r[0]==0 and len(r)>120),key=lambda r:abs(r[4]));Q.append([e[1],e[2],RAIL(16869)]);OUT[0]['rails'].append((0,Q))
# and from where the two become one again, before Wollaston, to where it passes below us: from the aerial pictures, metres to our right
CR=[(20628,6),(20800,5.2),(21100,5),(23000,5),(23250,4.7),(23500,4.7),(23750,4.6),(25300,5),(25800,5),(25900,10.5),(25975,15),(26020,11),(26060,2)]
run=None
for s in list(range(20628,26060,8))+[26060]:
  x,z=W.at(s,lerp(CR,s));i=part(s);p=[x,z,RAIL(s) if s<25800 else lerp([(25800,RAIL(25800)),(25900,17.3),(26000,16.3),(26070,16.25)],s)]
  if run is None or i!=last:
    if run:run.append(p)
    run=[];OUT[i]['rails'].append((0,run))
  run.append(p);last=i
for o in OUT:o['rails']=[[k]+[R2(v) for p in Q for v in p] for k,Q in o['rails'] if len(Q)>1]
# the storage track between our two behind Quincy Center: the pictures from the air show it as far as the garage
OUT[4]['rails'].append([1]+[R2(v) for s in range(23489,23594,8) for v in(*W.at(s,lerp([(23489,-6),(23520,-6.2),(23592,-5.2)],s)),RAIL(s))])
# ---- buildings
area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def turn(p):
  a=sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)));return [R1(v) for q in (p if a>0 else p[::-1]) for v in q]
CR=lambda s:9.6 if 16869<s<20630 else 7
def home(p,wide=0):
  x=sum(v[0] for v in p)/len(p);z=sum(v[1] for v in p)/len(p);q=mine((x,z))
  if not q or area(p)<14:return None
  for v in p:
    a=W.loc(v,3)
    if a and a[0]<LAST-300 and -SEPF(a[0])-3.4<a[1]<(CR(a[0]) if a[0]<25900 else 3.4):return None
    if a and a[0]>26100 and -23<a[1]<3.4 and area(p)<600:return None
  return q
byhand=[(16995,-706),(19923,-7),(20015,-5),(20109,-19),(21305,-6),(21319,-24),(23348,-6),(23497,-50),(25532,54),(28460,-7),(23646,-10),(23819,-25),(23980,-31),(23880,-46)]
drop=0
for o,q in zip(b['own'],b['ownInfo']):
  p=[(o[i],o[i+1]) for i in range(3,len(o),2)]
  if any(abs(q[0]-a)<3 and abs(q[1]-e)<3 for a,e in byhand) or q[4]=='roof':continue
  m=home(p)
  if not m:
    if q[0]>16500 and q[2]<30:drop+=1
    continue
  if abs(m[1])>(760 if o[1]>17 else 520):continue
  n=part(m[0]);H_=o[1]
  if q[4]=='parking' and area(p)>700:OUT[n]['garages'].append([H_,max(1,round(H_/3.7))]+turn(p));continue
  st=2 if q[4] in('office','commercial') and H_>11 or q[3]in('Neponset Landing','Josiah Quincy Building') else 3 if H_<11 and area(p)>1400 and q[4] not in('apartments','school','church') else 0 if H_<9 and area(p)<900 else 1
  OUT[n]['own'].append([st,R1(H_),o[2]]+turn(p))
for o in b['houses']:
  p=[(o[i],o[i+1]) for i in range(2,len(o),2)];m=home(p)
  if not m or abs(m[1])>(170 if o[0]==3 else 430):continue
  OUT[part(m[0])]['houses'].append([o[0],R1(o[1])]+[R1(v) for v in o[2:]])
print('left out, on the line or in the way:',drop)
for f in b['flat']:
  P_=[(f[i],f[i+1]) for i in range(1,len(f),2)];m=mine((sum(v[0] for v in P_)/len(P_),sum(v[1] for v in P_)/len(P_)))
  if m:OUT[part(m[0])]['flat'].append([f[0]]+[R1(v) for v in f[1:]])
for f in b['things'].get('wetland',[]):
  f=f if isinstance(f[0],(int,float)) else f[-1]
  if len(f)<6 or not isinstance(f[0],(int,float)):continue
  P_=[(f[i],f[i+1]) for i in range(0,len(f)-1,2)];m=mine((sum(v[0] for v in P_)/len(P_),sum(v[1] for v in P_)/len(P_)))
  if m:OUT[part(m[0])]['marsh'].append([R1(v) for p in P_ for v in p])
for f in wet:
  for i,o in enumerate(OUT):
    e=o['elev'];X=(e['x'],e['x']+e['g']*(e['nx']-1),e['z'],e['z']+e['g']*(e['nz']-1))
    if max(f[::2])>X[0] and min(f[::2])<X[1] and max(f[1::2])>X[2] and min(f[1::2])<X[3]:o['water'].append([R1(v) for v in f])
T_=b['trees']
for i in range(0,len(T_)-1,2):
  m=mine((T_[i],T_[i+1]))
  if m and abs(m[1])<420:OUT[part(m[0])]['trees']+=[R1(T_[i]),R1(T_[i+1])]
for i,o in enumerate(OUT):
  json.dump(o,open(D+'/brt/%d.json'%i,'w'),separators=(',',':'));print(i,o['s0'],o['s1'],'kB',os.path.getsize(D+'/brt/%d.json'%i)//1024,{k:len(v) for k,v in o.items() if isinstance(v,list)},o['elev']['nx'],o['elev']['nz'])
