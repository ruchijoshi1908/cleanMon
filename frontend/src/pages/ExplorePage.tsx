import { ArrowLeft, Compass, Construction, MapPin, Sparkles } from 'lucide-react'
import { Button } from '../components/Button'
import { DemoNotice } from '../components/DemoNotice'
import type { GameScreen } from '../types/game'

interface ExplorePageProps {
  onNavigate: (screen: GameScreen) => void
}

export function ExplorePage({ onNavigate }: ExplorePageProps) {
  return (
    <div className="game-page">
      <DemoNotice />
      <section className="explore-placeholder">
        <div className="placeholder-map" aria-hidden="true">
          <div className="map-grid" />
          <span className="map-path map-path--one" />
          <span className="map-path map-path--two" />
          <span className="map-grove grove--one">♧</span>
          <span className="map-grove grove--two">♧</span>
          <span className="map-grove grove--three">♧</span>
          <span className="map-location"><MapPin size={19} /></span>
          <span className="map-compass"><Compass size={24} /></span>
          <span className="map-tag">MOCK FIELD VIEW</span>
        </div>
        <div className="placeholder-content">
          <span className="placeholder-icon"><Construction size={23} /></span>
          <p className="game-kicker">NEXT UP · PHASE 3</p>
          <h1>Your next great<br /><span>outing awaits.</span></h1>
          <p>The real-world map, nearby discoveries, and GPS-powered exploration will appear here in Phase 3. For now, this is a preview only—no location is requested or tracked.</p>
          <div className="placeholder-actions">
            <Button onClick={() => onNavigate('home')} variant="secondary"><ArrowLeft size={15} /> Back to home</Button>
            <button className="text-link" onClick={() => onNavigate('collection')}><Sparkles size={15} /> Browse the field guide</button>
          </div>
        </div>
      </section>
      <div className="placeholder-guard"><MapPin size={15} /> Explore is a Phase 3 placeholder · GPS and maps are not active</div>
    </div>
  )
}
