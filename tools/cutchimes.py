# The door chimes of the old trains, one after another, out of the user's own recording (python3 -I tools/cutchimes.py doors.wav chimes.wav; 24000 Hz, one channel, 16 bit).
# Every old car has a different one. Each is let through only at the notes it is made of, so people, air and the train next door stay out. Prints the table for js/chimes.js.
import sys,array,math,struct,wave
w=wave.open(sys.argv[1]);SR=w.getframerate();v=array.array('h',w.readframes(w.getnframes()))
# name: (first strike, second strike, end), the notes of each
L={'r0':((.09,.90,2.35),[697,2092,2789,4881]),'r1':((3.17,3.73,4.7),[553,1107,1661,2767,3322,3876]),'r2':((24.09,24.85,26.05),[644,1930,3214]),'r3':((36.03,36.54,38.0),[407,1220,2035,2848,3661]),
 'r4':((45.35,46.11,47.6),[702,2105,3508]),'r5':((54.31,54.85,56.0),[663,1990,3316,1344]),'r6':((58.70,59.56,61.0),[692,2078,2030]),'r7':((62.43,63.09,64.6),[667,1334,2001,3335,4668]),
 'r8':((65.82,66.38,67.7),[479,1437,2393,3351,4309]),'r9':((74.51,75.37,76.6),[700,2100,3493]),'r10':((80.87,81.49,83.0),[574,1147,1721,2296,2869,3443,4015],[461,922,1382,1839,2305,2763,3686]),
 'r11':((87.77,88.49,90.1),[550,1099,1650,2200,2751,3850,4949]),'r12':((95.29,96.02,97.1),[586,1172,1763,2937,4111],[455,909,1365,1821,2277,3190,4102]),'r13':((103.71,104.61,106.2),[726,1451,2177,2901,3627]),
 'r14':((131.17,131.71,133.2),[435,590,870,1307,1771,2177,2363,2953,4134]),'r15':((122.08,122.63,124.2),[536,600,1606,1801]),
 'o0':((26.85,27.63,29.05),[559,1117,1676,2236,2690,3912],[443,886,1328,1771,2214,2658,3100,3542]),'o1':((30.97,31.71,33.3),[658,1318,1978,2636,3295]),'o2':((100.98,101.78,103.2),[567,1135,1701,2268,3974],[433,865,1298,1730,2163,2594,3032,3464,3897]),
 'o3':((117.84,118.73,120.6),[567,1139,1489,1701,1984,2482,2837,3405,3972]),'o4':((134.11,134.71,136.1),[599,723,1624,1802,2168,2402,3002,3602])}
def box(a,n):
    o=[];s=0.0;h=n//2;m=len(a);n=2*h+1
    for i in range(-h,m):
        if i+h<m:s+=a[i+h]
        if i-h-1>=0:s-=a[i-h-1]
        if i>=0:o.append(s/n)
    return o
def cut(times,*notes):
    (t1,t2,t3)=times;lead=.10;i0=int((t1-lead)*SR);N=int((t3-t1+lead)*SR);x=[(v[i0+i] if 0<=i0+i<len(v) else 0)/32768 for i in range(N)];out=[0.0]*N
    for part in(0,1):
        F=notes[min(part,len(notes)-1)];a=int(((0 if part==0 else t2-t1)+lead-.012)*SR);b=int((t2-t1+lead-.012)*SR) if part==0 else N;R=[]
        for f in F:
            n=int(min(.026,max(.011,16/f))*SR);c=[math.cos(2*math.pi*f*i/SR) for i in range(N)];d=[math.sin(2*math.pi*f*i/SR) for i in range(N)]
            p=[x[i]*c[i] for i in range(N)];q=[x[i]*d[i] for i in range(N)]
            for _ in(0,1):p=box(p,n);q=box(q,n)
            e=[2*math.hypot(p[i],q[i]) for i in range(N)];k=max(range(a,min(b,a+int(.16*SR))),key=lambda i:e[i]);R.append((f,e[k],k,p,q,c,d,e))
        top=max(r[1] for r in R)
        for f,pk,k,p,q,c,d,e in R:
            if pk<top*.012:continue
            z=min(b-1,k+int(.32*SR));y=min(k+int(.05*SR),z-1);r=min(-1.1/SR,max(-9/SR,math.log(max(e[z],pk*.004)/max(e[y],1e-9))/(z-y)))
            # straight down from the strike: whatever swells up later is not the bell
            for i in range(max(0,a-int(.02*SR)),min(N,b+int(.02*SR))):
                line=1e9 if i<y else e[y]*math.exp(r*(i-y))*1.08;g=min(1,line/max(e[i],1e-9))*min(1,max(0,(i-a+.004*SR)/(.008*SR)))*min(1,max(0,(b+.004*SR-i)/(.008*SR)))
                out[i]+=2*(p[i]*c[i]+q[i]*d[i])*g
    s=int((lead-.02)*SR);out=out[s:];m=max(map(abs,out));n=len(out);return[o/m*.8*min(1,i/(.004*SR))*min(1,(n-1-i)/(.45*SR)) for i,o in enumerate(out)]
al=[];T=[]
for k,q in L.items():
    y=cut(q[0],*q[1:]);T.append('%s:[%g,%g]'%(k,round(len(al)/SR,3),round(len(y)/SR,3)));al+=y+[0.0]*int(.1*SR)
p=array.array('h',[int(s*32000) for s in al]).tobytes();open(sys.argv[2],'wb').write(b'RIFF'+struct.pack('<I',36+len(p))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(p))+p)
print(','.join(T),'total %.1f'%(len(al)/SR))
