# Puts a yell (tools/yell2.py) where it belongs: at the back of a full trolley, heard from the cab. yell3.py voice.wav out.wav [noise.wav db out2.wav]
# The distance takes the top off, the crowd and the seats blur it. With noise.wav a second file is written with the trolley's own noise over it, db = how far the voice stands above it.
import sys,os,random;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from yell import rd,wr,bq
def far(src,dst,cut=2300,wet=.55,seed=4):
    x,r=rd(src);random.seed(seed);x=bq(bq(bq(x,'hp',260,r),'lp',cut,r),'lp',cut*1.5,r);n=len(x);o=x+[0.0]*int(.3*r);taps=[(int((.006+.2*random.random()**1.6)*r),random.choice((-1,1))*random.random())for _ in range(110)];w=bq(x,'lp',1500,r)
    for d,g in taps:
        g*=wet*.34*10**(-3*d/r/.36)
        for i in range(n):o[i+d]+=w[i]*g
    for i in range(200):o[i]*=i/200
    m=int(.1*r)
    for i in range(m):o[-1-i]*=i/m
    wr(dst,o,r);return o,r
if __name__=='__main__':
    o,r=far(sys.argv[1],sys.argv[2])
