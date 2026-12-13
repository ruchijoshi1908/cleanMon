import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Crosshair,
  MapPinned,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { DEMO_CAPTURE_XP, type CaptureReward } from '../store/gameProgress'
import { useGameProgress } from '../store/useGameProgress'
import type { Monster } from '../types/game'

type EncounterMode = 'briefing' | 'challenge' | 'success' | 'failed' | 'remote'

const REQUIRED_HITS = 3
const MAX_MISSES = 5

interface EncounterPageProps {
  monsterId: string
  onBack: () => void
  onViewCollection: () => void
  onReturnToMap: () => void
}

function getThreatLevel(monster: Monster) {
  if (monster.id === 'toxigon') return 'SEVERE · REMOTE ONLY'
  if (monster.id === 'trash-titan') return 'RAID BOSS'
  if (monster.id === 'electrox') return 'MODERATE'
  return 'LOW'
}

export function EncounterPage({ monsterId, onBack, onViewCollection, onReturnToMap }: EncounterPageProps) {
  const { monsters, registerDemoCapture } = useGameProgress()
  const monster = monsters.find((entry) => entry.id === monsterId)
  const isRemoteOnly = monster?.id === 'toxigon'
  const [mode, setMode] = useState<EncounterMode>(isRemoteOnly ? 'remote' : 'briefing')
  const [targetPosition, setTargetPosition] = useState(0)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [feedback, setFeedback] = useState('Press when the moving signal enters the green zone.')
  const [reward, setReward] = useState<CaptureReward | null>(null)

  useEffect(() => {
    if (mode !== 'challenge') return

    const startedAt = performance.now()
    const timer = window.setInterval(() => {
      const progress = ((performance.now() - startedAt) % 2400) / 2400
      const position = progress < 0.5 ? progress * 2 : 2 - progress * 2
      setTargetPosition(position * 100)
    }, 32)

    return () => window.clearInterval(timer)
  }, [mode])

  if (!monster) {
    return (
      <div className="game-page encounter-page">
        <Button onClick={onBack} variant="quiet"><ArrowLeft size={15} /> Back</Button>
        <div className="encounter-missing"><CircleHelp size={24} /><strong>That demo encounter is unavailable.</strong></div>
      </div>
    )
  }

  function beginChallenge() {
    setHits(0)
    setMisses(0)
    setTargetPosition(0)
    setReward(null)
    setFeedback('Press when the moving signal enters the green zone.')
    setMode('challenge')
  }

  function attemptCapture() {
    if (!monster) return
    const inTargetZone = targetPosition >= 37 && targetPosition <= 63
    if (inTargetZone) {
      const nextHits = hits + 1
      setHits(nextHits)
      setFeedback(nextHits >= REQUIRED_HITS ? 'Perfect timing! Encounter secured.' : 'Nice timing! Lock another signal.')
      if (nextHits >= REQUIRED_HITS) {
        setReward(registerDemoCapture(monster.id))
        setMode('success')
      }
      return
    }

    const nextMisses = misses + 1
    setMisses(nextMisses)
    setFeedback(nextMisses >= MAX_MISSES ? 'The signal slipped away this time.' : 'Just missed! Watch the signal and try again.')
    if (nextMisses >= MAX_MISSES) setMode('failed')
  }

  return (
    <div className="game-page encounter-page">
      <DemoNotice />
      <div className="encounter-topline">
        <Button onClick={onBack} variant="quiet" className="encounter-back"><ArrowLeft size={15} /> Back</Button>
        <span className="encounter-demo-chip"><Sparkles size={12} /> SIMULATED ENCOUNTER</span>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'success' ? (
          <motion.section
            className="encounter-result encounter-result--success"
            key="success"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
          >
            <SuccessScene monster={monster} reward={reward} />
            <div className="capture-result-actions">
              <Button onClick={onViewCollection}><Sparkles size={16} /> View collection</Button>
              <Button onClick={onReturnToMap} variant="secondary"><MapPinned size={16} /> Return to map</Button>
            </div>
            <p className="capture-safety-note">Virtual capture only. This does not mean real-world waste has been cleaned or a report has been resolved.</p>
          </motion.section>
        ) : mode === 'failed' ? (
          <motion.section
            className="encounter-result encounter-result--failed"
            key="failed"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <span className="failure-icon"><RotateCcw size={23} /></span>
            <p className="game-kicker">SIGNAL LOST · DEMO</p>
            <h1>Almost had it, <span>Ranger.</span></h1>
            <p className="encounter-result-copy">{monster.name} is still out there. No collection items were lost—take a breath and try the timing challenge again.</p>
            <div className="failed-monster-preview"><MonsterSprite variant={monster.color} /><strong>{monster.name}</strong><span>Encounter still available</span></div>
            <div className="capture-result-actions">
              <Button onClick={beginChallenge}><RotateCcw size={15} /> Try again</Button>
              <Button onClick={onBack} variant="secondary"><ArrowLeft size={15} /> Leave encounter</Button>
            </div>
          </motion.section>
        ) : (
          <motion.div
            className="encounter-content"
            key={mode === 'challenge' ? 'challenge' : isRemoteOnly ? 'remote' : 'briefing'}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <header className="encounter-heading">
              <p className="game-kicker"><span className="live-dot" /> FIELD ENCOUNTER · FICTIONAL DEMO</p>
              <h1>A new <span>encounter.</span></h1>
              <p className="game-subtitle">A virtual game scene only. Keep a safe distance from real-world waste.</p>
            </header>

            <section className={`encounter-card ${mode === 'challenge' ? 'encounter-card--challenge' : ''}`}>
              <div className="encounter-art-panel">
                <span className="encounter-art-orbit encounter-art-orbit--one" />
                <span className="encounter-art-orbit encounter-art-orbit--two" />
                <span className="encounter-art-sigil"><Sparkles size={15} /></span>
                <MonsterSprite variant={monster.color} large />
                <span className="encounter-art-caption">FIELD GUIDE · NO. {String(monsters.indexOf(monster) + 1).padStart(2, '0')}</span>
                {monster.id === 'trash-titan' && <span className="raid-boss-banner"><Zap size={12} /> DEMO RAID BOSS</span>}
              </div>

              <div className="encounter-details">
                <div className="encounter-name-row">
                  <div>
                    <span className="encounter-category">{monster.category}</span>
                    <h2>{monster.name}</h2>
                  </div>
                  <span className="encounter-tags">
                    <span className={`monster-rarity monster-rarity--${monster.rarity.toLowerCase()}`}>{monster.rarity}</span>
                    <span className={`encounter-stage encounter-stage--${monster.stage.toLowerCase().replace(' ', '-')}`}>{monster.stage}</span>
                  </span>
                </div>

                <dl className="encounter-facts">
                  <div><dt>Threat level</dt><dd className={isRemoteOnly ? 'threat-remote' : ''}>{getThreatLevel(monster)}</dd></div>
                  <div><dt>Encounter status</dt><dd>{mode === 'challenge' ? 'Capture challenge active' : isRemoteOnly ? 'Remote observation only' : 'Ready · Demo encounter'}</dd></div>
                </dl>
                <p className="encounter-description">{monster.description}</p>

                {isRemoteOnly ? (
                  <div className="remote-only-panel" role="note">
                    <ShieldAlert size={20} />
                    <span><strong>Remote-report only</strong><small>Never approach, touch, or handle suspected hazardous waste. This fictional encounter has no capture challenge or cleanup action.</small></span>
                  </div>
                ) : mode === 'challenge' ? (
                  <CaptureChallenge
                    targetPosition={targetPosition}
                    hits={hits}
                    misses={misses}
                    feedback={feedback}
                    onAttempt={attemptCapture}
                    onCancel={() => setMode('briefing')}
                  />
                ) : (
                  <div className="capture-briefing">
                    <div className="capture-briefing-title"><Crosshair size={16} /><span><strong>Lock in your timing</strong><small>Tap when the moving signal crosses the glowing zone.</small></span></div>
                    <div className="capture-briefing-stats"><span><Target size={13} /> {REQUIRED_HITS} hits to capture</span><span><Zap size={13} /> +{DEMO_CAPTURE_XP} demo XP</span></div>
                    <Button className="start-capture-button" onClick={beginChallenge}><Crosshair size={17} /> Start capture <ArrowRight size={15} /></Button>
                    <p className="virtual-capture-note">Virtual gameplay only. Capturing does not clean or resolve any real hotspot.</p>
                  </div>
                )}
              </div>
            </section>

            {isRemoteOnly && (
              <div className="remote-return-row">
                <Button onClick={onBack} variant="secondary"><ArrowLeft size={15} /> Return safely</Button>
                <span>No location or report is submitted in this demo.</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CaptureChallenge({
  targetPosition,
  hits,
  misses,
  feedback,
  onAttempt,
  onCancel,
}: {
  targetPosition: number
  hits: number
  misses: number
  feedback: string
  onAttempt: () => void
  onCancel: () => void
}) {
  return (
    <div className="capture-challenge" aria-label="Timing capture challenge">
      <div className="challenge-instructions"><Crosshair size={15} /><span><strong>Tap to lock the signal</strong><small>Land the moving marker inside the green zone three times.</small></span></div>
      <div className="challenge-score-row">
        <span className="challenge-score-label">LOCKS <strong>{hits} / {REQUIRED_HITS}</strong></span>
        <span className="challenge-score-label">MISSES <strong>{misses} / {MAX_MISSES}</strong></span>
      </div>
      <div className="timing-track" role="img" aria-label={`Moving target at ${Math.round(targetPosition)} percent; capture zone is in the center`}>
        <span className="timing-zone" />
        <motion.span className="timing-marker" animate={{ left: `${targetPosition}%` }} transition={{ duration: 0.03, ease: 'linear' }} />
      </div>
      <p className="challenge-feedback" aria-live="polite">{feedback}</p>
      <div className="challenge-progress-dots" aria-label={`${hits} of ${REQUIRED_HITS} successful locks`}>
        {Array.from({ length: REQUIRED_HITS }, (_, index) => (
          <span key={index} className={index < hits ? 'challenge-progress-dot challenge-progress-dot--complete' : 'challenge-progress-dot'}><Check size={11} /></span>
        ))}
        <span className="challenge-progress-caption">Capture sequence</span>
      </div>
      <Button className="lock-signal-button" onClick={onAttempt}><Target size={17} /> Lock signal</Button>
      <Button className="cancel-challenge-button" variant="quiet" onClick={onCancel}>Pause and return to encounter</Button>
    </div>
  )
}

function SuccessScene({
  monster,
  reward,
}: {
  monster: Monster
  reward: CaptureReward | null
}) {
  return (
    <>
      <span className="success-rays success-rays--one" />
      <span className="success-rays success-rays--two" />
      <motion.div
        className="success-monster-art"
        initial={{ scale: 0.4, rotate: -9, opacity: 0 }}
        animate={{ scale: [0.4, 1.08, 1], rotate: [-9, 3, 0], opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <MonsterSprite variant={monster.color} large />
      </motion.div>
      <span className="success-stamp"><Trophy size={14} /> ENCOUNTER COMPLETE · DEMO</span>
      <p className="game-kicker">NICE WORK, RANGER</p>
      <h1>{monster.name} <span>{reward?.addedToCollection ? 'joined your guide!' : 'captured again!'}</span></h1>
      <span className={`monster-rarity monster-rarity--${monster.rarity.toLowerCase()}`}>{monster.rarity}</span>
      <p className="encounter-result-copy">
        {reward?.addedToCollection
          ? 'A new friend is now in your field guide. Your virtual encounter changed no real-world hotspot or cleanup status.'
          : 'This friend was already in your field guide. No duplicate entry or repeat XP was added.'}
      </p>
      <div className="success-reward-card">
        <span className="success-reward-icon"><Zap size={18} /></span>
        <span>
          <small>DEMO REWARD</small>
          <strong>+{(reward?.xpReward ?? 0) + (reward?.raidRewardXp ?? 0)} XP</strong>
          {Boolean(reward?.raidRewardXp) && <small>Includes +{reward?.raidRewardXp} one-time raid XP</small>}
        </span>
        <span className="success-reward-divider" />
        <span><small>FIELD GUIDE</small><strong>{reward?.addedToCollection ? 'Added!' : 'Already found'}</strong></span>
      </div>
      {reward?.newAchievements.length ? (
        <p className="encounter-achievement-note">Achievement unlocked · {reward.newAchievements.join(', ')} · demo</p>
      ) : null}
    </>
  )
}
