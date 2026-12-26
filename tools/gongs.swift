import AVFoundation
import Accelerate
// Cuts single gong strikes out of a recording and keeps only the bell: its own narrow tones, and the first tap of the clapper.
// swiftc -O gongs.swift -o gongs; ./gongs <recording.wav> <out.wav> <seconds> <seconds> ...   Each strike gets a 1.4 s slot.
let A=CommandLine.arguments,f=try AVAudioFile(forReading:URL(fileURLWithPath:A[1])),sr=f.processingFormat.sampleRate
let N=2048,H=256,L=11,SLOT=Int(1.4*sr),fft=vDSP.FFT(log2n:vDSP_Length(L),radix:.radix2,ofType:DSPSplitComplex.self)!
let win=(0..<N).map{Float(0.5-0.5*cos(2*Double.pi*Double($0)/Double(N)))}
func fwd(_ s:[Float])->([Float],[Float]){var re=[Float](repeating:0,count:N/2),im=re;re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var c=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);s.withUnsafeBytes{vDSP_ctoz($0.bindMemory(to:DSPComplex.self).baseAddress!,2,&c,1,vDSP_Length(N/2))};fft.forward(input:c,output:&c)}};im[0]=0;re[0]=0;return(re,im)}
func inv(_ a:[Float],_ b:[Float])->[Float]{var re=a,im=b,o=[Float](repeating:0,count:N);re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var c=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);fft.inverse(input:c,output:&c);o.withUnsafeMutableBytes{vDSP_ztoc(&c,1,$0.bindMemory(to:DSPComplex.self).baseAddress!,2,vDSP_Length(N/2))}}};return o.map{$0/Float(2*N)}}
var out=[Float]()
for arg in A.dropFirst(3){let t0=Double(arg)!;f.framePosition=AVAudioFramePosition((t0-0.75)*sr);let n=Int(2.4*sr),b=AVAudioPCMBuffer(pcmFormat:f.processingFormat,frameCapacity:AVAudioFrameCount(n))!;try f.read(into:b,frameCount:AVAudioFrameCount(n));let x=Array(UnsafeBufferPointer(start:b.floatChannelData![0],count:Int(b.frameLength)))
 var R=[([Float],[Float])](),M=[[Float]]();var i=0;while i+N<=x.count{let z=fwd((0..<N).map{x[i+$0]*win[$0]});R.append(z);M.append(zip(z.0,z.1).map{sqrt($0*$0+$1*$1)});i+=H}
 // the strike itself: the sharpest jump above 1.2 kHz near the given time
 let k0=Int(1200*Double(N)/sr),flux={(t:Int)->Float in var s:Float=0;for k in k0..<(N/2){s+=max(0,M[t][k]-M[t-2][k])};return s};let c=Int((0.75*sr-Double(N/2))/Double(H));let on=((c-22)...(c+22)).max{flux($0)<flux($1)}!
 // what was there just before
 var bg=[Float](repeating:0,count:N/2);let pre=Array((on-34)..<(on-6));for t in pre{for k in 0..<N/2{bg[k]+=M[t][k]/Float(pre.count)}}
 // the bell's tones: narrow, loud, and new
 let lo=Int(620*Double(N)/sr);var keep=[Float](repeating:0,count:N/2);var tones=[(Float,Int)]();let P=(0..<N/2).map{k in (M[on+8][k]+M[on+12][k]+M[on+17][k])/3}
 for k in (lo+5)..<(N/2-6){if P[k]>=P[k-1]&&P[k]>P[k+1]&&P[k]>2.6*bg[k]&&P[k]>3.2*(P[k-5]+P[k+5])/2{tones.append((P[k],k))}};tones.sort{$0.0>$1.0};tones=Array(tones.prefix(16))
 for(_,k)in tones{for d in -3...3{keep[k+d]=max(keep[k+d],[1,1,0.75,0.25][abs(d)])}}
 var y=[Float](repeating:0,count:x.count);for t in (on-3)..<R.count{let age=Double(t-on)*Double(H)/sr,tap=Float(age<0.02 ? 1:max(0,1-(age-0.02)/0.05));var(re,im)=R[t];for k in 0..<N/2{let m=M[t][k]+1e-9,r=1.7*bg[k]/m,g=max(0,1-r*r),w=k<lo ? 0:max(keep[k],tap*0.85);re[k]*=g*w;im[k]*=g*w}
  let s=inv(re,im);for q in 0..<N{y[t*H+q]+=s[q]*win[q]*2/3*Float(H)/Float(256)*0.25}}
 let st=max(0,on*H+N/2-Int(0.012*sr));var z=[Float](repeating:0,count:SLOT);let len=min(SLOT-Int(0.05*sr),y.count-st);for q in 0..<len{let u=Double(q)/sr,fin=u<0.004 ? u/0.004:1,fout=u>0.55 ? pow(max(0,1-(u-0.55)/0.72),2):1;z[q]=y[st+q]*Float(fin*fout)}
 // even loudness by the first quarter second
 let e=sqrt(z[0..<Int(0.25*sr)].reduce(0){$0+$1*$1}/Float(0.25*sr))+1e-9,pk=z.map{abs($0)}.max()!,g=min(0.17/e,0.93/pk);out+=z.map{$0*g}
 print(arg,"tones",tones.prefix(8).map{String(Int(Double($0.1)*sr/Double(N)))}.joined(separator:" "),"rms",e,"peak",pk*g)}
func save()throws{let fmt=AVAudioFormat(commonFormat:.pcmFormatFloat32,sampleRate:sr,channels:1,interleaved:false)!,w=try AVAudioFile(forWriting:URL(fileURLWithPath:A[2]),settings:[AVFormatIDKey:kAudioFormatLinearPCM,AVSampleRateKey:sr,AVNumberOfChannelsKey:1,AVLinearPCMBitDepthKey:16,AVLinearPCMIsFloatKey:false]),o=AVAudioPCMBuffer(pcmFormat:fmt,frameCapacity:AVAudioFrameCount(out.count))!;o.frameLength=AVAudioFrameCount(out.count);for q in 0..<out.count{o.floatChannelData![0][q]=out[q]};try w.write(from:o)}
try save()
