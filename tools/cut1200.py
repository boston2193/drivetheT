# The 1200s' own sounds, cut from the user's video of them. Only stretches in which the voice scan (tools/voicescan) hears nobody.
# python3 -I tools/cut1200.py full.wav out.wav   (mono, 32 kHz)
import wave,array,math,sys
w=wave.open(sys.argv[1]);SR=w.getframerate();A=array.array('h',w.readframes(w.getnframes()))
# name, from, to, loudness (RMS of the loudest quarter), seconds of fade in and out, loop (seconds of overlap)
L=[('shut',73.54,77.17,.13,.02,.12,0),('open',117.52,119.18,.15,.04,.12,0),('pa',30.46,31.63,.10,.01,.16,0),
   ('stop0',11.95,16.46,.12,.5,.05,0),('stop1',113.4,116.0,.12,.4,.3,0),('howl0',35.1,39.4,.12,.4,.4,0),('howl1',48.9,53.0,.12,.4,.4,0),
   ('moan',119.30,120.95,.08,.05,.4,0),('rat0',59.15,60.55,.13,.08,.3,0),('rat1',63.05,63.95,.12,.08,.3,0),('rat2',64.95,65.95,.12,.08,.3,0),
   ('run0',56.4,62.3,.10,0,0,.7),('run1',62.0,67.9,.10,0,0,.7),('in',105.4,116.1,.13,.6,.10,0),('go',82.8,86.6,.13,.5,1.2,0),('fast',44.3,51.8,.10,0,0,.8),('stand',24.2,29.3,.07,0,0,.7)]
def hp(x,f):
    k=math.exp(-2*math.pi*f/SR);y=p=0;o=[]
    for v in x:y=k*(y+v-p);p=v;o.append(y)
    return o
out=[0.0]*int(.05*SR);cut={}
for n,a,b,lv,fi,fo,lp in L:
    x=hp(hp([v/32768 for v in A[int(a*SR):int(b*SR)]],70),70)
    if lp:
        m=int(lp*SR);e=len(x)-m;x=[x[i] if i>=m else x[i]*math.sin(math.pi/2*i/m)+x[e+i]*math.cos(math.pi/2*i/m) for i in range(e)]
    else:
        for i in range(int(fi*SR)):x[i]*=i/(fi*SR)
        k=int(fo*SR)
        for i in range(k):x[-1-i]*=i/k
    H=SR//20;r=sorted(math.sqrt(sum(v*v for v in x[i:i+H])/H) for i in range(0,len(x)-H,H));r=r[len(r)*3//4:];g=lv/(sum(r)/len(r))
    x=[v*g for v in x];x=[v if abs(v)<.8 else math.copysign(.8+.19*math.tanh((abs(v)-.8)/.19),v) for v in x]
    cut[n]=[round(len(out)/SR,3),round(len(x)/SR,3)];out+=x+[0.0]*int(.15*SR)
o=wave.open(sys.argv[2],'w');o.setparams((1,2,SR,0,'NONE',''));o.writeframes(array.array('h',[int(v*32767) for v in out]).tobytes());o.close()
print('{'+','.join('%s:[%s,%s]'%(k,*v) for k,v in cut.items())+'}')
