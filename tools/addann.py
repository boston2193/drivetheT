# More announcements behind the ones a file already has, which stay exactly as they are (python3 -I tools/addann.py old.wav ride.wav out.wav Key=from-to ...; 24000 Hz, one channel, 16 bit). Prints the new lines for the table in js/annc.js.
# 29 Dec, Andrew and JFK/UMass. 1800s: JFK=16.3-18.62 JFKNear=18.64-21.05 Andrew=21.35-23.55 AndrewNear=23.58-25.78 JFKHere=17.5-18.62 AndrewHere=22.68-23.5
# 1900s: JFKNear=59.35-68.35 JFKHere=104.78-107.2 Andrew=132.98-135.42 AndrewNear=180.95-187.9 AndrewHere=205.05-207.05 (what follows, about face coverings, is left out)
# 1 Jan 2027, 1900s, the user's ride from Harvard to Braintree: CharlesNear=76.66-81.62 CharlesHere=103.28-106.12 ParkNear=117.2-125.32 ParkHere=137.22-139.66 SouthNear=195.92-209.48 SouthHere=234.56-237.06 JFKLast=256.5-260.56 WollastonHere=326.02-328
import sys,array,math,struct
SR=24000
def load(f):
    b=open(f,'rb').read();i=b.find(b'data');v=array.array('h');v.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);return v
def high(x,f=140):
    a=math.exp(-2*math.pi*f/SR)
    for _ in(0,1,2):
        y=[];p=q=0.0
        for s in x:q=a*(q+s-p);p=s;y.append(q)
        x=y
    return x
def even(x,to=.17):
    n=1200;e=sorted((math.sqrt(sum(s*s for s in x[i:i+n])/n) for i in range(0,len(x)-n,n)),reverse=True);g=to/e[len(e)//4];return[s*g if abs(s*g)<.6 else math.copysign(.6+.37*math.tanh((abs(s*g)-.6)/.37),s) for s in x]
out=load(sys.argv[1]);R=load(sys.argv[2]);T=[]
for a in sys.argv[4:]:
    k,q=a.split('=');a,z=map(float,q.split('-'));x=even(high([s/32768 for s in R[int(a*SR):int(z*SR)]]));n=len(x);T.append('%s:[%g,%g]'%(k,round(len(out)/SR,3),round(n/SR,3)))
    out.extend(int(max(-1,min(1,s*min(1,i/(.06*SR))*min(1,(n-1-i)/(.12*SR))))*32000) for i,s in enumerate(x));out.extend([0]*int(.2*SR))
p=out.tobytes();open(sys.argv[3],'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p);print(','.join(T))
