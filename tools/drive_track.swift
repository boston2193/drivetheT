import AVFoundation
import Accelerate
let a=CommandLine.arguments
struct Seg{var n:String,t0:Double,t1:Double,fc:Double} // fc 0 = locked to the motor
let S:[[Seg]]=[
 [Seg(n:"8a",t0:1.75,t1:5.15,fc:500),Seg(n:"8a",t0:5.3,t1:12.6,fc:0)],[Seg(n:"8b",t0:12.7,t1:24.35,fc:0),Seg(n:"8b",t0:24.45,t1:31.7,fc:500)],
 [Seg(n:"9a",t0:33.3,t1:43.35,fc:752),Seg(n:"9a",t0:43.45,t1:47.85,fc:0)],[Seg(n:"9b",t0:47.95,t1:52.1,fc:0),Seg(n:"9b",t0:52.15,t1:59,fc:856),Seg(n:"9b",t0:59.05,t1:62.1,fc:752),Seg(n:"9b",t0:62.15,t1:69,fc:856)],
 [Seg(n:"14a",t0:70.8,t1:77.95,fc:700),Seg(n:"14a",t0:78.05,t1:81.6,fc:0)],[Seg(n:"14b",t0:82,t1:82.75,fc:0),Seg(n:"14b",t0:82.85,t1:100.9,fc:900)],
 [Seg(n:"18a",t0:101.6,t1:109.3,fc:537.5),Seg(n:"18a",t0:109.5,t1:119.2,fc:0)],[Seg(n:"18b",t0:119.3,t1:138.9,fc:0),Seg(n:"18b",t0:139,t1:141.5,fc:537.5)],
 [Seg(n:"7a",t0:142.6,t1:154.1,fc:702),Seg(n:"7a",t0:154.2,t1:161.5,fc:0)],[Seg(n:"7b",t0:161.6,t1:176.6,fc:0),Seg(n:"7b",t0:176.7,t1:185.6,fc:702)]]
let u=try AVAudioFile(forReading:URL(fileURLWithPath:a[1])),sr=u.processingFormat.sampleRate,b=AVAudioPCMBuffer(pcmFormat:u.processingFormat,frameCapacity:AVAudioFrameCount(u.length))!;try u.read(into:b);let T=Int(b.frameLength);var x=[Float](repeating:0,count:T);for c in 0..<2{let p=b.floatChannelData![c];for i in 0..<T{x[i]+=p[i]/2}}
let N=8192,su=vDSP_create_fftsetup(13,FFTRadix(kFFTRadix2))!,win=(0..<N).map{0.5-0.5*cosf(6.28318*Float($0)/Float(N))},hop=0.025
func spec(_ t:Double)->[Float]{let o=max(0,min(T-N,Int(t*sr)-N/2));var re=(0..<N).map{x[o+$0]*win[$0]},im=[Float](repeating:0,count:N);re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var s=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(su,&s,1,13,1)}};let K=1000;let L=(0..<K).map{10*log10f(re[$0]*re[$0]+im[$0]*im[$0]+1e-9)};var o2=[Float](repeating:0,count:K);var run:Float=0;for k in 0..<K{let lo=max(0,k-16),hi=min(K-1,k+16);run=0;for j in lo...hi{run+=L[j]};o2[k]=max(0,min(18,L[k]-run/Float(hi-lo+1)-2))};return o2}
let df=sr/Double(N),G=(0..<400).map{1+Double($0)*0.25}
func at(_ s:[Float],_ f:Double)->Float{let k=abs(f)/df;let i=Int(k);if i+1>=s.count{return 0};let r=Float(k-Double(i));return max(s[i]*(1-r)+s[i+1]*r,0)}
for ph in S{var ts=[Double](),sc=[[Float]]();for g in ph{var t=g.t0;while t<=g.t1{let s=spec(t);ts.append(t);sc.append(G.map{f in
   if g.fc==0{var q:Float=0;for (k,w) in [(1.0,Float(1.0)),(5,1),(7,1),(11,1.2),(13,1.2),(17,1),(19,1),(23,0.7),(25,0.7),(29,0.5),(31,0.5)]{q+=w*at(s,k*f)};return q}
   let c=g.fc;return 1.2*at(s,f)+1.2*at(s,c+2*f)+1.2*at(s,c-2*f)+at(s,2*c+f)+at(s,2*c-f)+0.7*at(s,3*c+2*f)+0.7*at(s,3*c-2*f)+0.5*at(s,c+4*f)+0.5*at(s,c-4*f)});t+=hop}}
  let up=ph[0].n.hasSuffix("a");var best=sc[0],bk=[[Int]]();for i in 1..<ts.count{var nb=[Float](repeating:-1e9,count:G.count),b1=[Int](repeating:0,count:G.count);let W=ts[i]-ts[i-1]>0.06 ? 8:2;for j in 0..<G.count{for d in -W...W{let p=j+d;if p<0||p>=G.count{continue};let wrong=up ? (d>0):(d<0);let v=best[p]-Float(abs(d))*(wrong ? 6:0.6);if v>nb[j]{nb[j]=v;b1[j]=p}};nb[j]+=sc[i][j]};best=nb;bk.append(b1)}
  var j=best.indices.max{best[$0]<best[$1]}!;var path=[j];for b1 in bk.reversed(){j=b1[j];path.append(j)};path.reverse();print(ph[0].n,stride(from:0,to:ts.count,by:20).map{String(format:"%.1f:%.1f",ts[$0],G[path[$0]])}.joined(separator:" "));
  try (0..<ts.count).map{String(format:"%.3f %.2f",ts[$0],G[path[$0]])}.joined(separator:"\n").write(toFile:ph[0].n+".trk",atomically:true,encoding:.utf8)}
