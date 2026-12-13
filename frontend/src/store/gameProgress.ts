import { createContext } from 'react'
import type {
  CleanupSubmission,
  CleanupSubmissionInput,
  CleanupVerificationStatus,
  CivicReport,
  CivicReportInput,
  DemoPlayer,
  EvolutionStage,
  Monster,
} from '../types/game'
import type { CleanupSubmissionResult } from '../services/cleanupVerificationDemo'
import type { MissionActivity, MissionActivityType } from '../services/missionsDemo'
import type { DemoMultiplayerState } from '../services/multiplayerDemo'

export const DEMO_CAPTURE_XP = 150

export interface CaptureReward {
  addedToCollection: boolean
  xpReward: number
  raidRewardXp: number
  newAchievements: string[]
}

export type EvolutionResult =
  | { evolved: true; previousStage: EvolutionStage; nextStage: EvolutionStage; rewardXp: number }
  | { evolved: false; reason: string }

export interface EvolutionActivityStarts {
  [monsterId: string]: number
}

export interface MissionClaimResult {
  claimed: boolean
  rewardXp: number
}

export interface DemoTeamCreationResult {
  created: boolean
  reason?: string
}

export interface GameProgressValue {
  player: DemoPlayer
  monsters: Monster[]
  capturedMonsterIds: string[]
  evolutionActivityStarts: EvolutionActivityStarts
  missionActivities: MissionActivity[]
  missionClaimedIds: string[]
  missionNotice: string | null
  xpEvents: { amount: number; occurredAt: number }[]
  multiplayer: DemoMultiplayerState
  civicReports: CivicReport[]
  cleanupSubmissions: CleanupSubmission[]
  cleanupRewardedReportIds: string[]
  registerDemoCapture: (monsterId: string) => CaptureReward
  evolveDemoMonster: (monsterId: string) => EvolutionResult
  recordDemoMissionActivity: (type: MissionActivityType, value: string) => void
  submitDemoReport: (input: CivicReportInput) => CivicReport
  advanceDemoReportStatus: (reportId: string) => boolean
  submitDemoCleanupEvidence: (input: CleanupSubmissionInput) => CleanupSubmissionResult
  setDemoCleanupOutcome: (submissionId: string, outcome: CleanupVerificationStatus) => boolean
  claimDemoMissionReward: (missionId: string) => MissionClaimResult
  dismissMissionNotice: () => void
  createDemoTeam: (name: string) => DemoTeamCreationResult
  joinDemoTeam: (teamId: string) => boolean
  leaveDemoTeam: () => boolean
  respondToDemoTeamInvite: (teamId: string, accept: boolean) => boolean
  sendDemoFriendRequest: (playerId: string) => boolean
  respondToDemoFriendRequest: (playerId: string, accept: boolean) => boolean
  markDemoNotificationRead: (notificationId: string) => void
  dismissDemoNotification: (notificationId: string) => void
  joinDemoRaid: () => boolean
}

export const GameProgressContext = createContext<GameProgressValue | null>(null)
