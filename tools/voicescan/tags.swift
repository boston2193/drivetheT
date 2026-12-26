import SoundAnalysis
import AVFoundation
// every sound the Mac recognises (1.5 s windows), as label: times
class O:NSObject,SNResultsObserving{var d:[String:[(Double,Int)]]=[:]
 func request(_ q:SNRequest,didProduce x:SNResult){guard let c=x as? SNClassificationResult else{return};for k in c.classifications.prefix(6) where k.confidence>0.15{d[k.identifier,default:[]].append((c.timeRange.start.seconds,Int(k.confidence*100)))}}}
let f=CommandLine.arguments[1],a=try SNAudioFileAnalyzer(url:URL(fileURLWithPath:f)),q=try SNClassifySoundRequest(classifierIdentifier:.version1);q.windowDuration=CMTime(seconds:1.5,preferredTimescale:48000);q.overlapFactor=0.5;let o=O();try a.add(q,withObserver:o);a.analyze()
print("== "+(f as NSString).lastPathComponent);for (k,v) in o.d.sorted(by:{$0.value.count>$1.value.count}){print("  \(k) x\(v.count): "+v.sorted{$0.1>$1.1}.prefix(7).sorted{$0.0<$1.0}.map{String(format:"%.1f(%d)",$0.0,$0.1)}.joined(separator:" "))}
