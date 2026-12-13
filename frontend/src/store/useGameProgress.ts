import { useContext } from 'react'
import { GameProgressContext } from './gameProgress'

export function useGameProgress() {
  const value = useContext(GameProgressContext)
  if (!value) {
    throw new Error('useGameProgress must be used within GameProgressProvider')
  }
  return value
}
