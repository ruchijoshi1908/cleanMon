import type { MissionActivity, MissionActivityType } from './missionsDemo'

export type DemoAchievementIcon = 'capture' | 'explore' | 'scan' | 'team' | 'raid' | 'civic' | 'restore'

export interface DemoAchievement {
  id: string
  name: string
  detail: string
  requirement: string
  icon: DemoAchievementIcon
}

export interface DemoAchievementProgress {
  progress: number
  target: number
  unlocked: boolean
}

export const demoAchievementDefinitions: DemoAchievement[] = [
  {
    id: 'first-capture',
    name: 'First Capture',
    detail: 'Your first successful virtual encounter.',
    requirement: 'Complete 1 virtual encounter.',
    icon: 'capture',
  },
  {
    id: 'explorer',
    name: 'Explorer',
    detail: 'A curious ranger reads the field notes.',
    requirement: 'Explore 3 different demo markers.',
    icon: 'explore',
  },
  {
    id: 'waste-watcher',
    name: 'Waste Watcher',
    detail: 'Learn from three simulated scanner categories.',
    requirement: 'Scan 3 different demo categories.',
    icon: 'scan',
  },
  {
    id: 'team-player',
    name: 'Team Player',
    detail: 'Join or create a local demo team.',
    requirement: 'Join 1 demo team.',
    icon: 'team',
  },
  {
    id: 'raid-champion',
    name: 'Raid Champion',
    detail: 'Complete the three-part virtual Trash Titan raid.',
    requirement: 'Complete 1 joined demo raid.',
    icon: 'raid',
  },
  {
    id: 'civic-hero',
    name: 'Civic Hero',
    detail: 'Submit a local civic demo report.',
    requirement: 'Submit 1 civic demo report.',
    icon: 'civic',
  },
  {
    id: 'restoration-supporter',
    name: 'Restoration Supporter',
    detail: 'Earn a verified result in the cleanup demo.',
    requirement: 'Complete 1 verified cleanup demo.',
    icon: 'restore',
  },
]

function activityProgress(
  activities: MissionActivity[],
  activityType: MissionActivityType,
  unique: boolean,
): number {
  const matching = activities.filter((activity) => activity.type === activityType)
  return unique ? new Set(matching.map((activity) => activity.value)).size : matching.length
}

export function getDemoAchievementProgress(
  achievementId: string,
  activities: MissionActivity[],
  hasJoinedTeam: boolean,
  raidCompleted: boolean,
  verifiedCleanupCount: number,
): DemoAchievementProgress {
  let progress = 0
  switch (achievementId) {
    case 'first-capture':
      progress = activityProgress(activities, 'encounter', false)
      break
    case 'explorer':
      progress = activityProgress(activities, 'explore', true)
      break
    case 'waste-watcher':
      progress = activityProgress(activities, 'scan', true)
      break
    case 'team-player':
      progress = Number(hasJoinedTeam)
      break
    case 'raid-champion':
      progress = Number(raidCompleted)
      break
    case 'civic-hero':
      progress = activityProgress(activities, 'report-submit', false)
      break
    case 'restoration-supporter':
      progress = verifiedCleanupCount
      break
  }

  const definition = demoAchievementDefinitions.find((achievement) => achievement.id === achievementId)
  const target = definition?.id === 'explorer' || definition?.id === 'waste-watcher' ? 3 : 1
  const cappedProgress = Math.min(progress, target)
  return {
    progress: cappedProgress,
    target,
    unlocked: cappedProgress >= target,
  }
}
