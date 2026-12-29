// Cuts the person out of a photo (the background becomes transparent) with macOS Vision, no paid service.
// Usage (macOS 14 or newer): swift source/cutout.swift source/portrait.png source/portrait-cutout.png
// Works best with a plain, dark background. Then convert to WebP with alpha (900 px wide) in
// public/img/kairo-profile.webp. On Windows/Linux, use any background remover and continue from the same point.
import Vision
import CoreImage
import AppKit
let args = CommandLine.arguments
let inURL = URL(fileURLWithPath: args[1]), outURL = URL(fileURLWithPath: args[2])
let ci = CIImage(contentsOf: inURL)!
let req = VNGenerateForegroundInstanceMaskRequest()
let h = VNImageRequestHandler(ciImage: ci)
try h.perform([req])
let obs = req.results!.first!
let mask = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: h)
let m = CIImage(cvPixelBuffer: mask)
let out = ci.applyingFilter("CIBlendWithMask", parameters: [kCIInputBackgroundImageKey: CIImage.empty(), kCIInputMaskImageKey: m])
let ctx = CIContext()
try ctx.writePNGRepresentation(of: out, to: outURL, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("ok")
