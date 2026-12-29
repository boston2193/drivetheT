# Cuts the center-door card reader out of the player's own recording (python3 tools/cuttap.py in.wav sounds/tap.wav).
# The reader is a square-edged 535 Hz beep: only its own overtones are kept, 30 Hz wide each, so the music around it stays out; the cut ends long before anybody speaks.
import sys,array,math,cmath,struct
d=open(sys.argv[1],'rb').read();i=d.find(b'data');a=array.array('h');a.frombytes(d[i+8:i+8+(len(d)-i-8)//2*2]);sr=44100
A,B,H=.045,.365,22;n0,n1=int(A*sr),int(B*sr);W=int(.030*sr);out=[0.0]*(n1-n0)
win=[.5+.5*math.cos(math.pi*k/W) for k in range(-W,W+1)]
def exact(f):
    best=(0,f)
    for o in range(-6,7):
        w=-2j*math.pi*(f+o)/sr;s=abs(sum(a[int(.06*sr)+k]*cmath.exp(w*k) for k in range(0,int(.28*sr))));best=max(best,(s,f+o))
    return best[1]
f0=sum(exact(535*k)/k for k in(7,9,11))/3
for k in(1,3,5,7,9,11,13,15,17,19):
    w=2j*math.pi*f0*k/sr;dem=[a[j]*cmath.exp(-w*j) for j in range(0,n1)];env=[]
    for c in range(n0,n1+H,H):
        s=0;t=0
        for m in range(-W,W+1,2):
            j=c+m
            if int(.03*sr)<=j<n1:s+=dem[j]*win[m+W];t+=win[m+W]
        env.append(2*s/t)
    for j in range(n1-n0):
        q,r=divmod(j,H);e=env[q]+(env[q+1]-env[q])*r/H;out[j]+=(e*cmath.exp(w*(j+n0))).real
m=len(out);at,rl=int(.004*sr),int(.012*sr)
for j in range(m):out[j]*=min(1,j/at)*min(1,(m-1-j)/rl)
p=max(map(abs,out));pcm=array.array('h',[int(v/p*.6*32767) for v in out]+[0]*int(.02*sr)).tobytes()
open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(pcm))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,sr,sr*2,2,16)+b'data'+struct.pack('<I',len(pcm))+pcm);print('pitch %.2f'%f0,'seconds %.3f'%(m/sr))
