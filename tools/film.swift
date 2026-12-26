// film look a.mp4 out.png t1 t2 ...   : a contact sheet, plus the sound level every half second
// film join out.mp4 fade a.mp4 start len b.mp4 start len ...   : clips one after another, picture and sound crossfading over `fade` seconds
import AVFoundation
import AppKit
let a=CommandLine.arguments
func die(_ s:String)->Never{print(s);exit(1)}
func T(_ x:Double)->CMTime{CMTime(seconds:x,preferredTimescale:60000)}
if a[1]=="look"{let u=AVURLAsset(url:URL(fileURLWithPath:a[2]));let g=AVAssetImageGenerator(asset:u);g.requestedTimeToleranceBefore=T(0.05);g.requestedTimeToleranceAfter=T(0.05);g.maximumSize=CGSize(width:640,height:360)
  let ts=a[4...].map{Double($0)!};let cols=3,rows=(ts.count+2)/3;let im=NSImage(size:NSSize(width:cols*640,height:rows*360));im.lockFocus()
  for(i,t)in ts.enumerated(){if let c=try? g.copyCGImage(at:T(t),actualTime:nil){NSImage(cgImage:c,size:.zero).draw(in:NSRect(x:(i%cols)*640,y:(rows-1-i/cols)*360,width:640,height:360))}}
  im.unlockFocus();let b=NSBitmapImageRep(data:im.tiffRepresentation!)!;try! b.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:a[3]))
  let v=u.tracks(withMediaType:.video)[0];print("length",u.duration.seconds,"size",v.naturalSize,"fps",v.nominalFrameRate)
  if let s=u.tracks(withMediaType:.audio).first{let r=try! AVAssetReader(asset:u),o=AVAssetReaderTrackOutput(track:s,outputSettings:[AVFormatIDKey:kAudioFormatLinearPCM,AVLinearPCMBitDepthKey:16,AVLinearPCMIsFloatKey:false,AVLinearPCMIsBigEndianKey:false,AVLinearPCMIsNonInterleaved:false,AVSampleRateKey:44100,AVNumberOfChannelsKey:1]);r.add(o);r.startReading();var e:[Double]=[],q=0.0,n=0,pk=0.0
    while let sb=o.copyNextSampleBuffer(){let bb=CMSampleBufferGetDataBuffer(sb)!;let L=CMBlockBufferGetDataLength(bb);var d=[Int16](repeating:0,count:L/2);CMBlockBufferCopyDataBytes(bb,atOffset:0,dataLength:L,destination:&d);for x in d{let f=Double(x)/32768;q+=f*f;pk=max(pk,abs(f));n+=1;if n==22050{e.append((q/Double(n)).squareRoot());q=0;n=0}}}
    print("sound dB per half second:",e.map{String(format:"%.0f",20*log10(max($0,1e-6)))}.joined(separator:" "),"peak",String(format:"%.2f",pk))}
}else if a[1]=="join"{let fade=Double(a[3])!,C=AVMutableComposition(),vc=AVMutableVideoComposition(),mx=AVMutableAudioMix();var V:[AVMutableCompositionTrack]=[],A:[AVMutableCompositionTrack]=[],P:[AVMutableAudioMixInputParameters]=[]
  for _ in 0..<2{V.append(C.addMutableTrack(withMediaType:.video,preferredTrackID:kCMPersistentTrackID_Invalid)!);let t=C.addMutableTrack(withMediaType:.audio,preferredTrackID:kCMPersistentTrackID_Invalid)!;A.append(t);P.append(AVMutableAudioMixInputParameters(track:t))}
  var i=4,k=0,at=0.0;var span:[(Double,Double)]=[];while i+2<a.count{let u=AVURLAsset(url:URL(fileURLWithPath:a[i])),s=Double(a[i+1])!,d=Double(a[i+2])!,r=CMTimeRange(start:T(s),duration:T(d));do{try V[k%2].insertTimeRange(r,of:u.tracks(withMediaType:.video)[0],at:T(at));try A[k%2].insertTimeRange(r,of:u.tracks(withMediaType:.audio)[0],at:T(at))}catch{die("\(a[i]) \(error)")};span.append((at,at+d));at+=d-fade;i+=3;k+=1}
  let end=span.last!.1;var I:[AVMutableVideoCompositionInstruction]=[]
  func ins(_ f:Double,_ t:Double)->AVMutableVideoCompositionInstruction{let q=AVMutableVideoCompositionInstruction();q.timeRange=CMTimeRange(start:T(f),end:T(t));return q}
  for(j,s)in span.enumerated(){let f=j==0 ?0:s.0+fade,t=j==span.count-1 ?s.1:s.1-fade;let q=ins(f,t),l=AVMutableVideoCompositionLayerInstruction(assetTrack:V[j%2]);if j==span.count-1{l.setOpacityRamp(fromStartOpacity:1,toEndOpacity:0,timeRange:CMTimeRange(start:T(t-0.5),end:T(t)))};q.layerInstructions=[l];I.append(q)
    if j<span.count-1{let q=ins(t,s.1),o=AVMutableVideoCompositionLayerInstruction(assetTrack:V[j%2]),n=AVMutableVideoCompositionLayerInstruction(assetTrack:V[(j+1)%2]);o.setOpacityRamp(fromStartOpacity:1,toEndOpacity:0,timeRange:q.timeRange);q.layerInstructions=[o,n];I.append(q)}
    let p=P[j%2],fi=j==0 ?0.05:fade,fo=j==span.count-1 ?0.6:fade;p.setVolumeRamp(fromStartVolume:0,toEndVolume:1,timeRange:CMTimeRange(start:T(s.0),end:T(s.0+fi)));p.setVolumeRamp(fromStartVolume:1,toEndVolume:0,timeRange:CMTimeRange(start:T(s.1-fo),end:T(s.1)))}
  vc.instructions=I;vc.renderSize=CGSize(width:1920,height:1080);vc.frameDuration=CMTime(value:1,timescale:30);mx.inputParameters=P
  let o=URL(fileURLWithPath:a[2]);try? FileManager.default.removeItem(at:o);let x=AVAssetExportSession(asset:C,presetName:AVAssetExportPreset1920x1080)!;x.outputURL=o;x.outputFileType = .mp4;x.videoComposition=vc;x.audioMix=mx;x.shouldOptimizeForNetworkUse=true;let sem=DispatchSemaphore(value:0);x.exportAsynchronously{sem.signal()};sem.wait();print(x.status == .completed ?"ok \(end) s":"failed \(String(describing:x.error))")}
