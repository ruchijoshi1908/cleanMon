import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { demoMonsters, demoPlayer } from './demoGameData'
import {
  DEMO_CAPTURE_XP,
  GameProgressContext,
  type CaptureReward,
  type EvolutionResult,
  type MissionClaimResult,
} from './gameProgress'
import type {
  CleanupSubmission,
  CleanupSubmissionInput,
  CleanupVerificationStatus,
  CivicReport,
  CivicReportInput,
  DemoPlayer,
  Monster,
} from '../types/game'
import { demoAchievementDefinitions, getDemoAchievementProgress } from '../services/achievementsDemo'
import { getMonsterEvolutionProgress } from '../services/evolutionDemo'
import {
  demoMissions,
  getMissionPeriodKey,
  getMissionProgress,
  isMissionComplete,
  type MissionActivity,
  type MissionActivityType,
} from '../services/missionsDemo'
import {
  createDemoNotification,
  createInitialDemoMultiplayerState,
  demoSocialPlayers,
  demoTeamChallenges,
  getDemoTeamChallengeProgress,
  type DemoTeam,
} from '../services/multiplayerDemo'
import {
  advanceDemoReportStatus as advanceReportStatus,
  createDemoReport,
  markDemoReportCleanupVerified,
} from '../services/reportsDemo'
import {
  applyDemoVerificationOutcome,
  createDemoCleanupSubmission,
} from '../services/cleanupVerificationDemo'
import type { CleanupSubmissionResult } from '../services/cleanupVerificationDemo'

interface ProgressState {
  player: DemoPlayer
  monsters: Monster[]
  capturedMonsterIds: string[]
  evolutionActivityStarts: Record<string, number>
  missionActivities: MissionActivity[]
  missionClaimedIds: string[]
  missionNotice: string | null
  xpEvents: { amount: number; occurredAt: number }[]
  multiplayer: ReturnType<typeof createInitialDemoMultiplayerState>
  civicReports: CivicReport[]
  cleanupSubmissions: CleanupSubmission[]
  cleanupRewardedReportIds: string[]
}

const initialState: ProgressState = {
  player: demoPlayer,
  monsters: demoMonsters,
  capturedMonsterIds: demoMonsters.filter((monster) => monster.status === 'Discovered').map((monster) => monster.id),
  evolutionActivityStarts: {},
  missionActivities: [],
  missionClaimedIds: [],
  missionNotice: null,
  xpEvents: [],
  multiplayer: createInitialDemoMultiplayerState(),
  civicReports: [],
  cleanupSubmissions: [],
  cleanupRewardedReportIds: [],
}

function addDemoNotifications(
  current: ProgressState,
  ...notifications: ReturnType<typeof createDemoNotification>[]
): ProgressState {
  return {
    ...current,
    multiplayer: {
      ...current.multiplayer,
      notifications: [...notifications, ...current.multiplayer.notifications].slice(0, 30),
    },
  }
}

function addPlayerXp(player: DemoPlayer, amount: number): DemoPlayer {
  const xp = player.xp + amount
  return {
    ...player,
    xp,
    level: demoPlayer.level + Math.floor(xp / 1000) - Math.floor(demoPlayer.xp / 1000),
    xpToNextLevel: (Math.floor(xp / 1000) + 1) * 1000,
  }
}

export function GameProgressProvider({ children }: { children: ReactNode }) {
  const progressRef = useRef(initialState)
  const [progress, setProgress] = useState(initialState)

  const unlockEligibleAchievements = useCallback((current: ProgressState): ProgressState => {
    const newAchievements = demoAchievementDefinitions.filter((achievement) => (
      !current.player.badges.includes(achievement.name)
      && getDemoAchievementProgress(
        achievement.id,
        current.missionActivities,
        current.multiplayer.activeTeamId !== null,
        current.multiplayer.raidRewardClaimed,
        current.cleanupRewardedReportIds.length,
      ).unlocked
    ))
    if (!newAchievements.length) return current

    return addDemoNotifications(
      {
        ...current,
        player: {
          ...current.player,
          badges: [...current.player.badges, ...newAchievements.map((achievement) => achievement.name)],
        },
      },
      ...newAchievements.map((achievement) => createDemoNotification(
        'mission',
        `Achievement unlocked: ${achievement.name} · demo.`,
      )),
    )
  }, [])

  const appendMissionActivity = useCallback((
    current: ProgressState,
    type: MissionActivityType,
    value: string,
  ): ProgressState => {
    const now = new Date()
    const activity: MissionActivity = { type, value, occurredAt: now.getTime() }
    const missionActivities = [...current.missionActivities, activity]
    const newlyCompleted = demoMissions.filter((mission) => (
      !isMissionComplete(mission, current.missionActivities, now)
      && isMissionComplete(mission, missionActivities, now)
      && !current.missionClaimedIds.includes(getMissionPeriodKey(mission, now))
    ))
    const missionNotice = newlyCompleted.length
      ? `Mission complete: ${newlyCompleted.map((mission) => mission.title).join(', ')}.`
      : current.missionNotice
    let nextProgress = { ...current, missionActivities, missionNotice }
    if (newlyCompleted.length) {
      nextProgress = addDemoNotifications(
        nextProgress,
        ...newlyCompleted.map((mission) => createDemoNotification(
          'mission',
          `Mission completed: ${mission.title}.`,
        )),
      )
    }
    const teamJoinedAt = current.multiplayer.teamJoinedAt
    if (current.multiplayer.activeTeamId && teamJoinedAt !== null) {
      const advancedChallenges = demoTeamChallenges.filter((challenge) => (
        getDemoTeamChallengeProgress(challenge, current.missionActivities, teamJoinedAt)
          < getDemoTeamChallengeProgress(challenge, missionActivities, teamJoinedAt)
      ))
      if (advancedChallenges.length) {
        nextProgress = addDemoNotifications(
          nextProgress,
          ...advancedChallenges.map((challenge) => createDemoNotification(
            'challenge',
            `Your squad advanced “${challenge.title}” through your simulated activity.`,
          )),
        )
      }
    }
    return unlockEligibleAchievements(nextProgress)
  }, [unlockEligibleAchievements])

  const registerDemoCapture = useCallback((monsterId: string): CaptureReward => {
    const current = progressRef.current
    const alreadyCaptured = current.capturedMonsterIds.includes(monsterId)
    const xpReward = alreadyCaptured ? 0 : DEMO_CAPTURE_XP
    const activityProgress = appendMissionActivity(current, 'encounter', monsterId)
    const raidJoinedAt = activityProgress.multiplayer.raidJoinedAt
    const raidEncounters = raidJoinedAt === null
      ? 0
      : activityProgress.missionActivities.filter((activity) => (
          activity.type === 'encounter'
          && activity.value === 'trash-titan'
          && activity.occurredAt >= raidJoinedAt
        )).length
    const raidRewardXp = (
      monsterId === 'trash-titan'
      && !current.multiplayer.raidRewardClaimed
      && raidEncounters >= 3
    ) ? 250 : 0
    const raidProgress = raidRewardXp
      ? addDemoNotifications(
          {
            ...activityProgress,
            multiplayer: { ...activityProgress.multiplayer, raidRewardClaimed: true },
          },
          createDemoNotification('raid', 'Trash Titan demo raid complete. Your one-time +250 XP reward was added.'),
        )
      : activityProgress
    const occurredAt = Date.now()
    let updatedProgress: ProgressState = {
      ...raidProgress,
      capturedMonsterIds: alreadyCaptured ? current.capturedMonsterIds : [...current.capturedMonsterIds, monsterId],
      monsters: alreadyCaptured
        ? raidProgress.monsters
        : raidProgress.monsters.map((monster) => (
            monster.id === monsterId ? { ...monster, status: 'Discovered' as const } : monster
          )),
      player: {
        ...addPlayerXp(raidProgress.player, xpReward + raidRewardXp),
        monstersDiscovered: raidProgress.player.monstersDiscovered + (alreadyCaptured ? 0 : 1),
        successfulCaptures: raidProgress.player.successfulCaptures + 1,
      },
      xpEvents: [
        ...raidProgress.xpEvents,
        ...(xpReward > 0 ? [{ amount: xpReward, occurredAt }] : []),
        ...(raidRewardXp > 0 ? [{ amount: raidRewardXp, occurredAt }] : []),
      ],
    }
    updatedProgress = unlockEligibleAchievements(updatedProgress)
    const newAchievements = updatedProgress.player.badges.filter((badge) => !current.player.badges.includes(badge))
    progressRef.current = updatedProgress
    setProgress(updatedProgress)
    return { addedToCollection: !alreadyCaptured, xpReward, raidRewardXp, newAchievements }
  }, [appendMissionActivity, unlockEligibleAchievements])

  const evolveDemoMonster = useCallback((monsterId: string): EvolutionResult => {
    const current = progressRef.current
    const monster = current.monsters.find((entry) => entry.id === monsterId)
    if (!monster) return { evolved: false, reason: 'That demo monster is unavailable.' }

    const evolution = getMonsterEvolutionProgress(
      monster,
      current.missionActivities,
      current.evolutionActivityStarts[monsterId] ?? 0,
    )
    if (!evolution.nextStage) {
      return { evolved: false, reason: evolution.unavailableReason ?? 'No further evolution is available.' }
    }
    if (!evolution.canEvolve) {
      return { evolved: false, reason: 'Complete the displayed matching demo encounters and scans first.' }
    }

    const nextStage = evolution.nextStage
    const rewardXp = nextStage === 'Mutant' ? 100 : 200
    const occurredAt = Date.now()
    let updatedProgress: ProgressState = {
      ...current,
      monsters: current.monsters.map((entry) => (
        entry.id === monsterId ? { ...entry, stage: nextStage } : entry
      )),
      evolutionActivityStarts: {
        ...current.evolutionActivityStarts,
        [monsterId]: current.missionActivities.length,
      },
      player: addPlayerXp(current.player, rewardXp),
      xpEvents: [...current.xpEvents, { amount: rewardXp, occurredAt }],
      missionNotice: `${monster.name} evolved to ${nextStage} in the demo. +${rewardXp} demo XP.`,
    }
    updatedProgress = addDemoNotifications(
      updatedProgress,
      createDemoNotification('mission', `${monster.name} evolved to ${nextStage}. +${rewardXp} demo XP.`),
    )
    updatedProgress = unlockEligibleAchievements(updatedProgress)
    progressRef.current = updatedProgress
    setProgress(updatedProgress)
    return { evolved: true, previousStage: monster.stage, nextStage, rewardXp }
  }, [unlockEligibleAchievements])

  const recordDemoMissionActivity = useCallback((type: MissionActivityType, value: string) => {
    const nextProgress = appendMissionActivity(progressRef.current, type, value)
    progressRef.current = nextProgress
    setProgress(nextProgress)
  }, [appendMissionActivity])

  const submitDemoReport = useCallback((input: CivicReportInput) => {
    const current = progressRef.current
    const report = createDemoReport(current.civicReports, input)
    const nextProgress = appendMissionActivity(current, 'report-submit', report.id)
    const updatedProgress = {
      ...nextProgress,
      civicReports: [report, ...current.civicReports],
    }
    progressRef.current = updatedProgress
    setProgress(updatedProgress)
    return report
  }, [appendMissionActivity])

  const advanceDemoReportStatus = useCallback((reportId: string): boolean => {
    const current = progressRef.current
    const report = current.civicReports.find((entry) => entry.id === reportId)
    if (!report) return false
    const updatedReport = advanceReportStatus(report)
    if (updatedReport === report) return false
    const updatedProgress = {
      ...current,
      civicReports: current.civicReports.map((entry) => (
        entry.id === reportId ? updatedReport : entry
      )),
    }
    progressRef.current = updatedProgress
    setProgress(updatedProgress)
    return true
  }, [])

  const submitDemoCleanupEvidence = useCallback((input: CleanupSubmissionInput): CleanupSubmissionResult => {
    const current = progressRef.current
    const report = current.civicReports.find((entry) => entry.id === input.reportId)
    const result = createDemoCleanupSubmission(current.cleanupSubmissions, report, input)
    if (!result.submitted) return result

    let updatedProgress: ProgressState = {
      ...current,
      cleanupSubmissions: [result.submission, ...current.cleanupSubmissions],
    }
    progressRef.current = updatedProgress
    setProgress(updatedProgress)
    return result
  }, [])

  const setDemoCleanupOutcome = useCallback((
    submissionId: string,
    outcome: CleanupVerificationStatus,
  ): boolean => {
    const current = progressRef.current
    const submission = current.cleanupSubmissions.find((entry) => entry.id === submissionId)
    if (!submission || submission.status !== 'pending') return false
    const report = current.civicReports.find((entry) => entry.id === submission.reportId)
    if (!report) return false

    const updatedSubmission = applyDemoVerificationOutcome(submission, outcome)
    if (updatedSubmission === submission) return false
    let updatedProgress: ProgressState = {
      ...current,
      cleanupSubmissions: current.cleanupSubmissions.map((entry) => (
        entry.id === submissionId ? updatedSubmission : entry
      )),
    }

    if (
      outcome === 'verified'
      && !report.cleanupVerified
      && report.status !== 'resolved'
      && !current.cleanupRewardedReportIds.includes(report.id)
    ) {
      const occurredAt = updatedSubmission.timeline[updatedSubmission.timeline.length - 1].occurredAt
      const verifiedReport = markDemoReportCleanupVerified(report, submission.id, occurredAt)
      const xp = current.player.xp + 100
      updatedProgress = {
        ...updatedProgress,
        civicReports: current.civicReports.map((entry) => (
          entry.id === report.id ? verifiedReport : entry
        )),
        player: {
          ...current.player,
          xp,
          level: demoPlayer.level + Math.floor(xp / 1000) - Math.floor(demoPlayer.xp / 1000),
          xpToNextLevel: (Math.floor(xp / 1000) + 1) * 1000,
          cleanupContributions: current.player.cleanupContributions + 1,
        },
        xpEvents: [...current.xpEvents, { amount: 100, occurredAt }],
        cleanupRewardedReportIds: [...current.cleanupRewardedReportIds, report.id],
      }
    }

    updatedProgress = unlockEligibleAchievements(updatedProgress)
    progressRef.current = updatedProgress
    setProgress(updatedProgress)
    return true
  }, [unlockEligibleAchievements])

  const claimDemoMissionReward = useCallback((missionId: string): MissionClaimResult => {
    const current = progressRef.current
    const mission = demoMissions.find((entry) => entry.id === missionId)
    if (!mission) return { claimed: false, rewardXp: 0 }

    const now = new Date()
    const claimId = getMissionPeriodKey(mission, now)
    if (
      current.missionClaimedIds.includes(claimId)
      || getMissionProgress(mission, current.missionActivities, now) < mission.target
    ) {
      return { claimed: false, rewardXp: 0 }
    }

    const xp = current.player.xp + mission.rewardXp
    const nextProgress: ProgressState = {
      ...current,
      player: {
        ...current.player,
        xp,
        level: demoPlayer.level + Math.floor(xp / 1000) - Math.floor(demoPlayer.xp / 1000),
        xpToNextLevel: (Math.floor(xp / 1000) + 1) * 1000,
      },
      xpEvents: [...current.xpEvents, { amount: mission.rewardXp, occurredAt: Date.now() }],
      missionClaimedIds: [...current.missionClaimedIds, claimId],
      missionNotice: `Reward claimed: +${mission.rewardXp} demo XP for “${mission.title}”.`,
    }
    const notifiedProgress = addDemoNotifications(
      nextProgress,
      createDemoNotification('mission', `Claimed +${mission.rewardXp} demo XP for “${mission.title}”.`),
    )
    progressRef.current = notifiedProgress
    setProgress(notifiedProgress)
    return { claimed: true, rewardXp: mission.rewardXp }
  }, [])

  const dismissMissionNotice = useCallback(() => {
    const nextProgress = { ...progressRef.current, missionNotice: null }
    progressRef.current = nextProgress
    setProgress(nextProgress)
  }, [])

  const createDemoTeam = useCallback((name: string) => {
    const current = progressRef.current
    const normalizedName = name.trim()
    if (normalizedName.length < 2 || normalizedName.length > 24) {
      return { created: false, reason: 'Team names must be between 2 and 24 characters.' }
    }
    if (current.multiplayer.teams.some((team) => team.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase())) {
      return { created: false, reason: 'A demo team with that name already exists.' }
    }
    const now = Date.now()
    const team: DemoTeam = {
      id: `demo-team-${now}-${Math.random().toString(36).slice(2, 7)}`,
      name: normalizedName,
      description: 'A team created in this local demo session.',
      memberIds: [current.player.id],
    }
    let nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: {
          ...current.multiplayer,
          teams: [...current.multiplayer.teams, team],
          activeTeamId: team.id,
          teamJoinedAt: now,
        },
      },
      createDemoNotification('team', `Created the simulated team “${team.name}”.`),
    )
    nextProgress = unlockEligibleAchievements(nextProgress)
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return { created: true }
  }, [unlockEligibleAchievements])

  const joinDemoTeam = useCallback((teamId: string): boolean => {
    const current = progressRef.current
    const team = current.multiplayer.teams.find((entry) => entry.id === teamId)
    if (!team || current.multiplayer.activeTeamId !== null) return false
    const now = Date.now()
    let nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: {
          ...current.multiplayer,
          teams: current.multiplayer.teams.map((entry) => (
            entry.id === teamId && !entry.memberIds.includes(current.player.id)
              ? { ...entry, memberIds: [...entry.memberIds, current.player.id] }
              : entry
          )),
          activeTeamId: teamId,
          teamJoinedAt: now,
        },
      },
      createDemoNotification('team', `Joined “${team.name}” in the simulated demo.`),
    )
    nextProgress = unlockEligibleAchievements(nextProgress)
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return true
  }, [unlockEligibleAchievements])

  const leaveDemoTeam = useCallback((): boolean => {
    const current = progressRef.current
    const team = current.multiplayer.teams.find((entry) => entry.id === current.multiplayer.activeTeamId)
    if (!team) return false
    let nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: {
          ...current.multiplayer,
          teams: current.multiplayer.teams.map((entry) => (
            entry.id === team.id
              ? { ...entry, memberIds: entry.memberIds.filter((memberId) => memberId !== current.player.id) }
              : entry
          )),
          activeTeamId: null,
          teamJoinedAt: null,
        },
      },
      createDemoNotification('team', `Left “${team.name}” in the simulated demo.`),
    )
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return true
  }, [])

  const respondToDemoTeamInvite = useCallback((teamId: string, accept: boolean): boolean => {
    const current = progressRef.current
    const invite = current.multiplayer.teamInvites.find((entry) => entry.teamId === teamId)
    if (!invite) return false
    const team = current.multiplayer.teams.find((entry) => entry.id === teamId)
    if (!team || (accept && current.multiplayer.activeTeamId !== null)) return false
    const now = Date.now()
    let nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: {
          ...current.multiplayer,
          teamInvites: current.multiplayer.teamInvites.filter((entry) => entry.teamId !== teamId),
          notifications: current.multiplayer.notifications.map((notification) => (
            notification.id === 'demo-team-invite' ? { ...notification, read: true } : notification
          )),
          teams: accept
            ? current.multiplayer.teams.map((entry) => (
                entry.id === teamId && !entry.memberIds.includes(current.player.id)
                  ? { ...entry, memberIds: [...entry.memberIds, current.player.id] }
                  : entry
              ))
            : current.multiplayer.teams,
          activeTeamId: accept ? teamId : current.multiplayer.activeTeamId,
          teamJoinedAt: accept ? now : current.multiplayer.teamJoinedAt,
        },
      },
      createDemoNotification(
        'team',
        accept ? `Accepted the simulated invite to “${team.name}”.` : `Declined the simulated invite to “${team.name}”.`,
      ),
    )
    nextProgress = unlockEligibleAchievements(nextProgress)
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return true
  }, [unlockEligibleAchievements])

  const sendDemoFriendRequest = useCallback((playerId: string): boolean => {
    const current = progressRef.current
    const target = demoSocialPlayers.find((player) => player.id === playerId)
    if (
      !target
      || playerId === current.player.id
      || current.multiplayer.friends.includes(playerId)
      || current.multiplayer.incomingFriendRequests.includes(playerId)
      || current.multiplayer.outgoingFriendRequests.includes(playerId)
    ) return false
    const nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: {
          ...current.multiplayer,
          outgoingFriendRequests: [...current.multiplayer.outgoingFriendRequests, playerId],
        },
      },
      createDemoNotification('friend', `Sent a simulated friend request to ${target.username}.`),
    )
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return true
  }, [])

  const respondToDemoFriendRequest = useCallback((playerId: string, accept: boolean): boolean => {
    const current = progressRef.current
    if (!current.multiplayer.incomingFriendRequests.includes(playerId)) return false
    const target = demoSocialPlayers.find((player) => player.id === playerId)
    if (!target) return false
    const nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: {
          ...current.multiplayer,
          incomingFriendRequests: current.multiplayer.incomingFriendRequests.filter((id) => id !== playerId),
          notifications: current.multiplayer.notifications.map((notification) => (
            notification.id === 'demo-friend-request' ? { ...notification, read: true } : notification
          )),
          friends: accept && !current.multiplayer.friends.includes(playerId)
            ? [...current.multiplayer.friends, playerId]
            : current.multiplayer.friends,
        },
      },
      createDemoNotification(
        'friend',
        accept ? `Accepted ${target.username}’s simulated friend request.` : `Declined ${target.username}’s simulated friend request.`,
      ),
    )
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return true
  }, [])

  const markDemoNotificationRead = useCallback((notificationId: string) => {
    const current = progressRef.current
    const nextProgress = {
      ...current,
      multiplayer: {
        ...current.multiplayer,
        notifications: current.multiplayer.notifications.map((notification) => (
          notification.id === notificationId ? { ...notification, read: true } : notification
        )),
      },
    }
    progressRef.current = nextProgress
    setProgress(nextProgress)
  }, [])

  const dismissDemoNotification = useCallback((notificationId: string) => {
    const current = progressRef.current
    const nextProgress = {
      ...current,
      multiplayer: {
        ...current.multiplayer,
        notifications: current.multiplayer.notifications.filter((notification) => notification.id !== notificationId),
      },
    }
    progressRef.current = nextProgress
    setProgress(nextProgress)
  }, [])

  const joinDemoRaid = useCallback((): boolean => {
    const current = progressRef.current
    if (current.multiplayer.raidJoinedAt !== null) return false
    const nextProgress = addDemoNotifications(
      {
        ...current,
        multiplayer: { ...current.multiplayer, raidJoinedAt: Date.now() },
      },
      createDemoNotification('raid', 'You joined the simulated Trash Titan event. No other players are connected.'),
    )
    progressRef.current = nextProgress
    setProgress(nextProgress)
    return true
  }, [])

  const value = useMemo(
    () => ({
      ...progress,
      civicReports: progress.civicReports,
      cleanupSubmissions: progress.cleanupSubmissions,
      cleanupRewardedReportIds: progress.cleanupRewardedReportIds,
      evolutionActivityStarts: progress.evolutionActivityStarts,
      registerDemoCapture,
      evolveDemoMonster,
      recordDemoMissionActivity,
      submitDemoReport,
      advanceDemoReportStatus,
      submitDemoCleanupEvidence,
      setDemoCleanupOutcome,
      claimDemoMissionReward,
      dismissMissionNotice,
      xpEvents: progress.xpEvents,
      multiplayer: progress.multiplayer,
      createDemoTeam,
      joinDemoTeam,
      leaveDemoTeam,
      respondToDemoTeamInvite,
      sendDemoFriendRequest,
      respondToDemoFriendRequest,
      markDemoNotificationRead,
      dismissDemoNotification,
      joinDemoRaid,
    }),
    [
      progress,
      registerDemoCapture,
      evolveDemoMonster,
      recordDemoMissionActivity,
      submitDemoReport,
      advanceDemoReportStatus,
      submitDemoCleanupEvidence,
      setDemoCleanupOutcome,
      claimDemoMissionReward,
      dismissMissionNotice,
      createDemoTeam,
      joinDemoTeam,
      leaveDemoTeam,
      respondToDemoTeamInvite,
      sendDemoFriendRequest,
      respondToDemoFriendRequest,
      markDemoNotificationRead,
      dismissDemoNotification,
      joinDemoRaid,
    ],
  )

  return <GameProgressContext.Provider value={value}>{children}</GameProgressContext.Provider>
}
