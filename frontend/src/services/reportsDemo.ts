import type { CivicReport, CivicReportInput, CivicReportStatus } from '../types/game'

const reportStatuses: CivicReportStatus[] = ['submitted', 'acknowledged', 'in-progress', 'resolved']

export function createDemoReport(
  existingReports: CivicReport[],
  input: CivicReportInput,
  submittedAt = Date.now(),
): CivicReport {
  let id = ''
  do {
    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase()
    id = `CM-${submittedAt.toString(36).toUpperCase()}-${suffix}`
  } while (existingReports.some((report) => report.id === id))

  return {
    ...input,
    id,
    submittedAt,
    status: 'submitted',
    cleanupVerificationId: null,
    cleanupVerified: false,
    timeline: [{
      status: 'submitted',
      occurredAt: submittedAt,
      message: 'Created locally as a simulated demo report. No authority was contacted.',
    }],
  }
}

export function advanceDemoReportStatus(report: CivicReport, occurredAt = Date.now()): CivicReport {
  const currentIndex = reportStatuses.indexOf(report.status)
  const nextStatus = reportStatuses[currentIndex + 1]
  if (!nextStatus || nextStatus === 'resolved') return report

  return {
    ...report,
    status: nextStatus,
    timeline: [
      ...report.timeline,
      {
        status: nextStatus,
        occurredAt,
        message: 'Simulated status change only. This does not represent municipal action.',
      },
    ],
  }
}

export function markDemoReportCleanupVerified(
  report: CivicReport,
  verificationId: string,
  occurredAt = Date.now(),
): CivicReport {
  if (report.cleanupVerified || report.status === 'resolved') return report
  return {
    ...report,
    status: 'resolved',
    cleanupVerificationId: verificationId,
    cleanupVerified: true,
    timeline: [
      ...report.timeline,
      {
        status: 'resolved',
        occurredAt,
        message: 'Cleanup was marked verified in the local demo. No AI or authority performed an actual review.',
      },
    ],
  }
}
