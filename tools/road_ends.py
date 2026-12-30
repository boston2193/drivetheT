# Raised roads that stop in the air (on the real map they go on in a tunnel, or meet a street that this game draws lower down) come down to where they belong.
# python3 -I tools/road_ends.py data/glx.json …   Changes 'roads' and writes 'portals': [x, z, direction x, direction z, width] for the ends that go underground. Running it twice changes nothing.
import json,math,sys
SL=.075
for f in sys.argv[1:]:
  g=json.load(open(f));R=g['roads'];Q=[[r[i:i+3] for i in range(2,len(r),3)] for r in R];rails=[[(r[i],r[i+1]) for i in range(1,len(r),3)] for r in g['rails']] if g.get('rails') and isinstance(g['rails'][0],list) else []
  def near(n,x,z):# other roads at this place: (their height there)
    o=[]
    for m,q in enumerate(Q):
      if m==n:continue
      for a,b in zip(q,q[1:]):
        if abs(a[0]-x)>90 or abs(a[1]-z)>90:continue
        d=(b[0]-a[0])**2+(b[1]-a[1])**2 or 1;t=max(0,min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/d))
        if math.hypot(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t)<R[m][0]/2+1:o.append((a[2]+(b[2]-a[2])*t,min(math.hypot(x-e[0],z-e[1]) for e in(q[0],q[-1]))<16))
    return o
  P=g.get('portals',[]);done=0;left=[];gone=set()# a last scrap of bridge that leads nowhere is left out
  for n,r in enumerate(R):
    if not r[1]:continue
    for e in(0,-1):
      q=Q[n] if e==0 else Q[n][::-1];x,z,h=q[0]
      if h<1:continue
      o=near(n,x,z)
      if any(abs(y-h)<1.6 for y,_ in o):continue
      ends=[y for y,t in o if t and y<h];to=max(ends) if ends else 0;L=sum(math.dist(a[:2],b[:2]) for a,b in zip(q,q[1:]))
      need=(h-to)/SL
      if need>L*1.35:left.append((n,round(h,1),round(L)));gone|={n}if L<30 else set();continue
      # finer steps along the part that comes down
      new=[];run=0
      for a,b in zip(q,q[1:]):
        l=math.dist(a[:2],b[:2]);k=max(1,math.ceil(l/12)) if run<need else 1
        for i in range(k):new.append([a[j]+(b[j]-a[j])*i/k for j in range(3)])
        run+=l
      new.append(q[-1]);run=0;s=max(SL,(h-to)/L if L else SL);prev=new[0]
      for v in new:
        run+=math.dist(v[:2],prev[:2]);prev=v;v[2]=min(v[2],to+.03+run*s)
      Q[n]=new if e==0 else new[::-1];done+=1
      if not ends:
        a,b=new[1],new[0];l=math.dist(a[:2],b[:2]) or 1;P.append([round(b[0],1),round(b[1],1),round((b[0]-a[0])/l,3),round((b[1]-a[1])/l,3),r[0]])
  g['roads']=[[r[0],r[1]]+[round(v,2) for p in q for v in p] for n,(r,q) in enumerate(zip(R,Q)) if n not in gone];g['portals']=P;json.dump(g,open(f,'w'),separators=(',',':'));print(f,'brought down',done,'portals',len(P),'left',left)
