import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, BadgeCheck, CircleHelp, Leaf, Sparkles, Zap } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { getMonsterEvolutionProgress } from '../services/evolutionDemo'
import { useGameProgress } from '../store/useGameProgress'
import type { Monster } from '../types/game'

export function CollectionPage() {
  const {
    monsters,
    capturedMonsterIds,
    missionActivities,
    evolutionActivityStarts,
    evolveDemoMonster,
  } = useGameProgress()
  const [evolutionResult, setEvolutionResult] = useState<{ name: string; color: string; stage: string; rewardXp: number } | null>(null)
  const [evolutionError, setEvolutionError] = useState('')
  const discoveredCount = monsters.filter((monster) => monster.status === 'Discovered').length

  function evolveMonster(monster: Monster) {
    const result = evolveDemoMonster(monster.id)
    if (!result.evolved) {
      setEvolutionError(result.reason)
      return
    }
    setEvolutionError('')
    setEvolutionResult({
      name: monster.name,
      color: monster.color,
      stage: result.nextStage,
      rewardXp: result.rewardXp,
    })
  }

  return (
    <div className="game-page">
      <DemoNotice />
      <div className="page-title-row">
        <div><p className="game-kicker">YOUR FIELD GUIDE</p><h1>Wild things, <span>wonderful.</span></h1><p className="game-subtitle">Meet the unusual little guardians of a greener world.</p></div>
        <div className="collection-count"><Sparkles size={17} /><strong>{discoveredCount} <small>/ {monsters.length}</small></strong><span>known so far</span></div>
      </div>
      <div className="evolution-guide">
        <span className="evolution-guide-title">EVOLUTION PATH</span>
        <span className="evolution-stage"><i className="stage-dot stage-dot--spawn" /> Spawnling</span>
        <span className="evolution-connector" />
        <span className="evolution-stage"><i className="stage-dot stage-dot--mutant" /> Mutant</span>
        <span className="evolution-connector" />
        <span className="evolution-stage"><i className="stage-dot stage-dot--titan" /> Trash Titan</span>
      </div>
      <div className="monster-grid">
        {monsters.map((monster, index) => (
          <MonsterCard
            monster={monster}
            index={index}
            captured={capturedMonsterIds.includes(monster.id)}
            activities={missionActivities}
            activityStartIndex={evolutionActivityStarts[monster.id] ?? 0}
            onEvolve={() => evolveMonster(monster)}
            key={monster.id}
          />
        ))}
      </div>
      {evolutionError && <p className="evolution-error" role="alert">{evolutionError}</p>}
      <div className="field-guide-note"><Leaf size={16} /><span><strong>Field note:</strong> If you spot suspected hazardous waste, observe from a safe distance. Never handle it.</span></div>
      <p className="screen-footnote">Original CleanMon GO creature designs. All collection and discovery states are simulated demo data.</p>
      <AnimatePresence>
        {evolutionResult && (
          <motion.div
            className="evolution-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.section
              className="evolution-success"
              role="dialog"
              aria-modal="true"
              aria-labelledby="evolution-success-title"
              initial={{ opacity: 0, scale: 0.82, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', stiffness: 230, damping: 20 }}
            >
              <span className="evolution-success-icon"><BadgeCheck size={18} /> EVOLUTION COMPLETE · DEMO</span>
              <motion.div
                className="evolution-success-art"
                initial={{ scale: 0.4, rotate: -10 }}
                animate={{ scale: [0.4, 1.12, 1], rotate: [-10, 4, 0] }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
              >
                <MonsterSprite variant={evolutionResult.color} large />
              </motion.div>
              <p className="game-kicker">NEW FORM DISCOVERED</p>
              <h2 id="evolution-success-title">{evolutionResult.name} reached <span>{evolutionResult.stage}!</span></h2>
              <p>Evolution is a fictional game change only. It does not clean waste or change a civic report.</p>
              <div className="evolution-success-reward"><Zap size={15} /> +{evolutionResult.rewardXp} demo XP · one-time stage reward</div>
              <Button onClick={() => setEvolutionResult(null)}>Continue</Button>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MonsterCard({
  monster,
  index,
  captured,
  activities,
  activityStartIndex,
  onEvolve,
}: {
  monster: Monster
  index: number
  captured: boolean
  activities: ReturnType<typeof useGameProgress>['missionActivities']
  activityStartIndex: number
  onEvolve: () => void
}) {
  const evolution = getMonsterEvolutionProgress(monster, activities, activityStartIndex)
  const status = captured
    ? 'Captured'
    : monster.status === 'Nearby'
      ? 'Nearby'
      : monster.status === 'Raid encounter'
        ? 'Raid boss'
        : 'Locked'

  return (
    <motion.article
      className={`monster-card monster-card--${monster.color} ${captured ? 'monster-card--captured' : 'monster-card--undiscovered'}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
    >
      <div className="monster-card-art"><MonsterSprite variant={monster.color} large />
        <span className={`discovery-badge ${captured ? 'discovery-badge--found' : ''}`}>
          {captured ? <Sparkles size={11} /> : <CircleHelp size={11} />}{status}
        </span>
        <span className="monster-index">NO. 0{index + 1}</span>
      </div>
      <div className="monster-card-info">
        <div className="monster-title-row"><h2>{monster.name}</h2><ArrowUpRight size={15} /></div>
        <p>{monster.description}</p>
        <div className="monster-meta"><span>{monster.category}</span><span className={`stage-pill stage-pill--${monster.stage.toLowerCase().replace(' ', '-')}`}>{monster.stage}</span></div>
        <div className="monster-rarity-row">
          <span className={`monster-rarity monster-rarity--${monster.rarity.toLowerCase()}`}>{monster.rarity}</span>
          <span className="monster-evolution-demo">DEMO EVOLUTION</span>
        </div>
        <div className="monster-evolution">
          {evolution.nextStage ? (
            <>
              <div className="monster-evolution-heading"><strong>{monster.stage} → {evolution.nextStage}</strong><span>{evolution.progress}/{evolution.target}</span></div>
              <div
                className="monster-evolution-track"
                role="progressbar"
                aria-label={`${monster.name} evolution progress`}
                aria-valuenow={evolution.progress}
                aria-valuemin={0}
                aria-valuemax={evolution.target}
              >
                <i style={{ width: `${(evolution.progress / evolution.target) * 100}%` }} />
              </div>
              <small>{evolution.captureProgress}/{evolution.captureTarget} successful encounters · {evolution.scanProgress}/{evolution.scanTarget} matching scans</small>
              <Button variant="secondary" disabled={!evolution.canEvolve} onClick={onEvolve}>
                {evolution.canEvolve ? `Evolve · +${evolution.nextStage === 'Mutant' ? 100 : 200} XP` : 'Complete requirements'}
              </Button>
            </>
          ) : (
            <small>{evolution.unavailableReason}</small>
          )}
        </div>
      </div>
    </motion.article>
  )
}
