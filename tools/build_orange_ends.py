"""Makes the files the Orange Line needs for its two ends out of the map packs:
  data/orangeway.json  the track north of Wellington to Oak Grove and south of Ruggles to Forest Hills, the railway beside it, and the outline of the land that data/orx brings along
  data/orx/0..6.json   what stands beside it, in pieces of about a mile (each read on the way there); 0-2 north, 3-6 south
  data/orx/far0.json, far1.json  the shape of the land around both ends
Usage: python3 -I build_orange_ends.py <folder with oak-grove.json and forest-hills.json>
s = metres of the southbound track as the rest of the Orange Line counts them: below zero north of Wellington, past 9962 south of Ruggles.
Map data (c) OpenStreetMap contributors and Overture Maps; heights: US Geological Survey."""
import json,math,os,sys,collections
S=sys.argv[1]+'/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data');os.makedirs(D+'/orx',exist_ok=True)
old=json.load(open(D+'/orange.json'))
if len(sys.argv)<3:# both ends at the same time, then their outlines into one file
  import subprocess
  P=[subprocess.Popen([sys.executable,'-I',__file__,sys.argv[1],k]) for k in'01'];bad=[p.wait() for p in P]
  if any(bad):sys.exit(1)
  A=[json.load(open(D+'/orx/way%d.tmp'%k)) for k in(0,1)];A[0]['ring']+=A[1]['ring'];json.dump(A[0],open(D+'/orangeway.json','w'),separators=(',',':'));[os.remove(D+'/orx/way%d.tmp'%k) for k in(0,1)];print('orangeway kB',os.path.getsize(D+'/orangeway.json')//1024);sys.exit()
ONLY=int(sys.argv[2])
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

oc=old['c'];OLD=[(oc[i],oc[i+1]) for i in range(0,len(oc),2)];pts2=lambda c:[(c[i],c[i+1]) for i in range(0,len(c),2)]
def on(P,n):# straight on from the last point, n steps of 4 m
  E,A=P[-1],P[-9];l=math.dist(E,A);t=((E[0]-A[0])/l,(E[1]-A[1])/l);return[(E[0]+t[0]*4*k,E[1]+t[1]*4*k) for k in range(1,n+1)]
NOR=json.load(open(S+'oak-grove.json'));SOU=json.load(open(S+'forest-hills.json'))
N0,S1=-3760,14900;OFN,OFS=-4.04,4.04# what to add to the metres of the packs
# ---- one track from end to end
a_=pts2(NOR['c']);a_=[p for i,p in enumerate(a_) if NOR['s0']+i*4+OFN<-2];rn,_=resample((a_+[OLD[0]])[::-1],4);rn=rn+on(rn,140);north=rn[1:1+(-N0)//4][::-1]
z_=pts2(SOU['c']);z_=[p for i,p in enumerate(z_) if SOU['s0']+i*4+OFS>10002];rs,_=resample([OLD[2500]]+z_,4);rs=rs+on(rs,140);south=rs[1:1+(S1-10000)//4]
ALL=soften(north+OLD+south,lambda i:9/4);W=Line(ALL,N0);FAR=Line(ALL[::25],N0,100,400)# the same, roughly, for places far away
print('points',len(north),len(south),'end',S1)
STEP=8
sepL=[(s+OFN,v) for s,v in NOR['sep'] if s<-8]+[(s,v) for s,v in old['sep'] if s<9990]+[(s+OFS,v) for s,v in SOU['sep'] if s>9994]
hs=list(range(N0,S1+1,STEP));sep=[max(3.4,lerp(sepL,s)) for s in hs]
SEPF=lambda s:lerp([(0,0)],s)
def table(L):# quick reading of a list with one value every STEP metres
  def f(s):
    u=max(0,min(len(L)-1.001,(s-N0)/STEP));i=int(u);return L[i]+(L[i+1]-L[i])*(u-i)
  return f
sep=smooth(sep,2);SEPF=table(sep)
# ---- rails: the survey of the ground at the track, less a little, because the game keeps the land around Wellington and Ruggles flat
DYN,DYS=-.5,-.9
holesN=[(-3310,-3200),(-3090,-3050),(-2175,-1965),(-1700,-1668),(-1512,-1486),(-1058,-1026),(-372,-250)]
fixN=[(-3300,12.35),(-3200,12.2),(-2170,10.7),(-2131,10.5),(-2070,10.25),(-2008,10.0),(-1970,9.78),(-1684,8.8),(-1498,8.15),(-1042,6.85),(-370,-2.05),(-316,-2.1),(-262,-2.05)]
HN=sorted([(s,y) for s,y in NOR['y_ground_at_track'] if s<-12 and not any(a<=s<=e for a,e in holesN)]+fixN)
DK=[(9958,10054),(10109,10460),(10730,10805),(11522,11837),(12232,12256),(12485,12641),(12800,12907),(13260,13349),(13652,13851),(14344,14640)]
holesS=[(a-8,e+8) for a,e in DK]+[(11130,11158)]
fixS=[(9958,.8),(10087,.8),(10109,.8),(10300,.55),(10460,.42),(10730,2.45),(10805,2.85),(11144,4.6),(11522,5.3),(11837,5.85),(12244,6.6),(12485,6.0),(12641,5.55),(12800,5.3),(12907,5.4),(13260,5.7),(13349,5.8),(13652,5.85),(13851,6.05),(14344,8.4),(14488,8.5),(14700,8.5),(15000,8.5)]
HS=sorted([(s,y) for s,y in SOU['y_ground_at_track'] if s>10090 and not any(a<=s<=e for a,e in holesS)]+fixS)
h=[]
OH=old['H']
for s in hs:
  if s<0:h.append(lerp(HN,s-OFN)+DYN)
  elif s>9962:h.append(lerp(HS,s-OFS)+DYS)
  else:h.append(lerp(OH,s))
i0=(0-N0)//STEP;i1=(9962-N0)//STEP
h=smooth(h[:i0+6],6)[:i0]+[None]*(i1-i0+1)+smooth(h[i1-6:],6)[7:]
k=1-0;h=[v if v is not None else lerp(OH,s) for v,s in zip(h,hs)]
for i,s in enumerate(hs):# into the heights the game has
  if -90<s<0:h[i]=h[i]+(2.92-h[i])*ss(-90,0,s)
  if 9962<s<10050:h[i]=h[i]+(-.1-h[i])*(1-ss(9990,10050,s))
RAIL=table(h);g=max((abs(q-p)/STEP,hs[i]) for i,(p,q) in enumerate(zip(h,h[1:])));print('steepest %.1f %% at %d'%(g[0]*100,g[1]))
# ---- the railway beside the south end: metres to our left of three of its tracks, and how much lower it lies. In the open they keep together, at the stations they make room for the platforms
def nec(s):
  w=max(SEPF(s+u) for u in range(-90,91,15));a=-(w+5.4);b,c=a-4.4,a-8.9
  def mix(p,t):
    nonlocal a,b,c
    a,b,c=a+(p[0]-a)*t,b+(p[1]-b)*t,c+(p[2]-c)*t
  t=1-ss(10105,10260,s)
  if t>0:mix(lerpv([(9940,(-16.5,-26.9,-30.9)),(9964,(-17.48,-28.13,-32.1)),(10000,(-17.5,-28.8,-32.8)),(10110,(-16.9,-28.8,-32.9))],s),t)
  t=ss(14030,14170,s)
  if t>0:mix(lerpv([(14160,(-11.6,-28.3,-32.6)),(14325,(-12.4,-28.6,-33)),(14372,(-18.4,-34.0,-38.4)),(15000,(-18.4,-34.0,-38.4))],s),t)
  return a,b,c
def lerpv(L,s):return tuple(lerp([(u,v[k]) for u,v in L],s) for k in range(3))
drop=lambda s:lerp([(10000,0),(10900,0),(11200,.8),(13600,.8),(13800,1.6),(14000,2.7),(14340,2.6),(14700,2.6)],s)
ns=list(range(9944,S1+1,STEP));NC=[nec(s) for s in ns];NC=list(zip(*[smooth([v[k] for v in NC],8) for k in range(3)]))
def necf(s,k):
  u=max(0,min(len(ns)-1.001,(s-9944)/STEP));i=int(u);return NC[i][k]+(NC[i+1][k]-NC[i][k])*(u-i)
LW=lambda s:-necf(s,2)-SEPF(s)+2.9# the left wall, metres from the northbound track
way=dict(n0=N0,step=4,north=[R3(v) for p in north for v in p],south=[R3(v) for p in south for v in p],hs=STEP,h=[R2(v) if s<0 or s>9962 else 0 for v,s in zip(h,hs)],sep=[R2(v) if s<0 or s>9962 else 0 for v,s in zip(sep,hs)],nec=dict(s0=9944,every=STEP,a=[R2(v[0]) for v in NC],b=[R2(v[1]) for v in NC],c=[R2(v[2]) for v in NC],drop=[R2(drop(s)) for s in ns]))
# trim the middle, which the game has already
way['h0']=i0;way['h1']=i1+1;way['h']=way['h'][:i0]+way['h'][i1+1:];way['sep']=way['sep'][:i0]+way['sep'][i1+1:]
# ================================================================ the scenery
CH=[-3700,-2440,-1220,0,9962,11180,12420,13580,14840];REG=[0,0,0,None,1,1,1,1]
PK=[NOR,SOU];OF_=[OFN,OFS];DY=[DYN,DYS]
BRG=[[-2169,-1978,3.0],[-1698,-1678,3.1],[-1510,-1495,3.4],[-1056,-1036,2.7]]
DEC=[[-374,-268]]+[[a+4,e+4] for a,e in DK];DEC[1][0]=9962
# walls: [from, to, points of the left one, points of the right one]
def gaps(a,e,D):
  o=[];p=a
  for x,y in D:
    if y<=a or x>=e:continue
    if x>p:o.append([p,x])
    p=y
  if p<e:o.append([p,e])
  return o
WAL=[[-585,-374],[-268,-95]]+gaps(9962,14645,DEC)
def walls(a,e):
  P=sorted({a,e,*[s for s in range((a//16+1)*16,e,16)]})
  if a<0:return[a,e,[[s,2.7] for s in P],[[s,3.5] for s in P]]
  return[a,e,[[s,R2(LW(s))] for s in P],[[s,3.6] for s in P]]
WL=[walls(int(a),int(e)) for a,e in WAL];wl=lambda s,m=0:next((w for w in WL if w[0]-m<=s<=w[1]+m),None)
decked=lambda s,m=0:next((w for w in DEC if w[0]-m<=s<=w[1]+m),None)
def deep(s,m=0):return next((b for b in BRG if b[0]-m<=s<=b[1]+m),None)
def row(s):
  r_=0 if s<5000 else 1;K=PK[r_];G=K['ground'];a=s
  b=deep(a,6)# under a bridge the survey reads the street below: take the ground at its nearer end
  if b:a=b[0]-8 if s-b[0]<b[1]-s else b[1]+8
  u=max(0,min(len(G['h'])-1.001,(a-OF_[r_]-K['s0'])/G['every']));i=int(u);t=u-i;A,B=G['h'][i],G['h'][i+1]
  if decked(s) and not decked(s+16):B=A if t<.99 else B
  o=sorted(range(len(G['off'])),key=lambda k:G['off'][k]);OF=[G['off'][k] for k in o]
  if abs(A[0]-B[0])>2.5:A=B=(A if t<.5 else B)
  r=[A[k]*(1-t)+B[k]*t+DY[r_] for k in o];w=wl(s,3)
  if w:
    lo,hi=-SEPF(s)-lerp(w[2],s)-1.2,lerp(w[3],s)+1.0;ia=[i for i,o in enumerate(OF) if o<lo][-1];ie=[i for i,o in enumerate(OF) if o>hi][0]
    top=RAIL(s)+(.9 if s<0 else 1.6)
    r=[max(v,top) if i<=ia or i>=ie else v for i,v in enumerate(r)];r=[r[ia] if ia<i<len(OF)/2 and OF[i]<0 else r[ie] if OF[i]>=0 and i<ie else v for i,v in enumerate(r)]
  d=decked(s,-1)
  if d:r=[max(v,RAIL(s)+5.9) if -36<=o<=6 else v for o,v in zip(OF,r)] if s>5000 else [max(v,RAIL(s)+5.2) if abs(o)<13 else v for o,v in zip(OF,r)]
  if s<5000:k=1-ss(-160,-20,s)
  else:k=ss(9975,10120,s)
  return OF,[2.2+(v-2.2)*k if not(d or w) else max(v,2.2) if k<.6 else v for v in r]
def med(L):return sorted(L)[len(L)//2]
part=lambda s:None if s<CH[0] or 0<=s<9962 or s>=CH[-1] else next(i for i in range(len(CH)-1) if s<CH[i+1])
def mine(p,q=None):
  q=q or W.loc(p)
  return q if q and (CH[0]<=q[0]<0 or 9962<=q[0]<CH[-1]) else None
IX=[i for i in range(8) if i!=3];OUT={i:dict(s0=CH[i],s1=CH[i+1],roads=[],rails=[],own=[],houses=[],flat=[],marsh=[],water=[],trees=[],garages=[],bridges=[g for g in BRG if CH[i]<=g[0]<CH[i+1]],walls=[g for g in WL if CH[i]<g[1] and g[0]<CH[i+1]],decks=[g for g in DEC if CH[i]<g[1] and g[0]<CH[i+1]]) for i in IX}
for i,o in OUT.items():
  a,e=CH[i]-20,CH[i+1]+30;R=[]
  for s in range(a,e,10):
    s_=max(CH[0],min(CH[-1],s));s_=min(s_,-1) if i<3 else max(s_,9963);R.append([R1(v) for v in row(s_)[1]])
  o['sec']=dict(s0=a,every=10,off=row(a if i!=4 else 9990)[0],h=R)
# ---- the land: every survey point there is, on a grid of 50 m
def survey(r_):
  K=PK[r_];pts=[]
  for info,L in((K['ownInfo'],K['own']),(K['houseInfo'],K['houses'])):
    for q,o in zip(info,L):
      if q[7]:pts.append((o[-2],o[-1],q[7]+DY[r_]))
  for r in K['roads']:
    if r[1]==0:pts+=[(r[i],r[i+1],r[i+2]+DY[r_]) for i in range(2,len(r),3) if r[i+2]>.5]
  for s in range(CH[0] if r_==0 else 9980,0 if r_==0 else CH[-1],20):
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
  return nat
NAT=[survey(0),None] if ONLY==0 else [None,survey(1)];G=50;REACH=640;RING=[]
def inside(P,x,z):
  c=False;j=len(P)-2
  for i in range(0,len(P),2):
    if (P[i+1]>z)!=(P[j+1]>z) and x<(P[j]-P[i])*(z-P[i+1])/(P[j+1]-P[i+1])+P[i]:c=not c
    j=i
  return c
for r_ in(ONLY,):
  B=[W.at(s) for s in range(*((N0,1,40) if r_==0 else (9962,S1,40)))];GX=int(min(p[0] for p in B)-800)//G*G;GZ=int(min(p[1] for p in B)-800)//G*G;NX=int(max(p[0] for p in B)+800-GX)//G+2;NZ=int(max(p[1] for p in B)+800-GZ)//G+2
  own_=[[None]*NX for _ in range(NZ)];EL=[[0]*NX for _ in range(NZ)]
  for j in range(NZ):
    for i in range(NX):
      x,z=GX+i*G,GZ+j*G;q=FAR.loc((x,z),4)
      q=W.loc((x,z),26) if q and abs(q[1])<1200 else None
      if not q:continue
      v=NAT[r_](x,z);v=2.2 if v is None else v;s,l=q;k=1-ss(-190,-10,s) if r_==0 else ss(9972,10160,s);v=2.2+(v-2.2)*k
      if abs(l)>60:v=max(v,2.25) if not any(inside(f,x,z) for f in PK[r_]['water']) else v
      EL[j][i]=v
      q2=W.loc((x+G/2,z+G/2),18)
      if q2 and abs(q2[1])<REACH:# a little past the border too: the outline is cut off straight there
        s2=min(q2[0],-1) if r_==0 and q2[0]<80 else max(q2[0],9963) if r_==1 and q2[0]>9882 else None
        if s2 is not None and part(s2) is not None:own_[j][i]=part(s2)
  # islands and holes in the pattern of squares: one connected piece without either, so that its outline is a single ring
  cells={(i,j) for j in range(NZ) for i in range(NX) if own_[j][i] is not None};best=set();todo=set(cells)
  while todo:
    st_=[todo.pop()];c={st_[0]}
    while st_:
      i,j=st_.pop()
      for u in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
        if u in todo:todo.discard(u);c.add(u);st_.append(u)
    if len(c)>len(best):best=c
  out_=set();st_=[(-1,-1)];out_.add((-1,-1))
  while st_:
    i,j=st_.pop()
    for u in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
      if -1<=u[0]<=NX and -1<=u[1]<=NZ and u not in best and u not in out_:out_.add(u);st_.append(u)
  full={(i,j) for i in range(NX) for j in range(NZ) if (i,j) not in out_}
  ch=True
  while ch:# squares that touch only at a corner
    ch=False
    for(i,j) in list(full):
      for d in((1,1),(1,-1)):
        if (i+d[0],j+d[1]) in full and (i+d[0],j) not in full and (i,j+d[1]) not in full:full.add((i+d[0],j));ch=True
  for i in range(NX):
    for j in range(NZ):
      if (i,j) in full and own_[j][i] is None:
        q=FAR.loc((GX+i*G+25,GZ+j*G+25),12);s=min(max(q[0],CH[0]),-1) if r_==0 else min(max(q[0],9963),CH[-1]-1);own_[j][i]=part(s)
      if (i,j) not in full:own_[j][i]=None
  E_={}
  for i,j in full:
    for a,e,n in(((i,j),(i+1,j),(i,j-1)),((i+1,j),(i+1,j+1),(i+1,j)),((i+1,j+1),(i,j+1),(i,j+1)),((i,j+1),(i,j),(i-1,j))):
      if n not in full:E_[a]=e
  a=min(E_);ring=[a];p=E_.pop(a)
  while p!=a:ring.append(p);p=E_.pop(p)
  if E_:print('outline: left over',len(E_))
  ring=[p for k,p in enumerate(ring) if not((ring[k-1][0]==p[0]==ring[(k+1)%len(ring)][0]) or (ring[k-1][1]==p[1]==ring[(k+1)%len(ring)][1]))]
  fx,fz,tx,tz=(lambda A,B:(A[0],A[1],(B[0]-A[0])/math.dist(A,B),(B[1]-A[1])/math.dist(A,B)))(*(W.at(0),W.at(8)) if r_==0 else (W.at(9962),W.at(9970)));sg=-1 if r_==0 else 1
  ring=[(GX+p[0]*G,GZ+p[1]*G) for p in ring];side=lambda p:((p[0]-fx)*tx+(p[1]-fz)*tz)*sg;cut=[]
  for k,p in enumerate(ring):
    q=ring[k-1];a,b=side(q),side(p)
    if (a<0)!=(b<0):t=a/(a-b);cut.append((q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t))
    if b>=0:cut.append(p)
  print('cut at the border:',sum(abs(side(p))<.01 for p in cut),'points on it');ring=cut
  RING.append([R2(v) for p in ring for v in p]);print('region',r_,'squares',len(full),'corners',len(ring))
  for n,o in OUT.items():
    C=[(i,j) for i,j in full if own_[j][i]==n]
    if not C:continue
    a0=min(i for i,_ in C);a1=max(i for i,_ in C)+1;b0=min(j for _,j in C);b1=max(j for _,j in C)+1;C=set(C)
    for i in(a0,a1):0
    a1=min(a1,NX-1);b1=min(b1,NZ-1)
    o['elev']=dict(x=GX+a0*G,z=GZ+b0*G,g=G,nx=a1-a0+1,nz=b1-b0+1,v=[round(EL[j][i]*10) for j in range(b0,b1+1) for i in range(a0,a1+1)],on=''.join('1' if (i,j) in C else '0' for j in range(b0,b1) for i in range(a0,a1)))
  # ---- the land further out
  F=120;P0=min(p[0] for p in B)-3200;P1=max(p[0] for p in B)+3200;Q0=min(p[1] for p in B)-3200;Q1=max(p[1] for p in B)+3200;P0,Q0=int(P0//F*F),int(Q0//F*F);nx,nz=int((P1-P0)//F)+1,int((Q1-Q0)//F)+1;V=[]
  for j in range(nz):
    for i in range(nx):
      x,z=P0+i*F,Q0+j*F;q=FAR.loc((x,z),12)
      if not q:V.append(-30);continue
      s,l=q;d=abs(l);e_=max(0,s if r_==0 else 9962-s)
      if s<=N0+12 or s>=S1-12:c=W.at(N0 if r_==0 else S1);d=max(0,math.dist((x,z),c)-300)
      v=NAT[r_](x,z,True);v=6 if v is None else v;v=v+6*ss(700,2600,d)
      v=v*(1-ss(0,500,e_))+1*ss(0,500,e_);v=v*(1-ss(2500,3200,d))-3*ss(2500,3200,d)
      if e_>300:v=min(v,-3)
      if d<700 and e_<60:v-=14 if d<250 else 5
      elif e_>0:v=min(v,1.0)
      V.append(round(v*10))
  json.dump(dict(x=P0,z=Q0,g=F,nx=nx,nz=nz,v=V),open(D+'/orx/far%d.json'%r_,'w'),separators=(',',':'))
way['ring']=RING;json.dump(way,open(D+'/orx/way%d.tmp'%ONLY,'w'),separators=(',',':'))
# ---- roads
key=lambda x,z:(round(x*2),round(z*2))
def roads(r_):
  K=PK[r_];RD=[]
  for r,n in zip(K['roads'],K['roadNames']):
    Q=[[r[i],r[i+1],r[i+2]+DY[r_]] for i in range(2,len(r),3)];RD.append([r[0],r[1],Q,n])
  known={};nb=collections.defaultdict(set);need={}
  for wd,kd,Q,n in RD:
    if kd!=1:continue
    for p in Q:
      q=W.loc(p,16);k=key(*p[:2]);y=p[2]
      if q and -SEPF(q[0])-34<q[1]<10 and mine(p,q) and y<RAIL(q[0])+4.6:need[k]=None;continue
      known[k]=y
    for a,e in zip(Q,Q[1:]):
      ka,ke=key(*a[:2]),key(*e[:2]);l=max(1,math.dist(a[:2],e[:2]));nb[ka].add((ke,l));nb[ke].add((ka,l))
  for wd,kd,Q,n in RD:
    if kd==0:
      for p in(Q[0],Q[-1]):
        k=key(*p[:2]);q=W.loc(p,16)
        if k in need and q and p[2]>RAIL(q[0])+4.6:known[k]=p[2];need.pop(k)
  val=dict(known);[val.setdefault(k,(lambda L:sum(L)/len(L) if L else 10)([known[j] for j,_ in nb[k] if j in known])) for k in need]
  for _ in range(300):
    for k in need:
      L=nb[k]
      if L:v=sum(1/l for _,l in L);val[k]=sum(val[j]/l for j,l in L)/v
  o_=[]
  for wd,kd,Q,n in RD:
    if kd==1:
      o=[Q[0]]
      for a,e in zip(Q,Q[1:]):
        l=math.dist(a[:2],e[:2]);m=max(1,math.ceil(l/9)) if l<140 else max(1,math.ceil(l/20));a[2]=val.get(key(*a[:2]),a[2]);y1=val.get(key(*e[:2]),e[2])
        for k in range(1,m+1):o.append([a[0]+(e[0]-a[0])*k/m,a[1]+(e[1]-a[1])*k/m,a[2]+(y1-a[2])*k/m])
      for p in o:
        q=W.loc(p,6)
        if q and mine(p,q) and not deep(q[0],10):
          s,l=q;lo=-necf(s,2)+3 if s>5000 else SEPF(s)+13;d=max(0,-lo-l,l-4.5);y=RAIL(s)+6.0-max(0,d-wd/2-3)*.05
          if d<70:p[2]=max(p[2],y)
      Q=o
    if kd==2:
      q=W.loc(Q[len(Q)//2],16)
      if not n or not q:continue
      kd=0
    o_.append((wd,kd,Q,n))
  return o_
def trench(p):# does a place lie in the open trench or the dip, where no street of the ground can be?
  q=W.loc(p,4)
  if not q or not mine(p,q):return False
  w=wl(q[0]);return bool(w) and -SEPF(q[0])-lerp(w[2],q[0])-1<q[1]<lerp(w[3],q[0])+1
def emit(wd,kd,Q,n):
  run=None;last=None
  for p in Q:
    q=mine(p);ok=q and abs(q[1])<(1100 if wd>12 else 520) and not(kd==0 and trench(p));i=part(q[0]) if ok else None
    if run and i!=last:
      if ok and i is not None and last is not None:run.append(p)
      run=None
    if ok:
      if run is None:run=[p];OUT[i]['roads'].append((wd,kd,run,n))
      elif run[-1] is not p:run.append(p)
    last=i
for r_ in(ONLY,):
  for wd,kd,Q,n in roads(r_):
    if kd==0:# short steps, so that a street ends at the trench and not somewhere in it
      D_=[Q[0]]
      for a,e in zip(Q,Q[1:]):
        m=max(1,math.ceil(math.dist(a[:2],e[:2])/(6 if (lambda q:q and abs(q[1])<70)(W.loc(a,4)) or (lambda q:q and abs(q[1])<70)(W.loc(e,4)) else 60)))
        for k in range(1,m+1):D_.append([a[j]+(e[j]-a[j])*k/m for j in range(3)])
      Q=D_
    emit(wd,kd,Q,n)
ENDS=[p for o in OUT.values() for _,k,Q,_ in o['roads'] if k==1 and Q for p in(Q[0],Q[-1])]
for o in OUT.values():
  R=[]
  for wd,kd,Q,n in o['roads']:
    if len(Q)<2 or kd==0 and wd<5.4 and not n:continue
    Z=[Q[0]]
    for a,b_,c in zip(Q,Q[1:],Q[2:]):# points on a straight line say nothing
      l=math.dist(Z[-1][:2],c[:2]);t=((b_[0]-Z[-1][0])*(c[0]-Z[-1][0])+(b_[1]-Z[-1][1])*(c[1]-Z[-1][1]))/(l*l or 1);x=[Z[-1][j]+(c[j]-Z[-1][j])*t for j in range(3)]
      if math.dist(x[:2],b_[:2])>.12 or abs(x[2]-b_[2])>.12:Z.append(b_)
    Z.append(Q[-1]);R.append([wd,kd]+[R1(v) for p in Z for v in p[:3]])
  o['roads']=R
# ---- the other railways
RUN=lambda s:lerp([(-900,RAIL(-900)),(-700,4.1),(-560,3.5),(-240,3.5),(-100,3.1),(0,2.6)],s) if s>-900 else RAIL(s)
def lay(kind,Q,own=False):
  run=None;last=None
  for p in Q:
    q=mine(p);i=part(q[0]) if q else None
    if run and i!=last:
      if q:run.append(p)
      run=None
    if q:
      if run is None:run=[p];OUT[i]['rails'].append((kind,run))
      else:run.append(p)
    last=i
for r in NOR['rails']:
  Q=[(r[i],r[i+1],r[i+2]+DYN) for i in range(1,len(r),3)];L=[W.loc(p,14) for p in Q]
  if any(q is None for q in L) and r[0]==1:continue
  if r[0]==1 or len(L)>2 and all(q and abs(q[1]+SEPF(q[0])+3.6)<1.6 for q in L):continue# our own switches are js/switchwork.js; the old second bed is only weeds
  D_=[]
  for a,e in zip(Q,Q[1:]):
    n_=max(1,round(math.dist(a[:2],e[:2])/8))
    for k in range(n_):D_.append([a[j]+(e[j]-a[j])*k/n_ for j in range(3)])
  D_.append(list(Q[-1]))
  for p in D_:
    q=W.loc(p,14)
    if q and q[0]<0:
      s,l=q
      if l<-SEPF(s)-4 and l>-60:p[2]=RUN(s)
      elif s>-600:p[2]=3.55
  lay(r[0],D_)
for a,e in gaps(9962,14836,[d for d in DEC if d[0]>5000]):
  for k in range(3):lay(0,[[*W.at(s,necf(s,k)),RAIL(s)-drop(s)] for s in list(range(int(a),int(e),8))+[int(e)]])
for o in OUT.values():o['rails']=[[k]+[R2(v) for p in Q for v in p] for k,Q in o['rails'] if len(Q)>1]
# ---- buildings
area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def turn(p):
  a=sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)));return [R1(v) for q in (p if a>0 else p[::-1]) for v in q]
def home(p):
  x=sum(v[0] for v in p)/len(p);z=sum(v[1] for v in p)/len(p);q=mine((x,z))
  if not q or area(p)<14:return None
  E=[(p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t) for i in range(len(p)) for t in(0,.33,.67)]
  for v in E:
    a=W.loc(v,3)
    if not a:continue
    s,l=a
    if s>5000:
      if necf(s,2)-3.6<l<5.2:return None
    elif -SEPF(s)-(17.5 if s<-600 else 19)<l<4.6:return None
  return q
# what js/orx builds by hand: metres of the packs, metres to the side
HAND=json.loads(os.environ.get('HAND','[]')) or [(9998,-12),(11770,-9),(12504,-10),(13340,-9),(14500,-10)]
lost=collections.Counter()
for r_ in(ONLY,):
  K=PK[r_]
  for o,q in zip(K['own'],K['ownInfo']):
    p=[(o[i],o[i+1]) for i in range(3,len(o),2)]
    if q[4]=='roof':continue
    m=home(p)
    if not m:
      if mine(p[0]) and q[6]>200:lost['%d %d %s %s h%.0f a%d'%(q[0],q[1],q[3],q[4],o[1],q[6])]+=1
      continue
    if abs(m[1])>(900 if o[1]>24 else 520):continue
    n=part(m[0]);H_=o[1]
    if q[4]=='parking' and area(p)>700:OUT[n]['garages'].append([H_,max(1,round(H_/3.7))]+turn(p));continue
    st=2 if q[4] in('office','commercial') and H_>11 else 3 if H_<11 and area(p)>1400 and q[4] not in('apartments','school','church') else 0 if H_<9 and area(p)<900 else 1
    OUT[n]['own'].append([st,R1(H_),o[2]]+turn(p))
  for o in K['houses']:
    p=[(o[i],o[i+1]) for i in range(2,len(o),2)];m=home(p)
    if not m or abs(m[1])>(170 if o[0]==3 else 430):continue
    OUT[part(m[0])]['houses'].append([o[0],R1(o[1])]+[R1(v) for v in o[2:]])
  for f in K['flat']:
    P_=[(f[i],f[i+1]) for i in range(1,len(f),2)];m=mine((sum(v[0] for v in P_)/len(P_),sum(v[1] for v in P_)/len(P_)))
    if m:OUT[part(m[0])]['flat'].append([f[0]]+[R1(v) for v in f[1:]])
  for f in K['things'].get('wetland',[]):
    f=f if isinstance(f[0],(int,float)) else f[-1]
    if len(f)<6 or not isinstance(f[0],(int,float)):continue
    P_=[(f[i],f[i+1]) for i in range(0,len(f)-1,2)];m=mine((sum(v[0] for v in P_)/len(P_),sum(v[1] for v in P_)/len(P_)))
    if m:OUT[part(m[0])]['marsh'].append([R1(v) for p in P_ for v in p])
  for f,q in zip(K['water'],K['waterInfo']):
    if q[4]<900:continue
    for i,o in OUT.items():
      if (i<3)!=(r_==0):continue
      e=o['elev'];X=(e['x'],e['x']+e['g']*(e['nx']-1),e['z'],e['z']+e['g']*(e['nz']-1))
      if max(f[::2])>X[0] and min(f[::2])<X[1] and max(f[1::2])>X[2] and min(f[1::2])<X[3]:o['water'].append([R1(v) for v in f])
  T_=K['trees']
  for i in range(0,len(T_)-1,2):
    m=mine((T_[i],T_[i+1]))
    if m and abs(m[1])<420:OUT[part(m[0])]['trees']+=[R1(T_[i]),R1(T_[i+1])]
for k in lost:print('  in the way:',k)
for n,(i,o) in enumerate(OUT.items()):
  if (i<3)!=(ONLY==0):continue
  json.dump(o,open(D+'/orx/%d.json'%n,'w'),separators=(',',':'));print(n,o['s0'],o['s1'],'kB',os.path.getsize(D+'/orx/%d.json'%n)//1024,{k:len(v) for k,v in o.items() if isinstance(v,list)},o['elev']['nx'],o['elev']['nz'])
