import SoundAnalysis
import AVFoundation
// speech confidence, with the clip played as is and with the voice band brought up; prints only what stands out
class O:NSObject,SNResultsObserving{var r:[(Double,Double)]=[]
 func request(_ q:SNRequest,didProduce x:SNResult){guard let c=x as? SNClassificationResult else{return};r.append((c.timeRange.start.seconds,["speech","singing","shout","chatter","babble"].compactMap{c.classification(forIdentifier:$0)?.confidence}.max() ?? 0))}}
let f=CommandLine.arguments[1],file=try AVAudioFile(forReading:URL(fileURLWithPath:f)),fmt=file.processingFormat
let buf=AVAudioPCMBuffer(pcmFormat:fmt,frameCapacity:AVAudioFrameCount(file.length))!;try file.read(into:buf)
let n=Int(buf.frameLength),x=Array(UnsafeBufferPointer(start:buf.floatChannelData![0],count:n)),sr=Float(fmt.sampleRate)
func bp(_ x:[Float])->[Float]{var y=x;for (hp,fc) in [(true,Float(450)),(true,Float(450)),(false,Float(3600))]{let k=tanf(Float.pi*fc/sr),q=Float(0.707),nn=1/(1+k/q+k*k);let b0=hp ? nn:k*k*nn,b1=hp ? -2*nn:2*k*k*nn,a1=2*(k*k-1)*nn,a2=(1-k/q+k*k)*nn;var z1:Float=0,z2:Float=0;for i in 0..<y.count{let v=y[i],o=v*b0+z1;z1=v*b1+z2-a1*o;z2=v*b0-a2*o;y[i]=o}};let m=sqrt(y.reduce(0){$0+$1*$1}/Float(max(1,y.count)));return y.map{max(-1,min(1,$0*0.12/max(m,1e-6)))}}
var out:[Double:[Double]]=[:]
for (vi,v) in [x,bp(x)].enumerated(){for w in [1.0,3.0]{let mono=AVAudioFormat(standardFormatWithSampleRate:Double(sr),channels:1)!,a=SNAudioStreamAnalyzer(format:mono),q=try SNClassifySoundRequest(classifierIdentifier:.version1);q.windowDuration=CMTime(seconds:w,preferredTimescale:48000);q.overlapFactor=w==1 ? 0.5:0.834;let o=O();try a.add(q,withObserver:o);let b=AVAudioPCMBuffer(pcmFormat:mono,frameCapacity:AVAudioFrameCount(n))!;b.frameLength=AVAudioFrameCount(n);v.withUnsafeBufferPointer{b.floatChannelData![0].update(from:$0.baseAddress!,count:n)};a.analyze(b,atAudioFramePosition:0);a.completeAnalysis()
 for (t,c) in o.r{let k=(t*2).rounded()/2;var e=out[k] ?? [0,0,0,0];e[vi*2+(w==1 ? 0:1)]=max(e[vi*2+(w==1 ? 0:1)],c);out[k]=e}}}
print("== "+(f as NSString).lastPathComponent+"  (time: plain1s plain3s voice1s voice3s)")
print(out.keys.sorted().compactMap{k in let e=out[k]!;return e.max()!>0.2 ? String(format:"%.1f:",k)+e.map{String(Int($0*100))}.joined(separator:"/"):nil}.joined(separator:" "))
