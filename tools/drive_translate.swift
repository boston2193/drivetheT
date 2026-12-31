// Turns an induction recording of a traction drive (what a coil hears) into what a passenger hears (what the motor's iron does with it).
// The force in a motor goes with the SQUARE of its field: every tone of the drive is mixed with the motor's own turning field, which the coil hardly picks up. So: take the hum out, integrate,
// multiply by the turning field (rebuilt from the traced frequency), then housing, gears, floor and the tone balance of a real ride measured on board.
import AVFoundation
import Accelerate
let a=CommandLine.arguments,SR=44100.0
struct Fl{var id:String,A:[(Double,Double)],B:[(Double,Double)],top:Double,gear:Double,gg:Float,res:[(Double,Double)],tgt:[Double],extTop:Double}
let F0=[62.0,88,125,177,250,354,500,707,1000,1414,2000,2828,4000,5657,8000,11314]
let RED=[-24.0,-15,-10,-6,-2,0,-2,-3,-5,-8,-11,-15,-21,-28,-38,-50],BLU=[-20.0,-12,-7,-4,-1,0,-2,-4,-9,-13,-17,-21,-26,-33,-42,-52],GRN=[-28.0,-18,-12,-7,-3,-1,0,-1,-3,-6,-9,-13,-19,-26,-36,-50]
let FL:[Fl]=[Fl(id:"8",A:[(0.05,12.55)],B:[(12.75,24.35),(24.45,32.6)],top:70,gear:6.7,gg:0.30,res:[(260,5),(560,6),(1050,4)],tgt:GRN,extTop:138),
 Fl(id:"9",A:[(33.3,47.85)],B:[(47.95,58.9),(64.3,68.95)],top:74,gear:9.3,gg:0.22,res:[(300,5),(640,5),(1250,3)],tgt:GRN,extTop:138),
 Fl(id:"1400",A:[(70.8,81.6)],B:[(85.6,101.0)],top:60,gear:8.9,gg:0.26,res:[(210,6),(430,6),(900,4)],tgt:RED,extTop:140),
 Fl(id:"1800",A:[(102.6,119.2)],B:[(119.3,141.5)],top:75.8,gear:8.4,gg:0.30,res:[(230,6),(470,6),(820,4)],tgt:RED,extTop:120),
 Fl(id:"700",A:[(142.6,161.45)],B:[(161.6,185.6)],top:60.5,gear:7.8,gg:0.24,res:[(190,5),(380,6),(700,3)],tgt:BLU,extTop:130)]
let u=try AVAudioFile(forReading:URL(fileURLWithPath:a[1])),b=AVAudioPCMBuffer(pcmFormat:u.processingFormat,frameCapacity:AVAudioFrameCount(u.length))!;try u.read(into:b);let T=Int(b.frameLength);var X=[Float](repeating:0,count:T);for c in 0..<2{let p=b.floatChannelData![c];for i in 0..<T{X[i]+=p[i]/2}}
struct Biq{var b0=0.0,b1=0.0,b2=0.0,a1=0.0,a2=0.0;var z1=0.0,z2=0.0
 mutating func run(_ x:Double)->Double{let y=b0*x+z1;z1=b1*x-a1*y+z2;z2=b2*x-a2*y;return y}
 static func notch(_ f:Double,_ Q:Double)->Biq{let w=2*Double.pi*f/SR,al=sin(w)/(2*Q),a0=1+al;return Biq(b0:1/a0,b1:-2*cos(w)/a0,b2:1/a0,a1:-2*cos(w)/a0,a2:(1-al)/a0)}
 static func peak(_ f:Double,_ dB:Double,_ Q:Double)->Biq{let A=pow(10,dB/40),w=2*Double.pi*f/SR,al=sin(w)/(2*Q),a0=1+al/A;return Biq(b0:(1+al*A)/a0,b1:-2*cos(w)/a0,b2:(1-al*A)/a0,a1:-2*cos(w)/a0,a2:(1-al/A)/a0)}
 static func hp(_ f:Double)->Biq{let w=2*Double.pi*f/SR,al=sin(w)/1.414,a0=1+al,c=cos(w);return Biq(b0:(1+c)/2/a0,b1:-(1+c)/a0,b2:(1+c)/2/a0,a1:-2*c/a0,a2:(1-al)/a0)}}
func trk(_ n:String)->[(Double,Double)]{(try! String(contentsOfFile:n+".trk",encoding:.utf8)).split(separator:"\n").map{let q=$0.split(separator:" ");return(Double(q[0])!,Double(q[1])!)}}
var tr:[String:[(Double,Double)]]=[:];for n in ["8a","8b","9a","9b","14a","14b","18a","18b","7a","7b"]{tr[n]=trk(n)}
// the starts, where the first hertz are too low to trace, are straight lines
func fix(_ n:String,_ p:[(Double,Double)],_ from:Double,_ to:Double){tr[n]=tr[n]!.filter{$0.0<from||$0.0>to}+p;tr[n]!.sort{$0.0<$1.0}}
fix("8a",[(0,0.5),(1.7,1.5),(3.2,17)],0,3.1);fix("8b",[(24.4,29.4),(26.1,26),(27.5,22),(29,18.5),(30.3,13.2),(31.7,5),(32.6,0.5)],24.35,33);fix("9a",[(33.3,0.5),(33.9,1),(43.4,46.6)],33,43.4);fix("9b",[(52.1,56.6),(58.9,26),(64.3,25),(68.95,2)],52.1,69);fix("18a",[(102.6,0.5),(103.6,1),(109.4,33.5)],101,109.4);fix("18b",[(139,21),(141.5,1)],138,142);fix("7a",[(142.6,0.5),(143.3,1),(144.6,7.7)],142,144.5);fix("14a",[(70.8,0.5),(71.4,1),(72.8,10.8)],70,72.7)
for n in tr.keys{let q=tr[n]!;tr[n]=q.enumerated().map{(i,p) in var s=0.0,c=0.0;for j in max(0,i-10)...min(q.count-1,i+10){let r=q[j];if abs(r.0-p.0)<=0.26&&abs(r.1-p.1)<6{let w=0.27-abs(r.0-p.0);s+=r.1*w;c+=w}};return(p.0,s/c)}}
func fr(_ n:String,_ t:Double)->Double{let q=tr[n]!;var lo=0,hi=q.count-1;if t<=q[0].0{return q[0].1};if t>=q[hi].0{return q[hi].1};while hi-lo>1{let m=(lo+hi)/2;if q[m].0>t{hi=m}else{lo=m}};let k=(t-q[lo].0)/(q[hi].0-q[lo].0);return q[lo].1+(q[hi].1-q[lo].1)*k}
let N=8192,su=vDSP_create_fftsetup(13,FFTRadix(kFFTRadix2))!
func mag(_ s:[Float],_ o:Int)->[Float]{var re=(0..<N).map{(o+$0<s.count && o+$0>=0 ? s[o+$0]:0)*(0.5-0.5*cosf(6.28318*Float($0)/Float(N)))},im=[Float](repeating:0,count:N);re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var p=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(su,&p,1,13,1)}};return (0..<N/2).map{sqrtf(re[$0]*re[$0]+im[$0]*im[$0])/Float(N/4)}}
func fir(_ s:[Float],_ h:[Float])->[Float]{var pad=[Float](repeating:0,count:h.count-1)+s,o=[Float](repeating:0,count:s.count);let hr=Array(h.reversed());vDSP_conv(&pad,1,hr,1,&o,1,vDSP_Length(s.count),vDSP_Length(h.count));return o}
let KS=[1,5,7,11,13,17,19,23,25,29,31,35,37,41,43,47,49]
for L in FL{srand48(77);let key=L.id=="1800" ? "18":L.id=="1400" ? "14":L.id=="700" ? "7":L.id
 var parts:[[Float]]=[],tabs:[[(Double,Double)]]=[],pos=0.0,outAll=[Float](),fAll=[Double](),bounds:[(Int,Int)]=[]
 for (w,seg) in [(0,L.A),(1,L.B)]{let n=key+(w==0 ? "a":"b");var s=[Float](),f=[Double]()
  for (i,g) in seg.enumerated(){var q=Array(X[Int(g.0*SR)..<Int(g.1*SR)]);let ff=(0..<q.count).map{fr(n,g.0+Double($0)/SR)};if i>0{let c=Int(0.12*SR);for j in 0..<c{let k=Float(j)/Float(c);s[s.count-c+j]=s[s.count-c+j]*sqrtf(1-k)+q[j]*sqrtf(k)};q.removeFirst(c);f+=ff.suffix(q.count)}else{f+=ff};s+=q}
  for h in [60.0,120,180,240,300,360,480,720,1440,2160,2880,3600]{for _ in 0..<2{var z=Biq.notch(h,45);for i in 0..<s.count{s[i]=Float(z.run(Double(s[i])))}}}
  // faster than the recording goes: the same tones, higher
  let e0=w==0 ? f[f.count-1]:f[0],at0=w==0 ? s.count-N-Int(0.3*SR):Int(0.2*SR);var am=[Float](repeating:0,count:KS.count);for r in 0..<6{let m=mag(s,at0+(w==0 ? -r:r)*2000),fc=w==0 ? f[max(0,at0-r*2000+N/2)]:f[at0+r*2000+N/2];for (j,k) in KS.enumerated(){let c=Int(Double(k)*fc/SR*Double(N));if k>1&&c+3<m.count{am[j]=max(am[j],m[max(0,c-3)...(c+3)].max()!)}}}
  let D=(L.extTop-e0)/7,cnt=Int(D*SR);var ph=0.0,e=[Float](repeating:0,count:cnt),ef=[Double](repeating:0,count:cnt);let off=KS.map{_ in drand48()*6.283};for i in 0..<cnt{let k=Double(i)/Double(cnt),fq=w==0 ? e0+(L.extTop-e0)*k:L.extTop-(L.extTop-e0)*k;ef[i]=fq;ph+=2*Double.pi*fq/SR;var v:Float=0;for (j,h) in KS.enumerated()where am[j]>0&&Double(h)*fq<9000{v+=am[j]*Float(sin(Double(h)*ph+off[j]))};e[i]=v}
  /* as rough as the recording is */var er:Float=0;for v in e{er+=v*v};er=sqrtf(er/Float(cnt));var nl:Float=0;for i in 0..<cnt{nl+=0.35*(Float(drand48()*2-1)-nl);e[i]=e[i]*(1+nl*0.35)+nl*er*0.55}
  let c=Int(0.25*SR);if w==0{for j in 0..<c{let k=Float(j)/Float(c);s[s.count-c+j]=s[s.count-c+j]*sqrtf(1-k)+e[j]*sqrtf(k)};s+=e[c...];f+=ef[c...]}else{for j in 0..<c{let k=Float(j)/Float(c);e[cnt-c+j]=e[cnt-c+j]*sqrtf(1-k)+s[j]*sqrtf(k)};s=e+s[c...];f=ef+f[c...]}
  // the coil hears how fast the field changes: integrate
  var lp:Float=0;let g=Float(1-exp(-2*Double.pi*260/SR));for i in 0..<s.count{lp+=g*(s[i]-lp);s[i]=lp}
  var env:Float=1e-4,E=[Float](repeating:0,count:s.count);let ea=Float(1/(0.12*SR));for i in 0..<Int(0.2*SR){env+=ea*(s[i]*s[i]-env)};for i in 0..<s.count{env+=ea*(s[i]*s[i]-env);E[i]=sqrtf(env)+1e-4}
  var p1=0.0,pg=0.0,jit=0.0,amn=0.0,y=[Float](repeating:0,count:s.count);for i in 0..<s.count{p1+=2*Double.pi*f[i]/SR;jit+=0.00025*(drand48()-0.5)-jit*0.00002;amn+=0.0006*(drand48()*2-1)-amn*0.0004;pg+=2*Double.pi*f[i]*L.gear*(1+jit)/SR;let h=s[i]/E[i];let m=h*Float(cos(p1))*1.5+0.4*(h*h-1)*0.7;let gv=Float(min(1,max(0,(f[i]-9)/40)));let gear=L.gg*0.6*gv*Float(sin(pg)+0.45*sin(2*pg)+0.2*sin(3*pg))*(1+Float(amn)*6);y[i]=m*min(1,0.45+Float(f[i])/45)+gear}
  bounds.append((outAll.count,outAll.count+y.count));outAll+=y;fAll+=f;outAll+=[Float](repeating:0,count:Int(0.3*SR));fAll+=[Double](repeating:0,count:Int(0.3*SR))}
 var y=outAll;var q=[Biq.hp(75),Biq.hp(60)]+L.res.map{Biq.peak($0.0,$0.1,2.4)};for i in 0..<y.count{var v=Double(y[i]);for j in q.indices{v=q[j].run(v)};y[i]=Float(v)}
 // floor and walls: many short echoes, so that nothing is as crisp as at the coil
 let hn=Int(0.055*SR);var h=(0..<hn).map{Float((drand48()*2-1)*exp(-Double($0)/(0.013*SR)))};let en=sqrtf(h.reduce(0){$0+$1*$1});h=h.map{$0/en*0.85};h[0]+=0.55;y=fir(y,h)
 // the tone balance of a real ride
 for _ in 0..<2{var P=[Double](repeating:1e-12,count:F0.count);for bd in bounds{var o=bd.0+N;while o+N<bd.1{let m=mag(y,o);for (j,fc) in F0.enumerated(){let k0=max(1,Int(fc*0.84/SR*Double(N))),k1=max(k0+1,Int(fc*1.19/SR*Double(N)));for k in k0..<k1{P[j]+=Double(m[k]*m[k])}};o+=N*2}}
  let dB=P.map{10*log10($0)},mx=dB[4...7].max()!;var cor=(0..<F0.count).map{max(-22,min(14,L.tgt[$0]-(dB[$0]-mx)))};let M=1024;cor=cor.map{$0-cor[5]}
  var re=[Float](repeating:0,count:M),im=[Float](repeating:0,count:M);for k in 0...M/2{let fq=max(40,Double(k)*SR/Double(M)),l=log2(fq/62)*2;let i=max(0,min(F0.count-2,Int(l))),r=max(0,min(1,l-Double(i)));let d=cor[i]*(1-r)+cor[i+1]*r;re[k]=Float(pow(10,d/20));if k>0&&k<M/2{re[M-k]=re[k]}}
  let s2=vDSP_create_fftsetup(10,FFTRadix(kFFTRadix2))!;re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var p=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(s2,&p,1,10,-1)}};let hh=(0..<M).map{re[($0+M/2)%M]/Float(M)*(0.5-0.5*cosf(6.28318*Float($0)/Float(M)))};y=fir(y,hh);y=Array(y[512...])+[Float](repeating:0,count:512)}
 // even level, softly
 for bd in bounds{var ev:Float=0;let ea=Float(1/(0.3*SR));var sum:Float=0;let mid=(bd.0+bd.1)/2;for i in mid..<mid+44100{sum+=y[i]*y[i]};ev=sum/44100;var e2=[Float](repeating:0,count:bd.1-bd.0);for i in bd.0..<bd.1{ev+=ea*(y[i]*y[i]-ev);e2[i-bd.0]=ev};let sh=Int(0.15*SR);for i in bd.0..<bd.1{let e=sqrtf(e2[min(e2.count-1,i-bd.0+sh)])+1e-5;y[i]=y[i]/powf(e,0.75);let ed=min(Float(i-bd.0),Float(bd.1-1-i))/Float(0.04*SR);if ed<1{y[i]*=ed}}}
 for bd in [0]{_=bd;for i in 0..<y.count where !bounds.contains(where:{i>=$0.0&&i<$0.1}){y[i]=0}}
 var rms:Float=0;for v in y{rms+=v*v};rms=sqrtf(rms/Float(y.count));for i in 0..<y.count{let v=y[i]/rms*0.2;y[i]=abs(v)<0.6 ? v:(v>0 ? 1:-1)*(0.6+0.35*tanhf((abs(v)-0.6)/0.35))}
 let ofm=AVAudioFormat(commonFormat:.pcmFormatFloat32,sampleRate:SR,channels:1,interleaved:false)!,of=try AVAudioFile(forWriting:URL(fileURLWithPath:"m\(L.id).wav"),settings:[AVFormatIDKey:kAudioFormatLinearPCM,AVSampleRateKey:SR,AVNumberOfChannelsKey:1,AVLinearPCMBitDepthKey:16,AVLinearPCMIsFloatKey:false]),ob=AVAudioPCMBuffer(pcmFormat:ofm,frameCapacity:AVAudioFrameCount(y.count))!;ob.frameLength=AVAudioFrameCount(y.count);for i in 0..<y.count{ob.floatChannelData![0][i]=y[i]};try of.write(from:ob)
 func tab(_ bd:(Int,Int),_ up:Bool)->String{var P:[(Double,Double)]=[];var i=bd.0;var last=up ? -1.0:1e9;while i<bd.1{var v=fAll[i];v=up ? max(v,last+0.02):min(v,last-0.02);last=v;P.append((Double(i)/SR,v));i+=Int(0.1*SR)}
  func rd(_ a:Int,_ b:Int)->[Int]{if b-a<2{return[]};var m=0.0,k=a;for j in a+1..<b{let t=(P[j].0-P[a].0)/(P[b].0-P[a].0),d=abs(P[j].1-P[a].1-(P[b].1-P[a].1)*t);if d>m{m=d;k=j}};return m<0.6 ? []:rd(a,k)+[k]+rd(k,b)}
  let id=[0]+rd(0,P.count-1)+[P.count-1];return "["+id.map{String(format:"[%.2f,%.1f]",P[$0].0,max(0,P[$0].1))}.joined(separator:",")+"]"}
 print("\(L.id) acc \(tab(bounds[0],true))\n\(L.id) brk \(tab(bounds[1],false))")}
