import {
  Award,
  BadgeCheck,
  ClipboardList,
  Footprints,
  Leaf,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  Trophy,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { PlayerAvatar } from '../components/PlayerAvatar'
import { XpProgress } from '../components/XpProgress'
import {
  demoAchievementDefinitions,
  getDemoAchievementProgress,
  type DemoAchievementIcon,
} from '../services/achievementsDemo'
import { useGameProgress } from '../store/useGameProgress'

const badgeIcons: Record<DemoAchievementIcon, LucideIcon> = {
  capture: Target,
  explore: Footprints,
  scan: Sparkles,
  team: UsersRound,
  raid: Swords,
  civic: ClipboardList,
  restore: Leaf,
}

export function ProfilePage() {
  const { player, monsters, missionActivities, multiplayer, cleanupRewardedReportIds } = useGameProgress()
  const discoveredMonsters = monsters.filter((monster) => monster.status === 'Discovered')
  const achievements = demoAchievementDefinitions.map((achievement) => {
    const progress = getDemoAchievementProgress(
      achievement.id,
      missionActivities,
      multiplayer.activeTeamId !== null || player.badges.includes('Team Player'),
      multiplayer.raidRewardClaimed || player.badges.includes('Raid Champion'),
      Math.max(cleanupRewardedReportIds.length, Number(player.badges.includes('Restoration Supporter'))),
    )
    return {
      ...achievement,
      ...progress,
      unlocked: player.badges.includes(achievement.name) || progress.unlocked,
    }
  })
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length

  return (
    <div className="game-page">
      <DemoNotice />
      <div className="page-title-row"><div><p className="game-kicker">YOUR RANGER CARD</p><h1>A little more <span>you.</span></h1><p className="game-subtitle">Your personal field journal, in one place.</p></div><div className="profile-demo-chip"><BadgeCheck size={15} /> DEMO PLAYER</div></div>
      <section className="profile-hero">
        <div className="profile-hero-art"><div className="profile-orbit" /><span className="profile-star profile-star--one">✦</span><span className="profile-star profile-star--two">✧</span><PlayerAvatar avatar={player.avatar} size="large" className="profile-avatar" /></div>
        <div className="profile-main-info">
          <span className="player-label">PLAYER PROFILE · SIMULATED</span>
          <h2>{player.username}</h2>
          <span className="player-rank"><ShieldCheck size={13} /> FIELD RANGER <span>·</span> LEVEL {player.level}</span>
          <p>Curious by nature. Leaving each trail a little brighter.</p>
          <XpProgress xp={player.xp} xpToNextLevel={player.xpToNextLevel} level={player.level} />
        </div>
        <div className="profile-level-mark"><span>LVL</span><strong>{player.level.toString().padStart(2, '0')}</strong><small>RANGER</small></div>
      </section>
      <section className="profile-stats">
        <ProfileStat icon={<Sparkles size={18} />} value={player.monstersDiscovered} label="Monsters discovered" />
        <ProfileStat icon={<Target size={18} />} value={player.successfulCaptures} label="Successful captures" />
        <ProfileStat icon={<Leaf size={18} />} value={player.cleanupContributions} label="Verified cleanup contributions" />
      </section>
      <section className="profile-collection-summary">
        <div className="profile-section-heading">
          <span className="panel-heading-icon"><Sparkles size={17} /></span>
          <div><p>FIELD GUIDE</p><h2>Friends found</h2></div>
          <span className="badge-count">{discoveredMonsters.length} / {monsters.length}</span>
        </div>
        <div className="profile-friends-row">
          {discoveredMonsters.slice(0, 4).map((monster) => (
            <div className="profile-friend" key={monster.id}>
              <MonsterSprite variant={monster.color} />
              <span>{monster.name}<small className={`monster-rarity monster-rarity--${monster.rarity.toLowerCase()}`}>{monster.rarity}</small></span>
            </div>
          ))}
          {discoveredMonsters.length === 0 && <p className="profile-empty-friends">Your first field guide discoveries are waiting.</p>}
        </div>
      </section>
      <section className="profile-badges">
        <div className="profile-section-heading"><span className="panel-heading-icon"><Award size={17} /></span><div><p>IN-SESSION MILESTONES · DEMO</p><h2>Achievement badges</h2></div><span className="badge-count">{unlockedCount} / {achievements.length} EARNED</span></div>
        <div className="badge-grid">
          {achievements.map((achievement, index) => {
            const Icon = badgeIcons[achievement.icon]
            return (
              <div className={`badge-card${achievement.unlocked ? '' : ' badge-card--locked'}`} key={achievement.id}>
                <span className={`badge-art badge-art--${index}`}><Icon size={22} /></span>
                <strong>{achievement.name}</strong>
                <small>{achievement.unlocked ? achievement.detail : achievement.requirement}</small>
                {achievement.unlocked
                  ? <span className="badge-earned"><Trophy size={11} /> EARNED · DEMO</span>
                  : <span className="badge-progress">{achievement.progress}/{achievement.target} progress</span>}
              </div>
            )
          })}
        </div>
      </section>
      <p className="screen-footnote">Levels, rarity, evolution, and achievements are simulated demo progress. Evolution, captures, and raids never change real-world waste or reports.</p>
    </div>
  )
}

function ProfileStat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return <div className="profile-stat"><span>{icon}</span><strong>{value}</strong><small>{label}</small></div>
}
