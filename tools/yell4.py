# A pushed yell: the computer voice raises its own pitch ([[pbas]]), nothing is stretched afterwards. A loud voice is bright, steady and short, not breathy, so the middle is pushed and the level pressed flat.
import sys,os,math,random,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from yell import rd,wr,bq
def take(voice,pbas,rate,tmp,text='Back door!',push=9,drive=3.2,speed=1):
    subprocess.run(['say','-v',voice,'-r',str(rate),'--data-format=LEI16@22050','-o',tmp,f'[[pbas {pbas}]][[emph +]]{text}'],check=True);x,r=rd(tmp);m=max(map(abs,x))
    a=next(i for i,v in enumerate(x)if abs(v)>.02*m);b=len(x)-next(i for i,v in enumerate(reversed(x))if abs(v)>.03*m);x=[v/m for v in x[max(0,a-60):b]]
    if speed!=1:n=int(len(x)/speed)-1;x=[x[int(i*speed)]+(x[int(i*speed)+1]-x[int(i*speed)])*(i*speed%1)for i in range(n)]
    x=bq(x,'hp',300,r);x=bq(x,'pk',1250,r,.8,push);x=bq(x,'pk',2700,r,1,push*.8);m=max(map(abs,x));y=[];env=0
    for v in x:
        v/=m;env+=(abs(v)-env)*(.02 if abs(v)>env else .0006);v*=min(4,.5/(env+.06));y.append(math.tanh(v*drive*.5))
    y=bq(bq(y,'hp',250,r),'lp',5200,r);k=int(.05*r)
    for i in range(k):y[-1-i]*=i/k
    return y,r
def room(y,r,wet=.3,seed=2):# a short, hard trolley, not a hall
    random.seed(seed);o=y+[0.0]*int(.25*r);w=bq(y,'lp',3000,r)
    for _ in range(60):
        d=int((.004+.14*random.random()**1.5)*r);g=wet*.4*random.choice((-1,1))*10**(-3*d/r/.28)
        for i,v in enumerate(w):o[i+d]+=v*g
    return o
def crowd(L,r,T=1.6):# [(take, seconds, loudness)]
    o=[0.0]*int(T*r)
    for y,t,g in L:
        for i,v in enumerate(y):
            q=int(t*r)+i
            if q<len(o):o[q]+=v*g
    return o
