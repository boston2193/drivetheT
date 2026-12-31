"""Turns the surveyed track points of the Blue Line into data/blue.json, in the coordinates every line of the game shares (js/city.js geo()).
Usage: python3 -I build_blue.py <the plan.md with the track points>.
s = metres along the outbound track, 0 at the Bowdoin stop, about 9548 at Wonderland. sep = how far the inbound track lies to the left. Map data (c) OpenStreetMap contributors (ODbL)."""
import json,math,re,sys,os
LAT0,LON0=42.3614,-71.0755;kx=111320*math.cos(math.radians(LAT0));ky=110950;STEP=4
t=open(sys.argv[1]).read();p2=t[t.index('## Part 2. Track points'):t.index('## Part 3.')]
def pts(name):
  b=p2[p2.index('#### '+name):];b=b.split('\n\n')[1]
  return[(int(s),((-71+int(b_)/1e6)-LON0)*kx,-((42+int(a)/1e6)-LAT0)*ky)for s,a,b_ in re.findall(r'(-?\d+):(\d+),(-?\d+)',b)]
O,I=pts('Outbound'),pts('Inbound')
def spline(P):
  # through every point, evenly spaced afterwards, so a bend is a bend and not a row of corners
  o=[]
  for i in range(len(P)-1):
    a,b=P[max(0,i-1)],P[i];c,d=P[i+1],P[min(len(P)-1,i+2)];n=max(1,int(math.dist(b[1:],c[1:])/1.5))
    t0=0;t1=math.dist(a[1:],b[1:])**.5 or 1e-3;t2=t1+(math.dist(b[1:],c[1:])**.5 or 1e-3);t3=t2+(math.dist(c[1:],d[1:])**.5 or 1e-3)
    for k in range(n):
      u=t1+(t2-t1)*k/n;q=[]
      for j in(1,2):
        A1=a[j] if i==0 else (t1-u)/(t1-t0)*a[j]+(u-t0)/(t1-t0)*b[j];A2=(t2-u)/(t2-t1)*b[j]+(u-t1)/(t2-t1)*c[j];A3=(t3-u)/(t3-t2)*c[j]+(u-t2)/(t3-t2)*d[j]
        if i==0:A1=b[j]+(u-t1)*0
        if i==len(P)-2:A3=c[j]
        B1=(t2-u)/(t2-t0)*A1+(u-t0)/(t2-t0)*A2;B2=(t3-u)/(t3-t1)*A2+(u-t1)/(t3-t1)*A3;q.append((t2-u)/(t2-t1)*B1+(u-t1)/(t2-t1)*B2)
      o.append((b[0]+(c[0]-b[0])*k/n,q[0],q[1]))
  return o+[P[-1]]
def lin(P,s,k):
  lo,hi=0,len(P)-1
  if s<=P[0][0]:return P[0][k]
  if s>=P[-1][0]:return P[-1][k]
  while hi-lo>1:
    m=(lo+hi)//2
    if P[m][0]<=s:lo=m
    else:hi=m
  a,b=P[lo],P[hi];return a[k]+(b[k]-a[k])*(s-a[0])/(b[0]-a[0])
So,Si=spline(O),spline(I);S0=0;S1=int(O[-1][0]//STEP)*STEP
C=[(lin(So,s,1),lin(So,s,2)) for s in range(S0,S1+1,STEP)]
def side(i):
  a,b=C[max(0,i-1)],C[min(len(C)-1,i+1)];l=math.dist(a,b);tx,tz=(b[0]-a[0])/l,(b[1]-a[1])/l;best=None
  for q in Si[::2]:
    dx,dz=q[1]-C[i][0],q[2]-C[i][1];al=dx*tx+dz*tz;w=-dx*tz+dz*tx
    if abs(al)<1.6 and -48<w<0 and(best is None or w>best):best=w
  return best
raw=[side(i) for i in range(len(C))];last=next(v for v in raw if v);miss=0
for i,v in enumerate(raw):
  if v is None:raw[i]=last;miss+=1
  last=raw[i]
sep=[]
for i in range(len(raw)):
  w=raw[max(0,i-3):i+4];sep.append(round(-sum(w)/len(w),2))
stat={'Bowdoin':0,'Government Center':227,'State':554,'Aquarium':949,'Maverick':2438,'Airport':3501,'Wood Island':4365,'Orient Heights':6110,'Suffolk Downs':6883,'Beachmont':7702,'Revere Beach':8908,'Wonderland':9548}
R=[]
for i in range(2,len(C)-2):
  a,b,c=C[i-2],C[i],C[i+2];A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);d=math.dist(a,b)*math.dist(b,c)*math.dist(a,c);R.append((d/(2*abs(A)) if A else 1e9,i*STEP))
print('points',len(O),len(I),'centre',len(C),'end',S1,'length',round(sum(math.dist(a,b) for a,b in zip(C,C[1:]))),'no other track at',miss,'tightest',sorted((round(r),s) for r,s in R)[:6])
print({k:(round(lin(So,s,1)),round(lin(So,s,2)),sep[min(len(sep)-1,s//STEP)]) for k,s in stat.items()})
here=os.path.dirname(os.path.abspath(__file__))
json.dump({'step':STEP,'c':[v for x,z in C for v in(round(x,2),round(z,2))],'sep':[[i*STEP,v] for i,v in list(enumerate(sep))[::4]]},open(os.path.join(here,'..','data','blue.json'),'w'),separators=(',',':'))
