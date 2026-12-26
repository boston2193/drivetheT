"""Turns OpenStreetMap extracts + public elevation samples into data/dline.json (Green Line D branch, Fenway to Riverside).
Usage: python3 -I build_dline.py <folder with route.json roadD.json bldD.json elevD.txt>. s = metres along the outbound track from just before Government Center, w = metres to its right."""
import json,math,collections,sys,os
S=sys.argv[1]+'/';out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','dline.json')
R=json.load(open(S+'route.json'))['d'];C=R['C'];N=len(C);A0=4600
LAT0,LON0=42.3420,-71.1220;kx=111320*math.cos(math.radians(LAT0));ky=111080
P=lambda g:((g['lon']-LON0)*kx,-(g['lat']-LAT0)*ky)
grid=collections.defaultdict(list)
for i,(x,z) in enumerate(C):
  if i*4>=A0-200:grid[int(x//60),int(z//60)].append(i)
def loc(p,R=3):
  b=1e18;k=None;a,c=int(p[0]//60),int(p[1]//60)
  for u in range(a-R,a+R+1):
    for v in range(c-R,c+R+1):
      for i in grid.get((u,v),()):
        d=(C[i][0]-p[0])**2+(C[i][1]-p[1])**2
        if d<b:b=d;k=i
  if k is None:return None
  a=C[max(0,k-1)];e=C[min(N-1,k+1)];l=math.dist(a,e);tx,tz=(e[0]-a[0])/l,(e[1]-a[1])/l;dx,dz=p[0]-C[k][0],p[1]-C[k][1];return k*4+dx*tx+dz*tz,-dx*tz+dz*tx
el=collections.defaultdict(dict)
for l in open(S+'elevD.txt'):
  q=l.split()
  if len(q)==3 and float(q[2])>-20:el[int(q[1])][int(q[0])]=float(q[2])
def series(w,step,a=A0,b=None):
  d=el[w];ks=sorted(d);o=[]
  for s in range(a,(b or N*4)+1,step):
    lo=[k for k in ks if k<=s];hi=[k for k in ks if k>s]
    if not lo:o.append(d[hi[0]])
    elif not hi:o.append(d[lo[-1]])
    else:u,v=lo[-1],hi[0];o.append(d[u]+(d[v]-d[u])*(s-u)/(v-u))
  return o
def blur(v,sg):
  n=int(sg*3);o=[]
  for i in range(len(v)):
    a=b=0
    for j in range(-n,n+1):
      g=math.exp(-.5*(j/sg)**2);a+=v[min(len(v)-1,max(0,i+j))]*g;b+=g
    o.append(a/b)
  return o
# rails: the middle of five samples in a row drops the spots where the survey saw a road above or below instead of the track
r=series(0,40);m=[sorted(r[max(0,i-2):i+3])[len(r[max(0,i-2):i+3])//2] for i in range(len(r))];y=blur(m,1.6)
Y=[[A0+i*40,round(v,2)] for i,v in enumerate(y) if A0+i*40>=4680]
print('grade max',max(abs(b[1]-a[1])/40 for a,b in zip(Y,Y[1:])),[(a,v) for a,v in Y[::12]])
g={str(w):[round(v,2) for v in series(w,80)] for w in(-60,-24,24,60)}
sp=[];last=4.2
for i in range(4500//4,N,6):
  v=R['sep'][i]
  v=-v if v is not None else last
  if 2.9<v<9:last=v
  sp.append(last)
sp=blur(sp,2);sep=[[4500+i*24,round(v,2)] for i,v in enumerate(sp)]
# roads: which pass above, which below
UNDER={'Glen Avenue','Elliot Street','Chestnut Street'}
rd={}
for e in json.load(open(S+'roadD.json'))['elements']:
  t=e['tags']
  if e['type']!='way' or not t.get('highway') or t.get('name') is None or t['highway'] in('footway','service'):continue
  q=[P(v) for v in e['geometry']]
  for a,b in zip(q,q[1:]):
    u,v=loc(a),loc(b)
    if u and v and (u[1]<=-2)!=(v[1]<=-2) and abs(u[0]-v[0])<120:
      f=(-2-u[1])/(v[1]-u[1]);s=u[0]+f*(v[0]-u[0]);L=math.hypot(v[0]-u[0],v[1]-u[1]);sk=(v[0]-u[0])/(v[1]-u[1])
      n=t['name'];w=float(t.get('width') or 12);un=n in UNDER or n=='Boylston Street' and s>15600
      k=(n,round(s/60));k=next((j for j in rd if j[0]==n and abs(rd[j][0]-s)<50),k)
      if k in rd:gap=abs(s-rd[k][0]);rd[k][3]=max(rd[k][3],w)+(gap if gap>8 else 0);rd[k][0]=(rd[k][0]+s)/2
      else:rd[k]=[s,n,1 if un else 0,w,max(-.8,min(.8,sk)),1 if t['highway']=='path' else 0]
roads=sorted([round(v[0],1),v[1],v[2],round(v[3],1),round(v[4],2),v[5]] for v in rd.values())
for q in roads:print(q)
stops=[['Fenway',4805],['Longwood',5396],['Brookline Village',6597],['Brookline Hills',7440],['Beaconsfield',8700],['Reservoir',9345],['Chestnut Hill',11011],['Newton Centre',13363],['Newton Highlands',14690],['Eliot',15872],['Waban',17263],['Woodland',18576],['Riverside',19420]]
b=[]
for e in json.load(open(S+'bldD.json'))['elements']:
  p=[P(q) for q in e.get('geometry',[])]
  if len(p)<4:continue
  if p[0]==p[-1]:p=p[:-1]
  # drop points that add nothing
  o=[]
  for i,q in enumerate(p):
    a,c=p[i-1],p[(i+1)%len(p)];
    if abs((q[0]-a[0])*(c[1]-a[1])-(q[1]-a[1])*(c[0]-a[0]))>.5*max(1,math.dist(a,c)):o.append(q)
  if len(o)<3:continue
  L=[loc(q) for q in o]
  if None in L:continue
  ar=sum(o[i-1][0]*o[i][1]-o[i][0]*o[i-1][1] for i in range(len(o)))/2
  if ar<0:o=o[::-1]
  s=sum(q[0] for q in L)/len(L);near=min(abs(q[1]+(2 if q[1]<0 else 0)) for q in L);sg=len({q[1]>0 for q in L})
  if abs(ar)<14 or near<5.5 or sg>1:continue
  t=e['tags'];lv=t.get('building:levels');b.append(dict(s=round(s),w=round(sum(q[1] for q in L)/len(L)),A=round(abs(ar)),t=t['building'],l=float(lv) if lv and lv.replace('.','').isdigit() else 0,n=t.get('name',''),p=[round(v,1) for q in o for v in q]))
b.sort(key=lambda q:q['s'])
water=[]
for e in json.load(open(S+'roadD.json'))['elements']:
  if e['type']=='way' and e['tags'].get('natural')=='water' and len(e['geometry'])>30:
    p=[P(q) for q in e['geometry']];q=[loc(v,5) for v in p];q=[v for v in q if v]
    water.append(dict(n=e['tags'].get('name',''),s=[round(min(v[0] for v in q)),round(max(v[0] for v in q))],p=[round(v,1) for a in p[::2] for v in a]))
for e in json.load(open(S+'pond.json'))['elements']:
  if e['type']=='relation' and e['tags'].get('natural')=='water':
    seg=[[P(q) for q in m['geometry']] for m in e['members'] if m.get('role')=='outer' and m.get('geometry')];p=seg.pop(0) if seg else []
    while seg:
      k=min(range(len(seg)),key=lambda i:min(math.dist(p[-1],seg[i][0]),math.dist(p[-1],seg[i][-1])));q=seg.pop(k);p+=q if math.dist(p[-1],q[0])<=math.dist(p[-1],q[-1]) else q[::-1]
    q=[v for v in (loc(v,5) for v in p) if v];print('relation',e['tags'].get('name'),len(p),[(round(min(v[0] for v in q)),round(max(v[0] for v in q)),round(min(v[1] for v in q)),round(max(v[1] for v in q)))] if q else '')
    if q:water.append(dict(n=e['tags'].get('name',''),s=[round(min(v[0] for v in q)),round(max(v[0] for v in q))],p=[round(v,1) for a in p[::2] for v in a]))
print(len(b),'buildings',[w['n'] for w in water],len(sep))
json.dump(dict(step=4,c=[round(v,2) for p in C for v in p],y=Y,sep=sep,g=g,g0=A0,gs=80,roads=roads,stops=stops,b=b,water=water),open(out,'w'),separators=(',',':'));print(os.path.getsize(out)//1024,'KB')
