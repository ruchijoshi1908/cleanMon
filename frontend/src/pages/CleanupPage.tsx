import { useRef, useState, type ChangeEvent } from 'react'
import {
  BadgeCheck,
  Camera,
  Clock3,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { useGameProgress } from '../store/useGameProgress'
import type {
  CleanupSubmission,
  CleanupVerificationStatus,
  CivicReport,
} from '../types/game'
import type { CleanupSubmissionResult } from '../services/cleanupVerificationDemo'
import './Cleanup.css'

const outcomeOptions: { value: CleanupVerificationStatus; label: string }[] = [
  { value: 'pending', label: 'Verification pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'not-verified', label: 'Not verified' },
  { value: 'manual-review-required', label: 'Manual review required' },
]

const maxPhotoBytes = 5 * 1024 * 1024

function outcomeLabel(status: CleanupVerificationStatus): string {
  return outcomeOptions.find((option) => option.value === status)?.label ?? 'Verification pending'
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(timestamp)
}

export function CleanupPage() {
  const {
    civicReports,
    cleanupSubmissions,
    cleanupRewardedReportIds,
    player,
    submitDemoCleanupEvidence,
    setDemoCleanupOutcome,
  } = useGameProgress()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileReaderRef = useRef<FileReader | null>(null)
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)
  const [afterPhotoDataUrl, setAfterPhotoDataUrl] = useState<string | null>(null)
  const [cleanupNote, setCleanupNote] = useState('')
  const [isReadingPhoto, setIsReadingPhoto] = useState(false)
  const [isReviewing, setIsReviewing] = useState(false)
  const [formError, setFormError] = useState('')
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null)
  const [outcomeChoice, setOutcomeChoice] = useState<CleanupVerificationStatus>('pending')

  const eligibleReports = civicReports.filter((report) => (
    report.photoDataUrl !== null
    && report.category !== 'Suspected hazardous waste'
    && !report.cleanupVerified
    && report.status !== 'resolved'
    && !cleanupSubmissions.some((submission) => submission.reportId === report.id)
  ))
  const selectedReport = eligibleReports.find((report) => report.id === selectedReportId) ?? null
  const selectedSubmission = cleanupSubmissions.find((submission) => submission.id === selectedSubmissionId) ?? null
  const selectedSubmissionReport = selectedSubmission
    ? civicReports.find((report) => report.id === selectedSubmission.reportId) ?? null
    : null

  function chooseReport(reportId: string) {
    if (reportId === selectedReportId) return
    fileReaderRef.current?.abort()
    fileReaderRef.current = null
    setSelectedReportId(reportId)
    setAfterPhotoDataUrl(null)
    setCleanupNote('')
    setIsReadingPhoto(false)
    setIsReviewing(false)
    setFormError('')
    setSelectedSubmissionId(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function chooseAfterPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFormError('Choose an image file for the new after-cleanup photo.')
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
        setFormError('The selected after photo could not be previewed.')
        return
      }
      if (reader.result === selectedReport?.photoDataUrl) {
        setAfterPhotoDataUrl(null)
        setFormError('Choose a different image. The original before-cleanup photo cannot be reused.')
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }
      setAfterPhotoDataUrl(reader.result)
    }
    reader.onerror = () => {
      if (fileReaderRef.current !== reader) return
      fileReaderRef.current = null
      setIsReadingPhoto(false)
      setFormError('The selected after photo could not be read. Try another image.')
    }
    reader.onabort = () => {
      if (fileReaderRef.current === reader) {
        fileReaderRef.current = null
        setIsReadingPhoto(false)
      }
    }
    reader.readAsDataURL(file)
  }

  function removeAfterPhoto() {
    fileReaderRef.current?.abort()
    fileReaderRef.current = null
    setIsReadingPhoto(false)
    setAfterPhotoDataUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function validateEvidence(): boolean {
    if (!selectedReport) {
      setFormError('Select an eligible report first.')
      return false
    }
    if (!afterPhotoDataUrl) {
      setFormError('Attach a new after-cleanup photo before reviewing.')
      return false
    }
    if (afterPhotoDataUrl === selectedReport.photoDataUrl) {
      setFormError('The original before-cleanup photo cannot be reused.')
      return false
    }
    if (!cleanupNote.trim()) {
      setFormError('Add a short cleanup note before reviewing.')
      return false
    }
    setFormError('')
    return true
  }

  function reviewEvidence() {
    if (validateEvidence()) setIsReviewing(true)
  }

  function submitEvidence() {
    if (!selectedReport || !afterPhotoDataUrl) return
    const result = submitDemoCleanupEvidence({
      reportId: selectedReport.id,
      afterPhotoDataUrl,
      note: cleanupNote.trim(),
    })
    if (!result.submitted) {
      setFormError(submissionError(result.reason))
      setIsReviewing(false)
      return
    }
    setSelectedSubmissionId(result.submission.id)
    setOutcomeChoice('pending')
    setSelectedReportId(null)
    setAfterPhotoDataUrl(null)
    setCleanupNote('')
    setIsReviewing(false)
    setFormError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function applyOutcome() {
    if (!selectedSubmission || outcomeChoice === 'pending') return
    setDemoCleanupOutcome(selectedSubmission.id, outcomeChoice)
  }

  function selectSubmission(submission: CleanupSubmission) {
    setSelectedSubmissionId(submission.id)
    setOutcomeChoice('pending')
  }

  return (
    <div className="game-page cleanup-page">
      <DemoNotice />
      <header className="cleanup-heading">
        <div>
          <p className="game-kicker"><span className="live-dot" /> CLEANUP EVIDENCE · SIMULATED VERIFICATION</p>
          <h1>Show the change. <span>Stay safe.</span></h1>
          <p className="game-subtitle">Submit evidence of cleanup performed by appropriate authorized people. Never handle waste or enter restricted areas.</p>
        </div>
        <div className="cleanup-xp"><BadgeCheck size={16} /><span><small>DEMO RANGER XP</small><strong>{player.xp.toLocaleString()} XP</strong></span></div>
      </header>

      <div className="cleanup-safety-note" role="note">
        <ShieldAlert size={17} />
        <p><strong>Evidence only.</strong> Cleanup must be performed by appropriate authorized people. You can submit evidence of work performed by others. Do not touch waste, enter restricted areas, or approach unknown/hazardous materials. Suspected hazardous waste remains remote-report only.</p>
      </div>
      <div className="cleanup-demo-note" role="note">
        The verification engine is simulated. It does not compare images, use AI, contact an authority, or confirm real-world cleanup.
      </div>

      <div className="cleanup-layout">
        <section className="cleanup-panel" aria-label="Reports eligible for cleanup verification">
          <div className="cleanup-section-heading">
            <ShieldAlert size={17} />
            <div><small>BEFORE EVIDENCE REQUIRED</small><h2>Eligible reports <span>({eligibleReports.length})</span></h2></div>
          </div>
          <p className="cleanup-panel-intro">Only unresolved reports with an original photo and no prior cleanup submission can be selected. Suspected hazardous waste is never eligible for cleanup; report it remotely and keep your distance. One submission is allowed per report in this demo.</p>
          {eligibleReports.length ? (
            <div className="cleanup-report-list">
              {eligibleReports.map((report) => (
                <ReportOption
                  key={report.id}
                  report={report}
                  selected={report.id === selectedReportId}
                  onSelect={() => chooseReport(report.id)}
                />
              ))}
            </div>
          ) : (
            <p className="cleanup-empty">No eligible reports. Create a demo report with a photo first; reports already submitted for verification cannot be submitted again.</p>
          )}

          {selectedReport && (
            <ReportBeforeDetails report={selectedReport} />
          )}
        </section>

        <section className="cleanup-panel" aria-label="Submit cleanup evidence">
          <div className="cleanup-section-heading">
            <Camera size={17} />
            <div><small>NEW AFTER EVIDENCE</small><h2>{isReviewing ? 'Review evidence' : 'Submit cleanup evidence'}</h2></div>
          </div>
          {selectedReport ? (
            isReviewing && afterPhotoDataUrl ? (
              <div className="cleanup-review">
                <p>Review both images and the note. Submission starts as pending. The simulated result will not inspect these images.</p>
                <BeforeAfterComparison report={selectedReport} afterPhotoDataUrl={afterPhotoDataUrl} />
                <p className="cleanup-review-note">{cleanupNote.trim()}</p>
                <div className="cleanup-actions">
                  <Button variant="secondary" onClick={() => setIsReviewing(false)}>Edit evidence</Button>
                  <Button onClick={submitEvidence}>Submit demo evidence</Button>
                </div>
              </div>
            ) : (
              <form className="cleanup-form" onSubmit={(event) => { event.preventDefault(); reviewEvidence() }}>
                <BeforeAfterComparison report={selectedReport} afterPhotoDataUrl={afterPhotoDataUrl} />
                <fieldset className="cleanup-photo-field">
                  <legend>After-cleanup photo</legend>
                  <p>Upload a fresh image. The report’s original photo cannot be reused.</p>
                  {afterPhotoDataUrl ? (
                    <div className="cleanup-after-preview">
                      <img src={afterPhotoDataUrl} alt="New after-cleanup evidence preview" />
                      <button className="cleanup-photo-remove" type="button" onClick={removeAfterPhoto}>
                        <Trash2 size={14} /> Remove after photo
                      </button>
                    </div>
                  ) : (
                    <label className="cleanup-file-picker">
                      <Upload size={15} /> Choose a new after photo
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={chooseAfterPhoto}
                      />
                    </label>
                  )}
                  <small>Images are kept in this browser session only; max 5 MB.</small>
                </fieldset>
                <label className="cleanup-note-field">
                  Short cleanup note
                  <textarea
                    value={cleanupNote}
                    onChange={(event) => setCleanupNote(event.target.value)}
                    maxLength={240}
                    rows={3}
                    placeholder="Describe the submitted evidence, not an instruction to handle waste."
                    required
                  />
                  <small>{cleanupNote.length}/240 characters</small>
                </label>
                {formError && <p className="cleanup-error" role="alert">{formError}</p>}
                <Button type="submit" disabled={isReadingPhoto}>
                  {isReadingPhoto ? 'Preparing photo…' : 'Review evidence'}
                </Button>
              </form>
            )
          ) : (
            <p className="cleanup-empty">Select an eligible report to view its before photo and prepare new evidence.</p>
          )}
        </section>
      </div>

      <section className="cleanup-panel cleanup-history" aria-label="Cleanup verification history">
        <div className="cleanup-section-heading">
          <Clock3 size={17} />
          <div><small>SESSION-ONLY RECORDS</small><h2>Submission history <span>({cleanupSubmissions.length})</span></h2></div>
        </div>
        {cleanupSubmissions.length ? (
          <div className="cleanup-history-list">
            {cleanupSubmissions.map((submission) => (
              <article className={`cleanup-history-item${selectedSubmissionId === submission.id ? ' cleanup-history-item--selected' : ''}`} key={submission.id}>
                <div>
                  <strong>{submission.id}</strong>
                  <small>{submission.reportId} · {formatDate(submission.submittedAt)}</small>
                  <span className={`cleanup-status cleanup-status--${submission.status}`}>{outcomeLabel(submission.status)} · demo</span>
                </div>
                <Button variant="secondary" aria-pressed={selectedSubmissionId === submission.id} onClick={() => selectSubmission(submission)}>
                  {selectedSubmissionId === submission.id ? 'Selected' : 'View result'}
                </Button>
              </article>
            ))}
          </div>
        ) : (
          <p className="cleanup-empty">No cleanup evidence has been submitted in this session.</p>
        )}
        {selectedSubmission && (
          <VerificationResult
            submission={selectedSubmission}
            report={selectedSubmissionReport}
            isRewarded={cleanupRewardedReportIds.includes(selectedSubmission.reportId)}
            outcomeChoice={outcomeChoice}
            onOutcomeChange={setOutcomeChoice}
            onApplyOutcome={applyOutcome}
          />
        )}
      </section>

      <p className="cleanup-footer-note">
        <ShieldAlert size={14} />
        A demo “Verified” result updates only the fictional report and map marker, and awards demo XP once. It is not AI verification, municipal action, or proof of real cleanup.
      </p>
    </div>
  )
}

function submissionError(reason: Extract<CleanupSubmissionResult, { submitted: false }>['reason']): string {
  if (reason === 'same-photo') return 'The original before-cleanup photo cannot be reused.'
  if (reason === 'already-submitted') return 'This report already has a cleanup submission in the demo.'
  if (reason === 'missing-before-photo') return 'This report has no original photo and cannot be verified.'
  if (reason === 'report-not-eligible') return 'This report has already been resolved or verified.'
  return 'The selected report is unavailable.'
}

function ReportOption({
  report,
  selected,
  onSelect,
}: {
  report: CivicReport
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      className={`cleanup-report-option${selected ? ' cleanup-report-option--selected' : ''}`}
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
    >
      {report.photoDataUrl && <img src={report.photoDataUrl} alt="" />}
      <span><strong>{report.category}</strong><small>{report.id} · {report.location.description}</small></span>
      <span className={`cleanup-status cleanup-status--${report.status}`}>{report.status.replace(/-/g, ' ')}</span>
    </button>
  )
}

function ReportBeforeDetails({ report }: { report: CivicReport }) {
  return (
    <article className="cleanup-before-details">
      <p className="cleanup-before-label">ORIGINAL REPORT · BEFORE EVIDENCE</p>
      {report.photoDataUrl && <img className="cleanup-before-photo" src={report.photoDataUrl} alt={`Original before-cleanup photo for ${report.id}`} />}
      <dl className="cleanup-report-details">
        <div><dt>Report</dt><dd>{report.id}</dd></div>
        <div><dt>Category</dt><dd>{report.category}</dd></div>
        <div><dt>Location</dt><dd>{report.location.description}</dd></div>
        <div><dt>Report status</dt><dd>{report.status.replace(/-/g, ' ')} · active</dd></div>
        <div><dt>Description</dt><dd>{report.description}</dd></div>
      </dl>
    </article>
  )
}

function BeforeAfterComparison({
  report,
  afterPhotoDataUrl,
}: {
  report: CivicReport
  afterPhotoDataUrl: string | null
}) {
  return (
    <div className="cleanup-comparison" aria-label="Before and after evidence">
      <figure>
        <figcaption>Before · original report</figcaption>
        {report.photoDataUrl
          ? <img src={report.photoDataUrl} alt={`Before cleanup evidence for ${report.id}`} />
          : <span className="cleanup-photo-placeholder">No original photo</span>}
      </figure>
      <figure>
        <figcaption>After · new evidence</figcaption>
        {afterPhotoDataUrl
          ? <img src={afterPhotoDataUrl} alt={`After cleanup evidence for ${report.id}`} />
          : <span className="cleanup-photo-placeholder">Choose a fresh after photo</span>}
      </figure>
    </div>
  )
}

function VerificationResult({
  submission,
  report,
  isRewarded,
  outcomeChoice,
  onOutcomeChange,
  onApplyOutcome,
}: {
  submission: CleanupSubmission
  report: CivicReport | null
  isRewarded: boolean
  outcomeChoice: CleanupVerificationStatus
  onOutcomeChange: (outcome: CleanupVerificationStatus) => void
  onApplyOutcome: () => void
}) {
  const isPending = submission.status === 'pending'
  return (
    <section className="cleanup-result-card" aria-label={`Verification result for ${submission.id}`}>
      <div className="cleanup-result-heading">
        <div><small>SIMULATED VERIFICATION RESULT</small><h3>{outcomeLabel(submission.status)}</h3></div>
        <span className={`cleanup-status cleanup-status--${submission.status}`}>{submission.status.replace(/-/g, ' ')}</span>
      </div>
      <p className="cleanup-result-warning">No AI image comparison or authority review occurred. This result is an explicit local demo selection.</p>
      {report && <BeforeAfterComparison report={report} afterPhotoDataUrl={submission.afterPhotoDataUrl} />}
      {submission.status === 'verified' ? (
        <p className="cleanup-reward-note"><BadgeCheck size={15} /> {isRewarded ? '+100 demo XP awarded once for this report.' : 'Verified demo cleanup.'} The map marker is restored in the demo.</p>
      ) : (
        <p className="cleanup-active-note">The civic report remains active. No cleanup reward or restored marker was granted.</p>
      )}
      {isPending && (
        <div className="cleanup-outcome-controls">
          <label>
            Choose a simulated outcome
            <select
              aria-label="Choose a simulated verification outcome"
              value={outcomeChoice}
              onChange={(event) => {
                const selected = outcomeOptions.find((option) => option.value === event.target.value)
                if (selected) onOutcomeChange(selected.value)
              }}
            >
              {outcomeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <Button
            variant="secondary"
            disabled={outcomeChoice === 'pending'}
            onClick={onApplyOutcome}
          >
            Apply simulated outcome
          </Button>
        </div>
      )}
      <ol className="cleanup-verification-timeline">
        {submission.timeline.map((entry, index) => (
          <li key={`${entry.status}-${entry.occurredAt}-${index}`}>
            <strong>{outcomeLabel(entry.status)}</strong>
            <small>{formatDate(entry.occurredAt)}</small>
            <p>{entry.message}</p>
          </li>
        ))}
      </ol>
      {report?.cleanupVerified && <p className="cleanup-resolved-note">Associated demo report {report.id} is resolved by verification only.</p>}
    </section>
  )
}
