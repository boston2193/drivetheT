# The Blue Line trains' own sounds, cut from the user's recordings (30 Dec): platforms under ground (u), outdoors (o), a compilation (q), Bowdoin (bw), the announcements (an), a whole ride from Wonderland to Bowdoin (j).
# Several of each, some with the echo of the tunnel, so that no two stops sound alike. Only stretches in which the voice scan hears nobody.
# python3 -I tools/cut0700.py <folder with u32.wav q32.wav o32.wav bw32.wav an32.wav j32.wav> out.wav
import wave,array,math,sys,struct
D=sys.argv[1];A={}
for k in('u','q','o','bw','an','j'):
    b=open(f'{D}/{k}32.wav','rb').read();i=12
    while b[i:i+4]!=b'data':
        if b[i:i+4]==b'fmt ':SR=struct.unpack('<I',b[i+12:i+16])[0]
        i+=8+struct.unpack('<I',b[i+4:i+8])[0]
    A[k]=array.array('h',b[i+8:i+8+(len(b)-i-8)//2*2])
# name, file, from, to, loudness (RMS of the loudest quarter), fade in, fade out, loop overlap, high-pass
L=[('pa0','an',0,3.12,.11,.01,.3,0,200),('pa1','q',122.80,125.65,.11,.02,.5,0,250),('pa2','q',144.45,147.05,.11,.02,.5,0,250),('pa3','q',204.60,207.40,.11,.02,.5,0,250),
 ('bell0','an',4.02,5.89,.10,.01,.2,0,250),('bell1','q',138.42,140.78,.10,.02,.3,0,300),('bell2','q',57.68,59.25,.10,.03,.3,0,350),
 ('beep0','u',98.05,98.92,.09,.01,.12,0,350),('beep1','u',264.90,265.52,.09,.01,.10,0,350),('beep2','u',270.90,271.60,.09,.01,.12,0,350),('beep3','u',284.78,285.45,.09,.01,.08,0,350),('beep4','bw',19.08,19.72,.09,.01,.08,0,350),
 ('slide0','q',13.15,14.75,.10,.05,.35,0,90),('slide1','q',16.1,17.9,.10,.05,.35,0,90),('slide2','q',103.95,105.3,.10,.05,.3,0,90),('slide3','u',172.9,174.9,.10,.06,.4,0,90),('slide4','u',283.6,284.75,.10,.05,.12,0,90),
 ('air0','u',24.3,26.6,.09,.05,.7,0,300),('air1','u',28.2,29.6,.09,.04,.5,0,300),('air2','u',49.2,50.2,.09,.03,.3,0,300),
 ('squeal0','u',51.5,53.7,.11,.3,.5,0,120),('squeal1','u',107.2,112.2,.11,.4,.6,0,120),('squeal2','u',179.0,182.2,.11,.3,.5,0,120),('squeal3','u',246.6,249.0,.11,.3,.5,0,120),('squeal4','u',298.3,301.0,.11,.3,.5,0,120),
 ('moan0','o',116.9,120.3,.10,.15,.8,0,70),('moan1','u',265.8,268.2,.10,.2,.6,0,70),('moan2','u',124.6,127.0,.10,.2,.6,0,70),
 ('in','bw',43.2,57.4,.12,1.0,.10,0,60),('run0','u',186.0,191.6,.10,0,0,.7,45),('run1','u',200.0,206.0,.10,0,0,.7,45),('run2','o',104.0,110.6,.10,0,0,.8,45),('run3','o',30.0,36.4,.10,0,0,.8,45),
 ('stand','u',9.5,13.3,.05,0,0,.6,60),
 ('bell3','j',272.70,275.40,.10,.01,.3,0,300),('bell4','j',884.55,887.25,.10,.01,.3,0,300),('shut0','j',276.42,278.10,.10,.01,.3,0,60),('shut1','j',888.17,889.10,.10,.01,.25,0,60),
 ('squeal5','j',416.6,420.6,.11,.4,.6,0,120),('squeal6','j',1137.6,1141.4,.11,.4,.6,0,120),('squeal7','j',1246.4,1250.2,.11,.4,.6,0,120),('run4','j',980.6,988.4,.10,0,0,.8,45),('run5','j',303.6,311.4,.10,0,0,.8,45)]
def hp(x,f):
    k=math.exp(-2*math.pi*f/SR);y=p=0;o=[]
    for v in x:y=k*(y+v-p);p=v;o.append(y)
    return o
out=[0.0]*int(.05*SR);cut={}
for n,f,a,b,lv,fi,fo,lp,h in L:
    x=hp(hp([v/32768 for v in A[f][int(a*SR):int(b*SR)]],h),h)
    if n[:2] in('pa','be'):  # the chimes: what rings, without the hiss of the video
        for _ in(0,1):
            k=1-math.exp(-2*math.pi*(5200 if n[:4]=='beep' else 3000)/SR);y=0;o=[]
            for v in x:y+=k*(v-y);o.append(y)
            x=o
    if lp:
        m=int(lp*SR);e=len(x)-m;x=[x[i] if i>=m else x[i]*math.sin(math.pi/2*i/m)+x[e+i]*math.cos(math.pi/2*i/m) for i in range(e)]
    else:
        for i in range(int(fi*SR)):x[i]*=i/(fi*SR)
        k=int(fo*SR)
        for i in range(k):x[-1-i]*=i/k
    H=SR//20;R=[math.sqrt(sum(v*v for v in x[i:i+H])/H) for i in range(0,len(x)-H,H)];r=sorted(R);r=r[len(r)*3//4:];g=lv/(sum(r)/len(r))
    print(n,'gain %.1f'%g,'level',''.join(' .:-=+*#%@'[min(9,int(v*g/lv*6))] for v in R[::2]),file=sys.stderr)
    x=[v*g for v in x];x=[v if abs(v)<.8 else math.copysign(.8+.19*math.tanh((abs(v)-.8)/.19),v) for v in x]
    cut[n]=[round(len(out)/SR,3),round(len(x)/SR,3)];out+=x+[0.0]*int(.15*SR)
o=wave.open(sys.argv[2],'w');o.setparams((1,2,SR,0,'NONE',''));o.writeframes(array.array('h',[int(v*32767) for v in out]).tobytes());o.close()
print('{'+','.join('%s:[%s,%s]'%(k,*v) for k,v in cut.items())+'}')
