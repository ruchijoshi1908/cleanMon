export type GameScreen = 'home' | 'explore' | 'collection' | 'leaderboard' | 'profile' | 'landing'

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
