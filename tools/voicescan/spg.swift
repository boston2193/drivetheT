import AVFoundation
import Accelerate
import CoreGraphics
import ImageIO
// spectrogram, log frequency 40-10000 Hz, 12 px per 0.1 s; below it the bang strength in low (60-400) and mid (400-3000) bands
let a=CommandLine.arguments,f=a[1],A=Double(a[2])!,B=Double(a[3])!,out=a[4],file=try AVAudioFile(forReading:URL(fileURLWithPath:f)),b=AVAudioPCMBuffer(pcmFormat:file.processingFormat,frameCapacity:AVAudioFrameCount(file.length))!;try file.read(into:b)
let sr=file.processingFormat.sampleRate,x=b.floatChannelData![0],N=2048,su=vDSP_create_fftsetup(11,2)!,W=1800,H=620;var px=[UInt8](repeating:0,count:W*H*4);var col=[[Float]]();var on=[[Float]]()
for c in 0..<W{let o=Int((A+(B-A)*Double(c)/Double(W))*sr)-N/2;var re=(0..<N).map{i in x[max(0,o+i)]*(0.5-0.5*cosf(6.28318*Float(i)/Float(N)))},im=[Float](repeating:0,count:N),p=[Float](repeating:0,count:N/2);re.withUnsafeMutableBufferPointer{r in im.withUnsafeMutableBufferPointer{q in var s=DSPSplitComplex(realp:r.baseAddress!,imagp:q.baseAddress!);vDSP_fft_zip(su,&s,1,11,FFTDirection(1));vDSP_zvmags(&s,1,&p,1,vDSP_Length(N/2))}};col.append(p)
 let bin={(h:Double)->Int in max(1,Int(h*Double(N)/sr))};on.append([10*log10(p[bin(60)..<bin(400)].reduce(0,+)+1e-9),10*log10(p[bin(400)..<bin(3000)].reduce(0,+)+1e-9)])}
var rowMean=[Float](repeating:0,count:N/2);for k in 0..<N/2{rowMean[k]=col.map{10*log10($0[k]+1e-9)}.sorted()[W/2]}
for c in 0..<W{for y in 0..<420{let h=40*pow(250,Double(419-y)/419),k=min(N/2-1,max(1,Int(h*Double(N)/sr)));let v=max(0,min(1,(10*log10(col[c][k]+1e-9)-rowMean[k]+14)/34));let i=(y*W+c)*4;px[i]=UInt8(255*min(1,v*1.6));px[i+1]=UInt8(255*max(0,min(1,v*1.8-0.6)));px[i+2]=UInt8(255*max(0,v*3-2));px[i+3]=255}
 for q in 0..<2{let lo=max(0,c-25),hi=min(W-1,c+25),m=on[lo...hi].map{$0[q]}.sorted()[(hi-lo)/2],v=max(0,on[c][q]-m);let base=520+q*98;for y in 0..<min(94,Int(v*8)){let i=((base-y)*W+c)*4;px[i]=q==0 ? 90:255;px[i+1]=200;px[i+2]=q==0 ? 255:90;px[i+3]=255}}}
for c in 0..<W{let t=A+(B-A)*Double(c)/Double(W),t0=A+(B-A)*Double(max(0,c-1))/Double(W);if Int(t) != Int(t0){for y in 0..<H where y%4<2 || Int(t)%5==0{let i=(y*W+c)*4;px[i]=255;px[i+1]=255;px[i+2]=255;px[i+3]=255}}}
let ctx=CGContext(data:&px,width:W,height:H,bitsPerComponent:8,bytesPerRow:W*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!,d=CGImageDestinationCreateWithURL(URL(fileURLWithPath:out) as CFURL,"public.png" as CFString,1,nil)!;CGImageDestinationAddImage(d,ctx.makeImage()!,nil);CGImageDestinationFinalize(d)
