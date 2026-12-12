import type { DemoPlayer, LeaderboardEntry, Monster } from '../types/game'

export const demoPlayer: DemoPlayer = {
  id: 'demo-ranger',
  username: 'Demo Ranger',
  level: 8,
  xp: 640,
  xpToNextLevel: 1000,
  monstersDiscovered: 12,
  successfulCaptures: 9,
  cleanupContributions: 7,
  avatar: 'ranger',
  badges: ['First Footsteps', 'Trail Tender', 'Canopy Keeper', 'Curious Spirit'],
}

export const demoMissions = [
  { id: 'walk', title: 'Take the scenic route', detail: 'Explore a nearby trail', reward: 120, progress: 1, total: 3, icon: 'compass' },
  { id: 'notice', title: 'Notice the little things', detail: 'Discover a new waste type', reward: 90, progress: 0, total: 1, icon: 'sparkles' },
  { id: 'restore', title: 'Leave it brighter', detail: 'Log a cleanup contribution', reward: 150, progress: 0, total: 1, icon: 'leaf' },
]

export const demoAchievements = [
  { id: 'first-steps', name: 'First Footsteps', detail: 'Your first expedition', icon: 'footprints' },
  { id: 'trail-tender', name: 'Trail Tender', detail: 'A little care goes far', icon: 'sprout' },
  { id: 'canopy-keeper', name: 'Canopy Keeper', detail: 'Guardian of green spaces', icon: 'trees' },
]

export const demoMonsters: Monster[] = [
  { id: 'plastigon', name: 'Plastigon', category: 'Plastic waste', stage: 'Mutant', status: 'Discovered', description: 'A crinkly wanderer with a bottle-cap crest.', color: 'plastic' },
  { id: 'rotzilla', name: 'Rotzilla', category: 'Organic waste', stage: 'Spawnling', status: 'Discovered', description: 'A compost-loving sprout with a mighty appetite.', color: 'organic' },
  { id: 'electrox', name: 'Electrox', category: 'Electronic waste', stage: 'Mutant', status: 'Nearby', description: 'A curious little current looking for a new circuit.', color: 'electronic' },
  { id: 'rubblehorn', name: 'Rubblehorn', category: 'Construction waste', stage: 'Spawnling', status: 'Undiscovered', description: 'A stone-backed explorer with a sturdy horn.', color: 'construction' },
  { id: 'toxigon', name: 'Toxigon', category: 'Suspected hazardous waste', stage: 'Mutant', status: 'Undiscovered', description: 'A cautionary cloud. Observe from a safe distance.', color: 'hazard' },
  { id: 'trash-titan', name: 'Trash Titan', category: 'Multiplayer raid boss', stage: 'Trash Titan', status: 'Raid encounter', description: 'A legendary challenge for a whole crew of rangers.', color: 'titan' },
]

function makeDemoPlayer(
  id: string,
  username: string,
  level: number,
  xp: number,
  cleanupContributions: number,
  avatar: DemoPlayer['avatar'],
): DemoPlayer {
  return {
    id,
    username,
    level,
    xp,
    xpToNextLevel: 1000,
    monstersDiscovered: 0,
    successfulCaptures: 0,
    cleanupContributions,
    avatar,
    badges: [],
  }
}

export const demoLeaderboard: LeaderboardEntry[] = [
  { player: makeDemoPlayer('canopy-scout', 'Canopy Scout', 11, 940, 14, 'fern'), cleanupContributions: 14 },
  { player: makeDemoPlayer('demo-ranger', 'Demo Ranger', 8, 640, 7, 'ranger'), cleanupContributions: 7 },
  { player: makeDemoPlayer('moss-byte', 'MossByte', 7, 510, 6, 'moss'), cleanupContributions: 6 },
  { player: makeDemoPlayer('sun-trail', 'Suntrail', 6, 380, 4, 'sun'), cleanupContributions: 4 },
  { player: makeDemoPlayer('fern-runner', 'Fern Runner', 5, 210, 3, 'fern'), cleanupContributions: 3 },
]

export const demoHotspot = {
  name: 'Willowglass Grove',
  distance: 'Demo location · distance not tracked',
  signal: '3 demo sightings',
}
