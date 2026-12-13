export type MissionScope = 'daily' | 'weekly'
export type MissionCategory = 'Exploration' | 'Scanner' | 'Encounter' | 'Civic responsibility' | 'Education'
export type MissionDifficulty = 'Easy' | 'Medium' | 'Hard'
export type MissionActivityType = 'explore' | 'scan' | 'encounter' | 'report-view' | 'report-submit' | 'lesson'

export interface MissionActivity {
  type: MissionActivityType
  value: string
  occurredAt: number
}

export interface DemoMission {
  id: string
  scope: MissionScope
  title: string
  description: string
  category: MissionCategory
  difficulty: MissionDifficulty
  rewardXp: number
  target: number
  activityType: MissionActivityType
  uniqueValues: boolean
}

export const demoMissions: DemoMission[] = [
  {
    id: 'daily-explore',
    scope: 'daily',
    title: 'Explore a demo hotspot',
    description: 'Open a fictional map marker and read its field note.',
    category: 'Exploration',
    difficulty: 'Easy',
    rewardXp: 35,
    target: 1,
    activityType: 'explore',
    uniqueValues: true,
  },
  {
    id: 'daily-scan',
    scope: 'daily',
    title: 'Scan a waste category',
    description: 'Complete one simulated scanner sample.',
    category: 'Scanner',
    difficulty: 'Easy',
    rewardXp: 35,
    target: 1,
    activityType: 'scan',
    uniqueValues: false,
  },
  {
    id: 'daily-encounter',
    scope: 'daily',
    title: 'Complete a virtual encounter',
    description: 'Finish a fictional monster timing challenge.',
    category: 'Encounter',
    difficulty: 'Medium',
    rewardXp: 50,
    target: 1,
    activityType: 'encounter',
    uniqueValues: false,
  },
  {
    id: 'daily-civic',
    scope: 'daily',
    title: 'Review a civic issue report',
    description: 'View a fictional demo hotspot report. No real report is submitted.',
    category: 'Civic responsibility',
    difficulty: 'Easy',
    rewardXp: 30,
    target: 1,
    activityType: 'report-view',
    uniqueValues: true,
  },
  {
    id: 'daily-report-submit',
    scope: 'daily',
    title: 'Submit a civic demo report',
    description: 'Create a local demo report. It is not sent to an authority.',
    category: 'Civic responsibility',
    difficulty: 'Easy',
    rewardXp: 30,
    target: 1,
    activityType: 'report-submit',
    uniqueValues: true,
  },
  {
    id: 'daily-education',
    scope: 'daily',
    title: 'Learn a waste-awareness fact',
    description: 'Answer one short educational challenge.',
    category: 'Education',
    difficulty: 'Easy',
    rewardXp: 35,
    target: 1,
    activityType: 'lesson',
    uniqueValues: true,
  },
  {
    id: 'weekly-categories',
    scope: 'weekly',
    title: 'Build your category guide',
    description: 'Discover four different categories through simulated scans.',
    category: 'Scanner',
    difficulty: 'Medium',
    rewardXp: 120,
    target: 4,
    activityType: 'scan',
    uniqueValues: true,
  },
  {
    id: 'weekly-encounters',
    scope: 'weekly',
    title: 'Meet the virtual wild',
    description: 'Complete three fictional monster encounters.',
    category: 'Encounter',
    difficulty: 'Medium',
    rewardXp: 140,
    target: 3,
    activityType: 'encounter',
    uniqueValues: false,
  },
  {
    id: 'weekly-zones',
    scope: 'weekly',
    title: 'Explore different game zones',
    description: 'Read field notes at three different fictional map markers.',
    category: 'Exploration',
    difficulty: 'Medium',
    rewardXp: 110,
    target: 3,
    activityType: 'explore',
    uniqueValues: true,
  },
  {
    id: 'weekly-learning',
    scope: 'weekly',
    title: 'Curious ranger',
    description: 'Complete educational challenges on three different topics.',
    category: 'Education',
    difficulty: 'Medium',
    rewardXp: 120,
    target: 3,
    activityType: 'lesson',
    uniqueValues: true,
  },
]

export function getMissionPeriodStart(scope: MissionScope, date = new Date()): number {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  if (scope === 'weekly') {
    const daysSinceMonday = (start.getDay() + 6) % 7
    start.setDate(start.getDate() - daysSinceMonday)
  }
  return start.getTime()
}

export function getMissionPeriodKey(mission: DemoMission, date = new Date()): string {
  const start = new Date(getMissionPeriodStart(mission.scope, date))
  return `${mission.scope}:${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}:${mission.id}`
}

export function getMissionProgress(
  mission: DemoMission,
  activities: MissionActivity[],
  date = new Date(),
): number {
  const start = getMissionPeriodStart(mission.scope, date)
  const matchingActivities = activities.filter(
    (activity) => activity.type === mission.activityType && activity.occurredAt >= start,
  )
  const amount = mission.uniqueValues
    ? new Set(matchingActivities.map((activity) => activity.value)).size
    : matchingActivities.length
  return Math.min(amount, mission.target)
}

export function isMissionComplete(
  mission: DemoMission,
  activities: MissionActivity[],
  date = new Date(),
): boolean {
  return getMissionProgress(mission, activities, date) >= mission.target
}
