import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  CircleHelp,
  ImagePlus,
  LockKeyhole,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
  Zap,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { demoMonsters } from '../store/demoGameData'
import { useGameProgress } from '../store/useGameProgress'
import { demoDetectionCount, getDemoDetection, type ScannerDemoDetection } from '../services/scannerDemo'

type CameraStatus = 'idle' | 'requesting' | 'ready' | 'denied' | 'unavailable' | 'unsupported' | 'error'
type ScanStatus = 'idle' | 'scanning' | 'complete'
type ImageSource = 'camera' | 'upload'

interface ScannerPageProps {
  onStartEncounter: (monsterId: string) => void
}

interface LocalImagePreview {
  url: string
  name: string
  source: ImageSource
}

export function ScannerPage({ onStartEncounter }: ScannerPageProps) {
  const { recordDemoMissionActivity } = useGameProgress()
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const scanTimerRef = useRef<number | null>(null)
  const mountedRef = useRef(true)
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle')
  const [cameraMessage, setCameraMessage] = useState('')
  const [imageError, setImageError] = useState('')
  const [preview, setPreview] = useState<LocalImagePreview | null>(null)
  const [scanStatus, setScanStatus] = useState<ScanStatus>('idle')
  const [detection, setDetection] = useState<ScannerDemoDetection | null>(null)
  const [scanIndex, setScanIndex] = useState(0)

  function releaseCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current)
      streamRef.current?.getTracks().forEach((track) => track.stop())
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  useEffect(() => {
    if (cameraStatus === 'ready' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [cameraStatus])

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('unsupported')
      setCameraMessage('Camera access is not available in this browser or page context. You can upload an image instead.')
      return
    }

    releaseCamera()
    setCameraStatus('requesting')
    setCameraMessage('Your browser will ask for camera permission. The camera is only used while this screen is open.')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' } },
      })
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      streamRef.current = stream
      setCameraStatus('ready')
      setCameraMessage('Camera ready. Preview and capture stay on this device.')
    } catch (error) {
      if (!mountedRef.current) return
      const errorName = error instanceof DOMException ? error.name : error instanceof Error ? error.name : ''
      if (errorName === 'NotAllowedError' || errorName === 'SecurityError') {
        setCameraStatus('denied')
        setCameraMessage('Camera permission was denied. You can still choose an image from your device.')
      } else if (
        errorName === 'NotFoundError' ||
        errorName === 'DevicesNotFoundError' ||
        errorName === 'NotReadableError' ||
        errorName === 'OverconstrainedError'
      ) {
        setCameraStatus('unavailable')
        setCameraMessage('No usable camera is available right now. Try uploading an image instead.')
      } else {
        setCameraStatus('error')
        setCameraMessage('The camera could not be started. You can retry or choose an image instead.')
      }
    }
  }

  function storeLocalPreview(file: Blob, name: string, source: ImageSource) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    const url = URL.createObjectURL(file)
    previewUrlRef.current = url
    setPreview({ url, name, source })
    setDetection(null)
    setScanStatus('idle')
    setImageError('')
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImageError('Choose an image file to continue.')
      return
    }
    if (file.size > 12 * 1024 * 1024) {
      setImageError('Choose an image smaller than 12 MB for this local demo.')
      return
    }

    releaseCamera()
    setCameraStatus('idle')
    storeLocalPreview(file, file.name, 'upload')
  }

  function capturePhoto() {
    const video = videoRef.current
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraMessage('The camera preview is not ready yet. Wait a moment and try again.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) {
      setCameraMessage('This browser could not prepare a local image preview. Try uploading an image instead.')
      return
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraMessage('The photo preview could not be created. Please try again.')
        return
      }
      if (!mountedRef.current) return
      storeLocalPreview(blob, 'Camera capture', 'camera')
      releaseCamera()
      setCameraStatus('idle')
      setCameraMessage('Photo captured locally. No image was uploaded.')
    }, 'image/jpeg', 0.9)
  }

  function removePreview() {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current)
      scanTimerRef.current = null
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setPreview(null)
    setDetection(null)
    setScanStatus('idle')
    setImageError('')
  }

  function retakePhoto() {
    const shouldReopenCamera = preview?.source === 'camera'
    removePreview()
    if (shouldReopenCamera) void startCamera()
  }

  function runDemoScan() {
    if (!preview) return
    if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current)
    setDetection(null)
    setScanStatus('scanning')
    const resultIndex = scanIndex
    scanTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return
      const result = getDemoDetection(resultIndex)
      setDetection(result)
      recordDemoMissionActivity('scan', result.category)
      setScanIndex((index) => index + 1)
      setScanStatus('complete')
      scanTimerRef.current = null
    }, 1700)
  }

  const detectedMonster = detection
    ? demoMonsters.find((monster) => monster.id === detection.monsterId)
    : undefined
  const isHazardousResult = detection?.monsterId === 'toxigon'

  return (
    <div className="game-page scanner-page">
      <DemoNotice />
      <div className="scanner-page-heading">
        <div>
          <p className="game-kicker"><span className="live-dot" /> FIELD LAB · SCANNER PREVIEW</p>
          <h1>See the wild through <span>new eyes.</span></h1>
          <p className="game-subtitle">Capture or choose an image to explore a simulated monster encounter.</p>
        </div>
        <span className="scanner-demo-badge"><Sparkles size={14} /> DEMO ONLY</span>
      </div>

      <div className="scanner-privacy-banner">
        <LockKeyhole size={15} />
        <span><strong>Private by design.</strong> Camera and uploaded images stay in this browser session. Nothing is sent to a server or saved.</span>
      </div>

      <div className="scanner-layout">
        <Card className="scanner-capture-card">
          <div className="scanner-card-heading">
            <span className="scanner-step">01</span>
            <span><small>YOUR FIELD SNAPSHOT</small><strong>Capture or choose an image</strong></span>
          </div>
          <div className={`scanner-viewfinder ${preview ? 'scanner-viewfinder--image' : cameraStatus === 'ready' ? 'scanner-viewfinder--live' : ''}`}>
            {preview ? (
              <>
                <img
                  className="scanner-image-preview"
                  src={preview.url}
                  alt={`Local image preview: ${preview.name}`}
                  onError={() => setImageError('This image could not be previewed. Try another image.')}
                />
                <span className="image-preview-tag"><Check size={12} /> IMAGE READY · LOCAL ONLY</span>
                <span className="viewfinder-corner viewfinder-corner--tl" />
                <span className="viewfinder-corner viewfinder-corner--tr" />
                <span className="viewfinder-corner viewfinder-corner--bl" />
                <span className="viewfinder-corner viewfinder-corner--br" />
              </>
            ) : cameraStatus === 'ready' ? (
              <>
                <video ref={videoRef} className="scanner-camera-preview" autoPlay muted playsInline aria-label="Live camera preview" />
                <span className="camera-live-tag"><span /> CAMERA PREVIEW</span>
                <span className="viewfinder-corner viewfinder-corner--tl" />
                <span className="viewfinder-corner viewfinder-corner--tr" />
                <span className="viewfinder-corner viewfinder-corner--bl" />
                <span className="viewfinder-corner viewfinder-corner--br" />
              </>
            ) : cameraStatus === 'requesting' ? (
              <div className="scanner-viewfinder-message" role="status">
                <span className="camera-request-spinner" />
                <strong>Waiting for camera permission</strong>
                <small>Respond to your browser’s permission prompt.</small>
              </div>
            ) : (
              <div className="scanner-viewfinder-message">
                <span className="scanner-aperture"><ScanLine size={30} /></span>
                <strong>{cameraStatus === 'denied' ? 'Camera permission needed' : cameraStatus === 'unavailable' || cameraStatus === 'unsupported' || cameraStatus === 'error' ? 'Camera unavailable' : 'Ready when you are'}</strong>
                <small>{cameraStatus === 'idle' ? 'Camera access starts only after you choose Enable camera.' : cameraMessage}</small>
                {cameraStatus === 'idle' && <span className="permission-reminder"><LockKeyhole size={11} /> Your browser asks first</span>}
              </div>
            )}
          </div>

          {cameraMessage && cameraStatus !== 'idle' && cameraStatus !== 'ready' && cameraStatus !== 'requesting' && (
            <p className={`camera-feedback camera-feedback--${cameraStatus}`} role="status" aria-live="polite">
              <AlertTriangle size={13} /> {cameraMessage}
            </p>
          )}

          <div className="scanner-actions">
            {preview ? (
              <>
                {preview.source === 'camera' ? (
                  <Button onClick={retakePhoto} variant="secondary" className="scanner-secondary-action">
                    <RefreshCw size={15} /> Retake photo
                  </Button>
                ) : (
                  <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="scanner-secondary-action">
                    <ImagePlus size={15} /> Replace image
                  </Button>
                )}
                <Button onClick={removePreview} variant="quiet" className="remove-image-button"><X size={14} /> Remove</Button>
              </>
            ) : cameraStatus === 'ready' ? (
              <>
                <Button onClick={capturePhoto} className="capture-photo-button"><Camera size={16} /> Capture photo</Button>
                <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="scanner-secondary-action"><Upload size={15} /> Choose image</Button>
              </>
            ) : (
              <>
                <Button onClick={() => void startCamera()} disabled={cameraStatus === 'requesting'} className="capture-photo-button">
                  <Camera size={16} /> {cameraStatus === 'requesting' ? 'Requesting…' : cameraStatus === 'idle' ? 'Enable camera' : 'Try camera again'}
                </Button>
                <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="scanner-secondary-action"><Upload size={15} /> Choose image</Button>
              </>
            )}
            <input
              ref={fileInputRef}
              className="scanner-file-input"
              type="file"
              accept="image/*"
              aria-label="Choose a local image"
              tabIndex={-1}
              onChange={handleImageUpload}
            />
          </div>
          {imageError && <p className="scanner-input-error" role="alert">{imageError}</p>}
          <p className="scanner-capture-footnote"><ImagePlus size={12} /> JPG, PNG, GIF or WEBP · up to 12 MB · kept in memory only</p>
        </Card>

        <Card className="scanner-result-card">
          <div className="scanner-card-heading">
            <span className="scanner-step scanner-step--result">02</span>
            <span><small>FIELD ANALYSIS</small><strong>Encounter preview</strong></span>
            <span className="demo-only-pill">SIMULATED</span>
          </div>

          <div className={`scanner-result-body ${scanStatus === 'scanning' ? 'scanner-result-body--scanning' : ''}`}>
            <AnimatePresence mode="wait">
              {scanStatus === 'scanning' ? (
                <motion.div
                  className="scanner-scanning-state"
                  key="scanning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  role="status"
                  aria-live="polite"
                >
                  <div className="scan-animation">
                    <div className="scan-orbit scan-orbit--one" />
                    <div className="scan-orbit scan-orbit--two" />
                    <ScanLine className="scan-center-icon" size={35} />
                    <motion.span
                      className="scan-beam"
                      animate={{ y: ['-42px', '42px', '-42px'] }}
                      transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </div>
                  <strong>Running demo sequence</strong>
                  <small>Preparing a simulated field example…</small>
                </motion.div>
              ) : detection && detectedMonster ? (
                <motion.div
                  className="scanner-detection-result"
                  key={detection.id}
                  initial={{ opacity: 0, y: 9 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -7 }}
                  transition={{ duration: 0.24 }}
                >
                  <div className="detection-result-heading">
                    <span className="detection-status-icon"><Check size={15} /></span>
                    <span><small>DEMO SAMPLE {((scanIndex - 1) % demoDetectionCount) + 1} OF {demoDetectionCount}</small><strong>Example result ready</strong></span>
                    <span className="simulated-result-tag">NOT AI</span>
                  </div>
                  <div className="detection-category">
                    <span className="category-symbol"><Sparkles size={16} /></span>
                    <span><small>WASTE CATEGORY</small><strong>{detection.category}</strong></span>
                  </div>
                  <div className="confidence-block">
                    <div className="confidence-label"><span>Demo confidence</span><strong>{detection.confidence}%</strong></div>
                    <div className="confidence-track" role="progressbar" aria-label="Simulated confidence" aria-valuenow={detection.confidence} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${detection.confidence}%` }} />
                    </div>
                  </div>
                  <p className="detection-explanation">{detection.explanation}</p>
                  <div className="associated-monster">
                    <div className="associated-monster-heading"><span>ASSOCIATED MONSTER</span><span className="monster-link-indicator"><Zap size={11} /> FIELD GUIDE</span></div>
                    <div className="associated-monster-info">
                      <MonsterSprite variant={detectedMonster.color} />
                      <span><strong>{detectedMonster.name}</strong><small>{detectedMonster.category} · {detectedMonster.stage}</small></span>
                      <Sparkles size={16} />
                    </div>
                  </div>
                  {isHazardousResult && (
                    <div className="toxigon-warning" role="alert">
                      <ShieldAlert size={16} />
                      <span><strong>Remote-report only.</strong> Never approach or handle suspected hazardous waste.</span>
                    </div>
                  )}
                  <p className="result-demo-disclaimer">SIMULATED RESULT · This sample cycles through canned data and does not analyze your image.</p>
                  <Button
                    className="scanner-encounter-button"
                    variant="secondary"
                    onClick={() => onStartEncounter(detectedMonster.id)}
                  >
                    <Sparkles size={14} /> {isHazardousResult ? 'Open remote-only encounter' : `Meet ${detectedMonster.name}`} <ArrowRight size={14} />
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  className="scanner-empty-result"
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <span className="empty-scan-icon"><CircleHelp size={24} /></span>
                  <p className="game-kicker">DEMO SCAN ONLY</p>
                  <strong>{preview ? 'Image ready for a demo' : 'Your field note starts here'}</strong>
                  <small>{preview ? 'Run the simulated sequence to reveal a canned example result.' : 'Capture or choose an image to preview the scanner flow.'}</small>
                  <span className="empty-result-rule" />
                  <span className="empty-result-note"><LockKeyhole size={12} /> Images stay local and are never uploaded.</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            className="run-demo-scan-button"
            disabled={!preview || scanStatus === 'scanning'}
            onClick={runDemoScan}
          >
            <ScanLine size={16} /> {scanStatus === 'scanning' ? 'Simulating…' : detection ? 'Try another demo result' : 'Run simulated scan'} <ArrowRight size={15} />
          </Button>
          <p className="scanner-result-footnote">No AI model is connected. Every output is labelled demo sample data.</p>
        </Card>
      </div>

      <section className="scanner-safety-strip">
        <ShieldAlert size={15} />
        <span><strong>Safety first.</strong> Scanner results are illustrative only. Never touch, collect, or approach waste. Suspected hazardous waste is remote-report only.</span>
      </section>
    </div>
  )
}
