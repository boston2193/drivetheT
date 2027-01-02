# Turns a computer voice saying "Back door!" into somebody yelling it down a trolley: yell.py in.wav out.wav key=value …
# Every glottal pulse is taken out of the clip and laid down again at a shouting pitch (up fast, over the top on DOOR, then falling away), the throat is made a little shorter, and the whole thing is pushed, roughened and put in a car.
import sys,math,random,wave,array
def rd(p):
    w=wave.open(p);a=array.array('h',w.readframes(w.getnframes()));c=w.getnchannels();return[v/32768 for v in a[::c]],w.getframerate()
def wr(p,x,r):
    m=max(abs(v) for v in x)or 1;w=wave.open(p,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(r);w.writeframes(array.array('h',[int(v/m*29000)for v in x]).tobytes());w.close()
def bq(x,kind,f,r,q=.7,g=0):
    A=10**(g/40);w=2*math.pi*f/r;c,s=math.cos(w),math.sin(w);al=s/2/q
    if kind=='hp':b=[(1+c)/2,-(1+c),(1+c)/2];a=[1+al,-2*c,1-al]
    elif kind=='lp':b=[(1-c)/2,1-c,(1-c)/2];a=[1+al,-2*c,1-al]
    else:b=[1+al*A,-2*c,1-al*A];a=[1+al/A,-2*c,1-al/A]
    b=[v/a[0]for v in b];a1,a2=a[1]/a[0],a[2]/a[0];o=[];x1=x2=y1=y2=0
    for v in x:y=b[0]*v+b[1]*x1+b[2]*x2-a1*y1-a2*y2;x2,x1,y2,y1=x1,v,y1,y;o.append(y)
    return o
def interp(P,t):
    if t<=P[0][0]:return P[0][1]
    for(a,u),(b,v)in zip(P,P[1:]):
        if t<=b:k=(t-a)/(b-a or 1);return u+(v-u)*k
    return P[-1][1]
def main(src,dst,**k):
    f=lambda n,d:float(k.get(n,d));random.seed(int(f('seed',3)));x,r=rd(src)
    N=int(.01*r);e=[math.sqrt(sum(v*v for v in x[i:i+N])/N)for i in range(0,len(x)-N,N)];top=max(e);on=[i for i,v in enumerate(e)if v>top*.03];a,b=max(0,on[0]-1),on[-1]+2
    x=x[a*N:b*N];e=e[a:b];n=len(e);cut=min(range(int(n*.25),int(n*.62)),key=lambda i:e[i]+(e[i+1]if i+1<n else 0));T=n*.01;c=cut*.01
    # the period of the voice every 5 ms, 0 where there is none
    d=bq(x,'lp',900,r);H=int(.005*r);W=int(.028*r);lo,hi=int(r/380),int(r/65);per=[]
    for i in range(0,len(x),H):
        s=d[max(0,i-W//2):i+W//2+hi];L=len(s)-hi
        if L<W//2:per.append(0);continue
        s0=s[:L:2];e0=sum(v*v for v in s0);best=(0,0);cc={}
        if e0<1e-4:per.append(0);continue
        for q in range(lo,hi):
            s1=s[q:q+L:2];e1=sum(v*v for v in s1)+1e-9;cc[q]=sum(u*v for u,v in zip(s0,s1))/math.sqrt(e0*e1)
        m=max(cc.values())
        per.append(next(q for q in range(lo,hi)if cc[q]>=m*.93 and cc[q]>=cc.get(q-1,-1)and cc[q]>=cc.get(q+1,-1))if m>.55 and any(cc[q]>=m*.93 and cc[q]>=cc.get(q-1,-1)and cc[q]>=cc.get(q+1,-1)for q in cc)else 0)
    med=sorted(p for p in per if p)[len([p for p in per if p])//2];per=[p if p and .6<p/med<1.7 else 0 for p in per]
    P=lambda t:per[min(len(per)-1,max(0,int(t*r/H)))]
    # marks: the biggest peak of each period
    marks=[];i=0;prev=0
    while i<len(x)-med:
        p=P(i/r)
        if p:
            if prev:j=max(range(max(0,i-p//5),min(len(x),i+p//5+1)),key=lambda q:d[q])
            else:j=max(range(i,min(len(x),i+p)),key=lambda q:d[q])
            marks.append((j,p,1));i=j+p;prev=1
        else:marks.append((i,N//2,0));i+=N//2;prev=0
    # how the time runs: a short BACK, next to no gap, a long DOOR
    B,G,D=f('back',.2),f('gap',.05),f('door',.42);g0=c-.035;g1=c+.02;warp=[(0,0),(B,g0),(B+G,g1),(B+G+D*.25,g1+(T-g1)*.18),(B+G+D*.78,g1+(T-g1)*.62),(B+G+D,T)];tot=B+G+D
    top=f('f0',300);pit=[(0,top*.84),(B*.6,top*.97),(B,top*.9),(B+G,top*.92),(B+G+D*.22,top*f('peak',1.1)),(B+G+D*.55,top*1.02),(tot,top*f('fall',.62))]
    amp=[(0,.9),(B*.5,1),(B,.85),(B+G,.8),(B+G+D*.2,1.15),(B+G+D*.7,.95),(tot,.25)];sh=f('throat',1.1);rough=f('rough',.16)
    nat=f('natural',0);o=[0.0]*(int(tot*r)+r//5);t=0.0;k2=0;drift=0;slow=0;ph=random.random()*6
    while t<tot:
        s=(interp(warp,t)+nat*random.gauss(0,.0035))*r;m=min(marks,key=lambda q:abs(q[0]-s));j,p,v=m;drift=drift*.9+random.gauss(0,.006);slow=slow*.985+random.gauss(0,.0045)*nat;wob=nat*.012*math.sin(ph+t*36)*min(1,t/tot*1.6)
        q=r/interp(pit,t)*(1+drift+slow+wob+random.gauss(0,.006+.006*nat))if v else p
        w=int(p if v else N//2);A=interp(amp,t)*((1+rough*(1 if k2%2 else -1))*(1+random.gauss(0,.05))if v else 1.25);at=int(t*r);k2+=1
        cr=1 if t>tot*.86 and v else 0;A*=(1-.35*nat*cr*(k2%2));th=sh*(1+nat*.045*math.sin(math.pi*min(1,t/tot))-nat*.025);h=int(w/(th if v else 1))
        for z in range(-h,h):
            u=j+z*(th if v else 1);iu=int(math.floor(u));y=at+z
            if 0<=iu<len(x)-1 and 0<=y<len(o):o[y]+=A*(.5+.5*math.cos(math.pi*z/h))*(x[iu]+(x[iu+1]-x[iu])*(u-iu))
        t+=q/r
    # a pushed voice: less chest, much more around 1 to 4 kHz, air on top, and too much for the throat
    o=bq(o,'hp',190,r);o=bq(o,'pk',f('bite',1500),r,.8,f('push',9));o=bq(o,'pk',3100,r,1,7);m=max(abs(v)for v in o);dr=f('drive',2.6);env=0;y=[];hiss=0
    for v in o:
        v=v/m;env+=(abs(v)-env)*.01;hiss+=(random.gauss(0,1)-hiss)*.55;v+=(random.gauss(0,1)-hiss*.6)*env*(.10+.05*nat)*f('air',1);y.append(math.tanh(v*dr+.12)-math.tanh(.12))
    y=bq(bq(y,'hp',170,r),'lp',f('far',6500),r)
    # the car: hard walls close by, and a short tail
    wet=f('car',.32);tail=int(.42*r);z=y+[0.0]*tail;out=z[:]
    for ms,g in((7.1,.5),(11.3,-.42),(16.9,.36),(23.7,-.3),(31.1,.24)):
        q=int(ms*r/1000)
        for i in range(q,len(z)):out[i]+=z[i-q]*g*wet*1.4
    for ms in(29.7,37.1,41.1,43.7):
        q=int(ms*r/1000);fb=10**(-3*ms/1000/.42);buf=[0.0]*q;lp=0
        for i in range(len(z)):v=buf[i%q];lp+=(v-lp)*.45;buf[i%q]=z[i]+lp*fb;out[i]+=v*wet*.2
    if f('two',0):q=int(f('two',0)*r);out=out[:int((tot+.05)*r)]+[0.0]*0
    wr(dst,out,r);voiced=[r/p for p in per if p];print(dst.split('/')[-1],'from %.0f Hz'%(r/med),'to %.0f'%top,'%.2f s'%(len(out)/r))
if __name__=='__main__':main(sys.argv[1],sys.argv[2],**dict(a.split('=')for a in sys.argv[3:]))
