import { useMemo, useState, type FormEvent } from 'react'
import {
  Bell,
  Check,
  CircleHelp,
  Crown,
  Leaf,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trophy,
  UserPlus,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  UsersRound,
  Zap,
} from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { MonsterSprite } from '../components/MonsterSprite'
import { PlayerAvatar } from '../components/PlayerAvatar'
import { XpProgress } from '../components/XpProgress'
import { useGameProgress } from '../store/useGameProgress'
import {
  demoSocialPlayers,
  demoRaidStages,
  demoTeamChallenges,
  getDemoTeamChallengeProgress,
} from '../services/multiplayerDemo'
import type { DemoPlayer } from '../types/game'
import './Guild.css'

interface GuildPageProps {
  onStartEncounter: (monsterId: string) => void
}

export function GuildPage({ onStartEncounter }: GuildPageProps) {
  const {
    player,
    missionActivities,
    multiplayer,
    createDemoTeam,
    joinDemoTeam,
    leaveDemoTeam,
    respondToDemoTeamInvite,
    sendDemoFriendRequest,
    respondToDemoFriendRequest,
    markDemoNotificationRead,
    dismissDemoNotification,
    joinDemoRaid,
  } = useGameProgress()
  const [teamName, setTeamName] = useState('')
  const [teamFormMessage, setTeamFormMessage] = useState('')
  const [friendSearch, setFriendSearch] = useState('')
  const [socialMessage, setSocialMessage] = useState('')
  const activeTeam = multiplayer.teams.find((team) => team.id === multiplayer.activeTeamId)
  const unreadCount = multiplayer.notifications.filter((notification) => !notification.read).length
  const directory = useMemo(
    () => demoSocialPlayers.map((entry) => entry.id === player.id ? player : entry),
    [player],
  )
  const filteredPlayers = directory.filter((entry) => (
    entry.id !== player.id && entry.username.toLowerCase().includes(friendSearch.trim().toLowerCase())
  ))
  const challengeSince = activeTeam && multiplayer.teamJoinedAt !== null ? multiplayer.teamJoinedAt : 0
  const raidJoinedAt = multiplayer.raidJoinedAt
  const completedChallenges = activeTeam
    ? demoTeamChallenges.filter((challenge) => (
        getDemoTeamChallengeProgress(challenge, missionActivities, challengeSince) >= challenge.target
      ))
    : []
  const raidProgress = raidJoinedAt === null
    ? 0
    : Math.min(missionActivities.filter((activity) => (
        activity.type === 'encounter'
        && activity.value === 'trash-titan'
        && activity.occurredAt >= raidJoinedAt
      )).length, 3)
  const raidComplete = raidProgress >= 3
    && multiplayer.raidRewardClaimed
  const currentRaidStage = demoRaidStages[Math.min(raidProgress, demoRaidStages.length - 1)]

  function submitTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = createDemoTeam(teamName)
    if (!result.created) {
      setTeamFormMessage(result.reason ?? 'The demo team could not be created.')
      return
    }
    setTeamName('')
    setTeamFormMessage('Demo team created. It is only available in this browser session.')
  }

  function joinTeam(teamId: string) {
    if (joinDemoTeam(teamId)) {
      setTeamFormMessage('Joined the simulated team. Your in-session activities now count toward its challenges.')
      return
    }
    setTeamFormMessage(activeTeam ? 'Leave your current team before joining another.' : 'That demo team is unavailable.')
  }

  function sendFriendRequest(target: DemoPlayer) {
    const sent = sendDemoFriendRequest(target.id)
    setSocialMessage(sent
      ? `Simulated friend request sent to ${target.username}.`
      : `A request to ${target.username} is already pending or unavailable.`)
  }

  function handleInvite(teamId: string, accept: boolean) {
    const updated = respondToDemoTeamInvite(teamId, accept)
    setTeamFormMessage(updated
      ? accept ? 'Accepted the simulated team invitation.' : 'Declined the simulated team invitation.'
      : activeTeam ? 'Leave your current team before accepting an invitation.' : 'That invitation is unavailable.')
  }

  function handleFriendRequest(playerId: string, accept: boolean) {
    const updated = respondToDemoFriendRequest(playerId, accept)
    setSocialMessage(updated
      ? accept ? 'Added the simulated player to your demo friends.' : 'Declined the simulated friend request.'
      : 'That simulated friend request is no longer available.')
  }

  return (
    <div className="game-page guild-page">
      <DemoNotice />
      <header className="guild-heading">
        <div>
          <p className="game-kicker"><span className="live-dot" /> THE EXPLORER GUILD · SIMULATED</p>
          <h1>Better, <span>together.</span></h1>
          <p className="game-subtitle">Teams, friendly challenges, and demo social features. No real players are connected.</p>
        </div>
        <div className="guild-connection"><span /> UNKNOWN · NO MULTIPLAYER SERVICE</div>
      </header>

      <section className="guild-player-card" aria-label="Demo player profile">
        <PlayerAvatar avatar={player.avatar} size="large" />
        <div className="guild-player-main">
          <span className="guild-overline">YOUR DEMO PLAYER PROFILE</span>
          <h2>{player.username}</h2>
          <span className="guild-player-level"><Crown size={13} /> Level {player.level} · Simulated profile</span>
          <XpProgress xp={player.xp} xpToNextLevel={player.xpToNextLevel} level={player.level} />
        </div>
        <div className="guild-player-stat"><strong>{player.successfulCaptures}</strong><small>Virtual encounters</small></div>
        <div className="guild-player-stat"><strong>{player.monstersDiscovered}</strong><small>Field guide</small></div>
        <div className="guild-private-note"><ShieldAlert size={14} /> No contact details or location history are shared.</div>
      </section>

      <section className="guild-notifications" aria-labelledby="guild-notifications-title">
        <div className="guild-section-heading">
          <span className="guild-section-icon"><Bell size={16} /></span>
          <div><p>SIMULATED INBOX · {unreadCount} UNREAD</p><h2 id="guild-notifications-title">Notifications</h2></div>
          <span className="guild-section-caption">No push service connected</span>
        </div>
        {multiplayer.notifications.length ? (
          <div className="guild-notification-list">
            {multiplayer.notifications.map((notification) => (
              <article className={`guild-notification${notification.read ? ' guild-notification--read' : ''}`} key={notification.id}>
                <span className={`guild-notification-icon guild-notification-icon--${notification.category}`}>
                  {notification.category === 'raid' ? <Swords size={14} /> : notification.category === 'friend' ? <UserRoundCheck size={14} /> : notification.category === 'team' ? <UsersRound size={14} /> : notification.category === 'mission' ? <Trophy size={14} /> : <Target size={14} />}
                </span>
                <div><strong>{notification.category} update · demo</strong><p>{notification.message}</p></div>
                {!notification.read && <button type="button" onClick={() => markDemoNotificationRead(notification.id)}>Mark read</button>}
                <button type="button" className="guild-dismiss" aria-label="Dismiss notification" onClick={() => dismissDemoNotification(notification.id)}>×</button>
              </article>
            ))}
          </div>
        ) : (
          <div className="guild-empty"><CircleHelp size={15} /> No demo notifications right now.</div>
        )}
      </section>

      <div className="guild-columns">
        <section className="guild-panel" aria-labelledby="guild-teams-title">
          <div className="guild-section-heading">
            <span className="guild-section-icon"><UsersRound size={16} /></span>
            <div><p>SQUADS · FICTIONAL MEMBERS</p><h2 id="guild-teams-title">Teams</h2></div>
          </div>
          {multiplayer.teamInvites.map((invite) => {
            const team = multiplayer.teams.find((entry) => entry.id === invite.teamId)
            const inviter = directory.find((entry) => entry.id === invite.fromPlayerId)
            if (!team) return null
            return (
              <div className="guild-invite-card" key={invite.teamId}>
                <span><UsersRound size={14} /><strong>{inviter?.username ?? 'Demo player'} invited you to {team.name}</strong></span>
                <small>Simulated invitation · not from a real player</small>
                <div>
                  <Button variant="secondary" disabled={Boolean(activeTeam)} onClick={() => handleInvite(invite.teamId, true)}>Accept invite</Button>
                  <Button variant="quiet" onClick={() => handleInvite(invite.teamId, false)}>Decline</Button>
                </div>
              </div>
            )
          })}
          {activeTeam ? (
            <article className="guild-active-team">
              <div className="guild-active-team-header">
                <span className="guild-team-mark"><Leaf size={17} /></span>
                <div><span className="guild-overline">YOUR CURRENT DEMO TEAM</span><h3>{activeTeam.name}</h3></div>
                <Button variant="quiet" onClick={leaveDemoTeam}>Leave team</Button>
              </div>
              <p>{activeTeam.description}</p>
              <div className="guild-members">
                {activeTeam.memberIds.map((memberId) => {
                  const member = memberId === player.id ? player : directory.find((entry) => entry.id === memberId)
                  if (!member) return null
                  return <TeamMember key={memberId} player={member} isCurrentPlayer={memberId === player.id} />
                })}
              </div>
              <p className="guild-member-disclaimer">Other profiles are fictional samples. Connection and presence are unknown.</p>
            </article>
          ) : (
            <form className="guild-create-form" onSubmit={submitTeam}>
              <label htmlFor="demo-team-name">Create a local demo team</label>
              <div><input id="demo-team-name" value={teamName} onChange={(event) => setTeamName(event.target.value)} maxLength={24} placeholder="Team name (2–24 characters)" /><Button type="submit"><UsersRound size={14} /> Create</Button></div>
              <small>Created teams and membership are session-only. This does not create a server team.</small>
            </form>
          )}
          {teamFormMessage && <p className="guild-action-message" role="status">{teamFormMessage}</p>}
          <div className="guild-available-teams">
            <h3>Available demo teams</h3>
            {multiplayer.teams.filter((team) => team.id !== activeTeam?.id).map((team) => (
              <article className="guild-team-option" key={team.id}>
                <div><strong>{team.name}</strong><small>{team.description}</small><span>{team.memberIds.length} fictional members</span></div>
                {multiplayer.teamInvites.some((invite) => invite.teamId === team.id) ? (
                  <Button variant="secondary" disabled={Boolean(activeTeam)} onClick={() => handleInvite(team.id, true)}>Accept invite</Button>
                ) : (
                  <Button variant="secondary" disabled={Boolean(activeTeam)} onClick={() => joinTeam(team.id)}>Join</Button>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="guild-panel" aria-labelledby="guild-challenges-title">
          <div className="guild-section-heading">
            <span className="guild-section-icon"><Target size={16} /></span>
            <div><p>CO-OP OBJECTIVES · NO SERVER REWARDS</p><h2 id="guild-challenges-title">Team challenges</h2></div>
          </div>
          <p className="guild-panel-intro">
            {activeTeam
              ? `Progress tracks your real in-session demo actions since joining ${activeTeam.name}. Other team members do not contribute in this offline demo.`
              : 'Join or create a team to track your in-session demo activity against these cooperative goals.'}
          </p>
          <div className="guild-challenge-list">
            {demoTeamChallenges.map((challenge) => {
              const contribution = activeTeam
                ? getDemoTeamChallengeProgress(challenge, missionActivities, challengeSince)
                : 0
              const complete = contribution >= challenge.target
              const percentage = Math.round((contribution / challenge.target) * 100)
              return (
                <article className={`guild-challenge${complete ? ' guild-challenge--complete' : ''}`} key={challenge.id}>
                  <div className="guild-challenge-title"><strong>{challenge.title}</strong><span>{complete ? <><Check size={12} /> Complete</> : `${contribution}/${challenge.target}`}</span></div>
                  <p>{challenge.description}</p>
                  <div className="guild-progress" role="progressbar" aria-label={`${challenge.title} team progress`} aria-valuenow={contribution} aria-valuemin={0} aria-valuemax={challenge.target}><i style={{ width: `${percentage}%` }} /></div>
                  <div className="guild-challenge-footer"><span>Your contribution: {contribution}</span><span>Preview: {challenge.rewardPreview}</span></div>
                </article>
              )
            })}
          </div>
          <div className="guild-achievements">
            <h3><Trophy size={14} /> Team achievements</h3>
            {completedChallenges.length ? (
              completedChallenges.map((challenge) => <span className="guild-earned-achievement" key={challenge.id}><Check size={12} /> {challenge.rewardPreview}</span>)
            ) : (
              <p>Complete a team objective to reveal its demo achievement preview.</p>
            )}
          </div>
        </section>
      </div>

      <section className="guild-raid-panel" aria-labelledby="guild-raid-title">
        <div className="guild-raid-art"><MonsterSprite variant="titan" large /><span>DEMO RAID BOSS</span></div>
        <div className="guild-raid-info">
          <p className="guild-overline">CO-OP EVENT · SIMULATED ONLY</p>
          <h2 id="guild-raid-title">Trash Titan</h2>
          <p>A fictional virtual encounter. Successful captures add only your demo contribution; no other players are online and no real hotspot is changed.</p>
          <div className="guild-raid-status">
            <span><i className={raidComplete ? 'guild-raid-dot guild-raid-dot--complete' : 'guild-raid-dot'} /> {raidComplete ? 'Demo raid complete' : multiplayer.raidJoinedAt ? 'Joined · demo raid in progress' : 'Open · join to begin'}</span>
            <span>{raidProgress}/3 personal virtual encounters</span>
          </div>
          <div className="guild-raid-stage">
            <strong>{raidComplete ? 'All 3 stages complete' : `Stage ${Math.min(raidProgress + 1, 3)} of 3 · ${currentRaidStage.title}`}</strong>
            <small>{raidComplete ? 'The fictional boss encounter is complete.' : currentRaidStage.objective}</small>
          </div>
          <ol className="guild-raid-stages" aria-label="Trash Titan demo raid stages">
            {demoRaidStages.map((stage, index) => (
              <li
                className={`${index < raidProgress ? 'guild-raid-stage--complete' : ''}${!raidComplete && index === raidProgress ? ' guild-raid-stage--current' : ''}`}
                key={stage.id}
              >
                <span>{index < raidProgress ? <Check size={11} /> : index + 1}</span>
                <small>{stage.title}</small>
              </li>
            ))}
          </ol>
          <div className="guild-progress guild-raid-progress" role="progressbar" aria-label="Trash Titan demo raid contribution" aria-valuenow={raidProgress} aria-valuemin={0} aria-valuemax={3}><i style={{ width: `${(raidProgress / 3) * 100}%` }} /></div>
          {raidComplete ? (
            <div className="guild-raid-complete" role="status">
              <Trophy size={16} />
              <span>
                <strong>Raid complete · demo</strong>
                <small>Your one-time +250 demo XP reward was awarded. {player.badges.includes('Raid Champion') ? 'Raid Champion unlocked.' : ''} No real-world cleanup was performed.</small>
              </span>
            </div>
          ) : multiplayer.raidJoinedAt === null ? (
            <Button onClick={joinDemoRaid}><Swords size={15} /> Join simulated raid</Button>
          ) : (
            <Button onClick={() => onStartEncounter('trash-titan')}><Sparkles size={15} /> Start virtual encounter</Button>
          )}
          <div className="guild-raid-contribution">
            <strong><UsersRound size={12} /> {activeTeam?.name ?? 'Solo demo contribution'}</strong>
            <span>Demo Ranger · {raidProgress}/3 stages contributed</span>
            <small>No other players are participating; team and boss progress are local simulation only.</small>
          </div>
          <p className="guild-reward-preview"><Zap size={12} /> Reward preview: +250 demo XP and Raid Champion after 3 joined virtual encounters. Awarded once only.</p>
          <p className="guild-raid-safety"><ShieldAlert size={13} /> This game encounter does not clean waste or resolve civic reports. Toxigon remains remote-report-only.</p>
        </div>
        <aside className="guild-raid-participants">
          <h3><UsersRound size={14} /> Participants</h3>
          {multiplayer.raidJoinedAt === null ? (
            <p>Join to add your Demo Ranger profile to this local raid session.</p>
          ) : (
            <TeamMember player={player} isCurrentPlayer />
          )}
          <small>Simulated session only · no live players or presence data</small>
        </aside>
      </section>

      <section className="guild-panel guild-friends-panel" aria-labelledby="guild-friends-title">
        <div className="guild-section-heading">
          <span className="guild-section-icon"><UserRound size={16} /></span>
          <div><p>PUBLIC DEMO PROFILES ONLY</p><h2 id="guild-friends-title">Friends & player search</h2></div>
        </div>
        <p className="guild-panel-intro">Search the fictional demo directory. No email, phone number, or location data is collected or shown.</p>
        {multiplayer.incomingFriendRequests.map((playerId) => {
          const requester = directory.find((entry) => entry.id === playerId)
          if (!requester) return null
          return (
            <div className="guild-friend-request" key={playerId}>
              <TeamMember player={requester} />
              <span>Simulated friend request</span>
              <Button variant="secondary" onClick={() => handleFriendRequest(playerId, true)}><UserRoundCheck size={13} /> Accept</Button>
              <Button variant="quiet" onClick={() => handleFriendRequest(playerId, false)}><UserRoundX size={13} /> Decline</Button>
            </div>
          )
        })}
        <label className="guild-search" htmlFor="guild-player-search"><Search size={15} /><input id="guild-player-search" value={friendSearch} onChange={(event) => setFriendSearch(event.target.value)} placeholder="Search demo player names" /></label>
        {socialMessage && <p className="guild-action-message" role="status">{socialMessage}</p>}
        <div className="guild-player-directory">
          {filteredPlayers.map((candidate) => {
            const isFriend = multiplayer.friends.includes(candidate.id)
            const sent = multiplayer.outgoingFriendRequests.includes(candidate.id)
            const incoming = multiplayer.incomingFriendRequests.includes(candidate.id)
            return (
              <article className="guild-directory-player" key={candidate.id}>
                <TeamMember player={candidate} />
                <span className="guild-profile-label">SIMULATED PROFILE</span>
                {isFriend ? <span className="guild-friend-state"><Check size={13} /> Demo friend</span> : incoming ? <span className="guild-friend-state">Request received above</span> : sent ? <span className="guild-friend-state">Request pending</span> : <Button variant="secondary" onClick={() => sendFriendRequest(candidate)}><UserPlus size={13} /> Add demo friend</Button>}
              </article>
            )
          })}
          {filteredPlayers.length === 0 && <div className="guild-empty">No demo player names match this search.</div>}
        </div>
        <p className="guild-friends-note">Friends and requests are local simulations. No invitation is sent to another person.</p>
      </section>

      <p className="guild-storage-note"><ShieldAlert size={13} /> Multiplayer services are not connected. Teams, social actions, notifications, and raid progress stay in this browser session.</p>
    </div>
  )
}

function TeamMember({ player: member, isCurrentPlayer = false }: { player: DemoPlayer; isCurrentPlayer?: boolean }) {
  return (
    <span className="guild-team-member">
      <PlayerAvatar avatar={member.avatar} size="small" />
      <span><strong>{member.username}{isCurrentPlayer && <i> YOU · DEMO</i>}</strong><small>Level {member.level} · simulated profile</small></span>
    </span>
  )
}
