// Modular camera capture & pluggable face verification helpers
// Built cleanly with zero external broken ML model URLs.

export interface FaceDetectionCheck {
  faceCentered: boolean
  brightnessAvg: number
  usedNativeDetector: boolean
  reason?: string
}

export interface BackendVerifyPayload {
  liveFrameDataUrl: string
  enrolledTemplateId: string
  timestamp: string
}

export interface BackendVerifyResult {
  matched: boolean
  confidence: number
  mode: 'prototype-local' | 'backend-adapter'
}

interface NativeFaceDetector {
  detect(source: HTMLVideoElement | HTMLCanvasElement): Promise<Array<{ boundingBox: DOMRectReadOnly }>>
}

interface NativeFaceDetectorCtor {
  new (options?: { fastMode?: boolean; maxDetectedFaces?: number }): NativeFaceDetector
}

export async function startFrontCamera(): Promise<MediaStream> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Camera API is unavailable in this browser.')
  }
  return navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: 'user',
      width: { ideal: 640 },
      height: { ideal: 480 },
    },
    audio: false,
  })
}

export function stopCameraStream(stream: MediaStream | null): void {
  if (!stream) return
  stream.getTracks().forEach((track) => {
    try {
      track.stop()
    } catch {
      // ignore
    }
  })
}

/** Captures a mirrored JPEG frame from the active video element. */
export function captureFrameDataUrl(
  video: HTMLVideoElement,
  maxWidth = 360
): string {
  const vw = video.videoWidth || 640
  const vh = video.videoHeight || 480
  const ratio = Math.min(1, maxWidth / vw)
  const w = Math.round(vw * ratio)
  const h = Math.round(vh * ratio)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  // Mirror horizontally to match front-camera preview
  ctx.translate(w, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, 0, 0, w, h)
  return canvas.toDataURL('image/jpeg', 0.78)
}

/** Computes a lightweight 8x8 grayscale normalized image signature for prototype matching. */
export function computeFrameSignature(video: HTMLVideoElement): {
  signature: number[]
  brightnessAvg: number
  isBlank: boolean
} {
  const canvas = document.createElement('canvas')
  canvas.width = 8
  canvas.height = 8
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return { signature: [], brightnessAvg: 0, isBlank: true }
  }
  ctx.drawImage(video, 0, 0, 8, 8)
  const img = ctx.getImageData(0, 0, 8, 8).data
  const raw: number[] = []
  let sum = 0

  for (let i = 0; i < img.length; i += 4) {
    const lum = 0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2]
    raw.push(lum)
    sum += lum
  }

  const avg = sum / raw.length
  const variance =
    raw.reduce((acc, v) => acc + (v - avg) ** 2, 0) / Math.max(1, raw.length)
  // Reject completely black, covered, or solid flat frames
  const isBlank = avg < 18 || variance < 12

  const safeAvg = avg || 1
  const signature = raw.map((v) => Number((v / safeAvg).toFixed(4)))
  return { signature, brightnessAvg: Math.round(avg), isBlank }
}

/** Cosine-like similarity score (0..1) between two normalized signatures. */
export function compareSignatures(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0
  let dot = 0
  let magA = 0
  let magB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    magA += a[i] * a[i]
    magB += b[i] * b[i]
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB)
  if (!denom) return 0
  return Math.max(0, Math.min(1, dot / denom))
}

/** Safely uses browser native FaceDetector when available; falls back to framing/brightness check. */
export async function checkFaceCentered(
  video: HTMLVideoElement
): Promise<FaceDetectionCheck> {
  const { brightnessAvg, isBlank } = computeFrameSignature(video)
  if (isBlank) {
    return {
      faceCentered: false,
      brightnessAvg,
      usedNativeDetector: false,
      reason: 'Frame is too dark or covered. Ensure good lighting and uncover your camera.',
    }
  }

  const win = window as unknown as { FaceDetector?: NativeFaceDetectorCtor }
  if (win.FaceDetector) {
    try {
      const detector = new win.FaceDetector({ fastMode: true, maxDetectedFaces: 2 })
      const faces = await detector.detect(video)
      if (faces.length === 0) {
        return {
          faceCentered: false,
          brightnessAvg,
          usedNativeDetector: true,
          reason: 'No face detected. Center your face inside the oval guide.',
        }
      }
      if (faces.length > 1) {
        return {
          faceCentered: false,
          brightnessAvg,
          usedNativeDetector: true,
          reason: 'Multiple faces detected. Only one person should be in frame.',
        }
      }
      return { faceCentered: true, brightnessAvg, usedNativeDetector: true }
    } catch {
      // Fallback below if native detector throws
    }
  }

  return { faceCentered: true, brightnessAvg, usedNativeDetector: false }
}

/**
 * Pluggable backend adapter stub.
 * Replace this implementation with a real server-side face recognition endpoint
 * (e.g., InsightFace / OpenCV / cloud API) without changing UI components.
 */
export async function verifyFaceWithBackend(
  payload: BackendVerifyPayload,
  liveSignature: number[],
  enrolledSignature: number[]
): Promise<BackendVerifyResult> {
  // Prototype verification mode using normalized frame similarity
  const similarity = compareSignatures(liveSignature, enrolledSignature)
  void payload
  return {
    matched: similarity >= 0.72,
    confidence: Number(similarity.toFixed(2)),
    mode: 'prototype-local',
  }
}

export function createDemoSnapshotSvg(initials: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120"><rect width="160" height="120" fill="#F4F4F4"/><circle cx="80" cy="54" r="24" fill="#171717"/><text x="80" y="60" font-family="Inter,sans-serif" font-size="16" font-weight="600" fill="#FFFFFF" text-anchor="middle">${initials}</text><text x="80" y="102" font-family="Inter,sans-serif" font-size="10" fill="#6E6E6E" text-anchor="middle">DEMO PUNCH</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
