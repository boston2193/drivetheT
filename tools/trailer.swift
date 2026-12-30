// trailer <out.mp4> <fade> <music file> <music start> <list file>: the scenes of tools/trailer.js one after another.
// Each line of the list: picture.mp4 sound.mp4 start length loudness music-loudness. Pictures crossfade; the music runs under everything and swells where a line says so.
import AVFoundation
let a=CommandLine.arguments
func T(_ x:Double)->CMTime{CMTime(value:CMTimeValue((x*60000).rounded()),timescale:60000)}
func track(_ p:String,_ m:AVMediaType)->AVAssetTrack{let u=AVURLAsset(url:URL(fileURLWithPath:p));keep.append(u);return u.tracks(withMediaType:m)[0]}
var keep:[AVURLAsset]=[]
let fade=Double(a[2])!,C=AVMutableComposition(),vc=AVMutableVideoComposition(),mx=AVMutableAudioMix()
let L=try! String(contentsOfFile:a[5],encoding:.utf8).split(separator:"\n").map{$0.split(separator:" ").map(String.init)}
var V:[AVMutableCompositionTrack]=[],A:[AVMutableCompositionTrack]=[],P:[AVMutableAudioMixInputParameters]=[],at=0.0,span:[(Double,Double)]=[]
for _ in 0..<2{V.append(C.addMutableTrack(withMediaType:.video,preferredTrackID:kCMPersistentTrackID_Invalid)!);let t=C.addMutableTrack(withMediaType:.audio,preferredTrackID:kCMPersistentTrackID_Invalid)!;A.append(t);P.append(AVMutableAudioMixInputParameters(track:t))}
let M=C.addMutableTrack(withMediaType:.audio,preferredTrackID:kCMPersistentTrackID_Invalid)!,mp=AVMutableAudioMixInputParameters(track:M)
for(k,l)in L.enumerated(){let s=Double(l[2])!,d=Double(l[3])!,r=CMTimeRange(start:T(s),duration:T(d));try! V[k%2].insertTimeRange(r,of:track(l[0],.video),at:T(at));let sa=track(l[1],.audio),have=min(d,sa.timeRange.duration.seconds-s);try! A[k%2].insertTimeRange(CMTimeRange(start:T(s),duration:T(have)),of:sa,at:T(at));span.append((at,at+d));at+=d-fade}
let end=span.last!.1;var I:[AVMutableVideoCompositionInstruction]=[]
func ins(_ f:Double,_ t:Double)->AVMutableVideoCompositionInstruction{let q=AVMutableVideoCompositionInstruction();q.timeRange=CMTimeRange(start:T(f),end:T(t));return q}
func ramp(_ p:AVMutableAudioMixInputParameters,_ v:Double,_ w:Double,_ f:Double,_ t:Double){p.setVolumeRamp(fromStartVolume:Float(v),toEndVolume:Float(w),timeRange:CMTimeRange(start:T(f),end:T(t)))}
let IN=0.7,OUT=1.6
for(j,s)in span.enumerated(){let first=j==0,last=j==span.count-1,g=Double(L[j][4])!,m=Double(L[j][5])!
  if first{let q=ins(0,IN),l=AVMutableVideoCompositionLayerInstruction(assetTrack:V[0]);l.setOpacityRamp(fromStartOpacity:0,toEndOpacity:1,timeRange:q.timeRange);q.layerInstructions=[l];I.append(q)}
  let f=first ?IN:s.0+fade,t=last ?s.1-OUT:s.1-fade;let q=ins(f,t),l=AVMutableVideoCompositionLayerInstruction(assetTrack:V[j%2]);q.layerInstructions=[l];I.append(q)
  if last{let q=ins(t,s.1),l=AVMutableVideoCompositionLayerInstruction(assetTrack:V[j%2]);l.setOpacityRamp(fromStartOpacity:1,toEndOpacity:0,timeRange:q.timeRange);q.layerInstructions=[l];I.append(q)}
  else{let q=ins(t,s.1),o=AVMutableVideoCompositionLayerInstruction(assetTrack:V[j%2]),n=AVMutableVideoCompositionLayerInstruction(assetTrack:V[(j+1)%2]);o.setOpacityRamp(fromStartOpacity:1,toEndOpacity:0,timeRange:q.timeRange);q.layerInstructions=[o,n];I.append(q)}
  let p=P[j%2],fi=first ?IN:fade,fo=last ?OUT:fade;ramp(p,0,g,s.0,s.0+fi);ramp(p,g,0,s.1-fo,s.1)
  let m1=last ?m:Double(L[j+1][5])!;if first{ramp(mp,0,m,0,1.0)};if last{ramp(mp,m,0,s.1-OUT,s.1)}else if m1 != m{ramp(mp,m,m1,s.1-fade-0.3,s.1+0.3)}}
let mu=track(a[3],.audio);try! M.insertTimeRange(CMTimeRange(start:T(Double(a[4])!),duration:T(end)),of:mu,at:.zero)
vc.instructions=I;vc.renderSize=CGSize(width:1920,height:1080);vc.frameDuration=CMTime(value:1,timescale:30);mx.inputParameters=P+[mp]
let o=URL(fileURLWithPath:a[1]);try? FileManager.default.removeItem(at:o);let x=AVAssetExportSession(asset:C,presetName:AVAssetExportPreset1920x1080)!;x.outputURL=o;x.outputFileType = .mp4;x.videoComposition=vc;x.audioMix=mx;x.shouldOptimizeForNetworkUse=true
let sem=DispatchSemaphore(value:0);x.exportAsynchronously{sem.signal()};sem.wait();print(x.status == .completed ?"ok \(end) s":"failed \(String(describing:x.error))",span.map{String(format:"%.1f",$0.0)}.joined(separator:" "))
