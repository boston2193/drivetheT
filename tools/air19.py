# The air of a CRRC train, cut from the user's platform clip (2 Jan 2027): one brake release just before it sets off, three puffs as it comes to a stand. Low rumble and everything else taken away.
# python3 -I tools/air19.py clip.wav out.wav   (then afconvert to sounds/air19.m4a)
import sys,struct,math,array
f=open(sys.argv[1],'rb').read();i=12
while i<len(f)-8:
    k=f[i:i+4];n=struct.unpack('<I',f[i+4:i+8])[0]
    if k==b'fmt ':fmt=struct.unpack('<HHIIHH',f[i+8:i+24])
    if k==b'data':d=f[i+8:i+8+n];break
    i+=8+n+(n&1)
ch,sr,b=fmt[1],fmt[2],fmt[5];a=array.array('h' if b==16 else 'f');a.frombytes(d[:len(d)//(b//8)*(b//8)]);sc=32768 if b==16 else 1
x=[a[j]/sc for j in range(0,len(a),ch)]
def hp(s,fc,times=2):
    w=2*math.pi*fc/sr;al=math.sin(w)/1.414;c=math.cos(w);b0=(1+c)/2;A0=1+al;B=[b0/A0,-(1+c)/A0,b0/A0];A=[-2*c/A0,(1-al)/A0]
    for _ in range(times):
        o=[];x1=x2=y1=y2=0
        for v in s:
            y=B[0]*v+B[1]*x1+B[2]*x2-A[0]*y1-A[1]*y2;x2,x1=x1,v;y2,y1=y1,y;o.append(y)
        s=o
    return s
out=[];tab=[]
for t0,t1,fc,fi,fo in((41.03,41.95,650,.02,.35),(11.05,12.36,1700,.03,.10),(12.72,13.27,1700,.03,.06),(9.42,9.99,2400,.03,.08)):
    s=hp(x[int((t0-.05)*sr):int(t1*sr)],fc)[int(.05*sr):];n=len(s);p=max(abs(v) for v in s);r=sorted(abs(v) for v in s)[int(n*.995)]
    s=[max(-.95,min(.95,v/r*.62))*min(1,j/(fi*sr))*min(1,(n-j)/(fo*sr)) for j,v in enumerate(s)]
    tab.append((round(len(out)/sr,3),round(n/sr,3)));out+=s+[0]*int(.25*sr)
q=struct.pack('<%dh'%len(out),*[int(v*32000) for v in out]);open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(q))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,sr,sr*2,2,16)+b'data'+struct.pack('<I',len(q))+q);print(tab)
