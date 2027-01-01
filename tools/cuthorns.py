# Every fleet's own horn, cut from the user's videos of 31 Dec. Only blasts nobody talks over. Each blast becomes: the real beginning, the steady part drawn out
# so a long press can hold (pieces of the recording laid wave on wave, nothing made up), and the way it dies away in the place it was recorded.
# usage: cuthorns.py folder-with-48k-wavs outfolder [only]   prints the marks for js/horns.js
import wave,math,array,sys,json,random
SR=48000;D,OUT=sys.argv[1:3];ONLY=sys.argv[3:]
# file: name, low cut Hz, blasts (start, steady from, steady to, dying away until)
SRC={'horn18':('f',150,[(5.10,5.16,5.58,6.25),(7.98,8.04,8.50,9.10),(9.27,9.33,9.76,10.55)]),
 'horn19':('cr',150,[(1.98,2.035,2.335,0)]),
 'horn07':('bluehorn',150,[(5.90,5.96,6.27,6.85),(5.17,5.22,5.42,5.80)]),
 'horn15':('redhornold',200,[(2.825,2.86,3.28,3.93)]),
 'horn8':('glt8horn',150,[(2.545,2.59,2.76,3.02),(3.42,3.46,3.62,3.95)])}
rms=lambda s:math.sqrt(sum(v*v for v in s)/max(1,len(s)))
def hp(x,f):
    for _ in(0,1):
        w=2*math.pi*f/SR;c=math.cos(w);a=math.sin(w)/1.414;b0=(1+c)/2/(1+a);b1=-(1+c)/(1+a);a1=-2*c/(1+a);a2=(1-a)/(1+a);X=Y=x1=y1=0;o=[]
        for v in x:
            y=b0*v+b1*x1+b0*X-a1*y1-a2*Y;X=x1;x1=v;Y=y1;y1=y;o.append(y)
        x=o
    return x
def fit(t,s,lo,hi,step=2):
    # where in s[lo:hi] do the waves of t lie best
    n=len(t)
    def q(o):
        a=b=0
        for i in range(0,n,4):v=s[o+i];a+=t[i]*v;b+=v*v
        return a/math.sqrt(b+1e-9)
    o=max(range(max(0,lo),min(hi,len(s)-n),step),key=q);return max(range(max(0,o-2),o+3),key=q)
def period(s):
    n=int(.03*SR);t=s[len(s)//2-n//2:len(s)//2+n//2];o=len(s)//2-n//2;p=fit(t,s,o+int(.0085*SR),o+int(.0125*SR),1)-o;return p
for name,(f,cut,B) in SRC.items():
    if ONLY and name not in ONLY:continue
    w=wave.open(f'{D}/{f}.wav');raw=[v/32768 for v in array.array('h',w.readframes(w.getnframes()))];out=[];info=[];st=[]
    for a,b,c,e in B:
        i0=int((a-.03)*SR);x=hp(raw[i0:int(((e or c)+.06)*SR)],cut);A,Bq,C=[int(t*SR)-i0 for t in(a,b,c)];E=int((e or c)*SR)-i0;P=period(x[Bq:C]);
        # average with its neighbours one and two waves away: the horn stays, the train behind it steps back
        y=x[:]
        for i in range(Bq,E):
            k=min(1,(i-Bq)/1500);v=n=0
            for j in(-2,-1,0,1,2):
                q=i+j*P
                if Bq<=q<(C if i<C else len(x)):v+=x[q];n+=1
            y[i]=x[i]*(1-k)+k*v/n if n else x[i]
        # even out the phone's own level control inside the steady part
        R=int(.03*SR);m=rms(y[Bq:C]);env=[rms(y[max(Bq,i-R):min(C,i+R)]) for i in range(Bq,C,480)]
        lev=lambda i:env[min(len(env)-1,max(0,(i-Bq)//480))];z=y[:]
        for i in range(Bq,C):z[i]=y[i]*(1+min(1,(i-Bq)/2400)*(m/lev(i)-1))
        g=.26/m;st.append((name,z,A,Bq,C,E,g,P))
    for name,z,A,Bq,C,E,g,P in st:
        S=[v*g for v in z[Bq:C]];s=[v*g for v in z[A:C-200]];n=int(.03*SR);L=len(S);p0=len(s);random.seed(4);last=L
        while len(s)<p0+1.5*SR:
            o=min(L-n-int(.10*SR),max(0,int(random.random()*(L-.12*SR))));t=s[-n:];o=fit(t,S,o,o+P+20);e=min(L,o+int((.10+.06*random.random())*SR)+n)
            s[-n:]=[t[i]*(1-i/n)+S[o+i]*i/n for i in range(n)];s+=S[o+n:e]
        e=len(s)-n;t=s[e:e+n];l0=fit(t,s,p0-int(.05*SR),p0-int(.05*SR)+P+20)
        for i in range(n):q=i/n;s[e-n+i]=s[e-n+i]*(1-q)+s[l0-n+i]*q
        s=s[:e];tail=[]
        if E>C:tail=[v*g for v in z[C-1000:E]];M=len(tail);tail=[v*min(1,i/200)*min(1,(M-i)/(.6*M)) for i,v in enumerate(tail)]
        o=len(out);s=[v*min(1,i/60) for i,v in enumerate(s)];out+=s;T=len(out);out+=tail+[0]*2400;info.append([round(q/SR,4) for q in(o,o+l0,T,T+len(tail))])
    pk=max(map(abs,out));k=1;out=[v if abs(v)<.7 else math.copysign(.7+.25*math.tanh((abs(v)-.7)/.25),v) for v in out];r=[v*k for v in out];r=[(r[i-1]+2*r[i]+r[i+1])/4 if 0<i<len(r)-1 else r[i] for i in range(0,len(r),2)]
    o=wave.open(f'{OUT}/{name}.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(24000);o.writeframes(array.array('h',[int(32767*v) for v in r]).tobytes());o.close()
    a,l,t,_=[int(q*SR) for q in info[0]];print(name,json.dumps(info),'period',st[0][7],'peak',round(pk,2),'steady rms',round(rms(out[l:t])*k,3),'%.1fs'%(len(r)/24000))
