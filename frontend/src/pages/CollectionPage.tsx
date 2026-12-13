import { motion } from 'framer-motion'
import { ArrowUpRight, CircleHelp, Leaf, Sparkles } from 'lucide-react'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { useGameProgress } from '../store/useGameProgress'
import type { Monster } from '../types/game'

export function CollectionPage() {
  const { monsters, capturedMonsterIds } = useGameProgress()
  const discoveredCount = monsters.filter((monster) => monster.status === 'Discovered').length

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
            key={monster.id}
          />
        ))}
      </div>
      <div className="field-guide-note"><Leaf size={16} /><span><strong>Field note:</strong> If you spot suspected hazardous waste, observe from a safe distance. Never handle it.</span></div>
      <p className="screen-footnote">Original CleanMon GO creature designs. All collection and discovery states are simulated demo data.</p>
    </div>
  )
}

function MonsterCard({ monster, index, captured }: { monster: Monster; index: number; captured: boolean }) {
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
      </div>
    </motion.article>
  )
}
