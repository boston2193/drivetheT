# The underground stops in the voice of the older trolleys, out of the user's E branch recording, added behind the ones already in anngreen (python3 -I tools/cutunder.py e.wav anngreen.wav out.wav; 24000 Hz, one channel, 16 bit).
# Only the rumble below the voice is taken off and the loudness evened out: no cleaning that would chew on the words. Prints the lines for js/annc.js.
import sys,array,math,struct
SR=24000
def load(f):
    b=open(f,'rb').read();i=b.find(b'data');v=array.array('h');v.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);return v
E,G=load(sys.argv[1]),load(sys.argv[2])
CUT={'GovernmentNext':(51.42,53.2),'GovernmentNear':(53.42,58.62),'GovernmentIn':(53.42,56.86),'Government':(61.2,63.1),'ParkNext':(67.92,69.62),'ParkNear':(69.66,75.42),'ParkIn':(69.66,73.68),'Park':(75.46,77.2),'BoylstonNext':(82.66,84.5),'BoylstonNear':(84.66,91.6),'BoylstonIn':(84.66,89.86),'Boylston':(91.72,93.62),'ArlingtonNext':(98.46,100.2),'CopleyNext':(112.1,113.75),'Copley':(123.0,124.4)}
def high(x,f=150):
    a=math.exp(-2*math.pi*f/SR)
    for _ in(0,1):
        y=[];p=q=0.0
        for s in x:q=a*(q+s-p);p=s;y.append(q)
        x=y
    return x
def even(x,to=.17):
    n=1200;e=sorted((math.sqrt(sum(s*s for s in x[i:i+n])/n) for i in range(0,len(x)-n,n)),reverse=True);g=to/e[len(e)//4];return[s*g if abs(s*g)<.6 else math.copysign(.6+.37*math.tanh((abs(s*g)-.6)/.37),s) for s in x]
out=[s/32768 for s in G]+[0.0]*int(.3*SR);T=[]
for k,(a,b) in CUT.items():
    x=even(high([s/32768 for s in E[int(a*SR):int(b*SR)]]));n=len(x);x=[s*min(1,i/(.05*SR))*min(1,(n-1-i)/(.09*SR)) for i,s in enumerate(x)];T.append('%s:[%g,%g]'%(k,round(len(out)/SR,3),round(n/SR,3)));out+=x+[0.0]*int(.2*SR)
p=array.array('h',[int(max(-1,min(1,s))*32000) for s in out]).tobytes();open(sys.argv[3],'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p);print(','.join(T))
