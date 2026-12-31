# Turns up the door beeps of the Type 9s and 10s (python3 -I tools/beep9.py shut9.wav out.wav; 24000 Hz, one channel). In the recording they are 25 dB under the voice.
# One high and one low beep are lifted out of a quiet moment of the same recording with narrow filters, and laid over it at the times it has them itself, also where the voice covers them.
import sys,array,math,struct
SR=24000
b=open(sys.argv[1],'rb').read();i=b.find(b'data');v=array.array('h');v.frombytes(b[i+8:i+8+(len(b)-i-8)//2*2]);v=[x/32768 for x in v]
def band(x,f,q=14):
    w=2*math.pi*f/SR;a=math.sin(w)/2/q;c=math.cos(w)
    for y0 in(0,1):
        o=[];x1=x2=y1=y2=0.0
        for s in x:
            y=(a*s-a*x2+2*c*y1-(1-a)*y2)/(1+a);x2=x1;x1=s;y2=y1;y1=y;o.append(y)
        x=o[::-1]
    return x
def lift(a,z,F,to):
    p=int(.1*SR);n0=int(a*SR);n1=int(z*SR);x=[0.0]*(n1-n0)
    for f in F:
        for j,s in enumerate(band(v[n0-p:n1+p],f)[p:p+n1-n0]):x[j]+=s
    e=sorted(abs(s) for s in x)[int(len(x)*.95)];n=len(x);k=int(.012*SR);return[s/e*to*min(1,j/k,(n-1-j)/k) for j,s in enumerate(x)]
L=float(sys.argv[3]) if len(sys.argv)>3 else .22
hi=lift(4.90,5.32,(1520,3040),L);lo=lift(3.36,3.76,(800,1600),L*1.15)
o=v[:]
for t,x in[(.06,hi),(.66,lo),(1.27,hi),(1.88,lo),(2.60,hi),(3.32,lo),(3.84,hi),(4.36,lo),(4.88,hi)]:
    for j,s in enumerate(x):o[int(t*SR)+j]+=s
o=[s if abs(s)<.8 else math.copysign(.8+.19*math.tanh((abs(s)-.8)/.19),s) for s in o]
p=array.array('h',[int(s*32000) for s in o]).tobytes();open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p)
