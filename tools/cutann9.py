# Cuts the Type 9s' and 10s' own announcements, P.A. ding and door closing out of the user's recording (python3 -I tools/cutann9.py ride.wav ann9.wav shut9.wav; 24000 Hz, one channel, 16 bit).
# Every announcement is there twice, the new clear voice first, the old one after it: only the first is used. Prints the table for js/annc.js.
import sys,array,math,struct
SR=24000
b=open(sys.argv[1],'rb').read();i=b.find(b'data');v=array.array('h');v.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2])
CUT={'KenmoreNear':(32.8,39.75),'HynesNext':(44.6,47.0),'HynesNear':(49.8,54.75),'HynesHere':(60.3,61.85),'CopleyNext':(70.0,71.75),'CopleyNear':(73.8,77.75),'BoylstonNear':(82.5,88.75),'ParkNear':(94.2,101.4),'ParkHere':(109.1,110.25)}
def high(x,f=110):
    a=math.exp(-2*math.pi*f/SR)
    for _ in(0,1):
        y=[];p=q=0.0
        for s in x:q=a*(q+s-p);p=s;y.append(q)
        x=y
    return x
def even(x,to=.17):
    n=1200;e=sorted((math.sqrt(sum(s*s for s in x[i:i+n])/n) for i in range(0,len(x)-n,n)),reverse=True);g=to/e[len(e)//4]
    return[s*g if abs(s*g)<.6 else math.copysign(.6+.37*math.tanh((abs(s*g)-.6)/.37),s) for s in x]
def fade(x,a=.03,b=.08):
    n=len(x);a=int(a*SR);b=int(b*SR);return[s*min(1,i/a)*min(1,(n-1-i)/b) for i,s in enumerate(x)]
def cut(a,b):return[s/32768 for s in v[int(a*SR):int(b*SR)]]
def save(f,x):
    p=array.array('h',[int(max(-1,min(1,s))*32000) for s in x]).tobytes();open(f,'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p)
out=[];T={}
def put(k,x):T[k]=[round(len(out)/SR,3),round(len(x)/SR,3)];out.extend(x);out.extend([0.0]*int(.2*SR))
d=cut(20.042,21.9);p=max(map(abs,d));put('ding',fade([s/p*.42 for s in d],.002,.12))
for k,(a,z) in CUT.items():put(k,fade(even(high(cut(a,z)))))
save(sys.argv[2],out)
# the doors: high and low beeps by turns, "Stand clear of the closing doors", more beeps, the thud 5.38 s in
s=high(cut(27.0,32.95),160);save(sys.argv[3],fade(even(s,.15),.02,.12))
print(','.join('%s:[%g,%g]'%(k,*q) for k,q in T.items()),'total %.1f'%(len(out)/SR))
