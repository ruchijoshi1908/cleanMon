import type {
  DemoHotspot,
  DemoMapMonster,
  DemoPlayer,
  DemoRestoredZone,
  LeaderboardEntry,
  MapCoordinates,
  Monster,
} from '../types/game'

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
  { id: 'toxigon', name: 'Toxigon', category: 'Suspected hazardous waste', stage: 'Mutant', status: 'Undiscovered', description: 'A cautionary cloud. Remote-report only; never approach or handle.', color: 'hazard' },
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

export const demoMapCenter: MapCoordinates = [-0.1276, 51.5072]

export const demoMapHotspots: DemoHotspot[] = [
  {
    id: 'willowglass-plastic',
    name: 'Willowglass Verge',
    wasteCategory: 'Plastic waste',
    severity: 'Low',
    severityLevel: 'newly-reported',
    monsterId: 'plastigon',
    status: 'Newly reported · demo',
    coordinates: [-0.135, 51.511],
  },
  {
    id: 'fernmarket-organic',
    name: 'Fernmarket Corner',
    wasteCategory: 'Organic waste',
    severity: 'Moderate',
    severityLevel: 'confirmed',
    monsterId: 'rotzilla',
    status: 'Confirmed · demo',
    coordinates: [-0.119, 51.509],
  },
  {
    id: 'stillwater-hazard',
    name: 'Stillwater Notice',
    wasteCategory: 'Suspected hazardous waste',
    severity: 'High',
    severityLevel: 'severe',
    monsterId: 'toxigon',
    status: 'Remote report only · demo',
    coordinates: [-0.131, 51.502],
  },
  {
    id: 'old-rail-raid',
    name: 'Old Rail Yard',
    wasteCategory: 'Multiplayer raid encounter',
    severity: 'Raid',
    severityLevel: 'raid-boss',
    monsterId: 'trash-titan',
    status: 'Raid encounter · demo',
    coordinates: [-0.116, 51.514],
  },
]

export const demoMapMonsters: DemoMapMonster[] = [
  { monsterId: 'plastigon', coordinates: [-0.141, 51.505] },
  { monsterId: 'rotzilla', coordinates: [-0.122, 51.499] },
  { monsterId: 'electrox', coordinates: [-0.11, 51.506] },
  { monsterId: 'rubblehorn', coordinates: [-0.14, 51.516] },
  { monsterId: 'toxigon', coordinates: [-0.108, 51.516] },
  { monsterId: 'trash-titan', coordinates: [-0.126, 51.52] },
]

export const demoRestoredZones: DemoRestoredZone[] = [
  {
    id: 'fernlight-pocket',
    name: 'Fernlight Pocket',
    restorationMessage: 'This demo patch is marked thriving after a community restoration.',
    status: 'Cleanup verified · demo',
    coordinates: [-0.104, 51.511],
  },
  {
    id: 'mossway-green',
    name: 'Mossway Green',
    restorationMessage: 'A once-overlooked corner, now shown as a restored demo zone.',
    status: 'Cleanup verified · demo',
    coordinates: [-0.146, 51.498],
  },
]

export const demoMapMissions = [
  { id: 'map-canopy', title: 'Map the canopy', detail: 'Find two green markers', reward: 80, progress: 1, total: 2 },
  { id: 'field-guide', title: 'Know your wild', detail: 'Open three field notes', reward: 100, progress: 1, total: 3 },
  { id: 'safe-report', title: 'Keep a safe distance', detail: 'Review the remote-report safety note', reward: 60, progress: 0, total: 1 },
]
