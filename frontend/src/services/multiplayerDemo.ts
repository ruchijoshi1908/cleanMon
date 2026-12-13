import { demoLeaderboard } from '../store/demoGameData'
import type { DemoPlayer } from '../types/game'
import type { MissionActivity, MissionActivityType } from './missionsDemo'

export interface DemoTeam {
  id: string
  name: string
  description: string
  memberIds: string[]
}

export type DemoNotificationCategory = 'team' | 'challenge' | 'raid' | 'friend' | 'mission'

export interface DemoNotification {
  id: string
  category: DemoNotificationCategory
  message: string
  read: boolean
  createdAt: number
}

export interface DemoTeamInvite {
  teamId: string
  fromPlayerId: string
}

export interface DemoMultiplayerState {
  teams: DemoTeam[]
  activeTeamId: string | null
  teamJoinedAt: number | null
  friends: string[]
  incomingFriendRequests: string[]
  outgoingFriendRequests: string[]
  teamInvites: DemoTeamInvite[]
  raidJoinedAt: number | null
  raidRewardClaimed: boolean
  notifications: DemoNotification[]
}

export interface DemoRaidStage {
  id: string
  title: string
  objective: string
}

export const demoRaidStages: DemoRaidStage[] = [
  { id: 'shield', title: 'Break the shield', objective: 'Complete a virtual encounter.' },
  { id: 'core', title: 'Disrupt the core', objective: 'Complete another virtual encounter.' },
  { id: 'final', title: 'Final signal', objective: 'Land the final virtual encounter.' },
]

export interface DemoTeamChallenge {
  id: string
  title: string
  description: string
  activityType: MissionActivityType
  target: number
  uniqueValues: boolean
  activityValue?: string
  rewardPreview: string
}

export interface DemoXpEvent {
  amount: number
  occurredAt: number
}

export const demoSocialPlayers: DemoPlayer[] = demoLeaderboard.map(({ player }) => player)

export const demoTeams: DemoTeam[] = [
  {
    id: 'canopy-crew',
    name: 'Canopy Crew',
    description: 'A friendly demo squad for curious explorers.',
    memberIds: ['canopy-scout', 'moss-byte'],
  },
  {
    id: 'fernlight-rangers',
    name: 'Fernlight Rangers',
    description: 'A sample team focused on learning and discovery.',
    memberIds: ['sun-trail', 'fern-runner'],
  },
]

export const demoTeamChallenges: DemoTeamChallenge[] = [
  {
    id: 'team-categories',
    title: 'Many kinds, one guide',
    description: 'Discover four different waste categories through simulated scans.',
    activityType: 'scan',
    target: 4,
    uniqueValues: true,
    rewardPreview: 'Team field-guide badge preview',
  },
  {
    id: 'team-encounters',
    title: 'Meet the virtual wild',
    description: 'Complete three fictional monster encounters as a squad.',
    activityType: 'encounter',
    target: 3,
    uniqueValues: false,
    rewardPreview: 'Co-op encounter emblem preview',
  },
  {
    id: 'team-exploration',
    title: 'Across the demo map',
    description: 'Read field notes at three different fictional markers.',
    activityType: 'explore',
    target: 3,
    uniqueValues: true,
    rewardPreview: 'Demo trailblazer badge preview',
  },
  {
    id: 'team-learning',
    title: 'Learn together',
    description: 'Answer educational challenges on three different topics.',
    activityType: 'lesson',
    target: 3,
    uniqueValues: true,
    rewardPreview: 'Shared learning badge preview',
  },
  {
    id: 'team-awareness',
    title: 'Virtual cleanup awareness',
    description: 'Complete the responsible-disposal learning challenge. No physical cleanup.',
    activityType: 'lesson',
    activityValue: 'responsible-disposal',
    target: 1,
    uniqueValues: true,
    rewardPreview: 'Safety-first badge preview',
  },
]

export const demoWeeklyXp: Record<string, number> = {
  'canopy-scout': 380,
  'moss-byte': 320,
  'sun-trail': 270,
  'fern-runner': 200,
}

export function createInitialDemoMultiplayerState(): DemoMultiplayerState {
  return {
    teams: demoTeams.map((team) => ({ ...team, memberIds: [...team.memberIds] })),
    activeTeamId: null,
    teamJoinedAt: null,
    friends: [],
    incomingFriendRequests: ['moss-byte'],
    outgoingFriendRequests: [],
    teamInvites: [{ teamId: 'canopy-crew', fromPlayerId: 'canopy-scout' }],
    raidJoinedAt: null,
    raidRewardClaimed: false,
    notifications: [
      {
        id: 'demo-raid-announcement',
        category: 'raid',
        message: 'Trash Titan demo raid is open. This event has no live participants.',
        read: false,
        createdAt: Date.now(),
      },
      {
        id: 'demo-team-invite',
        category: 'team',
        message: 'Canopy Scout sent a simulated invitation to Canopy Crew.',
        read: false,
        createdAt: Date.now(),
      },
      {
        id: 'demo-friend-request',
        category: 'friend',
        message: 'MossByte sent a simulated friend request.',
        read: false,
        createdAt: Date.now(),
      },
    ],
  }
}

export function createDemoNotification(
  category: DemoNotificationCategory,
  message: string,
): DemoNotification {
  return {
    id: `demo-notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    category,
    message,
    read: false,
    createdAt: Date.now(),
  }
}

export function getDemoTeamChallengeProgress(
  challenge: DemoTeamChallenge,
  activities: MissionActivity[],
  since = 0,
): number {
  const matching = activities.filter((activity) => (
    activity.type === challenge.activityType
    && activity.occurredAt >= since
    && (challenge.activityValue === undefined || activity.value === challenge.activityValue)
  ))
  const count = challenge.uniqueValues
    ? new Set(matching.map((activity) => activity.value)).size
    : matching.length
  return Math.min(count, challenge.target)
}

export function getStartOfCurrentWeek(date = new Date()): number {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  return start.getTime()
}

export function getDemoWeeklyXp(events: DemoXpEvent[], date = new Date()): number {
  const weekStart = getStartOfCurrentWeek(date)
  return events
    .filter((event) => event.occurredAt >= weekStart)
    .reduce((total, event) => total + event.amount, 0)
}
