# the steady whine of a CRRC train out of the user's platform clip: only narrow bands round the tones of its 700 Hz inverter, so no rumble, no people
import sys,struct,array,math,wave
d=open(sys.argv[1],'rb').read();i=12
while i<len(d)-8:
    k,n=d[i:i+4],struct.unpack('<I',d[i+4:i+8])[0]
    if k==b'fmt ':c,r=struct.unpack('<HI',d[i+10:i+16])
    if k==b'data':b=d[i+8:i+8+n];a=array.array('h',b[:len(b)//2*2])[::c]
    i+=8+n+n%2
BANDS=[(1405,150,1.0),(2110,190,.9),(2800,240,1.0),(3500,260,1.0),(4200,300,.9)]
BRAKE=[(1822,130,1.0),(2735,150,1.1),(3645,220,.9),(4555,260,.8)]   # braking, it switches 910 times a second
def band(x,f,w):
    for s in(-.27,.27,0):
        f0=f+s*w;W=2*math.pi*f0/r;al=math.sin(W)/(2*f0/w*1.15);a0=1+al;b0=al/a0;a1=-2*math.cos(W)/a0;a2=(1-al)/a0;x1=x2=y1=y2=0.;o=[]
        for v in x:
            y=b0*(v-x2)-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y;o.append(y)
        x=o
    return x
def cut(t0,t1,B=BANDS):
    p=int(.15*r);x=[float(v) for v in a[max(0,int(t0*r)-p):int(t1*r)]];p=min(p,int(t0*r));o=[0.]*len(x)
    for f,w,g in B:
        for j,v in enumerate(band(x,f,w)):o[j]+=v*g
    return o[p:]
def even(x):
    """the same loudness all along: the train was driving away from the microphone"""
    n=int(.8*r);e=[];s=0.;q=[v*v for v in x];P=[0.]
    for v in q:s+=v;P.append(s)
    L=len(x);R=[math.sqrt((P[min(L,j+n//2)]-P[max(0,j-n//2)])/(min(L,j+n//2)-max(0,j-n//2))) for j in range(0,L,256)]
    m=sorted(R)[len(R)//2];return[v*m/max(m*.3,R[j//256]) for j,v in enumerate(x)]
def loop(x,X=.5):
    n=int(X*r);L=len(x)-n
    return[x[j] if j>=n else x[j]*math.sin(j/n*math.pi/2)+x[L+j]*math.cos(j/n*math.pi/2) for j in range(L)]
def rms(x):return math.sqrt(sum(v*v for v in x)/len(x))
start=cut(41.75,47.15);drive=loop(even(cut(60.15,66.3)));brk=loop(even(cut(.25,4.15,BRAKE)))
k=5200/rms(drive);ks=5200/rms(start[int(2.2*r):]);kb=5200/rms(brk)
n=int(.5*r);start=[v*ks*(1 if j<len(start)-n else (len(start)-j)/n)*min(1,j/2000) for j,v in enumerate(start)]
gap=[0.]*int(.25*r);o=gap[:];P=[]
for x,q in((start,1),(drive,k),(brk,kb)):
    P.append((round(len(o)/r,4),round(len(x)/r,4)));o+=[v*q for v in x]
    o+=[v*q for v in x[:int(.25*r)]] if q!=1 else gap   # the loops run on a little past their end
m=max(map(abs,o));g=min(1,31000/m);w=wave.open(sys.argv[2],'wb');w.setparams((1,2,r,0,'NONE',''));w.writeframes(array.array('h',(int(v*g) for v in o)).tobytes());print(P,'peak',m,'gain',g)
