import type { EvolutionStage, Monster } from '../types/game'
import type { MissionActivity } from './missionsDemo'

export interface MonsterEvolutionProgress {
  nextStage: EvolutionStage | null
  progress: number
  target: number
  captureProgress: number
  captureTarget: number
  scanProgress: number
  scanTarget: number
  canEvolve: boolean
  unavailableReason: string | null
}

const evolutionRequirements: Record<'Spawnling' | 'Mutant', { captures: number; scans: number }> = {
  Spawnling: { captures: 1, scans: 1 },
  Mutant: { captures: 2, scans: 1 },
}

export function getMonsterEvolutionProgress(
  monster: Monster,
  activities: MissionActivity[],
  activityStartIndex = 0,
): MonsterEvolutionProgress {
  if (monster.id === 'toxigon') {
    return {
      nextStage: null,
      progress: 0,
      target: 0,
      captureProgress: 0,
      captureTarget: 0,
      scanProgress: 0,
      scanTarget: 0,
      canEvolve: false,
      unavailableReason: 'Remote-report only. Toxigon has no capture or evolution activities.',
    }
  }
  if (monster.stage === 'Trash Titan') {
    return {
      nextStage: null,
      progress: 0,
      target: 0,
      captureProgress: 0,
      captureTarget: 0,
      scanProgress: 0,
      scanTarget: 0,
      canEvolve: false,
      unavailableReason: 'This monster is already at the final evolution stage.',
    }
  }

  const requirements = evolutionRequirements[monster.stage]
  const eligibleActivities = activities.slice(Math.max(0, Math.min(activityStartIndex, activities.length)))
  const captures = eligibleActivities.filter(
    (activity) => activity.type === 'encounter' && activity.value === monster.id,
  ).length
  const scans = eligibleActivities.filter(
    (activity) => activity.type === 'scan' && activity.value === monster.category,
  ).length
  const captureProgress = Math.min(captures, requirements.captures)
  const scanProgress = Math.min(scans, requirements.scans)
  const target = requirements.captures + requirements.scans
  const progress = captureProgress + scanProgress

  return {
    nextStage: monster.stage === 'Spawnling' ? 'Mutant' : 'Trash Titan',
    progress,
    target,
    captureProgress,
    captureTarget: requirements.captures,
    scanProgress,
    scanTarget: requirements.scans,
    canEvolve: captureProgress >= requirements.captures && scanProgress >= requirements.scans,
    unavailableReason: null,
  }
}
