# The yell that goes in the game: like yell.py, but BACK and DOOR are made one at a time and joined the way people say it: the K is swallowed (mouth shuts, no pop) and one single D opens DOOR.
# yell2.py in.wav out.wav b0= (the B) v0= v1= (vowel of BACK) d0= (the D) d1= d2= (vowel of DOOR) …  times in seconds in the clip
import sys,os,math,random;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from yell import rd,wr,bq,interp
def main(src,dst,**k):
    f=lambda n,d:float(k.get(n,d));random.seed(int(f('seed',3)));x,r=rd(src);S=lambda t:int(t*r);nat=f('natural',1);top=f('f0',285);J=f('jit',1);med=int(r/f('from',126));d=bq(x,'lp',900,r)
    def marks(a,b):
        m=[];i=S(a);end=S(b);j=max(range(i,i+med),key=lambda q:d[q]);p=med
        while j<end:
            m.append((j,p));best=None
            for q in range(int(med*.72),int(med*1.35)):
                if j+q+med>=len(d):break
                u=d[j-med//2:j+med//2];v=d[j+q-med//2:j+q+med//2];c=sum(s*t for s,t in zip(u,v))/math.sqrt(sum(s*s for s in u)*sum(s*s for s in v)+1e-9)-abs(q-p)/med*.25
                if best is None or c>best[0]:best=(c,q)
            if not best:break
            p=best[1];j+=p
        return m
    wob0=random.random()*6
    def sing(a,b,T,pit,amp,warp,throat):
        M=marks(a,b);o=[0.0]*(S(T)+2*med);t=0;n=0;dr=sl=0
        while t<T:
            u=t/T;s=(a+(b-a)*interp(warp,u)+J*nat*random.gauss(0,.003))*r;j,p=min(M,key=lambda q:abs(q[0]-s));dr=dr*.9+J*random.gauss(0,.005);sl=sl*.985+random.gauss(0,.004)*nat
            q=r/interp(pit,u)*(1+dr+sl+nat*.011*math.sin(wob0+t*37)*u+J*random.gauss(0,.006));A=interp(amp,u)*(1+f('rough',.1)*(1 if n%2 else -1))*(1+J*random.gauss(0,.05));th=interp(throat,u)*f('throat',1.05);h=int(p/th);at=int(t*r);n+=1
            for z in range(-h,h):
                w=j+z*th;i=int(math.floor(w));y=at+z
                if 0<=i<len(x)-1 and 0<=y<len(o):o[y]+=A*(.5+.5*math.cos(math.pi*z/h))*(x[i]+(x[i+1]-x[i])*(w-i))
            t+=q/r
        return o[:S(T)]
    B,G,D=f('back',.17),f('gap',.055),f('door',.4);b0,v0,v1,d0,d1,d2=(f(n,0)for n in('b0','v0','v1','d0','d1','d2'));pk=f('peak',1.14)
    # BACK: up quickly, cut off by the tongue: the last bit closes fast, and its sound darkens as it does
    bk=sing(v0,v1,B,[(0,top*.8),(.45,top*.99),(1,top*.93)],[(0,.75),(.25,1.05),(.8,1),(1,.55)],[(0,0),(1,1)],[(0,.99),(.5,1.03),(1,1)])
    n=S(.022);L=len(bk);lp=0
    for i in range(n):q=L-n+i;c=i/n;lp+=(bk[q]-lp)*(1-.8*c);bk[q]=lp*(1-c)**.8
    # the mouth is shut: only a little buzz in the throat
    hum=[.018*math.sin(2*math.pi*top*.55*i/r)*math.sin(math.pi*min(1,i/S(G)))for i in range(S(G))]
    dr=sing(d1,d2,D,[(0,top*.9),(.16,top*pk),(.5,top*1.02),(.8,top*.84),(1,top*f('fall',.55))],[(0,.8),(.12,1.15),(.6,1),(.85,.6),(1,.12)],[(0,0),(.25,.2),(.8,.66),(1,1)],[(0,1),(.3,1.04),(1,.98)])
    if f('dark',0):dr=bq(dr,'lp',f('dark',0),r)
    def lay(o,y,at,g=1):
        for i,v in enumerate(y):
            q=at+i
            if 0<=q<len(o):o[q]+=v*g
    bb=x[S(b0):S(v0)+med//2];bd=x[S(d0):S(d1)+med//2]
    for s in(bb,bd):
        m=len(s)
        for i in range(m):s[i]*=min(1,i/40)*min(1,(m-i)/(med*.7))
    o=[0.0]*(S(.03+B+G+.02+D+.06));t0=S(v0-b0);lay(o,bb,0,1.5);lay(o,bk,t0);lay(o,hum,t0+L);t1=t0+L+S(G);lay(o,bd,t1,f('pop',1.7));lay(o,dr,t1+S(d1-d0))
    o=bq(o,'hp',170,r);o=bq(o,'pk',f('bite',1500),r,.7,f('push',5.5));o=bq(o,'pk',3000,r,.9,5);m=max(map(abs,o));env=hs=0;y=[]
    for v in o:
        v/=m;env+=(abs(v)-env)*.008;e=random.gauss(0,1);hs+=(e-hs)*.5;v+=(e-hs*.6)*env*.12*f('air',1);y.append(math.tanh(v*f('drive',1.7)+.1)-math.tanh(.1))
    y=bq(bq(y,'hp',160,r),'lp',f('far',6500),r);wet=f('car',.3);z=y+[0.0]*S(.4);out=z[:]
    if f('soft',0):z=bq(z,'lp',f('soft',0),r)# hard walls next to a falling voice sound like wind: what comes back from the car is duller
    for ms,g in((7.1,.5),(11.3,-.42),(16.9,.36),(23.7,-.3),(31.1,.24)):
        q=int(ms*r/1000)
        for i in range(q,len(z)):out[i]+=z[i-q]*g*wet*1.2
    for ms in(29.7,37.1,41.1,43.7):
        q=int(ms*r/1000);fb=10**(-3*ms/1000/.38);buf=[0.0]*q;lp=0
        for i in range(len(z)):v=buf[i%q];lp+=(v-lp)*.42;buf[i%q]=z[i]+lp*fb;out[i]+=v*wet*.2
    wr(dst,out,r)
if __name__=='__main__':main(sys.argv[1],sys.argv[2],**dict(a.split('=')for a in sys.argv[3:]))
