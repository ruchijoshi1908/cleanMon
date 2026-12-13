import { useRef, useState, type ChangeEvent } from 'react'
import {
  CheckCircle2,
  Clock3,
  FilePlus2,
  MapPin,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { useGameProgress } from '../store/useGameProgress'
import {
  civicReportCategories,
  type CivicReport,
  type CivicReportStatus,
  type MapCoordinates,
} from '../types/game'
import './Reports.css'

type ReportFilter = 'all' | CivicReportStatus
type GpsStatus = 'idle' | 'requesting' | 'located' | 'denied' | 'unavailable' | 'unsupported' | 'error'

const reportStatuses: CivicReportStatus[] = ['submitted', 'acknowledged', 'in-progress', 'resolved']
const maxPhotoBytes = 5 * 1024 * 1024

function statusLabel(status: CivicReportStatus): string {
  switch (status) {
    case 'submitted': return 'Submitted'
    case 'acknowledged': return 'Acknowledged'
    case 'in-progress': return 'In Progress'
    case 'resolved': return 'Resolved'
  }
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(timestamp)
}

function getCoordinates(latitude: string, longitude: string): MapCoordinates | null {
  if (!latitude.trim() && !longitude.trim()) return null
  if (!latitude.trim() || !longitude.trim()) return null
  const lat = Number(latitude)
  const lng = Number(longitude)
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return null
  return [lng, lat]
}

function isReportFilter(value: string): value is ReportFilter {
  return value === 'all' || reportStatuses.some((status) => status === value)
}

export function ReportsPage() {
  const { civicReports, submitDemoReport, advanceDemoReportStatus } = useGameProgress()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileReaderRef = useRef<FileReader | null>(null)
  const [category, setCategory] = useState<(typeof civicReportCategories)[number]>('Plastic')
  const [description, setDescription] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null)
  const [isReadingPhoto, setIsReadingPhoto] = useState(false)
  const [locationDescription, setLocationDescription] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [locationSource, setLocationSource] = useState<'gps' | 'manual'>('manual')
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('idle')
  const [gpsMessage, setGpsMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [isReviewing, setIsReviewing] = useState(false)
  const [submittedReportId, setSubmittedReportId] = useState<string | null>(null)
  const [filter, setFilter] = useState<ReportFilter>('all')
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)

  const visibleReports = civicReports.filter((report) => filter === 'all' || report.status === filter)
  const selectedReport = civicReports.find((report) => report.id === selectedReportId) ?? null
  const submittedReport = civicReports.find((report) => report.id === submittedReportId) ?? null
  const reviewCoordinates = getCoordinates(latitude, longitude)

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFormError('Choose an image file to attach.')
      event.currentTarget.value = ''
      return
    }
    if (file.size > maxPhotoBytes) {
      setFormError('Choose an image smaller than 5 MB.')
      event.currentTarget.value = ''
      return
    }

    setFormError('')
    fileReaderRef.current?.abort()
    setIsReadingPhoto(true)
    const reader = new FileReader()
    fileReaderRef.current = reader
    reader.onload = () => {
      if (fileReaderRef.current !== reader) return
      fileReaderRef.current = null
      setIsReadingPhoto(false)
      if (typeof reader.result !== 'string') {
        setFormError('The selected image could not be previewed.')
        return
      }
      setPhotoDataUrl(reader.result)
    }
    reader.onerror = () => {
      if (fileReaderRef.current !== reader) return
      fileReaderRef.current = null
      setIsReadingPhoto(false)
      setFormError('The selected image could not be read. Try another image.')
    }
    reader.onabort = () => {
      if (fileReaderRef.current === reader) {
        fileReaderRef.current = null
        setIsReadingPhoto(false)
      }
    }
    reader.readAsDataURL(file)
  }

  function removePhoto() {
    fileReaderRef.current?.abort()
    fileReaderRef.current = null
    setIsReadingPhoto(false)
    setPhotoDataUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function requestGpsLocation() {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported')
      setGpsMessage('GPS is unavailable in this browser. Enter a location manually instead.')
      return
    }

    setGpsStatus('requesting')
    setGpsMessage('Your browser will ask permission to share one location. Continuous tracking is off.')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setLatitude(lat.toFixed(6))
        setLongitude(lng.toFixed(6))
        setLocationDescription('One-time GPS location')
        setLocationSource('gps')
        setGpsStatus('located')
        setGpsMessage('One location was attached. No background tracking is used.')
      },
      (error) => {
        setLatitude('')
        setLongitude('')
        if (locationSource === 'gps') setLocationDescription('')
        setLocationSource('manual')
        if (error.code === error.PERMISSION_DENIED) {
          setGpsStatus('denied')
          setGpsMessage('Location permission was denied. Enter a location manually to continue.')
        } else if (error.code === error.POSITION_UNAVAILABLE || error.code === error.TIMEOUT) {
          setGpsStatus('unavailable')
          setGpsMessage('Your location could not be determined. Enter a location manually or try GPS again.')
        } else {
          setGpsStatus('error')
          setGpsMessage('There was a problem requesting location. Enter it manually or try again.')
        }
      },
      { enableHighAccuracy: false, maximumAge: 30_000, timeout: 12_000 },
    )
  }

  function validateReport(): boolean {
    if (!description.trim()) {
      setFormError('Add a short description before reviewing.')
      return false
    }
    if (!locationDescription.trim()) {
      setFormError('Enter a location description or attach a one-time GPS location.')
      return false
    }
    if ((latitude.trim() || longitude.trim()) && !getCoordinates(latitude, longitude)) {
      setFormError('Enter both valid coordinates, or clear both coordinate fields.')
      return false
    }
    setFormError('')
    return true
  }

  function reviewReport() {
    if (validateReport()) setIsReviewing(true)
  }

  function submitReport() {
    const coordinates = getCoordinates(latitude, longitude)
    const report = submitDemoReport({
      category,
      description: description.trim(),
      photoDataUrl,
      location: {
        description: locationDescription.trim(),
        coordinates,
        source: locationSource,
      },
    })
    setSubmittedReportId(report.id)
    setSelectedReportId(report.id)
    setFilter('all')
    setIsReviewing(false)
    setDescription('')
    setPhotoDataUrl(null)
    setLocationDescription('')
    setLatitude('')
    setLongitude('')
    setLocationSource('manual')
    setGpsStatus('idle')
    setGpsMessage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function advanceStatus(report: CivicReport) {
    advanceDemoReportStatus(report.id)
  }

  return (
    <div className="game-page reports-page">
      <DemoNotice />
      <header className="reports-heading">
        <div>
          <p className="game-kicker"><span className="live-dot" /> CIVIC REPORTS · LOCAL DEMO</p>
          <h1>Notice it. <span>Report safely.</span></h1>
          <p className="game-subtitle">Create a simulated report without approaching or handling waste. Nothing is sent to an authority.</p>
        </div>
        <div className="reports-demo-pill"><ShieldAlert size={15} /> DEMO ONLY · NO AUTHORITY CONNECTED</div>
      </header>

      <div className="reports-safety-note" role="note">
        <ShieldAlert size={17} />
        <p><strong>Keep a safe distance.</strong> Never touch waste or enter restricted areas. Suspected hazardous waste is remote-report only; do not approach to photograph it.</p>
      </div>

      {submittedReport && (
        <div className="reports-success" role="status" aria-live="polite">
          <CheckCircle2 size={18} />
          <span>
            <strong>Demo report created · {submittedReport.id}</strong>
            <small>Saved in this browser session only. It was not sent to municipal services.</small>
          </span>
          <button type="button" onClick={() => setSubmittedReportId(null)} aria-label="Dismiss report confirmation">×</button>
        </div>
      )}

      <div className="reports-layout">
        <section className="reports-panel" aria-label="Create civic demo report">
          <div className="reports-section-heading">
            <FilePlus2 size={17} />
            <div><small>SIMULATED SUBMISSION</small><h2>{isReviewing ? 'Review your report' : 'Create a report'}</h2></div>
          </div>

          {isReviewing ? (
            <div className="report-review">
              <p>This review is local to the demo. Submitting does not contact an authority or verify a cleanup.</p>
              {photoDataUrl && <img className="report-review-photo" src={photoDataUrl} alt="Preview of the attached report photo" />}
              <dl className="report-detail-list">
                <div><dt>Category</dt><dd>{category}</dd></div>
                <div><dt>Description</dt><dd>{description.trim()}</dd></div>
                <div><dt>Location</dt><dd>{locationDescription.trim()}</dd></div>
                <div><dt>Coordinates</dt><dd>{reviewCoordinates ? `${reviewCoordinates[1]}, ${reviewCoordinates[0]}` : 'Not provided; this report will not appear on the map.'}</dd></div>
                <div><dt>Location source</dt><dd>{locationSource === 'gps' ? 'One-time browser GPS' : 'Manual entry'}</dd></div>
              </dl>
              <p className="report-authority-note">Authority information unavailable.</p>
              <div className="report-form-actions">
                <Button variant="secondary" onClick={() => setIsReviewing(false)}>Edit report</Button>
                <Button onClick={submitReport}><CheckCircle2 size={15} /> Submit demo report</Button>
              </div>
            </div>
          ) : (
            <form className="report-form" onSubmit={(event) => { event.preventDefault(); reviewReport() }}>
              <label className="report-field">
                Waste category
              <select value={category} onChange={(event) => {
                const selected = civicReportCategories.find((item) => item === event.target.value)
                if (selected) setCategory(selected)
              }}>
                  {civicReportCategories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="report-field">
                Short description
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={280}
                  rows={3}
                  placeholder="Describe what you observed from a safe distance."
                  required
                />
                <small>{description.length}/280 characters</small>
              </label>

              <fieldset className="report-photo-field">
                <legend>Photo · optional</legend>
                <p>Only attach an image you can take safely from a distance. Never approach hazardous material.</p>
                {photoDataUrl ? (
                  <div className="report-photo-preview">
                    <img src={photoDataUrl} alt="Selected report preview" />
                    <button className="report-photo-remove" type="button" onClick={removePhoto}><Trash2 size={14} /> Remove photo</button>
                  </div>
                ) : (
                  <label className="report-file-picker">
                    <Upload size={15} /> Choose or capture photo
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={choosePhoto}
                    />
                  </label>
                )}
                <small>Image files up to 5 MB are kept in this session only.</small>
              </fieldset>

              <fieldset className="report-location-field">
                <legend>Location</legend>
                <p>Share one location only, or enter a place manually. Location is not continuously tracked.</p>
                <Button type="button" variant="secondary" onClick={requestGpsLocation} disabled={gpsStatus === 'requesting'}>
                  <MapPin size={14} /> {gpsStatus === 'requesting' ? 'Requesting location…' : 'Use current location once'}
                </Button>
                {gpsMessage && <p className={`report-gps-message report-gps-message--${gpsStatus}`} role="status" aria-live="polite">{gpsMessage}</p>}
                <label className="report-field">
                  Location description
                  <input
                    value={locationDescription}
                    onChange={(event) => setLocationDescription(event.target.value)}
                    maxLength={120}
                    placeholder="Area, landmark, or safe approximate location"
                    required
                  />
                </label>
                <div className="report-coordinate-grid">
                  <label className="report-field">
                    Latitude <small>Optional</small>
                    <input type="number" step="any" min="-90" max="90" value={latitude} onChange={(event) => { setLatitude(event.target.value); setLocationSource('manual') }} placeholder="e.g. 12.9716" />
                  </label>
                  <label className="report-field">
                    Longitude <small>Optional</small>
                    <input type="number" step="any" min="-180" max="180" value={longitude} onChange={(event) => { setLongitude(event.target.value); setLocationSource('manual') }} placeholder="e.g. 77.5946" />
                  </label>
                </div>
                <small>Coordinates are optional. A report without coordinates will not have a map marker.</small>
              </fieldset>

              {formError && <p className="report-form-error" role="alert">{formError}</p>}
              <Button type="submit" disabled={isReadingPhoto}><CheckCircle2 size={15} /> {isReadingPhoto ? 'Preparing photo…' : 'Review report'}</Button>
            </form>
          )}
        </section>

        <section className="reports-panel reports-history" aria-label="Report history">
          <div className="reports-section-heading">
            <Clock3 size={17} />
            <div><small>SESSION-ONLY HISTORY</small><h2>Your reports <span>({civicReports.length})</span></h2></div>
          </div>
          <label className="report-filter">
            Filter by status
            <select
              aria-label="Filter reports by status"
              value={filter}
              onChange={(event) => {
                if (isReportFilter(event.target.value)) setFilter(event.target.value)
              }}
            >
              <option value="all">All statuses</option>
              {reportStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
            </select>
          </label>

          {visibleReports.length ? (
            <div className="report-history-list">
              {visibleReports.map((report) => (
                <article className={`report-history-card ${selectedReportId === report.id ? 'report-history-card--selected' : ''}`} key={report.id}>
                  <div className="report-history-summary">
                    {report.photoDataUrl && <img src={report.photoDataUrl} alt="" />}
                    <div>
                      <strong>{report.category}</strong>
                      <small>{report.id} · {formatDate(report.submittedAt)}</small>
                      <span className={`report-status report-status--${report.status}`}>{statusLabel(report.status)} · demo</span>
                    </div>
                  </div>
                  <Button variant="secondary" aria-pressed={selectedReportId === report.id} onClick={() => setSelectedReportId(selectedReportId === report.id ? null : report.id)}>
                    {selectedReportId === report.id ? 'Close details' : 'View details'}
                  </Button>
                </article>
              ))}
            </div>
          ) : (
            <p className="report-empty">{filter === 'all' ? 'No reports have been created in this session.' : `No ${statusLabel(filter).toLowerCase()} demo reports.`}</p>
          )}

          {selectedReport && (
            <ReportDetails report={selectedReport} onAdvance={() => advanceStatus(selectedReport)} />
          )}
        </section>
      </div>

      <p className="reports-footer-note">
        <ShieldAlert size={14} />
        Demo statuses and report submissions are simulated. Only verified demo cleanup marks a report resolved or its map marker restored. Authority information unavailable.
      </p>
    </div>
  )
}

function ReportDetails({ report, onAdvance }: { report: CivicReport; onAdvance: () => void }) {
  const nextStatus = report.status === 'submitted'
    ? 'acknowledged'
    : report.status === 'acknowledged'
      ? 'in-progress'
      : null

  return (
    <section className="report-detail-panel" aria-label={`Details for report ${report.id}`}>
      <div className="report-detail-heading">
        <h3>{report.id}</h3>
        <span className={`report-status report-status--${report.status}`}>{report.cleanupVerified ? 'Verified cleanup · demo' : `${statusLabel(report.status)} · demo`}</span>
      </div>
      {report.photoDataUrl && <img className="report-detail-photo" src={report.photoDataUrl} alt={`Photo attached to ${report.id}`} />}
      <dl className="report-detail-list">
        <div><dt>Category</dt><dd>{report.category}</dd></div>
        <div><dt>Description</dt><dd>{report.description}</dd></div>
        <div><dt>Location</dt><dd>{report.location.description}</dd></div>
        <div><dt>Submitted</dt><dd>{formatDate(report.submittedAt)}</dd></div>
        <div><dt>Location source</dt><dd>{report.location.source === 'gps' ? 'One-time browser GPS' : 'Manual entry'}</dd></div>
        <div><dt>Authority</dt><dd>Authority information unavailable.</dd></div>
      </dl>
      {report.location.coordinates && (
        <p className="report-coordinates"><MapPin size={13} /> {report.location.coordinates[1].toFixed(5)}, {report.location.coordinates[0].toFixed(5)} · shown on the fictional Explore map</p>
      )}
      <div className="report-timeline">
        <h4>Status timeline · simulated</h4>
        <ol>
          {report.timeline.map((entry, index) => (
            <li key={`${entry.status}-${entry.occurredAt}-${index}`} className={index === report.timeline.length - 1 ? 'report-timeline-current' : ''}>
              <span className="report-timeline-dot" />
              <div><strong>{statusLabel(entry.status)}</strong><small>{formatDate(entry.occurredAt)}</small><p>{entry.message}</p></div>
            </li>
          ))}
        </ol>
      </div>
      {nextStatus ? (
        <Button variant="secondary" onClick={onAdvance}>Advance simulated status to {statusLabel(nextStatus)}</Button>
      ) : report.cleanupVerified ? (
        <p className="report-status-complete">Resolved by verified demo evidence. This does not confirm real-world cleanup.</p>
      ) : (
        <p className="report-status-complete">This report remains active. Only verified cleanup evidence can move it to Resolved.</p>
      )}
    </section>
  )
}
