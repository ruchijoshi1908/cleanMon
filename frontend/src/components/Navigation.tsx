import {
  ArrowUpRight,
  BadgeCheck,
  Camera,
  ClipboardList,
  Compass,
  Home,
  Layers3,
  Leaf,
  ListChecks,
  Trophy,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Button } from './Button'
import type { GameScreen } from '../types/game'

const links = [
  { label: 'Home', screen: 'home', icon: Home },
  { label: 'Explore', screen: 'explore', icon: Compass },
  { label: 'Scan', screen: 'scanner', icon: Camera },
  { label: 'Reports', screen: 'reports', icon: ClipboardList },
  { label: 'Cleanup', screen: 'cleanup', icon: BadgeCheck },
  { label: 'Missions', screen: 'missions', icon: ListChecks },
  { label: 'Guild', screen: 'guild', icon: UsersRound },
  { label: 'Collection', screen: 'collection', icon: Layers3 },
  { label: 'Leaderboard', screen: 'leaderboard', icon: Trophy },
  { label: 'Profile', screen: 'profile', icon: UserRound },
] as const

interface NavigationProps {
  activeScreen: GameScreen
  onNavigate: (screen: GameScreen) => void
}

export function Navigation({ activeScreen, onNavigate }: NavigationProps) {
  return (
    <header className={`site-header game-header ${activeScreen === 'landing' ? 'game-header--landing' : ''}`}>
      <button className="brand brand-button" type="button" onClick={() => onNavigate('landing')} aria-label="CleanMon GO intro">
        <span className="brand-mark" aria-hidden="true">
          <Leaf size={19} strokeWidth={2.2} />
        </span>
        <span className="brand-name">
          CLEANMON <span>GO</span>
        </span>
      </button>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map((link) => (
          <button
            key={link.screen}
            className={activeScreen === link.screen ? 'game-nav-item game-nav-item--active' : 'game-nav-item'}
            type="button"
            aria-current={activeScreen === link.screen ? 'page' : undefined}
            onClick={() => onNavigate(link.screen)}
          >
            <link.icon size={15} />
            {link.label}
          </button>
        ))}
      </nav>
      <Button onClick={() => onNavigate(activeScreen === 'landing' ? 'home' : 'landing')} variant="secondary" className="nav-cta">
        {activeScreen === 'landing' ? 'Play now' : 'World'} <ArrowUpRight size={15} />
      </Button>
    </header>
  )
}
