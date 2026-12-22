// People matte for a clip, frame by frame, as raw 1280x720 gray on stdout (Apple Vision, tracked over time).
import Foundation
import AVFoundation
import Vision
import CoreImage
let a = CommandLine.arguments; let W = 1280, H = 720
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1]))
let track = asset.tracks(withMediaType: .video)[0]
let rd = try AVAssetReader(asset: asset)
let o = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
rd.add(o); rd.startReading()
let q = VNGeneratePersonSegmentationRequest(); q.qualityLevel = .accurate; q.outputPixelFormat = kCVPixelFormatType_OneComponent8
let seq = VNSequenceRequestHandler(); let ctx = CIContext()
while let s = o.copyNextSampleBuffer() { autoreleasepool {
  guard let b = CMSampleBufferGetImageBuffer(s) else { return }
  try? seq.perform([q], on: b)
  let m = CIImage(cvPixelBuffer: q.results!.first!.pixelBuffer)
  let z = m.transformed(by: CGAffineTransform(scaleX: CGFloat(W) / m.extent.width, y: CGFloat(H) / m.extent.height))
  var d = Data(count: W * H)
  d.withUnsafeMutableBytes { p in ctx.render(z, toBitmap: p.baseAddress!, rowBytes: W, bounds: CGRect(x: 0, y: 0, width: W, height: H), format: .L8, colorSpace: nil) }
  FileHandle.standardOutput.write(d)
} }
