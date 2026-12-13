import { Award, BadgeCheck, Footprints, Leaf, ShieldCheck, Sparkles, Target, Trophy } from 'lucide-react'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { PlayerAvatar } from '../components/PlayerAvatar'
import { XpProgress } from '../components/XpProgress'
import { useGameProgress } from '../store/useGameProgress'

const badgeIcons = [Footprints, Leaf, ShieldCheck, Sparkles]
const badgeDescriptions = ['First expedition logged', 'A helping hand for nature', 'Care for the canopy', 'Curiosity leads the way']

export function ProfilePage() {
  const { player, monsters } = useGameProgress()
  const discoveredMonsters = monsters.filter((monster) => monster.status === 'Discovered')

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
              <span>{monster.name}</span>
            </div>
          ))}
          {discoveredMonsters.length === 0 && <p className="profile-empty-friends">Your first field guide discoveries are waiting.</p>}
        </div>
      </section>
      <section className="profile-badges">
        <div className="profile-section-heading"><span className="panel-heading-icon"><Award size={17} /></span><div><p>COLLECTED WITH CARE</p><h2>Achievement badges</h2></div><span className="badge-count">{player.badges.length} EARNED</span></div>
        <div className="badge-grid">
          {player.badges.map((badge, index) => {
            const Icon = badgeIcons[index % badgeIcons.length]
            return <div className="badge-card" key={badge}><span className={`badge-art badge-art--${index}`}><Icon size={22} /></span><strong>{badge}</strong><small>{badgeDescriptions[index]}</small><span className="badge-earned"><Trophy size={11} /> EARNED</span></div>
          })}
        </div>
      </section>
      <p className="screen-footnote">Profile stats and achievements are mock values for the CleanMon GO demo.</p>
    </div>
  )
}

function ProfileStat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return <div className="profile-stat"><span>{icon}</span><strong>{value}</strong><small>{label}</small></div>
}
