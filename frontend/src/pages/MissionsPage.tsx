import { useState } from 'react'
import { BookOpen, Check, CircleHelp, Compass, Leaf, ShieldAlert, Sparkles, Target, Trophy, Zap } from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { useGameProgress } from '../store/useGameProgress'
import {
  demoMissions,
  getMissionPeriodKey,
  getMissionProgress,
  type DemoMission,
} from '../services/missionsDemo'
import './Missions.css'

type MissionFilter = 'all' | 'active' | 'completed'

const lessons = [
  {
    id: 'segregation',
    topic: 'Waste segregation',
    question: 'Why do communities separate different waste streams?',
    options: ['To help suitable materials reach the right local processing stream', 'To make every material safe to handle', 'Because all separated items can be recycled'],
    answer: 0,
    explanation: 'Separating waste can help local services route materials appropriately. Accepted items and rules vary by location.',
  },
  {
    id: 'plastic',
    topic: 'Plastic waste',
    question: 'What is a useful first step when learning about plastic recycling?',
    options: ['Check the local service rules for accepted items', 'Assume every plastic item is accepted', 'Put unknown items in any recycling bin'],
    answer: 0,
    explanation: 'Plastic types and recycling services differ. Local guidance explains what is accepted where you live.',
  },
  {
    id: 'ewaste',
    topic: 'E-waste',
    question: 'Which statement about old electronics is most responsible?',
    options: ['Use an approved local collection or take-back service', 'Put every device in household recycling', 'Open devices to sort their parts yourself'],
    answer: 0,
    explanation: 'Electronics may need dedicated collection. Use official local or manufacturer take-back guidance; do not dismantle devices.',
  },
  {
    id: 'organic',
    topic: 'Organic waste',
    question: 'Which is a good way to learn what belongs in a local organics service?',
    options: ['Consult the service provider’s accepted-items list', 'Assume every natural material is accepted', 'Mix it with any nearby waste stream'],
    answer: 0,
    explanation: 'Organics programs have different accepted materials. Follow the local service’s current guidance.',
  },
  {
    id: 'construction',
    topic: 'Construction waste',
    question: 'What should someone do before arranging disposal of renovation leftovers?',
    options: ['Check an authorized local facility or service for requirements', 'Leave materials at an unmarked site', 'Sort unknown materials by handling them'],
    answer: 0,
    explanation: 'Construction materials and disposal rules vary. Ask an authorized local service about accepted materials and safe arrangements.',
  },
  {
    id: 'responsible-disposal',
    topic: 'Responsible disposal',
    question: 'You notice unknown or potentially hazardous material in a public place. What is the safe choice?',
    options: ['Keep your distance and use the appropriate local reporting channel', 'Move it somewhere else', 'Inspect it closely before deciding'],
    answer: 0,
    explanation: 'Never approach or handle unknown or hazardous material. Keep a safe distance and follow official local reporting guidance.',
  },
]

const categoryIcons = {
  Exploration: Compass,
  Scanner: Sparkles,
  Encounter: Target,
  'Civic responsibility': ShieldAlert,
  Education: BookOpen,
} as const

export function MissionsPage() {
  const {
    player,
    missionActivities,
    missionClaimedIds,
    missionNotice,
    recordDemoMissionActivity,
    claimDemoMissionReward,
    dismissMissionNotice,
  } = useGameProgress()
  const [filter, setFilter] = useState<MissionFilter>('all')
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0].id)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)

  const dailyMissions = demoMissions.filter((mission) => mission.scope === 'daily')
  const weeklyMissions = demoMissions.filter((mission) => mission.scope === 'weekly')
  const dailyComplete = dailyMissions.filter((mission) => isComplete(mission)).length
  const weeklyComplete = weeklyMissions.filter((mission) => isComplete(mission)).length
  const activeCount = demoMissions.filter((mission) => !isComplete(mission)).length
  const completedCount = demoMissions.length - activeCount
  const selectedLesson = lessons.find((lesson) => lesson.id === selectedLessonId) ?? lessons[0]

  const visibleMissions = demoMissions.filter((mission) => {
    if (filter === 'active') return !isComplete(mission)
    if (filter === 'completed') return isComplete(mission)
    return true
  })

  function isComplete(mission: DemoMission) {
    return getMissionProgress(mission, missionActivities) >= mission.target
  }

  function isClaimed(mission: DemoMission) {
    return missionClaimedIds.includes(getMissionPeriodKey(mission))
  }

  function answerLesson(answer: number) {
    if (selectedAnswer !== null) return
    setSelectedAnswer(answer)
    recordDemoMissionActivity('lesson', selectedLesson.id)
  }

  function claimReward(mission: DemoMission) {
    claimDemoMissionReward(mission.id)
  }

  const dailyPercent = Math.round((dailyComplete / dailyMissions.length) * 100)
  const weeklyPercent = Math.round((weeklyComplete / weeklyMissions.length) * 100)
  const completedLesson = selectedAnswer !== null

  return (
    <div className="game-page missions-page">
      <DemoNotice />
      <header className="missions-heading">
        <div>
          <p className="game-kicker"><span className="live-dot" /> FIELD JOURNAL · SIMULATED MISSIONS</p>
          <h1>Small steps, <span>big impact.</span></h1>
          <p className="game-subtitle">Complete fictional game activities and short learning challenges. No real-world cleanup is performed.</p>
        </div>
        <div className="missions-xp"><Zap size={16} /><span><small>DEMO RANGER XP</small><strong>{player.xp.toLocaleString()} XP</strong></span></div>
      </header>

      {missionNotice && (
        <div className="mission-notification" role="status" aria-live="polite">
          <Trophy size={16} />
          <span>{missionNotice}</span>
          <button type="button" onClick={dismissMissionNotice} aria-label="Dismiss mission notification">×</button>
        </div>
      )}

      <section className="mission-period-grid" aria-label="Mission period progress">
        <PeriodCard
          title="Daily challenges"
          subtitle="Resets each calendar day"
          progress={dailyComplete}
          total={dailyMissions.length}
          percent={dailyPercent}
          remaining={dailyMissions.filter((mission) => !isComplete(mission)).map((mission) => mission.title)}
          rewardTotal={dailyMissions.reduce((total, mission) => total + mission.rewardXp, 0)}
          scope="DAILY · SIMULATED"
        />
        <PeriodCard
          title="Weekly challenges"
          subtitle="Resets each Monday"
          progress={weeklyComplete}
          total={weeklyMissions.length}
          percent={weeklyPercent}
          remaining={weeklyMissions.filter((mission) => !isComplete(mission)).map((mission) => mission.title)}
          rewardTotal={weeklyMissions.reduce((total, mission) => total + mission.rewardXp, 0)}
          scope="WEEKLY · SIMULATED"
        />
      </section>

      <section className="education-panel" aria-labelledby="education-heading">
        <div className="education-heading">
          <span className="missions-heading-icon"><BookOpen size={17} /></span>
          <div><p>LEARN WHILE YOU PLAY</p><h2 id="education-heading">Waste-awareness challenge</h2></div>
          <span className="simulated-pill">EDUCATIONAL · DEMO</span>
        </div>
        <p className="education-intro">Choose a topic, answer a quick question, and read why. This is general learning—not handling or disposal instructions.</p>
        <div className="lesson-topic-list" aria-label="Challenge topics">
          {lessons.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              className={selectedLessonId === lesson.id ? 'lesson-topic lesson-topic--selected' : 'lesson-topic'}
              onClick={() => {
                setSelectedLessonId(lesson.id)
                setSelectedAnswer(null)
              }}
            >
              {lesson.topic}
            </button>
          ))}
        </div>
        <div className="lesson-question">
          <p><CircleHelp size={15} /> {selectedLesson.question}</p>
          <div className="lesson-answer-list">
            {selectedLesson.options.map((option, index) => (
              <button
                type="button"
                key={option}
                className={`lesson-answer${selectedAnswer === index ? ' lesson-answer--selected' : ''}${completedLesson && index === selectedLesson.answer ? ' lesson-answer--correct' : ''}${selectedAnswer === index && index !== selectedLesson.answer ? ' lesson-answer--incorrect' : ''}`}
                disabled={completedLesson}
                onClick={() => answerLesson(index)}
              >
                <span>{String.fromCharCode(65 + index)}</span>{option}
              </button>
            ))}
          </div>
          {completedLesson && (
            <div className={`lesson-explanation ${selectedAnswer === selectedLesson.answer ? 'lesson-explanation--correct' : ''}`} role="status">
              <strong>{selectedAnswer === selectedLesson.answer ? 'Correct!' : 'Good try—here is the key idea.'}</strong>
              <span>{selectedLesson.explanation}</span>
            </div>
          )}
        </div>
      </section>

      <section className="missions-library" aria-labelledby="missions-library-heading">
        <div className="missions-library-heading">
          <div>
            <p className="game-kicker">YOUR OBJECTIVES</p>
            <h2 id="missions-library-heading">Mission board</h2>
          </div>
          <div className="mission-filters" aria-label="Filter missions">
            <FilterButton label={`All ${demoMissions.length}`} value="all" active={filter} onSelect={setFilter} />
            <FilterButton label={`Active ${activeCount}`} value="active" active={filter} onSelect={setFilter} />
            <FilterButton label={`Completed ${completedCount}`} value="completed" active={filter} onSelect={setFilter} />
          </div>
        </div>
        <div className="mission-card-list">
          {visibleMissions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              progress={getMissionProgress(mission, missionActivities)}
              claimed={isClaimed(mission)}
              onClaim={() => claimReward(mission)}
            />
          ))}
          {visibleMissions.length === 0 && <p className="mission-empty-state">No missions in this view yet.</p>}
        </div>
      </section>

      <p className="missions-safety-note"><ShieldAlert size={14} /> Never touch or approach waste. Toxigon remains remote-report-only. Missions never resolve reports or mean a real hotspot was cleaned.</p>
      <p className="missions-storage-note"><Leaf size={13} /> Progress and rewards are demo-only and held in this browser session; they are not saved to a server.</p>
    </div>
  )
}

function PeriodCard({
  title,
  subtitle,
  progress,
  total,
  percent,
  remaining,
  rewardTotal,
  scope,
}: {
  title: string
  subtitle: string
  progress: number
  total: number
  percent: number
  remaining: string[]
  rewardTotal: number
  scope: string
}) {
  return (
    <article className="mission-period-card">
      <div className="mission-period-top"><span><Target size={15} /> {scope}</span><strong>{progress}/{total}</strong></div>
      <h2>{title}</h2>
      <p>{subtitle}</p>
      <div className="mission-progress-track" role="progressbar" aria-label={`${title} progress`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={total}>
        <i style={{ width: `${percent}%` }} />
      </div>
      <div className="mission-period-footer">
        <span>{remaining.length ? `${remaining.length} objectives remaining` : 'All objectives complete'}</span>
        <span>Up to {rewardTotal} demo XP</span>
      </div>
      <p className="mission-remaining-list">{remaining.length ? remaining.join(' · ') : 'Visit the mission board to claim earned rewards.'}</p>
    </article>
  )
}

function MissionCard({
  mission,
  progress,
  claimed,
  onClaim,
}: {
  mission: DemoMission
  progress: number
  claimed: boolean
  onClaim: () => void
}) {
  const CategoryIcon = categoryIcons[mission.category]
  const complete = progress >= mission.target
  const percent = Math.round((progress / mission.target) * 100)
  const status = claimed ? 'Reward claimed' : complete ? 'Complete · reward ready' : 'In progress'

  return (
    <article className={`mission-board-card${complete ? ' mission-board-card--complete' : ''}`}>
      <span className="mission-board-icon"><CategoryIcon size={17} /></span>
      <div className="mission-board-main">
        <div className="mission-board-title-row">
          <span className="mission-scope-label">{mission.scope} mission</span>
          <span className={`mission-status${complete ? ' mission-status--complete' : ''}`}><Check size={12} /> {status}</span>
        </div>
        <h3>{mission.title}</h3>
        <p>{mission.description}</p>
        <div className="mission-meta"><span>{mission.category}</span><span>{mission.difficulty}</span></div>
        <div className="mission-progress-track" role="progressbar" aria-label={`${mission.title} progress`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={mission.target}>
          <i style={{ width: `${percent}%` }} />
        </div>
        <span className="mission-objective-count">{progress} / {mission.target} objective{mission.target === 1 ? '' : 's'}</span>
      </div>
      <div className="mission-board-reward">
        <span><Zap size={13} /> {mission.rewardXp} XP</span>
        {claimed ? (
          <span className="mission-claimed-label"><Check size={13} /> Claimed</span>
        ) : (
          <Button className="mission-claim-button" disabled={!complete} onClick={onClaim}>
            {complete ? 'Claim reward' : 'In progress'}
          </Button>
        )}
      </div>
    </article>
  )
}

function FilterButton({
  label,
  value,
  active,
  onSelect,
}: {
  label: string
  value: MissionFilter
  active: MissionFilter
  onSelect: (filter: MissionFilter) => void
}) {
  return (
    <button
      type="button"
      className={value === active ? 'mission-filter mission-filter--active' : 'mission-filter'}
      aria-pressed={value === active}
      onClick={() => onSelect(value)}
    >
      {label}
    </button>
  )
}
