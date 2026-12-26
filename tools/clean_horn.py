"""Turns the short horn recording into a clean, holdable horn. Follows each overtone of the horn's two notes through the
recording and rebuilds the sound from those alone, so voices and background noise drop out.
Usage: python3 clean_horn.py in.wav out.wav"""
import struct,array,math,cmath,sys
def load(p):
    b=open(p,'rb').read();i=12
    while i<len(b):
        k=b[i:i+4];n=struct.unpack('<I',b[i+4:i+8])[0]
        if k==b'fmt ':sr=struct.unpack('<I',b[i+12:i+16])[0]
        if k==b'data':return sr,array.array('h',b[i+8:i+8+n//2*2])
        i+=8+n+(n&1)
sr,x=load(sys.argv[1]);TAU=2*math.pi
def mag(f,a,b):
    a=int(a*sr);b=int(b*sr);n=b-a;return abs(sum(x[a+i]*(.5-.5*math.cos(TAU*i/n))*cmath.exp(-1j*TAU*f*i/sr) for i in range(0,n)))/n*4
def best(f0,hs,span):
    # refine a note by its strongest overtones
    def score(f):return sum(mag(f*h,.16,.46) for h in hs)
    fs=[f0+span*(i/10-1) for i in range(21)];f=max(fs,key=score);fs=[f+span/10*(i/5-1) for i in range(11)];return max(fs,key=score)
f2=best(408,[2,4,5,8],4);f1=best(304,[1,5],5);print('notes',round(f1,2),round(f2,2))
part=[(f1*h) for h in range(1,9)]+[(f2*h) for h in range(1,18)]
part=[f for i,f in enumerate(part) if not any(abs(f-g)<14 for g in part[i+1:])]
hop=64;win=int(sr*.034);W=[.5-.5*math.cos(TAU*i/win) for i in range(win)];sw=sum(W);nf=int(.70*sr)//hop
env=[]
for f in part:
    c=[cmath.exp(-1j*TAU*f*i/sr) for i in range(win)];E=[]
    for k in range(nf):
        a=k*hop-win//2;z=0
        for i in range(0,win,2):
            j=a+i
            if 0<=j<len(x):z+=x[j]*W[i]*c[i]
        E.append(z*2*2/sw*cmath.exp(-1j*TAU*f*a/sr))
    env.append(E)
T0=.30;LOOP=2.0;k0=int(T0*sr/hop);OUT=22050;N=int((T0+LOOP)*OUT);y=[0.0]*N
for f,E in zip(part,env):
    lo,hi=int(.14*sr/hop),int(.44*sr/hop);A=sorted(abs(v) for v in E[lo:hi]);A=A[len(A)//2]          # typical strength while the horn holds
    ph=cmath.phase(E[k0]);fq=round(f*LOOP)/LOOP;m1,m2=1+int(f)%3,2+int(f*7)%5;p1=f%6.28
    for n in range(N):
        t=n/OUT
        if t<T0:
            q=t*sr/hop;k=int(q);r=q-k;z=E[k]*(1-r)+E[min(k+1,nf-1)]*r;w=min(1,max(0,(t-T0+.08)/.08));m=abs(z)*(1-w)+A*w;y[n]+=m*math.cos(TAU*f*t+cmath.phase(z))
        else:
            u=t-T0;g=1+.045*(math.sin(TAU*m1*u/LOOP+p1)-math.sin(p1))+.03*(math.sin(TAU*m2*u/LOOP+2*p1)-math.sin(2*p1));y[n]+=A*g*math.cos(TAU*f*T0+ph+TAU*fq*u)
# quick fade-in so it starts silent
for n in range(int(.012*OUT)):y[n]*=n/(.012*OUT)
pk=max(map(abs,y));d=array.array('h',[int(v/pk*29000) for v in y]).tobytes()
open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,OUT,OUT*2,2,16)+b'data'+struct.pack('<I',len(d))+d)
print('partials',len(part),'seconds',N/OUT)
