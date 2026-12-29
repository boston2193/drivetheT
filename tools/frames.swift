// frames <name> <pictures folder> <out.mp4> <megabits> : joins film-<name>-0000.png … into an mp4 without sound, 30 pictures a second (see tools/introfilm.js)
import AVFoundation
import AppKit
let a=CommandLine.arguments,dir=URL(fileURLWithPath:a[2]),out=URL(fileURLWithPath:a[3]),mb=Double(a[4])!
let files=try! FileManager.default.contentsOfDirectory(atPath:a[2]).filter{$0.hasPrefix("film-"+a[1]+"-")}.sorted()
func load(_ f:String)->CGImage{let s=CGImageSourceCreateWithURL(dir.appendingPathComponent(f) as CFURL,nil)!;return CGImageSourceCreateImageAtIndex(s,0,nil)!}
let W=load(files[0]).width,H=load(files[0]).height;try? FileManager.default.removeItem(at:out)
let w=try! AVAssetWriter(outputURL:out,fileType:.mp4);w.shouldOptimizeForNetworkUse=true
let i=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:W,AVVideoHeightKey:H,AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:mb*1e6,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:90]])
let p=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:i,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:W,kCVPixelBufferHeightKey as String:H])
i.expectsMediaDataInRealTime=false;w.add(i);w.startWriting();w.startSession(atSourceTime:.zero)
for(n,f)in files.enumerated(){autoreleasepool{while !i.isReadyForMoreMediaData{usleep(2000)};var b:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,p.pixelBufferPool!,&b);CVPixelBufferLockBaseAddress(b!,[]);let g=load(f),c=CGContext(data:CVPixelBufferGetBaseAddress(b!),width:W,height:H,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(b!),space:g.colorSpace!,bitmapInfo:CGImageAlphaInfo.noneSkipFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue)!;c.draw(g,in:CGRect(x:0,y:0,width:W,height:H));CVPixelBufferUnlockBaseAddress(b!,[]);p.append(b!,withPresentationTime:CMTime(value:CMTimeValue(n),timescale:30))}}
i.markAsFinished();let s=DispatchSemaphore(value:0);w.finishWriting{s.signal()};s.wait();print(a[1],files.count,"pictures",W,H,w.status == .completed ?"ok":String(describing:w.error))
