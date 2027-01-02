"""Makes the files the E branch needs for Medford/Tufts out of the map pack:
  data/med/way.json    both tracks from Medford/Tufts to the Union Square junction with their measured heights, the wire poles, and which squares of land data/med brings along
  data/med/0..3.json   what stands beside them, in pieces of about three quarters of a mile (each read on the way there)
  data/med/far.json    the shape of the land further out
Usage: python3 -I build_medford.py <folder with medford.json and medford-way.json>
s = metres of the outbound track as the whole Green Line counts them (0 = just before Government Center, -7467 = the end at Medford/Tufts). x, z = the Green Line's own metres.
Map data (c) OpenStreetMap contributors and Overture Maps; heights: US Geological Survey; layout of walls and poles: MassGIS aerial."""
import json,math,os,sys,collections
S=sys.argv[1]+'/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data');os.makedirs(D+'/med',exist_ok=True)
M=json.load(open(S+'medford.json'));Y=json.load(open(S+'medford-way.json'));G0=json.load(open(D+'/glx.json'))
R1=lambda v:round(v,1);R2=lambda v:round(v,2)
def ss(a,e,x):t=max(0,min(1,(x-a)/(e-a)));return t*t*(3-2*t)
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
pts=lambda c:[(c[i],c[i+1]) for i in range(0,len(c),2)]
# ================================================================ the two tracks
S0=-7467;out=pts(M['c']);inn=pts(M['inbound'])
A,B_=out[0],out[8];l=math.dist(A,B_);t=((A[0]-B_[0])/l,(A[1]-B_[1])/l);pre=[(A[0]+t[0]*4*k,A[1]+t[1]*4*k) for k in range(70,0,-1)]
W=Line(pre+out,S0-280);END=-2580
RH=Y['railHeights'];ho=[(S0+4*i,v+.2) for i,v in enumerate(RH['outbound'])];RAIL=lambda s:lerp(ho,s)
hi=[]
for p,v in zip(inn,RH['inbound']):
  q=W.loc(p,4)
  if q and (not hi or q[0]>hi[-1][0]+.5):hi.append((q[0],v+.2))
sepL=[(s,abs(v)) for s,v in M['sep']];SEP=lambda s:max(3.3,lerp(sepL,s))
thin=lambda L,a,e:[[R1(s),R2(v)] for k,(s,v) in enumerate(L) if k%4==0 and a<=s<=e]
# the inbound track leaves the one from Union Square at the switch at -2424: the metres between come from the map of that branch
U=Line(pts(G0['out']),G0['s0']);ox,oz=G0['o'];link=None
for r in G0['rails']:
  p=[(r[i]+ox,r[i+1]+oz) for i in range(1,len(r),3)];a=U.loc(p[0],6);b=U.loc(p[-1],6)
  if a and b and abs(a[0]+2424)<4 and abs(b[0]+2670)<8:link=p
print('link',bool(link));link=link[::-1]
inA=[p for p in inn if W.loc(p,4)[0]<-2640]
e=inA[-1];k=min(range(len(link)),key=lambda i:math.dist(link[i],e));inA+=link[k+2:]
iu=pts(G0['inn']);e=inA[-1];k=min(range(len(iu)),key=lambda i:math.dist(iu[i],e));print('inbound joins at',U.loc(iu[k],4),round(math.dist(iu[k],e),2));inA=inA+iu[k+1:]
way=dict(s0=S0,step=4,out=[R2(v) for p in out if W.loc(p,4)[0]<-2570 for v in p],inn=[R2(v) for p in inA for v in p],ho=thin(ho,S0,-2640),hi=thin(hi,S0,-2640),poles=[[R1(p[0]),R1(p[1])] for p in Y['wirePoles']],dark=[[R1(p[0]),R1(p[1])] for p in Y['darkRoundPoles']])
n=len(way['out'])//2;print('outbound points',n,'last',way['out'][-2:],'next of the old map',G0['out'][(n*4+S0-G0['s0'])//4*2:(n*4+S0-G0['s0'])//4*2+2])
# ================================================================ the land beside them
CH=[-7700,-6400,-5200,-4020,-2944];part=lambda s:None if s<CH[0] or s>=CH[-1] else next(i for i in range(4) if s<CH[i+1])
REACH=620
def far_u(p):q=U.loc(p,12);return 999 if not q else math.hypot(q[1],max(0,G0['s0']-q[0]))# metres from the branch to Union Square
def mine(p,q=None):
  q=q or W.loc(p,22)
  if not q or part(q[0]) is None:return None
  return q if far_u(p)>200 else None
OVER=[[-6802,-6786,5.9],[-3520,-3484,4.0]]# here the line crosses a street on a bridge
deep=lambda s,m=0:next((b for b in OVER if b[0]-m<=s<=b[1]+m),None)
RB=[(b['from'],b['to']) for b in Y['bridgesOverUs']]+[(-4505,-4385),(-7430,-7399),(-6087,-6018)]
roofed=lambda s,m=0:next((b for b in RB if b[0]-m<=s<=b[1]+m),None)
X=Y['crossSections'];CX=X['heights'];OFF=sorted({*range(-36,17),*range(-68,-36,4),*range(17,71,4),70,-95,-120,95,120})
gd=M['ground'];go=sorted(range(13),key=lambda k:gd['off'][k])
def raw(s):# one section across the land, every metre near the tracks
  i=max(0,min(len(CX)-1,round((s-X['from'])/X['every'])));r=CX[i];g=gd['h'][max(0,min(len(gd['h'])-1,round((s-M['s0'])/gd['every'])))];g=[(gd['off'][k],g[k]) for k in go if g[k] is not None]
  return [lerp(g,o) if abs(o)>70 or r is None or r[o+70] is None else r[o+70] for o in OFF]
def clean(s):
  s=max(S0,min(-2960,s));b=deep(s,7)
  if b:return raw(b[0]-10 if s-b[0]<b[1]-s else b[1]+10)
  a=e=s
  while roofed(a,5) and a>S0-60:a-=3
  while roofed(e,5):e+=3
  if a==e:return raw(s)
  a=max(a,S0);t=(s-a)/(e-a) if e>a else 0;p,q=raw(a),raw(e);return[u+(v-u)*t for u,v in zip(p,q)]
# ---- the walls: where the ground beside the line stands up straight. Found in the survey, then drawn as calm lines
def runs(side):
  L=[]
  for q in Y['edges']:
    k=q[1] if side>0 else q[2];s=q[0];o=abs(k[0]) if k else 0
    ok=k and k[2]-k[1]>1.2 and -1.4<k[1]<1.5 and (1.8<o<12.5 if side>0 else 13<o<36);L.append((s,o if ok else None))
  R=[];c=[]
  for s,o in L:
    if o is None:
      if c and s-c[-1][0]>45:R.append(c);c=[]
      continue
    if c and (s-c[-1][0]>45 or abs(o-c[-1][1])>(5 if side>0 else 9)):R.append(c);c=[]
    c.append((s,o))
  if c:R.append(c)
  W_=[]
  for c in R:
    if c[-1][0]-c[0][0]<28:continue
    o=[q[1] for q in c];m=[sorted(o[max(0,i-3):i+4])[len(o[max(0,i-3):i+4])//2] for i in range(len(o))];m=smooth(m,4)
    if side>0:m=[max(v,3.05) for v in m]
    else:m=[max(v,SEP(s)+10.6) for v,(s,_) in zip(m,c)]
    P=[[R1(c[0][0]-6),R2(m[0])]]+[[R1(s),R2(v)] for (s,_),v in list(zip(c,m))[1:-1:2]]+[[R1(c[-1][0]+6),R2(m[-1])]]
    W_.append([P[0][0],P[-1][0],P])
  return W_
WR,WLf=runs(1),runs(-1)
# the station at the end stands in a cut with walls on both sides
WR=[w for w in WR if w[1]>-7330];WR.insert(0,[-7540,-7322,[[-7540,3.3],[-7322,3.3]]])
def merge(L,g):
  o=[L[0]]
  for w in L[1:]:
    if w[0]-o[-1][1]<g and not deep((w[0]+o[-1][1])/2,12):o[-1]=[o[-1][0],w[1],o[-1][2]+w[2]]
    else:o.append(w)
  return o
WR=merge(WR,70);WLf=merge(WLf,70)
print('right walls',[(round(a),round(b)) for a,b,_ in WR]);print('left walls',[(round(a),round(b)) for a,b,_ in WLf])
def row(s):
  r=clean(s);d=-2944-s
  return r
def med(L):return sorted(L)[len(L)//2]
OUT=[dict(s0=CH[i],s1=CH[i+1],roads=[],rails=[],own=[],mark=[],houses=[],flat=[],water=[],trees=[],garages=[],bridges=[b for b in OVER if CH[i]<=b[0]<CH[i+1]],wr=[w for w in WR if CH[i]<w[1] and w[0]<CH[i+1]],wl=[w for w in WLf if CH[i]<w[1] and w[0]<CH[i+1]]) for i in range(4)]
for i,o in enumerate(OUT):
  a,e=CH[i]-20,CH[i+1]+30;o['sec']=dict(s0=a,every=10,off=OFF,h=[[round(v*10) for v in row(s)] for s in range(a,e,10)])
P_=[]
for info,L in((M['ownInfo'],M['own']),(M['houseInfo'],M['houses'])):
  for q,o in zip(info,L):
    if q[7]:P_.append((o[-2],o[-1],q[7]))
for r in M['roads']:
  if r[1]==0:P_+=[(r[i],r[i+1],r[i+2]) for i in range(2,len(r),3) if r[i+2]>.5]
for s in range(S0,-2960,20):
  r=row(s)
  for o,v in zip(OFF,r):
    if abs(o) in(60,95,120):x,z=W.at(s,o);P_.append((x,z,v))
cell=collections.defaultdict(list)
for p in P_:cell[int(p[0]//100),int(p[1]//100)].append(p)
def nat(x,z,far=False):
  n=v=0;a,c_=int(x//100),int(z//100)
  for r in((1,3,7,12) if not far else (2,8,16)):
    for u in range(a-r,a+r+1):
      for k in range(c_-r,c_+r+1):
        for p in cell.get((u,k),()):d=(p[0]-x)**2+(p[1]-z)**2;g=1/(d+300)**1.5;n+=p[2]*g;v+=g
    if v:return n/v
  return None
G=50;B=[W.at(s) for s in range(CH[0],CH[-1]+1,40)];GX=int(min(p[0] for p in B)-800)//G*G;GZ=int(min(p[1] for p in B)-800)//G*G;NX=int(max(p[0] for p in B)+800-GX)//G+2;NZ=int(max(p[1] for p in B)+800-GZ)//G+2
# toward the branch to Union Square, whose land is flat, ours comes down to it
low=lambda p:ss(190,430,far_u(p))
own_=[[None]*NX for _ in range(NZ)];EL=[[0]*NX for _ in range(NZ)]
for j in range(NZ):
  for i in range(NX):
    p=(GX+i*G,GZ+j*G);q=W.loc(p,18)
    if not q or abs(q[1])>1000:continue
    v=nat(*p);v=2.3 if v is None else max(2.3,v);EL[j][i]=2.3+(v-2.3)*low(p)
    c=(p[0]+G/2,p[1]+G/2);q=W.loc(c,16)
    if q and abs(q[1])<REACH and part(q[0]) is not None and all(far_u((p[0]+a,p[1]+b))>200 for a in(0,G) for b in(0,G)):own_[j][i]=part(q[0])
best=set();todo={(i,j) for j in range(NZ) for i in range(NX) if own_[j][i] is not None}
while todo:
  st=[todo.pop()];c={st[0]}
  while st:
    i,j=st.pop()
    for u in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
      if u in todo:todo.discard(u);c.add(u);st.append(u)
  if len(c)>len(best):best=c
for n,o in enumerate(OUT):
  C={(i,j) for i,j in best if own_[j][i]==n};a0=min(i for i,_ in C);a1=min(NX-1,max(i for i,_ in C)+1);b0=min(j for _,j in C);b1=min(NZ-1,max(j for _,j in C)+1)
  o['elev']=dict(x=GX+a0*G,z=GZ+b0*G,g=G,nx=a1-a0+1,nz=b1-b0+1,v=[round(EL[j][i]*10) for j in range(b0,b1+1) for i in range(a0,a1+1)],on=''.join('1' if (i,j) in C else '0' for j in range(b0,b1) for i in range(a0,a1)))
way['land']=dict(x=GX,z=GZ,g=G,nx=NX,nz=NZ,on=''.join('1' if (i,j) in best else '0' for j in range(NZ) for i in range(NX)))
isl=lambda p:(int((p[0]-GX)//G),int((p[1]-GZ)//G)) in best
# ---- further out
F=120;X0=int((min(p[0] for p in B)-3000)//F*F);X1=max(p[0] for p in B)+2600;Z0=int((min(p[1] for p in B)-3000)//F*F);Z1=max(p[1] for p in B)+2600;nx,nz=int((X1-X0)//F)+1,int((Z1-Z0)//F)+1;V=[];FAR=Line([W.at(s) for s in range(CH[0],-2599,100)],CH[0],100,400)
for j in range(nz):
  for i in range(nx):
    p=(X0+i*F,Z0+j*F);q=FAR.loc(p,12);d=abs(q[1]) if q else 9999
    if not q:V.append(-30);continue
    if q[0]<CH[0]+40:d=max(0,math.dist(p,W.at(CH[0]))-100)
    fu=far_u(p);v=nat(*p,True);v=6 if v is None else v;v=v+9*ss(700,2400,d)*(1 if q[1]>0 else .55);v=v*(1-ss(2300,3000,d))-3*ss(2300,3000,d);v=-3+(v+3)*ss(500,1100,fu)
    if d<700:v=min(v,-3) if (isl(p) and d<480) else v-5
    V.append(round(v*10))
json.dump(dict(x=X0,z=Z0,g=F,nx=nx,nz=nz,v=V),open(D+'/med/far.json','w'),separators=(',',':'))
# ---- roads: the height of bridges between their ends comes from the survey of the bridges
key=lambda x,z:(round(x*2),round(z*2));BH=[(b['from'],b['to'],b['roadAboveSea']) for b in Y['bridgesOverUs']]+[(-4505,-4385,16.6)]
RD=[];known={};nb=collections.defaultdict(set);need={}
for r,n in zip(M['roads'],M['roadNames']):RD.append([r[0],r[1],[[r[i],r[i+1],r[i+2]] for i in range(2,len(r),3)],n])
def up(s):b=next((b for b in BH if b[0]-45<=s<=b[1]+45),None);return b and b[2]
for wd,kd,Q,n in RD:
  if kd!=1:continue
  for p in Q:
    q=W.loc(p,16);k=key(*p[:2])
    if q and -40<q[1]<14 and mine(p,q):
      if up(q[0]):known[k]=up(q[0])
      else:need[k]=None
      continue
    known[k]=p[2]
  for a,e in zip(Q,Q[1:]):ka,ke=key(*a[:2]),key(*e[:2]);l=max(1,math.dist(a[:2],e[:2]));nb[ka].add((ke,l));nb[ke].add((ka,l))
val=dict(known);[val.setdefault(k,(lambda L:sum(L)/len(L) if L else 15)([known[j] for j,_ in nb[k] if j in known])) for k in need]
for _ in range(300):
  for k in need:
    L=nb[k]
    if L:v=sum(1/l for _,l in L);val[k]=sum(val[j]/l for j,l in L)/v
trench=lambda p:(lambda q:bool(q and mine(p,q) and not deep(q[0],6) and -SEP(q[0])-15<q[1]<3.6))(W.loc(p,4))
def emit(wd,kd,Q,n):
  run=None;last=None
  for p in Q:
    q=mine(p);ok=q and isl(p) and abs(q[1])<(1000 if wd>12 else 520) and not(kd==0 and trench(p));i=part(q[0]) if ok else None
    if run and i!=last:
      if ok and i is not None and last is not None:run.append(p)
      run=None
    if ok:
      if run is None:run=[p];OUT[i]['roads'].append([wd,kd,run,n])
      elif run[-1] is not p:run.append(p)
    last=i
for wd,kd,Q,n in RD:
  if kd==1:
    o=[Q[0]]
    for a,e in zip(Q,Q[1:]):
      l=math.dist(a[:2],e[:2]);m=max(1,math.ceil(l/8));y0=val.get(key(*a[:2]),a[2]);y1=val.get(key(*e[:2]),e[2]);a[2]=y0
      for k in range(1,m+1):o.append([a[0]+(e[0]-a[0])*k/m,a[1]+(e[1]-a[1])*k/m,y0+(y1-y0)*k/m])
    for p in o:
      q=W.loc(p,6)
      if q and mine(p,q):
        s,l=q;d=max(0,-SEP(s)-15-l,l-3.6)
        if d<60:p[2]=max(p[2],RAIL(s)+6.1-max(0,d-wd/2-3)*.05)
    Q=o
  elif kd==2:
    if not n:continue
    kd=0
  if kd==0:
    D_=[Q[0]]
    for a,e in zip(Q,Q[1:]):
      q=W.loc(a,4);q2=W.loc(e,4);m=max(1,math.ceil(math.dist(a[:2],e[:2])/(5 if (q and abs(q[1])<70) or (q2 and abs(q2[1])<70) else 60)))
      for k in range(1,m+1):D_.append([a[j]+(e[j]-a[j])*k/m for j in range(3)])
    Q=D_
  emit(wd,kd,Q,n)
for o in OUT:
  R=[]
  for wd,kd,Q,n in o['roads']:
    if len(Q)<2 or kd==0 and wd<5.4 and not n:continue
    Z=[Q[0]]
    for a,b_,c in zip(Q,Q[1:],Q[2:]):
      l=math.dist(Z[-1][:2],c[:2]);t=((b_[0]-Z[-1][0])*(c[0]-Z[-1][0])+(b_[1]-Z[-1][1])*(c[1]-Z[-1][1]))/(l*l or 1);x=[Z[-1][j]+(c[j]-Z[-1][j])*t for j in range(3)]
      if math.dist(x[:2],b_[:2])>.12 or abs(x[2]-b_[2])>.12:Z.append(b_)
    Z.append(Q[-1]);R.append([wd,kd]+[R1(v) for p in Z for v in p[:3]])
  o['roads']=R
# ---- the commuter rail beside us. Ours are left out: js/green/med lays them
def lay(kind,Q):
  run=None;last=None
  for p in Q:
    q=mine(p);i=part(q[0]) if q and isl(p) else None
    if run and i!=last:
      if q:run.append(p)
      run=None
    if i is not None:
      if run is None:run=[p];OUT[i]['rails'].append((kind,run))
      else:run.append(p)
    last=i
skip=0
for r in M['rails']:
  Q=[(r[i],r[i+1],r[i+2]) for i in range(1,len(r),3)];L=[W.loc(p,14) for p in Q]
  if any(q is None for q in L):continue
  if all(-SEP(q[0])-1.2<q[1]<1.2 or not -7500<q[0]<-2900 for q in L):skip+=1;continue
  D_=[]
  for a,e in zip(Q,Q[1:]):
    n_=max(1,round(math.dist(a[:2],e[:2])/8))
    for k in range(n_):D_.append([a[j]+(e[j]-a[j])*k/n_ for j in range(3)])
  D_.append(list(Q[-1]))
  for p in D_:
    q=W.loc(p,14)
    if q and abs(q[1])<34 and q[0]<-3000:# the survey read the road where a bridge stands over the rails
      s,l=q;y=lerp(list(zip(OFF,row(s))),l)+.35;p[2]=y if abs(y-RAIL(s))<1.6 else RAIL(s)-.25
  lay(r[0],D_)
print('our own rails left out',skip)
def even(Q):
  h=[p[2] for p in Q];h=smooth(h,12) if len(h)>4 else h
  for p,v in zip(Q,h):p[2]=v
for o in OUT:
  for k,Q in o['rails']:even(Q)
  o['rails']=[[k]+[R2(v) for p in Q for v in p[:3]] for k,Q in o['rails'] if len(Q)>1]
# ---- buildings
area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def turn(p):
  a=sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)));return [R1(v) for q in (p if a>0 else p[::-1]) for v in q]
GONE=[(-7451,0),(-6446,0),(-4579,0),(-6437,4),(-6424,5),(-6413,12),(-4608,24),(-4223,14),(-3066,26),(-3054,27),(-4608,-47),(-4223,25),(-7411,9)]
# buildings with a face of their own (js/green/med/marks.js): metre, metres to the side
MARK={'cummings':(-7385,-44),'curtis':(-7297,25),'psych':(-7222,23),'bray':(-7153,20),'tech':(-6931,-30),'clic':(-6873,24),'town':(-6628,24),'bav':(-6527,23),'works':(-5890,-92),'maxwell':(-5608,38),'maxwell2':(-5678,30),'nurse':(-5413,30),'brick':(-5182,-56),'vernon':(-5121,-59),'old':(-4547,94),'high':(-4436,61),'pearl':(-4430,-42),'pearl2':(-4391,-51),'tower':(-4174,81),'cap':(-4006,37),'brown':(-3952,89),'prospect':(-3827,97),'drum':(-3764,-35),'shop':(-3623,16),'cataldo':(-3535,25),'joy':(-3226,37),'inner':(-3058,-48)}
lost=[]
def near_(q,L,a=4,b=4):return any(abs(q[0]-s)<=a and abs(q[1]-l)<=b for s,l in L)
def home(p,hard=True):
  x=sum(v[0] for v in p)/len(p);z=sum(v[1] for v in p)/len(p);q=mine((x,z))
  if not q or area(p)<14 or not isl((x,z)):return None
  if hard:
    E=[(p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t) for i in range(len(p)) for t in(0,.33,.67)]
    for v in E:
      a=W.loc(v,3)
      if a and -SEP(a[0])-13.5<a[1]<4.4:return None
  return q
for o,q in zip(M['own'],M['ownInfo']):
  p=[(o[i],o[i+1]) for i in range(3,len(o),2)]
  if q[4]=='roof' or near_(q,GONE):continue
  m=home(p)
  if not m:
    if q[6]>200 and part(q[0]) is not None and abs(q[1])<60:lost.append((q[0],q[1],q[3]))
    continue
  H_=o[1];n=part(m[0]);k=next((k for k,v in MARK.items() if near_(q,[v],1,1)),None)
  if k:OUT[n]['mark'].append([k,R1(H_)]+turn(p));continue
  if abs(m[1])>(900 if H_>24 else 520):continue
  if q[4]=='parking' and area(p)>700 and q[3]!='Dowling Hall':OUT[n]['garages'].append([H_,max(1,round(H_/3.7))]+turn(p));continue
  st=2 if q[4] in('office','commercial') and H_>11 else 3 if H_<11 and area(p)>1400 and q[4] not in('apartments','school','church') else 0 if H_<9 and area(p)<900 else 1
  OUT[n]['own'].append([st,R1(H_),o[2]]+turn(p))
for o,q in zip(M['houses'],M['houseInfo']):
  p=[(o[i],o[i+1]) for i in range(2,len(o),2)]
  if near_(q,GONE):continue
  m=home(p)
  if not m or abs(m[1])>(170 if o[0]==3 else 420):continue
  OUT[part(m[0])]['houses'].append([o[0],R1(o[1])]+[R1(v) for v in o[2:]])
for f in M['flat']:
  p=pts(f[1:]);c=(sum(v[0] for v in p)/len(p),sum(v[1] for v in p)/len(p));m=mine(c)
  if m and isl(c):OUT[part(m[0])]['flat'].append([f[0]]+[R1(v) for v in f[1:]])
for t in Y['trees']:
  p=(t[2],t[3]);m=mine(p)
  if m and isl(p) and not(-SEP(t[0])-16<t[1]<4.5) and t[4]>3:OUT[part(m[0])]['trees']+=[R1(t[2]),R1(t[3]),R1(t[4])]
print('in the way:',lost)
json.dump(way,open(D+'/med/way.json','w'),separators=(',',':'));print('way kB',os.path.getsize(D+'/med/way.json')//1024,'far kB',os.path.getsize(D+'/med/far.json')//1024,nx,nz)
for n,o in enumerate(OUT):
  json.dump(o,open(D+'/med/%d.json'%n,'w'),separators=(',',':'));print(n,o['s0'],o['s1'],'kB',os.path.getsize(D+'/med/%d.json'%n)//1024,{k:len(v) for k,v in o.items() if isinstance(v,list)},[m[0] for m in o['mark']],o['elev']['nx'],o['elev']['nz'])
