import { useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CircleHelp,
  Compass,
  Footprints,
  Leaf,
  LocateFixed,
  MapPin,
  Navigation,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import { InteractiveGameMap } from '../components/InteractiveGameMap'
import { MonsterSprite } from '../components/MonsterSprite'
import {
  demoMapCenter,
  demoMonsters,
} from '../store/demoGameData'
import { demoMissions, getMissionProgress } from '../services/missionsDemo'
import { useGameProgress } from '../store/useGameProgress'
import type { DemoHotspot, DemoRestoredZone, GameMapSelection, GameScreen, MapCoordinates } from '../types/game'

interface ExplorePageProps {
  onNavigate: (screen: GameScreen) => void
  onStartEncounter: (monsterId: string) => void
}

type GeolocationStatus = 'idle' | 'requesting' | 'located' | 'denied' | 'unavailable' | 'unsupported' | 'error'

export function ExplorePage({ onNavigate, onStartEncounter }: ExplorePageProps) {
  const { missionActivities, recordDemoMissionActivity, civicReports } = useGameProgress()
  const [selectedItem, setSelectedItem] = useState<GameMapSelection | null>(null)
  const [locationStatus, setLocationStatus] = useState<GeolocationStatus>('idle')
  const [locationMessage, setLocationMessage] = useState('')
  const [playerLocation, setPlayerLocation] = useState<MapCoordinates | null>(null)
  const [demoPosition, setDemoPosition] = useState<MapCoordinates | null>(null)
  const [mapRetryToken, setMapRetryToken] = useState(0)
  const explorationMission = demoMissions.find((mission) => mission.id === 'daily-explore')!
  const explorationProgress = getMissionProgress(explorationMission, missionActivities)

  function selectMapItem(selection: GameMapSelection) {
    setSelectedItem(selection)
    const itemId = selection.item.id
    recordDemoMissionActivity('explore', itemId)
    if (selection.kind === 'hotspot' || selection.kind === 'report') {
      recordDemoMissionActivity('report-view', itemId)
    }
  }

  function requestPlayerLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported')
      setLocationMessage('Location is not available in this browser. You can still explore the demo map.')
      return
    }

    setLocationStatus('requesting')
    setLocationMessage('Your browser will ask for permission. Your location is requested once, not tracked.')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPlayerLocation([position.coords.longitude, position.coords.latitude])
        setLocationStatus('located')
        setLocationMessage('Your location was shared once. Continuous tracking is off.')
      },
      (error) => {
        setPlayerLocation(null)
        if (error.code === error.PERMISSION_DENIED) {
          setLocationStatus('denied')
          setLocationMessage('Location permission was denied. The demo map is still available without GPS.')
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationStatus('unavailable')
          setLocationMessage('Your location could not be determined. Try again later or continue without GPS.')
        } else if (error.code === error.TIMEOUT) {
          setLocationStatus('unavailable')
          setLocationMessage('The location request timed out. Try again or continue without GPS.')
        } else {
          setLocationStatus('error')
          setLocationMessage('There was a problem requesting location. Try again or continue without GPS.')
        }
      },
      { enableHighAccuracy: false, maximumAge: 30_000, timeout: 12_000 },
    )
  }

  function moveDemoRanger(longitudeOffset: number, latitudeOffset: number) {
    setDemoPosition((currentPosition) => {
      const [longitude, latitude] = currentPosition ?? demoMapCenter
      return [longitude + longitudeOffset, latitude + latitudeOffset]
    })
  }

  function clearDemoMovement() {
    setDemoPosition(null)
  }

  return (
    <div className="game-page">
      <DemoNotice />
      <div className="map-page-heading">
        <div>
          <p className="game-kicker"><span className="live-dot" /> FIELD EXPLORER · SIMULATED OVERLAYS</p>
          <h1>Find your next <span>wild.</span></h1>
          <p className="game-subtitle">A living map for curious rangers. Demo pins are fictional—not real waste reports or cleanup locations.</p>
        </div>
        <div className="map-heading-badge"><Compass size={17} /><span><strong>FIELD VIEW</strong><small>MapLibre · OpenStreetMap</small></span></div>
      </div>

      <div className="map-layout">
        <section className="map-main-column" aria-label="Game map">
          <div className="map-toolbar">
            <div className="map-toolbar-label"><span className="map-live-indicator" /> EXPLORATION ZONE <span className="toolbar-divider" /> FICTIONAL DEMO</div>
            <Button
              className="location-button"
              variant="secondary"
              onClick={requestPlayerLocation}
              disabled={locationStatus === 'requesting'}
              aria-busy={locationStatus === 'requesting'}
            >
              <LocateFixed size={15} />
              {locationStatus === 'requesting' ? 'Requesting…' : playerLocation ? 'Refresh my location' : 'Use my location'}
            </Button>
          </div>

          <InteractiveGameMap
            key={mapRetryToken}
            playerLocation={playerLocation}
            demoPosition={demoPosition}
            reports={civicReports}
            onSelect={selectMapItem}
            onRetry={() => setMapRetryToken((token) => token + 1)}
          />

          <div className={`location-message location-message--${locationStatus}`} role="status" aria-live="polite">
            <LocateFixed size={14} />
            <span>
              {locationMessage || 'Your browser will ask before sharing a one-time location. No background tracking.'}
            </span>
            {(locationStatus === 'denied' || locationStatus === 'unavailable' || locationStatus === 'error') && (
              <button type="button" onClick={requestPlayerLocation}>Try again</button>
            )}
          </div>

          <div className="map-legend" aria-label="Map marker legend">
            <span className="map-legend-title">FIELD GUIDE</span>
            <LegendItem className="legend--new" label="New report" />
            <LegendItem className="legend--confirmed" label="Confirmed" />
            <LegendItem className="legend--severe" label="Severe" />
            <LegendItem className="legend--raid" label="Raid boss" />
            <LegendItem className="legend--restored" label="Restored zone" />
            <LegendItem className="legend--monster" label="Monster" />
            <LegendItem className="legend--player" label="Your location" />
          </div>
        </section>

        <aside className="map-side-column" aria-label="Explorer tools and field notes">
          <SelectionPanel
            selection={selectedItem}
            onClose={() => setSelectedItem(null)}
            onStartEncounter={onStartEncounter}
            onNavigate={onNavigate}
          />
          <section className="map-side-card map-missions-card">
            <div className="map-side-heading">
              <span className="map-side-icon"><Target size={16} /></span>
              <span><small>LIVE DEMO QUEST</small><strong>{explorationMission.title}</strong></span>
              <span className="simulated-pill">SIMULATED</span>
            </div>
            <div className="map-mission-list">
              <div className="map-mission">
                <span className="map-mission-icon"><MapPin size={15} /></span>
                <span className="map-mission-copy"><strong>Open a fictional map marker</strong><small>{explorationProgress} / {explorationMission.target} field note</small><i><b style={{ width: `${(explorationProgress / explorationMission.target) * 100}%` }} /></i></span>
                <span className="map-mission-reward">{explorationMission.rewardXp} XP</span>
              </div>
            </div>
            <Button className="map-mission-open" variant="secondary" onClick={() => onNavigate('missions')}>Open mission board</Button>
          </section>

          <section className="map-side-card map-restore-card">
            <div className="map-side-heading">
              <span className="map-side-icon map-side-icon--restore"><Leaf size={16} /></span>
              <span><small>GROWING BACK</small><strong>Restored zones</strong></span>
              <span className="restore-count">02</span>
            </div>
            <p>Green markers show fictional areas marked as restored. Select one to read its demo field note.</p>
          </section>

          <section className="desktop-demo-controls" aria-label="Simulated demo movement controls">
            <div className="demo-controls-heading">
              <span className="demo-mode-chip"><Sparkles size={12} /> DEMO MODE</span>
              {demoPosition && <button type="button" className="demo-reset" onClick={clearDemoMovement}><RotateCcw size={12} /> Reset</button>}
            </div>
            <p>This moves a simulated ranger marker only. It is not GPS and never changes your shared location.</p>
            {!demoPosition ? (
              <Button variant="secondary" className="start-demo-move" onClick={() => setDemoPosition(demoMapCenter)}>
                <Footprints size={15} /> Start demo walk
              </Button>
            ) : (
              <div className="demo-dpad" aria-label="Move simulated ranger">
                <button type="button" className="dpad-up" aria-label="Move demo ranger north" onClick={() => moveDemoRanger(0, 0.0007)}><ArrowUp size={15} /></button>
                <button type="button" className="dpad-left" aria-label="Move demo ranger west" onClick={() => moveDemoRanger(-0.0007, 0)}><ArrowLeft size={15} /></button>
                <span className="dpad-center"><Navigation size={14} /></span>
                <button type="button" className="dpad-right" aria-label="Move demo ranger east" onClick={() => moveDemoRanger(0.0007, 0)}><ArrowRight size={15} /></button>
                <button type="button" className="dpad-down" aria-label="Move demo ranger south" onClick={() => moveDemoRanger(0, -0.0007)}><ArrowDown size={15} /></button>
              </div>
            )}
            {demoPosition && <span className="demo-walk-status"><span /> SIMULATED POSITION · NOT GPS</span>}
          </section>

          <p className="map-safety-note"><ShieldAlert size={14} /> Never touch or approach waste. Suspected hazardous waste is remote-report only.</p>
        </aside>
      </div>

      <section className="map-safety-banner" aria-label="Safety notice">
        <CircleHelp size={15} />
        <span><strong>Play safe, ranger.</strong> Markers are fictional examples. Never touch, collect, or approach waste. Suspected hazardous waste (Toxigon) is remote-report only.</span>
      </section>
      <div className="map-back-link">
        <Button onClick={() => onNavigate('home')} variant="quiet"><ArrowLeft size={14} /> Back to home</Button>
        <span>Map tiles © OpenStreetMap contributors</span>
      </div>
    </div>
  )
}

function LegendItem({ className, label }: { className: string; label: string }) {
  return <span className="map-legend-item"><i className={className} />{label}</span>
}

function SelectionPanel({
  selection,
  onClose,
  onStartEncounter,
  onNavigate,
}: {
  selection: GameMapSelection | null
  onClose: () => void
  onStartEncounter: (monsterId: string) => void
  onNavigate: (screen: GameScreen) => void
}) {
  if (!selection) {
    return (
      <section className="map-selection-card map-selection-card--empty" aria-live="polite">
        <span className="selection-empty-icon"><MapPin size={19} /></span>
        <p className="map-card-kicker">FIELD NOTES</p>
        <h2>Choose a marker</h2>
        <p>Select a demo hotspot, creature, or restored area to open its field note.</p>
        <span className="selection-help"><Sparkles size={12} /> Pin points are all fictional examples</span>
      </section>
    )
  }

  return (
    <section className="map-selection-card" aria-live="polite">
      <button className="selection-close" type="button" aria-label="Close field note" onClick={onClose}><X size={15} /></button>
      {selection.kind === 'hotspot' && <HotspotDetails hotspot={selection.item} onStartEncounter={onStartEncounter} />}
      {selection.kind === 'monster' && <MonsterDetails monsterId={selection.item.id} onStartEncounter={onStartEncounter} />}
      {selection.kind === 'restored' && <RestoredDetails zone={selection.item} />}
      {selection.kind === 'report' && <ReportDetails report={selection.item} onNavigate={onNavigate} />}
    </section>
  )
}

function HotspotDetails({
  hotspot,
  onStartEncounter,
}: {
  hotspot: DemoHotspot
  onStartEncounter: (monsterId: string) => void
}) {
  const monster = demoMonsters.find((entry) => entry.id === hotspot.monsterId)
  const isHazardous = hotspot.monsterId === 'toxigon'
  return (
    <>
      <div className="map-card-kicker"><span className={`map-status-dot map-status-dot--${hotspot.severityLevel}`} /> FICTIONAL WASTE HOTSPOT</div>
      <div className="map-info-monster">
        {monster && <MonsterSprite variant={monster.color} />}
        <div><h2>{hotspot.name}</h2><span className={`map-status-pill map-status-pill--${hotspot.severityLevel}`}>{hotspot.status}</span></div>
      </div>
      <dl className="map-details-list">
        <div><dt>Waste category</dt><dd>{hotspot.wasteCategory}</dd></div>
        <div><dt>Severity</dt><dd>{hotspot.severity}</dd></div>
        <div><dt>Associated monster</dt><dd>{monster?.name ?? 'Unknown'}</dd></div>
        <div><dt>Status</dt><dd>{hotspot.status}</dd></div>
      </dl>
      <SafetyMessage hazardous={isHazardous} />
      {monster && (
        <Button className="map-encounter-button" onClick={() => onStartEncounter(monster.id)}>
          <Sparkles size={14} /> {isHazardous ? 'Open remote-only encounter' : `Meet ${monster.name}`} <ArrowRight size={14} />
        </Button>
      )}
    </>
  )
}

function MonsterDetails({
  monsterId,
  onStartEncounter,
}: {
  monsterId: string
  onStartEncounter: (monsterId: string) => void
}) {
  const monster = demoMonsters.find((entry) => entry.id === monsterId)
  if (!monster) return null
  const isHazardous = monster.id === 'toxigon'
  return (
    <>
      <div className="map-card-kicker"><Sparkles size={12} /> MONSTER FIELD NOTE · DEMO</div>
      <div className="monster-detail-art"><MonsterSprite variant={monster.color} large /></div>
      <h2 className="monster-detail-name">{monster.name}</h2>
      <p className="monster-detail-description">{monster.description}</p>
      <dl className="map-details-list">
        <div><dt>Waste category</dt><dd>{monster.category}</dd></div>
        <div><dt>Evolution stage</dt><dd>{monster.stage}</dd></div>
        <div><dt>Discovery status</dt><dd>{monster.status}</dd></div>
      </dl>
      <SafetyMessage hazardous={isHazardous} />
      <Button className="map-encounter-button" onClick={() => onStartEncounter(monster.id)}>
        <Sparkles size={14} /> {isHazardous ? 'Open remote-only encounter' : 'Start demo encounter'} <ArrowRight size={14} />
      </Button>
    </>
  )
}

function RestoredDetails({ zone }: { zone: DemoRestoredZone }) {
  return (
    <>
      <div className="map-card-kicker map-card-kicker--restored"><Leaf size={12} /> RESTORATION FIELD NOTE</div>
      <div className="restored-detail-mark"><Leaf size={21} /></div>
      <h2 className="monster-detail-name">{zone.name}</h2>
      <span className="map-status-pill map-status-pill--restored">{zone.status}</span>
      <p className="restoration-message">{zone.restorationMessage}</p>
      <SafetyMessage />
    </>
  )
}

function ReportDetails({
  report,
  onNavigate,
}: {
  report: Extract<GameMapSelection, { kind: 'report' }>['item']
  onNavigate: (screen: GameScreen) => void
}) {
  return (
    <>
      <div className="map-card-kicker"><span className={`map-status-dot${report.cleanupVerified ? ' map-status-dot--restored' : ''}`} /> {report.cleanupVerified ? 'RESTORED ZONE · VERIFIED DEMO' : 'CIVIC REPORT · SIMULATED'}</div>
      <h2 className="monster-detail-name">{report.id}</h2>
      <dl className="map-details-list">
        <div><dt>Waste category</dt><dd>{report.category}</dd></div>
        <div><dt>Status</dt><dd>{report.cleanupVerified ? 'Restored · verified demo' : `${report.status.replace('-', ' ')} · active demo`}</dd></div>
        <div><dt>Description</dt><dd>{report.description}</dd></div>
        <div><dt>Location</dt><dd>{report.location.description}</dd></div>
        <div><dt>Submitted</dt><dd>{new Date(report.submittedAt).toLocaleDateString()}</dd></div>
        <div><dt>Authority</dt><dd>Authority information unavailable.</dd></div>
      </dl>
      <div className={`selection-safety${report.cleanupVerified ? '' : ' selection-safety--hazard'}`}>
        <ShieldAlert size={14} />
        <span>{report.cleanupVerified
          ? 'This marker is restored in the demo only. No real-world cleanup was verified.'
          : 'This local report marker remains active. A report alone does not restore a zone or verify cleanup.'}</span>
      </div>
      <Button className="map-encounter-button" variant="secondary" onClick={() => onNavigate('reports')}>
        Open report history <ArrowRight size={14} />
      </Button>
    </>
  )
}

function SafetyMessage({ hazardous = false }: { hazardous?: boolean }) {
  return (
    <div className={`selection-safety ${hazardous ? 'selection-safety--hazard' : ''}`}>
      <ShieldAlert size={14} />
      <span>
        {hazardous
          ? 'Toxigon is remote-report only. Never approach or handle suspected hazardous waste.'
          : 'Fictional demo marker only—not a real report. Never touch, collect, or approach waste.'}
      </span>
    </div>
  )
}
