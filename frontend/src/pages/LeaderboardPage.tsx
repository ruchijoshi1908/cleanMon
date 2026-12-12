import { ArrowDown, ArrowUpRight, Crown, Footprints, Medal, Trophy } from 'lucide-react'
import { DemoNotice } from '../components/DemoNotice'
import { PlayerAvatar } from '../components/PlayerAvatar'
import { demoLeaderboard } from '../store/demoGameData'

export function LeaderboardPage() {
  return (
    <div className="game-page">
      <DemoNotice />
      <div className="page-title-row">
        <div><p className="game-kicker">THE EXPLORER GUILD</p><h1>Good grows <span>together.</span></h1><p className="game-subtitle">A friendly snapshot of this demo season’s ranger crew.</p></div>
        <div className="season-chip"><Trophy size={15} /> SEASON 01 <span>·</span> DEMO</div>
      </div>
      <section className="leaderboard-card">
        <div className="leaderboard-head"><span>RANK</span><span>RANGER</span><span>LEVEL</span><span>XP</span><span><Footprints size={12} /> CLEANUP</span></div>
        {demoLeaderboard.map(({ player, cleanupContributions }, index) => {
          const current = player.id === 'demo-ranger'
          return (
            <div className={`leaderboard-row ${current ? 'leaderboard-row--current' : ''}`} key={player.id}>
              <span className={`leaderboard-rank ${index < 3 ? `leaderboard-rank--${index + 1}` : ''}`}>
                {index === 0 ? <Crown size={16} /> : index === 1 ? <Medal size={16} /> : index === 2 ? <Medal size={16} /> : `0${index + 1}`}
              </span>
              <span className="leaderboard-player"><PlayerAvatar avatar={player.avatar} size="small" /><span><strong>{player.username}{current && <i>YOU · DEMO</i>}</strong><small>Field Ranger</small></span></span>
              <span className="leaderboard-level">LVL {player.level}</span>
              <span className="leaderboard-xp">{player.xp.toLocaleString()} <small>XP</small></span>
              <span className="leaderboard-cleanup"><Footprints size={14} /> {cleanupContributions}</span>
            </div>
          )
        })}
        <div className="leaderboard-foot"><ArrowDown size={14} /> Rankings shown are simulated and do not represent real players or contributions.</div>
      </section>
      <div className="leaderboard-bottom-note"><span className="guild-sparkle">✦</span><span><strong>Every step counts.</strong><small>In the real game, your community grows with every verified contribution.</small></span><ArrowUpRight size={15} /></div>
      <p className="screen-footnote">Fictional demo accounts · XP and cleanup contribution counts are illustrative only.</p>
    </div>
  )
}
