# A Type 9's own sounds, cut from the user's video of them. Only stretches in which the voice scan (tools/voicescan) hears nobody.
# The departure (leave) is from the second video. python3 -I tools/cut9.py full.wav second.wav out.wav   (mono, 24 kHz)
import wave,array,math,sys
def read(f):
    global SR
    w=wave.open(f);SR=w.getframerate();return array.array('h',w.readframes(w.getnframes()))
ONE,TWO=read(sys.argv[1]),read(sys.argv[2])
# name, from, to, loudness (RMS of the loudest quarter), seconds of fade in and out, loop (seconds of overlap)
L=[('pull',3.45,18.55,.13,1.2,.9,0),('stand',20.4,24.3,.07,0,0,.8),('ride0',56.45,60.0,.10,0,0,.7),('leave',161.6,170.0,.12,.8,1.6,0)]
def hp(x,f):
    k=math.exp(-2*math.pi*f/SR);y=p=0;o=[]
    for v in x:y=k*(y+v-p);p=v;o.append(y)
    return o
out=[0.0]*int(.05*SR);cut={}
for n,a,b,lv,fi,fo,lp in L:
    A=TWO if n=='leave' else ONE
    x=hp(hp([v/32768 for v in A[int(a*SR):int(b*SR)]],45),45)
    if lp:
        m=int(lp*SR);e=len(x)-m;x=[x[i] if i>=m else x[i]*math.sin(math.pi/2*i/m)+x[e+i]*math.cos(math.pi/2*i/m) for i in range(e)]
    else:
        for i in range(int(fi*SR)):x[i]*=i/(fi*SR)
        k=int(fo*SR)
        for i in range(k):x[-1-i]*=i/k
    H=SR//20;r=sorted(math.sqrt(sum(v*v for v in x[i:i+H])/H) for i in range(0,len(x)-H,H));r=r[len(r)*3//4:];g=lv/(sum(r)/len(r))
    x=[v*g for v in x];x=[v if abs(v)<.8 else math.copysign(.8+.19*math.tanh((abs(v)-.8)/.19),v) for v in x]
    cut[n]=[round(len(out)/SR,3),round(len(x)/SR,3)];out+=x+[0.0]*int(.15*SR)
o=wave.open(sys.argv[3],'w');o.setparams((1,2,SR,0,'NONE',''));o.writeframes(array.array('h',[int(v*32767) for v in out]).tobytes());o.close()
print('{'+','.join('%s:[%s,%s]'%(k,*v) for k,v in cut.items())+'}')
