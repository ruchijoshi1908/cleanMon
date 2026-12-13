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
  if (!nextStatus) return report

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
