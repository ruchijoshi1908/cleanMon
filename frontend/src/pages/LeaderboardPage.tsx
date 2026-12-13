import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUpRight, Crown, Footprints, Medal, Trophy, UsersRound, Zap } from 'lucide-react'
import { DemoNotice } from '../components/DemoNotice'
import { PlayerAvatar } from '../components/PlayerAvatar'
import { useGameProgress } from '../store/useGameProgress'
import { demoLeaderboard } from '../store/demoGameData'
import { demoSocialPlayers, demoWeeklyXp, getDemoWeeklyXp } from '../services/multiplayerDemo'
import './Leaderboard.css'

type LeaderboardView = 'players' | 'teams'
type LeaderboardPeriod = 'season' | 'week'

export function LeaderboardPage() {
  const { player: demoRanger, xpEvents, multiplayer } = useGameProgress()
  const [view, setView] = useState<LeaderboardView>('players')
  const [period, setPeriod] = useState<LeaderboardPeriod>('season')
  const currentWeekXp = getDemoWeeklyXp(xpEvents)

  const playerRankings = useMemo(() => demoLeaderboard.map((entry) => {
    const player = entry.player.id === demoRanger.id ? demoRanger : entry.player
    const score = period === 'week'
      ? player.id === demoRanger.id ? currentWeekXp : demoWeeklyXp[player.id] ?? 0
      : player.xp
    return { player, cleanupContributions: entry.cleanupContributions, score }
  }).sort((left, right) => right.score - left.score), [demoRanger, period, currentWeekXp])

  const teamRankings = useMemo(() => multiplayer.teams.map((team) => {
    const score = team.memberIds.reduce((total, memberId) => {
      const currentPlayer = memberId === demoRanger.id
      const profile = currentPlayer ? demoRanger : demoSocialPlayers.find((entry) => entry.id === memberId)
      if (!profile) return total
      return total + (period === 'week'
        ? currentPlayer ? currentWeekXp : demoWeeklyXp[memberId] ?? 0
        : profile.xp)
    }, 0)
    return { team, score, current: team.id === multiplayer.activeTeamId }
  }).sort((left, right) => right.score - left.score), [multiplayer.teams, multiplayer.activeTeamId, demoRanger, period, currentWeekXp])

  const currentPlayerPosition = playerRankings.findIndex((entry) => entry.player.id === demoRanger.id) + 1
  const currentTeamPosition = teamRankings.findIndex((entry) => entry.current) + 1

  return (
    <div className="game-page">
      <DemoNotice />
      <div className="page-title-row">
        <div><p className="game-kicker">THE EXPLORER GUILD</p><h1>Good grows <span>together.</span></h1><p className="game-subtitle">A friendly, simulated snapshot of the ranger community.</p></div>
        <div className="season-chip"><Trophy size={15} /> SEASON 01 <span>·</span> DEMO</div>
      </div>

      <div className="leaderboard-controls" aria-label="Leaderboard filters">
        <div className="leaderboard-toggle" aria-label="Ranking type">
          <button type="button" className={view === 'players' ? 'leaderboard-toggle--active' : ''} aria-pressed={view === 'players'} onClick={() => setView('players')}><Trophy size={13} /> Individual</button>
          <button type="button" className={view === 'teams' ? 'leaderboard-toggle--active' : ''} aria-pressed={view === 'teams'} onClick={() => setView('teams')}><UsersRound size={13} /> Teams</button>
        </div>
        <div className="leaderboard-toggle" aria-label="Competition period">
          <button type="button" className={period === 'season' ? 'leaderboard-toggle--active' : ''} aria-pressed={period === 'season'} onClick={() => setPeriod('season')}>Season XP</button>
          <button type="button" className={period === 'week' ? 'leaderboard-toggle--active' : ''} aria-pressed={period === 'week'} onClick={() => setPeriod('week')}>This week</button>
        </div>
      </div>

      {view === 'players' ? (
        <>
          <div className="leaderboard-position"><Trophy size={15} /><span>Your demo position: <strong>#{currentPlayerPosition}</strong> of {playerRankings.length}</span><small>{period === 'week' ? 'Weekly XP earned in this session' : 'Current demo season XP'}</small></div>
          <section className="leaderboard-card leaderboard-game-card" aria-label="Simulated individual rankings">
            <div className="leaderboard-podium">
              {playerRankings.slice(0, 3).map(({ player, cleanupContributions, score }, index) => {
                const rank = index + 1
                const current = player.id === demoRanger.id
                return (
                  <article
                    className={`leaderboard-podium-card leaderboard-podium-card--${rank} ${current ? 'leaderboard-podium-card--current' : ''}`}
                    key={player.id}
                  >
                    <span className="podium-medal">{rank === 1 ? <Crown size={19} /> : <Medal size={18} />}</span>
                    <PlayerAvatar avatar={player.avatar} size="medium" />
                    <strong className="podium-player-name">{player.username}{current && <i>YOU · DEMO</i>}</strong>
                    <span className="podium-player-level">LEVEL {player.level}</span>
                    <span className="podium-player-xp">{score.toLocaleString()} <small>XP</small></span>
                    <span className="podium-player-cleanup"><Footprints size={13} /> {cleanupContributions} verified contributions</span>
                    <span className="podium-step">{rank}</span>
                  </article>
                )
              })}
            </div>
            <div className="leaderboard-roster">
              {playerRankings.slice(3).map(({ player, cleanupContributions, score }, index) => {
                const rank = index + 4
                const current = player.id === demoRanger.id
                return (
                  <div className={`leaderboard-row ${current ? 'leaderboard-row--current' : ''}`} key={player.id}>
                    <span className="leaderboard-rank">#{rank}</span>
                    <span className="leaderboard-player"><PlayerAvatar avatar={player.avatar} size="small" /><span><strong>{player.username}{current && <i>YOU · DEMO</i>}</strong><small>Field Ranger · Level {player.level}</small></span></span>
                    <span className="leaderboard-xp">{score.toLocaleString()} <small>XP</small></span>
                    <span className="leaderboard-cleanup"><Footprints size={14} /> {cleanupContributions}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </>
      ) : (
        <>
          <div className="leaderboard-position"><UsersRound size={15} /><span>{currentTeamPosition ? <>Your demo team position: <strong>#{currentTeamPosition}</strong></> : 'Join a demo team to appear in team rankings'}</span><small>{period === 'week' ? 'Weekly demo XP' : 'Combined demo XP'}</small></div>
          <section className="leaderboard-team-list" aria-label="Simulated team rankings">
            {teamRankings.map(({ team, score, current }, index) => (
              <article className={`leaderboard-team-row${current ? ' leaderboard-team-row--current' : ''}`} key={team.id}>
                <span className="leaderboard-team-rank">#{index + 1}</span>
                <span className="leaderboard-team-symbol"><UsersRound size={17} /></span>
                <span className="leaderboard-team-name"><strong>{team.name}{current && <i>YOUR TEAM · DEMO</i>}</strong><small>{team.memberIds.length} fictional members · {team.description}</small></span>
                <span className="leaderboard-team-score"><Zap size={13} /> {score.toLocaleString()} <small>XP</small></span>
              </article>
            ))}
            {teamRankings.length === 0 && <p className="leaderboard-empty">Create or join a demo team in Guild to see team rankings.</p>}
          </section>
        </>
      )}

      <div className="leaderboard-foot"><ArrowDown size={14} /> Rankings are local demo examples, not real player or team standings.</div>
      <div className="leaderboard-bottom-note"><span className="guild-sparkle">✦</span><span><strong>Every step counts.</strong><small>{period === 'week' ? 'Weekly scores reset with the local demo week.' : 'XP and positions shown here are illustrative only.'}</small></span><ArrowUpRight size={15} /></div>
      <p className="screen-footnote">Fictional demo accounts · no online presence or real contributions are shown.</p>
    </div>
  )
}
