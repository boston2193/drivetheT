# Cuts the 1800s' doors and the sound inside their cars (python3 -I tools/cutin18.py ride.wav out.wav; 44100 Hz, one channel, 16 bit). Prints the table for js/in1800.js.
# ride = the user's "1800 door and announcer": inside a car from Andrew to Broadway. Nothing is added; riders talk all through it (user, 29 Dec), so the doors are cut from it as they are, but the hum of the car is rebuilt from its own colours without the voices.
import sys,array,math,struct,random
SR=44100
b=open(sys.argv[1],'rb').read();i=b.find(b'data');a=array.array('h');a.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);v=a
def cut(a,b,f=70):
    x=[s/32768 for s in v[int(a*SR):int(b*SR)]];k=math.exp(-2*math.pi*f/SR);p=q=0.0;y=[]
    for s in x:q=k*(q+s-p);p=s;y.append(q)
    return y
def fade(x,a,b):
    n=len(x);a=int(a*SR);b=int(b*SR);return[s*min(1,i/a)*min(1,(n-1-i)/b) for i,s in enumerate(x)]
def peak(x,p):m=max(map(abs,x));return[s*p/m for s in x]
def fft(re,im):# in place, length a power of two
    n=len(re);j=0
    for i in range(1,n):
        b=n>>1
        while j&b:j^=b;b>>=1
        j|=b
        if i<j:re[i],re[j]=re[j],re[i];im[i],im[j]=im[j],im[i]
    L=2
    while L<=n:
        h=L//2;w=[(math.cos(2*math.pi*q/L),-math.sin(2*math.pi*q/L)) for q in range(h)]
        for q in range(h):
            c,d=w[q]
            for a in range(q,n,L):
                b=a+h;x=re[b]*c-im[b]*d;y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y
        L*=2
N=4096
def colour(spans):# how strong every pitch is in the car: the middle value over many moments, evened out over its neighbours, so that a voice, which comes and goes and stands on a few pitches, falls out
    F=[]
    for a,b in spans:
        t=a
        while t+N/SR<b:
            i=int(t*SR);re=[v[i+k]/32768*(.5-.5*math.cos(2*math.pi*k/N)) for k in range(N)];im=[0.0]*N;fft(re,im);F.append([re[k]**2+im[k]**2 for k in range(N//2)]);t+=N/SR*.75
    m=[sorted(f[k] for f in F)[len(F)*2//5] for k in range(N//2)];o=[]
    for k in range(N//2):
        w=max(2,int(k*.16));q=sorted(m[max(1,k-w):k+w+1]or[m[1]]);o.append(math.sqrt(q[len(q)//2]))
    return o
def hum(spans,seed,bits=18,f=60):# the car's own colour as an even sound that goes round without a seam: nothing in it can be a word
    c=colour(spans);n=1<<bits;R=random.Random(seed);re=[0.0]*n;im=[0.0]*n
    for k in range(1,n//2):
        z=k*N/n;i=int(z);g=c[min(i,N//2-1)]*(1-(z-i))+c[min(i+1,N//2-1)]*(z-i);h=k*SR/n;g*=min(1,(h/f)**2);p=R.random()*2*math.pi;x=g*math.sqrt(-math.log(1-R.random()));re[k]=x*math.cos(p);im[k]=x*math.sin(p);re[n-k]=re[k];im[n-k]=-im[k]
    fft(re,im);r=math.sqrt(sum(q*q for q in re)/n);return[max(-.97,min(.97,q*.11/r)) for q in re]
P={'shut':peak(fade(cut(49.55,50.78),.03,.30),.9),'open':peak(fade(cut(33.02,33.98),.02,.25),.8),'stand':hum([(35,36.6),(38.2,46.5)],1,17),'run0':hum([(52,60)],2),'run1':hum([(58,66)],3),'run2':hum([(68.5,76)],4),'run3':hum([(75,87)],5)}
out=[];T=[]
for k,x in P.items():
    pad=int(.1*SR)if k[:3]in('sta','run')else 0# a loop goes on a little before and after, so the compressed file has no edge there
    if pad:x=x[-pad:]+x+x[:pad]
    T.append('%s:[%.3f,%.3f]'%(k,(len(out)+pad)/SR,(len(x)-2*pad)/SR));out+=x+[0.0]*int(.15*SR)
pcm=array.array('h',[int(s*32000) for s in out]).tobytes()
open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(pcm))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(pcm))+pcm);print(','.join(T))
