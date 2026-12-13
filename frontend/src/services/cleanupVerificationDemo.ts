import type {
  CleanupSubmission,
  CleanupSubmissionInput,
  CleanupVerificationStatus,
  CivicReport,
} from '../types/game'

export type CleanupSubmissionResult =
  | { submitted: true; submission: CleanupSubmission }
  | {
    submitted: false
    reason: 'report-not-found' | 'report-not-eligible' | 'report-mismatch' | 'already-submitted' | 'missing-before-photo' | 'missing-after-photo' | 'missing-note' | 'same-photo'
  }

export function createDemoCleanupSubmission(
  existingSubmissions: CleanupSubmission[],
  report: CivicReport | undefined,
  input: CleanupSubmissionInput,
  submittedAt = Date.now(),
): CleanupSubmissionResult {
  if (!report) return { submitted: false, reason: 'report-not-found' }
  if (report.id !== input.reportId) return { submitted: false, reason: 'report-mismatch' }
  if (
    report.status === 'resolved'
    || report.cleanupVerified
    || report.category === 'Suspected hazardous waste'
  ) {
    return { submitted: false, reason: 'report-not-eligible' }
  }
  if (!report.photoDataUrl) return { submitted: false, reason: 'missing-before-photo' }
  if (existingSubmissions.some((submission) => submission.reportId === report.id)) {
    return { submitted: false, reason: 'already-submitted' }
  }
  if (!input.afterPhotoDataUrl) return { submitted: false, reason: 'missing-after-photo' }
  if (input.afterPhotoDataUrl === report.photoDataUrl) {
    return { submitted: false, reason: 'same-photo' }
  }
  if (!input.note.trim()) return { submitted: false, reason: 'missing-note' }

  let id = ''
  do {
    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase()
    id = `CV-${submittedAt.toString(36).toUpperCase()}-${suffix}`
  } while (existingSubmissions.some((submission) => submission.id === id))

  const submission: CleanupSubmission = {
    ...input,
    id,
    submittedAt,
    status: 'pending',
    timeline: [{
      status: 'pending',
      occurredAt: submittedAt,
      message: 'Received in the local demo queue. No image analysis or authority review occurred.',
    }],
  }
  return { submitted: true, submission }
}

export function applyDemoVerificationOutcome(
  submission: CleanupSubmission,
  outcome: CleanupVerificationStatus,
  occurredAt = Date.now(),
): CleanupSubmission {
  if (submission.status !== 'pending' || outcome === 'pending') return submission

  const messages: Record<Exclude<CleanupVerificationStatus, 'pending'>, string> = {
    verified: 'Marked verified in this demo only. No AI comparison or authority review occurred.',
    'not-verified': 'Marked not verified in this demo only. The report remains active.',
    'manual-review-required': 'Manual review is simulated only. The report remains active.',
  }

  return {
    ...submission,
    status: outcome,
    timeline: [
      ...submission.timeline,
      { status: outcome, occurredAt, message: messages[outcome] },
    ],
  }
}
