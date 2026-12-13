import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Check,
  ChevronRight,
  Compass,
  Footprints,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  Trophy,
  UsersRound,
  Zap,
} from 'lucide-react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { PlayerAvatar } from '../components/PlayerAvatar'
import { XpProgress } from '../components/XpProgress'
import { demoHotspot } from '../store/demoGameData'
import { demoAchievementDefinitions } from '../services/achievementsDemo'
import { demoMissions, getMissionProgress } from '../services/missionsDemo'
import { useGameProgress } from '../store/useGameProgress'
import type { GameScreen } from '../types/game'

interface DashboardPageProps {
  onNavigate: (screen: GameScreen) => void
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { player, monsters, missionActivities } = useGameProgress()
  const dailyMissions = demoMissions.filter((mission) => mission.scope === 'daily').slice(0, 3)
  const recentAchievements = demoAchievementDefinitions
    .filter((achievement) => player.badges.includes(achievement.name))
    .slice(-3)
  const achievementIcons = {
    capture: Target,
    explore: Footprints,
    scan: Sparkles,
    team: UsersRound,
    raid: Swords,
    civic: ClipboardList,
    restore: Leaf,
  }

  return (
    <div className="game-page">
      <DemoNotice />
      <section className="dashboard-welcome">
        <div>
          <p className="game-kicker"><span className="live-dot" /> YOUR FIELD JOURNAL</p>
          <h1>Ready for a little <span>wild?</span></h1>
          <p className="game-subtitle">A new day, a greener world. Your next chapter starts just outside.</p>
        </div>
        <div className="welcome-date"><span>SEASON 01</span><strong>THE GREENING</strong></div>
      </section>

      <section className="dashboard-grid">
        <Card className="player-hud">
          <div className="player-hud-top">
            <PlayerAvatar avatar={player.avatar} size="large" />
            <div className="player-identity">
              <span className="player-label">YOUR DEMO RANGER</span>
              <h2>{player.username}</h2>
              <span className="player-rank"><ShieldCheck size={13} /> FIELD RANGER <span>·</span> LVL {player.level}</span>
            </div>
            <button className="icon-button hud-more" aria-label="View profile" onClick={() => onNavigate('profile')}>
              <ArrowUpRight size={17} />
            </button>
          </div>
          <XpProgress xp={player.xp} xpToNextLevel={player.xpToNextLevel} level={player.level} />
          <div className="hud-stats">
            <HudStat icon={<Sparkles size={16} />} value={player.monstersDiscovered} label="Discovered" />
            <HudStat icon={<Target size={16} />} value={player.successfulCaptures} label="Captures" />
            <HudStat icon={<Leaf size={16} />} value={player.cleanupContributions} label="Verified cleanups" />
          </div>
        </Card>

        <Card className="hotspot-card">
          <div className="card-overline"><span><MapPin size={13} /> NEARBY HOTSPOT</span><span className="simulated-pill">SIMULATED</span></div>
          <div className="hotspot-art" aria-hidden="true">
            <span className="hotspot-orbit hotspot-orbit--one" />
            <span className="hotspot-orbit hotspot-orbit--two" />
            <span className="hotspot-pin"><MapPin size={20} /></span>
            <span className="hotspot-hill hotspot-hill--back" />
            <span className="hotspot-hill hotspot-hill--front" />
            <span className="hotspot-tree">♧</span>
            <span className="hotspot-tree hotspot-tree--two">♧</span>
          </div>
          <div className="hotspot-description">
            <div><h2>{demoHotspot.name}</h2><p>{demoHotspot.distance}</p></div>
            <span className="sighting-count"><Sparkles size={13} /> {demoHotspot.signal}</span>
          </div>
          <Button className="explore-button" onClick={() => onNavigate('explore')}>
            <Compass size={17} /> Explore <ArrowRight size={16} />
          </Button>
          <p className="phase-note">Explore simulated hotspots on the map. GPS is opt-in.</p>
        </Card>
      </section>

      <div className="dashboard-columns">
        <section className="game-panel missions-panel">
          <SectionTitle kicker="TODAY'S QUESTS" title="Daily missions" icon={<Target size={17} />} action="View all" onAction={() => onNavigate('missions')} />
          <div className="mission-list">
            {dailyMissions.map((mission) => {
              const MissionIcon = mission.category === 'Exploration' ? Compass : mission.category === 'Scanner' ? Sparkles : Target
              const progress = getMissionProgress(mission, missionActivities)
              const complete = progress >= mission.target
              return (
                <div className={`mission-row ${complete ? 'mission-row--complete' : ''}`} key={mission.id}>
                  <span className={`mission-icon mission-icon--${mission.category.toLowerCase()}`}><MissionIcon size={17} /></span>
                  <div className="mission-info">
                    <strong>{mission.title}</strong>
                    <span>{mission.description}</span>
                    <span className="mission-progress-track"><i style={{ width: `${(progress / mission.target) * 100}%` }} /></span>
                  </div>
                  <span className="mission-reward"><Zap size={12} /> {mission.rewardXp} XP</span>
                  <span className="mission-count">{complete ? <Check size={14} /> : `${progress}/${mission.target}`}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="game-panel achievements-panel">
          <SectionTitle kicker="MILESTONES" title="Recent achievements" icon={<Trophy size={17} />} action="Collection" onAction={() => onNavigate('profile')} />
          <div className="achievement-list">
            {recentAchievements.map((achievement, index) => {
              const AchievementIcon = achievementIcons[achievement.icon]
              return (
                <div className="achievement-row" key={achievement.id}>
                  <span className={`achievement-medal achievement-medal--${index}`}><AchievementIcon size={18} /></span>
                  <span className="achievement-copy"><strong>{achievement.name}</strong><small>{achievement.detail}</small></span>
                  <ChevronRight size={15} />
                </div>
              )
            })}
            {!recentAchievements.length && <p className="achievement-empty">Complete demo activities to unlock badges in your profile.</p>}
          </div>
          <button className="panel-link" onClick={() => onNavigate('leaderboard')}>See the community board <ArrowUpRight size={14} /></button>
        </section>
      </div>

      <section className="quick-start">
        <div className="quick-start-copy">
          <span className="quick-icon"><Footprints size={18} /></span>
          <span><strong>Your first step is the best one.</strong><small>Explore, discover, and leave the world a little brighter.</small></span>
        </div>
        <div className="quick-start-actions">
          <Button onClick={() => onNavigate('scanner')} variant="secondary">Scan <Sparkles size={15} /></Button>
          <Button onClick={() => onNavigate('collection')} variant="secondary">Collection <ArrowUpRight size={15} /></Button>
          <Button onClick={() => onNavigate('leaderboard')} variant="secondary">Leaderboard <Trophy size={15} /></Button>
          <Button onClick={() => onNavigate('explore')}>Quick Play <ArrowRight size={16} /></Button>
        </div>
      </section>

      <section className="featured-collection">
        <div className="featured-heading">
          <div><p className="game-kicker">A FEW FRIENDS IN THE WILD</p><h2>Your field guide</h2></div>
          <button className="panel-link" onClick={() => onNavigate('collection')}>View collection <ArrowUpRight size={14} /></button>
        </div>
        <div className="mini-monster-grid">
          {monsters.slice(0, 3).map((monster) => (
            <button className="mini-monster" key={monster.id} onClick={() => onNavigate('collection')}>
              <MonsterSprite variant={monster.color} />
              <span><strong>{monster.name}</strong><small>{monster.status}</small></span>
              <ArrowUpRight size={14} />
            </button>
          ))}
        </div>
      </section>
      <p className="screen-footnote">All player levels, missions, locations, and statistics shown are simulated demo data.</p>
    </div>
  )
}

function HudStat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return <div className="hud-stat"><span>{icon}</span><strong>{value}</strong><small>{label}</small></div>
}

function SectionTitle({ kicker, title, icon, action, onAction }: { kicker: string; title: string; icon: React.ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="game-panel-heading">
      <span className="panel-heading-icon">{icon}</span>
      <div><p>{kicker}</p><h2>{title}</h2></div>
      <button className="panel-link panel-link--heading" onClick={onAction}>{action} <ArrowUpRight size={13} /></button>
    </div>
  )
}
