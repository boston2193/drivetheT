# The 1900s' own announcements, out of two of the user's rides (python3 -I tools/cutann19.py first.wav second.wav ding19.wav out.wav; 24000 Hz, one channel, 16 bit). Prints the table for js/annc.js.
# The old line about face coverings that follows some of them is left out (the user, 29 Dec). Only rumble below the voice is taken off and the loudness evened out.
import sys,array,math,struct
SR=24000
def load(f):
    b=open(f,'rb').read();i=b.find(b'data');v=array.array('h');v.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);return[s/32768 for s in v]
A,B,D=map(load,sys.argv[1:4])
CUT=[('Broadway',B,247.98,250.02),('BroadwayNear',B,290.9,298.2),('BroadwayHere',B,318.72,320.5),('Alewife',B,321.05,324.72),('South',B,343.1,345.75),('Downtown',A,6.6,9.08),('DowntownNear',A,22.65,30.7)]
def high(x,f=140):
    a=math.exp(-2*math.pi*f/SR)
    for _ in(0,1,2):
        y=[];p=q=0.0
        for s in x:q=a*(q+s-p);p=s;y.append(q)
        x=y
    return x
def even(x,to=.17):
    n=1200;e=sorted((math.sqrt(sum(s*s for s in x[i:i+n])/n) for i in range(0,len(x)-n,n)),reverse=True);g=to/e[len(e)//4];return[s*g if abs(s*g)<.6 else math.copysign(.6+.37*math.tanh((abs(s*g)-.6)/.37),s) for s in x]
m=max(map(abs,D));out=[s/m*.40 for s in D];T=['ding:[0,%g]'%round(len(D)/SR,3)];out+=[0.0]*int(.2*SR)
for k,S,a,z in CUT:
    x=even(high(S[int(a*SR):int(z*SR)]));n=len(x);x=[s*min(1,i/(.10*SR))*min(1,(n-1-i)/(.16*SR)) for i,s in enumerate(x)];T.append('%s:[%g,%g]'%(k,round(len(out)/SR,3),round(n/SR,3)));out+=x+[0.0]*int(.2*SR)
p=array.array('h',[int(max(-1,min(1,s))*32000) for s in out]).tobytes();open(sys.argv[4],'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p);print(','.join(T))
