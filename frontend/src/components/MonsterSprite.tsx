import { Sparkles } from 'lucide-react'

interface MonsterSpriteProps {
  variant: string
  large?: boolean
}

export function MonsterSprite({ variant, large = false }: MonsterSpriteProps) {
  return (
    <div className={`monster-scene monster-scene--${variant} ${large ? 'monster-scene--large' : ''}`} aria-hidden="true">
      <span className="monster-star monster-star--one">✦</span>
      <span className="monster-star monster-star--two"><Sparkles size={12} /></span>
      <span className="monster-creature">
        <span className="monster-horn" />
        <span className="monster-ear monster-ear--left" />
        <span className="monster-ear monster-ear--right" />
        <span className="monster-eye monster-eye--left" />
        <span className="monster-eye monster-eye--right" />
        <span className="monster-smile" />
        <span className="monster-belly" />
        <span className="monster-spot monster-spot--one" />
        <span className="monster-spot monster-spot--two" />
      </span>
      <span className="monster-ground" />
    </div>
  )
}
