"""Turns the street survey of a Green Line branch (City of Boston open street data, OpenStreetMap, laser heights) into data/<line>.json,
in the same shape as data/cbranch.json, so that the Beacon Street builder can raise it.
Usage: python3 build_street.py e <folder with heath-street.json, green_b_e/…> <folder with chains.json>
s = metres along the outbound track as the whole Green Line counts them; the file counts from OFF, w = metres to the right."""
import json,math,os,sys,bisect,collections,csv
line,src,osm=sys.argv[1:4];here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,here);import importlib;K=importlib.import_module('street_'+line)
J=json.load(open(os.path.join(src,K.FILE)));RD=json.load(open(os.path.join(src,'green_b_e',K.ROAD)));CH=json.load(open(os.path.join(osm,'chains.json')))
OFF,LEN,STEP,T2=K.OFF,K.LEN,4,-3.1;END=LEN+240;N=END//STEP+1;dist=math.dist
pairs=lambda a:[(a[i],a[i+1]) for i in range(0,len(a),2)]
def cum(p):
  s=[0]
  for a,b in zip(p,p[1:]):s.append(s[-1]+dist(a,b))
  return s
def at(p,s,q):
  if q<0 or q>s[-1]:
    a,b=(p[1],p[0]) if q<0 else(p[-2],p[-1]);l=dist(a,b) or 1;k=(-q if q<0 else q-s[-1])/l;return b[0]+(b[0]-a[0])*k,b[1]+(b[1]-a[1])*k
  i=max(0,min(len(s)-2,bisect.bisect(s,q)-1));t=(q-s[i])/((s[i+1]-s[i]) or 1);return p[i][0]+t*(p[i+1][0]-p[i][0]),p[i][1]+t*(p[i+1][1]-p[i][1])
def table(t,q):
  i=bisect.bisect([a[0] for a in t],q)
  if i==0:return t[0][1]
  if i==len(t):return t[-1][1]
  a,b=t[i-1],t[i];return a[1]+(b[1]-a[1])*(q-a[0])/(b[0]-a[0])
def blur(v,sg):
  n=int(sg*3);g=[math.exp(-.5*(j/sg)**2) for j in range(-n,n+1)];o=[]
  for i in range(len(v)):
    a=b=0
    for j in range(-n,n+1):k=min(len(v)-1,max(0,i+j));a+=v[k]*g[j+n];b+=g[j+n]
    o.append(a/b)
  return o
def median(v,n):return [sorted(v[max(0,i-n):i+n+1])[len(v[max(0,i-n):i+n+1])//2] for i in range(len(v))]
# ---------- the outbound track: the tunnel part from the map, the rest from the survey, moved to where the rails are seen
full=CH[K.OUT];fs=cum(full);g0=J['s0'];raw=pairs(J['c'])
def track(s):
  if s<g0:return at(full,fs,s+K.CHAIN)
  f=min(len(raw)-1.001,(s-g0)/J['step']);i=int(f);t=f-i;return raw[i][0]+(raw[i+1][0]-raw[i][0])*t,raw[i][1]+(raw[i+1][1]-raw[i][1])*t
def normal(f,s):
  a,b=f(s-1.5),f(s+1.5);l=dist(a,b) or 1;return -(b[1]-a[1])/l,(b[0]-a[0])/l
seen=[[q[0],(q[1]+q[2])/2+1.55] for q in RD['railsSeen'] if -6<q[2]<-1.2 and abs(q[1])<1.8]
ks=[q[0] for q in seen];sv=blur(median([q[1] for q in seen],3),3);seen=[[a,b] for a,b in zip(ks,sv)]
def moved(s):
  x,z=track(s);n=normal(track,s);k=table(seen,s)*min(1,max(0,(s-K.PORTAL)/40))*(1 if s<K.AXIS else max(0,1-(s-K.AXIS)/25));return x+n[0]*k,z+n[1]*k
# past AXIS the street goes its own way (the track turns off into its loop)
if K.AXIS<1e5:
  rd=[q for q,n in zip(J['roads'],J['roadNames']) if n==K.ON];seg=[[(q[i],q[i+1],q[i+2]) for i in range(2,len(q),3)] for q in rd]
  A=moved(K.AXIS);pts=sum(seg,[]);B0=moved(K.AXIS-20);ux,uz=A[0]-B0[0],A[1]-B0[1];road=[]
  cur=[p for p in seg if min(dist(A,q[:2]) for q in p)<25 or p[0][1]>A[1]-60 or p[-1][1]>A[1]-60];nodes={}
  # follow the centre line outward from A, piece by piece
  left=[p for p in seg];pos=A;path=[]
  def onseg(p):
    b=1e9;k=None
    for i in range(len(p)-1):
      a,c=p[i],p[i+1];d2=(c[0]-a[0])**2+(c[1]-a[1])**2 or 1;t=min(1,max(0,((A[0]-a[0])*(c[0]-a[0])+(A[1]-a[1])*(c[1]-a[1]))/d2));q=(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t);e=dist(q[:2],A)
      if e<b:b=e;k=(i,q)
    return b,k
  best=min(left,key=lambda p:onseg(p)[0]);_,(i,q)=onseg(best);fwd=(best[i+1][0]-best[i][0])*ux+(best[i+1][1]-best[i][1])*uz>0
  path=[q]+(best[i+1:] if fwd else best[:i+1][::-1]);left.remove(best)
  while len(path)<400:
    e=path[-1];c=[p for p in left if dist(p[0][:2],e[:2])<1 or dist(p[-1][:2],e[:2])<1]
    if not c:break
    p=c[0];left.remove(p);path+=(p if dist(p[0][:2],e[:2])<1 else p[::-1])[1:]
  ps=cum([p[:2] for p in path]);ph=[[a,p[2]] for a,p in zip(ps,path) if p[2]>.5];n=normal(lambda s:moved(min(s,K.AXIS)),K.AXIS-3);o0=(A[0]-path[0][0])*n[0]+(A[1]-path[0][1])*n[1]
  def axis(s):
    if s<=K.AXIS:return moved(s)
    f=lambda q:at([p[:2] for p in path],ps,q);x,z=f(s-K.AXIS);m=normal(f,max(1.5,s-K.AXIS));return x+m[0]*o0,z+m[1]*o0
else:axis=moved
pre=[axis(OFF+k) for k in range(-40,END+41,2)]
# the same smoothing as the C, and even steps of 4 m along the result up to the junction, so that metres stay metres
def soft(k):
  w=X=Z=0
  for j in range(-8,9):
    g=math.exp(-.5*(j/4)**2);i=(k+j*1.5+40)/2;i=min(len(pre)-1.001,max(0,i));a=int(i);t=i-a;X+=(pre[a][0]+(pre[a+1][0]-pre[a][0])*t)*g;Z+=(pre[a][1]+(pre[a+1][1]-pre[a][1])*t)*g;w+=g
  return X/w,Z/w
C=[soft(i*STEP) for i in range(N)]
F=[]
for i in range(N):
  a=C[max(0,i-1)];b=C[min(N-1,i+1)];l=dist(a,b);tx,tz=(b[0]-a[0])/l,(b[1]-a[1])/l;F.append((C[i],(-tz,tx),(tx,tz)))
def loc(p):
  b=1e18;k=0
  for i in range(0,N,5):
    d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
    if d<b:b=d;k=i
  for i in range(max(0,k-5),min(N,k+6)):
    d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
    if d<b:b=d;k=i
  c,r,t=F[k];dx,dz=p[0]-c[0],p[1]-c[1];return k*STEP+dx*t[0]+dz*t[1],dx*r[0]+dz*r[1]
S=[OFF+i*STEP for i in range(N)];shift=lambda s:table(seen,s)*(1 if s<K.AXIS else 0)
# ---------- heights
rh=RD['railHeights'];r0=rh['from'];rv=rh['outbound'];rail=[[r0+4*i,y] for i,y in enumerate(rv) if r0+4*i<K.AXIS]
if K.AXIS<1e5:rail+=[[K.AXIS+a,y] for a,y in ((a,rail[-1][1]+(table(ph,a)-table(ph,0))) for a in range(4,int(ps[-1]),8))]
deep=K.DEEP;yR=[table(deep,s) if s<r0 else table(rail,s) for s in S];yT=[y-.12 for y in blur(yR,2)]
G=J['ground'];off=G['off']
def land(s,w):
  i=min(len(G['h'])-1.001,max(0,(s-g0)/G['every']));a=int(i);t=i-a;o=sorted(zip(off,range(len(off))));v=[]
  for r in(a,a+1):v.append(table([[q,G['h'][r][k]] for q,k in o if G['h'][r][k] is not None],w))
  return v[0]+(v[1]-v[0])*t
low=lambda s,w:min(land(s-12,w),land(s,w),land(s+12,w))
st=[1 if K.ST[0]<=s<K.ST[1] else 0 for s in S]
def side(g):
  y=[];h=[];f=[]
  for i,s in enumerate(S):
    r=yR[i]+.0;e=s-K.AXIS if s>K.AXIS else 0
    y.append(r if s>=K.PORTAL+100 or st[i] else max(r,min(land(max(s,g0),g*12),land(max(s,g0),g*12)))*1.0)
    q=min(s,K.AXIS);d=r-table(rail,q) if e else 0;h.append(low(q,g*35)+d);f.append(low(q,g*60)*.35+low(q,g*120)*.65+d)
  return blur(y,2.5),blur(median(h,3),5),blur(median(f,4),8)
yN,hN,fN=side(1);yS,hS,fS=side(-1)
for i,s in enumerate(S): # in the street the road and the rails are one surface
  if st[i]:yN[i]=yS[i]=yT[i]+.115
# the land a short way off never stands more than a retaining wall above or below the road
for h,y in((hN,yN),(hS,yS)):
  for i in range(N):h[i]=min(y[i]+K.STEEP,max(y[i]-K.STEEP,h[i]))
# ---------- kerbs, from the painted cross-sections
kb=collections.defaultdict(dict)
for q in RD['strips']:
  k=sorted(a for a,t in q[1:] if t=='K');s=q[0];d=shift(s)
  if K.ST[0]<=s<K.ST[1]:
    r=[a for a in k if 5<a<11];l=[-a for a in k if -13<a<-9]
    if r:kb['nO'][s]=r[0]-d
    if l:kb['sO'][s]=min(l)+d
  else:
    r=[a for a in k if 1.5<a<17];l=sorted(-a for a in k if -18<a<-3.5)
    if len(r)>1 and r[0]<6.6 and 6<r[1]-r[0]<9.5:kb['nI'][s]=r[0]-d;kb['nO'][s]=r[1]-d
    if len(l)>1 and l[0]<10.9 and 6<l[1]-l[0]<9.8:kb['sI'][s]=l[0]+d;kb['sO'][s]=l[1]+d
def line_(k,a,b):
  t=sorted((s,v) for s,v in kb[k].items() if a<=s<b);t=[[s,v] for (s,_),v in zip(t,median([v for _,v in t],2))];return t
def arr(k,inner):
  res=line_(k,0,K.ST[0]);sr=[] if inner is not None else line_(k,*K.ST);o=[]
  for s in S:
    if K.ST[0]<=s<K.ST[1]:o.append(inner if inner is not None else table(sr,s))
    else:o.append(table(res,s) if s<K.ST[0] or not K.AFTER else table(K.AFTER[k],s))
  return o
mix=lambda v:blur(v,1.3)
if hasattr(K,'KERBS'):
  st_=dict((q[0],[a for a,t in q[1:] if t=='K']) for q in RD['strips']);r4=K.PORTAL-31
  def kerb_(k):
    v=[]
    for s in S:
      e=table(K.KERBS[k],s);g=1 if k[0] in 'nr' else -1;near=[abs(a-shift(s)) for a in st_.get(round((s-4100)/4)*4+4100,[]) if a*g>0];a=min(near,key=lambda a:abs(a-e),default=None);v.append(a if a is not None and abs(a-e)<1.6 and s<K.AXIS else e)
    return blur(median(v,3),1.6)
  nI,nO,sI,sO=(kerb_(k) for k in('nI','nO','sI','sO'));nI=[max(2.2,v) for v in nI];sI=[max(5.45,v) for v in sI]
else:
  nI,sI,nO,sO=arr('nI',1.62),arr('sI',4.72),mix(arr('nO',None)),mix(arr('sO',None));bI=mix(nI),mix(sI)
  nI=[1.62 if t else max(2.35,v) for t,v in zip(st,bI[0])];sI=[4.72 if t else max(5.45,v) for t,v in zip(st,bI[1])]
for a,b,k,v in K.KERB:
  for i,s in enumerate(S):
    if a<=s<b:dict(nI=nI,nO=nO,sI=sI,sO=sO)[k][i]=v
service={};nX,sX=nO,sO
if getattr(K,'SERVICE',None):
  cs=RD['crossSections'];xs=lambda s,a,b:[v for r in range(max(0,round((s-cs['from'])/cs['every'])-1),min(len(cs['heights']),round((s-cs['from'])/cs['every'])+2)) for o,v in enumerate(cs['heights'][r]) if v is not None and a<=cs['firstOffset']+o*cs['offsetStep']<=b]
  mid=lambda v,e:sorted(v)[len(v)//2] if v else e
  for g,A,B_,Y_,O_,y in((1,'rA','rB','rY',nO,yN),(-1,'mA','mB','mY',sO,yS)):
    a=kerb_(A);b=kerb_(B_);h=[];on=[any(q==g and u<=s<v for q,u,v in K.SERVICE) for s in S]
    for i,s in enumerate(S):
      lo,hi=sorted((g*(a[i]+1),g*(b[i]-1)));h.append(mid(xs(s,lo,hi),None) if on[i] else None)
    last=None
    for i in range(N):
      if h[i] is None and on[i]:h[i]=last if last is not None else y[i]
      last=h[i] if on[i] else None
    z=[v if v is not None else y[i] for i,v in enumerate(h)];z=blur(median(z,3),2.5)
    service[A]=[max(O_[i]+1.2,a[i]) if on[i] else 0 for i in range(N)];service[B_]=[max(service[A][i]+5.6,b[i]) if on[i] else 0 for i in range(N)];service[Y_]=[z[i] if on[i] else 0 for i in range(N)]
  # the avenue itself: height between its kerbs
  for g,I_,O_,y in((1,nI,nO,yN),(-1,sI,sO,yS)):
    v=[]
    for i,s in enumerate(S):
      lo,hi=sorted((g*(I_[i]+1),g*(O_[i]-1)));v.append(mid(xs(s,lo,hi),y[i]) if K.PORTAL+20<s<K.AXIS else y[i])
    y[:]=blur(median(v,3),2.5)
  nX=[max(a,b) for a,b in zip(nO,service['rB'])];sX=[max(a,b) for a,b in zip(sO,service['mB'])]
lN=[K.LANES(s)[0] for s in S];lS=[K.LANES(s)[1] for s in S]
# ---------- buildings
area=lambda p:sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
near=lambda p:min((p[0]-c[0])**2+(p[1]-c[1])**2 for c in C[::6])**.5
rows=list(csv.DictReader(open(os.path.join(src,'green_b_e',K.HOUSES))));num=lambda x:float(x) if x else 0
tax=[(num(r['x']),num(r['z']),num(r['floors']),r['facade'],r['address'],num(r['height_m']),num(r['year_built'])) for r in rows if r['x']]
rawb=[]
for key,info,o in(('own','ownInfo',3),('houses','houseInfo',2)):
  for q,f in zip(J[key],J[info]):
    p=pairs(q[o:])
    if len(p)>1 and dist(p[0],p[-1])<.05:p=p[:-1]
    if len(p)<3:continue
    A=area(p)
    if A<0:p=p[::-1]
    A=abs(A)
    if A<14:continue
    rawb.append((p,A,q[1],f,key))
ek=lambda a,b:tuple(sorted([(round(a[0]*2),round(a[1]*2)),(round(b[0]*2),round(b[1]*2))]))
cnt=collections.Counter(ek(p[i],p[(i+1)%len(p)]) for p,*_ in rawb for i in range(len(p)))
B=[];used=collections.Counter();miss=[]
for p,A,h,f,key in rawb:
  cx=sum(a[0] for a in p)/len(p);cz=sum(a[1] for a in p)/len(p);d=near((cx,cz))
  if d>(720 if h>=34 else 225):continue
  q=[loc(a) for a in p];k=min(range(len(q)),key=lambda i:abs(q[i][1]));s=sum(a[0] for a in q)/len(q);w=q[k][1];c0=loc((cx,cz));g=1 if c0[1]>0 else -1
  if s>LEN+80 or s<20:continue
  ab=[abs(a[1]) for a in q];i=min(N-1,max(0,round(s/STEP)))
  if min(ab)<(nX[i] if g>0 else sX[i])+.4 and d<80 and not(s>K.AXIS-OFF):print('in the road, left out',round(s+OFF),round(w,1),round(A),f[3]);continue
  if s>K.AXIS-OFF and g<0 and abs(w)<62 and A<60:continue # the hut in the loop is built by hand
  t=min(tax,key=lambda r:(r[0]-cx)**2+(r[1]-cz)**2);ok=dist(t[:2],(cx,cz))<max(6,A**.5*.6);fl=t[2] if ok else 0
  b=dict(t=f[4] or '',n='',a='',l=0,h=round(h,1),A=round(A),s=round(s,1) if d<95 else None,w=round(w,1) if d<95 else None,p=[round(c,2) for a in p for c in a],m=[i for i in range(len(p)) if cnt[ek(p[i],p[(i+1)%len(p)])]>1])
  s0,s1=min(a[0] for a in q)+OFF,max(a[0] for a in q)+OFF;mid=s+OFF;hit=None
  for r in K.LOOK:
    if r[0]==g and r[1]-1.5<=mid<=r[2]+1.5 and abs(w)<r[3].get('to',48) and abs(w)>=r[3].get('from',0) and A>=r[3].get('A',0):hit=r;break
  fa=(t[3] if ok else '').lower();wood='wood' in fa or 'vinyl' in fa or 'frame' in fa or 'alum' in fa or 'clap' in fa
  b['l']=max(1,round(fl)) if fl else max(1,round((h-1.2)/3.15))
  if abs(b['l']*3.2+1.2-h)>6:b['l']=max(1,round((h-1.2)/3.2))
  if hit:
    o=dict(hit[3]);used[(hit[0],hit[1])]+=1
    for k2 in('to','from','A'):o.pop(k2,None)
    if o.get('st')=='gone':continue
    b['l']=o.pop('l',b['l']);b['h']=o.pop('h',b['h']);b['o']=o
  else:
    b['o']={'st':'wood' if wood or(h<12.5 and A<190 and key=='houses') else 'block'}
    if b['s'] is not None and abs(w)<34:miss.append((round(mid),round(w),h,round(A),fa))
  B.append(b)
print(len(B),'buildings; rows never used',[r[:3] for r in K.LOOK if not used[(r[0],r[1])] and r[3].get('st')!='gone']);print('no description',sorted(miss))
# ---------- side streets and where they meet the kerbs
X=[];mouths=[]
for q,n in zip(J['roads'],J['roadNames']):
  if q[1]!=0 or q[0]<4.5:continue
  p=[(q[i],q[i+1]) for i in range(2,len(q),3)]
  if min(near(a) for a in p)>225:continue
  L=[loc(a) for a in p];main=n in K.MAIN and all(abs(a[1])<getattr(K,'WIDE',26) or a[0]<5 for a in L)
  if main or all(a[0]>LEN+60 for a in L):continue
  wd={11:9,8:8.4,12.5:11,5:4.6,5.5:4.6,9.5:9,6.2:5}.get(q[0],q[0]);X.append(dict(n=n,w=wd,c=q[0]<6,p=[round(c,2) for a in p for c in a]))
  for a,b in zip(L,L[1:]):
    if abs(a[0]-b[0])>90 or min(abs(a[1]),abs(b[1]))>70:continue
    for sg,O in((1,nX),(-1,sX)):
      i=min(N-1,max(0,round((a[0]+b[0])/2/STEP)));k=sg*(O[i]+2)
      if (a[1]<=k)!=(b[1]<=k):u=(k-a[1])/(b[1]-a[1]);mouths.append([round(a[0]+u*(b[0]-a[0]),1),sg,wd,n])
mouths.sort();mm=[[a-OFF,b,c,d] for a,b,c,d in K.MOUTHS]
for m in mouths: # a street drawn twice has one mouth
  if any(m[1]==o[1] and abs(m[0]-o[0])<(m[2]+o[2])/2 and not(m[3] and o[3] and m[3]!=o[3]) for o in mm):continue
  if not any(a<=m[0]+OFF<=b and g==m[1] for a,b,g in K.NOMOUTH):mm.append(m)
mm.sort(key=lambda m:m[0])
# ---------- street furniture, trees, signs
g1=lambda p,nd=1:[round(v,nd) for v in p]
def put(t,lim=60):
  o=[]
  for q in t:
    if not isinstance(q[2],(int,float)) or not isinstance(q[3],(int,float)):continue
    s,w=loc((q[2],q[3]))
    if 330<s<LEN+40 and abs(w)<lim:o.append((s,w,q))
  return o
lamps=[g1([s,w])+[{'Pendant':0,'Acorn':1,'Acorn (Black Top)':1,'Rectilinear':2,'Arietta (Black)':3,'Arietta':4,'Cobrahead':4,**getattr(K,'LAMPS',{})}.get(q[4],4)] for s,w,q in put(RD['lamps'],getattr(K,'WIDE',30))]
trees=[g1([s,w,q[4],q[5]]) for s,w,q in put(RD['trees'],60)]
poles=[g1([s,w]) for s,w,q in put(RD['trolleyPoles'],12)]
pick=lambda k,lim=24:[g1([s,w]) for s,w,q in put(RD[k],lim)]
codes=collections.OrderedDict();signs=[]
for s,w,q in put(RD['signs'],getattr(K,'WIDE',22)):
  t=K.SIGNS.get(q[5])
  if t is not None:signs.append(g1([s,w])+[t])
paint=[g1([s,w])+[K.PAINT[q[4]]] for s,w,q in put(RD['paint'],20) if q[4] in K.PAINT]
far=[]
for e in J['trees'] if isinstance(J['trees'],list) else[]:pass
tr=J['trees'];far=[round(v,1) for i in range(0,len(tr)-1,2) for v in tr[i:i+2]] if tr and isinstance(tr[0],(int,float)) else []
r2=lambda v:[round(x,2) for x in v]
D=dict(step=STEP,len=LEN,off=OFF,c=[round(c,2) for a in C for c in a],yT=r2(yT),yN=r2(yN),yS=r2(yS),hN=r2(hN),hS=r2(hS),fN=r2(fN),fS=r2(fS),nI=r2(nI),nO=r2(nO),sI=r2(sI),sO=r2(sO),lN=lN,lS=lS,dN=[0]*N,dS=[0]*N,st=st,
  stops=[[n,round(a-OFF,1),round(b-OFF,1)] for n,a,b in K.STOPS],gaps=[[round(c-OFF,1),w,n]+([True] if x else []) for c,w,n,x in K.GAPS],mouths=mm,streets=X,trees=far,parks=[],shops=[],b=B,
  x=dict(lamps=lamps,trees=trees,poles=poles,hyd=pick('hydrants'),cab=pick('signalCabinets'),bins=pick('bins'),racks=pick('bikeRacks'),call=pick('fireCallBoxes'),signs=signs,paint=paint,**K.extra(globals())))
out=os.path.join(here,'..','data',K.OUTFILE);json.dump(D,open(out,'w'),separators=(',',':'),ensure_ascii=False);print(os.path.getsize(out)//1024,'KB',len(X),'streets',len(mm),'mouths',{k:len(v) for k,v in D['x'].items()})
if getattr(K,'TUNNEL',None):
  g=json.load(open(os.path.join(here,'..','data','green.json')));st0=g['step'];old=pairs(g['c']);n=int(getattr(K,'TUNNEL_END',3780)/st0);tc=[];off=0
  for i in range(n):
    s=i*st0;p=at(full,fs,s+K.CHAIN);q=old[i] if i<len(old) else p;k=min(1,max(0,(s-K.TUNNEL)/40))
    if s<K.TUNNEL:off=max(off,dist(p,q))
    u=axis(s) if s>OFF+236 else p
    v=min(1,max(0,(s-OFF-236)/40));p=(p[0]+(u[0]-p[0])*v,p[1]+(u[1]-p[1])*v);tc+=[round(q[j]+(p[j]-q[j])*k,2) for j in(0,1)]
  json.dump(dict(step=st0,c=tc),open(os.path.join(here,'..','data',line+'tunnel.json'),'w'),separators=(',',':'));print('tunnel: step',st0,'furthest from the old line',round(off,2))
if '-v' in sys.argv:
  for i in range(80,N,12):print(S[i],'R',round(nI[i],1),round(nO[i],1),'L',round(sI[i],1),round(sO[i],1),'y',round(yT[i],1),round(yN[i],1),round(yS[i],1),'h',round(hN[i],1),round(hS[i],1),'f',round(fN[i],1),round(fS[i],1))
  print('mouths',[[round(m[0]+OFF),m[1],m[2],m[3]] for m in mm])
