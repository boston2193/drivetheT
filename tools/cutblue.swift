// Cuts the Blue Line's announcements out of the user's two recordings: cutblue <old set> <new set> <out.wav> <out.json>. Only the phrases in the table are taken.
// The recorder turned itself up in every pause, so the hiss between the words is taken out band by band; the chimes are left as they are.
import AVFoundation
import Accelerate
let A=CommandLine.arguments
func load(_ f:String)throws->[Float]{let u=try AVAudioFile(forReading:URL(fileURLWithPath:f)),b=AVAudioPCMBuffer(pcmFormat:u.processingFormat,frameCapacity:AVAudioFrameCount(u.length))!;try u.read(into:b);return Array(UnsafeBufferPointer(start:b.floatChannelData![0],count:Int(b.frameLength)))}
let old=try load(A[1]),new=try load(A[2]),mix=try load(A[5]),ride=try load(A[6])/* and a real trip, Wonderland to Bowdoin, over the noise of the train *//* a third recording, of every line: what it has of the Blue Line fills the gaps */,sr=44100.0
// name: [(set, from, to)…], phrases are put one after the other with a short breath between them
// Newest first (the user, 30 Dec): the ride Wonderland to Bowdoin (4), then the newer video (2) and the mix of every line (3), and the older set (5, cut and cleaned before) only for what none of them has.
// Calls spoken while the ride's train was loud (next: Beachmont, Orient Heights, Wood Island; arriving at Aquarium, State, Airport and others) come from the newer video.
let T:[(String,[(Int,Double,Double)])]=[
("doors",[(-2,9.38,12.0)]),
("at:Wonderland",[(4,28.55,29.6),(4,29.75,31.2),(4,31.6,32.45),(4,32.55,34.2),(4,34.5,36.75)]),("next:Revere Beach",[(5,100.53,102.73)]),
("in:Revere Beach",[(4,126.45,128.15),(4,128.6,131.05)]),("at:Revere Beach",[(4,155.0,155.8),(4,156.2,157.1),(4,157.5,159.75)]),
("next:Beachmont",[(2,16.4,18.3),(2,19.5,21.2)]),("in:Beachmont",[(4,240.2,244.2)]),("at:Beachmont",[(4,264.65,265.35),(4,265.6,266.45)]),
("next:Suffolk Downs",[(4,293.0,295.0)]),("in:Suffolk Downs",[(2,58.9,60.9),(2,61.3,63.6)]),("at:Suffolk Downs",[(4,354.7,355.7),(4,356.0,359.25)]),
("next:Orient Heights",[(2,78.0,80.2),(2,81.5,83.2)]),("in:Orient Heights",[(4,439.05,440.65),(4,440.8,443.35)]),("at:Orient Heights",[(4,468.15,469.05),(4,469.4,470.3),(4,470.55,472.85)]),
("next:Wood Island",[(2,113.1,115.2),(2,116.3,118.0)]),("in:Wood Island",[(2,123.2,125.0),(2,125.4,127.7)]),("at:Wood Island",[(4,621.1,621.9),(4,622.05,623.0),(4,623.3,626.5)]),
("next:Airport",[(4,648.9,650.8)]),("in:Airport",[(2,158.7,160.1),(2,160.3,162.7)]),("at:Airport",[(4,718.9,719.6),(4,719.8,721.0)]),
("next:Maverick",[(4,752.25,753.9)]),("in:Maverick",[(4,831.6,833.0),(4,833.2,835.55)]),("at:Maverick",[(2,201.0,202.9)]),
("next:Aquarium",[(4,909.5,911.55)]),("in:Aquarium",[(2,223.3,224.9),(2,225.2,227.6)]),("at:Aquarium",[(4,1022.85,1023.7),(4,1023.95,1026.15)]),
("next:State",[(2,250.8,252.6)]),("in:State",[(2,255.6,257.2),(2,257.8,260.0)]),("at:State",[(4,1108.2,1109.0),(4,1109.25,1110.85)]),
("next:Government Center",[(3,143.6,145.75),(3,145.95,147.75)]),("in:Government Center",[(4,1153.55,1155.0),(4,1155.65,1158.0)]),("at:Government Center",[(4,1189.5,1190.75),(4,1190.85,1192.5),(4,1193.0,1195.4)]),
("next:Bowdoin",[(4,1230.1,1233.0)]),("in:Bowdoin",[(5,144.35,147.15)]),("at:Bowdoin",[(5,147.30,157.94)]),("next:Wonderland",[(5,110.26,112.2)]),("in:Wonderland",[(5,112.35,117.09)]),
("law",[(2,21.9,27.6)]),("step",[(2,37.0,39.6)]),("smoke",[(2,53.8,55.9)]),("things",[(2,64.5,66.5)]),("gc",[(2,3.5,6.4)]),
]
let N=1024,HOP=256,lg=vDSP_Length(10),fs=vDSP_create_fftsetup(lg,2)!,win=(0..<N).map{Float(sin(.pi*(Double($0)+0.5)/Double(N)))}
func clean(_ x:[Float])->[Float]{let F=max(1,(x.count-N)/HOP+1);var R=[[Float]](),I=[[Float]](),Mg=[[Float]]();let H=N/2
 for f in 0..<F{var re=(0..<N).map{x[f*HOP+$0]*win[$0]},im=[Float](repeating:0,count:N);re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var s=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(fs,&s,1,lg,1)}};R.append(re);I.append(im);Mg.append((0...H).map{sqrt(re[$0]*re[$0]+im[$0]*im[$0])})}
 // the hiss has a fixed colour; how loud it is changes from moment to moment. Colour: the quiet quarter of every band. Loudness: from the bands above 5 kHz and below 90 Hz where the voice has little
 var col=[Float](repeating:0,count:H+1);for k in 0...H{let v=Mg.map{$0[k]}.sorted();col[k]=v[v.count/3]}
 var smooth=col;for k in 0...H{let a=max(0,k-4),b=min(H,k+4);smooth[k]=col[a...b].reduce(0,+)/Float(b-a+1)};let ref=smooth[30...110].reduce(0,+)
 var G=[[Float]]();for f in 0..<F{let q=(0...H).map{Mg[f][$0]/max(1e-6,smooth[$0])}.sorted();let lv=min(2.2,max(0.5,q[(H+1)*3/10]));var g=(0...H).map{k->Float in let r=Mg[f][k]/max(1e-6,smooth[k]*lv);let v=max(0,1-pow(1.9/max(r,0.01),2));return max(0.05,v)};let s=g;for k in 0...H{let a=max(0,k-2),b=min(H,k+2);g[k]=s[a...b].reduce(0,+)/Float(b-a+1)};G.append(g)}
 _=ref;var y=[Float](repeating:0,count:x.count),w=y
 for f in 0..<F{var g=G[f];for k in 0...H{let p=G[max(0,f-1)][k],n=G[min(F-1,f+1)][k],pp=G[max(0,f-2)][k];g[k]=max(g[k]*0.5+p*0.25+n*0.25,pp*0.55)};var re=R[f],im=I[f];for k in 0..<N{let v=g[k<=H ? k:N-k];re[k]*=v;im[k]*=v}
  re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var s=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(fs,&s,1,lg,-1)}};for i in 0..<N{y[f*HOP+i]+=re[i]/Float(N)*win[i];w[f*HOP+i]+=win[i]*win[i]}}
 return (0..<x.count).map{w[$0]>1e-3 ? y[$0]/w[$0]:0}}
func rms(_ x:ArraySlice<Float>)->Float{sqrt(x.reduce(0){$0+$1*$1}/Float(max(1,x.count)))}
var out=[Float](),J=[String]()
for(n,L)in T{var c=[Float]();for(s,a,b)in L{let src=abs(s)==1||s==5 ? old:abs(s)==3 ? mix:abs(s)==4 ? ride:new,pad=s>0 ? 0.35:0,i0=max(0,Int((a-pad)*sr)),i1=min(src.count,Int((b+pad)*sr));var x=Array(src[i0..<i1])
  if s==4{/* the rumble under the voice goes first */for _ in 0..<3{let k=Float(1-exp(-2*Double.pi*260/sr));var y:Float=0;for i in x.indices{y+=k*(x[i]-y);x[i]-=y}}}
  if s>0{if s != 5{x=clean(x)};x=Array(x[Int(pad*sr)..<(x.count-Int(pad*sr)*(i1<src.count ? 1:0))]);/* trim to the words */let q=882,e=(0..<x.count/q).map{rms(x[$0*q..<($0+1)*q])},m=e.max()!*0.045;let f=max(0,(e.firstIndex{$0>m} ?? 0)-3),l=min(e.count,(e.lastIndex{$0>m} ?? e.count-1)+7);x=Array(x[f*q..<l*q]);
   let loud=e.sorted()[e.count*4/5],g=min(0.95/max(0.01,x.map{abs($0)}.max()!),0.235/max(0.01,loud));for i in x.indices{x[i]*=g};if !c.isEmpty{c+=[Float](repeating:0,count:Int(0.30*sr))}}
  else{let g=0.55/x.map{abs($0)}.max()!;for i in x.indices{x[i]*=g}}
  let k=Int(0.012*sr),o=Int((s>0 ? 0.05:0.5)*sr);for i in 0..<k{x[i]*=Float(i)/Float(k)};for i in 0..<o{x[x.count-1-i]*=Float(i)/Float(o)};c+=x}
 J.append(String(format:"\"%@\":[%.3f,%.3f]",n,Double(out.count)/sr,Double(c.count)/sr));out+=c+[Float](repeating:0,count:Int(0.15*sr))}
let fmt=AVAudioFormat(standardFormatWithSampleRate:sr,channels:1)!,pb=AVAudioPCMBuffer(pcmFormat:fmt,frameCapacity:AVAudioFrameCount(out.count))!;pb.frameLength=AVAudioFrameCount(out.count);for i in out.indices{pb.floatChannelData![0][i]=max(-1,min(1,out[i]))}
do{let of=try AVAudioFile(forWriting:URL(fileURLWithPath:A[3]),settings:[AVFormatIDKey:kAudioFormatLinearPCM,AVSampleRateKey:sr,AVNumberOfChannelsKey:1,AVLinearPCMBitDepthKey:16]);try of.write(from:pb)};try("{"+J.joined(separator:",")+"}").write(toFile:A[4],atomically:true,encoding:.utf8);print(out.count/44100,"s")
