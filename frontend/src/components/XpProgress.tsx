interface XpProgressProps {
  xp: number
  xpToNextLevel: number
  level: number
  compact?: boolean
}

export function XpProgress({ xp, xpToNextLevel, level, compact = false }: XpProgressProps) {
  const progress = Math.min(100, Math.round((xp / xpToNextLevel) * 100))

  return (
    <div className={`xp-progress ${compact ? 'xp-progress--compact' : ''}`}>
      <div className="xp-progress-label">
        <span>LEVEL {level} <span className="xp-rank">· FIELD RANGER</span></span>
        <span>{xp.toLocaleString()} <span className="xp-total">/ {xpToNextLevel.toLocaleString()} XP</span></span>
      </div>
      <div
        className="xp-track"
        role="progressbar"
        aria-label={`Level ${level} experience`}
        aria-valuenow={xp}
        aria-valuemin={0}
        aria-valuemax={xpToNextLevel}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      {!compact && <p className="xp-next">Earn {(xpToNextLevel - xp).toLocaleString()} XP to reach level {level + 1}</p>}
    </div>
  )
}
