import Speech
import AVFoundation
let sem=DispatchSemaphore(value:0),f=CommandLine.arguments[1]
Task{do{ if #available(macOS 26,*){let t=SpeechTranscriber(locale:Locale(identifier:"en_US"),transcriptionOptions:[],reportingOptions:[],attributeOptions:[.audioTimeRange]);let a=SpeechAnalyzer(modules:[t]);let file=try AVAudioFile(forReading:URL(fileURLWithPath:f))
 let r=Task{var l="";for try await x in t.results{for run in x.text.runs{let w=String(x.text[run.range].characters);if let tr=run.audioTimeRange{l+=String(format:"[%.1f]",tr.start.seconds)+w}else{l+=w}};l+="\n"};return l}
 if let e=try await a.analyzeSequence(from:file){try await a.finalizeAndFinish(through:e)}else{await a.cancelAndFinishNow()}
 print("== "+(f as NSString).lastPathComponent+"\n"+(try await r.value))}}catch{print("ERR",f,error)};sem.signal()}
sem.wait()
