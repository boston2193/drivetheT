# Parking lots and sports courts for the long stretches, from OpenStreetMap (the first map data had left them out). Adds to "flat": [1, x, z, ...] = parking, and "court": [[kind, x, z, ...]].
# python3 tools/add_parking.py <folder for the downloads>
import json,sys,math,os,time,urllib.request,urllib.parse
W=sys.argv[1];os.makedirs(W,exist_ok=True)
RED=(42.3614,-71.0755,111320*math.cos(math.radians(42.3614)),110950);GRN=(42.3420,-71.1220,111320*math.cos(math.radians(42.3420)),111080)
SETS=[('orx',[f'data/orx/{i}.json' for i in range(7)],RED),('brt',[f'data/brt/{i}.json' for i in range(8)],RED),('ash',['data/ashmont.json'],RED),('med',[f'data/med/{i}.json' for i in range(4)],GRN)]
def near(p,P,lim):
    best=1e9;x,z=p
    for i in range(0,len(P)-3,2):
        ax,az,bx,bz=P[i],P[i+1],P[i+2],P[i+3];dx,dz=bx-ax,bz-az;l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/l));best=min(best,math.hypot(x-ax-t*dx,z-az-t*dz))
    return best
for name,files,(la,lo,kx,ky) in SETS:
    D=[json.load(open(f)) for f in files]
    B=[]
    for d in D:
        e=d['elev'];B.append((e['x'],e['z'],e['x']+e['g']*(e['nx']-1),e['z']+e['g']*(e['nz']-1),e))
    x0=min(b[0] for b in B);x1=max(b[2] for b in B);z0=min(b[1] for b in B);z1=max(b[3] for b in B)
    box=f'{la-z1/ky:.5f},{lo+x0/kx:.5f},{la-z0/ky:.5f},{lo+x1/kx:.5f}';fn=f'{W}/{name}.json';print(name,box)
    if not os.path.exists(fn):
        q=f'[out:json][timeout:60];(way["amenity"="parking"]["parking"!~"underground|multi-storey|rooftop|street_side|lane"]({box});way["leisure"="pitch"]["sport"~"tennis|basketball"]({box}););out geom;'
        r=urllib.request.Request('https://overpass-api.de/api/interpreter',urllib.parse.urlencode({'data':q}).encode(),{'User-Agent':'map-data-script/1.0'});open(fn,'wb').write(urllib.request.urlopen(r,timeout=70).read());time.sleep(2)
    n=[0,0]
    for d in D:d['flat']=[f for f in d['flat'] if not f[0]];d['court']=[]
    for w in json.load(open(fn))['elements']:
        g=w.get('geometry')
        if not g or len(g)<4:continue
        P=[((p['lon']-lo)*kx,-(p['lat']-la)*ky) for p in g[:-1]];cx=sum(p[0] for p in P)/len(P);cz=sum(p[1] for p in P)/len(P);A=abs(sum(P[i][0]*P[i-1][1]-P[i-1][0]*P[i][1] for i in range(len(P))))/2
        if A<120:continue
        for d,b in zip(D,B):
            e=b[4];i=int((cx-b[0])//e['g']);j=int((cz-b[1])//e['g'])
            if i<0 or j<0 or i>=e['nx']-1 or j>=e['nz']-1:continue
            if 'on' in e and e['on'][j*(e['nx']-1)+i]!='1':continue
            q=[round(v,1) for p in P for v in p]
            if w['tags'].get('leisure')=='pitch':d['court'].append([w['tags']['sport'].split(';')[0]]+q);n[1]+=1
            else:d['flat'].append([1]+q);n[0]+=1
            break
    print(name,'parking',n[0],'courts',n[1])
    for f,d in zip(files,D):json.dump(d,open(f,'w'),separators=(',',':'))
