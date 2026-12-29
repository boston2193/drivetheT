# Cuts the 1800s' automatic announcements and their P.A. ding (python3 -I tools/cutann18.py ride.wav redcomet.wav out.wav; both 24000 Hz, one channel, 16 bit). Prints the table for js/annc.js.
# ride = the user's "1800 Ashmont to Alewife", redcomet = sounds/originals/6.20 (the ding is taken from there: 600 Hz, then 504 Hz, each with its fourth overtone, everything between them left out).
import sys,array,math,cmath,struct
SR=24000
def rd(f):
    b=open(f,'rb').read();i=b.find(b'data');a=array.array('h');a.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);return a
v,r=rd(sys.argv[1]),rd(sys.argv[2])
CUT={'Broadway':(27.03,29.02),'BroadwayNear':(29.03,31.1),'South':(31.24,33.68),'SouthNear':(33.70,39.86),'Downtown':(39.87,42.15),'DowntownNear':(42.17,46.24),'Park':(46.28,55.98),'ParkNear':(56.02,59.72),'Charles':(59.79,62.17),'CharlesNear':(62.18,66.1),'Kendall':(66.13,68.46),'KendallNear':(68.49,72.4),'Central':(72.42,74.86),'CentralNear':(74.88,77.0),'Harvard':(77.1,79.27),'HarvardNear':(79.28,81.42),'Porter':(81.44,83.78),'PorterNear':(83.80,87.74)}
def high(x,f=110):# no rumble below the voice
    a=math.exp(-2*math.pi*f/SR)
    for _ in(0,1):
        y=[];p=q=0.0
        for s in x:q=a*(q+s-p);p=s;y.append(q)
        x=y
    return x
def notch(x,f,bw=9):# one steady beep taken out from under a voice, forwards and backwards so nothing shifts
    w=2*math.pi*f/SR;R=1-math.pi*bw/SR;c=2*math.cos(w)
    for _ in(0,1):
        y=[];a=b=p=q=0.0
        for s in x:o=s-c*a+b+R*c*p-R*R*q;b=a;a=s;q=p;p=o;y.append(o)
        x=y[::-1]
    return x
def even(x,to=.17):# the same loudness for all: the level of the louder moments; the peaks are rounded, not cut
    n=2205*SR//44100;e=sorted((math.sqrt(sum(s*s for s in x[i:i+n])/n) for i in range(0,len(x)-n,n)),reverse=True);g=to/e[len(e)//4]
    return[s*g if abs(s*g)<.6 else math.copysign(.6+.37*math.tanh((abs(s*g)-.6)/.37),s) for s in x]
def fade(x,a=.05,b=.09):
    n=len(x);a=int(a*SR);b=int(b*SR);return[s*min(1,i/a)*min(1,(n-1-i)/b) for i,s in enumerate(x)]
def band(t0,n,f,A,B,H=24,W=int(.022*SR)):# one partial of the ding, sounding from A to B (seconds in the recording)
    w=2j*math.pi*f/SR;s0=int((A-.03)*SR);s1=int((B+.03)*SR);dem=[r[j]*cmath.exp(-w*j) for j in range(s0,s1)];win=[.5+.5*math.cos(math.pi*k/W) for k in range(-W,W+1)];o=[0.0]*n;i0=int(t0*SR);env={}
    def at(c):
        if c not in env:
            s=t=0
            for m in range(-W,W+1,2):
                j=c+m
                if A*SR<=j<B*SR:s+=dem[j-s0]*win[m+W];t+=win[m+W]
            env[c]=2*s/t if t else 0
        return env[c]
    for j in range(int(A*SR),min(int(B*SR),i0+n)):
        c=int(A*SR)+(j-int(A*SR))//H*H;u=(j-c)/H;e=at(c)+(at(c+H)-at(c))*u;o[j-i0]=(e*cmath.exp(w*j)).real*min(1,(j-A*SR)/(.004*SR))*min(1,max(0,(B*SR-j)/(.06*SR)))
    return o
def on(f,a,b):# when a partial begins
    best=(0,a)
    for i in range(int((b-a)/.005)):
        t=a+i*.005;g=lambda q:abs(sum(r[int(q*SR)+k]*cmath.exp(-2j*math.pi*f*k/SR) for k in range(int(.03*SR))));best=max(best,(g(t)-g(t-.03),t))
    return best[1]
T0=382.95;h=on(600,T0+.08,T0+.4);l=on(504,h+.2,h+.6);print('ding: high at %.3f, low at %.3f'%(h-T0,l-T0),file=sys.stderr)
N=int((l+.62-h)*SR);d=[sum(z) for z in zip(band(h,N,600,h,l+.36),band(h,N,2408,h,l+.10),band(h,N,504,l,l+.62),band(h,N,2024,l,l+.50))];p=max(map(abs,d));d=[s/p*.42 for s in d]
out=[];T={}
def put(k,x):T[k]=[round(len(out)/SR,3),round(len(x)/SR,3)];out.extend(x);out.extend([0.0]*int(.2*SR))
put('ding',d)
for k,(a,b) in CUT.items():
    x=high([s/32768 for s in v[int(a*SR):int(b*SR)]])
    if k=='PorterNear':
        for f in(736,742,748,804):x=notch(x,f)
    put(k,fade(even(x)))
# with the doors open: "The destination of this train is Ashmont." The Alewife one is put together from the same voice's words, it is not in the ride
def bit(a,b):return high([q/32768 for q in v[int(a*SR):int(b*SR)]])
def glue(L,f=.03):# pieces laid over each other's edges
    o=list(L[0])
    for x in L[1:]:
        n=int(f*SR);k=len(o)-n
        for i in range(n):u=i/n;o[k+i]=o[k+i]*math.cos(u*math.pi/2)+x[i]*math.sin(u*math.pi/2)
        o+=x[n:]
    return o
put('Ashmont',fade(even(bit(.0,3.3)),.01))
put('Alewife',fade(glue([even(bit(.0,2.14)),even(bit(95.27,95.99))]),.01))
pcm=array.array('h',[int(max(-1,min(1,s))*32000) for s in out]).tobytes()
open(sys.argv[3],'wb').write(b'RIFF'+struct.pack('<I',36+len(pcm))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(pcm))+pcm);print(','.join('%s:[%g,%g]'%(k,*q) for k,q in T.items()),'total %.1f'%(len(out)/SR))
