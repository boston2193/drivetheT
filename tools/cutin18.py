# Cuts the 1800s' doors and the sound inside their cars (python3 -I tools/cutin18.py ride.wav out.wav; 44100 Hz, one channel, 16 bit). Prints the table for js/in1800.js.
# ride = the user's "1800 door and announcer": inside a car from Andrew to Broadway. Nothing is added; only quiet stretches without voices are used (checked with tools/voicescan).
import sys,array,math,struct
SR=44100
b=open(sys.argv[1],'rb').read();i=b.find(b'data');a=array.array('h');a.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);v=a
def cut(a,b,f=70):
    x=[s/32768 for s in v[int(a*SR):int(b*SR)]];k=math.exp(-2*math.pi*f/SR);p=q=0.0;y=[]
    for s in x:q=k*(q+s-p);p=s;y.append(q)
    return y
def fade(x,a,b):
    n=len(x);a=int(a*SR);b=int(b*SR);return[s*min(1,i/a)*min(1,(n-1-i)/b) for i,s in enumerate(x)]
def peak(x,p):m=max(map(abs,x));return[s*p/m for s in x]
def loop(a,b,f):# the end is laid over the beginning, equal power, so it goes round without a seam
    x=cut(a,b+f);n=int((b-a)*SR);k=len(x)-n;o=x[:n]
    for i in range(k):u=i/k*math.pi/2;o[i]=x[i]*math.sin(u)+x[n+i]*math.cos(u)
    r=math.sqrt(sum(s*s for s in o)/n);return[max(-.97,min(.97,s*.11/r)) for s in o]
P={'shut':peak(fade(cut(49.55,50.78),.03,.30),.9),'open':peak(fade(cut(33.02,33.98),.02,.25),.8),'stand':loop(38.7,42.6,.7),'run':loop(74.6,86.2,1.2)}
out=[];T=[]
for k,x in P.items():
    pad=int(.1*SR)if k in('stand','run')else 0# a loop goes on a little before and after, so the compressed file has no edge there
    if pad:x=x[-pad:]+x+x[:pad]
    T.append('%s:[%.3f,%.3f]'%(k,(len(out)+pad)/SR,(len(x)-2*pad)/SR));out+=x+[0.0]*int(.15*SR)
pcm=array.array('h',[int(s*32000) for s in out]).tobytes()
open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(pcm))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(pcm))+pcm);print(','.join(T))
