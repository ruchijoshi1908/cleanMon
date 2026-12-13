export type GameScreen = 'home' | 'explore' | 'scanner' | 'encounter' | 'collection' | 'leaderboard' | 'profile' | 'missions' | 'guild' | 'reports' | 'cleanup' | 'landing'

export type EvolutionStage = 'Spawnling' | 'Mutant' | 'Trash Titan'
export type MonsterRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary'
export type DiscoveryStatus = 'Discovered' | 'Nearby' | 'Undiscovered' | 'Raid encounter'

export interface DemoPlayer {
  id: string
  username: string
  level: number
  xp: number
  xpToNextLevel: number
  monstersDiscovered: number
  successfulCaptures: number
  cleanupContributions: number
  avatar: 'ranger' | 'fern' | 'moss' | 'sun'
  badges: string[]
}

export interface Monster {
  id: string
  name: string
  category: string
  stage: EvolutionStage
  rarity: MonsterRarity
  status: DiscoveryStatus
  description: string
  color: string
}

export interface LeaderboardEntry {
  player: DemoPlayer
  cleanupContributions: number
}

export type MapCoordinates = [longitude: number, latitude: number]

export const civicReportCategories = [
  'Plastic',
  'Organic',
  'E-waste',
  'Construction waste',
  'Mixed waste',
  'Suspected hazardous waste',
] as const

export type CivicReportCategory = typeof civicReportCategories[number]
export type CivicReportStatus = 'submitted' | 'acknowledged' | 'in-progress' | 'resolved'
export type CivicReportLocationSource = 'gps' | 'manual'
export type CleanupVerificationStatus = 'pending' | 'verified' | 'not-verified' | 'manual-review-required'

export interface CivicReportLocation {
  description: string
  coordinates: MapCoordinates | null
  source: CivicReportLocationSource
}

export interface CivicReportTimelineEntry {
  status: CivicReportStatus
  occurredAt: number
  message: string
}

export interface CivicReport {
  id: string
  category: CivicReportCategory
  description: string
  photoDataUrl: string | null
  location: CivicReportLocation
  submittedAt: number
  status: CivicReportStatus
  timeline: CivicReportTimelineEntry[]
  cleanupVerificationId: string | null
  cleanupVerified: boolean
}

export type CivicReportInput = Omit<
  CivicReport,
  'id' | 'submittedAt' | 'status' | 'timeline' | 'cleanupVerificationId' | 'cleanupVerified'
>

export interface CleanupVerificationTimelineEntry {
  status: CleanupVerificationStatus
  occurredAt: number
  message: string
}

export interface CleanupSubmission {
  id: string
  reportId: string
  afterPhotoDataUrl: string
  note: string
  submittedAt: number
  status: CleanupVerificationStatus
  timeline: CleanupVerificationTimelineEntry[]
}

export interface CleanupSubmissionInput {
  reportId: string
  afterPhotoDataUrl: string
  note: string
}

export type HotspotSeverity = 'newly-reported' | 'confirmed' | 'severe' | 'raid-boss'

export interface DemoHotspot {
  id: string
  name: string
  wasteCategory: string
  severity: string
  severityLevel: HotspotSeverity
  monsterId: string
  status: string
  coordinates: MapCoordinates
}

export interface DemoMapMonster {
  monsterId: string
  coordinates: MapCoordinates
}

export interface DemoRestoredZone {
  id: string
  name: string
  restorationMessage: string
  status: string
  coordinates: MapCoordinates
}

export type GameMapSelection =
  | { kind: 'hotspot'; item: DemoHotspot }
  | { kind: 'monster'; item: Monster }
  | { kind: 'restored'; item: DemoRestoredZone }
  | { kind: 'report'; item: CivicReport }
