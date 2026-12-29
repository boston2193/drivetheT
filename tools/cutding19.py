# The P.A. ding of the 1900s, out of the user's own recording (python3 -I tools/cutding19.py ride.wav ding19.wav; one channel, 16 bit, any rate).
# Nothing is made up here: the ding of one take, at DING seconds, let through only at the notes it is made of, so the train under it stays out.
import sys,array,math,struct,wave
DING=float(sys.argv[3]) if len(sys.argv)>3 else 4.9
w=wave.open(sys.argv[1]);SR=w.getframerate();v=array.array('h',w.readframes(w.getnframes()))
N=int(1.75*SR);i0=int((DING-.15)*SR);x=[s/32768 for s in v[i0:i0+N]]
def box(a,n):
    o=[];s=0.0;h=n//2;m=len(a)
    for i in range(-h,m):
        if i+h<m:s+=a[i+h]
        if i-h-1>=0:s-=a[i-h-1]
        if i>=0:o.append(s/n)
    return o
def band(f,ms):
    n=int(ms/1000*SR);c=[math.cos(2*math.pi*f*i/SR) for i in range(N)];d=[math.sin(2*math.pi*f*i/SR) for i in range(N)]
    a=[x[i]*c[i] for i in range(N)];b=[x[i]*d[i] for i in range(N)]
    for _ in(0,1):a=box(a,n);b=box(b,n)
    return[2*(a[i]*c[i]+b[i]*d[i]) for i in range(N)],[2*math.hypot(a[i],b[i]) for i in range(N)]
out=[0.0]*N;ref=None;R=[]
for f,ms in((392,26),(587.3,26),(784,16),(1175,14),(1567,14),(1762,14),(2349,12),(2937,12)):
    y,e=band(f,ms);pre=sorted(e[:int(.09*SR)])[int(.045*SR)];top=max(e)
    if ref is None:ref=e
    R.append((f,round(top,4),round(pre,4)))
    if top<3*pre:continue
    # it only ever dies away: whatever swells up again later is the train, and is held down to the line of the ding itself
    k=e.index(top);a,b=k+int(.08*SR),k+int((.45 if f<600 else .16)*SR);r=min(-1e-6,math.log(max(e[b],1e-9)/e[a])/(b-a));gone=False;g=1
    for i in range(N):
        line=1e9 if i<a else e[a]*math.exp(r*(i-a))*1.12
        if i>a and e[i]<2.2*pre:gone=True
        g=max(0,g-1/(.05*SR)) if gone and f>600 else 1
        out[i]+=y[i]*min(1,line/max(e[i],1e-9))*g
on=next(i for i in range(N) if ref[i]>.5*max(ref))-int(.004*SR);y=out[on:on+int(1.45*SR)];p=max(map(abs,y));n=len(y)
y=[s/p*.8*min(1,i/(.004*SR))*min(1,(n-1-i)/(.35*SR)) for i,s in enumerate(y)]
q=array.array('h',[int(s*32000) for s in y]).tobytes();open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(q))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(q))+q)
print(R,'onset %.3f'%(DING-.15+on/SR))
