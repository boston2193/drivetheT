import AVFoundation
import Accelerate
// squeal finder: every 0.25 s, the strongest narrow tone between 1.8 and 10 kHz: how far it stands above its surroundings (dB), its pitch, and the level overall and below 200 Hz
let f=CommandLine.arguments[1],file=try AVAudioFile(forReading:URL(fileURLWithPath:f)),fmt=file.processingFormat,b=AVAudioPCMBuffer(pcmFormat:fmt,frameCapacity:AVAudioFrameCount(file.length))!;try file.read(into:b)
let n=Int(b.frameLength),x=UnsafeBufferPointer(start:b.floatChannelData![0],count:n),sr=Float(fmt.sampleRate),N=4096,H=N/2,setup=vDSP_create_fftsetup(12,2)!
var win=[Float](repeating:0,count:N);vDSP_hann_window(&win,vDSP_Length(N),0)
func spec(_ o:Int)->[Float]{var re=[Float](repeating:0,count:N),im=re;for i in 0..<N{re[i]=x[o+i]*win[i]};var p=[Float](repeating:0,count:H);re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var s=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(setup,&s,1,12,FFTDirection(1));vDSP_zvmags(&s,1,&p,1,vDSP_Length(H))}};return p}
let step=Int(sr*0.25);var out="== "+(f as NSString).lastPathComponent+"\n"
for o in stride(from:0,to:n-N-step,by:step){var acc=[Float](repeating:0,count:H);for k in 0..<4{let p=spec(o+k*step/4);for i in 0..<H{acc[i]+=p[i]/4}}
 let hz=sr/Float(N),lo=Int(1800/hz),hi=min(H-60,Int(10000/hz));var best:Float=0,bi=0;for i in lo..<hi{let m=(acc[(i-45)..<(i-8)].reduce(0,+)+acc[(i+8)..<(i+45)].reduce(0,+))/74;let r=acc[i]/max(m,1e-12);if r>best{best=r;bi=i}}
 let all=acc.reduce(0,+),low=acc[1..<Int(200/hz)].reduce(0,+),hb=acc[lo..<hi].reduce(0,+)
 let d=10*log10(best);if d>13{out+=String(format:"%.2f:%.0fdB@%.0f(hi%.0f,all%.0f) ",Float(o)/sr,d,Float(bi)*hz,10*log10(hb),10*log10(all))}}
print(out)
