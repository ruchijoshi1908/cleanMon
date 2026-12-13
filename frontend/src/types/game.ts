export type GameScreen = 'home' | 'explore' | 'scanner' | 'encounter' | 'collection' | 'leaderboard' | 'profile' | 'missions' | 'guild' | 'landing'

export type EvolutionStage = 'Spawnling' | 'Mutant' | 'Trash Titan'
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
  status: DiscoveryStatus
  description: string
  color: string
}

export interface LeaderboardEntry {
  player: DemoPlayer
  cleanupContributions: number
}

export type MapCoordinates = [longitude: number, latitude: number]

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
